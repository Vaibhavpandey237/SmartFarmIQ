"""
app/api.py — REST API blueprint with all /api/* endpoints.
"""

import os
import uuid
from pathlib import Path

from flask import Blueprint, jsonify, request

import config
from core import model as model_module
from core.classifier import diagnose_image, list_supported_classes
from core.care_recommender import get_recommendation, KNOWLEDGE_BASE
from core.health import get_severity
from database import repository
from utils.logger import get_logger
from utils.validators import validate_image_file, validate_class_name, validate_pagination
from core.yolo_detector import detect_leaf_disease_yolo

logger = get_logger(__name__)

api_bp = Blueprint("api", __name__)

# In-memory IoT telemetry cache
LATEST_IOT_TELEMETRY = {
    "deviceId": "esp32cam-node-01",
    "status": "online",
    "moisture": 42.5,
    "temperature": 24.8,
    "ph": 6.8,
    "ec": 0.85,
    "rssi": -65,
    "updatedAt": "Live"
}


def _ok(data, status: int = 200):
    """Return a success JSON envelope."""
    return jsonify({"success": True, "data": data, "error": None}), status


def _err(message: str, status: int = 400):
    """Return an error JSON envelope."""
    return jsonify({"success": False, "data": None, "error": message}), status


# ─── Health Check ─────────────────────────────────────────────────────────────

@api_bp.get("/health")
def api_health():
    """Service health check endpoint."""
    return _ok({
        "status": "ok",
        "model_loaded": model_module.is_model_loaded(),
        "model_path": str(config.MODEL_PATH),
        "db_path": config.DB_PATH,
        "version": "1.0.0",
    })


# ─── Diagnose ─────────────────────────────────────────────────────────────────

@api_bp.post("/diagnose")
def api_diagnose():
    """
    Upload a plant leaf image and receive a full diagnosis.

    Multipart form-data:
        image: The image file (JPEG, PNG, etc.)

    Returns:
        Diagnosis JSON with predictions, health score, and care recommendations.
    """
    if "image" not in request.files:
        return _err("No image file provided. Use field name 'image'.", 400)

    file = request.files["image"]
    if file.filename == "":
        return _err("Empty filename — please select a file.", 400)

    file_bytes = file.read()
    is_valid, err_msg = validate_image_file(file.filename, file_bytes)
    if not is_valid:
        return _err(err_msg, 400)

    if not model_module.is_model_loaded():
        model_module.load_model()
        if not model_module.is_model_loaded():
            return _err(
                "Model not found. Run: python main.py train",
                status=503,
            )

    # Save uploaded file
    ext = Path(file.filename).suffix.lower()
    unique_name = f"{uuid.uuid4().hex}{ext}"
    save_path = config.UPLOAD_FOLDER / unique_name
    try:
        save_path.write_bytes(file_bytes)
    except OSError as exc:
        logger.error("Failed to save upload: %s", exc)
        return _err("Failed to save uploaded file.", 500)

    # Run diagnosis
    try:
        result = diagnose_image(file_bytes)
    except RuntimeError as exc:
        return _err(str(exc), 503)
    except ValueError as exc:
        return _err(str(exc), 400)
    except Exception as exc:
        logger.exception("Unexpected diagnosis error")
        return _err(f"Diagnosis failed: {exc}", 500)

    # Persist to database
    try:
        record = repository.create_diagnosis(
            image_name=file.filename,
            image_path=str(save_path),
            top_prediction=result["top_prediction"],
            top_confidence=result["top_confidence"],
            all_predictions=result["predictions"],
            health_score=result["health_score"],
            severity=result["severity"],
            recommendations=result["recommendations"],
        )
        result["diagnosis_id"] = record["id"]
    except Exception as exc:
        logger.error("Failed to save diagnosis to DB: %s", exc)
        # Non-fatal — still return result
        result["diagnosis_id"] = None

    logger.info(
        "Diagnosis complete: %s (%.1f%%) — Health: %d/100",
        result["top_prediction"],
        result["top_confidence"] * 100,
        result["health_score"],
    )
    return _ok(result, 200)


# ─── History ──────────────────────────────────────────────────────────────────

@api_bp.get("/history")
def api_history():
    """List past diagnoses with pagination."""
    try:
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 20))
    except ValueError:
        return _err("page and per_page must be integers.", 400)

    valid, err_msg = validate_pagination(page, per_page)
    if not valid:
        return _err(err_msg, 400)

    data = repository.list_diagnoses(page=page, per_page=per_page)
    return _ok(data)


@api_bp.get("/history/<int:diagnosis_id>")
def api_history_detail(diagnosis_id: int):
    """Fetch a single diagnosis by ID."""
    record = repository.get_diagnosis_by_id(diagnosis_id)
    if record is None:
        return _err(f"Diagnosis {diagnosis_id} not found.", 404)
    return _ok(record)


@api_bp.delete("/history/<int:diagnosis_id>")
def api_history_delete(diagnosis_id: int):
    """Delete a diagnosis record."""
    deleted = repository.delete_diagnosis(diagnosis_id)
    if not deleted:
        return _err(f"Diagnosis {diagnosis_id} not found.", 404)
    return _ok({"deleted_id": diagnosis_id, "message": "Diagnosis deleted."})


# ─── Classes ──────────────────────────────────────────────────────────────────

@api_bp.get("/classes")
def api_classes():
    """List all supported plant/disease classes."""
    classes = list_supported_classes()
    return _ok({"classes": classes, "total": len(classes)})


@api_bp.get("/recommendations/<string:class_name>")
def api_recommendations(class_name: str):
    """Get care/treatment information for a specific class."""
    valid, err_msg = validate_class_name(class_name)
    if not valid:
        return _err(err_msg, 400)

    if class_name not in KNOWLEDGE_BASE:
        # Try case-insensitive match
        match = next(
            (k for k in KNOWLEDGE_BASE if k.lower() == class_name.lower()), None
        )
        if match:
            class_name = match
        else:
            return _err(f"Class '{class_name}' not found in knowledge base.", 404)

    severity = get_severity(class_name)
    is_healthy = "healthy" in class_name.lower()
    health_score = 95 if is_healthy else 30
    recs = get_recommendation(class_name, 0.9, health_score, severity)
    return _ok(recs)


@api_bp.post("/yolo/detect")
def api_yolo_detect():
    """
    Run YOLOv5 multi-lesion object detection and OpenCV frame rendering.

    Supports:
    - Multipart form-data with 'image' or 'file' and optional 'conditionHint'
    - JSON payload with 'imageBase64' or 'image' and optional 'conditionHint'
    """
    import base64

    file_bytes = None
    conf_thresh = 0.35
    condition_hint = None

    if request.is_json:
        data = request.get_json(silent=True) or {}
        b64_str = data.get("imageBase64") or data.get("image") or data.get("file")
        if b64_str:
            if "," in b64_str:
                b64_str = b64_str.split(",", 1)[1]
            try:
                file_bytes = base64.b64decode(b64_str)
            except Exception as e:
                return _err(f"Invalid base64 image data: {e}", 400)
        try:
            conf_thresh = float(data.get("confidence", 0.35))
        except (ValueError, TypeError):
            conf_thresh = 0.35
        condition_hint = data.get("conditionHint") or data.get("condition")
    else:
        target_file = request.files.get("image") or request.files.get("file")
        if target_file and target_file.filename != "":
            file_bytes = target_file.read()
        try:
            conf_thresh = float(request.form.get("confidence", 0.35))
        except (ValueError, TypeError):
            conf_thresh = 0.35
        condition_hint = request.form.get("conditionHint") or request.form.get("condition")

    if not file_bytes:
        return _err("No image file or imageBase64 provided.", 400)

    try:
        res = detect_leaf_disease_yolo(file_bytes, confidence_threshold=conf_thresh, condition_hint=condition_hint)
        return _ok(res)
    except Exception as exc:
        logger.exception("YOLO detection failed: %s", exc)
        return _err(f"YOLO detection error: {exc}", 500)



@api_bp.get("/esp32/status")
def api_esp32_status():
    """
    Check if a physical ESP32-CAM is reachable on the local network.
    """
    cam_ip = request.args.get("ip", "192.168.1.105")
    import requests
    try:
        r = requests.get(f"http://{cam_ip}/sensors", timeout=1.2)
        if r.status_code == 200:
            return _ok({"online": True, "ip": cam_ip, "data": r.json()})
    except Exception:
        pass
    return _ok({"online": False, "ip": cam_ip, "mode": "simulation_ready"})


# ─── ESP32-CAM & IoT Telemetry Ingestion ─────────────────────────────────────

@api_bp.route("/iot/telemetry", methods=["GET", "POST"])
def api_iot_telemetry():
    """
    Receive telemetry from ESP32-CAM or return latest cached telemetry.
    """
    global LATEST_IOT_TELEMETRY
    if request.method == "POST":
        data = request.get_json(silent=True) or {}
        if data:
            LATEST_IOT_TELEMETRY.update(data)
            LATEST_IOT_TELEMETRY["updatedAt"] = "Just now"
        return _ok({"status": "received", "data": LATEST_IOT_TELEMETRY})
    else:
        return _ok(LATEST_IOT_TELEMETRY)



# ─── Open-Ended AI Plant Expert Chatbot ───────────────────────────────────────

@api_bp.post("/plant-expert")
def api_plant_expert():
    """
    Open-ended AI Plant Expert Q&A grounded in the diagnosed plant context,
    live external botanical knowledge (Wikipedia), and configured LLM API keys.
    """
    import requests as http_req
    import urllib.parse

    data = request.get_json(silent=True) or {}
    question = str(data.get("question") or "").strip()
    if not question:
        return _err("Question is required.", 400)

    plant_context = data.get("plantContext") or {}
    history = data.get("history") or []
    preferred_lang = data.get("language") or "auto"

    if preferred_lang != "auto":
        target_lang = preferred_lang
    elif any("\u0900" <= ch <= "\u097f" for ch in question):
        target_lang = "hi"
    else:
        target_lang = "en"

    crop_name = str(plant_context.get("cropName") or "Crop plant")
    sci_name = str(plant_context.get("scientificName") or "").strip()
    query_name = sci_name or crop_name.split("(")[0].split("/")[0].strip()

    extracts = []
    sources = []
    if query_name:
        try:
            slug = urllib.parse.quote(query_name.replace(" ", "_"))
            wiki_res = http_req.get(
                f"https://en.wikipedia.org/api/rest_v1/page/summary/{slug}",
                headers={"User-Agent": "SmartFarmIQ-PlantExpert/1.0"},
                timeout=4,
            )
            if wiki_res.ok:
                wj = wiki_res.json()
                if wj.get("extract") and wj.get("type") != "disambiguation":
                    extracts.append(f"[Wikipedia: {wj.get('title')}] {wj.get('extract')}")
                    page_url = (wj.get("content_urls") or {}).get("desktop", {}).get("page")
                    if page_url:
                        sources.append({"title": f"Wikipedia: {wj.get('title')}", "url": page_url})
        except Exception:
            pass

    gemini_key = os.environ.get("GEMINI_API_KEY") or str(data.get("userApiKey") or "").strip()
    if gemini_key:
        try:
            system_prompt = (
                f"You are SmartFarmIQ's Personal AI Agricultural Expert for {crop_name} ({sci_name}). "
                f"Context: condition={plant_context.get('diseaseName')}, "
                f"prescription={plant_context.get('prescriptionSummary')}. "
                f"External verified knowledge: {' '.join(extracts)}. "
                f"Answer any open-ended agricultural question dynamically in language={target_lang}. "
                f"Never fabricate facts; if information cannot be verified, state so honestly."
            )
            contents = []
            for m in history[-12:]:
                if m.get("text"):
                    contents.append({
                        "role": "model" if m.get("role") == "assistant" else "user",
                        "parts": [{"text": str(m["text"])}],
                    })
            contents.append({"role": "user", "parts": [{"text": question}]})

            g_res = http_req.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={urllib.parse.quote(gemini_key)}",
                json={
                    "system_instruction": {"parts": [{"text": system_prompt}]},
                    "contents": contents,
                    "generationConfig": {"temperature": 0.35, "maxOutputTokens": 900},
                },
                timeout=15,
            )
            if g_res.ok:
                gj = g_res.json()
                answer = "".join(
                    p.get("text", "")
                    for p in (((gj.get("candidates") or [{}])[0].get("content") or {}).get("parts") or [])
                ).strip()
                if answer:
                    return jsonify({
                        "success": True,
                        "answer": answer,
                        "language": target_lang,
                        "engine": "gemini-flask",
                        "sources": sources,
                        "verified": True,
                        "needsKeyForFullLLM": False,
                    }), 200
        except Exception:
            pass

    if extracts:
        return jsonify({
            "success": True,
            "answer": "\n\n".join(extracts),
            "language": target_lang,
            "engine": "grounded-knowledge",
            "sources": sources,
            "verified": True,
            "needsKeyForFullLLM": True,
        }), 200

    return jsonify({
        "success": True,
        "answer": f"I could not verify reliable information for this specific question about {crop_name}. Please configure GEMINI_API_KEY on the server or consult a local agricultural specialist.",
        "language": target_lang,
        "engine": "grounded-knowledge",
        "sources": [],
        "verified": False,
        "needsKeyForFullLLM": True,
    }), 200

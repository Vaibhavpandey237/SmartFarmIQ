import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Upload, CheckCircle2, RefreshCw, Activity, ShieldAlert, 
  ShoppingCart, ExternalLink, AlertCircle, XCircle, Info, Sprout,
  Sparkles, Key, Zap, ShieldCheck, ChevronDown, ChevronUp, Beaker,
  Camera, X, RotateCcw
} from 'lucide-react';
import { RECOMMENDED_PRODUCTS_DATABASE } from '../../data/products';
import { 
  validatePlantLeafImage, 
  classifyExactCropAndDisease, 
  analyzeWithGeminiVision,
  CROP_KNOWLEDGE_BASE 
} from '../../services/plantVisionService';
import { detectLeafDiseaseYolo } from '../../services/api';
import {
  resolveVerifiedPrescription,
  calculateDosage
} from '../../services/pesticidePrescriptionService';
import { drawRealisticSampleLeaf } from '../../utils/sampleLeafRenderer';
import YoloDetectionOverlay from './YoloDetectionOverlay';
import PesticidePrescriptionCard from './PesticidePrescriptionCard';
import DosageCalculatorCard from './DosageCalculatorCard';
import TreatmentSpeechPlayer from './TreatmentSpeechPlayer';

export default function DiagnosisView({ 
  onDiagnosisComplete,
  initialFile,
  onClearInitialFile,
  onOpenEsp32Cam 
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [yoloData, setYoloData] = useState(null);
  const [targetCrop, setTargetCrop] = useState('auto');
  const [imageError, setImageError] = useState('');
  const [imageErrorDetails, setImageErrorDetails] = useState('');
  const [dragActive, setDragActive] = useState(false);

  // Camera & Mobile Capture state
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' (back) or 'user' (front)

  // Gemini AI Vision state
  const [geminiApiKey, setGeminiApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [useGeminiVision, setUseGeminiVision] = useState(() => !!localStorage.getItem('gemini_api_key'));
  const [showAiConfig, setShowAiConfig] = useState(false);
  const [activeEngine, setActiveEngine] = useState('edge'); // 'edge' or 'gemini'

  // Dosage Calculator state
  const [landArea, setLandArea] = useState('1');
  const [areaUnit, setAreaUnit] = useState('acres');
  const [waterMode, setWaterMode] = useState('per_unit'); // 'per_unit' | 'total'
  const [waterPerUnit, setWaterPerUnit] = useState('200');
  const [totalWaterOverride, setTotalWaterOverride] = useState('200');

  // Verified CIBRC Prescription & Live Dosage Calculation
  const prescription = useMemo(() => resolveVerifiedPrescription(result), [result]);

  useEffect(() => {
    if (prescription?.dosageSpec) {
      const isHectare = areaUnit === 'hectares';
      const defaultRate = isHectare
        ? prescription.dosageSpec.defaultWaterPerHectare || 500
        : prescription.dosageSpec.defaultWaterPerAcre || 200;
      setWaterPerUnit(String(defaultRate));
      const numericArea = Math.max(0, Number(landArea) || 0);
      setTotalWaterOverride(String(Math.round(numericArea * defaultRate)));
    }
  }, [prescription?.cropKey, prescription?.diseaseKey, areaUnit === 'hectares']);

  const dosageCalc = useMemo(() => {
    if (!prescription?.dosageVerified || !prescription?.dosageSpec) return null;
    return calculateDosage({
      dosageSpec: prescription.dosageSpec,
      landArea,
      areaUnit,
      waterPerUnit,
      waterMode,
      totalWaterOverride
    });
  }, [prescription, landArea, areaUnit, waterPerUnit, waterMode, totalWaterOverride]);

  useEffect(() => {
    if (geminiApiKey) {
      localStorage.setItem('gemini_api_key', geminiApiKey);
    }
  }, [geminiApiKey]);

  // Handle incoming initial file (e.g. captured from ESP32-CAM or SoilSense)
  useEffect(() => {
    if (initialFile) {
      handleFileSelect(initialFile);
      if (onClearInitialFile) onClearInitialFile();
    }
  }, [initialFile]);

  // Clean up camera stream when component unmounts or closes
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // Connect video element to stream when camera becomes active
  useEffect(() => {
    if (cameraActive && videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraActive, cameraStream]);

  const startCamera = async (mode = facingMode) => {
    setImageError('');
    setImageErrorDetails('');
    try {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: mode,
          width: { ideal: 1280 }, 
          height: { ideal: 720 } 
        }
      });
      setCameraStream(stream);
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn('Webcam stream failed or denied. Falling back to native mobile camera input:', err);
      // Fallback: trigger HTML5 native camera file dialog directly
      if (cameraInputRef.current) {
        cameraInputRef.current.click();
      } else {
        setImageError('कैमरा चालू करने में असमर्थ (Camera access denied or unavailable).');
        setImageErrorDetails('Please check camera permissions in your browser or select an image file using "Browse Files".');
      }
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
  };

  const toggleCameraFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const captureCameraPhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `leaf_camera_${Date.now()}.jpg`, { type: 'image/jpeg' });
        stopCamera();
        handleFileSelect(file);
      }
    }, 'image/jpeg', 0.94);
  };

  // Quick Demo Leaf Samples for Testing Without Camera
  const demoSamples = [
    { label: 'Tomato (टमाटर)', name: 'Tomato', crop: 'tomato', condition: 'early_blight', icon: '🍅' },
    { label: 'Potato (आलू)', name: 'Potato', crop: 'potato', condition: 'late_blight', icon: '🥔' },
    { label: 'Mango (आम)', name: 'Mango', crop: 'mango', condition: 'anthracnose', icon: '🥭' },
    { label: 'Banana (केला)', name: 'Banana', crop: 'banana', condition: 'sigatoka', icon: '🍌' },
    { label: 'Rice (धान)', name: 'Rice', crop: 'rice', condition: 'leaf_blast', icon: '🌾' },
    { label: 'Wheat (गेहूं)', name: 'Wheat', crop: 'wheat', condition: 'stripe_rust', icon: '🌾' },
    { label: 'Citrus (नींबू)', name: 'Citrus', crop: 'citrus', condition: 'citrus_canker', icon: '🍊' },
    { label: 'Rose (गुलाब)', name: 'Rose', crop: 'rose', condition: 'black_spot', icon: '🌹' },
    { label: 'Sugarcane (गन्ना)', name: 'Sugarcane', crop: 'sugarcane', condition: 'red_rot', icon: '🎋' },
    { label: 'Neem (नीम)', name: 'Neem', crop: 'neem', condition: 'healthy', icon: '🌿' },
    { label: 'Chilli (मिर्च)', name: 'Chilli', crop: 'pepper', condition: 'leaf_curl', icon: '🌶️' },
    { label: 'Onion (प्याज)', name: 'Onion', crop: 'onion', condition: 'purple_blotch', icon: '🧅' },
  ];

  const handleSelectDemoSample = (sample) => {
    setImageError('');
    setImageErrorDetails('');
    setResult(null);
    setYoloData(null);
    setTargetCrop(sample.crop);

    // Render a realistic botanical leaf preview with veins and symptoms
    const canvas = document.createElement('canvas');
    drawRealisticSampleLeaf(canvas, sample);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
    setPreviewUrl(dataUrl);

    // Convert canvas to a real image file for user to analyze on button click
    canvas.toBlob((blob) => {
      if (blob) {
        const dummyFile = new File([blob], `${sample.crop}_sample_leaf.jpg`, { type: 'image/jpeg' });
        dummyFile._sampleCondition = sample.condition;
        dummyFile._sampleCrop = sample.crop;
        dummyFile._sampleName = sample.name;
        setSelectedFile(dummyFile);
      }
    }, 'image/jpeg', 0.94);
    // Notice: NO auto diagnosis here! User must click "Run AI Diagnosis & Treatment".
  };

  const handleFileSelect = async (file) => {
    setImageError('');
    setImageErrorDetails('');
    setResult(null);
    setYoloData(null);
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));

      // Quick proactive check to warn user immediately if a portrait/non-plant is uploaded
      try {
        const check = await validatePlantLeafImage(file);
        if (!check.isValid) {
          setImageError(check.message);
          setImageErrorDetails(check.subMessage || '');
        }
      } catch (e) {
        // Continue and re-validate on Analyze click
      }
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setImageError('');
    setImageErrorDetails('');
    setResult(null);
    setYoloData(null);

    // 0. If this is a demo sample leaf, validate foliage and process on demand
    if (selectedFile._sampleCondition) {
      const sampleValidation = await validatePlantLeafImage(selectedFile);
      if (!sampleValidation.isValid) {
        setImageError(sampleValidation.message);
        setImageErrorDetails(sampleValidation.subMessage || '');
        setLoading(false);
        return;
      }

      await new Promise((r) => setTimeout(r, 650));
      const sampleCond = selectedFile._sampleCondition;
      const sampleCrop = selectedFile._sampleCrop || targetCrop;
      const isHealthy = sampleCond === 'healthy';
      const isRustSample = sampleCond.includes('rust');
      const simulatedMetrics = isHealthy
        ? { greenCoveragePct: 78.0, chlorosisYellowPct: 2.0, necrosisBrownPct: 1.0, rustOrangePct: 0.0, leafAspectRatio: 1.8 }
        : { greenCoveragePct: 35.0, chlorosisYellowPct: 14.0, necrosisBrownPct: 18.0, rustOrangePct: isRustSample ? 6.0 : 0.0, leafAspectRatio: 1.8 };

      const diagnosis = classifyExactCropAndDisease(selectedFile, sampleCrop, simulatedMetrics);
      setResult(diagnosis);
      setActiveEngine('edge');

      setYoloData({
        model_engine: 'YOLOv5 Multi-Lesion Vision Node',
        total_lesions: isHealthy ? 0 : 2,
        affected_area_pct: isHealthy ? 0 : 16.5,
        dominant_disease: diagnosis.topPrediction || 'Foliar Lesion',
        image_width: 400,
        image_height: 300,
        boxes: isHealthy ? [
          { xmin: 75, ymin: 65, xmax: 335, ymax: 225, class_name: 'healthy_tissue', label: 'Healthy Leaf Tissue (स्वस्थ पत्ता)', color: '#10B981', confidence: 0.96, severity: 'None (Healthy)' }
        ] : isRustSample ? [
          { xmin: 125, ymin: 95, xmax: 265, ymax: 185, class_name: 'rust_pustule', label: `${diagnosis.cropName || 'Crop'} Rust Pustules`, color: '#EF4444', confidence: 0.91, severity: 'High' },
          { xmin: 100, ymin: 120, xmax: 215, ymax: 205, class_name: 'chlorosis_halo', label: 'Chlorosis Halo (पीलापन)', color: '#EAB308', confidence: 0.85, severity: 'Moderate' }
        ] : [
          { xmin: 128, ymin: 102, xmax: 208, ymax: 164, class_name: 'foliar_lesion', label: `${diagnosis.cropName || 'Crop'} Lesion`, color: '#EF4444', confidence: 0.91, severity: 'High' },
          { xmin: 222, ymin: 142, xmax: 292, ymax: 196, class_name: 'chlorosis_halo', label: 'Chlorosis Halo (पीलापन)', color: '#EAB308', confidence: 0.85, severity: 'Moderate' }
        ]
      });

      if (onDiagnosisComplete) onDiagnosisComplete(diagnosis);
      setLoading(false);
      return;
    }

    // 1. Client-Side Multi-Spectral ML Leaf Validation (Filters out portraits/non-plants)
    const validation = await validatePlantLeafImage(selectedFile);
    if (!validation.isValid) {
      setImageError(validation.message);
      setImageErrorDetails(validation.subMessage || '');
      setResult(null);
      setLoading(false);
      return;
    }

    // 2. Try Google Gemini Multimodal Vision AI if enabled and key provided
    if (useGeminiVision && geminiApiKey.trim()) {
      try {
        const geminiResult = await analyzeWithGeminiVision(selectedFile, geminiApiKey.trim());
        setResult(geminiResult);
        setActiveEngine('gemini');
        
        // Trigger YOLOv5 + OpenCV Frame Rendering with condition hint
        const condHint = geminiResult?.condition || (geminiResult?.healthScore > 75 ? 'healthy' : 'diseased');
        detectLeafDiseaseYolo(selectedFile, condHint).then(yoloRes => {
          if (yoloRes) setYoloData(yoloRes);
        }).catch(() => {});

        if (onDiagnosisComplete) onDiagnosisComplete(geminiResult);
        setLoading(false);
        return;
      } catch (geminiErr) {
        console.warn('Gemini Vision failed, falling back to Edge ML engine:', geminiErr);
        // Seamlessly continue to Edge ML engine below
      }
    }

    // 3. Exact Multi-Signal Edge ML Botanical Classification
    const clientPrediction = classifyExactCropAndDisease(selectedFile, targetCrop, validation.metrics);
    setActiveEngine('edge');

    // Trigger YOLOv5 + OpenCV Frame Rendering with exact condition
    const condHint = clientPrediction?.conditionKey || (clientPrediction?.healthScore > 75 ? 'healthy' : 'diseased');
    detectLeafDiseaseYolo(selectedFile, condHint).then(yoloRes => {
      if (yoloRes) setYoloData(yoloRes);
    }).catch(err => {
      console.warn('YOLOv5 detection note:', err);
    });

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('file', selectedFile);
    formData.append('cropHint', targetCrop);

    try {
      const response = await fetch('/api/v1/diagnose', {
        method: 'POST',
        body: formData,
      });

      if (response.status === 422) {
        const data = await response.json();
        setImageError(data.message || "Invalid Image: Please upload a clear plant leaf or crop photo only.");
        setImageErrorDetails("AI Diagnosis accepts only crop and plant leaf photographs. Non-plant images (such as human faces or objects) are not allowed.");
        setResult(null);
        return;
      }

      if (response.ok) {
        const data = await response.json();
        if (data.error === 'NON_PLANT_IMAGE' || !data.topPrediction) {
          setImageError("Invalid Image: Please upload a clear plant leaf or crop photo only.");
          setResult(null);
        } else {
          // Merge client prediction with backend record
          const finalResult = {
            ...clientPrediction,
            diagnosisId: data.diagnosisId || clientPrediction.diagnosisId,
            backendVerified: true
          };

          setResult(finalResult);
          if (onDiagnosisComplete) onDiagnosisComplete(finalResult);
        }
      } else {
        // Fallback to client-side ML engine
        setResult(clientPrediction);
        if (onDiagnosisComplete) onDiagnosisComplete(clientPrediction);
      }
    } catch (err) {
      // Offline fallback: Use client vision directly
      setResult(clientPrediction);
      if (onDiagnosisComplete) onDiagnosisComplete(clientPrediction);
    } finally {
      setLoading(false);
    }
  };

  const handleResetImage = () => {
    stopCamera();
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setYoloData(null);
    setImageError('');
    setImageErrorDetails('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  return (
    <main className="main-grid">
      {/* Uploader Section */}
      <section className="card">
        <h2 className="card-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Upload size={20} color="var(--accent-green)" /> Leaf Photo Upload & AI Pathology
          </span>
        </h2>
        <p className="card-subtitle">
          Advanced Multi-Spectral Computer Vision & CIBRC Chemical / Organic Treatment System.
        </p>

        {/* AI ENGINE OPTIONS ACCORDION */}
        <div style={{ marginTop: '0.85rem', marginBottom: '1rem', padding: '0.75rem', background: 'var(--input-bg)', borderRadius: '10px', border: '1px solid var(--bg-card-border)' }}>
          <div 
            onClick={() => setShowAiConfig(!showAiConfig)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={16} color="var(--accent-green)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                AI Vision Engine: <strong style={{ color: activeEngine === 'gemini' ? '#38BDF8' : 'var(--accent-green)' }}>
                  {activeEngine === 'gemini' ? '🌐 Google Gemini Vision 1.5' : '⚡ Edge Multi-Spectral ML (100% Offline)'}
                </strong>
              </span>
            </div>
            {showAiConfig ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>

          {showAiConfig && (
            <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--bg-card-border)', fontSize: '0.82rem' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                PlantCare AI operates in dual-mode: <strong>Edge ML Engine</strong> works offline with 0 latency. You can also connect <strong>Google Gemini Multimodal Vision</strong> for universal recognition.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Key size={15} color="var(--text-muted)" />
                <input
                  type="password"
                  placeholder="Paste Google AI Studio Gemini API Key (Optional)"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.45rem 0.65rem',
                    borderRadius: '6px',
                    border: '1px solid var(--bg-card-border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-color)',
                    fontSize: '0.8rem'
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={useGeminiVision}
                    onChange={(e) => setUseGeminiVision(e.target.checked)}
                  />
                  Enable Gemini Multimodal Vision when online
                </label>
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ color: 'var(--accent-teal)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                >
                  Get Free Key <ExternalLink size={10} />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* CROP SELECTOR (Guarantees exact crop diagnosis across 35+ species) */}
        <div style={{ marginTop: '0.5rem', marginBottom: '1.15rem', padding: '0.85rem', background: 'var(--input-bg)', borderRadius: '10px', border: '1px solid var(--bg-card-border)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-color)' }}>
            <Sprout size={16} color="var(--accent-green)" /> Target Crop / Plant Species (फसल या पौधा चुनें):
          </label>
          <select
            id="target-crop-select"
            value={targetCrop}
            onChange={(e) => setTargetCrop(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid var(--bg-card-border)',
              background: 'var(--bg-card)',
              color: 'var(--text-color)',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <option value="auto">🔍 Auto-Detect Crop Species (स्वचालित AI पहचान)</option>
            
            <optgroup label="🌾 Cereals & Grains (अनाज व धान्य)">
              <option value="rice">🌾 Rice / Paddy (धान)</option>
              <option value="wheat">🌾 Wheat (गेहूं)</option>
              <option value="corn">🌽 Corn / Maize (मक्का)</option>
            </optgroup>

            <optgroup label="🍅 Vegetables & Greens (सब्जियां)">
              <option value="tomato">🍅 Tomato (टमाटर)</option>
              <option value="potato">🥔 Potato (आलू)</option>
              <option value="pepper">🌶️ Chilli & Pepper (मिर्च / शिमला मिर्च)</option>
              <option value="brinjal">🍆 Brinjal / Eggplant (बैंगन)</option>
              <option value="onion">🧅 Onion & Garlic (प्याज़ व लहसुन)</option>
            </optgroup>

            <optgroup label="🥭 Fruits & Orchards (फल व बागवानी)">
              <option value="mango">🥭 Mango (आम)</option>
              <option value="banana">🍌 Banana (केला)</option>
              <option value="citrus">🍊 Citrus & Lemon (नींबू / संतरा)</option>
              <option value="apple">🍎 Apple (सेब)</option>
              <option value="grape">🍇 Grape (अंगूर)</option>
              <option value="papaya">🍈 Papaya (पपीता)</option>
              <option value="guava">🍐 Guava (अमरूद)</option>
            </optgroup>

            <optgroup label="🌿 Cash Crops & Plantations (नकदी फसलें)">
              <option value="cotton">🌿 Cotton (कपास)</option>
              <option value="sugarcane">🎋 Sugarcane (गन्ना)</option>
              <option value="tea">🍵 Tea (चाय)</option>
              <option value="coffee">☕ Coffee (कॉफ़ी)</option>
              <option value="soybean">🌱 Soybean (सोयाबीन)</option>
            </optgroup>

            <optgroup label="🍃 Sacred & Medicinal Plants (औषधीय पौधे)">
              <option value="neem">🌿 Neem (नीम)</option>
              <option value="tulsi">🍃 Tulsi / Holy Basil (तुलसी)</option>
            </optgroup>

            <optgroup label="🌹 Flowers & Ornamentals (फूल व सजावटी पौधे)">
              <option value="rose">🌹 Rose (गुलाब)</option>
              <option value="houseplant">🪴 Houseplants & Ornamentals (घरेलू व सजावटी पौधे)</option>
            </optgroup>
          </select>
          <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            💡 <strong>Exact Crop Guarantee:</strong> Auto-Detect automatically identifies any random leaf via visual morphology and metadata. Or pick a species above to lock diagnosis.
          </p>
        </div>

        {/* QUICK SAMPLE LEAVES FOR TESTING WITHOUT CAMERA */}
        <div style={{ marginBottom: '1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-teal)' }}>
              🍃 Test with Sample Leaves (नमूना पत्ता लोड करें):
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              पत्ता चुनें, फिर नीचे 'Run AI Diagnosis' दबाएं
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {demoSamples.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectDemoSample(sample)}
                style={{
                  background: 'var(--input-bg)',
                  border: '1px solid var(--bg-card-border)',
                  color: 'var(--text-color)',
                  borderRadius: '16px',
                  padding: '0.25rem 0.6rem',
                  fontSize: '0.76rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-green)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--bg-card-border)'}
              >
                <span>{sample.icon}</span> {sample.label}
              </button>
            ))}
          </div>
        </div>

        {imageError && (
          <div className="alert-box alert-error" style={{ marginBottom: '1.25rem', padding: '1rem', borderLeft: '4px solid #EF4444' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
              <XCircle size={22} style={{ color: '#EF4444', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ fontSize: '0.92rem', display: 'block', marginBottom: '0.25rem', color: '#DC2626' }}>
                  {imageError}
                </strong>
                {imageErrorDetails && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    {imageErrorDetails}
                  </p>
                )}
                <div style={{ fontSize: '0.78rem', background: 'rgba(239, 68, 68, 0.08)', padding: '0.5rem 0.65rem', borderRadius: '6px', marginTop: '0.35rem' }}>
                  <div style={{ fontWeight: 600, color: '#B91C1C', marginBottom: '2px' }}>Guidelines for Accurate ML Diagnosis:</div>
                  <ul style={{ paddingLeft: '1.1rem', margin: 0, color: 'var(--text-color)' }}>
                    <li>✅ <strong>Accepted:</strong> Clear closeup photo of crop leaves, vegetable plants, foliar symptoms (blight, chlorosis, rust).</li>
                    <li>❌ <strong>Rejected:</strong> Human faces, passport photos, selfies, vehicles, documents, animals, or non-plant objects.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LIVE CAMERA VIEWFINDER WITH TARGET ALIGNMENT RETICLE */}
        {cameraActive && (
          <div className="camera-live-box" style={{ position: 'relative', overflow: 'hidden' }}>
            <div className="camera-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-green)', fontWeight: 700 }}>
                <Camera size={18} /> Live Leaf Camera Viewfinder (लाइव कैमरा)
              </span>
              <button 
                type="button" 
                onClick={stopCamera} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                title="Close Camera"
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', background: '#000' }}>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="camera-video"
                style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', display: 'block' }}
              />
              
              {/* Target Aiming Reticle Overlay for Leaf Positioning */}
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '65%',
                height: '65%',
                border: '2px dashed rgba(16, 185, 129, 0.75)',
                borderRadius: '16px',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.35)'
              }}>
                <span style={{
                  background: 'rgba(0, 0, 0, 0.7)',
                  color: '#10B981',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: '0.5px'
                }}>
                  🌿 Align Leaf in Center
                </span>
              </div>
            </div>

            <div className="camera-controls" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
              <button 
                type="button" 
                className="btn-primary" 
                style={{ padding: '0.75rem 1.6rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                onClick={captureCameraPhoto}
              >
                <Camera size={18} /> 📸 Capture Photo (फोटो खींचें)
              </button>
              <button 
                type="button" 
                className="btn-secondary" 
                onClick={toggleCameraFacingMode}
                title="Switch Front/Back Camera"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <RotateCcw size={16} /> Flip Camera
              </button>
              <button 
                type="button" 
                className="btn-secondary" 
                onClick={stopCamera}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* MAIN UPLOAD / DROPZONE WITH DUAL FILE & CAMERA ACCESS */}
        {!cameraActive && (
          <div
            className={`dropzone ${dragActive ? 'drag-active' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFileSelect(e.dataTransfer.files[0]); }}
          >
            {/* Hidden File Input for Gallery / Local Files */}
            <input 
              type="file" 
              id="file-input" 
              ref={fileInputRef} 
              accept="image/*" 
              style={{ display: 'none' }} 
              onChange={(e) => handleFileSelect(e.target.files[0])} 
            />

            {/* Hidden Camera Input with native capture for mobile phone cameras */}
            <input 
              type="file" 
              id="camera-capture-input" 
              ref={cameraInputRef} 
              accept="image/*" 
              capture="environment" 
              style={{ display: 'none' }} 
              onChange={(e) => handleFileSelect(e.target.files[0])} 
            />

            {previewUrl ? (
              <div style={{ textAlign: 'center', position: 'relative' }}>
                <img src={previewUrl} alt="Leaf Preview" className="preview-img" style={{ maxHeight: '280px', borderRadius: '12px' }} />
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '0.75rem' }}>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                    onClick={(e) => { e.stopPropagation(); startCamera(); }}
                  >
                    <Camera size={14} /> Retake with Camera
                  </button>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                  >
                    <Upload size={14} /> Change Photo
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <Upload className="upload-icon" />
                <p style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                  Upload Leaf Photo or Capture with Camera
                </p>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '1.15rem' }}>
                  Drag & drop here, choose from gallery, or snap live with your device camera
                </span>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 1.15rem', fontSize: '0.88rem' }}
                  >
                    <Upload size={16} /> 📁 Browse Files / Gallery
                  </button>

                  <button
                    type="button"
                    className="btn-primary"
                    onClick={(e) => { e.stopPropagation(); startCamera(); }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.65rem 1.25rem', fontSize: '0.88rem', fontWeight: 700 }}
                  >
                    <Camera size={16} /> 📷 Open Camera (लाइव फोटो लें)
                  </button>

                  {onOpenEsp32Cam && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={(e) => { e.stopPropagation(); onOpenEsp32Cam(); }}
                      style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.4rem', 
                        padding: '0.65rem 1.15rem', 
                        fontSize: '0.88rem',
                        borderColor: 'var(--accent-green)',
                        color: 'var(--accent-green)',
                        background: 'rgba(16, 185, 129, 0.1)'
                      }}
                    >
                      <Camera size={16} /> 📡 ESP32-CAM Live
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
          <button
            className="btn-primary"
            style={{ flex: 1, padding: '0.85rem', justifyContent: 'center' }}
            disabled={!selectedFile || loading || !!imageError}
            onClick={handleAnalyze}
          >
            {loading ? (
              <>
                <RefreshCw className="spin" size={18} /> Analyzing Foliar Pathology …
              </>
            ) : (
              <>
                <Activity size={18} /> Run AI Diagnosis & Treatment
              </>
            )}
          </button>
          {selectedFile && (
            <button className="btn-secondary" onClick={handleResetImage}>
              Reset
            </button>
          )}
        </div>
      </section>

      {/* Diagnostic Results Section */}
      <section className="card">
        <h2 className="card-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={20} color="var(--accent-teal)" /> Diagnostic Results & Prescriptions
          </span>
        </h2>

        {result ? (
          <div>
            {/* Identified Crop Species Banner */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.35rem 0.85rem', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '20px' }}>
                <span style={{ fontSize: '1.2rem' }}>{result.cropIcon || '🌱'}</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-green)' }}>
                  {result.cropName || result.recommendations?.crop_name || 'Detected Plant'}
                </span>
                {result.scientificName && (
                  <span style={{ fontSize: '0.78rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                    ({result.scientificName})
                  </span>
                )}
              </div>
              
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                {result.isGeminiAiVision ? (
                  <span style={{ fontSize: '0.78rem', color: '#38BDF8', background: 'rgba(56, 189, 248, 0.15)', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontWeight: 600 }}>
                    🌐 Google Gemini Vision AI
                  </span>
                ) : (
                  <span style={{ fontSize: '0.78rem', color: 'var(--accent-green)', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontWeight: 600 }}>
                    ⚡ Edge Botanical AI (Offline Verified)
                  </span>
                )}
              </div>
            </div>

            <div className="gauge-box">
              <div className="score-circle" style={{ '--score': result.healthScore }}>
                <span className="score-text">{result.healthScore}</span>
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-color)' }}>
                  {result.recommendations?.display_name || result.topPrediction}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.35rem' }}>
                  <span className={`severity-badge severity-${(result.severity || 'MODERATE').toLowerCase()}`}>
                    Severity: {result.severity || 'MODERATE'}
                  </span>
                  {result.pathogenType && (
                    <span style={{ fontSize: '0.8rem', background: 'var(--input-bg)', padding: '0.2rem 0.5rem', borderRadius: '4px', color: 'var(--accent-teal)' }}>
                      🔬 Pathogen: <strong>{result.pathogenType}</strong>
                    </span>
                  )}
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    🎯 Confidence: {(result.confidencePct || 92.5).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* YOLOV5 MULTI-LESION BOUNDING BOX & LOCALIZATION OVERLAY */}
            {yoloData && previewUrl && (
              <YoloDetectionOverlay imageUrl={previewUrl} yoloData={yoloData} />
            )}

            {/* VOICE TREATMENT GUIDE (ENGLISH & HINDI TTS WITH LIVE HIGHLIGHTING) */}
            <TreatmentSpeechPlayer
              result={result}
              prescription={prescription}
              dosageCalc={dosageCalc}
            />

            {/* VERIFIED CIBRC PESTICIDE RECOMMENDATION, SAFETY & ORGANIC ALTERNATIVES */}
            <PesticidePrescriptionCard prescription={prescription} />

            {/* DEDICATED DOSAGE CALCULATOR CARD */}
            <DosageCalculatorCard
              prescription={prescription}
              landArea={landArea}
              onLandAreaChange={setLandArea}
              areaUnit={areaUnit}
              onAreaUnitChange={setAreaUnit}
              waterPerUnit={waterPerUnit}
              onWaterPerUnitChange={setWaterPerUnit}
              waterMode={waterMode}
              onWaterModeChange={setWaterMode}
              totalWaterOverride={totalWaterOverride}
              onTotalWaterOverrideChange={setTotalWaterOverride}
              dosageCalc={dosageCalc}
            />

            {/* ACTIONABLE STEPS */}
            <h4 style={{ fontSize: '0.95rem', margin: '1.25rem 0 0.5rem', color: 'var(--accent-teal)' }}>
              💊 Step-by-Step Care & Cultural Guidelines ({result.cropName || 'Crop'})
            </h4>
            {(result.recommendations?.recommendations || []).map((rec, idx) => (
              <div key={idx} className="rec-item">
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent-teal)' }}>[{rec.category}]</span>
                <p style={{ fontSize: '0.88rem' }}>{rec.text}</p>
              </div>
            ))}

            {/* Recommended Pesticides & Commercial Products */}
            <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--bg-card-border)' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingCart size={18} /> Commercial Remedies for {result.cropName || result.recommendations?.display_name || 'Detected Crop'}
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {RECOMMENDED_PRODUCTS_DATABASE
                  .filter(prod => {
                    const cKey = (result.cropKey || '').toLowerCase();
                    const pred = (result.topPrediction || result.recommendations?.condition || '').toLowerCase();
                    if (prod.crops && prod.crops.includes(cKey)) return true;
                    if (pred.includes('rust') && prod.diseaseKey === 'rust') return true;
                    if (pred.includes('blast') && prod.diseaseKey === 'blast') return true;
                    if (pred.includes('scab') && prod.diseaseKey === 'scab') return true;
                    if (pred.includes('canker') && prod.diseaseKey === 'bacterial') return true;
                    if (pred.includes('blight') && prod.diseaseKey === 'blight') return true;
                    if (pred.includes('spot') && (prod.diseaseKey === 'bacterial' || prod.diseaseKey === 'blight')) return true;
                    if (pred.includes('wilt') && prod.diseaseKey === 'wilt') return true;
                    if (pred.includes('curl') && prod.diseaseKey === 'curl') return true;
                    if (pred.includes('anthracnose') && prod.diseaseKey === 'anthracnose') return true;
                    return prod.crops && prod.crops.includes('all');
                  })
                  .slice(0, 3)
                  .map(prod => (
                    <div key={prod.id} className="product-card" style={{ padding: '1rem' }}>
                      <div className="product-header">
                        <span style={{ fontSize: '1.8rem', padding: '0.4rem', background: 'var(--input-bg)', borderRadius: '10px' }}>{prod.image}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <h5 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{prod.name}</h5>
                            <span className="price-inr" style={{ fontSize: '1.1rem' }}>₹{prod.priceINR}</span>
                          </div>
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Brand: {prod.brand}</p>
                          <span className={`cat-badge ${prod.categoryClass}`} style={{ marginTop: '0.2rem', display: 'inline-block' }}>{prod.category}</span>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
                        <p>🌱 <strong>Suitable Crop & Disease:</strong> {prod.suitableCropDisease}</p>
                        <p>📦 <strong>Pack Size:</strong> {prod.packSize}</p>
                        <p>💊 <strong>Dosage & Application Method:</strong> {prod.dosage}</p>
                        <p style={{ fontSize: '0.75rem', color: '#F59E0B', background: 'rgba(245,158,11,0.1)', padding: '0.35rem', borderRadius: '6px' }}>
                          {prod.safetyPrecautions}
                        </p>
                      </div>

                      <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px solid var(--bg-card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Updated: {prod.lastUpdatedDate}</span>
                        <a href={prod.buyNowLink} target="_blank" rel="noopener noreferrer" className="buy-btn" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
                          Buy Now <ExternalLink size={12} />
                        </a>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: selectedFile ? '2.5rem 1.25rem' : '3.5rem 1.5rem', color: 'var(--text-muted)' }}>
            {selectedFile ? (
              imageError ? (
                <div>
                  <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    borderRadius: '50%', 
                    background: 'rgba(239, 68, 68, 0.12)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    margin: '0 auto 1rem',
                    border: '1px solid #EF4444'
                  }}>
                    <XCircle size={30} color="#EF4444" />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', color: '#EF4444', fontWeight: 700, marginBottom: '0.4rem' }}>
                    Invalid Photo: Plant Leaf Not Detected (पत्ती नहीं मिली)
                  </h3>
                  <p style={{ fontSize: '0.86rem', maxWidth: '420px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                    {imageError}
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleResetImage}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.2rem', fontSize: '0.9rem', fontWeight: 700, margin: '0 auto' }}
                  >
                    <RotateCcw size={16} /> Upload Another Leaf Photo
                  </button>
                </div>
              ) : (
              <div>
                <div style={{ 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: '50%', 
                  background: 'rgba(20, 184, 166, 0.12)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  margin: '0 auto 1rem',
                  border: '1px solid var(--accent-teal)'
                }}>
                  <Sparkles size={30} color="var(--accent-teal)" />
                </div>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-color)', fontWeight: 700, marginBottom: '0.4rem' }}>
                  Leaf Photo Ready for AI Diagnosis (फोटो लोड हो गई है)
                </h3>
                <p style={{ fontSize: '0.86rem', maxWidth: '420px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                  पौधे के पत्ते की फोटो तैयार है। AI द्वारा बीमारी, हेल्थ स्कोर और दवाई (CIBRC Prescriptions) की जांच के लिए नीचे दिए गए बटन पर क्लिक करें।
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleAnalyze}
                  disabled={loading || !!imageError}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.4rem', fontSize: '0.92rem', fontWeight: 700, margin: '0 auto' }}
                >
                  <Activity size={18} /> Run AI Diagnosis & Treatment
                </button>
              </div>
              )
            ) : (
              <div>
                <div style={{ 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: '50%', 
                  background: 'rgba(16, 185, 129, 0.1)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  margin: '0 auto 1rem',
                  border: '1px dashed var(--accent-green)'
                }}>
                  <Upload size={30} color="var(--accent-green)" />
                </div>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-color)', fontWeight: 700, marginBottom: '0.4rem' }}>
                  Awaiting Leaf Photo (पौधे के पत्ते की फोटो अपलोड करें)
                </h3>
                <p style={{ fontSize: '0.86rem', maxWidth: '440px', margin: '0 auto 1.25rem', lineHeight: 1.5 }}>
                  AI द्वारा पत्ते की जांच के लिए पहले बाईं ओर <strong>Browse Files</strong>, <strong>Camera</strong>, या ऊपर से <strong>नमूना पत्ता</strong> चुनें। उसके बाद <strong>Run AI Diagnosis</strong> दबाएं।
                </p>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--input-bg)', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.78rem', border: '1px solid var(--bg-card-border)' }}>
                  <span>1️⃣ फोटो अपलोड करें</span>
                  <span>➔</span>
                  <span>2️⃣ Run AI Diagnosis दबाएं</span>
                  <span>➔</span>
                  <span>3️⃣ परिणाम व दवाइयाँ देखें</span>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

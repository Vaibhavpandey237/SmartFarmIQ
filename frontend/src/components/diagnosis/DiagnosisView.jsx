import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  validatePlantLeafImage,
  classifyExactCropAndDisease,
  analyzeWithGeminiVision
} from '../../services/plantVisionService';
import { detectLeafDiseaseYolo } from '../../services/api';
import {
  resolveVerifiedPrescription,
  calculateDosage
} from '../../services/pesticidePrescriptionService';
import { stopAllSmartFarmSpeech } from '../../utils/speechPlayer';
import DiagnosisUploadPage from './DiagnosisUploadPage';
import DiagnosisResultsPage from './DiagnosisResultsPage';

export default function DiagnosisView({
  onDiagnosisComplete,
  initialFile,
  onClearInitialFile,
  onOpenEsp32Cam
}) {
  // Two-page state: 'upload' (Page 1) | 'results' (Page 2)
  const [diagnosisPage, setDiagnosisPage] = useState('upload');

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
  const [facingMode, setFacingMode] = useState('environment');

  // Gemini AI Vision state
  const [geminiApiKey, setGeminiApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [useGeminiVision, setUseGeminiVision] = useState(() => !!localStorage.getItem('gemini_api_key'));
  const [showAiConfig, setShowAiConfig] = useState(false);
  const [activeEngine, setActiveEngine] = useState('edge');

  // Dosage Calculator state (preserved across page navigation)
  const [landArea, setLandArea] = useState('1');
  const [areaUnit, setAreaUnit] = useState('acres');
  const [waterMode, setWaterMode] = useState('per_unit');
  const [waterPerUnit, setWaterPerUnit] = useState('200');
  const [totalWaterOverride, setTotalWaterOverride] = useState('200');

  // Persisted AI Plant Expert conversation session
  const [persistedChatSession, setPersistedChatSession] = useState(null);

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

  // Handle incoming initial file (e.g., captured from ESP32-CAM or SoilSense)
  useEffect(() => {
    if (initialFile) {
      setDiagnosisPage('upload');
      handleFileSelect(initialFile);
      if (onClearInitialFile) onClearInitialFile();
    }
  }, [initialFile]);

  // Clean up camera stream & speech on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
      stopAllSmartFarmSpeech();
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
        cameraStream.getTracks().forEach((track) => track.stop());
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
      cameraStream.getTracks().forEach((track) => track.stop());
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

  const handleFileSelect = async (file) => {
    setImageError('');
    setImageErrorDetails('');
    setResult(null);
    setYoloData(null);
    setPersistedChatSession(null);

    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setImageError('अमान्य फाइल: कृपया केवल पौधे के पत्ते की इमेज (JPG, PNG, WEBP) अपलोड करें।');
      setImageErrorDetails('Only real plant leaf image files are accepted for AI diagnosis.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));

    // Proactive check to warn immediately if non-plant is uploaded (image preview preserved)
    try {
      const check = await validatePlantLeafImage(file);
      if (!check.isValid) {
        setImageError(check.message);
        setImageErrorDetails(check.subMessage || '');
      }
    } catch {
      // Re-validated strictly on Analyze click
    }
  };

  const navigateToResults = () => {
    setDiagnosisPage('results');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateBackToDiagnosis = () => {
    stopAllSmartFarmSpeech();
    setDiagnosisPage('upload');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setImageError('कृपया पहले असली पौधे के पत्ते की फोटो अपलोड करें या कैमरे से खींचें।');
      setImageErrorDetails('No plant leaf photo uploaded. Please upload or capture a real leaf image first.');
      return;
    }

    setLoading(true);
    setImageError('');
    setImageErrorDetails('');

    // 1. Client-Side Multi-Spectral ML Leaf Validation (preserves image on failure)
    const validation = await validatePlantLeafImage(selectedFile);
    if (!validation.isValid) {
      setImageError(validation.message);
      setImageErrorDetails(validation.subMessage || '');
      setLoading(false);
      return;
    }

    // 2. Try Google Gemini Multimodal Vision AI if enabled and key provided
    if (useGeminiVision && geminiApiKey.trim()) {
      try {
        const geminiResult = await analyzeWithGeminiVision(selectedFile, geminiApiKey.trim());
        const condHint = geminiResult?.condition || (geminiResult?.healthScore > 75 ? 'healthy' : 'diseased');
        const yoloRes = await detectLeafDiseaseYolo(selectedFile, condHint).catch(() => null);

        setResult(geminiResult);
        if (yoloRes) setYoloData(yoloRes);
        setActiveEngine('gemini');

        if (onDiagnosisComplete) onDiagnosisComplete(geminiResult);
        setLoading(false);
        navigateToResults();
        return;
      } catch (geminiErr) {
        console.warn('Gemini Vision failed, falling back to Edge ML engine:', geminiErr);
      }
    }

    // 3. Exact Multi-Signal Edge ML Botanical Classification + YOLOv5 Lesion Detection
    const clientPrediction = classifyExactCropAndDisease(selectedFile, targetCrop, validation.metrics);
    setActiveEngine('edge');

    const condHint = clientPrediction?.conditionKey || (clientPrediction?.healthScore > 75 ? 'healthy' : 'diseased');
    const yoloPromise = detectLeafDiseaseYolo(selectedFile, condHint).catch((err) => {
      console.warn('YOLOv5 detection note:', err);
      return null;
    });

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('file', selectedFile);
    formData.append('cropHint', targetCrop);

    try {
      const [response, yoloRes] = await Promise.all([
        fetch('/api/v1/diagnose', { method: 'POST', body: formData }),
        yoloPromise
      ]);

      if (response.status === 422) {
        const data = await response.json();
        setImageError(data.message || 'Invalid Image: Please upload a clear plant leaf or crop photo only.');
        setImageErrorDetails('AI Diagnosis accepts only crop and plant leaf photographs. Non-plant images (such as human faces or objects) are not allowed.');
        return;
      }

      if (yoloRes) setYoloData(yoloRes);

      if (response.ok) {
        const data = await response.json();
        if (data.error === 'NON_PLANT_IMAGE' || !data.topPrediction) {
          setImageError('Invalid Image: Please upload a clear plant leaf or crop photo only.');
          return;
        }
        const finalResult = {
          ...clientPrediction,
          diagnosisId: data.diagnosisId || clientPrediction.diagnosisId,
          backendVerified: true
        };
        setResult(finalResult);
        if (onDiagnosisComplete) onDiagnosisComplete(finalResult);
      } else {
        setResult(clientPrediction);
        if (onDiagnosisComplete) onDiagnosisComplete(clientPrediction);
      }

      navigateToResults();
    } catch {
      const yoloRes = await yoloPromise;
      if (yoloRes) setYoloData(yoloRes);
      setResult(clientPrediction);
      if (onDiagnosisComplete) onDiagnosisComplete(clientPrediction);
      navigateToResults();
    } finally {
      setLoading(false);
    }
  };

  const handleResetImage = () => {
    stopAllSmartFarmSpeech();
    stopCamera();
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setYoloData(null);
    setPersistedChatSession(null);
    setImageError('');
    setImageErrorDetails('');
    setDiagnosisPage('upload');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  // PAGE 2: Diagnostic Results & AI Plant Assistant
  if (diagnosisPage === 'results' && result) {
    return (
      <DiagnosisResultsPage
        result={result}
        previewUrl={previewUrl}
        yoloData={yoloData}
        prescription={prescription}
        dosageCalc={dosageCalc}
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
        geminiApiKey={geminiApiKey}
        onUpdateApiKey={setGeminiApiKey}
        persistedChatSession={persistedChatSession}
        onPersistChatSession={setPersistedChatSession}
        onBackToDiagnosis={navigateBackToDiagnosis}
        onNewDiagnosis={handleResetImage}
      />
    );
  }

  // PAGE 1: Plant Diagnosis Page (Upload & Start Diagnosis)
  return (
    <DiagnosisUploadPage
      selectedFile={selectedFile}
      previewUrl={previewUrl}
      loading={loading}
      hasResult={Boolean(result)}
      targetCrop={targetCrop}
      onTargetCropChange={setTargetCrop}
      imageError={imageError}
      imageErrorDetails={imageErrorDetails}
      dragActive={dragActive}
      setDragActive={setDragActive}
      cameraActive={cameraActive}
      videoRef={videoRef}
      fileInputRef={fileInputRef}
      cameraInputRef={cameraInputRef}
      startCamera={startCamera}
      stopCamera={stopCamera}
      toggleCameraFacingMode={toggleCameraFacingMode}
      captureCameraPhoto={captureCameraPhoto}
      onFileSelect={handleFileSelect}
      onAnalyze={handleAnalyze}
      onReset={handleResetImage}
      onGoToResults={navigateToResults}
      onOpenEsp32Cam={onOpenEsp32Cam}
      activeEngine={activeEngine}
      showAiConfig={showAiConfig}
      setShowAiConfig={setShowAiConfig}
      geminiApiKey={geminiApiKey}
      setGeminiApiKey={setGeminiApiKey}
      useGeminiVision={useGeminiVision}
      setUseGeminiVision={setUseGeminiVision}
    />
  );
}

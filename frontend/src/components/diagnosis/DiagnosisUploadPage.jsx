import React from 'react';
import {
  Upload,
  Activity,
  RefreshCw,
  Sprout,
  Sparkles,
  Key,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Camera,
  X,
  RotateCcw,
  XCircle,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export default function DiagnosisUploadPage({
  selectedFile,
  previewUrl,
  loading,
  hasResult,
  targetCrop,
  onTargetCropChange,
  imageError,
  imageErrorDetails,
  dragActive,
  setDragActive,
  cameraActive,
  videoRef,
  fileInputRef,
  cameraInputRef,
  startCamera,
  stopCamera,
  toggleCameraFacingMode,
  captureCameraPhoto,
  onFileSelect,
  onAnalyze,
  onReset,
  onGoToResults,
  onOpenEsp32Cam,
  activeEngine,
  showAiConfig,
  setShowAiConfig,
  geminiApiKey,
  setGeminiApiKey,
  useGeminiVision,
  setUseGeminiVision
}) {
  return (
    <div className="diagnosis-two-page-shell">
      {/* Page 1 Navigation Header & Stepper */}
      <div className="diag-page-nav card">
        <div className="diag-stepper">
          <span className="diag-step-pill is-active">
            <span className="diag-step-num">1</span>
            <span>Plant Diagnosis (Upload & Scan)</span>
          </span>
          <ArrowRight size={15} color="var(--text-muted)" className="diag-step-arrow" />
          <button
            type="button"
            className={`diag-step-pill ${hasResult ? 'is-completed' : 'is-disabled'}`}
            disabled={!hasResult}
            onClick={onGoToResults}
            title={hasResult ? 'Open Diagnostic Results & AI Plant Assistant' : 'Run diagnosis to view results'}
          >
            <span className="diag-step-num">
              {hasResult ? <CheckCircle2 size={14} /> : '2'}
            </span>
            <span>Diagnostic Results & AI Assistant</span>
          </button>
        </div>

        {hasResult && (
          <button
            type="button"
            className="btn-secondary diag-nav-btn"
            onClick={onGoToResults}
          >
            <span>View Results</span>
            <ArrowRight size={15} />
          </button>
        )}
      </div>

      {/* Focused Page 1 Card: Upload Plant Image & Start Diagnosis */}
      <section className="card diag-upload-card">
        <div className="diag-upload-header">
          <div>
            <h2 className="card-title" style={{ marginBottom: '0.25rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Upload size={21} color="var(--accent-green)" /> Leaf Photo Upload & AI Pathology
              </span>
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Upload or capture a clear leaf photograph to detect crop species, plant diseases, CIBRC treatments, and launch your AI Plant Expert.
            </p>
          </div>
        </div>

        {/* 1. AI VISION ENGINE SELECTION / STATUS */}
        <div className="diag-config-box">
          <div
            onClick={() => setShowAiConfig(!showAiConfig)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={16} color="var(--accent-green)" />
              <span style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                AI Vision Engine:{' '}
                <strong style={{ color: activeEngine === 'gemini' || (useGeminiVision && geminiApiKey.trim()) ? '#38BDF8' : 'var(--accent-green)' }}>
                  {useGeminiVision && geminiApiKey.trim()
                    ? '🌐 Google Gemini Multimodal Vision'
                    : '⚡ Edge Multi-Spectral ML (100% Offline)'}
                </strong>
              </span>
            </div>
            {showAiConfig ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>

          {showAiConfig && (
            <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--bg-card-border)', fontSize: '0.82rem' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                SmartFarmIQ operates in dual-mode: <strong>Edge ML Engine</strong> works offline with 0 latency. You can also connect <strong>Google Gemini Multimodal Vision</strong> for universal recognition.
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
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

        {/* 2. TARGET CROP / PLANT SPECIES DROPDOWN */}
        <div className="diag-crop-box">
          <label htmlFor="target-crop-select" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-color)' }}>
            <Sprout size={16} color="var(--accent-green)" /> Target Crop / Plant Species (फसल या पौधा चुनें):
          </label>
          <select
            id="target-crop-select"
            value={targetCrop}
            onChange={(e) => onTargetCropChange(e.target.value)}
            className="diag-crop-select"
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
          <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.35rem', marginBottom: 0 }}>
            💡 <strong>Exact Crop Guarantee:</strong> Auto-Detect automatically identifies any leaf via visual morphology, or pick a species above to lock diagnosis.
          </p>
        </div>

        {/* VALIDATION / ERROR ALERT (Preserves uploaded image!) */}
        {imageError && (
          <div className="alert-box alert-error" style={{ marginBottom: '1.15rem', padding: '1rem', borderLeft: '4px solid #EF4444' }}>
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

        {/* 3 & 4. LIVE CAMERA VIEWFINDER */}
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

              {/* Target Aiming Reticle Overlay */}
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

        {/* 5 & 6. LEAF PHOTO UPLOAD DROPZONE & SELECTED LEAF IMAGE PREVIEW */}
        {!cameraActive && (
          <div
            className={`dropzone ${dragActive ? 'drag-active' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => { e.preventDefault(); setDragActive(false); onFileSelect(e.dataTransfer.files[0]); }}
          >
            <input
              type="file"
              id="file-input"
              ref={fileInputRef}
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => onFileSelect(e.target.files[0])}
            />

            <input
              type="file"
              id="camera-capture-input"
              ref={cameraInputRef}
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              onChange={(e) => onFileSelect(e.target.files[0])}
            />

            {previewUrl ? (
              <div style={{ textAlign: 'center', position: 'relative' }}>
                <img src={previewUrl} alt="Selected Leaf Preview" className="preview-img" style={{ maxHeight: '320px', borderRadius: '12px' }} />
                {selectedFile?.name && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: 0 }}>
                    📄 {selectedFile.name}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}
                    onClick={(e) => { e.stopPropagation(); startCamera(); }}
                  >
                    <Camera size={14} /> Retake with Camera
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem' }}
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                  >
                    <Upload size={14} /> Change Photo
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1.25rem 0' }}>
                <Upload className="upload-icon" />
                <p style={{ fontWeight: 600, fontSize: '1.08rem', marginBottom: '0.25rem' }}>
                  Upload Leaf Photo or Capture with Camera
                </p>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)', display: 'block', marginBottom: '1.25rem' }}>
                  Drag & drop here, choose from gallery, or snap live with your device camera
                </span>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.68rem 1.2rem', fontSize: '0.88rem' }}
                  >
                    <Upload size={16} /> 📁 Browse Files / Gallery
                  </button>

                  <button
                    type="button"
                    className="btn-primary"
                    onClick={(e) => { e.stopPropagation(); startCamera(); }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.68rem 1.25rem', fontSize: '0.88rem', fontWeight: 700 }}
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
                        padding: '0.68rem 1.2rem',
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

        {/* Loading Banner while Diagnosis is Running */}
        {loading && (
          <div className="diag-loading-banner" role="status" aria-live="polite">
            <RefreshCw className="spin" size={19} color="var(--accent-green)" />
            <div>
              <strong>Running AI Pathology & Multi-Lesion Detection…</strong>
              <span>Validating leaf foliage, identifying disease severity, and loading CIBRC prescriptions.</span>
            </div>
          </div>
        )}

        {/* 7 & 8. RUN AI DIAGNOSIS & TREATMENT + RESET BUTTONS */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-primary"
            style={{ flex: 1, minWidth: '220px', padding: '0.9rem', justifyContent: 'center', fontSize: '0.96rem' }}
            disabled={!selectedFile || loading || !!imageError}
            onClick={onAnalyze}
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
            <button
              type="button"
              className="btn-secondary"
              disabled={loading}
              onClick={onReset}
              style={{ padding: '0.9rem 1.35rem' }}
            >
              Reset
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

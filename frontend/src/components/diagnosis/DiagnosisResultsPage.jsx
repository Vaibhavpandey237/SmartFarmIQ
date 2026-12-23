import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ShoppingCart,
  ExternalLink,
  RotateCcw,
  Activity
} from 'lucide-react';
import { RECOMMENDED_PRODUCTS_DATABASE } from '../../data/products';
import YoloDetectionOverlay from './YoloDetectionOverlay';
import TreatmentSpeechPlayer from './TreatmentSpeechPlayer';
import PlantExpertChat from './PlantExpertChat';
import PesticidePrescriptionCard from './PesticidePrescriptionCard';
import DosageCalculatorCard from './DosageCalculatorCard';

export default function DiagnosisResultsPage({
  result,
  previewUrl,
  yoloData,
  prescription,
  dosageCalc,
  landArea,
  onLandAreaChange,
  areaUnit,
  onAreaUnitChange,
  waterPerUnit,
  onWaterPerUnitChange,
  waterMode,
  onWaterModeChange,
  totalWaterOverride,
  onTotalWaterOverrideChange,
  geminiApiKey,
  onUpdateApiKey,
  persistedChatSession,
  onPersistChatSession,
  onBackToDiagnosis,
  onNewDiagnosis
}) {
  if (!result) return null;

  const detectedCropName = result.cropName || result.recommendations?.crop_name || 'Detected Plant';
  const detectedDiseaseName = result.recommendations?.display_name || result.topPrediction || 'Condition Analyzed';

  return (
    <div className="diagnosis-two-page-shell diag-results-page">
      {/* Page 2 Navigation Header */}
      <div className="diag-page-nav card">
        <div className="diag-results-nav-left">
          <button
            type="button"
            className="btn-secondary diag-nav-btn"
            onClick={onBackToDiagnosis}
          >
            <ArrowLeft size={16} />
            <span>Back to Diagnosis</span>
          </button>

          <div className="diag-stepper">
            <button
              type="button"
              className="diag-step-pill is-completed"
              onClick={onBackToDiagnosis}
              title="Return to upload or change crop"
            >
              <span className="diag-step-num"><CheckCircle2 size={14} /></span>
              <span>Plant Diagnosis</span>
            </button>
            <span className="diag-step-sep">/</span>
            <span className="diag-step-pill is-active">
              <span className="diag-step-num">2</span>
              <span>Diagnostic Results & AI Assistant</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary diag-nav-btn"
          onClick={onNewDiagnosis}
          title="Clear current scan and start a fresh diagnosis"
        >
          <RotateCcw size={15} />
          <span>New Scan</span>
        </button>
      </div>

      {/* SECTION 1: DIAGNOSTIC SUMMARY + ORIGINAL LEAF & YOLOV5 MULTI-LESION DETECTION */}
      <section className="card">
        <div className="diag-results-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
            <CheckCircle2 size={21} color="var(--accent-teal)" />
            <h2 className="card-title" style={{ margin: 0 }}>
              Diagnostic Results & AI Plant Assistant
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div className="diag-crop-badge">
              <span style={{ fontSize: '1.2rem' }}>{result.cropIcon || '🌱'}</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-green)' }}>
                {detectedCropName}
              </span>
              {result.scientificName && (
                <span style={{ fontSize: '0.78rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                  ({result.scientificName})
                </span>
              )}
            </div>

            {result.isGeminiAiVision ? (
              <span className="diag-engine-tag is-gemini">🌐 Google Gemini Vision AI</span>
            ) : (
              <span className="diag-engine-tag is-edge">⚡ Edge Botanical AI (Offline Verified)</span>
            )}
          </div>
        </div>

        {/* Two-Column Overview Grid: Pathology Metrics + Original Image / YOLOv5 Lesions */}
        <div className="diag-results-top-grid">
          {/* Pathology Diagnosis Card */}
          <div className="diag-summary-panel">
            <div className="gauge-box" style={{ margin: 0 }}>
              <div className="score-circle" style={{ '--score': result.healthScore }}>
                <span className="score-text">{result.healthScore}</span>
              </div>
              <div style={{ flex: 1 }}>
                <span className="diag-field-kicker">Identified Disease / Condition</span>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '0.15rem 0 0.45rem' }}>
                  {detectedDiseaseName}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className={`severity-badge severity-${(result.severity || 'MODERATE').toLowerCase()}`}>
                    Severity: {result.severity || 'MODERATE'}
                  </span>
                  <span className="diag-metric-pill">
                    🎯 Confidence: <strong>{(result.confidencePct || 92.5).toFixed(1)}%</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="diag-meta-cards">
              <div className="diag-meta-item">
                <span className="diag-meta-label">Detected Plant</span>
                <strong className="diag-meta-value">{detectedCropName}</strong>
              </div>
              <div className="diag-meta-item">
                <span className="diag-meta-label">Pathogen Type</span>
                <strong className="diag-meta-value">🔬 {result.pathogenType || 'None'}</strong>
              </div>
              <div className="diag-meta-item">
                <span className="diag-meta-label">Treatment Urgency</span>
                <strong className="diag-meta-value">
                  <Activity size={13} color="var(--accent-teal)" />{' '}
                  {result.recommendations?.treatment_urgency || 'Standard Crop Care'}
                </strong>
              </div>
              <div className="diag-meta-item">
                <span className="diag-meta-label">Detected Class Label</span>
                <strong className="diag-meta-value" style={{ fontSize: '0.8rem' }}>
                  {result.topPrediction}
                </strong>
              </div>
            </div>
          </div>

          {/* Original Uploaded Leaf Image + YOLOv5 Multi-Lesion Detection */}
          <div className="diag-vision-panel">
            {previewUrl && yoloData ? (
              <YoloDetectionOverlay imageUrl={previewUrl} yoloData={yoloData} />
            ) : previewUrl ? (
              <div style={{ textAlign: 'center' }}>
                <span className="diag-field-kicker" style={{ display: 'block', marginBottom: '0.5rem' }}>
                  Original Uploaded Leaf Image
                </span>
                <img
                  src={previewUrl}
                  alt="Uploaded plant leaf"
                  className="preview-img"
                  style={{ maxHeight: '320px', borderRadius: '12px', margin: '0 auto' }}
                />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* SECTION 2: VOICE TREATMENT GUIDE & OPEN-ENDED AI PLANT EXPERT CHATBOT */}
      <section className="card">
        {/* Existing Voice Treatment Guide */}
        <TreatmentSpeechPlayer
          result={result}
          prescription={prescription}
          dosageCalc={dosageCalc}
        />

        {/* Open-Ended AI Plant Expert Assistant (Directly Below Voice Treatment Guide) */}
        <PlantExpertChat
          result={result}
          prescription={prescription}
          dosageCalc={dosageCalc}
          userApiKey={geminiApiKey}
          onUpdateApiKey={onUpdateApiKey}
          persistedSession={persistedChatSession}
          onPersistSession={onPersistChatSession}
        />
      </section>

      {/* SECTION 3: TREATMENT RECOMMENDATIONS, DOSAGE CALCULATOR & CARE GUIDELINES */}
      <section className="card">
        <h3 className="card-title" style={{ marginBottom: '0.25rem' }}>
          💊 Treatment Prescriptions, Dosage & Safety Precautions
        </h3>
        <p className="card-subtitle" style={{ marginBottom: '1rem' }}>
          Verified CIBRC chemical labels, organic alternatives, exact dilution dosage, and protective guidelines for {detectedCropName}.
        </p>

        {/* Chemical & Organic Treatment + Safety Precautions (PHI, REI, PPE, Max Limits) */}
        <PesticidePrescriptionCard prescription={prescription} />

        {/* Dedicated Dosage Calculator Card */}
        <DosageCalculatorCard
          prescription={prescription}
          landArea={landArea}
          onLandAreaChange={onLandAreaChange}
          areaUnit={areaUnit}
          onAreaUnitChange={onAreaUnitChange}
          waterPerUnit={waterPerUnit}
          onWaterPerUnitChange={onWaterPerUnitChange}
          waterMode={waterMode}
          onWaterModeChange={onWaterModeChange}
          totalWaterOverride={totalWaterOverride}
          onTotalWaterOverrideChange={onTotalWaterOverrideChange}
          dosageCalc={dosageCalc}
        />

        {/* Step-by-Step Care & Cultural Guidelines */}
        <h4 style={{ fontSize: '0.98rem', margin: '1.35rem 0 0.6rem', color: 'var(--accent-teal)' }}>
          📋 Step-by-Step Care & Cultural Guidelines ({detectedCropName})
        </h4>
        {(result.recommendations?.recommendations || []).map((rec, idx) => (
          <div key={idx} className="rec-item">
            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent-teal)' }}>[{rec.category}]</span>
            <p style={{ fontSize: '0.88rem' }}>{rec.text}</p>
          </div>
        ))}

        {/* Commercial Remedies */}
        <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--bg-card-border)' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingCart size={18} /> Commercial Remedies for {detectedCropName}
          </h4>

          <div className="diag-products-grid">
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
      </section>
    </div>
  );
}

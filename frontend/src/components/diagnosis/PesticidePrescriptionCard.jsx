import React from 'react';
import {
  Beaker,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Leaf,
  CheckCircle2,
  Clock,
  HardHat,
  Ban,
  FlaskConical
} from 'lucide-react';
import { DOSAGE_UNVERIFIED_MESSAGE } from '../../data/cibrcPesticides';

export default function PesticidePrescriptionCard({ prescription }) {
  if (!prescription) return null;

  return (
    <div className="prescription-suite">
      {/* 1. CIBRC PESTICIDE & SAFETY CARD */}
      {prescription.isHealthy ? (
        <div className="rx-card rx-card-healthy">
          <div className="rx-card-header">
            <div className="rx-title-group">
              <CheckCircle2 size={19} color="var(--accent-green)" />
              <h4 className="rx-title" style={{ color: 'var(--accent-green)' }}>
                Crop Protection Status: Healthy Foliage (स्वस्थ फसल)
              </h4>
            </div>
            <span className="rx-badge rx-badge-verified">No Chemical Spray Needed</span>
          </div>

          <p className="rx-subcopy">
            {prescription.applicationMethod}
          </p>

          <div className="rx-safety-grid">
            <div className="rx-safety-item">
              <Clock size={14} className="rx-safety-icon" />
              <div>
                <span className="rx-safety-label">PHI</span>
                <span className="rx-safety-value">{prescription.safety.phi}</span>
              </div>
            </div>
            <div className="rx-safety-item">
              <ShieldCheck size={14} className="rx-safety-icon" />
              <div>
                <span className="rx-safety-label">REI</span>
                <span className="rx-safety-value">{prescription.safety.rei}</span>
              </div>
            </div>
          </div>
        </div>
      ) : prescription.dosageVerified ? (
        <div className="rx-card rx-card-chemical">
          <div className="rx-card-header">
            <div className="rx-title-group">
              <Beaker size={19} color="#EF4444" />
              <h4 className="rx-title" style={{ color: '#F87171' }}>
                AI Pesticide Recommendation (CIBRC Label Verified)
              </h4>
            </div>
            <span className="rx-badge rx-badge-verified">
              <ShieldCheck size={13} /> {prescription.cibrcNote}
            </span>
          </div>

          {/* Core Active & Formulation Details */}
          <div className="rx-details-grid">
            <div className="rx-detail-box">
              <span className="rx-detail-label">Recommended Pesticide</span>
              <span className="rx-detail-value rx-highlight-text">{prescription.pesticideName}</span>
            </div>
            <div className="rx-detail-box">
              <span className="rx-detail-label">Active Ingredient</span>
              <span className="rx-detail-value">{prescription.activeIngredient}</span>
            </div>
            <div className="rx-detail-box">
              <span className="rx-detail-label">Formulation</span>
              <span className="rx-detail-value">{prescription.formulation}</span>
            </div>
            <div className="rx-detail-box">
              <span className="rx-detail-label">Verified Label Dosage</span>
              <span className="rx-detail-value rx-dosage-pill">
                <FlaskConical size={14} /> {prescription.dosageSpec.displayText}
              </span>
            </div>
          </div>

          {/* Verified Brand Alternatives */}
          {prescription.verifiedBrands && prescription.verifiedBrands.length > 0 && (
            <div className="rx-brands-section">
              <span className="rx-section-label">Verified Brand Alternatives (Label-Approved):</span>
              <div className="rx-brands-list">
                {prescription.verifiedBrands.map((b, idx) => (
                  <div key={idx} className="rx-brand-chip">
                    <strong>{b.brandName}</strong>
                    <span>{b.manufacturer}{b.packInfo ? ` • ${b.packInfo}` : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Application Protocol */}
          <div className="rx-protocol-box">
            <strong>Application Method ({prescription.cropLabel} — {prescription.diseaseName}):</strong>
            <p>{prescription.applicationMethod}</p>
          </div>

          {/* Agricultural Safety Matrix: PHI, REI, PPE, Max Limits */}
          <div className="rx-safety-section">
            <div className="rx-safety-header">
              <ShieldAlert size={16} color="#F59E0B" />
              <span>Agricultural Safety & Label Compliance</span>
            </div>
            <div className="rx-safety-grid">
              <div className="rx-safety-item">
                <Clock size={15} className="rx-safety-icon" />
                <div>
                  <span className="rx-safety-label">Pre-Harvest Interval (PHI)</span>
                  <span className="rx-safety-value">{prescription.safety.phi}</span>
                </div>
              </div>
              <div className="rx-safety-item">
                <ShieldCheck size={15} className="rx-safety-icon" />
                <div>
                  <span className="rx-safety-label">Restricted-Entry Interval (REI)</span>
                  <span className="rx-safety-value">{prescription.safety.rei}</span>
                </div>
              </div>
              <div className="rx-safety-item">
                <HardHat size={15} className="rx-safety-icon" />
                <div>
                  <span className="rx-safety-label">Required PPE</span>
                  <span className="rx-safety-value">{prescription.safety.ppe}</span>
                </div>
              </div>
              <div className="rx-safety-item">
                <Ban size={15} className="rx-safety-icon" />
                <div>
                  <span className="rx-safety-label">Max Application Limit</span>
                  <span className="rx-safety-value">{prescription.safety.maxApplications}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* STRICT SAFETY FALLBACK WHEN DOSAGE CANNOT BE VERIFIED */
        <div className="rx-card rx-card-unverified" role="alert">
          <div className="rx-card-header">
            <div className="rx-title-group">
              <AlertTriangle size={19} color="#F59E0B" />
              <h4 className="rx-title" style={{ color: '#F59E0B' }}>
                CIBRC Label & Safety Check
              </h4>
            </div>
            <span className="rx-badge rx-badge-warn">{prescription.cibrcNote}</span>
          </div>

          <div className="rx-unverified-banner">
            <ShieldAlert size={20} color="#F59E0B" style={{ flexShrink: 0 }} />
            <div>
              <strong>{DOSAGE_UNVERIFIED_MESSAGE}</strong>
              <p className="rx-unverified-sub">
                No verified CIBRC chemical pesticide label was matched for{' '}
                <strong>{prescription.cropLabel}</strong> — <strong>{prescription.diseaseName}</strong>.
                SmartFarmIQ does not invent unapproved pesticide dosages or brands.
              </p>
            </div>
          </div>

          <div className="rx-safety-grid" style={{ marginTop: '0.75rem' }}>
            <div className="rx-safety-item">
              <HardHat size={15} className="rx-safety-icon" />
              <div>
                <span className="rx-safety-label">PPE Precaution</span>
                <span className="rx-safety-value">{prescription.safety.ppe}</span>
              </div>
            </div>
            <div className="rx-safety-item">
              <Ban size={15} className="rx-safety-icon" />
              <div>
                <span className="rx-safety-label">Compliance Rule</span>
                <span className="rx-safety-value">{prescription.safety.maxApplications}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ORGANIC & BIOLOGICAL ALTERNATIVE CARD */}
      {prescription.organicAlternative && (
        <div className="rx-card rx-card-organic">
          <div className="rx-card-header">
            <div className="rx-title-group">
              <Leaf size={18} color="var(--accent-green)" />
              <h4 className="rx-title" style={{ color: 'var(--accent-green)' }}>
                Organic & Biological Alternative (जैविक व प्राकृतिक उपचार)
              </h4>
            </div>
            <span className="rx-badge rx-badge-organic">Eco-Safe Bio-Control</span>
          </div>

          <div className="rx-organic-body">
            <p>
              <strong>Bio-Agent / Botanical:</strong> {prescription.organicAlternative.name}
            </p>
            <p>
              <strong>Recommended Rate:</strong> {prescription.organicAlternative.dosage}
            </p>
            {prescription.organicAlternative.preparation && (
              <p className="rx-organic-note">
                💡 {prescription.organicAlternative.preparation}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


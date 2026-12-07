import React from 'react';
import { Calculator, Droplets, FlaskConical, AlertTriangle, ShieldCheck } from 'lucide-react';
import { DOSAGE_UNVERIFIED_MESSAGE } from '../../data/cibrcPesticides';

export default function DosageCalculatorCard({
  prescription,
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
  dosageCalc
}) {
  if (!prescription) return null;

  return (
    <div className="rx-card rx-card-calculator">
      <div className="rx-card-header">
        <div className="rx-title-group">
          <Calculator size={19} color="var(--accent-teal)" />
          <h4 className="rx-title" style={{ color: 'var(--accent-teal)' }}>
            Dosage Calculator (सटीक छिड़काव मात्रा कैलकुलेटर)
          </h4>
        </div>
        {prescription.dosageVerified && prescription.dosageSpec && (
          <span className="rx-badge rx-badge-teal">
            Label Rate: {prescription.dosageSpec.ratePerLitre} {prescription.dosageSpec.unitLabel}
          </span>
        )}
      </div>

      {prescription.isHealthy ? (
        <div className="rx-calc-empty">
          <ShieldCheck size={18} color="var(--accent-green)" />
          <span>
            Healthy crop detected — no chemical pesticide mixing or dosage calculation is required.
          </span>
        </div>
      ) : !prescription.dosageVerified || !prescription.dosageSpec ? (
        <div className="rx-unverified-banner" role="alert">
          <AlertTriangle size={19} color="#F59E0B" style={{ flexShrink: 0 }} />
          <div>
            <strong>{DOSAGE_UNVERIFIED_MESSAGE}</strong>
            <p className="rx-unverified-sub">
              Automatic chemical dosage calculation is disabled because a CIBRC-verified label rate
              could not be confirmed for this crop and disease.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Verified Label Rate Summary */}
          <div className="rx-calc-rate-bar">
            <div>
              <span className="rx-calc-rate-label">Verified Label Dosage:</span>{' '}
              <strong style={{ color: 'var(--accent-green)' }}>
                {prescription.dosageSpec.displayText}
              </strong>{' '}
              <span className="rx-calc-unit-tag">({prescription.dosageSpec.unitLabel})</span>
            </div>
            <span className="rx-calc-pesticide-name">{prescription.pesticideName}</span>
          </div>

          {/* Interactive Farmer Inputs */}
          <div className="rx-calc-inputs-grid">
            {/* Land Area + Unit */}
            <div className="rx-calc-field">
              <label htmlFor="calc-land-area">Land Area (खेत का क्षेत्रफल)</label>
              <div className="rx-calc-input-group">
                <input
                  id="calc-land-area"
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={landArea}
                  onChange={(e) => onLandAreaChange(e.target.value)}
                  className="rx-calc-input"
                  aria-label="Land area"
                />
                <select
                  id="calc-area-unit"
                  value={areaUnit}
                  onChange={(e) => onAreaUnitChange(e.target.value)}
                  className="rx-calc-select"
                  aria-label="Area unit"
                >
                  <option value="acres">Acres (एकड़)</option>
                  <option value="hectares">Hectares (हेक्टेयर)</option>
                </select>
              </div>
              {dosageCalc && (
                <span className="rx-calc-hint">
                  ≈ {areaUnit === 'acres'
                    ? `${dosageCalc.areaInHectares} hectares`
                    : `${dosageCalc.areaInAcres} acres`}
                </span>
              )}
            </div>

            {/* Water Volume Mode & Input */}
            <div className="rx-calc-field">
              <div className="rx-calc-label-row">
                <label htmlFor="calc-water-input">
                  {waterMode === 'total'
                    ? 'Total Water Quantity (कुल पानी — Litres)'
                    : `Water Quantity (Litres / ${areaUnit === 'hectares' ? 'Hectare' : 'Acre'})`}
                </label>
                <button
                  type="button"
                  className="rx-calc-mode-toggle"
                  onClick={() => onWaterModeChange(waterMode === 'per_unit' ? 'total' : 'per_unit')}
                >
                  {waterMode === 'per_unit' ? 'Enter Total L' : `Use L/${areaUnit === 'hectares' ? 'ha' : 'acre'}`}
                </button>
              </div>
              <div className="rx-calc-input-group">
                <input
                  id="calc-water-input"
                  type="number"
                  min="1"
                  step="10"
                  value={waterMode === 'total' ? totalWaterOverride : waterPerUnit}
                  onChange={(e) =>
                    waterMode === 'total'
                      ? onTotalWaterOverrideChange(e.target.value)
                      : onWaterPerUnitChange(e.target.value)
                  }
                  className="rx-calc-input"
                  aria-label="Water quantity in litres"
                />
                <span className="rx-calc-unit-addon">
                  {waterMode === 'total'
                    ? 'Litres (L)'
                    : `L / ${areaUnit === 'hectares' ? 'ha' : 'acre'}`}
                </span>
              </div>
              <span className="rx-calc-hint">
                Label standard: {prescription.dosageSpec.defaultWaterPerAcre} L/acre (
                {prescription.dosageSpec.defaultWaterPerHectare} L/ha)
              </span>
            </div>
          </div>

          {/* Calculated Output Cards */}
          {dosageCalc && (
            <div className="rx-calc-results-grid">
              <div className="rx-calc-result-box rx-calc-result-primary">
                <div className="rx-calc-result-icon">
                  <FlaskConical size={20} color="var(--accent-green)" />
                </div>
                <div>
                  <span className="rx-calc-result-label">Total Pesticide Required</span>
                  <strong className="rx-calc-result-value" data-testid="total-pesticide-output">
                    {dosageCalc.formattedPesticide}
                  </strong>
                  <span className="rx-calc-result-sub">
                    {dosageCalc.ratePerLitre} {dosageCalc.unitLabel} × {dosageCalc.totalWaterLitres} L
                  </span>
                </div>
              </div>

              <div className="rx-calc-result-box rx-calc-result-water">
                <div className="rx-calc-result-icon">
                  <Droplets size={20} color="#38BDF8" />
                </div>
                <div>
                  <span className="rx-calc-result-label">Total Spray Solution Required</span>
                  <strong className="rx-calc-result-value" data-testid="total-solution-output">
                    {dosageCalc.totalWaterLitres.toLocaleString()} Litres (L)
                  </strong>
                  <span className="rx-calc-result-sub">
                    For {dosageCalc.landArea} {dosageCalc.areaUnit} (~{dosageCalc.knapsackTanks} tanks of{' '}
                    {dosageCalc.tankSizeLitres} L @ {dosageCalc.dosePer16LTank}/tank)
                  </span>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}


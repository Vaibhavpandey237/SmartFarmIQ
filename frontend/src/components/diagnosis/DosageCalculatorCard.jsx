import React from 'react';
import { Calculator, Droplets, FlaskConical, AlertTriangle, ShieldCheck } from 'lucide-react';
import { DOSAGE_UNVERIFIED_MESSAGE } from '../../data/cibrcPesticides';

const SUB_ACRE_PRESETS = [
  { label: '0.10 Acre', value: '0.1', unit: 'acres' },
  { label: '0.25 Acre', value: '0.25', unit: 'acres' },
  { label: '0.50 Acre', value: '0.5', unit: 'acres' },
  { label: '0.75 Acre', value: '0.75', unit: 'acres' },
  { label: '1 Acre', value: '1', unit: 'acres' }
];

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

  const isHectare = areaUnit === 'hectares';

  const handlePresetClick = (preset) => {
    if (areaUnit !== preset.unit) {
      onAreaUnitChange(preset.unit);
    }
    onLandAreaChange(preset.value);
  };

  const renderAreaEquivalence = () => {
    if (!dosageCalc) return null;
    if (areaUnit === 'acres') {
      if (dosageCalc.landArea > 0 && dosageCalc.landArea < 1) {
        return `≈ ${dosageCalc.areaInCents} cents / dismil (${dosageCalc.areaInHectares} ha)`;
      }
      return `≈ ${dosageCalc.areaInHectares} hectares (${dosageCalc.areaInCents} cents)`;
    }
    if (areaUnit === 'hectares') {
      return `≈ ${dosageCalc.areaInAcres} acres`;
    }
    return `≈ ${dosageCalc.areaInAcres} acres (${dosageCalc.areaInHectares} ha)`;
  };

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
            {/* Land Area + Sub-Acre Unit Options */}
            <div className="rx-calc-field">
              <label htmlFor="calc-land-area">Land Area (खेत / प्लॉट का क्षेत्रफल)</label>
              <div className="rx-calc-input-group">
                <input
                  id="calc-land-area"
                  type="number"
                  min="0.01"
                  step="any"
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
                  <option value="cents">Cents / Dismil (सेंट)</option>
                  <option value="sqft">Sq. Feet (वर्ग फुट)</option>
                  <option value="sqm">Sq. Meters (वर्ग मी.)</option>
                  <option value="hectares">Hectares (हेक्टेयर)</option>
                </select>
              </div>

              {/* Quick Sub-Acre Presets */}
              <div className="rx-calc-presets" role="group" aria-label="Sub-acre quick presets">
                {SUB_ACRE_PRESETS.map((preset) => {
                  const isActive =
                    areaUnit === preset.unit && Number(landArea) === Number(preset.value);
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      className={`rx-calc-preset-btn ${isActive ? 'active' : ''}`}
                      onClick={() => handlePresetClick(preset)}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {dosageCalc && <span className="rx-calc-hint">{renderAreaEquivalence()}</span>}
            </div>

            {/* Water Volume Mode & Input */}
            <div className="rx-calc-field">
              <div className="rx-calc-label-row">
                <label htmlFor="calc-water-input">
                  {waterMode === 'total'
                    ? 'Total Water Quantity (कुल पानी — Litres)'
                    : `Water Quantity (Litres / ${isHectare ? 'Hectare' : 'Acre'})`}
                </label>
                <button
                  type="button"
                  className="rx-calc-mode-toggle"
                  onClick={() => onWaterModeChange(waterMode === 'per_unit' ? 'total' : 'per_unit')}
                >
                  {waterMode === 'per_unit' ? 'Enter Total L' : `Use L/${isHectare ? 'ha' : 'acre'}`}
                </button>
              </div>
              <div className="rx-calc-input-group">
                <input
                  id="calc-water-input"
                  type="number"
                  min="1"
                  step="any"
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
                  {waterMode === 'total' ? 'Litres (L)' : `L / ${isHectare ? 'ha' : 'acre'}`}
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
                    For {dosageCalc.landArea} {dosageCalc.areaUnitLabel} (~{dosageCalc.knapsackTanks} tanks of{' '}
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

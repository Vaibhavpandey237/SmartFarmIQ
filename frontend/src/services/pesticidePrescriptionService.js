import {
  CIBRC_PESTICIDE_REGISTRY,
  DOSAGE_UNVERIFIED_MESSAGE,
  DOSAGE_UNVERIFIED_MESSAGE_HI
} from '../data/cibrcPesticides.js';

const ACRES_PER_HECTARE = 2.47105;
const SQFT_PER_ACRE = 43560;
const SQM_PER_ACRE = 4046.8564224;
const CENTS_PER_ACRE = 100;

export const AREA_UNIT_CONFIG = {
  acres: { label: 'Acres', labelHi: 'एकड़', toAcres: (v) => v },
  hectares: { label: 'Hectares', labelHi: 'हेक्टेयर', toAcres: (v) => v * ACRES_PER_HECTARE },
  cents: { label: 'Cents / Dismil', labelHi: 'सेंट / डिसमिल', toAcres: (v) => v / CENTS_PER_ACRE },
  sqft: { label: 'Sq. Feet', labelHi: 'वर्ग फुट', toAcres: (v) => v / SQFT_PER_ACRE },
  sqm: { label: 'Sq. Meters', labelHi: 'वर्ग मीटर', toAcres: (v) => v / SQM_PER_ACRE }
};

/**
 * Normalize crop & condition strings from Edge ML, Gemini Vision, or backend API
 * to match exact verified keys in CIBRC_PESTICIDE_REGISTRY.
 */
function normalizeConditionToken(raw = '') {
  return String(raw)
    .toLowerCase()
    .replace(/.*___/, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const CONDITION_ALIAS_TO_REGISTRY_KEY = {
  'tomato|early_blight': 'tomato|early_blight',
  'tomato|late_blight': 'tomato|late_blight',
  'tomato|bacterial_spot': 'tomato|bacterial_spot',
  'potato|early_blight': 'potato|early_blight',
  'potato|late_blight': 'potato|late_blight',
  'mango|anthracnose': 'mango|anthracnose',
  'mango|bacterial_canker': 'mango|bacterial_canker',
  'banana|black_sigatoka': 'banana|sigatoka',
  'banana|sigatoka': 'banana|sigatoka',
  'banana|panama_wilt': 'banana|panama_wilt',
  'corn|northern_leaf_blight': 'corn|northern_leaf_blight',
  'corn|common_rust': 'corn|common_rust',
  'rice|leaf_blast': 'rice|leaf_blast',
  'rice|bacterial_leaf_blight': 'rice|bacterial_blight',
  'rice|bacterial_blight': 'rice|bacterial_blight',
  'wheat|stripe_rust': 'wheat|stripe_rust',
  'wheat|yellow_rust': 'wheat|stripe_rust',
  'cotton|bacterial_blight': 'cotton|bacterial_blight',
  'cotton|leaf_curl_virus': 'cotton|leaf_curl',
  'cotton|leaf_curl': 'cotton|leaf_curl',
  'citrus|citrus_canker': 'citrus|citrus_canker',
  'rose|black_spot': 'rose|black_spot',
  'sugarcane|red_rot': 'sugarcane|red_rot',
  'onion|purple_blotch': 'onion|purple_blotch',
  'pepper|chilli_leaf_curl': 'pepper|leaf_curl',
  'pepper|leaf_curl': 'pepper|leaf_curl',
  'pepper|bacterial_spot': 'pepper|bacterial_spot',
  'apple|apple_scab': 'apple|scab',
  'apple|scab': 'apple|scab',
  'apple|cedar_apple_rust': 'apple|cedar_rust',
  'apple|cedar_rust': 'apple|cedar_rust',
  'grape|black_rot': 'grape|black_rot',
  'brinjal|phomopsis_blight': 'brinjal|phomopsis_blight',
  'papaya|ringspot_virus': 'papaya|ringspot_virus',
  'guava|wilt': 'guava|wilt',
  'tea|blister_blight': 'tea|blister_blight',
  'coffee|leaf_rust': 'coffee|leaf_rust',
  'soybean|rust': 'soybean|rust',
  'tulsi|leaf_spot_blight': 'tulsi|leaf_blight',
  'tulsi|leaf_blight': 'tulsi|leaf_blight'
};

function normalizeCropKey(rawCropKey = '', cropName = '') {
  const key = String(rawCropKey || '').toLowerCase().trim();
  if (key === 'chilli' || key === 'chili' || key === 'bell_pepper') return 'pepper';
  if (key === 'maize') return 'corn';
  if (key === 'paddy') return 'rice';
  if (key === 'lemon') return 'citrus';
  if (key === 'eggplant') return 'brinjal';
  if (key) return key;

  const nameLower = String(cropName || '').toLowerCase();
  if (nameLower.includes('tomato')) return 'tomato';
  if (nameLower.includes('potato')) return 'potato';
  if (nameLower.includes('mango')) return 'mango';
  if (nameLower.includes('banana')) return 'banana';
  if (nameLower.includes('corn') || nameLower.includes('maize')) return 'corn';
  if (nameLower.includes('rice') || nameLower.includes('paddy')) return 'rice';
  if (nameLower.includes('wheat')) return 'wheat';
  if (nameLower.includes('cotton')) return 'cotton';
  if (nameLower.includes('citrus') || nameLower.includes('lemon')) return 'citrus';
  if (nameLower.includes('rose')) return 'rose';
  if (nameLower.includes('sugarcane')) return 'sugarcane';
  if (nameLower.includes('onion')) return 'onion';
  if (nameLower.includes('chilli') || nameLower.includes('pepper')) return 'pepper';
  if (nameLower.includes('apple')) return 'apple';
  if (nameLower.includes('grape')) return 'grape';
  if (nameLower.includes('brinjal') || nameLower.includes('eggplant')) return 'brinjal';
  if (nameLower.includes('papaya')) return 'papaya';
  if (nameLower.includes('guava')) return 'guava';
  if (nameLower.includes('tea')) return 'tea';
  if (nameLower.includes('coffee')) return 'coffee';
  if (nameLower.includes('soybean')) return 'soybean';
  if (nameLower.includes('tulsi')) return 'tulsi';
  return '';
}

/**
 * Resolve verified CIBRC pesticide prescription for a diagnosis result.
 * Never invents dosages or brands for unverified crop/disease combinations.
 */
export function resolveVerifiedPrescription(result) {
  if (!result) return null;

  const cropKey = normalizeCropKey(
    result.cropKey,
    result.cropName || result.recommendations?.crop_name
  );
  const rawPred = result.topPrediction || result.recommendations?.condition || '';
  const condToken = normalizeConditionToken(rawPred);
  const displayName = result.recommendations?.display_name || rawPred || 'Detected Condition';
  const cropLabel = result.cropName || result.recommendations?.crop_name || 'Detected Crop';

  const isHealthy =
    condToken === 'healthy' ||
    String(rawPred).toLowerCase().includes('___healthy') ||
    String(displayName).toLowerCase().includes('healthy foliage');

  if (isHealthy) {
    return {
      isHealthy: true,
      cropKey,
      cropLabel,
      diseaseName: 'Healthy Foliage (No Disease Detected)',
      diseaseNameHi: 'स्वस्थ फसल (कोई रोग नहीं पाया गया)',
      cibrcVerified: true,
      dosageVerified: false,
      cibrcNote: 'Healthy Crop — No curative chemical pesticide required',
      pesticideName: null,
      activeIngredient: null,
      formulation: null,
      verifiedBrands: [],
      dosageSpec: null,
      applicationMethod:
        'No chemical pesticide spray is needed on healthy foliage. Continue routine monitoring and preventive cultural hygiene.',
      applicationMethodHi:
        'स्वस्थ फसल पर किसी रासायनिक कीटनाशक के छिड़काव की आवश्यकता नहीं है। नियमित निगरानी और जैविक देखभाल जारी रखें।',
      safety: {
        phi: '0 Days (No Chemical Spray Required)',
        phiHi: '0 दिन (रासायनिक छिड़काव की आवश्यकता नहीं)',
        rei: 'Immediate Field Entry Safe',
        reiHi: 'खेत में प्रवेश पूरी तरह सुरक्षित है',
        ppe: 'Standard field clothing and gardening gloves for routine inspection',
        ppeHi: 'नियमित निरीक्षण के लिए सामान्य खेती के कपड़े और दस्ताने पहनें',
        maxApplications: 'Avoid unnecessary prophylactic chemical sprays',
        maxApplicationsHi: 'अनावश्यक रासायनिक छिड़काव से बचें'
      },
      organicAlternative: result.organicTreatment || null,
      unverifiedMessage: null,
      unverifiedMessageHi: null
    };
  }

  const lookupKey = `${cropKey}|${condToken}`;
  const exactRegistryKey = CONDITION_ALIAS_TO_REGISTRY_KEY[lookupKey] || lookupKey;
  const entry = CIBRC_PESTICIDE_REGISTRY[exactRegistryKey];

  if (entry && entry.cibrcVerified && entry.dosageVerified && entry.dosageSpec) {
    return {
      isHealthy: false,
      ...entry,
      organicAlternative: entry.organicAlternative || result.organicTreatment || null,
      unverifiedMessage: null,
      unverifiedMessageHi: null
    };
  }

  // Entry exists in registry as unverified/bio-only (e.g., Tulsi medicinal herb)
  if (entry && !entry.dosageVerified) {
    return {
      isHealthy: false,
      ...entry,
      organicAlternative: entry.organicAlternative || result.organicTreatment || null,
      unverifiedMessage: DOSAGE_UNVERIFIED_MESSAGE,
      unverifiedMessageHi: DOSAGE_UNVERIFIED_MESSAGE_HI
    };
  }

  // Any unverified crop/disease pair (including unknown Gemini AI detections)
  return {
    isHealthy: false,
    cropKey,
    cropLabel,
    diseaseKey: condToken || 'unknown',
    diseaseName: displayName,
    diseaseNameHi: displayName,
    cibrcVerified: false,
    dosageVerified: false,
    cibrcNote: 'Unverified Crop-Disease Label Combination',
    pesticideName: null,
    activeIngredient: null,
    formulation: null,
    verifiedBrands: [],
    dosageSpec: null,
    applicationMethod: DOSAGE_UNVERIFIED_MESSAGE,
    applicationMethodHi: DOSAGE_UNVERIFIED_MESSAGE_HI,
    safety: {
      phi: 'Verify approved product label before application',
      phiHi: 'उपयोग से पहले प्रमाणित लेबल की जांच करें',
      rei: 'Follow official product label REI',
      reiHi: 'आधिकारिक लेबल के अनुसार पुनः प्रवेश समय मानें',
      ppe: 'Wear gloves, mask, goggles, and full-sleeve clothing when handling any crop input',
      ppeHi: 'किसी भी छिड़काव के समय दस्ताने, मास्क, चश्मा और पूरे कपड़े पहनें',
      maxApplications: 'Do not apply unapproved or off-label pesticides',
      maxApplicationsHi: 'बिना सत्यापित और गैर-अनुमोदित कीटनाशक का उपयोग न करें'
    },
    organicAlternative: result.organicTreatment || null,
    unverifiedMessage: DOSAGE_UNVERIFIED_MESSAGE,
    unverifiedMessageHi: DOSAGE_UNVERIFIED_MESSAGE_HI
  };
}

/**
 * Format pesticide quantity cleanly with larger unit equivalents (kg / L) where helpful.
 */
export function formatPesticideAmount(rawAmount, unit) {
  if (!Number.isFinite(rawAmount) || rawAmount < 0) return `0 ${unit}`;
  const rounded = rawAmount >= 100 ? Math.round(rawAmount) : Number(rawAmount.toFixed(1));

  if (unit === 'g') {
    if (rounded >= 1000) {
      return `${rounded.toLocaleString()} g (${(rounded / 1000).toFixed(2)} kg)`;
    }
    return `${rounded.toLocaleString()} g`;
  }

  if (unit === 'ml') {
    if (rounded >= 1000) {
      return `${rounded.toLocaleString()} ml (${(rounded / 1000).toFixed(2)} L)`;
    }
    return `${rounded.toLocaleString()} ml`;
  }

  return `${rounded} ${unit}`;
}

/**
 * Calculate total spray solution & total pesticide quantity for farmer's area & water input.
 */
export function calculateDosage({
  dosageSpec,
  landArea = 1,
  areaUnit = 'acres',
  waterPerUnit = 200,
  waterMode = 'per_unit',
  totalWaterOverride = 200
}) {
  if (!dosageSpec || !dosageSpec.ratePerLitre) {
    return null;
  }

  const area = Math.max(0, Number(landArea) || 0);
  const unitCfg = AREA_UNIT_CONFIG[areaUnit] || AREA_UNIT_CONFIG.acres;
  const areaInAcres = unitCfg.toAcres(area);
  const areaInHectares = areaInAcres / ACRES_PER_HECTARE;
  const areaInCents = areaInAcres * CENTS_PER_ACRE;

  const waterRate = Math.max(0, Number(waterPerUnit) || 0);
  const effectiveAreaForWaterRate = areaUnit === 'hectares' ? areaInHectares : areaInAcres;
  const totalWaterLitres =
    waterMode === 'total'
      ? Math.max(0, Number(totalWaterOverride) || 0)
      : Number((effectiveAreaForWaterRate * waterRate).toFixed(1));

  const totalPesticideRaw = totalWaterLitres * dosageSpec.ratePerLitre;
  const formattedPesticide = formatPesticideAmount(totalPesticideRaw, dosageSpec.unit);

  // Practical 16-Litre knapsack sprayer breakdown
  const tankSizeLitres = 16;
  const knapsackTanks = totalWaterLitres > 0 ? Number((totalWaterLitres / tankSizeLitres).toFixed(1)) : 0;
  const dosePer16LTank = formatPesticideAmount(dosageSpec.ratePerLitre * tankSizeLitres, dosageSpec.unit);

  return {
    landArea: area,
    areaUnit,
    areaUnitLabel: unitCfg.label,
    areaUnitLabelHi: unitCfg.labelHi,
    areaInAcres: Number(areaInAcres.toFixed(3)),
    areaInHectares: Number(areaInHectares.toFixed(3)),
    areaInCents: Number(areaInCents.toFixed(1)),
    waterMode,
    waterPerUnit: waterRate,
    totalWaterLitres,
    ratePerLitre: dosageSpec.ratePerLitre,
    unit: dosageSpec.unit,
    unitLabel: dosageSpec.unitLabel,
    totalPesticideRaw: Number(totalPesticideRaw.toFixed(2)),
    formattedPesticide,
    knapsackTanks,
    tankSizeLitres,
    dosePer16LTank
  };
}

/**
 * Build structured, highlightable Text-to-Speech segments in English or Hindi.
 * Covers: Disease name, Pesticide name, Dosage, Water quantity, Application instructions, Safety warnings.
 */
export function buildSpeechSegments({ result, prescription, dosageCalc, lang = 'en' }) {
  if (!prescription) return [];

  const isHi = lang === 'hi';
  const cropName = prescription.cropLabel || result?.cropName || (isHi ? 'फसल' : 'Crop');
  const diseaseName = isHi
    ? prescription.diseaseNameHi || prescription.diseaseName
    : prescription.diseaseName;

  if (prescription.isHealthy) {
    return [
      {
        id: 'disease',
        label: isHi ? 'रोग की स्थिति' : 'Disease Status',
        text: isHi
          ? `फसल जांच परिणाम: ${cropName}। स्थिति: ${diseaseName}।`
          : `Diagnosis result for ${cropName}. Status: ${diseaseName}.`
      },
      {
        id: 'pesticide',
        label: isHi ? 'कीटनाशक सलाह' : 'Pesticide Guidance',
        text: isHi
          ? 'पौधा स्वस्थ है, इसलिए किसी रासायनिक कीटनाशक के छिड़काव की आवश्यकता नहीं है।'
          : 'The foliage is healthy. No chemical pesticide spray is required.'
      },
      {
        id: 'application',
        label: isHi ? 'देखभाल निर्देश' : 'Care Instructions',
        text: isHi
          ? prescription.applicationMethodHi
          : prescription.applicationMethod
      },
      ...(prescription.organicAlternative
        ? [
            {
              id: 'organic',
              label: isHi ? 'जैविक रोकथाम' : 'Preventive Organic Care',
              text: isHi
                ? `निवारक जैविक उपाय: ${prescription.organicAlternative.name}, खुराक: ${prescription.organicAlternative.dosage}।`
                : `Preventive organic option: ${prescription.organicAlternative.name}, dosage: ${prescription.organicAlternative.dosage}.`
            }
          ]
        : []),
      {
        id: 'safety',
        label: isHi ? 'सुरक्षा जानकारी' : 'Safety Notes',
        text: isHi
          ? `सुरक्षा निर्देश: ${prescription.safety.phiHi}। ${prescription.safety.maxApplicationsHi}।`
          : `Safety note: ${prescription.safety.phi}. ${prescription.safety.maxApplications}.`
      }
    ];
  }

  if (!prescription.dosageVerified) {
    return [
      {
        id: 'disease',
        label: isHi ? 'रोग का नाम' : 'Disease Name',
        text: isHi
          ? `पहचानी गई फसल: ${cropName}। रोग: ${diseaseName}।`
          : `Detected crop: ${cropName}. Disease: ${diseaseName}.`
      },
      {
        id: 'verification',
        label: isHi ? 'सत्यापन चेतावनी' : 'Dosage Verification Warning',
        text: isHi
          ? DOSAGE_UNVERIFIED_MESSAGE_HI
          : DOSAGE_UNVERIFIED_MESSAGE
      },
      ...(prescription.organicAlternative
        ? [
            {
              id: 'organic',
              label: isHi ? 'जैविक विकल्प' : 'Organic Alternative',
              text: isHi
                ? `जैविक विकल्प: ${prescription.organicAlternative.name}। मात्रा: ${prescription.organicAlternative.dosage}।`
                : `Organic and biological alternative: ${prescription.organicAlternative.name}. Dosage: ${prescription.organicAlternative.dosage}.`
            }
          ]
        : []),
      {
        id: 'safety',
        label: isHi ? 'सुरक्षा चेतावनी' : 'Safety Warning',
        text: isHi
          ? `सुरक्षा चेतावनी: ${prescription.safety.maxApplicationsHi}। ${prescription.safety.ppeHi}।`
          : `Safety warning: ${prescription.safety.maxApplications}. ${prescription.safety.ppe}.`
      }
    ];
  }

  const brandNames = (prescription.verifiedBrands || [])
    .map((b) => `${b.brandName} (${b.manufacturer})`)
    .join(', ');

  const areaUnitEn = dosageCalc?.areaUnitLabel || dosageCalc?.areaUnit || 'acres';
  const dosageTextEn = dosageCalc
    ? `Verified label dosage is ${prescription.dosageSpec.displayText}. For ${dosageCalc.landArea} ${areaUnitEn} using ${dosageCalc.totalWaterLitres} litres of water, mix ${dosageCalc.formattedPesticide} of ${prescription.pesticideName}. That equals ${dosageCalc.dosePer16LTank} per 16 litre tank.`
    : `Verified label dosage is ${prescription.dosageSpec.displayText}.`;

  const areaUnitHi = dosageCalc?.areaUnitLabelHi || (dosageCalc?.areaUnit === 'hectares' ? 'हेक्टेयर' : 'एकड़');
  const dosageTextHi = dosageCalc
    ? `प्रमाणित खुराक ${prescription.dosageSpec.displayTextHi} है। ${dosageCalc.landArea} ${areaUnitHi} खेत और ${dosageCalc.totalWaterLitres} लीटर पानी के लिए कुल ${dosageCalc.formattedPesticide} दवा मिलाएं। प्रति 16 लीटर टंकी में ${dosageCalc.dosePer16LTank} दवा डालें।`
    : `प्रमाणित खुराक ${prescription.dosageSpec.displayTextHi} है।`;

  const segments = [
    {
      id: 'disease',
      label: isHi ? 'फसल व रोग का नाम' : 'Crop & Disease',
      text: isHi
        ? `पहचानी गई फसल: ${cropName}। पहचाना गया रोग: ${diseaseName}।`
        : `Detected crop: ${cropName}. Detected disease: ${diseaseName}.`
    },
    {
      id: 'pesticide',
      label: isHi ? 'अनुशंसित कीटनाशक' : 'Recommended Pesticide',
      text: isHi
        ? `अनुशंसित सी.आई.बी.आर.सी. प्रमाणित कीटनाशक: ${prescription.pesticideName}। सक्रिय तत्व: ${prescription.activeIngredient}। फॉर्मूलेशन: ${prescription.formulation}।${brandNames ? ` प्रमाणित ब्रांड: ${brandNames}।` : ''}`
        : `Recommended CIBRC verified pesticide: ${prescription.pesticideName}. Active ingredient: ${prescription.activeIngredient}. Formulation: ${prescription.formulation}.${brandNames ? ` Verified brands: ${brandNames}.` : ''}`
    },
    {
      id: 'dosage',
      label: isHi ? 'खुराक और पानी की मात्रा' : 'Dosage & Water Quantity',
      text: isHi ? dosageTextHi : dosageTextEn
    },
    {
      id: 'application',
      label: isHi ? 'छिड़काव विधि' : 'Application Instructions',
      text: isHi
        ? `छिड़काव के निर्देश: ${prescription.applicationMethodHi}`
        : `Application instructions: ${prescription.applicationMethod}`
    },
    {
      id: 'safety',
      label: isHi ? 'सुरक्षा चेतावनियाँ' : 'Safety Warnings',
      text: isHi
        ? `सुरक्षा चेतावनी: ${prescription.safety.phiHi}। ${prescription.safety.reiHi}। सुरक्षा उपकरण: ${prescription.safety.ppeHi}। अधिकतम सीमा: ${prescription.safety.maxApplicationsHi}।`
        : `Safety warnings: Pre-harvest interval is ${prescription.safety.phi}. Restricted-entry interval is ${prescription.safety.rei}. Protective equipment: ${prescription.safety.ppe}. Maximum application limit: ${prescription.safety.maxApplications}.`
    }
  ];

  if (prescription.organicAlternative) {
    segments.push({
      id: 'organic',
      label: isHi ? 'जैविक विकल्प' : 'Organic Alternative',
      text: isHi
        ? `जैविक और प्राकृतिक विकल्प: ${prescription.organicAlternative.name}, मात्रा: ${prescription.organicAlternative.dosage}।`
        : `Organic and biological alternative: ${prescription.organicAlternative.name}, dosage: ${prescription.organicAlternative.dosage}.`
    });
  }

  return segments;
}

/**
 * Verified CIBRC (Central Insecticides Board & Registration Committee) Label-Approved
 * Pesticide & Bio-Control Registry for SmartFarmIQ.
 *
 * SAFETY POLICY:
 * - Only verified crop + disease + formulation + dosage combinations are marked dosageVerified: true.
 * - Unverified crop/disease pairs, medicinal/ornamental gaps, or unknown AI detections MUST return
 *   dosageVerified: false and show: "Dosage verification required. Consult an agricultural expert."
 * - Healthy foliage does not prescribe curative chemical pesticides.
 */

export const DOSAGE_UNVERIFIED_MESSAGE =
  'Dosage verification required. Consult an agricultural expert.';

export const DOSAGE_UNVERIFIED_MESSAGE_HI =
  'खुराक सत्यापन आवश्यक है। कृपया कृषि विशेषज्ञ से परामर्श लें।';

export const CIBRC_PESTICIDE_REGISTRY = {
  'tomato|early_blight': {
    cropKey: 'tomato',
    cropLabel: 'Tomato (टमाटर)',
    diseaseKey: 'early_blight',
    diseaseName: 'Early Blight (Alternaria solani)',
    diseaseNameHi: 'अगेती झुलसा (Early Blight)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Tomato (Early Blight)',
    pesticideName: 'Mancozeb 75% WP',
    activeIngredient: 'Mancozeb (75% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Dithane M-45', manufacturer: 'UPL Ltd.', packInfo: '500 g / 1 kg' },
      { brandName: 'Indofil M-45', manufacturer: 'Indofil Industries Ltd.', packInfo: '500 g / 1 kg' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Thorough foliar spray covering upper and lower leaf surfaces; repeat after 7–10 days if humid weather persists.',
    applicationMethodHi:
      'पत्तों की ऊपरी और निचली सतह पर अच्छी तरह छिड़काव करें; नमी बनी रहने पर 7–10 दिन बाद दोहराएं।',
    safety: {
      phi: '7 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 7 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: 'छिड़काव के 24 घंटे बाद ही खेत में प्रवेश करें',
      ppe: 'Chemical-resistant gloves, N95/dust mask, protective goggles, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, मास्क, सुरक्षा चश्मा, और पूरी बाजू के कपड़े पहनें',
      maxApplications: 'Maximum 3–4 sprays per crop season; minimum 7-day spray interval',
      maxApplicationsHi: 'प्रति फसल सीजन अधिकतम 3–4 छिड़काव (कम से कम 7 दिन के अंतराल पर)'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP + Neem Seed Kernel Extract (NSKE)',
      dosage: '5 g/L water (Trichoderma) or 50 ml/L cow urine decoction',
      preparation: 'Spray at first appearance of concentric spots on lower leaves during cool morning/evening hours.'
    }
  },

  'tomato|late_blight': {
    cropKey: 'tomato',
    cropLabel: 'Tomato (टमाटर)',
    diseaseKey: 'late_blight',
    diseaseName: 'Late Blight (Phytophthora infestans)',
    diseaseNameHi: 'पछेती झुलसा (Late Blight)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Tomato (Late Blight)',
    pesticideName: 'Cymoxanil 8% + Mancozeb 64% WP',
    activeIngredient: 'Cymoxanil (8% w/w) + Mancozeb (64% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Curzate M8', manufacturer: 'Corteva Agriscience', packInfo: '600 g' },
      { brandName: 'Ridomil Gold MZ (Metalaxyl-M 4% + Mancozeb 64% WP)', manufacturer: 'Syngenta India Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Immediate full-canopy foliar spray covering stems and leaf undersides at first water-soaked lesion.',
    applicationMethodHi:
      'लक्षण दिखते ही तने और पत्तों की निचली सतह सहित पूरी फसल पर तुरंत छिड़काव करें।',
    safety: {
      phi: '10 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 10 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: 'छिड़काव के 24 घंटे बाद ही खेत में जाएं',
      ppe: 'Chemical-resistant gloves, goggles, N95 respirator mask, protective apron & boots',
      ppeHi: 'दस्ताने, चश्मा, मास्क, सुरक्षा एप्रन और जूते पहनें',
      maxApplications: 'Maximum 3 sprays per crop season (7–10 day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3 छिड़काव (7–10 दिन के अंतराल पर)'
    },
    organicAlternative: {
      name: 'Copper Sulphate + Slaked Lime (Bordeaux Mixture 1%)',
      dosage: '10 g Copper Sulphate + 10 g Lime per litre of water',
      preparation: 'Prepare fresh neutral solution and spray prophylactically before persistent fog or rain.'
    }
  },

  'tomato|bacterial_spot': {
    cropKey: 'tomato',
    cropLabel: 'Tomato (टमाटर)',
    diseaseKey: 'bacterial_spot',
    diseaseName: 'Bacterial Spot (Xanthomonas perforans)',
    diseaseNameHi: 'जीवाणु धब्बा रोग (Bacterial Spot)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Tomato (Bacterial Spot / Leaf Spot)',
    pesticideName: 'Copper Oxychloride 50% WP',
    activeIngredient: 'Copper Oxychloride (50% w/w Metallic Copper)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Blitox 50% WP', manufacturer: 'Tata Rallis Ltd.', packInfo: '500 g' },
      { brandName: 'Blue Copper 50% WP', manufacturer: 'Crystal Crop Protection Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Foliar spray during dry morning hours; do not tank-mix with acidic or organophosphate products.',
    applicationMethodHi:
      'सुबह सूखे मौसम में पत्तों पर छिड़काव करें; अम्लीय दवाओं के साथ न मिलाएं।',
    safety: {
      phi: '7 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 7 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे तक खेत में प्रवेश न करें',
      ppe: 'Waterproof gloves, dust mask, goggles, full-sleeve clothing',
      ppeHi: 'वाटरप्रूफ दस्ताने, मास्क, चश्मा और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 3–4 sprays per crop season at 10-day intervals',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3–4 छिड़काव (10 दिन के अंतराल पर)'
    },
    organicAlternative: {
      name: 'Pseudomonas fluorescens 1% WP',
      dosage: '5 g per litre of water',
      preparation: 'Spray in cool evening hours to suppress bacterial colonization on foliage.'
    }
  },

  'potato|early_blight': {
    cropKey: 'potato',
    cropLabel: 'Potato (आलू)',
    diseaseKey: 'early_blight',
    diseaseName: 'Early Blight (Alternaria solani)',
    diseaseNameHi: 'आलू अगेती झुलसा (Early Blight)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Potato (Early Blight)',
    pesticideName: 'Propineb 70% WP',
    activeIngredient: 'Propineb (70% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Antracol 70% WP', manufacturer: 'Bayer CropScience', packInfo: '500 g / 1 kg' },
      { brandName: 'Dithane M-45 (Mancozeb 75% WP)', manufacturer: 'UPL Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Preventive or early-curative foliar spray covering entire potato haulm canopy.',
    applicationMethodHi:
      'रोग की शुरुआत में आलू की पूरी पत्तियों पर समान छिड़काव करें।',
    safety: {
      phi: '14 Days (Pre-Harvest Interval)',
      phiHi: 'खुदाई/कटाई से 14 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: 'छिड़काव के 24 घंटे बाद ही खेत में प्रवेश करें',
      ppe: 'Protective gloves, N95 mask, goggles, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, मास्क, चश्मा और पूरी बाजू के कपड़े पहनें',
      maxApplications: 'Maximum 3–4 sprays per season at 10–14 day intervals',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3–4 छिड़काव (10–14 दिन के अंतराल पर)'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP + Neem Oil 10,000 PPM',
      dosage: '5 g/L Trichoderma + 3 ml/L Neem Oil',
      preparation: 'Spray in cool afternoon/evening to strengthen foliage resistance.'
    }
  },

  'potato|late_blight': {
    cropKey: 'potato',
    cropLabel: 'Potato (आलू)',
    diseaseKey: 'late_blight',
    diseaseName: 'Late Blight (Phytophthora infestans)',
    diseaseNameHi: 'आलू पछेती झुलसा (Late Blight)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Potato (Late Blight)',
    pesticideName: 'Cymoxanil 8% + Mancozeb 64% WP',
    activeIngredient: 'Cymoxanil (8% w/w) + Mancozeb (64% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Curzate M8', manufacturer: 'Corteva Agriscience', packInfo: '600 g' },
      { brandName: 'Ridomil Gold MZ (Metalaxyl-M 4% + Mancozeb 64% WP)', manufacturer: 'Syngenta India Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Immediate full-canopy foliar spray including lower stems; rotate mode of action after 2 sprays.',
    applicationMethodHi:
      'तुरंत तने और निचली पत्तियों सहित पूरी फसल पर छिड़काव करें।',
    safety: {
      phi: '14 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 14 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Chemical-resistant gloves, goggles, N95 respirator, full sleeves & boots',
      ppeHi: 'दस्ताने, चश्मा, मास्क, पूरे कपड़े और जूते पहनें',
      maxApplications: 'Maximum 3 consecutive sprays per season (7–10 day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3 लगातार छिड़काव (7–10 दिन अंतराल)'
    },
    organicAlternative: {
      name: 'Bordeaux Mixture (1%) — Copper Sulphate + Slaked Lime',
      dosage: '10 g Copper Sulphate + 10 g Lime per litre water',
      preparation: 'Apply preventatively before cold humid fog conditions.'
    }
  },

  'mango|anthracnose': {
    cropKey: 'mango',
    cropLabel: 'Mango (आम)',
    diseaseKey: 'anthracnose',
    diseaseName: 'Mango Anthracnose (Colletotrichum gloeosporioides)',
    diseaseNameHi: 'आम एन्थ्रेक्नोज (कालवण रोग)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Mango (Anthracnose / Blossom Blight)',
    pesticideName: 'Carbendazim 12% + Mancozeb 63% WP',
    activeIngredient: 'Carbendazim (12% w/w) + Mancozeb (63% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Saaf', manufacturer: 'UPL Ltd.', packInfo: '500 g' },
      { brandName: 'Companion', manufacturer: 'Indofil Industries Ltd.', packInfo: '500 g' },
      { brandName: 'Sixer', manufacturer: 'Dhanuka Agritech', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.0,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.0 g per litre of water',
      displayTextHi: '2 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Spray thoroughly on new vegetative flushes, panicles, and young fruitlets; avoid spraying open blooms during peak bee foraging.',
    applicationMethodHi:
      'नई कोपलों, बौर और छोटे फलों पर अच्छी तरह छिड़काव करें; मधुमक्खियों के समय छिड़काव से बचें।',
    safety: {
      phi: '15 Days (Pre-Harvest Interval)',
      phiHi: 'फल तुड़ाई से 15 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बाग में प्रवेश करें',
      ppe: 'Chemical gloves, goggles/face shield, N95 mask, waterproof coat',
      ppeHi: 'दस्ताने, चश्मा, मास्क और सुरक्षा कोट पहनें',
      maxApplications: 'Maximum 2–3 sprays per fruiting season (15-day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2–3 छिड़काव (15 दिन के अंतराल पर)'
    },
    organicAlternative: {
      name: 'Pseudomonas fluorescens + Neem Oil 10,000 PPM',
      dosage: '5 g/L Pseudomonas + 3 ml/L Neem Oil',
      preparation: 'Spray on young flush and panicles in late afternoon.'
    }
  },

  'mango|bacterial_canker': {
    cropKey: 'mango',
    cropLabel: 'Mango (आम)',
    diseaseKey: 'bacterial_canker',
    diseaseName: 'Mango Bacterial Canker (Xanthomonas citri pv. mangiferaeindicae)',
    diseaseNameHi: 'आम का जीवाणु कैंकर रोग',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Mango (Bacterial Canker / Leaf Spot)',
    pesticideName: 'Copper Oxychloride 50% WP',
    activeIngredient: 'Copper Oxychloride (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Blitox 50% WP', manufacturer: 'Tata Rallis Ltd.', packInfo: '500 g' },
      { brandName: 'Blue Copper 50% WP', manufacturer: 'Crystal Crop Protection Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Prune severely cankered twigs, then spray foliage and developing fruits before monsoon onset.',
    applicationMethodHi:
      'संक्रमित टहनियों की छंटाई के बाद मानसून से पहले पत्तों और फलों पर छिड़काव करें।',
    safety: {
      phi: '14 Days (Pre-Harvest Interval)',
      phiHi: 'तुड़ाई से 14 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बाग में प्रवेश करें',
      ppe: 'Protective gloves, goggles, dust mask, full-sleeve shirt',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 3 sprays per season at 15-day intervals',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3 छिड़काव (15 दिन के अंतराल पर)'
    },
    organicAlternative: {
      name: 'Bordeaux Mixture (1%) + Neem Cake Soil Enrichment',
      dosage: '10 g/L Copper Sulphate + 10 g/L Lime',
      preparation: 'Apply fresh Bordeaux mixture on bark and foliage post-pruning.'
    }
  },

  'banana|sigatoka': {
    cropKey: 'banana',
    cropLabel: 'Banana (केला)',
    diseaseKey: 'sigatoka',
    diseaseName: 'Banana Sigatoka Leaf Spot (Mycosphaerella spp.)',
    diseaseNameHi: 'केला सिगाटोका पत्ती धब्बा रोग',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Banana (Sigatoka Leaf Spot)',
    pesticideName: 'Propiconazole 25% EC',
    activeIngredient: 'Propiconazole (25% w/w)',
    formulation: 'EC (Emulsifiable Concentrate)',
    verifiedBrands: [
      { brandName: 'Tilt 25% EC', manufacturer: 'Syngenta India Ltd.', packInfo: '250 ml' },
      { brandName: 'Result 25% EC', manufacturer: 'Dhanuka Agritech', packInfo: '250 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 1.0,
      unit: 'ml',
      unitLabel: 'ml/L',
      displayText: '1.0 ml per litre of water',
      displayTextHi: '1 मिली प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Fine foliar spray covering upper and lower banana leaf surfaces; remove severely dried leaves before spraying.',
    applicationMethodHi:
      'सूखे पत्तों को हटाकर केले की पत्तियों के ऊपर और नीचे बारीक छिड़काव करें।',
    safety: {
      phi: '21 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 21 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Nitrile gloves, safety goggles, respirator/mask, full protective suit',
      ppeHi: 'नाइट्राइल दस्ताने, चश्मा, मास्क और सुरक्षा सूट पहनें',
      maxApplications: 'Maximum 2–3 applications per crop cycle at 21-day intervals',
      maxApplicationsHi: 'प्रति फसल चक्र अधिकतम 2–3 छिड़काव (21 दिन अंतराल)'
    },
    organicAlternative: {
      name: 'Pseudomonas fluorescens + Horticultural Mineral Oil',
      dosage: '5 g/L Pseudomonas + 5 ml/L Mineral Oil',
      preparation: 'Spray early morning after removing dried lower leaf blades.'
    }
  },

  'banana|panama_wilt': {
    cropKey: 'banana',
    cropLabel: 'Banana (केला)',
    diseaseKey: 'panama_wilt',
    diseaseName: 'Banana Panama Wilt (Fusarium oxysporum f. sp. cubense)',
    diseaseNameHi: 'केला पनामा विल्ट (उकठा रोग)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Banana (Wilt / Rhizome Drench)',
    pesticideName: 'Carbendazim 50% WP',
    activeIngredient: 'Carbendazim (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Bavistin 50% WP', manufacturer: 'Crystal Crop Protection Ltd.', packInfo: '500 g' },
      { brandName: 'Derosal 50% WP', manufacturer: 'Bayer CropScience', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.0,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.0 g per litre of water (Soil Drench)',
      displayTextHi: '2 ग्राम प्रति लीटर पानी (जड़ सिंचन)',
      defaultWaterPerAcre: 250,
      defaultWaterPerHectare: 625
    },
    applicationMethod:
      'Soil drench around root basin of affected and neighbouring plants (2–3 L solution per plant); disinfect tools.',
    applicationMethodHi:
      'प्रभावित और पास के पौधों की जड़ों के पास घोल से मिट्टी भिगोएं (2–3 लीटर प्रति पौधा)।',
    safety: {
      phi: '30 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 30 दिन पहले उपचार बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Waterproof gloves, gumboots, dust mask, protective trousers',
      ppeHi: 'वाटरप्रूफ दस्ताने, रबर के जूते, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2 soil drench applications per crop cycle',
      maxApplicationsHi: 'प्रति फसल चक्र अधिकतम 2 जड़ सिंचन (ड्रेचिंग)'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP + Neem Cake',
      dosage: '10 g/L soil drench or 2.5 kg/acre mixed with 500 kg compost',
      preparation: 'Apply directly in root zone with organic compost to suppress Fusarium.'
    }
  },

  'corn|northern_leaf_blight': {
    cropKey: 'corn',
    cropLabel: 'Corn / Maize (मक्का)',
    diseaseKey: 'northern_leaf_blight',
    diseaseName: 'Northern Corn Leaf Blight (Exserohilum turcicum)',
    diseaseNameHi: 'मक्का पत्ती झुलसा (Northern Leaf Blight)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Maize (Turcicum Leaf Blight)',
    pesticideName: 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC',
    activeIngredient: 'Azoxystrobin (18.2% w/w) + Difenoconazole (11.4% w/w)',
    formulation: 'SC (Suspension Concentrate)',
    verifiedBrands: [
      { brandName: 'Amistar Top', manufacturer: 'Syngenta India Ltd.', packInfo: '200 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 1.0,
      unit: 'ml',
      unitLabel: 'ml/L',
      displayText: '1.0 ml per litre of water',
      displayTextHi: '1 मिली प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Foliar spray covering upper leaves and whorl at initial cigar-shaped lesion stage.',
    applicationMethodHi:
      'रोग के शुरुआती धब्बे दिखते ही ऊपरी पत्तियों और गोभ पर छिड़काव करें।',
    safety: {
      phi: '21 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 21 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Nitrile gloves, protective goggles, mask, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2 sprays per crop season (15-day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2 छिड़काव (15 दिन के अंतराल पर)'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP + Neem Oil',
      dosage: '5 g/L Trichoderma or 3 ml/L Neem Oil',
      preparation: 'Spray in early morning and practice post-harvest stalk destruction.'
    }
  },

  'corn|common_rust': {
    cropKey: 'corn',
    cropLabel: 'Corn / Maize (मक्का)',
    diseaseKey: 'common_rust',
    diseaseName: 'Common Rust of Maize (Puccinia sorghi)',
    diseaseNameHi: 'मक्का का रतुआ (Common Rust)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Maize (Rust / Leaf Blight)',
    pesticideName: 'Propiconazole 25% EC',
    activeIngredient: 'Propiconazole (25% w/w)',
    formulation: 'EC (Emulsifiable Concentrate)',
    verifiedBrands: [
      { brandName: 'Tilt 25% EC', manufacturer: 'Syngenta India Ltd.', packInfo: '250 ml' },
      { brandName: 'Result 25% EC', manufacturer: 'Dhanuka Agritech', packInfo: '250 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 1.0,
      unit: 'ml',
      unitLabel: 'ml/L',
      displayText: '1.0 ml per litre of water',
      displayTextHi: '1 मिली प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Foliar spray across maize canopy as soon as reddish-brown rust pustules appear.',
    applicationMethodHi:
      'पत्तियों पर लाल-भूरे रतुआ के दाने दिखते ही फसल पर छिड़काव करें।',
    safety: {
      phi: '30 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 30 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Chemical gloves, goggles, mask, full-sleeve clothing',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2 sprays per crop season',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2 छिड़काव'
    },
    organicAlternative: {
      name: 'Wettable Sulphur 80% WP',
      dosage: '2 g per litre of water',
      preparation: 'Spray during cool morning hours; avoid application above 32°C.'
    }
  },

  'rice|leaf_blast': {
    cropKey: 'rice',
    cropLabel: 'Rice / Paddy (धान)',
    diseaseKey: 'leaf_blast',
    diseaseName: 'Rice Leaf Blast (Magnaporthe oryzae)',
    diseaseNameHi: 'धान का झोंका / ब्लास्ट रोग (Leaf Blast)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Paddy (Blast Disease)',
    pesticideName: 'Tricyclazole 75% WP',
    activeIngredient: 'Tricyclazole (75% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Baan 75% WP', manufacturer: 'Indofil Industries Ltd.', packInfo: '120 g' },
      { brandName: 'Beam 75% WP', manufacturer: 'Corteva Agriscience', packInfo: '120 g' }
    ],
    dosageSpec: {
      ratePerLitre: 0.6,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '0.6 g per litre of water',
      displayTextHi: '0.6 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Foliar spray at active tillering and panicle initiation / booting stage; avoid excess nitrogen top-dressing.',
    applicationMethodHi:
      'कल्ले निकलते और बाली आने की अवस्था में पत्तों पर छिड़काव करें; अधिक यूरिया न डालें।',
    safety: {
      phi: '30 Days (Pre-Harvest Interval)',
      phiHi: 'धान कटाई से 30 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद ही खेत में प्रवेश करें',
      ppe: 'Protective gloves, N95 mask, goggles, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, मास्क, चश्मा और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2 sprays per paddy season (14-day interval)',
      maxApplicationsHi: 'प्रति धान सीजन अधिकतम 2 छिड़काव (14 दिन अंतराल)'
    },
    organicAlternative: {
      name: 'Pseudomonas fluorescens 1% WP',
      dosage: '5 g per litre of water',
      preparation: 'Spray in evening hours at early tillering stage.'
    }
  },

  'rice|bacterial_blight': {
    cropKey: 'rice',
    cropLabel: 'Rice / Paddy (धान)',
    diseaseKey: 'bacterial_blight',
    diseaseName: 'Bacterial Leaf Blight (Xanthomonas oryzae pv. oryzae)',
    diseaseNameHi: 'धान का जीवाणु झुलसा रोग (BLB)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Paddy (Bacterial Leaf Blight)',
    pesticideName: 'Copper Hydroxide 53.8% DF',
    activeIngredient: 'Copper Hydroxide (53.8% w/w)',
    formulation: 'DF (Dry Flowable)',
    verifiedBrands: [
      { brandName: 'Kocide 2000', manufacturer: 'Corteva Agriscience', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.0,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.0 g per litre of water',
      displayTextHi: '2 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Drain excess standing water from paddy field, stop nitrogen top-dressing, and spray evenly over foliage.',
    applicationMethodHi:
      'खेत से अतिरिक्त पानी निकालकर यूरिया रोकें और पत्तों पर समान छिड़काव करें।',
    safety: {
      phi: '15 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 15 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Waterproof gloves, mask, goggles, boots & full sleeves',
      ppeHi: 'दस्ताने, मास्क, चश्मा, जूते और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2–3 sprays per season (10–14 day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2–3 छिड़काव'
    },
    organicAlternative: {
      name: 'Fresh Cow Dung Slurry (2%) + Pseudomonas fluorescens',
      dosage: '20 g/L strained cow dung slurry or 5 g/L Pseudomonas',
      preparation: 'Strain thoroughly through muslin cloth before spraying.'
    }
  },

  'wheat|stripe_rust': {
    cropKey: 'wheat',
    cropLabel: 'Wheat (गेहूं)',
    diseaseKey: 'stripe_rust',
    diseaseName: 'Wheat Yellow / Stripe Rust (Puccinia striiformis)',
    diseaseNameHi: 'गेहूं का पीला रतुआ रोग (Stripe Rust)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Wheat (Yellow / Brown / Black Rust)',
    pesticideName: 'Propiconazole 25% EC',
    activeIngredient: 'Propiconazole (25% w/w)',
    formulation: 'EC (Emulsifiable Concentrate)',
    verifiedBrands: [
      { brandName: 'Tilt 25% EC', manufacturer: 'Syngenta India Ltd.', packInfo: '250 ml' },
      { brandName: 'Result 25% EC', manufacturer: 'Dhanuka Agritech', packInfo: '250 ml' },
      { brandName: 'Folicur 25.9% EC (Tebuconazole 25.9% EC)', manufacturer: 'Bayer CropScience', packInfo: '250 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 1.0,
      unit: 'ml',
      unitLabel: 'ml/L',
      displayText: '1.0 ml per litre of water',
      displayTextHi: '1 मिली प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Uniform foliar spray immediately upon detecting yellow rust stripes on flag leaves.',
    applicationMethodHi:
      'पत्तों पर पीले रतुआ की धारियां दिखते ही तुरंत फसल पर समान छिड़काव करें।',
    safety: {
      phi: '30 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 30 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Nitrile gloves, safety goggles, vapor mask, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2 applications per crop season (15–21 day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2 छिड़काव (15–21 दिन अंतराल)'
    },
    organicAlternative: {
      name: 'Wettable Sulphur 80% WP',
      dosage: '2 g per litre of water',
      preparation: 'Spray in cool morning hours on mild initial patches.'
    }
  },

  'cotton|bacterial_blight': {
    cropKey: 'cotton',
    cropLabel: 'Cotton (कपास)',
    diseaseKey: 'bacterial_blight',
    diseaseName: 'Cotton Bacterial Blight / Angular Leaf Spot',
    diseaseNameHi: 'कपास का जीवाणु झुलसा / कोणीय धब्बा',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Cotton (Angular Leaf Spot / Bacterial Blight)',
    pesticideName: 'Copper Oxychloride 50% WP',
    activeIngredient: 'Copper Oxychloride (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Blitox 50% WP', manufacturer: 'Tata Rallis Ltd.', packInfo: '500 g' },
      { brandName: 'Blue Copper 50% WP', manufacturer: 'Crystal Crop Protection Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Foliar spray targeting angular leaf spots and boll bracts during calm morning hours.',
    applicationMethodHi:
      'कोणीय धब्बों और टिंडों पर सुबह के शांत मौसम में छिड़काव करें।',
    safety: {
      phi: '15 Days (Pre-Harvest Interval)',
      phiHi: 'चुनाई से 15 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Chemical gloves, dust mask, goggles, full-sleeve clothing',
      ppeHi: 'दस्ताने, मास्क, चश्मा और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 3 sprays per season at 10–15 day intervals',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3 छिड़काव'
    },
    organicAlternative: {
      name: 'Pseudomonas fluorescens 1% WP',
      dosage: '5 g per litre of water',
      preparation: 'Spray in evening hours at initial spot stage.'
    }
  },

  'cotton|leaf_curl': {
    cropKey: 'cotton',
    cropLabel: 'Cotton (कपास)',
    diseaseKey: 'leaf_curl',
    diseaseName: 'Cotton Leaf Curl Virus (Whitefly Vector Control)',
    diseaseNameHi: 'कपास मरोड़िया रोग (सफेद मक्खी नियंत्रण)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Cotton (Whitefly Vector Management)',
    pesticideName: 'Diafenthiuron 50% WP',
    activeIngredient: 'Diafenthiuron (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Pegasus 50% WP', manufacturer: 'Syngenta India Ltd.', packInfo: '250 g' }
    ],
    dosageSpec: {
      ratePerLitre: 1.2,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '1.2 g per litre of water',
      displayTextHi: '1.2 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Target underside of leaves to control whitefly vectors; rogue severely curled young plants.',
    applicationMethodHi:
      'सफेद मक्खी नियंत्रण के लिए पत्तों की निचली सतह पर छिड़काव करें; अधिक रोगग्रस्त पौधे उखाड़ दें।',
    safety: {
      phi: '21 Days (Pre-Harvest Interval)',
      phiHi: 'चुनाई से 21 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Chemical apron, vapor mask, nitrile gloves, protective goggles',
      ppeHi: 'सुरक्षा एप्रन, वाष्प मास्क, दस्ताने और चश्मा पहनें',
      maxApplications: 'Maximum 2 sprays per season; avoid spray near ponds or active pollinators',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2 छिड़काव; तालाब या मधुमक्खियों के पास सावधानी रखें'
    },
    organicAlternative: {
      name: 'Yellow Sticky Traps + Cold-Pressed Neem Oil 10,000 PPM',
      dosage: '3 ml/L Neem Oil + 15–20 yellow sticky traps/acre',
      preparation: 'Install sticky traps above canopy and spray neem oil on leaf undersides.'
    }
  },

  'citrus|citrus_canker': {
    cropKey: 'citrus',
    cropLabel: 'Citrus / Lemon (नींबू)',
    diseaseKey: 'citrus_canker',
    diseaseName: 'Citrus Canker (Xanthomonas citri)',
    diseaseNameHi: 'नींबू का कैंकर रोग (Citrus Canker)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Citrus (Citrus Canker)',
    pesticideName: 'Copper Hydroxide 53.8% DF',
    activeIngredient: 'Copper Hydroxide (53.8% w/w)',
    formulation: 'DF (Dry Flowable)',
    verifiedBrands: [
      { brandName: 'Kocide 2000', manufacturer: 'Corteva Agriscience', packInfo: '500 g' },
      { brandName: 'Blitox 50% WP (Copper Oxychloride 50% WP @ 2.5 g/L)', manufacturer: 'Tata Rallis Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.0,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.0 g per litre of water',
      displayTextHi: '2 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Prune and burn infected twigs first, then spray new vegetative flushes and young fruits.',
    applicationMethodHi:
      'कैंकर वाली टहनियों को काटकर नष्ट करें, फिर नई पत्तियों और फलों पर छिड़काव करें।',
    safety: {
      phi: '14 Days (Pre-Harvest Interval)',
      phiHi: 'फल तुड़ाई से 14 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बाग में प्रवेश करें',
      ppe: 'Chemical gloves, goggles, mask, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 3–4 sprays per season on new flushes',
      maxApplicationsHi: 'प्रति सीजन नई कोपलों पर अधिकतम 3–4 छिड़काव'
    },
    organicAlternative: {
      name: 'Neem Cake + 1% Bordeaux Mixture',
      dosage: '10 g/L Copper Sulphate + 10 g/L Lime',
      preparation: 'Spray Bordeaux mixture on new flush and control citrus leaf miner with Neem oil (3 ml/L).'
    }
  },

  'rose|black_spot': {
    cropKey: 'rose',
    cropLabel: 'Rose (गुलाब)',
    diseaseKey: 'black_spot',
    diseaseName: 'Rose Black Spot (Diplocarpon rosae)',
    diseaseNameHi: 'गुलाब का काला धब्बा रोग (Black Spot)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Ornamentals / Rose (Black Spot)',
    pesticideName: 'Mancozeb 75% WP',
    activeIngredient: 'Mancozeb (75% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Dithane M-45', manufacturer: 'UPL Ltd.', packInfo: '500 g' },
      { brandName: 'Indofil M-45', manufacturer: 'Indofil Industries Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.0,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.0 g per litre of water',
      displayTextHi: '2 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Remove fallen and heavily spotted leaves, then spray evenly over upper and lower leaf surfaces.',
    applicationMethodHi:
      'गिरे और काले धब्बों वाले पत्ते हटाकर पत्तियों के दोनों ओर छिड़काव करें।',
    safety: {
      phi: 'Not Applicable (Ornamental Crop — avoid cutting blooms for 3 days)',
      phiHi: 'सजावटी फसल (छिड़काव के 3 दिन बाद ही फूल तोड़ें)',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बगीचे में कार्य करें',
      ppe: 'Gardening/chemical gloves, dust mask, goggles',
      ppeHi: 'दस्ताने, मास्क और चश्मा पहनें',
      maxApplications: 'Maximum 3–4 sprays at 10–14 day intervals',
      maxApplicationsHi: '10–14 दिन के अंतराल पर अधिकतम 3–4 छिड़काव'
    },
    organicAlternative: {
      name: 'Baking Soda + Cold-Pressed Neem Oil',
      dosage: '3 g Baking Soda + 3 ml Neem Oil per litre of water',
      preparation: 'Spray in cool morning hours; avoid midday sunlight.'
    }
  },

  'sugarcane|red_rot': {
    cropKey: 'sugarcane',
    cropLabel: 'Sugarcane (गन्ना)',
    diseaseKey: 'red_rot',
    diseaseName: 'Sugarcane Red Rot (Colletotrichum falcatum)',
    diseaseNameHi: 'गन्ने का लाल सड़न रोग (Red Rot)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Sugarcane (Red Rot Sett Treatment / Drench)',
    pesticideName: 'Carbendazim 50% WP',
    activeIngredient: 'Carbendazim (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Bavistin 50% WP', manufacturer: 'Crystal Crop Protection Ltd.', packInfo: '500 g' },
      { brandName: 'Roko 70% WP (Thiophanate Methyl)', manufacturer: 'Biostadt India Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.0,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.0 g per litre of water (Sett Dip / Root Drench)',
      displayTextHi: '2 ग्राम प्रति लीटर पानी (टुकड़ा शोधन / जड़ सिंचन)',
      defaultWaterPerAcre: 250,
      defaultWaterPerHectare: 625
    },
    applicationMethod:
      'Uproot and burn affected clumps; drench adjacent clump root zones or soak seed setts for 15–20 min before planting.',
    applicationMethodHi:
      'रोगग्रस्त थान उखाड़कर नष्ट करें और आसपास की जड़ों में घोल डालें या बुवाई से पहले टुकड़ों को 15–20 मिनट भिगोएं।',
    safety: {
      phi: '45 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 45 दिन पहले उपचार बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Waterproof gloves, gumboots, N95 mask, protective apron',
      ppeHi: 'वाटरप्रूफ दस्ताने, रबर जूते, मास्क और एप्रन पहनें',
      maxApplications: '1 pre-plant sett dip + max 1–2 clump drenches per crop cycle',
      maxApplicationsHi: 'प्रति फसल चक्र 1 बीज शोधन + अधिकतम 1–2 जड़ सिंचन'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP + Well-Rotted Pressmud',
      dosage: '10 g/L sett soak or 2.5 kg/acre mixed with compost',
      preparation: 'Apply in planting furrows alongside Trichoderma-enriched organic manure.'
    }
  },

  'onion|purple_blotch': {
    cropKey: 'onion',
    cropLabel: 'Onion (प्याज)',
    diseaseKey: 'purple_blotch',
    diseaseName: 'Onion Purple Blotch (Alternaria porri)',
    diseaseNameHi: 'प्याज का बैंगनी धब्बा रोग (Purple Blotch)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Onion (Purple Blotch)',
    pesticideName: 'Difenoconazole 25% EC',
    activeIngredient: 'Difenoconazole (25% w/w)',
    formulation: 'EC (Emulsifiable Concentrate)',
    verifiedBrands: [
      { brandName: 'Score 25% EC', manufacturer: 'Syngenta India Ltd.', packInfo: '100 ml / 250 ml' },
      { brandName: 'Dithane M-45 (Mancozeb 75% WP @ 2.5 g/L)', manufacturer: 'UPL Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 1.0,
      unit: 'ml',
      unitLabel: 'ml/L',
      displayText: '1.0 ml per litre of water',
      displayTextHi: '1 मिली प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Add non-ionic sticker/spreader (0.5 ml/L) so spray adheres to waxy tubular onion leaves.',
    applicationMethodHi:
      'प्याज की चिकनी पत्तियों पर दवा चिपकने के लिए स्टीकर (0.5 मिली/लीटर) मिलाकर छिड़काव करें।',
    safety: {
      phi: '14 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 14 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Nitrile gloves, goggles, mask, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2–3 sprays per crop season (10–14 day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2–3 छिड़काव (10–14 दिन अंतराल)'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP + Neem Oil',
      dosage: '5 g/L Trichoderma + 3 ml/L Neem Oil',
      preparation: 'Spray in evening hours with mild soap emulsifier.'
    }
  },

  'pepper|leaf_curl': {
    cropKey: 'pepper',
    cropLabel: 'Chilli / Pepper (मिर्च)',
    diseaseKey: 'leaf_curl',
    diseaseName: 'Chilli Leaf Curl (Thrips / Yellow Mite Complex)',
    diseaseNameHi: 'मिर्च पर्ण कुंचन / चुरड़ा-मुरड़ा रोग',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Chilli (Mites / Thrips Vector Control)',
    pesticideName: 'Diafenthiuron 50% WP',
    activeIngredient: 'Diafenthiuron (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Pegasus 50% WP', manufacturer: 'Syngenta India Ltd.', packInfo: '250 g' },
      { brandName: 'Oberon 22.9% SC (Spiromesifen @ 1.0 ml/L)', manufacturer: 'Bayer CropScience', packInfo: '100 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 1.2,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '1.2 g per litre of water',
      displayTextHi: '1.2 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Direct spray onto underside of curled leaves to control mites and whitefly vectors.',
    applicationMethodHi:
      'माइट्स और सफेद मक्खी को खत्म करने के लिए मुड़ी हुई पत्तियों के निचले हिस्से पर छिड़काव करें।',
    safety: {
      phi: '7 Days (Pre-Harvest Interval)',
      phiHi: 'मिर्च तुड़ाई से 7 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Vapor mask, chemical-resistant gloves, goggles, protective apron',
      ppeHi: 'वाष्प मास्क, दस्ताने, चश्मा और सुरक्षा एप्रन पहनें',
      maxApplications: 'Maximum 2–3 sprays per crop season (10–14 day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2–3 छिड़काव'
    },
    organicAlternative: {
      name: 'Verticillium lecanii + Cold-Pressed Neem Oil 10,000 PPM',
      dosage: '5 g/L Verticillium + 3 ml/L Neem Oil',
      preparation: 'Spray in cool evening hours; install blue & yellow sticky traps.'
    }
  },

  'pepper|bacterial_spot': {
    cropKey: 'pepper',
    cropLabel: 'Chilli / Pepper (मिर्च)',
    diseaseKey: 'bacterial_spot',
    diseaseName: 'Chilli / Pepper Bacterial Leaf Spot',
    diseaseNameHi: 'मिर्च जीवाणु धब्बा रोग',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Chilli (Leaf Spot / Fruit Rot)',
    pesticideName: 'Copper Oxychloride 50% WP',
    activeIngredient: 'Copper Oxychloride (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Blitox 50% WP', manufacturer: 'Tata Rallis Ltd.', packInfo: '500 g' },
      { brandName: 'Blue Copper 50% WP', manufacturer: 'Crystal Crop Protection Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Foliar spray during dry morning hours; avoid spraying in peak afternoon heat.',
    applicationMethodHi:
      'सुबह सूखे मौसम में छिड़काव करें; तेज दोपहर की धूप में छिड़काव न करें।',
    safety: {
      phi: '7 Days (Pre-Harvest Interval)',
      phiHi: 'तुड़ाई से 7 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Gloves, dust mask, goggles, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, मास्क, चश्मा और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 3 sprays per crop season (10-day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3 छिड़काव (10 दिन अंतराल)'
    },
    organicAlternative: {
      name: 'Pseudomonas fluorescens 1% WP',
      dosage: '5 g per litre of water',
      preparation: 'Spray in evening hours and avoid overhead sprinkler irrigation.'
    }
  },

  'apple|scab': {
    cropKey: 'apple',
    cropLabel: 'Apple (सेब)',
    diseaseKey: 'scab',
    diseaseName: 'Apple Scab (Venturia inaequalis)',
    diseaseNameHi: 'सेब का स्कैब रोग (Apple Scab)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Apple (Scab)',
    pesticideName: 'Captan 50% WP',
    activeIngredient: 'Captan (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Captaf 50% WP', manufacturer: 'Tata Rallis Ltd.', packInfo: '500 g' },
      { brandName: 'Score 25% EC (Difenoconazole @ 0.5 ml/L)', manufacturer: 'Syngenta India Ltd.', packInfo: '100 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 300,
      defaultWaterPerHectare: 750
    },
    applicationMethod:
      'Orchard foliar spray at green-tip, pink-bud, and petal-fall stages.',
    applicationMethodHi:
      'बाग में कली और पंखुड़ी झड़ने की अवस्था में पत्तों और फलों पर छिड़काव करें।',
    safety: {
      phi: '14 Days (Pre-Harvest Interval)',
      phiHi: 'सेब तुड़ाई से 14 दिन पहले छिड़काव बंद करें',
      rei: '48 Hours (Restricted-Entry Interval)',
      reiHi: '48 घंटे बाद ही बाग में प्रवेश करें',
      ppe: 'Chemical gloves, goggles, N95 respirator mask, waterproof coveralls',
      ppeHi: 'दस्ताने, चश्मा, मास्क और वाटरप्रूफ कपड़े पहनें',
      maxApplications: 'Maximum 3–4 sprays per season (10–14 day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3–4 छिड़काव'
    },
    organicAlternative: {
      name: 'Orchard Sanitation (Urea 5% on fallen leaves) + Wettable Sulphur',
      dosage: '2 g/L Wettable Sulphur (spring foliage)',
      preparation: 'Mulch/shred fallen leaves in autumn to destroy overwintering spores.'
    }
  },

  'apple|cedar_rust': {
    cropKey: 'apple',
    cropLabel: 'Apple (सेब)',
    diseaseKey: 'cedar_rust',
    diseaseName: 'Apple Rust (Gymnosporangium spp.)',
    diseaseNameHi: 'सेब का रतुआ रोग (Rust)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Apple (Scab / Rust Foliar Protectant)',
    pesticideName: 'Mancozeb 75% WP',
    activeIngredient: 'Mancozeb (75% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Dithane M-45', manufacturer: 'UPL Ltd.', packInfo: '500 g' },
      { brandName: 'Systhane 10% WP (Myclobutanil @ 1.0 g/L)', manufacturer: 'Corteva Agriscience', packInfo: '100 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 300,
      defaultWaterPerHectare: 750
    },
    applicationMethod:
      'Foliar orchard spray from pink-bud through petal-fall at 10–14 day intervals.',
    applicationMethodHi:
      'गुलाबी कली से फल बनने की अवस्था तक 10–14 दिन के अंतराल पर छिड़काव करें।',
    safety: {
      phi: '21 Days (Pre-Harvest Interval)',
      phiHi: 'तुड़ाई से 21 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बाग में प्रवेश करें',
      ppe: 'Protective gloves, goggles, mask, full-sleeve coveralls',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 3 sprays per season',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3 छिड़काव'
    },
    organicAlternative: {
      name: 'Wettable Sulphur 80% WP',
      dosage: '2 g per litre of water',
      preparation: 'Remove nearby alternate juniper hosts where practical.'
    }
  },

  'grape|black_rot': {
    cropKey: 'grape',
    cropLabel: 'Grape (अंगूर)',
    diseaseKey: 'black_rot',
    diseaseName: 'Grape Black Rot / Downy Spot',
    diseaseNameHi: 'अंगूर का काला सड़न रोग (Black Rot)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Grape (Black Rot / Anthracnose)',
    pesticideName: 'Mancozeb 75% WP',
    activeIngredient: 'Mancozeb (75% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Dithane M-45', manufacturer: 'UPL Ltd.', packInfo: '500 g' },
      { brandName: 'Indofil M-45', manufacturer: 'Indofil Industries Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 250,
      defaultWaterPerHectare: 625
    },
    applicationMethod:
      'Uniform vine canopy and cluster spray during pre-bloom and post-bloom stages.',
    applicationMethodHi:
      'फूल आने से पहले और फल बनने के बाद बेलों और गुच्छों पर छिड़काव करें।',
    safety: {
      phi: '15 Days (Pre-Harvest Interval)',
      phiHi: 'तुड़ाई से 15 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बाग में प्रवेश करें',
      ppe: 'Gloves, goggles, N95 mask, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 3 sprays per season (10-day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3 छिड़काव'
    },
    organicAlternative: {
      name: 'Trichoderma harzianum + Potassium Bicarbonate',
      dosage: '5 g/L Trichoderma or 5 g/L Potassium Bicarbonate',
      preparation: 'Prune mummified berries and improve canopy trellis ventilation.'
    }
  },

  'brinjal|phomopsis_blight': {
    cropKey: 'brinjal',
    cropLabel: 'Brinjal (बैंगन)',
    diseaseKey: 'phomopsis_blight',
    diseaseName: 'Brinjal Phomopsis Blight (Phomopsis vexans)',
    diseaseNameHi: 'बैंगन का फोमोप्सिस झुलसा रोग',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Brinjal (Phomopsis Blight / Leaf Spot)',
    pesticideName: 'Copper Oxychloride 50% WP',
    activeIngredient: 'Copper Oxychloride (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Blitox 50% WP', manufacturer: 'Tata Rallis Ltd.', packInfo: '500 g' },
      { brandName: 'Indofil Z-78 (Zineb 75% WP @ 2.0 g/L)', manufacturer: 'Indofil Industries Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.5,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.5 g per litre of water',
      displayTextHi: '2.5 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Remove and destroy infected fruits and leaves, then spray foliage uniformly.',
    applicationMethodHi:
      'संक्रमित फल और पत्ते हटाकर पूरी फसल पर समान छिड़काव करें।',
    safety: {
      phi: '7 Days (Pre-Harvest Interval)',
      phiHi: 'तुड़ाई से 7 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Chemical gloves, dust mask, goggles, full clothing',
      ppeHi: 'दस्ताने, मास्क, चश्मा और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 3 sprays per crop season (10-day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 3 छिड़काव'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP',
      dosage: '5 g per litre of water',
      preparation: 'Spray in evening hours and follow 3-year crop rotation.'
    }
  },

  'papaya|ringspot_virus': {
    cropKey: 'papaya',
    cropLabel: 'Papaya (पपीता)',
    diseaseKey: 'ringspot_virus',
    diseaseName: 'Papaya Ringspot Virus (Aphid Vector Control)',
    diseaseNameHi: 'पपीता रिंगस्पॉट वायरस (माहू नियंत्रण)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Papaya / Fruit Crops (Aphid Vector Control)',
    pesticideName: 'Dimethoate 30% EC',
    activeIngredient: 'Dimethoate (30% w/w)',
    formulation: 'EC (Emulsifiable Concentrate)',
    verifiedBrands: [
      { brandName: 'Rogor 30% EC', manufacturer: 'FMC India', packInfo: '250 ml' },
      { brandName: 'Tafgor 30% EC', manufacturer: 'Tata Rallis Ltd.', packInfo: '250 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 1.5,
      unit: 'ml',
      unitLabel: 'ml/L',
      displayText: '1.5 ml per litre of water',
      displayTextHi: '1.5 मिली प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Spray tender shoots to suppress aphid vectors; rogue severely infected plants as no chemical cures the virus itself.',
    applicationMethodHi:
      'माहू नियंत्रण के लिए कोपलों पर छिड़काव करें; अधिक संक्रमित पौधे उखाड़कर नष्ट करें।',
    safety: {
      phi: '14 Days (Pre-Harvest Interval)',
      phiHi: 'तुड़ाई से 14 दिन पहले छिड़काव बंद करें',
      rei: '48 Hours (Restricted-Entry Interval)',
      reiHi: '48 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Chemical-resistant gloves, vapor mask, goggles, full protective suit',
      ppeHi: 'दस्ताने, वाष्प मास्क, चश्मा और सुरक्षा सूट पहनें',
      maxApplications: 'Maximum 2 sprays per season; avoid spray during bee foraging',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2 छिड़काव; मधुमक्खियों से बचाव रखें'
    },
    organicAlternative: {
      name: 'Cold-Pressed Neem Oil 10,000 PPM + Reflective Mulch',
      dosage: '3 ml/L Neem Oil',
      preparation: 'Spray weekly to repel aphids and plant border barrier crops like maize.'
    }
  },

  'guava|wilt': {
    cropKey: 'guava',
    cropLabel: 'Guava (अमरूद)',
    diseaseKey: 'wilt',
    diseaseName: 'Guava Wilt (Fusarium / Gliocladium complex)',
    diseaseNameHi: 'अमरूद का उकठा रोग (Guava Wilt)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Guava (Wilt Root Basin Drench)',
    pesticideName: 'Carbendazim 50% WP',
    activeIngredient: 'Carbendazim (50% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Bavistin 50% WP', manufacturer: 'Crystal Crop Protection Ltd.', packInfo: '500 g' }
    ],
    dosageSpec: {
      ratePerLitre: 2.0,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '2.0 g per litre of water (Root Basin Drench)',
      displayTextHi: '2 ग्राम प्रति लीटर पानी (जड़ सिंचन)',
      defaultWaterPerAcre: 250,
      defaultWaterPerHectare: 625
    },
    applicationMethod:
      'Drench root-zone basin soil (5–10 L solution per tree) at early wilting signs and improve basin drainage.',
    applicationMethodHi:
      'पेड़ की जड़ों के घेरे में (5–10 लीटर घोल प्रति पेड़) मिट्टी की सिंचाई करें और जल निकासी सुधारें।',
    safety: {
      phi: '30 Days (Pre-Harvest Interval)',
      phiHi: 'तुड़ाई से 30 दिन पहले उपचार बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बाग में प्रवेश करें',
      ppe: 'Waterproof gloves, boots, dust mask, full clothing',
      ppeHi: 'दस्ताने, जूते, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2 root basin drenches per year',
      maxApplicationsHi: 'प्रति वर्ष अधिकतम 2 जड़ सिंचन'
    },
    organicAlternative: {
      name: 'Trichoderma harzianum + Neem Cake',
      dosage: '50 g Trichoderma + 5 kg Neem Cake mixed in FYM per tree basin',
      preparation: 'Apply around feeder roots at onset of monsoon and post-monsoon.'
    }
  },

  'tea|blister_blight': {
    cropKey: 'tea',
    cropLabel: 'Tea (चाय)',
    diseaseKey: 'blister_blight',
    diseaseName: 'Tea Blister Blight (Exobasidium vexans)',
    diseaseNameHi: 'चाय का फफोला झुलसा रोग (Blister Blight)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC & TRA Label Approved — Tea (Blister Blight)',
    pesticideName: 'Hexaconazole 5% EC',
    activeIngredient: 'Hexaconazole (5% w/w)',
    formulation: 'EC (Emulsifiable Concentrate)',
    verifiedBrands: [
      { brandName: 'Contaf 5% EC', manufacturer: 'Tata Rallis Ltd.', packInfo: '250 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 0.5,
      unit: 'ml',
      unitLabel: 'ml/L',
      displayText: '0.5 ml per litre of water',
      displayTextHi: '0.5 मिली प्रति लीटर पानी',
      defaultWaterPerAcre: 160,
      defaultWaterPerHectare: 400
    },
    applicationMethod:
      'Spray plucking table evenly at 7–10 day intervals during foggy monsoon; strictly follow TRA plucking interval.',
    applicationMethodHi:
      'मानसून के कोहरे में 7–10 दिन के अंतराल पर चाय की ऊपरी कोपलों पर छिड़काव करें।',
    safety: {
      phi: '7 Days (TRA Plucking Interval)',
      phiHi: 'चाय पत्ती तुड़ाई से कम से कम 7 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बागान में प्रवेश करें',
      ppe: 'Nitrile gloves, goggles, mask, protective apron',
      ppeHi: 'दस्ताने, चश्मा, मास्क और एप्रन पहनें',
      maxApplications: 'Maximum 3 sprays per monsoon cycle; rotate with Copper Oxychloride',
      maxApplicationsHi: 'मानसून चक्र में अधिकतम 3 छिड़काव'
    },
    organicAlternative: {
      name: 'Shade Regulation + Copper Oxychloride 50% WP',
      dosage: '1.5 g/L Copper Oxychloride (per TRA limit)',
      preparation: 'Prune heavy shade trees to lower canopy humidity.'
    }
  },

  'coffee|leaf_rust': {
    cropKey: 'coffee',
    cropLabel: 'Coffee (कॉफी)',
    diseaseKey: 'leaf_rust',
    diseaseName: 'Coffee Leaf Rust (Hemileia vastatrix)',
    diseaseNameHi: 'कॉफी पत्ती रतुआ रोग (Coffee Rust)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Coffee (Leaf Rust)',
    pesticideName: 'Triadimefon 25% WP',
    activeIngredient: 'Triadimefon (25% w/w)',
    formulation: 'WP (Wettable Powder)',
    verifiedBrands: [
      { brandName: 'Bayleton 25% WP', manufacturer: 'Bayer CropScience', packInfo: '250 g' }
    ],
    dosageSpec: {
      ratePerLitre: 1.0,
      unit: 'g',
      unitLabel: 'g/L',
      displayText: '1.0 g per litre of water',
      displayTextHi: '1 ग्राम प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Foliar spray directed at leaf undersides pre-monsoon and post-monsoon.',
    applicationMethodHi:
      'मानसून से पहले और बाद में पत्तों की निचली सतह पर छिड़काव करें।',
    safety: {
      phi: '21 Days (Pre-Harvest Interval)',
      phiHi: 'तुड़ाई से 21 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद बागान में प्रवेश करें',
      ppe: 'Protective gloves, mask, goggles, full-sleeve shirt & trousers',
      ppeHi: 'दस्ताने, मास्क, चश्मा और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2 sprays per season',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2 छिड़काव'
    },
    organicAlternative: {
      name: 'Bordeaux Mixture (0.5%)',
      dosage: '5 g Copper Sulphate + 5 g Slaked Lime per litre water',
      preparation: 'Apply freshly prepared neutral Bordeaux mixture on leaf undersides.'
    }
  },

  'soybean|rust': {
    cropKey: 'soybean',
    cropLabel: 'Soybean (सोयाबीन)',
    diseaseKey: 'rust',
    diseaseName: 'Soybean Rust (Phakopsora pachyrhizi)',
    diseaseNameHi: 'सोयाबीन रतुआ रोग (Soybean Rust)',
    cibrcVerified: true,
    dosageVerified: true,
    cibrcNote: 'CIBRC Label Approved — Soybean (Rust)',
    pesticideName: 'Hexaconazole 5% EC',
    activeIngredient: 'Hexaconazole (5% w/w)',
    formulation: 'EC (Emulsifiable Concentrate)',
    verifiedBrands: [
      { brandName: 'Contaf 5% EC', manufacturer: 'Tata Rallis Ltd.', packInfo: '250 ml' },
      { brandName: 'Folicur 25.9% EC (Tebuconazole @ 1.0 ml/L)', manufacturer: 'Bayer CropScience', packInfo: '250 ml' }
    ],
    dosageSpec: {
      ratePerLitre: 1.0,
      unit: 'ml',
      unitLabel: 'ml/L',
      displayText: '1.0 ml per litre of water',
      displayTextHi: '1 मिली प्रति लीटर पानी',
      defaultWaterPerAcre: 200,
      defaultWaterPerHectare: 500
    },
    applicationMethod:
      'Foliar spray at pod-initiation or first appearance of rust pustules on lower leaves.',
    applicationMethodHi:
      'फली बनते समय या निचली पत्तियों पर रतुआ दिखते ही छिड़काव करें।',
    safety: {
      phi: '21 Days (Pre-Harvest Interval)',
      phiHi: 'कटाई से 21 दिन पहले छिड़काव बंद करें',
      rei: '24 Hours (Restricted-Entry Interval)',
      reiHi: '24 घंटे बाद खेत में प्रवेश करें',
      ppe: 'Nitrile gloves, goggles, mask, full-sleeve clothing',
      ppeHi: 'दस्ताने, चश्मा, मास्क और पूरे कपड़े पहनें',
      maxApplications: 'Maximum 2 sprays per crop season (15-day interval)',
      maxApplicationsHi: 'प्रति सीजन अधिकतम 2 छिड़काव'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP + Neem Oil',
      dosage: '5 g/L Trichoderma + 3 ml/L Neem Oil',
      preparation: 'Maintain wide row spacing and remove weed hosts.'
    }
  },

  // Bio-control only / Unverified chemical CIBRC label examples:
  'tulsi|leaf_blight': {
    cropKey: 'tulsi',
    cropLabel: 'Tulsi (तुलसी)',
    diseaseKey: 'leaf_blight',
    diseaseName: 'Tulsi Leaf Spot / Blight',
    diseaseNameHi: 'तुलसी पत्ती धब्बा / झुलसा',
    cibrcVerified: false,
    dosageVerified: false,
    cibrcNote: 'Medicinal Herb — No CIBRC chemical fungicide label recommended',
    pesticideName: null,
    activeIngredient: null,
    formulation: null,
    verifiedBrands: [],
    dosageSpec: null,
    applicationMethod:
      'Do not apply synthetic chemical pesticides on culinary/medicinal Tulsi leaves. Use verified organic bio-control or consult a horticulturist.',
    applicationMethodHi:
      'औषधीय तुलसी पर रासायनिक कीटनाशक का उपयोग न करें। जैविक उपचार अपनाएं या कृषि विशेषज्ञ से सलाह लें।',
    safety: {
      phi: '0 Days (Chemical Spray Not Recommended on Medicinal Herb)',
      phiHi: 'रासायनिक छिड़काव वर्जित (औषधीय पौधा)',
      rei: 'Not Applicable',
      reiHi: 'लागू नहीं',
      ppe: 'Wear basic gardening gloves when pruning infected leaves',
      ppeHi: 'रोगग्रस्त पत्ते हटाते समय सामान्य दस्ताने पहनें',
      maxApplications: 'Synthetic chemical pesticides not approved for this use',
      maxApplicationsHi: 'रासायनिक दवा की अनुशंसा नहीं है'
    },
    organicAlternative: {
      name: 'Trichoderma viride 1% WP (Bio-Fungicide)',
      dosage: '5 g per litre of water',
      preparation: 'Spray in cool evening hours; prune heavily spotted leaves and avoid over-watering.'
    }
  }
};


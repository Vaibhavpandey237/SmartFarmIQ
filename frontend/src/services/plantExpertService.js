import { CROP_PRICES_DATABASE } from '../data/cropPrices';
import { INDIAN_SOIL_GROUPS } from '../data/soilCropKnowledgeBase';

/**
 * Build rich, grounded initial plant context from the AI diagnosis result,
 * CIBRC prescription, dosage calculation, soil knowledge base, and MSP data.
 */
export function buildPlantExpertContext({ result, prescription, dosageCalc }) {
  if (!result) return null;

  const cropName = prescription?.cropLabel || result.cropName || result.recommendations?.crop_name || 'Detected Plant';
  const cropKey = (result.cropKey || prescription?.cropKey || '').toLowerCase();
  const scientificName = result.scientificName || result.recommendations?.scientific_name || '';
  const family = result.family || '';
  const diseaseName = prescription?.diseaseName || result.recommendations?.display_name || result.topPrediction || '';

  let prescriptionSummary = null;
  let prescriptionSummaryHi = null;
  let prescriptionSummaryHinglish = null;
  if (prescription?.isHealthy) {
    prescriptionSummary = 'Crop foliage is healthy; no chemical pesticide spray required.';
    prescriptionSummaryHi = 'फसल की पत्तियाँ स्वस्थ हैं; किसी रासायनिक कीटनाशक के छिड़काव की आवश्यकता नहीं है।';
    prescriptionSummaryHinglish = 'Fasal ki pattiyan swasth hain; kisi chemical pesticide spray ki zaroorat nahi hai.';
  } else if (prescription?.dosageVerified && prescription?.pesticideName) {
    const brands = (prescription.verifiedBrands || []).map((b) => `${b.brandName} (${b.manufacturer})`).join(', ');
    prescriptionSummary =
      `CIBRC Verified Pesticide: ${prescription.pesticideName} (${prescription.activeIngredient}, ${prescription.formulation}). ` +
      `Verified Dosage: ${prescription.dosageSpec?.displayText}. ` +
      `${brands ? `Verified Brands: ${brands}. ` : ''}` +
      `PHI: ${prescription.safety?.phi}; REI: ${prescription.safety?.rei}; Max: ${prescription.safety?.maxApplications}.`;
    prescriptionSummaryHi =
      `सी.आई.बी.आर.सी. प्रमाणित दवा: ${prescription.pesticideName} (${prescription.activeIngredient})। ` +
      `प्रमाणित खुराक: ${prescription.dosageSpec?.displayTextHi || prescription.dosageSpec?.displayText}। ` +
      `${brands ? `प्रमाणित ब्रांड: ${brands}। ` : ''}` +
      `सुरक्षा: ${prescription.safety?.phiHi || prescription.safety?.phi}; ${prescription.safety?.reiHi || prescription.safety?.rei}; ${prescription.safety?.maxApplicationsHi || prescription.safety?.maxApplications}।`;
    prescriptionSummaryHinglish =
      `CIBRC Verified Dawai: ${prescription.pesticideName} (${prescription.activeIngredient}). ` +
      `Sahi Matra: ${prescription.dosageSpec?.displayText}. ` +
      `${brands ? `Verified Brands: ${brands}. ` : ''}` +
      `Savdhani: ${prescription.safety?.phi}; ${prescription.safety?.rei}; ${prescription.safety?.maxApplications}.`;
  } else if (prescription && !prescription.dosageVerified) {
    prescriptionSummary = 'Dosage verification required. Consult an agricultural expert.';
    prescriptionSummaryHi = 'खुराक सत्यापन आवश्यक है। कृपया कृषि विशेषज्ञ से परामर्श लें।';
    prescriptionSummaryHinglish = 'Dosage verification zaroori hai. Kripya krishi visheshagya (agricultural expert) se salah lein.';
  }

  let dosageSummary = null;
  let dosageSummaryHi = null;
  let dosageSummaryHinglish = null;
  if (dosageCalc) {
    dosageSummary =
      `For ${dosageCalc.landArea} ${dosageCalc.areaUnitLabel}, total solution: ${dosageCalc.totalWaterLitres} Litres, ` +
      `total pesticide: ${dosageCalc.formattedPesticide} (~${dosageCalc.knapsackTanks} x ${dosageCalc.tankSizeLitres}L tanks).`;
    dosageSummaryHi =
      `${dosageCalc.landArea} ${dosageCalc.areaUnitLabelHi || dosageCalc.areaUnitLabel} खेत के लिए कुल पानी: ${dosageCalc.totalWaterLitres} लीटर, ` +
      `कुल दवा: ${dosageCalc.formattedPesticide} (लगभग ${dosageCalc.knapsackTanks} टंकी, 16 लीटर प्रति टंकी)।`;
    dosageSummaryHinglish =
      `${dosageCalc.landArea} ${dosageCalc.areaUnitLabel} ke liye kul pani: ${dosageCalc.totalWaterLitres} Litres, ` +
      `kul dawai: ${dosageCalc.formattedPesticide} (lagbhag ${dosageCalc.knapsackTanks} tanki, 16L per tank).`;
  }

  const organicAlternative = prescription?.organicAlternative
    ? `${prescription.organicAlternative.name} (${prescription.organicAlternative.dosage})`
    : null;
  const organicAlternativeHi = prescription?.organicAlternative
    ? `जैविक विकल्प: ${prescription.organicAlternative.name} (${prescription.organicAlternative.dosage})`
    : null;

  // Match verified MSP / Mandi records if available for this crop
  const cleanTokens = [cropKey, cropName.toLowerCase().replace(/\([^)]*\)/g, '').trim()]
    .flatMap((s) => s.split(/[\s/]+/))
    .filter((t) => t.length > 2);

  const matchedPrice = CROP_PRICES_DATABASE.find((item) => {
    const itemName = item.name.toLowerCase();
    return cleanTokens.some((tok) => itemName.includes(tok) || item.id.includes(tok));
  });

  let marketSummary = null;
  if (matchedPrice) {
    const sampleMandis = (matchedPrice.states || [])
      .slice(0, 2)
      .map((st) => {
        const m = st.mandis?.[0];
        return m ? `${st.stateName} (${m.mandiName}: ₹${m.modalPrice}/q)` : null;
      })
      .filter(Boolean)
      .join(', ');
    marketSummary = `${matchedPrice.name} — Govt MSP (${matchedPrice.mspYear}): ₹${matchedPrice.mspINR}/quintal.${sampleMandis ? ` Reference Mandis: ${sampleMandis}.` : ''}`;
  }

  // Match suitable Indian soil groups from SoilSense knowledge base
  const matchedSoils = Object.values(INDIAN_SOIL_GROUPS || {})
    .filter((soil) =>
      (soil.crops || []).some((c) => {
        const cLow = c.toLowerCase();
        return cleanTokens.some((tok) => cLow.includes(tok));
      })
    )
    .map((soil) => `${soil.name} (pH ${soil.phRange?.optimal || `${soil.phRange?.min}-${soil.phRange?.max}`})`)
    .slice(0, 4);

  const soilSummary =
    matchedSoils.length > 0
      ? `Suitable Indian soils recorded in SoilSense ICAR benchmarks: ${matchedSoils.join('; ')}.`
      : null;

  return {
    cropKey,
    cropName,
    scientificName,
    family,
    diseaseName,
    topPrediction: result.topPrediction,
    pathogenType: result.pathogenType,
    severity: result.severity,
    healthScore: result.healthScore,
    confidencePct: result.confidencePct,
    prescriptionSummary,
    prescriptionSummaryHi,
    prescriptionSummaryHinglish,
    organicAlternative,
    organicAlternativeHi,
    dosageSummary,
    dosageSummaryHi,
    dosageSummaryHinglish,
    internalAgronomyNotes: {
      marketSummary,
      soilSummary
    }
  };
}

/**
 * Direct client-side Wikipedia lookup fallback if /api/plant-expert endpoint is unreachable
 * (e.g., offline or static preview without serverless backend).
 */
async function clientWikipediaFallback({ question, plantContext, language }) {
  const englishName = String(plantContext?.cropName || '')
    .replace(/\([^)]*\)/g, '')
    .split('/')[0]
    .trim();
  const query = plantContext?.scientificName || englishName;
  if (!query) return null;

  try {
    const slug = encodeURIComponent(query.replace(/\s+/g, '_'));
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.extract) return null;

    return {
      success: true,
      answer:
        language === 'hi'
          ? `${plantContext.cropName} के बारे में सत्यापित जानकारी (Wikipedia):\n\n${data.extract}\n\n(पूर्ण संवादात्मक AI उत्तर के लिए सर्वर पर GEMINI_API_KEY सेट करें या ऊपर AI Settings में कुंजी जोड़ें।)`
          : `Verified botanical reference for ${plantContext.cropName} (Wikipedia):\n\n${data.extract}\n\nNote: Server AI backend could not be reached for full conversational synthesis on "${question}".`,
      language: language === 'auto' ? 'en' : language,
      engine: 'client-wikipedia-fallback',
      sources: data.content_urls?.desktop?.page
        ? [{ title: `Wikipedia: ${data.title}`, url: data.content_urls.desktop.page }]
        : [],
      verified: true,
      needsKeyForFullLLM: true
    };
  } catch {
    return null;
  }
}

/**
 * Ask the Open-Ended AI Plant Expert Chatbot.
 * Calls /api/plant-expert (Vercel serverless / Vite dev middleware / backend)
 * and keeps server-side API keys completely isolated from the browser.
 */
export async function askPlantExpert({
  question,
  plantContext,
  history = [],
  language = 'auto',
  userApiKey = ''
}) {
  const trimmed = String(question || '').trim();
  if (!trimmed) {
    throw new Error('Please enter or speak a question.');
  }

  try {
    const response = await fetch('/api/plant-expert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: trimmed,
        plantContext,
        history: history.map((m) => ({ role: m.role, text: m.text })),
        language,
        userApiKey: userApiKey || undefined
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.answer) {
        return data;
      }
    }
  } catch (err) {
    console.warn('Plant Expert /api/plant-expert fallback:', err);
  }

  // Fallback if backend endpoint is unreachable (e.g., offline static preview)
  const wikiFallback = await clientWikipediaFallback({
    question: trimmed,
    plantContext,
    language
  });
  if (wikiFallback) return wikiFallback;

  return {
    success: true,
    answer:
      language === 'hi'
        ? `${plantContext?.cropName || 'इस पौधे'} के इस प्रश्न के लिए अभी विश्वसनीय जानकारी सत्यापित नहीं हो सकी। कृपया इंटरनेट कनेक्शन जांचें या स्थानीय कृषि विशेषज्ञ से सलाह लें।`
        : `I could not verify reliable information for this question about ${plantContext?.cropName || 'this plant'} right now because the AI service is unreachable. Please check your connection or consult an agricultural expert.`,
    language: language === 'auto' ? 'en' : language,
    engine: 'offline-honest-fallback',
    sources: [],
    verified: false,
    needsKeyForFullLLM: true
  };
}

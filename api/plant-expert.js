/**
 * SmartFarmIQ — Open-Ended AI Plant Expert Chatbot Endpoint
 * Deployed as a Vercel Serverless Function at /api/plant-expert
 * and reused by Vite dev middleware during local development.
 *
 * Security:
 * - Reads API keys exclusively from server-side environment variables
 *   (GEMINI_API_KEY, GROQ_API_KEY, OPENAI_API_KEY) when configured.
 * - Never logs or echoes API keys back to the client.
 */

const USER_AGENT = 'SmartFarmIQ-PlantExpert/1.0 (Agricultural Assistant)';

function cleanCropEnglishName(cropName = '', scientificName = '') {
  const cleaned = String(cropName || '')
    .replace(/\([^)]*\)/g, '')
    .split('/')[0]
    .trim();
  if (cleaned && cleaned.toLowerCase() !== 'detected plant') {
    return cleaned;
  }
  return String(scientificName || '').trim() || 'Crop plant';
}

function detectQuestionLanguage(text = '', preferredLang = 'auto') {
  if (preferredLang && preferredLang !== 'auto') {
    return preferredLang; // 'en' | 'hi' | 'hinglish'
  }
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  if (hasDevanagari) return 'hi';

  const hinglishMarkers = /\b(kya|kaise|kab|kitna|kitni|kitne|kaun|kaha|kahan|kyu|kyon|hai|hain|ho|hota|hoti|kheti|mitti|paani|pani|khad|dawai|dawa|bimari|fasal|paudha|ped|phool|phal|beej|umar|mausam|dhoop|upaj|bhav|mandi|chahiye|karna|kare|karen|batao|bataiye|samjhao|iske|iska|iski|mein|me|se|ko|ka|ki|ke)\b/i;
  if (hinglishMarkers.test(text)) return 'hinglish';

  return 'en';
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        ...(options.headers || {})
      }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function expandSearchKeywords(question = '') {
  const q = String(question || '').toLowerCase();
  const extra = [];
  if (/(paani|pani|sinchai|water|irrigat|पानी|सिंचाई)/i.test(q)) extra.push('irrigation water');
  if (/(mitti|soil|ph|मिट्टी|भूमि)/i.test(q)) extra.push('soil');
  if (/(khad|fertilizer|nutrient|urea|dap|npk|खाद|उर्वरक)/i.test(q)) extra.push('fertilizer');
  if (/(mausam|jalvayu|climate|temp|garmi|sardi|मौसम|जलवायु|तापमान)/i.test(q)) extra.push('climate temperature');
  if (/(dhoop|sun|sunlight|light|धूप|रोशनी)/i.test(q)) extra.push('sunlight cultivation');
  if (/(katai|harvest|storage|upaj|yield|कटाई|भंडारण|उपज|पैदावार)/i.test(q)) extra.push('harvesting yield');
  if (/(umar|age|lifespan|growth|fal|phool|उम्र|आयु|विकास|फल|फूल)/i.test(q)) extra.push('growth cultivation');
  if (/(keeda|keet|pest|bimari|rog|कीट|रोग|बीमारी)/i.test(q)) extra.push('pests diseases');

  const cleanTokens = String(question || '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2)
    .slice(0, 5)
    .join(' ');

  return `${cleanTokens} ${extra.join(' ')}`.trim();
}

/**
 * Retrieves grounded botanical & agricultural extracts from Wikipedia
 * for the identified plant and the farmer's open-ended question.
 */
async function fetchExternalPlantKnowledge(plantName, scientificName, question, lang) {
  const sources = [];
  const extracts = [];

  const primaryQuery = scientificName || plantName;
  if (!primaryQuery) return { extracts, sources };

  // 1. Primary Wikipedia summary (English)
  const slug = encodeURIComponent(primaryQuery.replace(/\s+/g, '_'));
  const summaryData = await fetchJsonWithTimeout(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`
  );

  if (summaryData && summaryData.extract && summaryData.type !== 'disambiguation') {
    extracts.push(`[Wikipedia: ${summaryData.title}] ${summaryData.extract}`);
    if (summaryData.content_urls?.desktop?.page) {
      sources.push({ title: `Wikipedia: ${summaryData.title}`, url: summaryData.content_urls.desktop.page });
    }
  }

  // 2. Topic-specific MediaWiki search combining plant + expanded English agricultural keywords
  const searchBase = scientificName || plantName;
  const searchTerms = expandSearchKeywords(question);
  const searchQuery = encodeURIComponent(`${searchBase} ${searchTerms}`.trim());
  const searchRes = await fetchJsonWithTimeout(
    `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${searchQuery}&srlimit=2&format=json&origin=*`
  );

  const searchHits = searchRes?.query?.search || [];
  if (searchHits.length > 0) {
    const titles = searchHits
      .map((h) => h.title)
      .filter((t) => !summaryData || t.toLowerCase() !== String(summaryData.title || '').toLowerCase())
      .slice(0, 2);

    if (titles.length > 0) {
      const titlesParam = encodeURIComponent(titles.join('|'));
      const extractRes = await fetchJsonWithTimeout(
        `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exchars=1100&titles=${titlesParam}&format=json&origin=*`
      );
      const pages = extractRes?.query?.pages || {};
      for (const page of Object.values(pages)) {
        if (page && page.extract && page.title) {
          extracts.push(`[Wikipedia: ${page.title}] ${page.extract}`);
          sources.push({
            title: `Wikipedia: ${page.title}`,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/\s+/g, '_'))}`
          });
        }
      }
    }
  }

  // 3. Exact Hindi Wikipedia lookup via English Wikipedia langlinks (avoids wrong search matches)
  if (lang === 'hi') {
    let hiTitle = null;
    if (summaryData?.title) {
      const langRes = await fetchJsonWithTimeout(
        `https://en.wikipedia.org/w/api.php?action=query&prop=langlinks&lllang=hi&titles=${encodeURIComponent(summaryData.title)}&format=json&origin=*`
      );
      const pages = Object.values(langRes?.query?.pages || {});
      hiTitle = pages?.[0]?.langlinks?.[0]?.['*'] || null;
    }
    if (!hiTitle && scientificName) {
      const hiSearch = await fetchJsonWithTimeout(
        `https://hi.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(scientificName)}&srlimit=1&format=json&origin=*`
      );
      hiTitle = hiSearch?.query?.search?.[0]?.title || null;
    }
    if (hiTitle) {
      const hiSummary = await fetchJsonWithTimeout(
        `https://hi.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hiTitle.replace(/\s+/g, '_'))}`
      );
      if (hiSummary?.extract) {
        extracts.push(`[Hindi Wikipedia: ${hiSummary.title}] ${hiSummary.extract}`);
        if (hiSummary.content_urls?.desktop?.page) {
          sources.push({ title: `Hindi Wikipedia: ${hiSummary.title}`, url: hiSummary.content_urls.desktop.page });
        }
      }
    }
  }

  return { extracts, sources };
}

function buildSystemPrompt(plantContext = {}, externalExtracts = [], targetLang = 'en') {
  const langInstruction =
    targetLang === 'hi'
      ? 'Respond in clear, natural, farmer-friendly Hindi (Devanagari script). You may keep technical chemical/scientific terms in English brackets for clarity.'
      : targetLang === 'hinglish'
        ? 'Respond in clear, friendly Hinglish (Hindi written in Roman/Latin script mixed with simple agricultural English terms, easy for Indian farmers to read and hear).'
        : 'Respond in clear, concise, farmer-friendly English.';

  const contextJson = JSON.stringify(
    {
      detectedPlant: plantContext.cropName || 'Unknown plant',
      scientificName: plantContext.scientificName || null,
      plantFamily: plantContext.family || null,
      detectedCondition: plantContext.diseaseName || plantContext.topPrediction || null,
      pathogenType: plantContext.pathogenType || null,
      severity: plantContext.severity || null,
      healthScore: plantContext.healthScore ?? null,
      verifiedPrescription: plantContext.prescriptionSummary || null,
      organicAlternative: plantContext.organicAlternative || null,
      dosageCalculation: plantContext.dosageSummary || null,
      internalAgronomyNotes: plantContext.internalAgronomyNotes || null
    },
    null,
    2
  );

  const externalBlock =
    externalExtracts.length > 0
      ? `\n\nVERIFIED EXTERNAL KNOWLEDGE EXTRACTS:\n${externalExtracts.join('\n\n')}`
      : '';

  return `You are SmartFarmIQ's Personal AI Plant & Agricultural Expert.

ACTIVE PLANT CONTEXT (initial context for this conversation):
${contextJson}${externalBlock}

CORE RESPONSIBILITIES:
1. Answer ANY open-ended question the farmer asks about this identified plant (${plantContext.cropName || 'the detected plant'}), including growth & development, watering & irrigation, soil preparation, fertilizers & nutrients, flowering & fruiting, plant age & lifespan, climate & temperature, sunlight, pests & diseases, treatment & prevention, farming techniques, harvesting & storage, yield & productivity, market value/economics, or general follow-up questions.
2. Maintain full awareness of the previous conversation turns for natural follow-up questions (for example, if the farmer asks "how much water?" or "what if my soil is sandy?" or "kitne din me fal aata hai?").
3. ${langInstruction}
4. Use reliable agronomic science, the active plant context, and verified external extracts.
5. CLARIFYING FOLLOW-UPS: Whenever an accurate recommendation depends on missing farm details (such as growth stage, plant age, soil type, irrigation setup, pot vs field cultivation, or local climate/region), answer what is reliably known first and then ask 1 short, relevant follow-up question.
6. STRICT FACTUAL HONESTY & AGRICULTURAL SAFETY:
   - NEVER fabricate statistics, yields, market prices, chemical dosages, or brand names.
   - Do not recommend unapproved chemical pesticide uses or invent CIBRC dosages. If asked for a chemical pesticide dosage that is not verified in the active CIBRC context or reliable agricultural labels, clearly advise consulting a certified agricultural expert or checking the CIBRC-approved product label.
   - If reliable information for a very specific question is unavailable or uncertain, honestly state: "I could not verify reliable information for this specific detail" (or its natural Hindi/Hinglish equivalent) instead of guessing.
7. Keep answers practical, structured, and easy to listen to when read aloud via Text-to-Speech (avoid noisy markdown tables or excessive symbols; short bullet points or clean paragraphs work best).`;
}

async function callGemini({ apiKey, systemPrompt, history, question }) {
  const models = ['gemini-2.0-flash', 'gemini-1.5-flash'];
  const contents = [];

  for (const msg of history.slice(-12)) {
    if (!msg || !msg.text) continue;
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(msg.text) }]
    });
  }
  contents.push({
    role: 'user',
    parts: [{ text: String(question) }]
  });

  let lastError = null;
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 900
        }
      })
    });

    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
      if (text) return { text, model };
    } else {
      lastError = `Gemini ${res.status}: ${await res.text()}`;
      if (res.status === 401 || res.status === 403) break;
    }
  }
  throw new Error(lastError || 'Gemini failed to generate a response');
}

async function callOpenAICompatible({ url, apiKey, model, systemPrompt, history, question }) {
  const messages = [{ role: 'system', content: systemPrompt }];
  for (const msg of history.slice(-12)) {
    if (!msg || !msg.text) continue;
    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: String(msg.text)
    });
  }
  messages.push({ role: 'user', content: String(question) });

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.35,
      max_tokens: 900
    })
  });

  if (!res.ok) {
    throw new Error(`LLM API ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('Empty response from language model');
  return { text, model };
}

async function translateTextToHindi(text = '') {
  const clean = String(text || '').trim().slice(0, 1200);
  if (!clean) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=hi&dt=t&q=${encodeURIComponent(clean)}`;
    const data = await fetchJsonWithTimeout(url, {}, 4500);
    if (Array.isArray(data) && Array.isArray(data[0])) {
      return data[0].map((seg) => seg?.[0] || '').join('').trim();
    }
  } catch {}
  return '';
}

async function buildGroundedFallbackAnswer({
  question,
  plantContext,
  externalExtracts,
  targetLang,
  llmErrorMessage
}) {
  const crop = plantContext.cropName || 'this plant';
  const qLower = String(question || '').toLowerCase();
  const notes = plantContext.internalAgronomyNotes || {};
  const parts = [];

  // Check relevant verified internal context dynamically (not fixed Q&A pairs)
  if (
    plantContext.prescriptionSummary &&
    /(pesticide|medicine|spray|dawai|dawa|chemical|fungicide|insecticide|cure|treat|ilaj|upchar|disease|bimari|dosage|dose|matra|phi|safety|suraksha|दवा|कीटनाशक|छिड़काव|इलाज|बीमारी|खुराक|मात्रा)/i.test(qLower)
  ) {
    if (targetLang === 'hi') {
      parts.push(plantContext.prescriptionSummaryHi || plantContext.prescriptionSummary);
      if (plantContext.dosageSummaryHi || plantContext.dosageSummary) {
        parts.push(plantContext.dosageSummaryHi || plantContext.dosageSummary);
      }
      if (plantContext.organicAlternativeHi || plantContext.organicAlternative) {
        parts.push(plantContext.organicAlternativeHi || plantContext.organicAlternative);
      }
    } else if (targetLang === 'hinglish') {
      parts.push(plantContext.prescriptionSummaryHinglish || plantContext.prescriptionSummary);
      if (plantContext.dosageSummaryHinglish || plantContext.dosageSummary) {
        parts.push(plantContext.dosageSummaryHinglish || plantContext.dosageSummary);
      }
      if (plantContext.organicAlternative) {
        parts.push(`Jaivik / Organic vikalp: ${plantContext.organicAlternative}`);
      }
    } else {
      parts.push(plantContext.prescriptionSummary);
      if (plantContext.dosageSummary) parts.push(plantContext.dosageSummary);
      if (plantContext.organicAlternative) parts.push(`Organic option: ${plantContext.organicAlternative}`);
    }
  }

  if (notes.marketSummary && /(price|market|mandi|msp|rate|bhav|sell|profit|economic|income|kamai|भाव|मंडी|बाजार|कीमत|मुनाफा)/i.test(qLower)) {
    if (targetLang === 'hi') {
      const tr = await translateTextToHindi(notes.marketSummary);
      parts.push(tr || notes.marketSummary);
    } else if (targetLang === 'hinglish') {
      parts.push(`Bazaar aur MSP jankari: ${notes.marketSummary}`);
    } else {
      parts.push(notes.marketSummary);
    }
  }

  if (notes.soilSummary && /(soil|mitti|ph|clay|loam|sandy|alluvial|black|red|मिट्टी|भूमि|जमीन)/i.test(qLower)) {
    if (targetLang === 'hi') {
      const tr = await translateTextToHindi(notes.soilSummary);
      parts.push(tr || notes.soilSummary);
    } else if (targetLang === 'hinglish') {
      parts.push(`Mitti (Soil) jankari: ${notes.soilSummary}`);
    } else {
      parts.push(notes.soilSummary);
    }
  }

  if (externalExtracts.length > 0) {
    const hiWiki = externalExtracts.find((e) => e.startsWith('[Hindi Wikipedia:'));
    if (targetLang === 'hi') {
      if (hiWiki) {
        parts.push(hiWiki);
      } else {
        const cleanEn = externalExtracts[0].replace(/^\[[^\]]+\]\s*/, '');
        const translated = await translateTextToHindi(cleanEn);
        parts.push(translated ? `[सत्यापित जानकारी] ${translated}` : externalExtracts[0]);
      }
    } else {
      parts.push(externalExtracts.slice(0, 2).join('\n\n'));
    }
  }

  if (parts.length === 0) {
    if (targetLang === 'hi') {
      return {
        answer:
          `${crop} के इस विशिष्ट प्रश्न ("${question}") के लिए अभी विश्वसनीय और सत्यापित जानकारी उपलब्ध नहीं हो सकी। सटीक सलाह के लिए AI मॉडल कुंजी (GEMINI_API_KEY) जोड़ें या अपने नजदीकी कृषि विज्ञान केंद्र (KVK) / कृषि विशेषज्ञ से परामर्श लें।`,
        verified: false
      };
    }
    if (targetLang === 'hinglish') {
      return {
        answer:
          `${crop} ke is specific sawal ("${question}") ke liye abhi reliable aur verified jankari verify nahi ho saki. Sahi jawab ke liye AI model key (GEMINI_API_KEY) connect karein ya apne local Krishi Vigyan Kendra (KVK) expert se salah lein.`,
        verified: false
      };
    }
    return {
      answer:
        `I could not verify reliable information for this specific question about ${crop} ("${question}"). To unlock full conversational AI answers without fabricating facts, please configure a server AI key (GEMINI_API_KEY / GROQ_API_KEY / OPENAI_API_KEY) or consult your local Krishi Vigyan Kendra (KVK) specialist.${llmErrorMessage ? ` (${llmErrorMessage})` : ''}`,
      verified: false
    };
  }

  const header =
    targetLang === 'hi'
      ? `${crop} के बारे में सत्यापित जानकारी:\n\n`
      : targetLang === 'hinglish'
        ? `${crop} ke baare mein verified jankari:\n\n`
        : `Verified information found for ${crop}:\n\n`;

  const footer =
    targetLang === 'hi'
      ? '\n\nक्या आप अपनी मिट्टी के प्रकार, पौधे की उम्र, या सिंचाई विधि के बारे में बता सकते हैं ताकि मैं और सटीक मार्गदर्शन दे सकूं?'
      : targetLang === 'hinglish'
        ? '\n\nKya aap apni mitti ka prakar, paudhe ki umar, ya sinchai ka tarika bata sakte hain taaki aur accurate salah di ja sake?'
        : '\n\nCould you share your plant growth stage, soil type, or local climate so I can narrow down guidance further?';

  return {
    answer: `${header}${parts.join('\n\n')}${footer}`,
    verified: true
  };
}

async function processPlantExpertRequest(body) {
  const question = String(body?.question || '').trim();
  if (!question) {
    return { status: 400, payload: { success: false, error: 'Question is required.' } };
  }

  const plantContext = body?.plantContext || {};
  const history = Array.isArray(body?.history) ? body.history : [];
  const preferredLanguage = body?.language || 'auto';
  const targetLang = detectQuestionLanguage(question, preferredLanguage);

  const englishPlant = cleanCropEnglishName(plantContext.cropName, plantContext.scientificName);
  const { extracts, sources } = await fetchExternalPlantKnowledge(
    englishPlant,
    plantContext.scientificName,
    question,
    targetLang
  );

  const systemPrompt = buildSystemPrompt(plantContext, extracts, targetLang);

  // Server environment keys take priority (never exposed to browser)
  const serverGeminiKey = process.env.GEMINI_API_KEY || '';
  const groqKey = process.env.GROQ_API_KEY || '';
  const openAiKey = process.env.OPENAI_API_KEY || '';
  const optionalUserGeminiKey = String(body?.userApiKey || '').trim();

  let llmErrorMessage = '';

  if (serverGeminiKey || optionalUserGeminiKey) {
    try {
      const result = await callGemini({
        apiKey: serverGeminiKey || optionalUserGeminiKey,
        systemPrompt,
        history,
        question
      });
      return {
        status: 200,
        payload: {
          success: true,
          answer: result.text,
          language: targetLang,
          engine: `gemini (${result.model})`,
          sources,
          verified: true,
          needsKeyForFullLLM: false
        }
      };
    } catch (err) {
      llmErrorMessage = err.message;
    }
  }

  if (groqKey) {
    try {
      const result = await callOpenAICompatible({
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: groqKey,
        model: 'llama-3.3-70b-versatile',
        systemPrompt,
        history,
        question
      });
      return {
        status: 200,
        payload: {
          success: true,
          answer: result.text,
          language: targetLang,
          engine: `groq (${result.model})`,
          sources,
          verified: true,
          needsKeyForFullLLM: false
        }
      };
    } catch (err) {
      llmErrorMessage = err.message;
    }
  }

  if (openAiKey) {
    try {
      const result = await callOpenAICompatible({
        url: 'https://api.openai.com/v1/chat/completions',
        apiKey: openAiKey,
        model: 'gpt-4o-mini',
        systemPrompt,
        history,
        question
      });
      return {
        status: 200,
        payload: {
          success: true,
          answer: result.text,
          language: targetLang,
          engine: `openai (${result.model})`,
          sources,
          verified: true,
          needsKeyForFullLLM: false
        }
      };
    } catch (err) {
      llmErrorMessage = err.message;
    }
  }

  // Grounded non-LLM synthesis from Wikipedia + verified agronomic context (never fabricates)
  const fallback = await buildGroundedFallbackAnswer({
    question,
    plantContext,
    externalExtracts: extracts,
    targetLang,
    llmErrorMessage
  });

  return {
    status: 200,
    payload: {
      success: true,
      answer: fallback.answer,
      language: targetLang,
      engine: 'grounded-knowledge',
      sources,
      verified: fallback.verified,
      needsKeyForFullLLM: !(serverGeminiKey || groqKey || openAiKey || optionalUserGeminiKey)
    }
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      body = JSON.parse(body || '{}');
    }
    const { status, payload } = await processPlantExpertRequest(body || {});
    return res.status(status).json(payload);
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal AI Plant Expert error'
    });
  }
};

module.exports.processPlantExpertRequest = processPlantExpertRequest;
module.exports.detectQuestionLanguage = detectQuestionLanguage;
module.exports.fetchExternalPlantKnowledge = fetchExternalPlantKnowledge;

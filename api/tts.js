/**
 * SmartFarmIQ — Reliable Multi-Language Text-to-Speech Audio Endpoint (/api/tts)
 * Streams natural MP3 speech for Hindi ('hi'), Hinglish ('hi'), and Indian English ('en-IN')
 * so voice playback works even on Windows/desktop browsers lacking local Hindi voice packs.
 */

const ALLOWED_LANGS = {
  hi: 'hi',
  'hi-in': 'hi',
  hinglish: 'hi',
  en: 'en-IN',
  'en-in': 'en-IN',
  'en-us': 'en'
};

function sanitizeSpeechText(text = '') {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

async function fetchTtsAudioBuffer(text, lang = 'hi') {
  const cleanText = sanitizeSpeechText(text);
  if (!cleanText) {
    return { status: 400, error: 'Text is required for speech synthesis.' };
  }

  const tl = ALLOWED_LANGS[String(lang || 'hi').toLowerCase()] || 'hi';
  const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(tl)}&client=tw-ob&q=${encodeURIComponent(cleanText)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(ttsUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Accept: 'audio/mpeg, audio/*;q=0.9'
      }
    });

    if (!response.ok) {
      return { status: 502, error: `Upstream TTS error (${response.status})` };
    }

    const arrayBuf = await response.arrayBuffer();
    return {
      status: 200,
      buffer: Buffer.from(arrayBuf),
      contentType: response.headers.get('content-type') || 'audio/mpeg'
    };
  } catch (err) {
    return { status: 502, error: err?.message || 'TTS fetch failed' };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  let text = '';
  let lang = 'hi';

  if (req.method === 'GET') {
    text = req.query?.q || req.query?.text || '';
    lang = req.query?.lang || 'hi';
  } else if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body || '{}');
      } catch {
        body = {};
      }
    }
    text = body?.text || body?.q || '';
    lang = body?.lang || 'hi';
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const result = await fetchTtsAudioBuffer(text, lang);
  if (result.status !== 200) {
    return res.status(result.status).json({ error: result.error });
  }

  res.setHeader('Content-Type', result.contentType);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.status(200).send(result.buffer);
};

module.exports.fetchTtsAudioBuffer = fetchTtsAudioBuffer;

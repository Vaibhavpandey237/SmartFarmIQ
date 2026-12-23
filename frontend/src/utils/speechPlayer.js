/**
 * Shared SmartFarmIQ Speech Engine
 * Supports Hindi ('hi'), Hinglish ('hinglish'), and English ('en') reliably across
 * all browsers and Windows/mobile devices using:
 * 1) /api/tts neural audio stream (works even when OS lacks Hindi SAPI voices)
 * 2) Automatic fallback to browser Web Speech API (with Chromium stuck-pause fix)
 */

let activeController = null;

export function stopAllSmartFarmSpeech() {
  if (activeController) {
    activeController.stop();
    activeController = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

export function cleanTextForSpeech(raw = '') {
  return String(raw)
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[•▪►▸]/g, '. ')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function splitTextIntoSpeechChunks(text = '', maxLen = 175) {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return [];

  const sentences = cleaned.split(/(?<=[.!?।;:])\s+/);
  const chunks = [];
  let buffer = '';

  const pushLong = (str) => {
    const words = str.split(/\s+/);
    let part = '';
    for (const w of words) {
      if ((part + ' ' + w).trim().length <= maxLen) {
        part = (part ? part + ' ' : '') + w;
      } else {
        if (part) chunks.push(part);
        part = w.slice(0, maxLen);
      }
    }
    if (part) chunks.push(part);
  };

  for (const s of sentences) {
    if (!s) continue;
    if (s.length > maxLen) {
      if (buffer) {
        chunks.push(buffer);
        buffer = '';
      }
      pushLong(s);
    } else if ((buffer + ' ' + s).trim().length <= maxLen) {
      buffer = (buffer ? buffer + ' ' : '') + s;
    } else {
      if (buffer) chunks.push(buffer);
      buffer = s;
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks.length > 0 ? chunks : [cleaned.slice(0, maxLen)];
}

function pickNativeVoice(langCode, text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return { voice: null, langTag: 'en-IN' };
  const voices = window.speechSynthesis.getVoices() || [];
  const hasDevanagari = /[\u0900-\u097F]/.test(text || '');
  const wantHindi = hasDevanagari || langCode === 'hi';

  if (wantHindi) {
    const hiVoice =
      voices.find((v) => v.lang.toLowerCase() === 'hi-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      null;
    return { voice: hiVoice, langTag: 'hi-IN' };
  }

  const enVoice =
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null;
  return { voice: enVoice, langTag: 'en-IN' };
}

/**
 * Create a controllable speech session over an array of segments:
 * segments = [{ text: string, lang?: 'en' | 'hi' | 'hinglish' }, ...]
 */
export function createSpeechController({
  segments = [],
  defaultLang = 'en',
  onSegmentStart,
  onStatusChange,
  onWarning,
  onComplete
}) {
  stopAllSmartFarmSpeech();

  let cancelled = false;
  let paused = false;
  let mode = 'idle'; // 'audio' | 'webspeech'
  let currentAudio = null;
  let currentAudioUrl = null;
  let activeSegIdx = -1;

  // Flatten segments into chunk queue preserving segment index
  const queue = [];
  segments.forEach((seg, segIdx) => {
    const segLang = seg.lang || defaultLang || 'en';
    const chunks = splitTextIntoSpeechChunks(seg.text || '');
    chunks.forEach((chunkText) => {
      queue.push({ segIdx, text: chunkText, lang: segLang });
    });
  });

  const cleanupAudio = () => {
    if (currentAudio) {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      try {
        currentAudio.pause();
        currentAudio.src = '';
      } catch {}
      currentAudio = null;
    }
    if (currentAudioUrl) {
      try {
        URL.revokeObjectURL(currentAudioUrl);
      } catch {}
      currentAudioUrl = null;
    }
  };

  const stop = () => {
    cancelled = true;
    paused = false;
    cleanupAudio();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    mode = 'idle';
    activeSegIdx = -1;
    onStatusChange?.('idle');
  };

  const pause = () => {
    if (cancelled || paused) return;
    paused = true;
    if (mode === 'audio' && currentAudio) {
      currentAudio.pause();
    } else if (mode === 'webspeech' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
    onStatusChange?.('paused');
  };

  const resume = () => {
    if (cancelled || !paused) return;
    paused = false;
    if (mode === 'audio' && currentAudio) {
      currentAudio.play().catch(() => {});
    } else if (mode === 'webspeech' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
    onStatusChange?.('playing');
  };

  const speakWithWebSpeech = (item, qIndex) => {
    return new Promise((resolve) => {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof window.SpeechSynthesisUtterance === 'undefined'
      ) {
        resolve(false);
        return;
      }

      mode = 'webspeech';
      const { voice, langTag } = pickNativeVoice(item.lang, item.text);
      if ((item.lang === 'hi' || /[\u0900-\u097F]/.test(item.text)) && !voice) {
        onWarning?.(
          'Offline mode: Hindi system voice not found on this device. Connect to internet for neural Hindi audio.'
        );
      }

      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
      } catch {}

      const utter = new window.SpeechSynthesisUtterance(item.text);
      utter.lang = langTag;
      utter.rate = langTag === 'hi-IN' ? 0.94 : 0.98;
      if (voice) utter.voice = voice;

      utter.onend = () => resolve(true);
      utter.onerror = () => resolve(false);

      window.speechSynthesis.speak(utter);
    });
  };

  const speakWithCloudAudio = async (item) => {
    const hasDevanagari = /[\u0900-\u097F]/.test(item.text);
    const ttsLang = hasDevanagari || item.lang === 'hi'
      ? 'hi'
      : item.lang === 'hinglish'
        ? 'hinglish'
        : 'en-in';

    const url = `/api/tts?lang=${encodeURIComponent(ttsLang)}&q=${encodeURIComponent(item.text)}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }
    const blob = await res.blob();
    if (cancelled) return false;

    cleanupAudio();
    mode = 'audio';
    currentAudioUrl = URL.createObjectURL(blob);
    const audio = new Audio(currentAudioUrl);
    currentAudio = audio;

    return new Promise((resolve, reject) => {
      audio.onended = () => {
        cleanupAudio();
        resolve(true);
      };
      audio.onerror = () => {
        cleanupAudio();
        reject(new Error('Audio element playback failed'));
      };
      audio.play().catch((err) => {
        cleanupAudio();
        reject(err);
      });
    });
  };

  const start = async () => {
    if (!queue.length) {
      stop();
      return;
    }

    onStatusChange?.('playing');

    for (let i = 0; i < queue.length; i++) {
      if (cancelled) return;

      const item = queue[i];
      if (item.segIdx !== activeSegIdx) {
        activeSegIdx = item.segIdx;
        onSegmentStart?.(item.segIdx);
      }

      try {
        await speakWithCloudAudio(item);
      } catch (cloudErr) {
        if (cancelled) return;
        // Fallback to native browser Web Speech API
        const ok = await speakWithWebSpeech(item, i);
        if (!ok && !cancelled) {
          onWarning?.('Audio playback was blocked or unavailable in this browser. Tap Play to retry.');
          stop();
          return;
        }
      }
    }

    if (!cancelled) {
      cleanupAudio();
      mode = 'idle';
      activeSegIdx = -1;
      onStatusChange?.('idle');
      onComplete?.();
    }
  };

  const controller = { start, pause, resume, stop };
  activeController = controller;
  return controller;
}

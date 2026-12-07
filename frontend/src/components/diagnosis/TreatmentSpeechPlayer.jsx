import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Volume2, Play, Pause, Square, RotateCcw, Languages } from 'lucide-react';
import { buildSpeechSegments } from '../../services/pesticidePrescriptionService';

export default function TreatmentSpeechPlayer({ result, prescription, dosageCalc }) {
  const [lang, setLang] = useState('en'); // 'en' | 'hi'
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(-1);
  const [voices, setVoices] = useState([]);
  const [showTranscript, setShowTranscript] = useState(false);
  const [ttsWarning, setTtsWarning] = useState('');

  const cancelledRef = useRef(false);
  const currentIdxRef = useRef(-1);

  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const segments = useMemo(
    () => buildSpeechSegments({ result, prescription, dosageCalc, lang }),
    [result, prescription, dosageCalc, lang]
  );

  // Load browser speech voices
  useEffect(() => {
    if (!isSupported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const stopSpeech = () => {
    cancelledRef.current = true;
    currentIdxRef.current = -1;
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    setActiveSegmentIdx(-1);
  };

  // Stop active speech when diagnosis result or language changes, or on unmount
  useEffect(() => {
    stopSpeech();
    setTtsWarning('');
    return () => {
      cancelledRef.current = true;
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [result?.diagnosisId, lang]);

  const pickVoiceForLang = (targetLang) => {
    const availableVoices = voices.length ? voices : window.speechSynthesis.getVoices();
    if (!availableVoices.length) return null;
    if (targetLang === 'hi') {
      return (
        availableVoices.find((v) => v.lang.toLowerCase() === 'hi-in') ||
        availableVoices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
        null
      );
    }
    return (
      availableVoices.find((v) => v.lang.toLowerCase() === 'en-in') ||
      availableVoices.find((v) => v.lang.toLowerCase() === 'en-us') ||
      availableVoices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      null
    );
  };

  const speakFromIndex = (startIndex) => {
    if (!isSupported) {
      setTtsWarning('Text-to-Speech is not supported in this browser.');
      return;
    }
    if (!segments.length || startIndex >= segments.length) {
      stopSpeech();
      return;
    }

    setTtsWarning('');
    setShowTranscript(true);
    cancelledRef.current = false;
    window.speechSynthesis.cancel();

    const selectedVoice = pickVoiceForLang(lang);
    if (lang === 'hi' && voices.length > 0 && !selectedVoice) {
      setTtsWarning(
        'Hindi voice pack not found on this device; reading with system default voice while highlighting Hindi text.'
      );
    }

    const speakNext = (idx) => {
      if (cancelledRef.current || idx >= segments.length) {
        if (!cancelledRef.current) {
          setStatus('idle');
          setActiveSegmentIdx(-1);
          currentIdxRef.current = -1;
        }
        return;
      }

      const seg = segments[idx];
      const utterance = new window.SpeechSynthesisUtterance(seg.text);
      utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = lang === 'hi' ? 0.94 : 0.98;
      utterance.pitch = 1.0;
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onstart = () => {
        if (cancelledRef.current) return;
        currentIdxRef.current = idx;
        setActiveSegmentIdx(idx);
        setStatus('playing');
      };

      utterance.onend = () => {
        if (cancelledRef.current) return;
        speakNext(idx + 1);
      };

      utterance.onerror = () => {
        if (cancelledRef.current) return;
        setStatus('idle');
        setActiveSegmentIdx(-1);
      };

      currentIdxRef.current = idx;
      setActiveSegmentIdx(idx);
      setStatus('playing');
      window.speechSynthesis.speak(utterance);
    };

    speakNext(startIndex);
  };

  const handleListenClick = () => {
    if (status === 'paused') {
      handleResume();
      return;
    }
    speakFromIndex(0);
  };

  const handlePause = () => {
    if (!isSupported || status !== 'playing') return;
    window.speechSynthesis.pause();
    setStatus('paused');
  };

  const handleResume = () => {
    if (!isSupported || status !== 'paused') return;
    window.speechSynthesis.resume();
    setStatus('playing');
  };

  if (!prescription) return null;

  return (
    <div className="rx-card rx-card-tts">
      <div className="rx-tts-top-row">
        <div className="rx-title-group">
          <Volume2 size={19} color="#38BDF8" />
          <div>
            <h4 className="rx-title" style={{ color: '#38BDF8' }}>
              Voice Treatment Guide (आवाज़ में उपचार सुनें)
            </h4>
            <p className="rx-tts-subtitle">
              Reads disease, pesticide, dosage, water quantity, application steps & safety warnings.
            </p>
          </div>
        </div>

        {/* Language Toggle & Primary Listen to Treatment Button */}
        <div className="rx-tts-actions">
          <div className="rx-lang-toggle" role="group" aria-label="Speech language">
            <Languages size={14} color="var(--text-muted)" />
            <button
              type="button"
              className={`rx-lang-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => setLang('en')}
            >
              English
            </button>
            <button
              type="button"
              className={`rx-lang-btn ${lang === 'hi' ? 'active' : ''}`}
              onClick={() => setLang('hi')}
            >
              हिंदी (Hindi)
            </button>
          </div>

          <button
            type="button"
            className="rx-listen-btn"
            onClick={handleListenClick}
            disabled={!isSupported || status === 'playing'}
          >
            <Volume2 size={16} />
            <span>
              {status === 'playing'
                ? lang === 'hi'
                  ? 'बोल रहा है...'
                  : 'Speaking...'
                : lang === 'hi'
                  ? 'उपचार सुनें (Listen)'
                  : 'Listen to Treatment'}
            </span>
          </button>
        </div>
      </div>

      {/* Play / Pause / Resume / Stop Control Bar */}
      <div className="rx-tts-controls">
        <button
          type="button"
          className="rx-ctrl-btn"
          onClick={() => speakFromIndex(0)}
          disabled={!isSupported || status === 'playing'}
          title="Play from start"
        >
          <Play size={14} /> Play
        </button>

        <button
          type="button"
          className="rx-ctrl-btn"
          onClick={handlePause}
          disabled={!isSupported || status !== 'playing'}
          title="Pause speech"
        >
          <Pause size={14} /> Pause
        </button>

        <button
          type="button"
          className="rx-ctrl-btn"
          onClick={handleResume}
          disabled={!isSupported || status !== 'paused'}
          title="Resume speech"
        >
          <RotateCcw size={14} /> Resume
        </button>

        <button
          type="button"
          className="rx-ctrl-btn rx-ctrl-stop"
          onClick={stopSpeech}
          disabled={!isSupported || status === 'idle'}
          title="Stop speech"
        >
          <Square size={14} /> Stop
        </button>

        <button
          type="button"
          className="rx-transcript-toggle"
          onClick={() => setShowTranscript((prev) => !prev)}
        >
          {showTranscript ? 'Hide Spoken Text' : 'Show Spoken Text'}
        </button>
      </div>

      {ttsWarning && (
        <p className="rx-tts-warning">{ttsWarning}</p>
      )}

      {/* Highlighted Spoken Transcript */}
      {(showTranscript || status !== 'idle') && segments.length > 0 && (
        <div className="rx-tts-transcript" aria-live="polite">
          {segments.map((seg, idx) => {
            const isActive = idx === activeSegmentIdx;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => speakFromIndex(idx)}
                className={`rx-tts-segment ${isActive ? 'is-speaking' : ''}`}
                title="Click to speak from this section"
              >
                <span className="rx-tts-seg-label">
                  {isActive ? '🔊 ' : ''}
                  {seg.label}
                </span>
                <span className="rx-tts-seg-text">{seg.text}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

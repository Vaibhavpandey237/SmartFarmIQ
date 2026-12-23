import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Volume2, Play, Pause, Square, RotateCcw, Languages } from 'lucide-react';
import { buildSpeechSegments } from '../../services/pesticidePrescriptionService';
import { createSpeechController, stopAllSmartFarmSpeech } from '../../utils/speechPlayer';

export default function TreatmentSpeechPlayer({ result, prescription, dosageCalc }) {
  const [lang, setLang] = useState('en'); // 'en' | 'hi'
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(-1);
  const [showTranscript, setShowTranscript] = useState(false);
  const [ttsWarning, setTtsWarning] = useState('');

  const controllerRef = useRef(null);

  const segments = useMemo(
    () => buildSpeechSegments({ result, prescription, dosageCalc, lang }),
    [result, prescription, dosageCalc, lang]
  );

  const stopSpeech = () => {
    if (controllerRef.current) {
      controllerRef.current.stop();
      controllerRef.current = null;
    } else {
      stopAllSmartFarmSpeech();
    }
    setStatus('idle');
    setActiveSegmentIdx(-1);
  };

  // Stop active speech when diagnosis result or language changes, or on unmount
  useEffect(() => {
    stopSpeech();
    setTtsWarning('');
    return () => {
      if (controllerRef.current) {
        controllerRef.current.stop();
        controllerRef.current = null;
      }
    };
  }, [result?.diagnosisId, lang]);

  const speakFromIndex = (startIndex) => {
    if (!segments.length || startIndex >= segments.length) {
      stopSpeech();
      return;
    }

    setTtsWarning('');
    setShowTranscript(true);

    const slice = segments.slice(startIndex).map((seg) => ({
      text: seg.text,
      lang
    }));

    const controller = createSpeechController({
      segments: slice,
      defaultLang: lang,
      onSegmentStart: (offsetIdx) => {
        setActiveSegmentIdx(startIndex + offsetIdx);
      },
      onStatusChange: (nextStatus) => {
        setStatus(nextStatus);
        if (nextStatus === 'idle') {
          setActiveSegmentIdx(-1);
          controllerRef.current = null;
        }
      },
      onWarning: (msg) => setTtsWarning(msg),
      onComplete: () => {
        setStatus('idle');
        setActiveSegmentIdx(-1);
        controllerRef.current = null;
      }
    });

    controllerRef.current = controller;
    controller.start();
  };

  const handleListenClick = () => {
    if (status === 'paused' && controllerRef.current) {
      controllerRef.current.resume();
      return;
    }
    speakFromIndex(0);
  };

  const handlePause = () => {
    if (status !== 'playing' || !controllerRef.current) return;
    controllerRef.current.pause();
  };

  const handleResume = () => {
    if (status !== 'paused' || !controllerRef.current) return;
    controllerRef.current.resume();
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
            disabled={status === 'playing'}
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
          disabled={status === 'playing'}
          title="Play from start"
        >
          <Play size={14} /> Play
        </button>

        <button
          type="button"
          className="rx-ctrl-btn"
          onClick={handlePause}
          disabled={status !== 'playing'}
          title="Pause speech"
        >
          <Pause size={14} /> Pause
        </button>

        <button
          type="button"
          className="rx-ctrl-btn"
          onClick={handleResume}
          disabled={status !== 'paused'}
          title="Resume speech"
        >
          <RotateCcw size={14} /> Resume
        </button>

        <button
          type="button"
          className="rx-ctrl-btn rx-ctrl-stop"
          onClick={stopSpeech}
          disabled={status === 'idle'}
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

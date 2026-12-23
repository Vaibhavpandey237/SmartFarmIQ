import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Bot,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Square,
  Languages,
  Trash2,
  ExternalLink,
  Key,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { buildPlantExpertContext, askPlantExpert } from '../../services/plantExpertService';
import { createSpeechController, stopAllSmartFarmSpeech } from '../../utils/speechPlayer';

function getWelcomeText(cropLabel, sciPart, diseasePart, lang) {
  if (lang === 'hi') {
    return (
      `नमस्ते! मैं **${cropLabel}${sciPart}** के लिए आपका AI पौधा विशेषज्ञ हूँ।${diseasePart} ` +
      `आप इस पौधे के बारे में कोई भी सवाल पूछ सकते हैं — जैसे विकास, सिंचाई/पानी, मिट्टी की तैयारी, खाद, फूल-फल, पौधे की उम्र, मौसम, धूप, कीट-रोग, कटाई, उपज या बाजार भाव — बोलकर या लिखकर पूछें।`
    );
  }
  if (lang === 'hinglish') {
    return (
      `Namaste! Main **${cropLabel}${sciPart}** ke liye aapka AI Plant Expert hoon.${diseasePart} ` +
      `Aap is paudhe ke baare mein koi bhi sawal pooch sakte hain — growth, paani/sinchai, mitti, khad/fertilizer, phool-phal, umar, mausam, dhoop, bimari/ilaj, katai, upaj ya mandi bhav — mic se bolkar ya type karke poochein.`
    );
  }
  return (
    `Namaste! I am your AI Plant Expert for **${cropLabel}${sciPart}**.${diseasePart} ` +
    `Ask me ANY question about this plant — growth, watering, soil preparation, fertilizers, flowering, lifespan, climate, harvesting, yield, market economics, or pest & disease management — by typing or using the microphone.`
  );
}

export default function PlantExpertChat({
  result,
  prescription,
  dosageCalc,
  userApiKey = '',
  onUpdateApiKey,
  persistedSession,
  onPersistSession
}) {
  const plantContext = useMemo(
    () => buildPlantExpertContext({ result, prescription, dosageCalc }),
    [result, prescription, dosageCalc]
  );

  const cropLabel = plantContext?.cropName || 'this plant';

  const [language, setLanguage] = useState(() => persistedSession?.language || 'auto'); // 'auto' | 'en' | 'hi' | 'hinglish'
  const [micLang, setMicLang] = useState('hi-IN'); // 'hi-IN' | 'en-IN'
  const [messages, setMessages] = useState(() =>
    persistedSession?.diagnosisId === result?.diagnosisId && Array.isArray(persistedSession?.messages)
      ? persistedSession.messages
      : []
  );
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Voice Input (Speech-to-Text) state
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [micWarning, setMicWarning] = useState('');
  const recognitionRef = useRef(null);
  const lastHeardRef = useRef('');

  // Voice Output (Text-to-Speech) state
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [ttsStatus, setTtsStatus] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [ttsWarning, setTtsWarning] = useState('');
  const [activeMsgId, setActiveMsgId] = useState(null);
  const speechCtrlRef = useRef(null);

  // Optional API Key Drawer (only shown if user clicks key icon)
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [lastNeedsKey, setLastNeedsKey] = useState(false);

  const messagesEndRef = useRef(null);
  const latestReqRef = useRef(0);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;
  const isSttSupported = Boolean(SpeechRecognitionCtor);

  // Sync default microphone language with selected expert language
  useEffect(() => {
    if (language === 'en') {
      setMicLang('en-IN');
    } else {
      // hi-IN recognizes both Hindi and mixed Hinglish speech accurately
      setMicLang('hi-IN');
    }
  }, [language]);

  // Initialize / restore conversation when diagnosis result changes
  useEffect(() => {
    if (!plantContext) return;
    stopSpeaking();
    stopListening();
    setErrorMsg('');
    setMicWarning('');
    setTtsWarning('');
    setLastNeedsKey(false);

    if (
      persistedSession?.diagnosisId === result?.diagnosisId &&
      Array.isArray(persistedSession?.messages) &&
      persistedSession.messages.length > 0
    ) {
      setMessages(persistedSession.messages);
      if (persistedSession.language) setLanguage(persistedSession.language);
      return;
    }

    const sciPart = plantContext.scientificName ? ` (${plantContext.scientificName})` : '';
    const diseasePart =
      plantContext.diseaseName && !prescription?.isHealthy
        ? ` Current scan condition: ${plantContext.diseaseName}.`
        : '';

    const initial = [
      {
        id: `welcome-${result?.diagnosisId || Date.now()}`,
        role: 'assistant',
        text: getWelcomeText(cropLabel, sciPart, diseasePart, language),
        language: language === 'auto' ? 'en' : language,
        engine: 'context-ready',
        sources: []
      }
    ];
    setMessages(initial);
  }, [result?.diagnosisId]);

  // Sync conversation back to parent session store so Page 1 <-> Page 2 navigation keeps full chat history
  useEffect(() => {
    if (onPersistSession && result?.diagnosisId && messages.length > 0) {
      onPersistSession({
        diagnosisId: result.diagnosisId,
        language,
        messages
      });
    }
  }, [messages, language, result?.diagnosisId]);

  // Update welcome greeting if user switches language before sending any question
  useEffect(() => {
    if (!plantContext || messages.length !== 1 || messages[0]?.engine !== 'context-ready') return;
    const sciPart = plantContext.scientificName ? ` (${plantContext.scientificName})` : '';
    const diseasePart =
      plantContext.diseaseName && !prescription?.isHealthy
        ? ` Current scan condition: ${plantContext.diseaseName}.`
        : '';
    setMessages([
      {
        ...messages[0],
        text: getWelcomeText(cropLabel, sciPart, diseasePart, language),
        language: language === 'auto' ? 'en' : language
      }
    ]);
  }, [language]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isLoading]);

  // Cleanup speech & recognition on unmount
  useEffect(() => {
    return () => {
      if (speechCtrlRef.current) {
        speechCtrlRef.current.stop();
        speechCtrlRef.current = null;
      }
      try {
        recognitionRef.current?.abort();
      } catch {}
    };
  }, []);

  const stopSpeaking = () => {
    if (speechCtrlRef.current) {
      speechCtrlRef.current.stop();
      speechCtrlRef.current = null;
    } else {
      stopAllSmartFarmSpeech();
    }
    setTtsStatus('idle');
    setActiveMsgId(null);
  };

  const speakMessage = (msg) => {
    if (!msg?.text) return;
    setTtsWarning('');

    const msgLang =
      msg.language && msg.language !== 'auto'
        ? msg.language
        : /[\u0900-\u097F]/.test(msg.text)
          ? 'hi'
          : language === 'hinglish'
            ? 'hinglish'
            : 'en';

    setActiveMsgId(msg.id);

    const controller = createSpeechController({
      segments: [{ text: msg.text, lang: msgLang }],
      defaultLang: msgLang,
      onStatusChange: (nextStatus) => {
        setTtsStatus(nextStatus);
        if (nextStatus === 'idle') {
          setActiveMsgId(null);
          speechCtrlRef.current = null;
        }
      },
      onWarning: (warn) => setTtsWarning(warn),
      onComplete: () => {
        setTtsStatus('idle');
        setActiveMsgId(null);
        speechCtrlRef.current = null;
      }
    });

    speechCtrlRef.current = controller;
    controller.start();
  };

  const handlePauseSpeech = () => {
    if (ttsStatus !== 'playing' || !speechCtrlRef.current) return;
    speechCtrlRef.current.pause();
  };

  const handleResumeSpeech = () => {
    if (ttsStatus !== 'paused' || !speechCtrlRef.current) return;
    speechCtrlRef.current.resume();
  };

  const handlePlayLatest = () => {
    if (ttsStatus === 'paused' && speechCtrlRef.current) {
      speechCtrlRef.current.resume();
      return;
    }
    const targetMsg =
      messages.find((m) => m.id === activeMsgId) ||
      [...messages].reverse().find((m) => m.role === 'assistant');
    if (targetMsg) {
      speakMessage(targetMsg);
    }
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    setIsListening(false);
    setInterimTranscript('');
  };

  const startListening = () => {
    if (!isSttSupported) {
      setMicWarning('Voice input is not supported in this browser. Please use Chrome/Edge or type your question.');
      return;
    }
    setMicWarning('');
    setErrorMsg('');

    // Stop active TTS so microphone doesn't capture AI playback
    stopSpeaking();

    try {
      const recognition = new SpeechRecognitionCtor();
      recognitionRef.current = recognition;
      recognition.lang = micLang;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      let finalSpoken = '';
      lastHeardRef.current = '';

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalSpoken += (finalSpoken ? ' ' : '') + transcript.trim();
          } else {
            interim += transcript;
          }
        }
        const combined = (finalSpoken + (interim ? ` ${interim}` : '')).trim();
        lastHeardRef.current = combined;
        setInterimTranscript(combined);
        if (combined) {
          setInput(combined);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setInterimTranscript('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicWarning('Microphone permission denied. Please allow microphone access in your browser.');
        } else if (event.error === 'no-speech') {
          setMicWarning('No speech detected. Please tap the mic and speak clearly.');
        } else if (event.error !== 'aborted') {
          setMicWarning(`Voice input error (${event.error}). You can type your question below.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
        const textToSend = (finalSpoken || lastHeardRef.current || '').trim();
        if (textToSend) {
          handleSendQuestion(textToSend);
        }
      };

      recognition.start();
    } catch {
      setIsListening(false);
      setMicWarning('Could not start microphone. Please check browser permissions.');
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSendQuestion = async (overrideText) => {
    const questionText = String(overrideText !== undefined ? overrideText : input).trim();
    if (!questionText || isLoading || !plantContext) return;

    const reqId = ++latestReqRef.current;
    setErrorMsg('');
    setTtsWarning('');
    setInput('');
    stopSpeaking();

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: questionText
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsLoading(true);

    try {
      const response = await askPlantExpert({
        question: questionText,
        plantContext,
        history: nextHistory.filter((m) => m.engine !== 'context-ready'),
        language,
        userApiKey
      });

      if (reqId !== latestReqRef.current) return;

      const assistantMsg = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        text: response.answer,
        language: response.language || language,
        engine: response.engine,
        sources: response.sources || [],
        verified: response.verified
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setLastNeedsKey(Boolean(response.needsKeyForFullLLM));

      if (autoSpeak) {
        speakMessage(assistantMsg);
      }
    } catch (err) {
      if (reqId !== latestReqRef.current) return;
      setErrorMsg(err?.message || 'Unable to reach AI Plant Expert. Please try again.');
    } finally {
      if (reqId === latestReqRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleClearChat = () => {
    stopSpeaking();
    stopListening();
    setErrorMsg('');
    setTtsWarning('');
    setMessages((prev) => (prev.length > 0 ? [prev[0]] : []));
  };

  if (!plantContext) return null;

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant');

  return (
    <div className="rx-card rx-card-expert" data-testid="ai-plant-expert">
      {/* Header Row */}
      <div className="rx-expert-header">
        <div className="rx-title-group">
          <div className="rx-expert-avatar">
            <Bot size={19} color="#10B981" />
          </div>
          <div>
            <h4 className="rx-title" style={{ color: 'var(--accent-green)' }}>
              AI Plant Expert (पौधा विशेषज्ञ चैट व वॉइस)
            </h4>
            <p className="rx-tts-subtitle">
              Context: <strong>{cropLabel}</strong> — Ask any open-ended question by voice or text
            </p>
          </div>
        </div>

        <div className="rx-expert-header-actions">
          {/* Language Switcher: Auto / English / Hindi / Hinglish */}
          <div className="rx-lang-toggle" role="group" aria-label="Expert response language">
            <Languages size={14} color="var(--text-muted)" />
            {[
              { key: 'auto', label: 'Auto' },
              { key: 'en', label: 'English' },
              { key: 'hi', label: 'हिंदी' },
              { key: 'hinglish', label: 'Hinglish' }
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`rx-lang-btn ${language === opt.key ? 'active' : ''}`}
                onClick={() => setLanguage(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="rx-ctrl-btn"
            onClick={() => setAutoSpeak((v) => !v)}
            title={autoSpeak ? 'Auto-speak AI answers ON' : 'Auto-speak AI answers OFF'}
          >
            {autoSpeak ? <Volume2 size={14} color="#10B981" /> : <VolumeX size={14} />}
            <span>{autoSpeak ? 'Auto-Voice ON' : 'Muted'}</span>
          </button>

          {onUpdateApiKey && (
            <button
              type="button"
              className="rx-ctrl-btn"
              onClick={() => setShowKeyConfig((v) => !v)}
              title="AI Model Key Settings (Optional)"
            >
              <Key size={14} />
            </button>
          )}

          <button
            type="button"
            className="rx-ctrl-btn"
            onClick={handleClearChat}
            title="Clear conversation history"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Optional AI Key Config Drawer */}
      {showKeyConfig && onUpdateApiKey && (
        <div className="rx-expert-key-box">
          <div className="rx-expert-key-row">
            <Sparkles size={14} color="var(--accent-teal)" />
            <span>
              Optional: If your server does not set <code>GEMINI_API_KEY</code>, you can paste a Google AI Studio key here for full conversational synthesis:
            </span>
          </div>
          <div className="rx-expert-key-inputs">
            <input
              type="password"
              value={userApiKey}
              onChange={(e) => onUpdateApiKey(e.target.value)}
              placeholder="Paste Gemini API Key (stored only in your browser)"
              className="rx-expert-key-input"
            />
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="rx-expert-key-link"
            >
              Get Key <ExternalLink size={11} />
            </a>
          </div>
        </div>
      )}

      {/* Audio Playback Controls Bar (Play / Pause / Resume / Stop) */}
      <div className="rx-tts-controls" style={{ marginTop: '0.6rem', marginBottom: '0.65rem' }}>
        <button
          type="button"
          className="rx-ctrl-btn"
          onClick={handlePlayLatest}
          disabled={!lastAssistantMsg || ttsStatus === 'playing'}
          title="Play AI response"
        >
          <Play size={14} /> Play
        </button>
        <button
          type="button"
          className="rx-ctrl-btn"
          onClick={handlePauseSpeech}
          disabled={ttsStatus !== 'playing'}
          title="Pause AI voice"
        >
          <Pause size={14} /> Pause
        </button>
        <button
          type="button"
          className="rx-ctrl-btn"
          onClick={handleResumeSpeech}
          disabled={ttsStatus !== 'paused'}
          title="Resume AI voice"
        >
          <RotateCcw size={14} /> Resume
        </button>
        <button
          type="button"
          className="rx-ctrl-btn rx-ctrl-stop"
          onClick={stopSpeaking}
          disabled={ttsStatus === 'idle'}
          title="Stop AI voice"
        >
          <Square size={14} /> Stop
        </button>

        {isSttSupported && (
          <button
            type="button"
            className="rx-ctrl-btn"
            onClick={() => setMicLang((prev) => (prev === 'hi-IN' ? 'en-IN' : 'hi-IN'))}
            title="Switch microphone speech recognition language (Hindi/Hinglish vs English)"
            style={{ marginLeft: 'auto' }}
          >
            <Mic size={13} color="var(--accent-teal)" />
            <span>Mic: {micLang === 'hi-IN' ? 'Hindi / Hinglish' : 'English'}</span>
          </button>
        )}

        {ttsStatus !== 'idle' && (
          <span className="rx-expert-audio-pill">
            🔊 {ttsStatus === 'paused' ? 'Paused' : 'Speaking AI Answer...'}
          </span>
        )}
      </div>

      {/* Conversation History */}
      <div className="rx-expert-history" aria-live="polite">
        {messages.map((msg) => {
          const isBot = msg.role === 'assistant';
          const isSpeakingThis = activeMsgId === msg.id && ttsStatus !== 'idle';
          return (
            <div
              key={msg.id}
              className={`rx-expert-bubble ${isBot ? 'is-bot' : 'is-user'} ${isSpeakingThis ? 'is-speaking' : ''}`}
            >
              <div className="rx-expert-bubble-meta">
                <span>{isBot ? '🌿 AI Plant Expert' : '👨‍🌾 You'}</span>
                {isBot && (
                  <button
                    type="button"
                    className="rx-expert-speak-mini"
                    onClick={() => speakMessage(msg)}
                    title="Listen to this answer"
                  >
                    <Volume2 size={13} /> Listen
                  </button>
                )}
              </div>

              <div className="rx-expert-bubble-text">
                {msg.text.split('\n').map((line, i) => (
                  <p key={i}>
                    {line.split(/\*\*([^*]+)\*\*/g).map((part, pIdx) =>
                      pIdx % 2 === 1 ? <strong key={pIdx}>{part}</strong> : part
                    )}
                  </p>
                ))}
              </div>

              {isBot && msg.sources && msg.sources.length > 0 && (
                <div className="rx-expert-sources">
                  <span>Sources:</span>
                  {msg.sources.map((src, idx) => (
                    <a key={idx} href={src.url} target="_blank" rel="noopener noreferrer">
                      {src.title} <ExternalLink size={10} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="rx-expert-bubble is-bot rx-expert-typing">
            <span className="rx-typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </span>
            <span>Researching agricultural knowledge & preparing answer...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Live Microphone Listening Indicator */}
      {isListening && (
        <div className="rx-listening-bar" role="status">
          <span className="rx-listening-dot" />
          <div style={{ flex: 1 }}>
            <strong>
              Listening ({micLang === 'hi-IN' ? 'Hindi / Hinglish' : 'English'})...
            </strong>
            <span className="rx-listening-interim">
              {interimTranscript || 'Speak your question clearly about this plant...'}
            </span>
          </div>
          <button type="button" className="rx-ctrl-btn rx-ctrl-stop" onClick={stopListening}>
            Stop Mic
          </button>
        </div>
      )}

      {(micWarning || errorMsg || ttsWarning) && (
        <div className="rx-expert-alert">
          <AlertCircle size={15} />
          <span>{micWarning || errorMsg || ttsWarning}</span>
        </div>
      )}

      {lastNeedsKey && !userApiKey && (
        <div className="rx-expert-hint-row">
          <span>
            💡 Grounded mode active. Set <code>GEMINI_API_KEY</code> on Vercel/server (or click the key icon above) for full conversational AI synthesis on any topic.
          </span>
        </div>
      )}

      {/* Open-Ended Microphone + Text Input Bar */}
      <form
        className="rx-expert-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          handleSendQuestion();
        }}
      >
        <button
          type="button"
          className={`rx-mic-btn ${isListening ? 'is-active' : ''}`}
          onClick={handleToggleMic}
          disabled={!isSttSupported && !isListening}
          title={
            isListening
              ? 'Stop voice recording'
              : 'Ask via Microphone (Hindi, English, Hinglish)'
          }
          aria-label="Ask question with microphone"
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask anything about ${cropLabel} (growth, water, soil, yield, market, care)...`}
          className="rx-expert-text-input"
          aria-label="Ask AI Plant Expert"
        />

        <button
          type="submit"
          className="rx-send-btn"
          disabled={!input.trim() || isLoading}
          title="Send question"
        >
          <Send size={16} />
          <span className="rx-send-label">Ask</span>
        </button>
      </form>
    </div>
  );
}

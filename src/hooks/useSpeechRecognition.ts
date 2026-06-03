import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { assistantText, voiceLocaleForLanguage } from '../utils/assistant/languageDetector';

type SpeechRecognitionCtor = new () => SpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }

  interface SpeechRecognition extends EventTarget {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    start: () => void;
    stop: () => void;
    abort: () => void;
    onstart: (() => void) | null;
    onend: (() => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
  }

  interface SpeechRecognitionEvent extends Event {
    resultIndex: number;
    results: SpeechRecognitionResultList;
  }

  interface SpeechRecognitionErrorEvent extends Event {
    error: string;
    message?: string;
  }
}

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'stopped' | 'error';

function mapLanguage(language: string, fallbackLanguage = 'en') {
  if (/^[a-z]{2,3}-[a-z]{2}$/i.test(language)) return language;
  return voiceLocaleForLanguage(language, voiceLocaleForLanguage(fallbackLanguage, 'en-US'));
}

export function useSpeechRecognition(language = 'auto', fallbackLanguage = 'en') {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');

  const Recognition = useMemo(() => {
    if (typeof window === 'undefined') return undefined;
    return window.SpeechRecognition || window.webkitSpeechRecognition;
  }, []);

  const supported = Boolean(Recognition) && (((import.meta as any).env?.VITE_VOICE_ENABLED as string | undefined) !== 'false');
  const recognitionLanguage = useMemo(() => mapLanguage(language, fallbackLanguage), [fallbackLanguage, language]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
      setListening(false);
    }
  }, [recognitionLanguage]);

  const startListening = useCallback(() => {
    if (!Recognition) {
      setError(assistantText('assistant.voiceUnsupported', fallbackLanguage));
      return;
    }
    setError('');
    const recognition = new Recognition();
    recognition.lang = recognitionLanguage;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = event => {
      setListening(false);
      setError(event.error === 'not-allowed' ? assistantText('assistant.micPermissionDenied', fallbackLanguage) : assistantText('assistant.speechError', fallbackLanguage));
    };
    recognition.onresult = event => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const part = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalText += part;
        else interimText += part;
      }
      if (finalText) setTranscript(prev => `${prev} ${finalText}`.trim());
      setInterimTranscript(interimText.trim());
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setError(assistantText('assistant.speechStartError', fallbackLanguage));
      setListening(false);
    }
  }, [Recognition, fallbackLanguage, recognitionLanguage]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError('');
  }, []);

  return {
    supported,
    listening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
    setTranscript,
    language: recognitionLanguage,
  };
}

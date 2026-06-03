import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AssistantProfile } from '../data/assistantProfiles';
import { assistantText, voiceLocaleForLanguage } from '../utils/assistant/languageDetector';

function pickVoice(voices: SpeechSynthesisVoice[], profile: AssistantProfile, language: string) {
  const preferredLocale = voiceLocaleForLanguage(language, 'en-US').toLowerCase();
  const preferredLang = preferredLocale.split('-')[0];
  const byExact = voices.find(voice => voice.lang.toLowerCase() === preferredLocale);
  const byLang = voices.find(voice => voice.lang.toLowerCase().startsWith(preferredLang));
  const profileHint = profile.id === 'kartik' ? /(male|ravi|amit|google)/i : /(female|kalpana|heera|google)/i;
  const byHint = voices.find(voice => voice.lang.toLowerCase().startsWith(preferredLang) && profileHint.test(`${voice.name} ${voice.voiceURI}`));
  return byHint || byExact || byLang || voices.find(voice => voice.lang.toLowerCase().startsWith('en')) || voices[0];
}

export function useTextToSpeech() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');
  const [lastText, setLastText] = useState('');
  const [lastProfile, setLastProfile] = useState<AssistantProfile | null>(null);
  const [lastLanguage, setLastLanguage] = useState('auto');
  const [lastRate, setLastRate] = useState(1);

  const supported = useMemo(() => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window, []);

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  const speak = useCallback((text: string, profile: AssistantProfile, language = 'auto', rate = 1) => {
    if (!supported) {
      setError(assistantText('assistant.ttsUnsupported', language));
      return;
    }
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean.slice(0, 1200));
    utterance.rate = Math.min(1.5, Math.max(0.6, rate));
    utterance.pitch = profile.id === 'krishna' ? 1.04 : 0.96;
    const voice = pickVoice(voices, profile, language);
    if (voice) utterance.voice = voice;
    const desiredLang = voiceLocaleForLanguage(language, 'en-US').split('-')[0].toLowerCase();
    if (voices.length && (!voice || !voice.lang.toLowerCase().startsWith(desiredLang))) {
      setError(assistantText('assistant.voiceFallback', language));
    } else {
      setError('');
    }
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setError(assistantText('assistant.ttsFailed', language));
    };
    setLastText(clean);
    setLastProfile(profile);
    setLastLanguage(language);
    setLastRate(rate);
    window.speechSynthesis.speak(utterance);
  }, [supported, voices]);

  const replay = useCallback(() => {
    if (lastText && lastProfile) speak(lastText, lastProfile, lastLanguage, lastRate);
  }, [lastLanguage, lastProfile, lastRate, lastText, speak]);

  return { supported, voices, speaking, error, lastText, speak, stop, replay };
}

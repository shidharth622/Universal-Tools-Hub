import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { runAssistantSafetyFilter, sanitizeAssistantText } from '../utils/assistant/safetyFilter';
import { detectAssistantIntent } from '../utils/assistant/intentDetector';
import { matchAssistantTools } from '../utils/assistant/toolMatcher';
import { executeAssistantTool } from '../utils/assistant/toolExecutor';
import { isAssistantBackendConfigured, postAssistantChat } from '../utils/assistant/assistantApiClient';
import {
  assistantBackendMissingMessage,
  assistantSafetyWarning,
  assistantText,
  detectUserLanguage,
  localeForAssistantLanguage,
  localizedGreeting,
  localizedSuggestions,
  resolveAssistantLanguage,
  voiceLocaleForLanguage,
} from '../utils/assistant/languageDetector';
import type { AssistantMessage, AssistantToolResult } from '../utils/assistant/types';
import { getLanguageByCode } from '../data/languages';
import { useAssistantStorage } from './useAssistantStorage';
import { useSpeechRecognition } from './useSpeechRecognition';
import { useTextToSpeech } from './useTextToSpeech';

function messageId(prefix = 'msg') {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function nowIso() {
  return new Date().toISOString();
}

function assistantMessage(text: string, assistantId: string, type: AssistantMessage['type'] = 'assistant', extra?: Partial<AssistantMessage>): AssistantMessage {
  return {
    id: messageId(type),
    role: type === 'system-note' ? 'system' : 'assistant',
    type,
    text,
    createdAt: nowIso(),
    assistantId,
    ...extra,
  };
}

function guideText(name: string, language: string) {
  return assistantText('assistant.guide', language, { name });
}

const AI_BACKEND_HANDLER_NAMES = new Set([
  'generateImagePrompt',
  'generateVideoPrompt',
  'generateYouTubeShortsScript',
  'generateMarketingAdCopy',
  'generateResumeSummary',
]);

export function useAIAssistant() {
  const app = useApp();
  const storage = useAssistantStorage();
  const {
    profiles,
    selectedAssistant,
    preferences,
    adminConfig,
    updatePreferences,
    saveChat,
    loadSavedChat,
    clearChat: clearStoredChat,
  } = storage;
  const selectedLanguagePreference = preferences.language && preferences.language !== 'auto'
    ? preferences.language
    : (app.aiAssistantLanguage || app.language || 'en');
  const assistantLanguageMode = preferences.assistantLanguageMode || adminConfig.defaultAssistantLanguageMode || 'mixed';
  const assistantLanguage = resolveAssistantLanguage({
    selectedLanguage: selectedLanguagePreference,
    mode: assistantLanguageMode,
  });
  const assistantLocale = localeForAssistantLanguage(assistantLanguage, app.locale);
  const voiceLanguage = adminConfig.enableLocalizedVoice === false
    ? (adminConfig.defaultVoiceLocale || 'en-US')
    : voiceLocaleForLanguage(assistantLanguage, assistantLocale);
  const speech = useSpeechRecognition(voiceLanguage, assistantLanguage);
  const tts = useTextToSpeech();
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [lastToolResults, setLastToolResults] = useState<AssistantToolResult[]>([]);

  useEffect(() => {
    const saved = preferences.saveChat ? loadSavedChat() : [];
    if (saved.length) {
      setMessages(saved);
      return;
    }
    setMessages([assistantMessage(localizedGreeting(selectedAssistant, assistantLanguage), selectedAssistant.id, 'assistant')]);
  }, []);

  useEffect(() => {
    tts.stop();
  }, [voiceLanguage, tts.stop]);

  useEffect(() => {
    if (messages.length) saveChat(messages);
  }, [messages, saveChat]);

  useEffect(() => {
    if (speech.transcript) {
      setInput(speech.transcript);
    }
  }, [speech.transcript]);

  const backendConfigured = isAssistantBackendConfigured();
  const toolCallingEnabled = adminConfig.toolCallingEnabled !== false;

  const translate = useCallback((key: string, variables?: Record<string, string | number>) =>
    assistantText(key, assistantLanguage, variables),
  [assistantLanguage]);

  const buildUserPreferences = useCallback((message?: string) => {
    const detected = detectUserLanguage(message || '');
    const effectiveLanguage = resolveAssistantLanguage({
      selectedLanguage: selectedLanguagePreference,
      message,
      mode: adminConfig.enableAutoLanguageDetection === false && assistantLanguageMode !== 'selected' ? 'selected' : assistantLanguageMode,
    });
    const profile = getLanguageByCode(effectiveLanguage === 'gujarati-english' ? 'gu' : effectiveLanguage);
    const effectiveLocale = message && detected.detectedLanguage === effectiveLanguage
      ? detected.locale
      : localeForAssistantLanguage(effectiveLanguage, app.locale);
    const selectedCurrency = String(app.aiAssistantCurrency || app.currency || 'USD').toUpperCase();
    const effectiveVoiceLanguage = adminConfig.enableLocalizedVoice === false
      ? (adminConfig.defaultVoiceLocale || 'en-US')
      : voiceLocaleForLanguage(effectiveLanguage, effectiveLocale);
    return {
      language: effectiveLanguage,
      languageName: profile.englishName || effectiveLanguage,
      locale: effectiveLocale,
      country: app.country,
      currency: adminConfig.enableCurrencyContext === false ? app.currency : selectedCurrency,
      currencySymbol: app.currencySymbol,
      timezone: app.timezone,
      numberFormat: app.numberFormat,
      dateFormat: app.dateFormat,
      timeFormat: app.timeFormat,
      unitSystem: app.unitSystem,
      voiceLanguage: effectiveVoiceLanguage,
      assistantLanguageMode,
      assistantId: selectedAssistant.id,
      assistantName: selectedAssistant.name,
      replyMode: assistantLanguageMode === 'selected' ? 'user-selected-language' : assistantLanguageMode,
      formatCurrency: app.formatCurrency,
      formatNumber: app.formatNumber,
      formatDate: app.formatDate,
      formatTime: app.formatTime,
      formatPercent: app.formatPercent,
    };
  }, [adminConfig.defaultVoiceLocale, adminConfig.enableAutoLanguageDetection, adminConfig.enableCurrencyContext, adminConfig.enableLocalizedVoice, app, assistantLanguageMode, selectedAssistant.id, selectedAssistant.name, selectedLanguagePreference]);

  const userPreferences = useMemo(() => buildUserPreferences(), [buildUserPreferences]);
  const localizedPromptSuggestions = useMemo(() => localizedSuggestions(userPreferences.language), [userPreferences.language]);

  useEffect(() => {
    try {
      const { formatCurrency, formatNumber, formatDate, formatTime, formatPercent, ...safePreferences } = userPreferences;
      window.localStorage.setItem('user-global-preferences', JSON.stringify(safePreferences));
    } catch {
      // Preference persistence is best-effort only.
    }
  }, [userPreferences]);

  const append = useCallback((next: AssistantMessage | AssistantMessage[]) => {
    setMessages(prev => [...prev, ...(Array.isArray(next) ? next : [next])].slice(-80));
  }, []);

  const clearChat = useCallback(() => {
    clearStoredChat();
    setMessages([assistantMessage(localizedGreeting(selectedAssistant, userPreferences.language), selectedAssistant.id, 'assistant')]);
    setLastToolResults([]);
  }, [clearStoredChat, selectedAssistant, userPreferences.language]);

  const speakIfEnabled = useCallback((text: string, languageOverride?: string) => {
    if (preferences.voiceReplies) tts.speak(text, selectedAssistant, languageOverride || userPreferences.voiceLanguage, preferences.voiceSpeed);
  }, [preferences.voiceReplies, preferences.voiceSpeed, selectedAssistant, tts.speak, userPreferences.voiceLanguage]);

  const sendMessage = useCallback(async (raw?: string) => {
    const clean = sanitizeAssistantText(raw ?? input);
    if (!clean || loading) return;
    const requestPreferences = buildUserPreferences(clean);
    setInput('');
    speech.resetTranscript();
    const userMessage: AssistantMessage = {
      id: messageId('user'),
      role: 'user',
      type: 'user',
      text: clean,
      createdAt: nowIso(),
    };
    append(userMessage);
    const safety = runAssistantSafetyFilter(clean);
    if (!safety.safe) {
      const fallback = safety.reason === 'empty'
        ? assistantText('assistant.empty', requestPreferences.language)
        : safety.reason === 'too_long'
          ? assistantText('assistant.tooLong', requestPreferences.language)
          : assistantSafetyWarning(requestPreferences.language);
      const refusal = assistantMessage(fallback || safety.refusal || 'Request blocked for safety.', selectedAssistant.id, safety.reason === 'empty' ? 'error' : 'warning');
      append(refusal);
      speakIfEnabled(refusal.text, requestPreferences.voiceLanguage);
      return;
    }

    setLoading(true);
    try {
      const intent = detectAssistantIntent(clean);
      const matchedTools = toolCallingEnabled ? matchAssistantTools(clean) : [];
      if (matchedTools.length) {
        const hasAIBackedGenerativeTool = matchedTools.some(tool => AI_BACKEND_HANDLER_NAMES.has(tool.handlerName));
        if (backendConfigured && hasAIBackedGenerativeTool) {
          try {
            const data = await postAssistantChat({
              message: clean,
              assistant: selectedAssistant,
              selectedAssistant,
              history: messages.slice(-12),
              chatHistory: messages.slice(-12),
              userPreferences: requestPreferences,
              pageContext: {
                activePage: app.activePage,
                activeToolId: app.activeToolId,
                activeCategoryId: app.activeCategoryId,
                matchedTools: matchedTools.map(tool => ({ id: tool.id, name: tool.name, route: tool.route, handlerName: tool.handlerName })),
                path: window.location.pathname,
                ...requestPreferences,
              },
            });
            const text = data.text || assistantBackendMissingMessage(requestPreferences.language);
            const reply = assistantMessage(text, selectedAssistant.id, data.configured === false ? 'system-note' : 'assistant', data.toolResult ? { toolResult: data.toolResult, toolResults: [data.toolResult] } : undefined);
            append(reply);
            speakIfEnabled(reply.text, requestPreferences.voiceLanguage);
            return;
          } catch {
            // If backend AI is unavailable, normal local tool execution below still provides safe template/formula output.
          }
        }
        const limit = intent.type === 'multi_step_task' ? 6 : 3;
        const results = matchedTools.slice(0, limit).map(tool => executeAssistantTool(clean, tool, selectedAssistant, requestPreferences));
        setLastToolResults(results);
        const intro = results.some(result => result.needsInput)
          ? assistantText('assistant.missingInputs', requestPreferences.language)
          : assistantText(results.length === 1 ? 'assistant.calculationDone' : 'assistant.calculationDonePlural', requestPreferences.language, { toolCount: results.length });
        const resultMessage = assistantMessage(intro, selectedAssistant.id, 'tool-result', {
          toolResult: results[0],
          toolResults: results,
        });
        append(resultMessage);
        speakIfEnabled(`${intro} ${results.map(result => result.mainResult).join('. ')}`, requestPreferences.voiceLanguage);
        return;
      }

      if (backendConfigured) {
        try {
          const data = await postAssistantChat({
            message: clean,
            assistant: selectedAssistant,
            selectedAssistant,
            history: messages.slice(-12),
            chatHistory: messages.slice(-12),
            userPreferences: requestPreferences,
            pageContext: {
              activePage: app.activePage,
              activeToolId: app.activeToolId,
              activeCategoryId: app.activeCategoryId,
              path: window.location.pathname,
              ...requestPreferences,
            },
          });
          const text = data.text || assistantBackendMissingMessage(requestPreferences.language);
          const reply = assistantMessage(text, selectedAssistant.id, data.configured === false ? 'system-note' : 'assistant', data.toolResult ? { toolResult: data.toolResult, toolResults: [data.toolResult] } : undefined);
          append(reply);
          speakIfEnabled(reply.text, requestPreferences.voiceLanguage);
          return;
        } catch {
          const fallback = assistantMessage(assistantBackendMissingMessage(requestPreferences.language), selectedAssistant.id, 'system-note');
          append(fallback);
          speakIfEnabled(fallback.text, requestPreferences.voiceLanguage);
          return;
        }
      }

      const reply = assistantMessage(guideText(selectedAssistant.name, requestPreferences.language), selectedAssistant.id, 'system-note');
      append(reply);
      speakIfEnabled(reply.text, requestPreferences.voiceLanguage);
    } finally {
      setLoading(false);
    }
  }, [app.activeCategoryId, app.activePage, app.activeToolId, append, backendConfigured, buildUserPreferences, input, loading, messages, selectedAssistant, speakIfEnabled, speech, toolCallingEnabled]);

  const sendSuggestion = useCallback((suggestion: string) => {
    void sendMessage(suggestion);
  }, [sendMessage]);

  const switchAssistant = useCallback((assistantId: string) => {
    const next = profiles.find(profile => profile.id === assistantId);
    updatePreferences({ selectedAssistantId: assistantId });
    if (next) {
      const prefs = buildUserPreferences();
      const greeting = assistantMessage(localizedGreeting(next, prefs.language), next.id, 'assistant');
      append(greeting);
      if (preferences.voiceReplies) tts.speak(greeting.text, next, prefs.voiceLanguage, preferences.voiceSpeed);
    }
  }, [append, buildUserPreferences, preferences.voiceReplies, preferences.voiceSpeed, profiles, tts.speak, updatePreferences]);

  const recentResults = useMemo(() => lastToolResults.slice(0, 5), [lastToolResults]);

  return {
    ...storage,
    profiles,
    selectedAssistant,
    suggestions: localizedPromptSuggestions,
    preferences,
    adminConfig,
    userPreferences,
    assistantLanguage,
    voiceLanguage,
    translate,
    messages,
    input,
    setInput,
    loading,
    backendConfigured,
    toolCallingEnabled,
    settingsOpen,
    setSettingsOpen,
    speech,
    tts,
    sendMessage,
    sendSuggestion,
    switchAssistant,
    clearChat,
    recentResults,
  };
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  assistantProfiles,
  ASSISTANT_PROFILES_STORAGE_KEY,
  SELECTED_ASSISTANT_STORAGE_KEY,
  type AssistantProfile,
} from '../data/assistantProfiles';
import {
  assistantSuggestedPrompts,
  ASSISTANT_SUGGESTIONS_STORAGE_KEY,
} from '../data/assistantSuggestedPrompts';
import type { AssistantMessage, AssistantPreferences } from '../utils/assistant/types';

export const ASSISTANT_PREFS_STORAGE_KEY = 'uthub_assistant_preferences';
export const ASSISTANT_CHAT_STORAGE_KEY = 'uthub_assistant_chat';
export const ASSISTANT_CONFIG_STORAGE_KEY = 'uthub_assistant_config';

export interface AssistantAdminConfig {
  assistantEnabled: boolean;
  floatingWidgetEnabled: boolean;
  voiceModeEnabled: boolean;
  toolCallingEnabled: boolean;
  defaultAssistantId: string;
  defaultAssistantLanguageMode: 'selected' | 'auto' | 'mixed';
  enableAutoLanguageDetection: boolean;
  fallbackLanguage: string;
  enableCurrencyContext: boolean;
  enableLocalizedVoice: boolean;
  defaultVoiceLocale: string;
  freeMessageLimit: number;
  proMessageLimit: number;
  backendEndpoint: string;
}

export const defaultAssistantAdminConfig: AssistantAdminConfig = {
  assistantEnabled: true,
  floatingWidgetEnabled: true,
  voiceModeEnabled: true,
  toolCallingEnabled: true,
  defaultAssistantId: 'kartik',
  defaultAssistantLanguageMode: 'mixed',
  enableAutoLanguageDetection: true,
  fallbackLanguage: 'en',
  enableCurrencyContext: true,
  enableLocalizedVoice: true,
  defaultVoiceLocale: 'en-US',
  freeMessageLimit: 25,
  proMessageLimit: 250,
  backendEndpoint: ((import.meta as any).env?.VITE_BACKEND_URL as string | undefined) || '',
};

const defaultPreferences: AssistantPreferences = {
  selectedAssistantId: 'kartik',
  voiceReplies: false,
  language: 'auto',
  assistantLanguageMode: 'mixed',
  suggestionsEnabled: true,
  voiceSpeed: 1,
  saveChat: true,
};

function safeGet(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function safeRemove(key: string) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function parseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useAssistantStorage() {
  const [profiles, setProfilesState] = useState<AssistantProfile[]>(() =>
    parseJson(safeGet(ASSISTANT_PROFILES_STORAGE_KEY), assistantProfiles),
  );
  const [suggestions, setSuggestionsState] = useState<string[]>(() =>
    parseJson(safeGet(ASSISTANT_SUGGESTIONS_STORAGE_KEY), assistantSuggestedPrompts),
  );
  const [preferences, setPreferencesState] = useState<AssistantPreferences>(() => {
    const saved = parseJson(safeGet(ASSISTANT_PREFS_STORAGE_KEY), defaultPreferences);
    const selected = safeGet(SELECTED_ASSISTANT_STORAGE_KEY) || saved.selectedAssistantId || defaultPreferences.selectedAssistantId;
    return { ...defaultPreferences, ...saved, selectedAssistantId: selected };
  });
  const [adminConfig, setAdminConfigState] = useState<AssistantAdminConfig>(() => ({
    ...defaultAssistantAdminConfig,
    ...parseJson(safeGet(ASSISTANT_CONFIG_STORAGE_KEY), defaultAssistantAdminConfig),
  }));
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    setStorageAvailable(safeSet('uthub_assistant_storage_probe', '1') && safeRemove('uthub_assistant_storage_probe'));
  }, []);

  const selectedAssistant = useMemo(
    () => profiles.find(profile => profile.id === preferences.selectedAssistantId) || profiles[0] || assistantProfiles[0],
    [preferences.selectedAssistantId, profiles],
  );

  const saveProfiles = useCallback((next: AssistantProfile[]) => {
    setProfilesState(next);
    setStorageAvailable(safeSet(ASSISTANT_PROFILES_STORAGE_KEY, JSON.stringify(next)));
  }, []);

  const saveSuggestions = useCallback((next: string[]) => {
    const cleaned = next.map(item => item.trim()).filter(Boolean).slice(0, 30);
    setSuggestionsState(cleaned);
    setStorageAvailable(safeSet(ASSISTANT_SUGGESTIONS_STORAGE_KEY, JSON.stringify(cleaned)));
  }, []);

  const updatePreferences = useCallback((patch: Partial<AssistantPreferences>) => {
    setPreferencesState(prev => {
      const next = { ...prev, ...patch };
      setStorageAvailable(safeSet(ASSISTANT_PREFS_STORAGE_KEY, JSON.stringify(next)));
      safeSet(SELECTED_ASSISTANT_STORAGE_KEY, next.selectedAssistantId);
      return next;
    });
  }, []);

  const saveAdminConfig = useCallback((next: AssistantAdminConfig) => {
    setAdminConfigState(next);
    setStorageAvailable(safeSet(ASSISTANT_CONFIG_STORAGE_KEY, JSON.stringify(next)));
  }, []);

  const loadSavedChat = useCallback((): AssistantMessage[] =>
    parseJson(safeGet(ASSISTANT_CHAT_STORAGE_KEY), [] as AssistantMessage[]),
  []);

  const saveChat = useCallback((messages: AssistantMessage[]) => {
    if (!preferences.saveChat) return;
    const safeMessages = messages
      .filter(message => !/otp|pin|cvv|password|secret|api key/i.test(message.text))
      .slice(-50);
    setStorageAvailable(safeSet(ASSISTANT_CHAT_STORAGE_KEY, JSON.stringify(safeMessages)));
  }, [preferences.saveChat]);

  const clearChat = useCallback(() => {
    setStorageAvailable(safeRemove(ASSISTANT_CHAT_STORAGE_KEY));
  }, []);

  const clearAssistantMemory = useCallback(() => {
    [ASSISTANT_CHAT_STORAGE_KEY, ASSISTANT_PREFS_STORAGE_KEY, SELECTED_ASSISTANT_STORAGE_KEY].forEach(safeRemove);
    setPreferencesState(defaultPreferences);
  }, []);

  return {
    profiles,
    selectedAssistant,
    suggestions,
    preferences,
    adminConfig,
    storageAvailable,
    saveProfiles,
    saveSuggestions,
    updatePreferences,
    saveAdminConfig,
    loadSavedChat,
    saveChat,
    clearChat,
    clearAssistantMemory,
  };
}

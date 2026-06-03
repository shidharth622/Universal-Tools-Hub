import { useCallback, useEffect, useState } from 'react';
import { assistantConfig, assistantStorageKeys } from '../config/assistantConfig';

function readStoredBoolean(key: string, fallback: boolean) {
  if (!assistantConfig.rememberUserPreference || typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function writeStoredBoolean(key: string, value: boolean) {
  if (!assistantConfig.rememberUserPreference || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Local storage is a convenience only; the assistant still works without it.
  }
}

export function useAssistantVisibility() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimizedState] = useState(() => readStoredBoolean(assistantStorageKeys.minimized, assistantConfig.defaultMinimized));
  const [hidden, setHiddenState] = useState(() => readStoredBoolean(assistantStorageKeys.hidden, false));

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const setMinimized = useCallback((value: boolean) => {
    setMinimizedState(value);
    writeStoredBoolean(assistantStorageKeys.minimized, value);
  }, []);

  const setHidden = useCallback((value: boolean) => {
    setHiddenState(value);
    writeStoredBoolean(assistantStorageKeys.hidden, value);
    if (value) setOpen(false);
  }, []);

  const openAssistant = useCallback(() => {
    setHidden(false);
    setMinimized(false);
    setOpen(true);
    try {
      window.localStorage.setItem(assistantStorageKeys.lastOpened, new Date().toISOString());
    } catch {
      // Best-effort analytics hint only.
    }
  }, [setHidden, setMinimized]);

  const closeAssistant = useCallback(() => setOpen(false), []);

  return {
    open,
    setOpen,
    minimized,
    setMinimized,
    hidden,
    setHidden,
    openAssistant,
    closeAssistant,
  };
}

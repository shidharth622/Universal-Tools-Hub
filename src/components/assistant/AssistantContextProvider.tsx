import { createContext, useContext, type ReactNode } from 'react';
import { useAssistantContext } from '../../hooks/useAssistantContext';
import type { SmartAssistantContext } from './assistantSmartTypes';

const AssistantSmartContext = createContext<SmartAssistantContext | null>(null);

export function AssistantContextProvider({ children }: { children: ReactNode }) {
  const context = useAssistantContext();
  return <AssistantSmartContext.Provider value={context}>{children}</AssistantSmartContext.Provider>;
}

export function useAssistantSmartContext() {
  const context = useContext(AssistantSmartContext);
  if (!context) throw new Error('useAssistantSmartContext must be used within AssistantContextProvider');
  return context;
}

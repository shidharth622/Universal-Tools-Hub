import type { ReactNode } from 'react';
import { assistantConfig } from '../../config/assistantConfig';
import useReducedMotion from '../../hooks/useReducedMotion';

export default function AssistantPerformanceController({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const mode = reducedMotion ? 'light' : assistantConfig.performanceMode;

  return (
    <div className="assistant-performance-controller" data-performance-mode={mode} data-motion={reducedMotion ? 'reduced' : 'full'}>
      {children}
    </div>
  );
}

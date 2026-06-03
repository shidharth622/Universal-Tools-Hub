import type { CSSProperties, ReactNode } from 'react';
import useReducedMotion from '../../hooks/useReducedMotion';

interface SafeMotionWrapperProps {
  children: ReactNode;
  className?: string;
  enabled?: boolean;
  style?: CSSProperties;
}

export default function SafeMotionWrapper({
  children,
  className = '',
  enabled = true,
  style,
}: SafeMotionWrapperProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className={className}
      data-motion={enabled && !reducedMotion ? 'on' : 'off'}
      style={style}
    >
      {children}
    </div>
  );
}

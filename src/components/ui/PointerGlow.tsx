import type { CSSProperties } from 'react';

interface PointerGlowProps {
  active: boolean;
  x: number;
  y: number;
}

export default function PointerGlow({ active, x, y }: PointerGlowProps) {
  const style = {
    '--robot-glow-x': `${x}%`,
    '--robot-glow-y': `${y}%`,
  } as CSSProperties;

  return (
    <span
      className={`robot-pointer-glow ${active ? 'is-active' : ''}`}
      style={style}
      aria-hidden="true"
    />
  );
}

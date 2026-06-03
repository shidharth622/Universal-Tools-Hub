import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';

export function usePointerTracking(enabled = true) {
  const frame = useRef<number | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0, active: false });

  const update = useCallback((clientX: number, clientY: number) => {
    if (!enabled) return;
    if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(() => {
      const width = Math.max(window.innerWidth, 1);
      const height = Math.max(window.innerHeight, 1);
      setPosition({
        x: Math.max(-1, Math.min(1, (clientX / width - 0.5) * 2)),
        y: Math.max(-1, Math.min(1, (clientY / height - 0.5) * 2)),
        active: true,
      });
    });
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;
    const onPointerMove = (event: PointerEvent) => update(event.clientX, event.clientY);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    };
  }, [enabled, update]);

  const bind = {
    onPointerMove: (event: ReactPointerEvent) => update(event.clientX, event.clientY),
    onPointerEnter: () => setPosition(prev => ({ ...prev, active: true })),
    onPointerLeave: () => setPosition(prev => ({ ...prev, active: false })),
  };

  return {
    position,
    bind,
    style: {
      '--assistant-look-x': position.active ? position.x.toFixed(3) : '0',
      '--assistant-look-y': position.active ? position.y.toFixed(3) : '0',
    } as CSSProperties,
  };
}

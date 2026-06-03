import { useEffect, useState } from 'react';

export type PointerPosition = {
  x: number;
  y: number;
  active: boolean;
  isTouch: boolean;
};

const initialPointerPosition: PointerPosition = {
  x: typeof window === 'undefined' ? 0 : window.innerWidth / 2,
  y: typeof window === 'undefined' ? 0 : window.innerHeight / 2,
  active: false,
  isTouch: false,
};

export default function usePointerPosition(enabled = true) {
  const [position, setPosition] = useState<PointerPosition>(initialPointerPosition);

  useEffect(() => {
    if (!enabled) return undefined;

    let frame = 0;
    const nextPosition = { ...position };

    const commit = () => {
      frame = 0;
      setPosition({ ...nextPosition });
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(commit);
    };

    const handlePointerMove = (event: PointerEvent) => {
      nextPosition.x = event.clientX;
      nextPosition.y = event.clientY;
      nextPosition.active = true;
      nextPosition.isTouch = event.pointerType === 'touch' || event.pointerType === 'pen';
      schedule();
    };

    const handlePointerDown = (event: PointerEvent) => {
      nextPosition.x = event.clientX;
      nextPosition.y = event.clientY;
      nextPosition.active = true;
      nextPosition.isTouch = event.pointerType === 'touch' || event.pointerType === 'pen';
      schedule();
    };

    const handlePointerLeave = () => {
      nextPosition.active = false;
      schedule();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [enabled]);

  return position;
}

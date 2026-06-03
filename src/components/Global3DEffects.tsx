import { useEffect } from 'react';

const SELECTOR = [
  '.tilt-touch',
  '.tool-card',
  '.btn-3d',
  '.panel-3d',
  '.category-3d-item',
  '.nav-3d-item',
  '.footer-3d-link',
].join(',');

export default function Global3DEffects() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let active: HTMLElement | null = null;

    const reset = (element: HTMLElement | null) => {
      if (!element) return;
      element.style.removeProperty('--tilt-rx');
      element.style.removeProperty('--tilt-ry');
      element.style.removeProperty('--glow-x');
      element.style.removeProperty('--glow-y');
      element.classList.remove('is-tilting');
    };

    const handlePointerMove = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest(SELECTOR) as HTMLElement | null;
      if (!target) {
        reset(active);
        active = null;
        return;
      }

      if (active && active !== target) reset(active);
      active = target;

      const rect = target.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 9;
      const ry = (px - 0.5) * 11;

      target.style.setProperty('--tilt-rx', `${rx.toFixed(2)}deg`);
      target.style.setProperty('--tilt-ry', `${ry.toFixed(2)}deg`);
      target.style.setProperty('--glow-x', `${(px * 100).toFixed(1)}%`);
      target.style.setProperty('--glow-y', `${(py * 100).toFixed(1)}%`);
      target.classList.add('is-tilting');
    };

    const handlePointerOut = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest(SELECTOR) as HTMLElement | null;
      if (!target) return;
      const related = event.relatedTarget as Node | null;
      if (related && target.contains(related)) return;
      reset(target);
      if (active === target) active = null;
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerout', handlePointerOut, { passive: true });

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerout', handlePointerOut);
      reset(active);
    };
  }, []);

  return null;
}

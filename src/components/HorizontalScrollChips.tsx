import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';

interface HorizontalScrollChipsProps {
  children: ReactNode;
  activeKey?: string;
  ariaLabel: string;
  hint?: string;
  darkMode?: boolean;
  className?: string;
  railClassName?: string;
}

type ScrollState = {
  canScroll: boolean;
  canScrollLeft: boolean;
  canScrollRight: boolean;
};

const initialScrollState: ScrollState = {
  canScroll: false,
  canScrollLeft: false,
  canScrollRight: false,
};

const DRAG_THRESHOLD_PX = 5;

export default function HorizontalScrollChips({
  children,
  activeKey,
  ariaLabel,
  hint,
  darkMode = false,
  className,
  railClassName,
}: HorizontalScrollChipsProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({
    isPointerDown: false,
    hasPointerCapture: false,
    startX: 0,
    scrollLeft: 0,
    pointerId: 0,
  });
  const suppressClickRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [scrollState, setScrollState] = useState<ScrollState>(initialScrollState);

  const updateScrollState = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const maxScrollLeft = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const nextState = {
      canScroll: maxScrollLeft > 2,
      canScrollLeft: rail.scrollLeft > 2,
      canScrollRight: rail.scrollLeft < maxScrollLeft - 2,
    };

    setScrollState(current => (
      current.canScroll === nextState.canScroll &&
      current.canScrollLeft === nextState.canScrollLeft &&
      current.canScrollRight === nextState.canScrollRight
        ? current
        : nextState
    ));
  }, []);

  const scrollByAmount = useCallback((direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;

    rail.scrollBy({
      left: direction * Math.max(240, Math.round(rail.clientWidth * 0.75)),
      behavior: 'smooth',
    });
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    updateScrollState();

    const handleScroll = () => updateScrollState();
    rail.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateScrollState);

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateScrollState)
      : null;

    resizeObserver?.observe(rail);

    return () => {
      rail.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateScrollState);
      resizeObserver?.disconnect();
    };
  }, [updateScrollState]);

  useEffect(() => {
    if (!activeKey) return;

    const rail = railRef.current;
    if (!rail) return;

    window.requestAnimationFrame(() => {
      const activeChip = Array.from(rail.querySelectorAll<HTMLElement>('[data-chip-key]'))
        .find(element => element.dataset.chipKey === activeKey);

      activeChip?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    });
  }, [activeKey]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    const rail = railRef.current;
    if (!rail) return;

    dragRef.current = {
      isPointerDown: true,
      hasPointerCapture: false,
      startX: event.clientX,
      scrollLeft: rail.scrollLeft,
      pointerId: event.pointerId,
    };
    suppressClickRef.current = false;
    setIsDragging(false);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const drag = dragRef.current;
    if (!rail || !drag.isPointerDown) return;

    const deltaX = event.clientX - drag.startX;
    if (Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
      if (!drag.hasPointerCapture) {
        event.currentTarget.setPointerCapture?.(event.pointerId);
        drag.hasPointerCapture = true;
      }
      suppressClickRef.current = true;
      setIsDragging(true);
    }

    if (suppressClickRef.current) {
      rail.scrollLeft = drag.scrollLeft - deltaX;
    }
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const drag = dragRef.current;
    if (!rail || !drag.isPointerDown) return;

    dragRef.current.isPointerDown = false;
    setIsDragging(false);
    if (drag.hasPointerCapture && rail.hasPointerCapture?.(event.pointerId)) {
      rail.releasePointerCapture?.(event.pointerId);
    }

    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 80);
  };

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollByAmount(-1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollByAmount(1);
    }
  };

  return (
    <section className={cn('scrollable-chips-shell mb-6 min-w-0 max-w-full overflow-hidden', className)} aria-label={ariaLabel}>
      {hint && (
        <div className="mb-2 flex items-center gap-3 sm:hidden">
          <p className={cn('text-xs font-semibold', darkMode ? 'text-slate-400' : 'text-slate-500')}>
            {hint}
          </p>
        </div>
      )}

      <div className="scrollable-chips-frame relative min-w-0 max-w-full overflow-hidden">
        {scrollState.canScroll && (
          <>
            <div
              className={cn(
                'pointer-events-none absolute inset-y-2 left-0 z-10 w-10 bg-gradient-to-r to-transparent transition-opacity',
                darkMode ? 'from-gray-950' : 'from-white',
                scrollState.canScrollLeft ? 'opacity-100' : 'opacity-0'
              )}
            />
            <div
              className={cn(
                'pointer-events-none absolute inset-y-2 right-0 z-10 w-10 bg-gradient-to-l to-transparent transition-opacity',
                darkMode ? 'from-gray-950' : 'from-white',
                scrollState.canScrollRight ? 'opacity-100' : 'opacity-0'
              )}
            />
          </>
        )}

        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          disabled={!scrollState.canScrollLeft}
          className={cn(
            'scrollable-chips-arrow left-1 hidden sm:inline-flex',
            darkMode
              ? 'border-white/10 bg-slate-950/85 text-slate-200 hover:bg-slate-900'
              : 'border-slate-200 bg-white/90 text-slate-700 hover:bg-slate-50',
            !scrollState.canScrollLeft && 'pointer-events-none opacity-0'
          )}
          aria-label="Scroll categories left"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={railRef}
          className={cn(
            'category-orbit-nav category-scroll-rail scrollable-chips-rail scrollbar-hide flex min-w-0 max-w-full flex-nowrap gap-3 overflow-x-auto overflow-y-hidden scroll-smooth px-4 py-3 sm:px-12',
            isDragging && 'is-dragging cursor-grabbing',
            railClassName
          )}
          role="group"
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={handleClickCapture}
          onKeyDown={handleKeyDown}
          aria-label={ariaLabel}
        >
          {children}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          disabled={!scrollState.canScrollRight}
          className={cn(
            'scrollable-chips-arrow right-1 hidden sm:inline-flex',
            darkMode
              ? 'border-white/10 bg-slate-950/85 text-slate-200 hover:bg-slate-900'
              : 'border-slate-200 bg-white/90 text-slate-700 hover:bg-slate-50',
            !scrollState.canScrollRight && 'pointer-events-none opacity-0'
          )}
          aria-label="Scroll categories right"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}

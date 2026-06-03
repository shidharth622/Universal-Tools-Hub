import type { CSSProperties } from 'react';
import type { RobotMascotPerformanceMode, RobotMascotVariant } from '../../config/robotMascotConfig';

export type RobotReaction =
  | 'idle'
  | 'wave'
  | 'happy'
  | 'thinking'
  | 'pointing'
  | 'category'
  | 'card'
  | 'cta'
  | 'tap';

interface RobotFallbackProps {
  lookX: number;
  lookY: number;
  reaction: RobotReaction;
  variant: RobotMascotVariant;
  performanceMode: RobotMascotPerformanceMode;
  reducedMotion: boolean;
  onInteract: () => void;
  ariaLabel?: string;
  ariaControls?: string;
  ariaExpanded?: boolean;
}

export default function RobotFallback({
  lookX,
  lookY,
  reaction,
  variant,
  performanceMode,
  reducedMotion,
  onInteract,
  ariaLabel = 'Show robot helper tip',
  ariaControls,
  ariaExpanded,
}: RobotFallbackProps) {
  const style = {
    '--robot-look-x': `${lookX * 10}px`,
    '--robot-look-y': `${lookY * 7}px`,
    '--robot-head-rx': `${lookY * -4}deg`,
    '--robot-head-ry': `${lookX * 7}deg`,
  } as CSSProperties;

  return (
    <button
      type="button"
      className={`robot-fallback robot-fallback--${variant} robot-reaction-${reaction} robot-performance-${performanceMode} ${reducedMotion ? 'robot-reduced-motion' : ''}`}
      style={style}
      onClick={event => {
        event.stopPropagation();
        onInteract();
      }}
      onKeyDown={event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        event.stopPropagation();
        onInteract();
      }}
      aria-label={ariaLabel}
      aria-controls={ariaControls}
      aria-expanded={ariaExpanded}
    >
      <span className="robot-core" aria-hidden="true">
        <span className="robot-shadow" />
        <span className="robot-antenna">
          <span className="robot-antenna-dot" />
        </span>
        <span className="robot-ear robot-ear-left" />
        <span className="robot-ear robot-ear-right" />
        <span className="robot-head">
          <span className="robot-face-screen">
            <span className="robot-eye robot-eye-left" />
            <span className="robot-eye robot-eye-right" />
            <span className="robot-mouth" />
          </span>
          <span className="robot-cheek robot-cheek-left" />
          <span className="robot-cheek robot-cheek-right" />
        </span>
        <span className="robot-neck" />
        <span className="robot-body">
          <span className="robot-chest-orb" />
          <span className="robot-panel-line robot-panel-line-one" />
          <span className="robot-panel-line robot-panel-line-two" />
        </span>
        <span className="robot-arm robot-arm-left">
          <span className="robot-hand" />
        </span>
        <span className="robot-arm robot-arm-right">
          <span className="robot-hand" />
        </span>
      </span>
    </button>
  );
}

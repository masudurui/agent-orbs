'use client';
import * as React from 'react';
import { AgentOrbEngine, type AgentOrbReducedMotion, type AgentOrbTheme } from './engine/engine';
import { STATES, type AgentOrbState } from './engine/states';

/** Hand-tuned sizes. 20/24 use the bold 24 px marks, 48/64 the compact drawings, 160 the full detail. */
export const ORB_SIZES = { xs: 20, sm: 24, md: 48, lg: 64, xl: 160 } as const;
export type AgentOrbSize = number | keyof typeof ORB_SIZES;

export interface AgentOrbProps extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, 'color'> {
  /** One of the eight states. Default 'working'. Changing it cross-fades. */
  state?: AgentOrbState;
  /** Pixels, or a preset: 'xs' 20 · 'sm' 24 · 'md' 48 · 'lg' 64 · 'xl' 160. Default 48. */
  size?: AgentOrbSize;
  /** 'auto' follows the surrounding text colour (currentColor). Default 'auto'. */
  theme?: AgentOrbTheme;
  /** Any CSS colour; overrides the theme. */
  color?: string;
  paused?: boolean;
  /** Playback speed multiplier. Default 1. */
  speed?: number;
  /** 'auto' honours prefers-reduced-motion. Default 'auto'. */
  reducedMotion?: AgentOrbReducedMotion;
  /** Cross-fade between states, ms. Default 450. */
  transitionMs?: number;
}

export const AgentOrb = React.forwardRef<HTMLCanvasElement, AgentOrbProps>(function AgentOrb(
  {
    state = 'working', size = 48, theme = 'auto', color, paused = false, speed = 1, reducedMotion = 'auto', transitionMs = 450,
    className, style, role = 'img', 'aria-label': ariaLabel, ...rest
  },
  ref,
) {
  const canvas = React.useRef<HTMLCanvasElement | null>(null);
  const engine = React.useRef<AgentOrbEngine | null>(null);
  const px = typeof size === 'number' ? size : ORB_SIZES[size];

  const setRef = React.useCallback((el: HTMLCanvasElement | null) => {
    canvas.current = el;
    if (typeof ref === 'function') ref(el); else if (ref) ref.current = el;
  }, [ref]);

  // create once per mounted canvas (StrictMode-safe: the cleanup destroys, the re-run recreates)
  React.useEffect(() => {
    if (!canvas.current) return;
    const e = new AgentOrbEngine(canvas.current, { state, theme, color, paused, speed, reducedMotion, transitionMs });
    engine.current = e;
    return () => { e.destroy(); engine.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => { engine.current?.setState(state); }, [state]);
  React.useEffect(() => { engine.current?.setOptions({ theme, color, paused, speed, reducedMotion, transitionMs }); },
    [theme, color, paused, speed, reducedMotion, transitionMs]);

  return (
    <canvas
      ref={setRef}
      role={role}
      aria-label={ariaLabel ?? STATES[state].label}
      className={className}
      style={{ width: px, height: px, display: 'inline-block', verticalAlign: 'middle', flex: 'none', ...style }}
      {...rest}
    />
  );
});

import { STATES, type AgentOrbState } from './states';
import { THEME_COLORS, toRgbTriplet } from './color';
import { Painter, tierFor, type Tier } from './painter';
import { subscribe } from './clock';

export type AgentOrbTheme = 'auto' | 'dark' | 'light';
export type AgentOrbReducedMotion = 'auto' | 'always' | 'never';

export interface AgentOrbOptions {
  state?: AgentOrbState;
  /**
   * 'auto' (default) follows the element's CSS `color` (currentColor), so the orb matches your
   * text in any theme system; with no inherited colour it follows prefers-color-scheme.
   * 'dark' = near-white marks for dark surfaces, 'light' = near-black marks for light surfaces.
   */
  theme?: AgentOrbTheme;
  /** Any CSS colour. Overrides the theme. */
  color?: string;
  paused?: boolean;
  /** Playback speed multiplier. Default 1. */
  speed?: number;
  /** 'auto' (default) honours prefers-reduced-motion with a still frame and a slow fade; 'never' always animates. */
  reducedMotion?: AgentOrbReducedMotion;
  /** Cross-fade duration between states, ms. Default 450. */
  transitionMs?: number;
}

const STILL_SEC = 2.0;

/**
 * Framework-free engine. Owns one <canvas>, draws one of the eight states,
 * cross-fades between them, and pauses itself when off-screen or in a hidden tab.
 */
export class AgentOrbEngine {
  private ctx: CanvasRenderingContext2D;
  private painter = new Painter();
  private opts: Required<Omit<AgentOrbOptions, 'color'>> & { color?: string };
  private prevState: AgentOrbState | null = null;
  private switchAt = -1e9;
  private sec = 0;
  private last = 0;
  private onScreen = true;
  private dirty = true;
  private tier: Tier = 'full';
  private rgb = '255,255,255';
  private colorCheckAt = 0;
  private unsub: () => void;
  private ro?: ResizeObserver;
  private io?: IntersectionObserver;
  private mqReduce?: MediaQueryList;
  private mqDark?: MediaQueryList;
  private onMq = () => { this.resolveColor(); this.dirty = true; };

  constructor(private canvas: HTMLCanvasElement, options: AgentOrbOptions = {}) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('agent-orbs: 2D canvas is not available');
    this.ctx = ctx;
    this.opts = { state: 'working', theme: 'auto', paused: false, speed: 1, reducedMotion: 'auto', transitionMs: 450, ...options };
    if (typeof matchMedia !== 'undefined') {
      this.mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
      this.mqDark = matchMedia('(prefers-color-scheme: dark)');
      this.mqReduce.addEventListener?.('change', this.onMq);
      this.mqDark.addEventListener?.('change', this.onMq);
    }
    if (typeof ResizeObserver !== 'undefined') { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas); }
    if (typeof IntersectionObserver !== 'undefined') {
      this.io = new IntersectionObserver(e => { this.onScreen = e[e.length - 1].isIntersecting; });
      this.io.observe(canvas);
    }
    this.resize();
    this.resolveColor();
    this.unsub = subscribe(this);
  }

  /** Change state with a cross-fade. */
  setState(state: AgentOrbState): void {
    if (state === this.opts.state) return;
    this.prevState = this.opts.state;
    this.opts.state = state;
    this.switchAt = performance.now();
    this.dirty = true;
  }

  setOptions(o: AgentOrbOptions): void {
    if (o.state && o.state !== this.opts.state) this.setState(o.state);
    const { state: _s, ...rest } = o;
    Object.assign(this.opts, rest);
    if ('color' in o) this.opts.color = o.color;
    this.resolveColor();
    this.dirty = true;
  }

  /** Jump the clock (e.g. to sync several orbs, or for screenshots). */
  seek(seconds: number): void { this.sec = seconds; this.dirty = true; }

  destroy(): void {
    this.unsub();
    this.ro?.disconnect();
    this.io?.disconnect();
    this.mqReduce?.removeEventListener?.('change', this.onMq);
    this.mqDark?.removeEventListener?.('change', this.onMq);
  }

  /** Called by the shared scheduler every frame. */
  tick(now: number): void {
    const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0;
    this.last = now;
    const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
    const reduced = this.reduced();
    const fading = now - this.switchAt < this.opts.transitionMs;
    const running = !this.opts.paused && !hidden && this.onScreen && !reduced;
    if (running) this.sec += dt * Math.max(0, this.opts.speed);
    // follow currentColor changes (theme toggles) without a per-frame style read
    if (this.opts.theme === 'auto' && !this.opts.color && now > this.colorCheckAt) { this.colorCheckAt = now + 500; if (this.resolveColor()) this.dirty = true; }
    if (running || fading || this.dirty || (reduced && this.onScreen && !hidden && !this.opts.paused)) this.draw(now, reduced);
  }

  private reduced(): boolean {
    const m = this.opts.reducedMotion;
    return m === 'always' || (m === 'auto' && !!this.mqReduce?.matches);
  }

  /** Returns true when the colour changed. */
  private resolveColor(): boolean {
    let css: string;
    if (this.opts.color) css = this.opts.color;
    else if (this.opts.theme === 'dark') css = THEME_COLORS.dark;
    else if (this.opts.theme === 'light') css = THEME_COLORS.light;
    else {
      // follow the surrounding text colour, so it is right in any theme system (class, data-attr, media query)
      const cur = typeof getComputedStyle !== 'undefined' && this.canvas.isConnected ? getComputedStyle(this.canvas).color : '';
      css = cur || ((this.mqDark?.matches ?? true) ? THEME_COLORS.dark : THEME_COLORS.light);
    }
    const rgb = toRgbTriplet(css);
    const changed = rgb !== this.rgb;
    this.rgb = rgb;
    return changed;
  }

  private resize(): void {
    const dpr = Math.min(typeof devicePixelRatio !== 'undefined' ? devicePixelRatio : 1, 3);
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
    this.painter.dpr = dpr;
    this.tier = tierFor(Math.min(r.width, r.height) || 48);
    this.dirty = true;
  }

  private draw(now: number, reduced: boolean): void {
    this.dirty = false;
    const { ctx, painter } = this;
    const W = this.canvas.width, H = this.canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    painter.begin(ctx, W, H, painter.dpr, this.tier, this.rgb);
    const sec = reduced ? STILL_SEC : this.sec;
    const pulse = reduced ? 0.78 + 0.22 * Math.sin(now / 1100) : 1;
    const m = Math.min(1, (now - this.switchAt) / this.opts.transitionMs);
    if (m < 1 && this.prevState) {
      painter.alpha = (1 - m) * pulse;
      STATES[this.prevState].draw(painter, sec);
    }
    painter.alpha = (m < 1 && this.prevState ? m : 1) * pulse;
    STATES[this.opts.state].draw(painter, sec);
  }
}

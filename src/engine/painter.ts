import type { SurfaceFrame } from './geometry';
import { TAU, add, view, type Vec3 } from './math';

/** Detail tier picked from the rendered size. Each tier is hand-tuned, not a scaled copy. */
export type Tier = 'tiny' | 'compact' | 'full';
export const tierFor = (cssSize: number): Tier => (cssSize < 40 ? 'tiny' : cssSize < 112 ? 'compact' : 'full');

export interface Orb {
  p: Vec3;                    // view-space position, in sphere radii
  size: number;               // core radius, in sphere radii
  a?: number;                 // base opacity
  halo?: boolean;
  core?: number;              // radius of the disc that hides it when behind (default 1.02)
  trail?: (k: number) => Vec3;
  trailN?: number;
  trailA?: number;
  trailW?: number;
  // filled by the painter
  q?: [number, number, number, number];
  r?: number;
  boost?: number;
  dim?: number;
}

/**
 * Painter: the shared drawing vocabulary of the family.
 * Everything is a circle — surface circles, rings, orb cores and halos, beads.
 * Alpha carries depth. One colour, resolved from the theme.
 */
export class Painter {
  ctx!: CanvasRenderingContext2D;
  tier: Tier = 'full';
  dpr = 1;
  u = 0; cx = 0; cy = 0; S = 0; lw = 1;
  alpha = 1;
  rgb = '255,255,255';

  get tiny(): boolean { return this.tier === 'tiny'; }
  /** Pick by tier: [tiny, compact, full] or [small, full] (compact uses small). */
  pick<T>(small: T, full: T): T { return this.tier === 'full' ? full : small; }

  begin(ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number, tier: Tier, rgb: string): void {
    this.ctx = ctx; this.dpr = dpr; this.tier = tier; this.rgb = rgb;
    this.u = Math.min(w, h); this.cx = w / 2; this.cy = h / 2;
    this.S = this.u * (tier === 'tiny' ? 0.2 : 0.205);
    this.lw = tier === 'tiny' ? dpr * 1.25 : tier === 'compact' ? Math.max(dpr * 1.1, this.u / 300) : Math.max(dpr, this.u / 420);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  }

  P(p: Vec3): [number, number, number, number] {
    const f = 7 / (7 - p[2]);
    return [this.cx + p[0] * f * this.S, this.cy - p[1] * f * this.S, p[2], f];
  }
  depthA(z: number, lo = 0.12): number {
    const d = Math.min(1, Math.max(0, (z + 1.6) / 3.2));
    return lo + (1 - lo) * d * d;
  }
  col(a: number): string {
    return `rgba(${this.rgb},${Math.max(0, Math.min(1, a * this.alpha)).toFixed(3)})`;
  }

  /** A circle lying on a surface: centre c, in-plane axes e1/e2 (view space), radius rho. */
  circle3(c: Vec3, e1: Vec3, e2: Vec3, rho: number, a: number): void {
    if (a < 0.02 || rho <= 0) return;
    const C = this.P(c), A = this.P(add(c, e1, rho)), B = this.P(add(c, e2, rho));
    const ax = A[0] - C[0], ay = A[1] - C[1], bx = B[0] - C[0], by = B[1] - C[1];
    const rs = Math.max(Math.hypot(ax, ay), Math.hypot(bx, by));
    const ctx = this.ctx;
    if (rs < this.lw * 1.15) {                     // too small for a ring: a crisp dot, never a smudge
      ctx.fillStyle = this.col(a);
      ctx.beginPath(); ctx.arc(C[0], C[1], Math.max(this.lw * 0.7, rs * 0.85), 0, TAU); ctx.fill();
      return;
    }
    const n = rs > 30 ? 40 : rs > 10 ? 24 : 14;
    ctx.strokeStyle = this.col(a); ctx.lineWidth = this.lw; ctx.beginPath();
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * TAU, x = C[0] + ax * Math.cos(t) + bx * Math.sin(t), y = C[1] + ay * Math.cos(t) + by * Math.sin(t);
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }

  /** The core sphere: face circles, back to front. */
  sphere(set: SurfaceFrame[], yaw: number, Rs: number, rhoFn: (i: number, v: Vec3) => number, aFn: (i: number, v: Vec3) => number, centre: Vec3 = [0, 0, 0]): void {
    const items = set.map((f, i) => ({ i, f, v: view(f.c, yaw) })).sort((a, b) => a.v[2] - b.v[2]);
    for (const { i, f, v } of items) {
      if (this.tier !== 'full' && v[2] < -0.3) continue;
      this.circle3(add(centre, v, Rs), view(f.e1, yaw), view(f.e2, yaw), rhoFn(i, v) * Rs, aFn(i, v) * this.depthA(v[2] * 0.9));
    }
  }

  /** A full ring in 3D, depth-shaded per segment. */
  ring3(pt: (u: number) => Vec3, n: number, a: number, w = 1): void {
    const ctx = this.ctx;
    let prev = this.P(pt(0));
    ctx.lineWidth = this.lw * w;
    for (let k = 1; k <= n; k++) {
      const q = this.P(pt(k / n));
      ctx.strokeStyle = this.col(a * this.depthA((prev[2] + q[2]) / 2, 0.18));
      ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      prev = q;
    }
  }

  /** A flat screen-space ring or dot (used by the 24 px marks). */
  flatRing(x: number, y: number, r: number, a: number): void {
    const ctx = this.ctx; ctx.strokeStyle = this.col(a); ctx.lineWidth = this.lw;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  }
  flatDot(x: number, y: number, r: number, a: number): void {
    const ctx = this.ctx; ctx.fillStyle = this.col(a);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }

  /** Orbs: depth cue at crossings, then drawn in two passes around the core. */
  private prepOrbs(list: Orb[]): void {
    for (const o of list) {
      o.q = this.P(o.p);
      o.r = (this.tiny ? Math.max(this.dpr * 1.35, this.S * o.size * 1.5) : this.S * o.size) * o.q[3];
      o.boost = 0; o.dim = 0;
    }
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const A = list[i], B = list[j];
      const ov = Math.max(0, 1 - Math.hypot(A.q![0] - B.q![0], A.q![1] - B.q![1]) / ((A.r! + B.r!) * 2.2));
      if (!ov) continue;
      const [f, r] = A.p[2] > B.p[2] ? [A, B] : [B, A];
      f.boost = Math.max(f.boost!, 0.35 * ov);    // the front one brightens
      r.dim = Math.max(r.dim!, 0.5 * ov);         // the rear one dims
    }
    for (const o of list) {
      if (o.p[2] < 0 && Math.hypot(o.p[0], o.p[1]) < (o.core ?? 1.02)) o.dim = Math.max(o.dim!, 0.55 * Math.min(1, -o.p[2] * 2.5));
    }
  }
  private drawOrbs(list: Orb[], front: boolean): void {
    const ctx = this.ctx;
    for (const o of list.filter(o => (o.p[2] >= 0) === front).sort((a, b) => a.p[2] - b.p[2])) {
      const a = Math.min(1, (o.a ?? 1) * 0.85 * this.depthA(o.p[2], 0.35) * (1 + o.boost!) * (1 - o.dim!));
      if (o.trail && (o.trailA ?? 0) > 0.004) {
        let prev = o.q!; ctx.lineWidth = o.trailW ?? o.r! * 1.1;
        const n = o.trailN ?? 8;
        for (let k = 1; k <= n; k++) {
          const q = this.P(o.trail(k));
          ctx.strokeStyle = this.col(o.trailA! * (1 - k / (n + 1)) * (1 - o.dim!));
          ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
          prev = q;
        }
      }
      this.flatDot(o.q![0], o.q![1], o.r!, a);
      if (!this.tiny && o.halo !== false) {
        ctx.strokeStyle = this.col(a * 0.35); ctx.lineWidth = this.lw;
        ctx.beginPath(); ctx.arc(o.q![0], o.q![1], o.r! * 2.3, 0, TAU); ctx.stroke();
      }
    }
  }
  /** Back orbs → core → front orbs. */
  scene(orbs: Orb[], core: () => void): void {
    this.prepOrbs(orbs);
    this.drawOrbs(orbs, false);
    core();
    this.drawOrbs(orbs, true);
  }
}

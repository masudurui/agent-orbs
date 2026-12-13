import { FACES, fibonacciFrames } from './geometry';
import { TAU, add, dot, fr, kepler, lerp, nearestTurn, norm, onPlane, scl, ss, view, type Vec3 } from './math';
import type { Orb, Painter } from './painter';

export const AGENT_ORB_STATES = ['working', 'searching', 'solving', 'listening', 'connecting', 'weaving', 'composing', 'breathing'] as const;
export type AgentOrbState = (typeof AGENT_ORB_STATES)[number];

export interface AgentOrbStateInfo {
  /** Default accessible label. */
  label: string;
  /** The motion metaphor the state is built from. */
  metaphor: string;
  /** Pure function of time: draws one frame. */
  draw(s: Painter, sec: number): void;
}

const PEN48 = fibonacciFrames(48);
const PEN10 = fibonacciFrames(10);

export const STATES: Record<AgentOrbState, AgentOrbStateInfo> = {
  /* WORKING — a mill wheel: three weights ride one steady wheel and press the surface as they pass. */
  working: {
    label: 'Working',
    metaphor: 'A mill wheel. Three weights ride one steady wheel and press the surface as they pass.',
    draw(s, sec) {
      const yaw = sec * 0.45, T = 3.2, a = s.tiny ? 1.55 : 1.62;
      const orbs: Orb[] = [0, 1, 2].map(k => {
        const th = TAU * (sec / T + k / 3);
        return { p: view(onPlane(a * Math.cos(th), a * Math.sin(th), 0.32, 0)), size: 0.085 };
      });
      if (s.tiny) {                                  // a hub ring that tightens each time a weight passes the front
        const tick = Math.max(...orbs.map(o => Math.pow(Math.max(0, norm(o.p)[2]), 6)));
        return s.scene(orbs, () => s.flatRing(s.cx, s.cy, s.S * (0.62 - 0.14 * tick), 0.55 + 0.45 * tick));
      }
      const dirs = orbs.map(o => norm(o.p));
      const press = (v: Vec3) => Math.max(...dirs.map(d => Math.pow(Math.max(0, dot(v, d)), 9)));
      s.scene(orbs, () => s.sphere(s.pick(FACES.f20, FACES.f80), yaw, 1,
        (_, v) => s.pick(0.34, 0.19) * (1 - 0.5 * press(v)), (_, v) => 0.5 + 0.5 * press(v)));
    },
  },

  /* SEARCHING — a lighthouse over night water: a beam circles the near side; one light rides its tip. */
  searching: {
    label: 'Searching',
    metaphor: 'A lighthouse over night water. A beam circles the near side and one light rides its tip.',
    draw(s, sec) {
      if (s.tiny) {                                  // 8 beads on a ring; the light runs round and opens them into circles
        const ang = -sec * 2.1;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU, lit = Math.pow(Math.max(0, Math.cos(a - ang)), 3);
          const x = s.cx + Math.cos(a) * s.S * 1.45, y = s.cy + Math.sin(a) * s.S * 1.45;
          if (lit > 0.25) s.flatRing(x, y, s.S * (0.18 + 0.22 * lit), 0.5 + 0.5 * lit);
          else s.flatDot(x, y, s.lw * 0.75, 0.35 + 0.4 * lit);
        }
        s.flatDot(s.cx + Math.cos(ang) * s.S * 0.6, s.cy + Math.sin(ang) * s.S * 0.6, s.lw * 1.15, 1);
        return;
      }
      const yaw = sec * 0.3;
      const dir = (t: number): Vec3 => norm([Math.cos(t * 2.1) * 0.72, Math.sin(t * 2.1) * 0.72, 0.7]);
      const d = dir(sec), sharp = s.pick(3, 5);
      const band = (v: Vec3) => Math.pow(Math.max(0, dot(v, d)), sharp);
      const tip = (t: number) => scl(dir(t), 1.42);
      const orbs: Orb[] = [{ p: tip(sec), size: 0.08, trail: k => tip(sec - k * 0.035), trailN: 8, trailA: 0.16 }];
      s.scene(orbs, () => s.sphere(s.pick(FACES.f20, FACES.f80), yaw, 1,
        (_, v) => s.pick(0.1 + 0.22 * band(v), 0.06 + 0.16 * band(v)), (_, v) => 0.3 + 0.7 * band(v)));
    },
  },

  /* SOLVING — tumblers in a lock: rings wander, click into line one by one, the core flashes. */
  solving: {
    label: 'Solving',
    metaphor: 'Tumblers in a lock. Rings wander, click into line one by one, and the core flashes.',
    draw(s, sec) {
      const P = 7.2, t = fr(sec / P), n = s.tier === 'full' ? 4 : 3;
      const flash = ss(0.5, 0.55, t) * (1 - ss(0.58, 0.76, t));
      const rings = Array.from({ length: n }, (_, k) => {
        const al = ss(0.1 + 0.1 * k, 0.2 + 0.1 * k, t) * (1 - ss(0.8 + 0.03 * k, 0.95, t));
        const ease = 1 - Math.pow(1 - al, 3);       // a decisive click
        const incF = 0.9 * Math.sin(sec * 0.7 + k * 1.7) + 0.25 * k, nodeF = sec * (0.35 + 0.17 * k) + k;
        const thF = sec * (1.25 + 0.4 * k) + k * 2.1, thT = sec * 0.9;
        return {
          r: s.tier === 'full' ? 1.28 + 0.22 * k : 1.22 + 0.32 * k,
          inc: lerp(incF, 0, ease), node: lerp(nodeF, nearestTurn(nodeF, 0), ease),
          th: lerp(thF, nearestTurn(thF, thT), ease), al,
        };
      });
      const orbs: Orb[] = rings.map(g => ({
        p: view(onPlane(g.r * Math.cos(g.th), g.r * Math.sin(g.th), g.inc, g.node)), size: 0.075, a: 0.75 + 0.25 * g.al + 0.3 * flash,
      }));
      s.scene(orbs, () => {
        for (const g of rings) s.ring3(u => view(onPlane(g.r * Math.cos(u * TAU), g.r * Math.sin(u * TAU), g.inc, g.node)), s.tiny ? 28 : 72, 0.28 + 0.32 * g.al);
        if (s.tier === 'full') s.sphere(FACES.f20, sec * 0.25, 0.72, () => 0.3 * (1 + 0.25 * flash), () => 0.45 + 0.55 * flash);
        else s.flatRing(s.cx, s.cy, s.S * (0.5 + 0.15 * flash), 0.55 + 0.45 * flash);
      });
    },
  },

  /* LISTENING — ripples arriving at the shore: rings close in on the core, which swells with the voice. */
  listening: {
    label: 'Listening',
    metaphor: 'Ripples arriving at the shore. Rings close in on the core, which swells with the voice.',
    draw(s, sec) {
      const amp = (t: number) => Math.min(1, Math.max(0, 0.5 + 0.55 * Math.sin(t * 5.1) * Math.sin(t * 1.3 + 0.4) + 0.25 * Math.sin(t * 8.3 + 1) + 0.12 * Math.sin(t * 13.7 + 2)));
      const A = amp(sec), n = s.tiny ? 2 : s.tier === 'compact' ? 3 : 4;
      const orbs: Orb[] = s.tiny ? [] : Array.from({ length: s.pick(3, 5) }, (_, k) => {
        const r = (1.25 + 0.14 * k) * (1 - 0.07 * A), th = sec * (0.55 + 0.12 * k) + k * 1.3;
        return { p: view(onPlane(r * Math.cos(th), r * Math.sin(th), 0.25 * Math.sin(k * 2.1), k)), size: 0.06, a: 0.6 + 0.4 * A };
      });
      s.scene(orbs, () => {
        for (let k = 0; k < n; k++) {
          const f = fr(sec / 2.4 + k / n), R = 2.05 - 1.25 * f;
          const a = Math.sin(Math.PI * f) * (0.35 + 0.45 * amp(sec - f * 0.7));
          s.ring3(u => view([R * Math.cos(u * TAU), -0.05, R * Math.sin(u * TAU)]), s.tiny ? 32 : 80, a, s.tiny ? 1 : 1.2);
        }
        if (s.tiny) {
          s.flatRing(s.cx, s.cy, s.S * (0.32 + 0.22 * A), 0.6 + 0.4 * A);
          s.flatDot(s.cx, s.cy, s.lw * 0.9, 0.9);
        } else s.sphere(s.pick(FACES.f20, FACES.f80), sec * 0.2, 0.68, () => s.pick(0.2 + 0.14 * A, 0.11 + 0.1 * A), () => 0.45 + 0.55 * A);
      });
    },
  },

  /* CONNECTING — two moons finding each other: separate orbits fall into one shared dance, linked by beads. */
  connecting: {
    label: 'Connecting',
    metaphor: 'Two moons finding each other. Separate orbits fall into one shared dance, linked by beads.',
    draw(s, sec) {
      const P = 6, t = fr(sec / P), L = ss(0.22, 0.42, t) * (1 - ss(0.78, 0.94, t));
      const free = (a: number, e: number, inc: number, node: number, M: number) => { const [x, z] = kepler(a, e, M); return onPlane(x, z, inc, node); };
      const fa = free(1.55, 0.22, 0.55, 0.3, TAU * t + 0.4);
      const fb = free(1.45, 0.3, -0.6, 2.2, TAU * 2 * t + 2.6);
      const cth = TAU * t + 1.2, c = onPlane(1.45 * Math.cos(cth), 1.45 * Math.sin(cth), 0.3, 0);
      const ph = TAU * t * 3, d = onPlane(0.3 * Math.cos(ph), 0.3 * Math.sin(ph), 0.3, 0);
      const A = view(add(scl(fa, 1 - L), add(c, d), L)), B = view(add(scl(fb, 1 - L), add(c, scl(d, -1)), L));
      const toPair = norm(view(c));
      const orbs: Orb[] = [{ p: A, size: 0.072 }, { p: B, size: 0.072 }];
      if (s.tier === 'full') for (let k = 0; k < 3; k++) {
        const th = sec * (0.4 + 0.1 * k) + k * 2.1;
        orbs.push({ p: view(onPlane(1.95 * Math.cos(th), 1.95 * Math.sin(th), 0.15 * k - 0.2, k * 1.7)), size: 0.045, a: 0.4 });
      }
      s.scene(orbs, () => {
        if (s.tiny) s.flatRing(s.cx, s.cy, s.S * 0.5, 0.55 + 0.35 * L);
        else s.sphere(FACES.f20, sec * 0.2, 0.7,
          (_, v) => 0.26 + 0.08 * L * Math.max(0, dot(v, toPair)), (_, v) => 0.4 + 0.6 * L * Math.pow(Math.max(0, dot(v, toPair)), 2));
        if (L > 0.03) {                              // a chain of beads, not a line
          const nB = s.tiny ? 3 : s.pick(5, 7);
          for (let k = 1; k <= nB; k++) {
            const p = add(scl(A, 1 - k / (nB + 1)), B, k / (nB + 1)), q = s.P(p);
            s.flatDot(q[0], q[1], Math.max(s.lw * 0.7, s.S * 0.022 * q[3]), Math.sin((Math.PI * k) / (nB + 1)) * L * s.depthA(p[2], 0.3));
          }
        }
      });
    },
  },

  /* WEAVING — a shuttle through a loom: three threads pass over and under each other and leave a braid. */
  weaving: {
    label: 'Weaving',
    metaphor: 'A shuttle through a loom. Three threads pass over and under each other and leave a braid.',
    draw(s, sec) {
      const P = 5, yaw = sec * 0.22;
      const path = (t: number, k: number): Vec3 => { const u = TAU * (t / P + k / 3); return view([1.55 * Math.sin(u), 0.62 * Math.sin(2 * u + k * 0.9), 1.55 * Math.cos(u)], yaw); };
      const orbs: Orb[] = [0, 1, 2].map(k => ({
        p: path(sec, k), size: 0.075,
        trail: j => path(sec - j * (s.tiny ? 0.07 : 0.04), k), trailN: s.tiny ? 10 : s.pick(16, 26),
        trailA: s.tiny ? 0.6 : 0.26, trailW: s.lw * (s.tiny ? 0.9 : 1.3),
      }));
      s.scene(orbs, () => {
        if (s.tiny) s.flatDot(s.cx, s.cy, s.S * 0.18, 0.7);
        else s.sphere(FACES.f20, sec * 0.3, 0.55, () => 0.28, () => 0.55);
      });
    },
  },

  /* COMPOSING — a pen writing constellations: one orb sets circles down one by one, then the page clears. */
  composing: {
    label: 'Composing',
    metaphor: 'A pen writing constellations. One orb sets circles down one by one, then the page clears.',
    draw(s, sec) {
      const P = 8, t = fr(sec / P), yaw = sec * 0.18;
      const pts = s.tier === 'full' ? PEN48 : PEN10, N = pts.length;
      const idx = N * ss(0.02, 0.74, t), clear = 1 - ss(0.82, 0.97, t);
      const at = (j: number) => view(pts[Math.min(N - 1, Math.max(0, j))].c, yaw);
      const penAt = (x: number): Vec3 => {
        const i = Math.floor(x), f = x - i, e = f * f * (3 - 2 * f);
        return scl(norm(add(scl(at(i), 1 - e), at(i + 1), e)), 1.12 + 0.12 * Math.sin(Math.PI * f));
      };
      const penX = Math.min(N - 1, idx), moving = Math.abs(fr(idx) - 0.5) < 0.35 ? 1 : 0;
      const orbs: Orb[] = [{ p: penAt(penX), size: 0.07, a: clear, trail: k => penAt(Math.max(0, penX - k * 0.05)), trailN: 8, trailA: s.tiny ? 0 : 0.14 * moving * clear }];
      s.scene(orbs, () => {
        const list = pts.map((f, i) => ({ f, i, v: view(f.c, yaw) })).sort((a, b) => a.v[2] - b.v[2]);
        for (const { f, i, v } of list) {
          // a faint ghost of the whole constellation is always there, so the state never reads as empty;
          // the pen brings each circle to full strength, and "clearing" returns them to the ghost
          const g = ss(i, i + 1.2, idx) * clear, ghost = s.tiny ? 0.22 : 0.14;
          if (s.tier !== 'full' && v[2] < -0.2) continue;
          s.circle3(v, view(f.e1, yaw), view(f.e2, yaw), s.pick(0.3, 0.15) * (0.55 + 0.45 * g), (ghost + (1 - ghost) * g) * s.depthA(v[2]));
        }
      });
    },
  },

  /* BREATHING — a sleeping star: the whole system breathes in slowly (4 s), then out even more slowly (6 s). */
  breathing: {
    label: 'Idle',
    metaphor: 'A sleeping star. The whole system breathes in slowly, then out even more slowly.',
    draw(s, sec) {
      const P = 10, t = fr(sec / P), b = t < 0.42 ? ss(0, 0.4, t) : 1 - ss(0.44, 1, t);
      const orbs: Orb[] = Array.from({ length: s.tiny ? 2 : s.pick(3, 5) }, (_, k) => {
        const r = (s.tiny ? 1.35 + 0.35 * k : 1.3 + 0.13 * k) * (1 + 0.16 * b), th = sec * (0.18 + 0.05 * k) + k * 1.9;
        return { p: view(onPlane(r * Math.cos(th), r * Math.sin(th), 0.3 * Math.sin(k * 1.7), k * 0.9)), size: 0.06, a: 0.45 + 0.45 * b };
      });
      s.scene(orbs, () => {
        if (s.tiny) {
          s.flatRing(s.cx, s.cy, s.S * (0.78 + 0.14 * b), 0.45 + 0.45 * b);
          s.flatDot(s.cx, s.cy, s.S * (0.18 + 0.08 * b), 0.5 + 0.4 * b);
        } else s.sphere(s.pick(FACES.f20, FACES.f80), sec * 0.1, 0.92 + 0.12 * b, () => s.pick(0.2 + 0.1 * b, 0.1 + 0.07 * b), () => 0.35 + 0.45 * b);
      });
    },
  },
};

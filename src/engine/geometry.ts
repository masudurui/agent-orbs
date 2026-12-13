import { cross, norm, type Vec3 } from './math';

/** A circle lying on the unit sphere: centre c and two in-plane axes. */
export interface SurfaceFrame { c: Vec3; e1: Vec3; e2: Vec3 }

export const frameAt = (c: Vec3): SurfaceFrame => {
  const up: Vec3 = Math.abs(c[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = norm(cross(up, c));
  return { c, e1, e2: cross(c, e1) };
};

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_V: Vec3[] = ([
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI],
  [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
] as Vec3[]).map(norm);
const ICO_F: [number, number, number][] = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];

const faceFrames = (V: Vec3[], F: [number, number, number][]): SurfaceFrame[] =>
  F.map(f => frameAt(norm([0, 1, 2].map(i => V[f[0]][i] + V[f[1]][i] + V[f[2]][i]) as Vec3)));

/** The core sphere's circles: 20 icosahedron face circles, and 80 after one subdivision. */
export const FACES = (() => {
  const f20 = faceFrames(ICO_V, ICO_F);
  const V = ICO_V.slice();
  const cache = new Map<number, number>();
  const F2: [number, number, number][] = [];
  const mid = (a: number, b: number): number => {
    const k = Math.min(a, b) * 99 + Math.max(a, b);
    let i = cache.get(k);
    if (i === undefined) { V.push(norm(V[a].map((x, j) => x + V[b][j]) as Vec3)); i = V.length - 1; cache.set(k, i); }
    return i;
  };
  for (const [a, b, c] of ICO_F) {
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    F2.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
  }
  return { f20, f80: faceFrames(V, F2) };
})();

/** Fibonacci-spiral points on the sphere, in golden-angle order. */
export const fibonacciFrames = (n: number): SurfaceFrame[] =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return frameAt([r * Math.cos(a), y, r * Math.sin(a)]);
  });

export type Vec3 = [number, number, number];

export const TAU = Math.PI * 2;
export const ss = (a: number, b: number, x: number): number => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export const fr = (x: number): number => x - Math.floor(x);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

export const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const scl = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];

export const rotX = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
};
export const rotY = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};

/** Every state is seen from slightly above. */
export const VIEW_TILT = 0.38;
export const view = (p: Vec3, yaw = 0): Vec3 => rotX(rotY(p, yaw), VIEW_TILT);

/** The same angle as `to`, but the fewest whole turns away from `from` (no spinning on snaps). */
export const nearestTurn = (from: number, to: number): number => to + TAU * Math.round((from - to) / TAU);

/** A point on a circle/ellipse lying in a tilted plane (before the shared view tilt). */
export const onPlane = (x: number, z: number, inc: number, node: number): Vec3 => rotY(rotX([x, 0, z], inc), node);

/** Kepler orbit: semi-major a, eccentricity e, mean anomaly M → in-plane (x, z). Speeds up near periapsis. */
export const kepler = (a: number, e: number, M: number): [number, number] => {
  let E = M;
  for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return [a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E)];
};

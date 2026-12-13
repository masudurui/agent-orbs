/** The shared clock: one requestAnimationFrame loop drives every orb on the page. */
export interface Tickable { tick(now: number): void }

const subscribers = new Set<Tickable>();
let raf = 0;

const loop = (now: number): void => {
  raf = requestAnimationFrame(loop);
  subscribers.forEach(s => s.tick(now));
};

export const subscribe = (t: Tickable): (() => void) => {
  subscribers.add(t);
  if (!raf && typeof requestAnimationFrame !== 'undefined') raf = requestAnimationFrame(loop);
  return () => {
    subscribers.delete(t);
    if (!subscribers.size && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
};

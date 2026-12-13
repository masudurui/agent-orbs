/** Resolve any CSS colour (hex, rgb, hsl, oklch, named, …) to "r,g,b" by letting the browser paint one pixel. */
const cache = new Map<string, string>();
let probe: CanvasRenderingContext2D | null = null;

export const toRgbTriplet = (css: string, fallback = '255,255,255'): string => {
  const hit = cache.get(css);
  if (hit) return hit;
  if (typeof document === 'undefined') return fallback;
  if (!probe) {
    const c = document.createElement('canvas'); c.width = c.height = 1;
    probe = c.getContext('2d', { willReadFrequently: true });
  }
  if (!probe) return fallback;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#000'; probe.fillStyle = css;            // an invalid colour leaves #000 in place
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  const out = d[3] === 0 ? fallback : `${d[0]},${d[1]},${d[2]}`;
  if (cache.size > 64) cache.clear();
  cache.set(css, out);
  return out;
};

export const THEME_COLORS = { dark: '#f4f4f4', light: '#121212' } as const;

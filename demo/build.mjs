// Bundles demo/demo.tsx into one self-contained demo/index.html. 'agent-orbs' resolves to the built dist/.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';

const out = await build({
  entryPoints: ['demo/demo.tsx'],
  alias: { 'agent-orbs': './dist/index.js' },
  bundle: true, minify: true, write: false, format: 'iife', target: 'es2019',
  define: { 'process.env.NODE_ENV': '"production"' }, jsx: 'automatic',
});
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = `
:root { color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; background: #000; color: #e8e8e8; font: 13px/1.45 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
main { max-width: 1180px; margin: 0 auto; padding: 40px 20px 72px; display: grid; gap: 40px; }
header { text-align: center; } h1 { font-size: 16px; font-weight: 600; margin: 0 0 4px; } header p { color: #8a8a8a; margin: 0; }
code, pre { font: 12px/1.4 ui-monospace, "SF Mono", Menlo, monospace; }
.play { display: grid; justify-items: center; gap: 16px; }
.tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; padding: 3px; border: 1px solid #1a1a1a; border-radius: 999px; }
.tabs button, .controls button { all: unset; cursor: pointer; padding: 6px 12px; border-radius: 999px; color: #777; transition: color .2s, background-color .2s; }
.tabs button:hover { color: #bbb; } .tabs button[aria-pressed="true"] { color: #eee; background: #161616; }
.tabs button:focus-visible, .controls button:focus-visible { outline: 1px solid #555; }
.meta { color: #8a8a8a; margin: 0; text-align: center; max-width: 460px; min-height: 38px; } .meta b { color: #e8e8e8; font-weight: 500; }
.controls { display: flex; gap: 16px; align-items: center; color: #8a8a8a; } .controls button { border: 1px solid #222; color: #ccc; }
.code { margin: 0; padding: 8px 14px; border: 1px solid #1a1a1a; border-radius: 8px; color: #bdbdbd; }
.panels { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 12px; }
.panel { border-radius: 14px; padding: 16px; } .panel h2 { font-size: 12px; font-weight: 500; margin: 0 0 10px; opacity: .7; }
.panel.dark { background: #0b0b0b; color: #f2f2f2; border: 1px solid #1a1a1a; }
.panel.light { background: #f6f5f2; color: #151515; color-scheme: light; }
table { width: 100%; border-collapse: collapse; } th { text-align: left; font-weight: 500; opacity: .55; font-size: 11px; padding: 4px 6px; }
td { padding: 4px 6px; vertical-align: middle; } td:first-child { opacity: .7; }
.chip { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px 5px 7px; border: 1px solid currentColor; border-radius: 999px; font-size: 12px; }
.panel.dark .chip { border-color: #262626; } .panel.light .chip { border-color: #ddd9d2; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; }
figure { margin: 0; border: 1px solid #161616; border-radius: 14px; padding: 16px; display: grid; justify-items: center; gap: 10px; }
figcaption { display: grid; gap: 4px; text-align: center; } figcaption b { font-weight: 500; text-transform: capitalize; } figcaption span { color: #8a8a8a; }
`;
const html = ( `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>agent-orbs demo</title><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
writeFileSync('demo/index.html', html);
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', html); // GitHub Pages serves this folder
console.log('demo/index.html + docs/index.html', Math.round(js.length / 1024), 'KB js');

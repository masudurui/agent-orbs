// Bundles demo/demo.tsx into one self-contained page: demo/index.html and docs/index.html (GitHub Pages).
// 'agent-orbs' resolves to the built dist/, so the page uses the package exactly as an app would.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';

const out = await build({
  entryPoints: ['demo/demo.tsx'],
  alias: { 'agent-orbs': './dist/index.js' },
  bundle: true, minify: true, write: false, format: 'iife', target: 'es2019',
  define: { 'process.env.NODE_ENV': '"production"' }, jsx: 'automatic',
});
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');

const css = /* css */ `
:root { color-scheme: dark; --card: #0a0a0a; --line: #1a1a1a; --line-2: #262626; --text: #ececec; --muted: #8a8a8a; --faint: #5c5c5c;
  --ease: cubic-bezier(.22,1,.36,1); }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; } @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body { margin: 0; background: #000; color: var(--text); font: 14px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
a { color: inherit; text-decoration: none; } button, input { font: inherit; color: inherit; }
code, pre { font: 13px/1.6 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
:focus-visible { outline: 1.5px solid #6b6b6b; outline-offset: 2px; border-radius: 8px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.nav { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; height: 52px;
  padding: 0 max(20px, calc((100vw - 880px) / 2)); background: rgba(0,0,0,.72); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
.brand { display: inline-flex; align-items: center; gap: 8px; font-weight: 550; }
.gh { color: var(--muted); font-size: 13px; transition: color .2s; } .gh:hover { color: var(--text); }

main { max-width: 880px; margin: 0 auto; padding: 0 20px; }

.hero { display: grid; justify-items: center; text-align: center; gap: 10px; padding: 56px 0 24px; }
h1 { margin: 0; font-size: clamp(30px, 5vw, 48px); line-height: 1.05; letter-spacing: -.035em; font-weight: 600; text-wrap: balance; }
.lede { margin: 0 0 22px; color: var(--muted); font-size: 16px; text-wrap: balance; }

/* the stage: a live playground in the hero */
.stage { width: 100%; border-radius: 20px; border: 1px solid var(--line); background: var(--card); color: var(--text); text-align: left;
  transition: background-color .35s var(--ease), color .35s var(--ease), border-color .35s var(--ease); }
.stage.light { background: #f5f4f1; color: #141414; border-color: #e3e0da; color-scheme: light; --muted: #6d6a65; --line-2: #dcd8d1; }
.stage-bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 10px 10px 0; }
.stage-body { height: 340px; display: grid; place-items: center; padding: 20px; }
.seg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 999px; border: 1px solid var(--line-2); }
.seg-label { font-size: 12px; color: var(--muted); padding: 0 8px 0 9px; }
.seg button { height: 26px; min-width: 34px; padding: 0 10px; border-radius: 999px; border: 0; background: transparent; color: var(--muted); cursor: pointer;
  font-size: 12.5px; font-variant-numeric: tabular-nums; transition: color .2s, background-color .2s; }
.seg button:hover { color: inherit; }
.stage .seg button[aria-pressed="true"] { background: var(--text); color: #000; }
.stage.light .seg button[aria-pressed="true"] { background: #141414; color: #f5f4f1; }
.in-chat { width: min(420px, 100%); display: grid; gap: 14px; }
.msg { justify-self: end; margin: 0; max-width: 85%; padding: 9px 13px; border-radius: 14px 14px 4px 14px; background: rgba(127,127,127,.14); font-size: 13.5px; }
.status { margin: 0; display: inline-flex; align-items: center; gap: 9px; color: var(--muted); font-size: 13.5px; }
.in-header { display: flex; align-items: center; gap: 14px; }
.in-header div { display: grid; gap: 2px; } .in-header b { font-weight: 550; font-size: 15px; } .in-header span { color: var(--muted); font-size: 13.5px; }
.in-empty { display: grid; justify-items: center; gap: 4px; }
.in-empty span { color: var(--muted); font-size: 13px; animation: fadeUp .45s var(--ease); }
.sub { margin: -10px 0 18px; color: var(--muted); font-size: 13px; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 6px; }
.btn { display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 18px; border-radius: 999px; border: 1px solid var(--line-2);
  background: var(--card); cursor: pointer; font-size: 14px; transition: background-color .2s, border-color .2s, transform .15s var(--ease); }
.btn:hover { background: #141414; border-color: #333; } .btn:active { transform: scale(.98); }
.btn.primary { background: var(--text); color: #000; border-color: var(--text); font-weight: 550; } .btn.primary:hover { background: #fff; }
.btn:disabled { opacity: .6; cursor: default; }
.code-line { margin-top: 10px; display: flex; align-items: center; gap: 8px; max-width: 100%; height: 40px; padding: 0 6px 0 16px; border-radius: 999px;
  border: 1px solid var(--line-2); background: var(--card); }
.code-line code { white-space: nowrap; overflow-x: auto; scrollbar-width: none; color: #d6d6d6; }
.copy { flex: none; height: 28px; padding: 0 10px; border: 0; border-radius: 999px; background: transparent; color: var(--muted); cursor: pointer;
  font-size: 12px; transition: color .2s, background-color .2s; }
.copy:hover { color: var(--text); background: #161616; } .copy.done { color: var(--text); }

.block { padding: 72px 0 8px; opacity: 0; transform: translateY(12px); transition: opacity .7s var(--ease), transform .7s var(--ease); }
.block.in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .block { opacity: 1; transform: none; transition: none; } }
h2 { margin: 0 0 18px; font-size: 20px; letter-spacing: -.02em; font-weight: 600; }

.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.card { display: grid; justify-items: center; align-content: center; gap: 6px; padding: 14px 10px 16px; aspect-ratio: 1; border-radius: 16px;
  border: 1px solid var(--line); background: var(--card); cursor: pointer; transition: border-color .25s, background-color .25s, transform .2s var(--ease); }
.card:hover { border-color: #2c2c2c; background: #0d0d0d; } .card:active { transform: scale(.985); }
.card.on { border-color: #4a4a4a; }
.pill { display: inline-flex; align-items: center; gap: 7px; height: 28px; padding: 0 11px 0 7px; border-radius: 999px; border: 1px solid var(--line-2);
  background: #0c0c0c; color: #cfcfcf; font-size: 12.5px; }
@media (max-width: 720px) { .grid { grid-template-columns: repeat(2, 1fr); } }

.codebox { border-radius: 14px; border: 1px solid var(--line); background: var(--card); overflow: hidden; }
.bar .seg { border: 0; padding: 0; gap: 4px; }
.bar { display: flex; justify-content: space-between; align-items: center; padding: 7px 8px; border-bottom: 1px solid var(--line); }
.seg button { height: 28px; padding: 0 11px; border-radius: 999px; border: 1px solid transparent; background: transparent; color: var(--muted); cursor: pointer; font-size: 12.5px; transition: color .2s, background-color .2s; }
.seg button:hover { color: var(--text); } .seg button[aria-pressed="true"] { background: #1a1a1a; color: var(--text); border-color: var(--line-2); }
.codebox pre { margin: 0; padding: 16px 18px; overflow-x: auto; color: #e2e2e2; } .dim { color: #8f8f8f; }
.facts { margin: 14px 0 0; color: var(--muted); font-size: 13px; }

.notify { text-align: center; padding: 96px 0 88px; display: grid; justify-items: center; gap: 4px; }
.notify h2 { font-size: clamp(22px, 3vw, 28px); margin: 0; text-wrap: balance; } .notify > p { margin: 0 0 18px; color: var(--muted); }
.signup { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; width: 100%; max-width: 420px; }
.signup input { flex: 1 1 220px; height: 40px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--card); outline: none;
  transition: border-color .2s; }
.signup input::placeholder { color: var(--faint); } .signup input:focus { border-color: #4a4a4a; }
.ok { color: var(--text); margin: 0; min-height: 40px; display: grid; place-items: center; }
.fine { margin: 12px 0 0 !important; color: var(--faint) !important; font-size: 12.5px; } .err { flex-basis: 100%; margin: 4px 0 0; color: #e8a0a0; font-size: 13px; }

.foot { max-width: 880px; margin: 0 auto; padding: 24px 20px 36px; display: flex; justify-content: space-between; color: var(--faint); font-size: 12.5px; border-top: 1px solid #111; }
.foot a { color: var(--muted); } .foot a:hover { color: var(--text); }
@keyframes fadeUp { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
`;

const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>agent-orbs: status orbs for AI agents</title>
<meta name="description" content="Eight animated status states for AI agent UIs, in one orbital language. React and vanilla JS. ~9 KB, MIT.">
<meta property="og:title" content="agent-orbs"><meta property="og:description" content="Status orbs for AI agents. Eight states of motion. Free and MIT.">
<meta name="theme-color" content="#000000">`;
const html = `<!DOCTYPE html><html lang="en"><head>${head}<style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
writeFileSync('demo/index.html', html);
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', html); // GitHub Pages serves this folder
console.log('demo/index.html + docs/index.html', Math.round(js.length / 1024), 'KB js');

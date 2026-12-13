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
/* tokens sampled from Joy's Macro dashboard */
:root { color-scheme: dark;
  --bg: #0d0d0e; --panel: #1e1e20; --surface: #202022; --raised: #242426; --control: #28282a; --edge: #2c2c2e; --edge-hi: #38383a; --dash: #2a2a2c;
  --text: #f4f4f5; --soft: #d4d4d6; --muted: #8d8d8f; --faint: #5f5f64;
  --accent: #ff9f1c; --accent-bg: #3f2504; --accent-edge: #5a3407;
  --ease: cubic-bezier(.22,1,.36,1); --w: 1120px;
  --noise: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .075 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  --noise-card: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .085 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 72px; } @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body { margin: 0; background: var(--noise) 0 0 / 180px repeat fixed, var(--bg); color: var(--text); font: 15px/1.55 Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
/* film grain over the whole page, like the Macro background */
a { color: inherit; text-decoration: none; } button { font: inherit; color: inherit; }
code, pre { font: 13px/1.65 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
:focus-visible { outline: 1.5px solid #8a8a90; outline-offset: 2px; }

/* sections divided by the sidebar's dashed rule */
.band { border-top: 1px dashed var(--dash); }
.band.first { border-top: 0; }
.wrap { max-width: var(--w); margin: 0 auto; padding: 80px 40px; }
@media (max-width: 720px) { .wrap { padding: 56px 18px; } }
.mono-label { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; font-size: 13.5px; color: var(--faint); }
.ctl-label { font-size: 13px; color: var(--faint); }
h2 { margin: 0 0 32px; font-size: clamp(26px, 3vw, 34px); line-height: 1.15; letter-spacing: -.02em; font-weight: 500; text-wrap: balance; }

/* nav */
.nav { position: sticky; top: 0; z-index: 10; background: var(--noise) 0 0 / 180px repeat, var(--bg); background-attachment: fixed; border-bottom: 1px dashed var(--dash); }
.nav-in { padding: 0 40px; height: 64px; display: flex; align-items: center; justify-content: space-between; }
@media (max-width: 720px) { .nav-in { padding: 0 18px; } }
.brand { display: inline-flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 500; letter-spacing: -.01em; }
.nav-links { display: flex; align-items: center; gap: 6px; font-size: 14.5px; color: var(--muted); }
.nav-links > a:not(.btn) { padding: 7px 12px; border-radius: 9px; transition: color .2s, background-color .2s; }
.nav-links > a:not(.btn):hover { color: var(--text); background: var(--raised); }
.nav-links .btn { margin-left: 6px; }
@media (max-width: 680px) { .nav-links > a:not(.btn) { display: none; } }

/* buttons */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 40px; padding: 0 16px; border-radius: 10px; cursor: pointer; border: 0;
  font-size: 14.5px; font-weight: 500; color: var(--soft); background: var(--raised);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.07), inset 0 0 0 1px var(--edge), 0 1px 2px rgba(0,0,0,.4); transition: background-color .2s, color .2s, transform .15s var(--ease); }
.btn:hover { background: #2a2a2c; color: var(--text); } .btn:active { transform: translateY(1px); }
.btn.primary { color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.25); background: linear-gradient(180deg, #4d4d53, #34343a);
  box-shadow: inset 0 1px 0 #616167, 0 0 0 1px #121214, 0 1px 2px rgba(0,0,0,.45); }
.btn.primary:hover { filter: brightness(1.08); background: linear-gradient(180deg, #4d4d53, #34343a); color: #fff; }
.btn.small { height: 34px; padding: 0 13px; font-size: 13.5px; }
.btn.ghost { background: transparent; color: var(--muted); box-shadow: inset 0 0 0 1px var(--edge); }
.btn.ghost:hover { background: var(--raised); color: var(--text); }
.copy { flex: none; height: 30px; padding: 0 11px; border: 0; border-radius: 8px; cursor: pointer; font-size: 12.5px; font-weight: 500; color: var(--muted); background: var(--control);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.06), inset 0 0 0 1px var(--edge); transition: color .2s; }
.copy { display: inline-flex; align-items: center; gap: 5px; }
.copy svg { width: 13px; height: 13px; }
.copy:hover { color: var(--text); }
.copy.done { color: #fff; background: linear-gradient(180deg, #4d4d53, #34343a); box-shadow: inset 0 1px 0 #616167, 0 0 0 1px #121214; }
.nav-links .btn.ghost svg { width: 14px; height: 14px; }

/* tabs and chips: the sidebar's selected row */
.tabs, .chips { display: flex; flex-wrap: wrap; gap: 6px; }
.tabs { border: 0; }
/* every option reads as a button: raised grey; the chosen one is the light grey button */
.tabs button, .chip { height: 34px; padding: 0 13px; border: 0; border-radius: 9px; cursor: pointer; font-size: 14px; font-weight: 500; color: var(--soft); background: #26262a;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 0 0 1px #313135, 0 1px 2px rgba(0,0,0,.45); transition: color .2s, background-color .2s, transform .15s var(--ease); }
.tabs button:hover, .chip:hover { color: var(--text); background: #2d2d31; }
.tabs button:active, .chip:active { transform: translateY(1px); }
.tabs button[aria-selected="true"], .chip.on { color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.25); background: linear-gradient(180deg, #4d4d53, #34343a);
  box-shadow: inset 0 1px 0 #616167, 0 0 0 1px #121214, 0 1px 2px rgba(0,0,0,.45); }
.chip { font-size: 13.5px; height: 32px; }

/* panels */
.card, .pg-panel, .pg-stage { border-radius: 18px; box-shadow: inset 0 1px 0 rgba(255,255,255,.03);
  /* card: dark, low opacity, with a light grain of its own */
  background: var(--noise-card) 0 0 / 160px repeat, rgba(0,0,0,.28); }

/* 01 masonry */
.masonry { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start; }
.col { display: grid; gap: 14px; }
.card { position: relative; width: 100%; display: grid; place-items: center; border: 0; cursor: pointer; overflow: hidden; }
.card-tag { position: absolute; top: 18px; left: 20px; font-size: 13px; color: var(--faint); text-transform: capitalize; }
.card-foot { position: absolute; left: 20px; right: 20px; bottom: 16px; font-size: 13px; color: var(--faint); text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pill { display: inline-flex; align-items: center; gap: 10px; height: 42px; padding: 0 20px 0 13px; border-radius: 999px; white-space: nowrap; font-size: 14px;
  background: linear-gradient(180deg, #2c2c2f 0%, #19191b 48%, #0f0f10 100%); border: 1px solid #0b0b0c;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 10px 24px -10px rgba(0,0,0,.7); }
.pill-text { background: linear-gradient(180deg, #f2f2f3 0%, #acacb2 55%, #818187 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.pill.big { height: 76px; gap: 16px; padding: 0 34px 0 22px; font-size: 24px; letter-spacing: -.02em; }
@media (max-width: 760px) { .masonry { grid-template-columns: 1fr; } .card { height: auto !important; min-height: 220px; } .card.k-orb { min-height: 340px; } .pill.big { height: 58px; font-size: 17px; } }

.reveal { opacity: 0; transform: translateY(14px); transition: opacity .8s var(--ease), transform .8s var(--ease); }
.reveal.in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } }

/* 02 playground */
.pg { display: grid; grid-template-columns: 1fr 270px; gap: 14px; }
.pg-stage { min-height: 540px; display: grid; place-items: center; padding: 28px; transition: background-color .35s var(--ease); }
.pg-stage.light { background: #f4f3f0 !important; color: #161616; color-scheme: light; box-shadow: inset 0 0 0 1px #dedbd5; --muted: #6b6965; --faint: #8c8984; }
.pg-panel { padding: 20px 16px; display: grid; align-content: start; gap: 20px; }
.ctl { display: grid; gap: 8px; }
.pg-note { margin: 2px 0 0; padding-top: 4px; color: var(--faint); font-size: 13px; line-height: 1.5; }

.mc { width: min(580px, 100%); display: grid; gap: 14px; }
.mc-agent { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; font-size: 14.5px; }
.mc-avatar { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; font-size: 10.5px; font-weight: 600; color: var(--muted); background: var(--control); box-shadow: inset 0 1px 0 rgba(255,255,255,.07), inset 0 0 0 1px var(--edge); }
.mc-name { font-weight: 500; } .mc-dot { color: var(--faint); } .mc-role { color: var(--muted); }
.mc-card { display: grid; grid-template-rows: 1fr auto; height: 410px; padding: 12px; border-radius: 28px; background: #131314; box-shadow: 0 0 0 1px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.03); }
.mc-body { padding: 8px 8px 16px; display: grid; align-content: start; gap: 18px; min-height: 0; }
.mc[data-size="160"] .mc-body { align-content: stretch; }
.mc-empty { height: 100%; display: grid; place-content: center; justify-items: center; gap: 6px; }
.mc-empty span, .agent-status span { animation: fadeUp .45s var(--ease); }
.mc-empty span { color: var(--muted); font-size: 14px; }
.bubble { justify-self: end; margin: 0; padding: 10px 16px; border-radius: 18px; font-size: 14.5px; color: var(--text); max-width: 85%; background: var(--raised); box-shadow: inset 0 1px 0 rgba(255,255,255,.06), inset 0 0 0 1px var(--edge); }
.agent-status { margin: 0; display: inline-flex; align-items: center; gap: 10px; color: var(--muted); font-size: 14.5px; }
/* the composer: "Ask Macro, mention anything" */
.mc-input { display: grid; gap: 22px; padding: 16px 12px 12px; border-radius: 24px; background: var(--surface);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), inset 0 0 0 1px #29292b, 0 8px 24px -12px rgba(0,0,0,.6); }
.mc-ph { padding: 0 8px; color: var(--muted); font-size: 15px; }
.mc-row { display: flex; align-items: center; justify-content: space-between; }
.mc-right { display: flex; align-items: center; gap: 8px; }
.mc-round { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; color: var(--soft); font-size: 16px; background: var(--control);
  box-shadow: inset 0 1px 0 var(--edge-hi), inset 0 0 0 1px #2e2e30, 0 1px 3px rgba(0,0,0,.45); }
.mc-pill { display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 14px 0 16px; border-radius: 999px; color: var(--muted); font-size: 14px; background: var(--control);
  box-shadow: inset 0 1px 0 var(--edge-hi), inset 0 0 0 1px #2e2e30, 0 1px 3px rgba(0,0,0,.45); }
.mc-pill i { font-style: normal; font-size: 11px; transform: translateY(-2px); }
.pg-stage.light .mc-card { background: #fff; box-shadow: inset 0 0 0 1px #e2dfd9; }
.pg-stage.light .mc-input { background: #f3f2ee; box-shadow: inset 0 0 0 1px #e0ddd6; }
.pg-stage.light .mc-round, .pg-stage.light .mc-pill, .pg-stage.light .mc-avatar, .pg-stage.light .bubble { color: #3a3936; background: #e9e7e2; box-shadow: inset 0 0 0 1px #d8d4cd; }
.pg-stage.light .mc-name, .pg-stage.light .bubble { color: #161616; }
.in-chat, .in-header, .in-empty { display: none; }

.pg-code, .panel { position: relative; border-radius: 18px; background: var(--surface); box-shadow: inset 0 1px 0 rgba(255,255,255,.04), inset 0 0 0 1px #29292b; }
.pg-code { margin-top: 14px; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 20px 14px 20px 22px; }
.pg-code pre, .panel pre { margin: 0; overflow-x: auto; color: #e9e9ec; scrollbar-width: none; }
@media (max-width: 860px) { .pg { grid-template-columns: 1fr; } .pg-stage { min-height: 0; padding: 16px; } .mc-card { height: 380px; } }

/* 03 install */
.sec-tabs { margin-bottom: 16px; }
.panel { margin-bottom: 12px; overflow: hidden; }
.panel-head { display: flex; justify-content: space-between; align-items: center; padding: 10px 10px 0 22px; font-size: 13px; color: var(--faint); }
.panel pre { padding: 10px 22px 20px; }
.facts { margin: 22px 0 0; display: flex; flex-wrap: wrap; gap: 8px; }
.facts span { padding: 6px 12px; border-radius: 9px; color: var(--muted); font-size: 13px; background: var(--panel); }

.foot { border-top: 1px dashed var(--dash); }
.foot-wrap { padding-top: 40px; padding-bottom: 40px; display: grid; gap: 36px; }
.signup-row { display: flex; align-items: center; justify-content: space-between; gap: 24px 40px; flex-wrap: wrap; }
.signup-title { margin: 0; font-size: 16px; font-weight: 500; color: var(--text); }
.signup-fine { margin: 4px 0 0; font-size: 13px; color: var(--faint); }
.signup { flex: 0 1 400px; display: flex; align-items: center; gap: 8px; height: 52px; padding: 0 7px 0 16px; border-radius: 999px; background: var(--surface);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), inset 0 0 0 1px #29292b; }
.signup:focus-within { box-shadow: inset 0 1px 0 rgba(255,255,255,.05), inset 0 0 0 1px #3a3a3e; }
.signup input { flex: 1; min-width: 0; height: 100%; border: 0; outline: none; background: transparent; color: var(--text); font: inherit; font-size: 15px; }
.signup input::placeholder { color: var(--muted); }
.signup .mc-go { width: 38px; height: 38px; }
.signup-ok { margin: 0; display: inline-flex; align-items: center; gap: 8px; color: var(--soft); font-size: 14.5px; }
.signup-ok svg { width: 15px; height: 15px; }
@media (max-width: 640px) { .signup { flex-basis: 100%; } }
.foot-in { padding-top: 20px; border-top: 1px dashed var(--dash); display: flex; justify-content: space-between; color: var(--faint); font-size: 13px; }
.foot a { color: var(--muted); } .foot a:hover { color: var(--text); }
/* live playground chat */
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.mc-body { overflow-y: auto; scrollbar-width: none; scroll-behavior: smooth; }
.mc-reply { justify-self: start; margin: 0; max-width: 92%; color: var(--soft); font-size: 14.5px; line-height: 1.6; animation: fadeUp .35s var(--ease); }
.pg-stage.light .mc-reply { color: #2a2926; }
.mc-thinking { justify-self: center; display: grid; justify-items: center; gap: 4px; padding: 4px 0; }
.mc-thinking span { color: var(--muted); font-size: 14px; animation: fadeUp .45s var(--ease); }
.mc-caret { display: inline-block; width: 7px; height: 14px; margin-left: 3px; vertical-align: -2px; border-radius: 2px; background: var(--muted); animation: blink 1s steps(2) infinite; }
.mc-field { display: block; width: 100%; resize: none; border: 0; outline: none; background: transparent; font: inherit; font-size: 15px; color: var(--text); line-height: 1.5; padding: 0 8px; }
.mc-field::placeholder { color: var(--muted); }
.pg-stage.light .mc-field { color: #161616; }
.pg-stage.light .mc-field::placeholder { color: #8c8984; }
.mc-input:focus-within { box-shadow: inset 0 1px 0 rgba(255,255,255,.05), inset 0 0 0 1px #3a3a3e, 0 8px 24px -12px rgba(0,0,0,.6); }
.mc-go { border: 0; padding: 0; cursor: pointer; font: inherit; font-size: 16px; transition: filter .2s, opacity .2s, transform .15s var(--ease); }
.mc-go:not(:disabled) { color: #fff; background: linear-gradient(180deg, #4d4d53, #34343a); box-shadow: inset 0 1px 0 #616167, 0 0 0 1px #121214, 0 1px 3px rgba(0,0,0,.45); }
.mc-go:not(:disabled):hover { filter: brightness(1.1); } .mc-go:not(:disabled):active { transform: translateY(1px); }
.mc-go:disabled { cursor: default; opacity: .55; }
/* icons inside the round buttons */
.mc-round svg { display: block; }
.mc-round { padding: 0; line-height: 0; }
@keyframes blink { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .mc-caret { animation: none; } .mc-body { scroll-behavior: auto; } }
@keyframes fadeUp { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
`;

const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>agent-orbs: status orbs for AI agents</title>
<meta name="description" content="Eight animated status states for AI agent UIs, in one orbital language. React and vanilla JS. ~9 KB, MIT.">
<meta property="og:title" content="agent-orbs"><meta property="og:description" content="Status orbs for AI agents. Eight states of motion. Free and MIT.">
<meta name="theme-color" content="#161618">`;
const html = `<!DOCTYPE html><html lang="en"><head>${head}<style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
writeFileSync('demo/index.html', html);
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', html); // GitHub Pages serves this folder
console.log('demo/index.html + docs/index.html', Math.round(js.length / 1024), 'KB js');

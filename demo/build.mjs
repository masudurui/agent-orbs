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
:root { color-scheme: dark; --bg: #0b0b0b; --card: #141414; --card-2: #181818; --line: #1f1f1f; --line-2: #2a2a2a;
  --text: #ededed; --muted: #8d8d8d; --faint: #5f5f5f; --ease: cubic-bezier(.22,1,.36,1); --w: 1120px; }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; scroll-padding-top: 64px; } @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body { margin: 0; background: var(--bg); color: var(--text); font: 14px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
a { color: inherit; text-decoration: none; } button, input { font: inherit; color: inherit; }
code, pre { font: 13px/1.6 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
:focus-visible { outline: 1.5px solid #6b6b6b; outline-offset: 2px; border-radius: 10px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.nav { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; height: 56px;
  padding: 0 max(20px, calc((100vw - var(--w)) / 2)); background: rgba(11,11,11,.78); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid #151515; }
.brand { display: inline-flex; align-items: center; gap: 8px; font-weight: 550; }
.nav-links { display: flex; gap: 22px; font-size: 13px; color: var(--muted); } .nav-links a { transition: color .2s; } .nav-links a:hover, .nav-links .gh { color: var(--text); }
@media (max-width: 600px) { .nav-links a:not(.gh) { display: none; } }

main { max-width: var(--w); margin: 0 auto; padding: 0 20px; }

/* title */
.title { padding: 56px 0 28px; display: grid; gap: 10px; justify-items: start; }
.title-icon { width: 52px; height: 52px; border-radius: 14px; background: var(--card); border: 1px solid var(--line-2); display: grid; place-items: center; margin-bottom: 6px; }
h1 { margin: 0; font-size: clamp(32px, 4.6vw, 44px); line-height: 1.05; letter-spacing: -.03em; font-weight: 600; }
.lede { margin: 0 0 12px; color: var(--muted); font-size: 16px; max-width: 560px; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.install-pill { display: inline-flex; align-items: center; gap: 4px; height: 40px; padding: 0 6px 0 16px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--card); }
.install-pill code::before { content: "$ "; color: var(--faint); }
/* buttons: #262626, no white. Primary = solid with a soft top highlight; secondary = outlined, darker. */
.btn { display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 18px; border-radius: 999px;
  border: 1px solid #262626; background: #141414; color: #d6d6d6; cursor: pointer; font-size: 14px;
  transition: background-color .2s, border-color .2s, color .2s, transform .15s var(--ease); }
.btn:hover { background: #1c1c1c; border-color: #303030; color: var(--text); } .btn:active { transform: scale(.98); }
.btn.primary { background: #262626; border-color: #2f2f2f; color: var(--text); font-weight: 550;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), 0 1px 2px rgba(0,0,0,.4); }
.btn.primary:hover { background: #2e2e2e; border-color: #383838; }
.copy { flex: none; height: 28px; padding: 0 10px; border: 0; border-radius: 999px; background: transparent; color: var(--muted); cursor: pointer; font-size: 12px; transition: color .2s, background-color .2s; }
.copy:hover { color: var(--text); background: #1e1e1e; } .copy.done { color: var(--text); }

/* masonry: two fixed columns, mixed card heights */
.masonry { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start; }
.col { display: grid; gap: 14px; }
.card { position: relative; width: 100%; display: grid; place-items: center; border-radius: 22px; border: 1px solid var(--line);
  background: radial-gradient(90% 70% at 50% 45%, #1a1a1a 0%, var(--card) 70%); cursor: pointer; overflow: hidden;
  transition: border-color .3s, transform .35s var(--ease); }
.card:hover { border-color: #303030; } .card:active { transform: scale(.995); } .card.on { border-color: #444; }
.pill { display: inline-flex; align-items: center; gap: 10px; height: 42px; padding: 0 20px 0 13px; border-radius: 999px; white-space: nowrap;
  font-size: 14px; letter-spacing: -.005em;
  /* the glossy capsule: lit from above, dark at the base, a hairline highlight on the top edge */
  background: linear-gradient(180deg, #2c2c2c 0%, #161616 46%, #060606 100%);
  border: 1px solid #000;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), inset 0 -1px 0 rgba(255,255,255,.035),
              0 0 0 1px rgba(255,255,255,.04), 0 10px 28px -8px rgba(0,0,0,.7); }
.pill-text { background: linear-gradient(180deg, #f0f0f0 0%, #a9a9a9 55%, #7d7d7d 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.pill.big { height: 76px; gap: 16px; padding: 0 34px 0 22px; font-size: 24px; letter-spacing: -.02em; }
.card-foot { position: absolute; left: 18px; right: 18px; bottom: 16px; display: flex; gap: 10px; align-items: baseline; font-size: 13px; text-align: left; }
.card-foot b { font-weight: 550; } .card-foot span { color: var(--muted); opacity: 0; transform: translateY(3px); transition: opacity .25s, transform .3s var(--ease);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card:hover .card-foot span, .card:focus-visible .card-foot span { opacity: 1; transform: none; }
@media (max-width: 760px) {
  .masonry { grid-template-columns: 1fr; }
  .card { height: auto !important; min-height: 220px; aspect-ratio: auto; }
  .card.k-orb { min-height: 340px; } .pill.big { height: 54px; font-size: 16px; }
}

/* reveal */
.reveal { opacity: 0; transform: translateY(14px); transition: opacity .8s var(--ease), transform .8s var(--ease); }
.reveal.in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } }

.section { padding: 96px 0 0; }
h2 { margin: 0 0 18px; font-size: 22px; letter-spacing: -.02em; font-weight: 600; }

/* playground */
.stage { border-radius: 22px; border: 1px solid var(--line); background: var(--card); color: var(--text); transition: background-color .35s var(--ease), color .35s var(--ease), border-color .35s; }
.stage.light { background: #f5f4f1; color: #141414; border-color: #e3e0da; color-scheme: light; --muted: #6d6a65; --line-2: #d9d5ce; }
.stage-bar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 12px 12px 0; }
.stage-body { height: 380px; display: grid; place-items: center; padding: 20px; }
.stage-states { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; padding: 0 12px 16px; }
.stage-states button { height: 30px; padding: 0 12px; border-radius: 999px; border: 1px solid var(--line-2); background: transparent; color: var(--muted); cursor: pointer;
  font-size: 12.5px; transition: color .2s, background-color .2s; }
.stage-states button:hover { color: inherit; }
.stage-states button[aria-pressed="true"], .stage .seg button[aria-pressed="true"] { background: #262626; color: var(--text); border-color: #333;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.07); }
.stage.light .stage-states button[aria-pressed="true"], .stage.light .seg button[aria-pressed="true"] { background: #141414; color: #f5f4f1; border-color: #141414; }
.seg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 999px; border: 1px solid var(--line-2); }
.seg-label { font-size: 12px; color: var(--muted); padding: 0 8px 0 9px; }
.seg button { height: 26px; min-width: 34px; padding: 0 10px; border-radius: 999px; border: 0; background: transparent; color: var(--muted); cursor: pointer;
  font-size: 12.5px; font-variant-numeric: tabular-nums; transition: color .2s, background-color .2s; }
.seg button:hover { color: inherit; }
.in-chat { width: min(440px, 100%); display: grid; gap: 14px; }
.msg { justify-self: end; margin: 0; max-width: 85%; padding: 9px 13px; border-radius: 14px 14px 4px 14px; background: rgba(127,127,127,.15); font-size: 13.5px; }
.status { margin: 0; display: inline-flex; align-items: center; gap: 9px; color: var(--muted); font-size: 13.5px; }
.in-header { display: flex; align-items: center; gap: 14px; }
.in-header div { display: grid; gap: 2px; } .in-header b { font-weight: 550; font-size: 15px; } .in-header span { color: var(--muted); font-size: 13.5px; }
.in-empty { display: grid; justify-items: center; gap: 4px; } .in-empty span { color: var(--muted); font-size: 13px; animation: fadeUp .45s var(--ease); }
.code-line { margin-top: 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; height: 46px; padding: 0 8px 0 18px;
  border-radius: 14px; border: 1px solid var(--line); background: var(--card); }
.code-line code { white-space: nowrap; overflow-x: auto; scrollbar-width: none; color: #dedede; min-width: 0; }

/* install */
.sec-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; }
.sec-head h2 { margin: 0; }
.tabs { display: inline-flex; gap: 2px; padding: 3px; border-radius: 999px; background: #161616; border: 1px solid var(--line); }
.tabs button { height: 28px; padding: 0 12px; border-radius: 999px; border: 0; background: transparent; color: var(--muted); cursor: pointer; font-size: 12.5px; transition: color .2s, background-color .2s; }
.tabs button:hover { color: var(--text); } .tabs button[aria-pressed="true"] { background: #262626; color: var(--text); box-shadow: inset 0 1px 0 rgba(255,255,255,.07); }
.panel { border-radius: 14px; border: 1px solid var(--line); background: var(--card); overflow: hidden; margin-bottom: 12px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 8px 8px 16px; border-bottom: 1px solid var(--line);
  font-size: 12.5px; color: var(--muted); }
.panel pre { margin: 0; padding: 16px 18px; overflow-x: auto; color: #e6e6e6; }
.facts { margin: 14px 0 0; color: var(--muted); font-size: 13px; }

/* notify */
.notify { text-align: center; padding: 120px 0 100px; display: grid; justify-items: center; gap: 4px; }
.notify h2 { font-size: clamp(24px, 3vw, 30px); margin: 4px 0 0; text-wrap: balance; } .notify > p { margin: 0 0 18px; color: var(--muted); }
.signup { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; width: 100%; max-width: 440px; }
.signup input { flex: 1 1 220px; height: 42px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--card); outline: none; transition: border-color .2s; }
.signup input::placeholder { color: var(--faint); } .signup input:focus { border-color: #4a4a4a; }
.ok { color: var(--text); margin: 0; min-height: 42px; display: grid; place-items: center; }
.fine { margin: 12px 0 0 !important; color: var(--faint) !important; font-size: 12.5px; }

.foot { max-width: var(--w); margin: 0 auto; padding: 24px 20px 36px; display: flex; justify-content: space-between; color: var(--faint); font-size: 12.5px; border-top: 1px solid #171717; }
.foot a { color: var(--muted); } .foot a:hover { color: var(--text); }
@keyframes fadeUp { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
`;

const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>agent-orbs: status orbs for AI agents</title>
<meta name="description" content="Eight animated status states for AI agent UIs, in one orbital language. React and vanilla JS. ~9 KB, MIT.">
<meta property="og:title" content="agent-orbs"><meta property="og:description" content="Status orbs for AI agents. Eight states of motion. Free and MIT.">
<meta name="theme-color" content="#0b0b0b">`;
const html = `<!DOCTYPE html><html lang="en"><head>${head}<style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
writeFileSync('demo/index.html', html);
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', html); // GitHub Pages serves this folder
console.log('demo/index.html + docs/index.html', Math.round(js.length / 1024), 'KB js');

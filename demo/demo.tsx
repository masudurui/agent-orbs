import * as React from 'react';
import { createRoot } from 'react-dom/client';
// The demo imports the package by name, exactly as an app would (resolved to ../dist by demo/build.mjs).
import { AgentOrb, AGENT_ORB_STATES, AGENT_ORB_STATE_INFO, type AgentOrbState } from 'agent-orbs';

/** Buttondown embed endpoint for the release list. */
const WAITLIST_ACTION = 'https://buttondown.com/api/emails/embed-subscribe/masudur';
const REPO_URL = 'https://github.com/masudurui/agent-orbs';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const CHIP: Record<AgentOrbState, string> = {
  working: 'Working…', searching: 'Searching 14 sources…', solving: 'Solving…', listening: 'Listening…',
  connecting: 'Connecting…', weaving: 'Running 3 tools…', composing: 'Writing…', breathing: 'Ready',
};

const AGENT_PROMPT = `Add agent status orbs to this app with the \`agent-orbs\` package (MIT).
1. Install: npm i agent-orbs
2. import { AgentOrb } from 'agent-orbs'
3. Replace the app's agent loading indicators ("Thinking…", spinners, tool-call rows, idle state) with
   <AgentOrb state={...} size={24} /> inline, left of the status text. Use 48–64 in headers, 160 for empty states.
4. Map activity → state: thinking → working · search/retrieval → searching · reasoning → solving · voice → listening ·
   auth/connecting tools → connecting · multi-step tools → weaving · streaming a reply → composing · idle → breathing.
5. Keep theme="auto" (follows text colour) and keep the status text visible next to the orb.`;

/** Copy to the clipboard, with a fallback for browsers that block the Clipboard API, and always confirm. */
function writeClipboard(text: string): Promise<void> {
  const fallback = () => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove();
    return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
  };
  return navigator.clipboard?.writeText ? navigator.clipboard.writeText(text).catch(fallback) : fallback();
}
function useCopy(): [string | null, (key: string, text: string) => void] {
  const [copied, setCopied] = React.useState<string | null>(null);
  const timer = React.useRef<number>();
  const copy = (key: string, text: string) => {
    writeClipboard(text).catch(() => {}).finally(() => {
      setCopied(key); clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1800);
    });
  };
  return [copied, copy];
}
type Copy = { copied: string | null; copy: (k: string, t: string) => void };

function CopyButton({ id, text, copied, copy }: { id: string; text: string } & Copy) {
  const done = copied === id;
  return (
    <button className={'copy' + (done ? ' done' : '')} onClick={() => copy(id, text)} aria-label={done ? 'Copied' : 'Copy'}>
      {done ? <><Icon d="M3.5 8.5 6.5 11.5 12.5 4.5" />Copied</> : 'Copy'}
      <span className="sr" aria-live="polite">{done ? 'Copied to clipboard' : ''}</span>
    </button>
  );
}

/** 16px stroke icon, so + and ↑ share one size and sit dead centre. */
const Icon = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

/** Text tabs with an underline on the active one (the reference's tab style). */
function Tabs<T extends string | number>({ label, value, options, onChange, format }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void; format?: (v: T) => string }) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {options.map(o => (
        <button key={String(o)} role="tab" aria-selected={o === value} onClick={() => onChange(o)}>{format ? format(o) : String(o)}</button>
      ))}
    </div>
  );
}

/** Fades a block in once it scrolls into view (skipped for reduced motion). */
function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current; if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className} ${shown ? 'in' : ''}`}>{children}</div>;
}

/** A full-width band framed by hairlines, with a mono label. */
function Band({ id, label, children, className = '' }: { id?: string; label?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`band ${className}`}>
      <div className="wrap">
        {label && <p className="mono-label">{label}</p>}
        {children}
      </div>
    </section>
  );
}

/* ---------- 1. Masonry of the eight states ---------- */
type Kind = 'orb' | 'pill' | 'mini';
const COLS: { s: AgentOrbState; kind: Kind; h: number; label?: string }[][] = [
  [
    { s: 'working', kind: 'orb', h: 440 },
    { s: 'connecting', kind: 'mini', h: 200, label: 'Agent connecting…' },
    { s: 'composing', kind: 'pill', h: 280 },
    { s: 'weaving', kind: 'orb', h: 380 },
  ],
  [
    { s: 'searching', kind: 'pill', h: 280 },
    { s: 'solving', kind: 'orb', h: 440 },
    { s: 'listening', kind: 'mini', h: 200, label: 'Agent listening…' },
    { s: 'breathing', kind: 'pill', h: 380 },
  ],
];

function Masonry({ state, onPick }: { state: AgentOrbState; onPick: (s: AgentOrbState) => void }) {
  return (
    <Band id="states" label="01 / Eight states" className="first">
      <h2>One for each thing an agent does.</h2>
      <div className="masonry">
        {COLS.map((col, i) => (
          <div className="col" key={i}>
            {col.map(({ s, kind, h, label }) => (
              <Reveal key={s}>
                <button className={`card k-${kind}` + (s === state ? ' on' : '')} style={{ height: h }} onClick={() => onPick(s)} aria-label={`${cap(s)}: try it in the playground`}>
                  <span className="card-tag">{s}</span>
                  {kind === 'orb' && <AgentOrb state={s} size={Math.round(h * 0.6)} aria-hidden />}
                  {kind === 'pill' && <span className="pill big"><AgentOrb state={s} size={36} aria-hidden /><span className="pill-text">{CHIP[s]}</span></span>}
                  {kind === 'mini' && <span className="pill"><AgentOrb state={s} size={22} aria-hidden /><span className="pill-text">{label ?? CHIP[s]}</span></span>}
                  <span className="card-foot">{AGENT_ORB_STATE_INFO[s].metaphor.split('.')[0]}</span>
                </button>
              </Reveal>
            ))}
          </div>
        ))}
      </div>
    </Band>
  );
}

/* ---------- 2. Playground: big preview left, control panel right, code below (libraries.dev layout) ---------- */
const SIZES = [24, 48, 160] as const;
type Size = (typeof SIZES)[number];

function Chips<T extends string | number>({ label, value, options, onChange, format }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void; format?: (v: T) => string }) {
  return (
    <div className="ctl">
      <span className="ctl-label">{label}</span>
      <div className="chips" role="radiogroup" aria-label={label}>
        {options.map(o => (
          <button key={String(o)} role="radio" aria-checked={o === value} className={'chip' + (o === value ? ' on' : '')} onClick={() => onChange(o)}>{format ? format(o) : String(o)}</button>
        ))}
      </div>
    </div>
  );
}

type Msg = { role: 'user' | 'agent'; text: string };
/** The scripted run after a message is sent: each step holds a state for a while; composing streams the reply. */
const RUN: { s: AgentOrbState; ms: number }[] = [
  { s: 'working', ms: 1300 }, { s: 'searching', ms: 2600 }, { s: 'solving', ms: 2200 }, { s: 'composing', ms: 0 },
];
const reply = (q: string) =>
  `This is a demo reply to "${q.length > 48 ? q.slice(0, 47) + '…' : q}". In your app the orb follows your agent's real activity: searching while it retrieves, solving while it reasons, writing while it streams, and resting when it's done.`;

function Playground({ state, setState, copied, copy }: { state: AgentOrbState; setState: (s: AgentOrbState) => void } & Copy) {
  const [size, setSize] = React.useState<Size>(160);
  const [surface, setSurface] = React.useState<'dark' | 'light'>('dark');
  const [msgs, setMsgs] = React.useState<Msg[]>([]);
  const [draft, setDraft] = React.useState('');
  const [running, setRunning] = React.useState(false);
  const [stream, setStream] = React.useState<string | null>(null);
  const timers = React.useRef<number[]>([]);
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const beforeTyping = React.useRef<AgentOrbState | null>(null);
  const code = `import { AgentOrb } from 'agent-orbs';\n\n<AgentOrb state="${state}" size={${size}} />`;

  const clear = () => { timers.current.forEach(t => clearTimeout(t)); timers.current = []; };
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  React.useEffect(() => clear, []);
  React.useEffect(() => { const el = bodyRef.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, stream, state, size]);

  // While the person types (and the agent is idle), the agent is listening.
  const onType = (v: string) => {
    setDraft(v);
    if (running) return;
    if (v.trim() && state !== 'listening') { beforeTyping.current = state; setState('listening'); }
    if (!v.trim() && state === 'listening' && beforeTyping.current) { setState(beforeTyping.current); beforeTyping.current = null; }
  };

  const send = () => {
    const q = draft.trim(); if (!q || running) return;
    clear(); beforeTyping.current = null;
    setMsgs(m => [...m, { role: 'user', text: q }]); setDraft(''); setRunning(true); setStream(null);
    let t = 0;
    RUN.forEach(step => { later(() => setState(step.s), t); t += step.ms; });
    // composing: stream the reply word by word
    const words = reply(q).split(' ');
    later(() => setStream(''), t);
    words.forEach((_, i) => later(() => setStream(words.slice(0, i + 1).join(' ')), t + 120 + i * 55));
    t += 120 + words.length * 55 + 400;
    later(() => { setMsgs(m => [...m, { role: 'agent', text: words.join(' ') }]); setStream(null); setRunning(false); setState('breathing'); }, t);
  };

  const indicator = (st: AgentOrbState) =>
    size === 24 ? <p className="agent-status" aria-live="polite"><AgentOrb state={st} size={24} /><span key={st}>{CHIP[st]}</span></p>
    : size === 160 ? <div className="mc-thinking" aria-live="polite"><AgentOrb state={st} size={160} /><span key={st}>{CHIP[st]}</span></div>
    : null; // 48 lives in the header

  const live = msgs.length > 0;
  return (
    <Band id="playground" label="02 / Playground">
      <h2>Try it at real sizes.</h2>
      <Reveal>
        <div className="pg">
          <div className={`pg-stage ${surface}`}>
            <div className="mc" data-size={size} data-live={live || undefined}>
              <div className="mc-agent">
                {size === 48 ? <AgentOrb state={state} size={48} /> : <span className="mc-avatar" aria-hidden="true">RA</span>}
                <span className="mc-name">Research agent</span>
                <span className="mc-dot" aria-hidden="true">·</span>
                <span className="mc-role" aria-live="polite">{size === 48 ? CHIP[state] : 'AI agent'}</span>
              </div>
              <div className="mc-card">
                <div className="mc-body" ref={bodyRef}>
                  {!live ? (
                    size === 160 ? (
                      <div className="mc-empty" aria-live="polite"><AgentOrb state={state} size={160} /><span key={state}>{CHIP[state]}</span></div>
                    ) : (
                      <>
                        <p className="bubble">Compare the top three vector databases for our use case.</p>
                        {size === 24 && <p className="agent-status" aria-live="polite"><AgentOrb state={state} size={24} /><span key={state}>{CHIP[state]}</span></p>}
                      </>
                    )
                  ) : (
                    <>
                      {msgs.map((m, i) => m.role === 'user'
                        ? <p key={i} className="bubble">{m.text}</p>
                        : <p key={i} className="mc-reply">{m.text}</p>)}
                      {running && indicator(state)}
                      {stream !== null && <p className="mc-reply">{stream}<span className="mc-caret" aria-hidden="true" /></p>}
                      {!running && size === 24 && <p className="agent-status"><AgentOrb state={state} size={24} /><span key={state}>{CHIP[state]}</span></p>}
                    </>
                  )}
                </div>
                <form className="mc-input" onSubmit={e => { e.preventDefault(); send(); }}>
                  <label className="sr" htmlFor="pg-ask">Message the agent</label>
                  <textarea id="pg-ask" className="mc-ph mc-field" rows={1} value={draft} placeholder="Ask the agent, mention anything"
                    onChange={e => onType(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
                  <div className="mc-row">
                    <span className="mc-round" aria-hidden="true"><Icon d="M8 3v10M3 8h10" /></span>
                    <span className="mc-right">
                      <span className="mc-pill" aria-hidden="true">Research agent <i>⌄</i></span>
                      <button type="submit" className="mc-round mc-go" aria-label="Send" disabled={!draft.trim() || running}><Icon d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></button>
                    </span>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="pg-panel">
            <Chips label="State" value={state} options={AGENT_ORB_STATES} onChange={s => { if (!running) setState(s); }} format={cap} />
            <Chips label="Size" value={size} options={SIZES} onChange={setSize} format={v => `${v}px`} />
            <Chips label="Surface" value={surface} options={['dark', 'light'] as const} onChange={setSurface} format={cap} />
            <p className="pg-note">{AGENT_ORB_STATE_INFO[state].metaphor}</p>
          </div>
        </div>
        <div className="pg-code">
          <pre><code>{code}</code></pre>
          <CopyButton id="code" text={code} copied={copied} copy={copy} />
        </div>
      </Reveal>
    </Band>
  );
}

/* ---------- 3. Install ---------- */
const PMS = { npm: 'npm i agent-orbs', pnpm: 'pnpm add agent-orbs', yarn: 'yarn add agent-orbs' } as const;
function Install({ copied, copy }: Copy) {
  const [pm, setPm] = React.useState<keyof typeof PMS>('npm');
  const usage = `import { AgentOrb } from 'agent-orbs';\n\n<AgentOrb state="searching" size={24} />`;
  return (
    <Band id="install" label="03 / Install">
      <h2>One line. No dependencies.</h2>
      <Reveal>
        <div className="sec-tabs"><Tabs label="Package manager" value={pm} options={['npm', 'pnpm', 'yarn'] as const} onChange={setPm} /></div>
        <div className="panel">
          <div className="panel-head"><span>Terminal</span><CopyButton id="pm" text={PMS[pm]} copied={copied} copy={copy} /></div>
          <pre><code>{PMS[pm]}</code></pre>
        </div>
        <div className="panel">
          <div className="panel-head"><span>Usage</span><CopyButton id="usage" text={usage} copied={copied} copy={copy} /></div>
          <pre><code>{usage}</code></pre>
        </div>
        <p className="facts"><span>~9 KB</span><span>React or vanilla JS</span><span>Follows your theme</span><span>Respects reduced motion</span><span>MIT</span></p>
      </Reveal>
    </Band>
  );
}

/** Footer signup: posts to Buttondown like their own embed; the confirm page opens in a new tab. */
function Signup() {
  const [done, setDone] = React.useState(false);
  return (
    <div className="signup-row" id="notify">
      <div className="signup-copy">
        <p className="signup-title">New components land in your inbox first.</p>
        <p className="signup-fine">One short email per release. Unsubscribe anytime.</p>
      </div>
      {done ? (
        <p className="signup-ok" role="status"><Icon d="M3.5 8.5 6.5 11.5 12.5 4.5" />Almost there. Check your inbox and click the confirm link.</p>
      ) : (
        <form className="signup" action={WAITLIST_ACTION} method="post" target="_blank" onSubmit={() => setTimeout(() => setDone(true), 0)}>
          <label className="sr" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required placeholder="you@company.com" autoComplete="email" />
          <button className="mc-round mc-go" type="submit" aria-label="Notify me"><Icon d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></button>
        </form>
      )}
    </div>
  );
}

function App() {
  const [copied, copy] = useCopy();
  const [state, setState] = React.useState<AgentOrbState>('searching');
  const pick = (s: AgentOrbState) => { setState(s); document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return (
    <>
      <nav className="nav">
        <div className="wrap nav-in">
          <a className="brand" href="#states"><AgentOrb state="breathing" size={20} aria-hidden />agent-orbs</a>
          <div className="nav-links">
            <a href="#states">States</a><a href="#playground">Playground</a><a href="#install">Install</a>
            <button className="btn ghost small" onClick={() => copy('prompt', AGENT_PROMPT)}>{copied === 'prompt' ? <><Icon d="M3.5 8.5 6.5 11.5 12.5 4.5" />Copied</> : 'Copy prompt'}</button>
            <a className="btn primary small" href={REPO_URL}>★ GitHub</a>
          </div>
        </div>
      </nav>
      <main>
        <Masonry state={state} onPick={pick} />
        <Playground state={state} setState={setState} copied={copied} copy={copy} />
        <Install copied={copied} copy={copy} />
      </main>
      <footer className="band foot"><div className="wrap foot-wrap"><Signup /><div className="foot-in"><span>agent-orbs · MIT</span><a href="https://github.com/masudurui">Masudur Rahman</a></div></div></footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);

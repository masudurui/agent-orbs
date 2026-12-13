import * as React from 'react';
import { createRoot } from 'react-dom/client';
// The demo imports the package by name, exactly as an app would (resolved to ../dist by demo/build.mjs).
import { AgentOrb, AGENT_ORB_STATES, AGENT_ORB_STATE_INFO, type AgentOrbState } from 'agent-orbs';

const REPO_URL = 'https://github.com/masudurui/agent-orbs';
/** Buttondown embed endpoint. Empty → the newsletter block shows "Watch releases on GitHub" instead. */
const WAITLIST_ACTION = 'https://buttondown.com/api/emails/embed-subscribe/masudur';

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

function useCopy(): [string | null, (key: string, text: string) => void] {
  const [copied, setCopied] = React.useState<string | null>(null);
  const copy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(c => (c === key ? null : c)), 1400); });
  };
  return [copied, copy];
}
type Copy = { copied: string | null; copy: (k: string, t: string) => void };

function CopyButton({ id, text, copied, copy }: { id: string; text: string } & Copy) {
  const done = copied === id;
  return <button className={'copy' + (done ? ' done' : '')} onClick={() => copy(id, text)} aria-label={done ? 'Copied' : 'Copy'}>{done ? 'Copied' : 'Copy'}</button>;
}

function Seg<T extends string | number>({ label, value, options, onChange, raw }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void; raw?: boolean }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {label && <span className="seg-label">{label}</span>}
      {options.map(o => <button key={String(o)} aria-pressed={o === value} onClick={() => onChange(o)}>{typeof o === 'string' && !raw ? cap(o) : o}</button>)}
    </div>
  );
}

/** Fades a block in once it scrolls into view (skipped for reduced motion). */
function Reveal({ children, className = '', id, as = 'section' }: { children: React.ReactNode; className?: string; id?: string; as?: 'section' | 'div' }) {
  const ref = React.useRef<HTMLElement>(null);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current; if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const Tag = as as any;
  return <Tag ref={ref} id={id} className={`reveal ${className} ${shown ? 'in' : ''}`}>{children}</Tag>;
}

/* ---------- 1. Title ---------- */
function Title({ copied, copy }: Copy) {
  return (
    <header className="title" id="top">
      <div className="title-icon"><AgentOrb state="working" size={36} aria-hidden /></div>
      <h1>Agent orbs</h1>
      <p className="lede">Status orbs for AI agents: eight states of motion in one orbital language. Free and MIT.</p>
      <div className="actions">
        <div className="install-pill"><code>npm i agent-orbs</code><CopyButton id="hero" text="npm i agent-orbs" copied={copied} copy={copy} /></div>
        <a className="btn primary" href={REPO_URL}>Star on GitHub</a>
        <button className="btn" onClick={() => copy('prompt', AGENT_PROMPT)}>{copied === 'prompt' ? 'Prompt copied' : 'Copy prompt'}</button>
      </div>
    </header>
  );
}

/* ---------- 2. Masonry ----------
   Two explicit columns (not CSS columns) so the arrangement is fixed and balanced.
   Three card kinds: a large orb on its own, a big status pill, a small status pill. */
type Kind = 'orb' | 'pill' | 'mini';
const COLS: { s: AgentOrbState; kind: Kind; h: number; label?: string }[][] = [
  [
    { s: 'working', kind: 'orb', h: 460 },
    { s: 'connecting', kind: 'mini', h: 210, label: 'Agent connecting…' },
    { s: 'composing', kind: 'pill', h: 300 },
    { s: 'weaving', kind: 'orb', h: 400 },
  ],
  [
    { s: 'searching', kind: 'pill', h: 300 },
    { s: 'solving', kind: 'orb', h: 460 },
    { s: 'listening', kind: 'mini', h: 210, label: 'Agent listening…' },
    { s: 'breathing', kind: 'pill', h: 400 },
  ],
];

function Card({ s, kind, h, label, onPick, active }: { s: AgentOrbState; kind: Kind; h: number; label?: string; onPick: (s: AgentOrbState) => void; active: boolean }) {
  return (
    <Reveal as="div" className="cell">
      <button className={`card k-${kind}` + (active ? ' on' : '')} style={{ height: h }} onClick={() => onPick(s)} aria-label={`${cap(s)}: try it in the playground`}>
        {kind === 'orb' && <AgentOrb state={s} size={Math.round(h * 0.62)} aria-hidden />}
        {kind === 'pill' && <span className="pill big"><AgentOrb state={s} size={36} aria-hidden /><span className="pill-text">{CHIP[s]}</span></span>}
        {kind === 'mini' && <span className="pill"><AgentOrb state={s} size={22} aria-hidden /><span className="pill-text">{label ?? CHIP[s]}</span></span>}
        <span className="card-foot"><b>{cap(s)}</b><span>{AGENT_ORB_STATE_INFO[s].metaphor.split('.')[0]}</span></span>
      </button>
    </Reveal>
  );
}

function Masonry({ state, onPick }: { state: AgentOrbState; onPick: (s: AgentOrbState) => void }) {
  return (
    <section className="masonry" aria-label="The eight states">
      {COLS.map((col, i) => (
        <div className="col" key={i}>{col.map(c => <Card key={c.s} {...c} onPick={onPick} active={c.s === state} />)}</div>
      ))}
    </section>
  );
}

/* ---------- 3. Playground: the real component, at real sizes, on dark or light ---------- */
const SIZES = [24, 48, 160] as const;
type Size = (typeof SIZES)[number];
function Playground({ state, setState, copied, copy }: { state: AgentOrbState; setState: (s: AgentOrbState) => void } & Copy) {
  const [size, setSize] = React.useState<Size>(160);
  const [surface, setSurface] = React.useState<'dark' | 'light'>('dark');
  const code = `<AgentOrb state="${state}" size={${size}} />`;
  return (
    <Reveal id="playground" className="section">
      <h2>Playground</h2>
      <div className={`stage ${surface}`}>
        <div className="stage-bar">
          <Seg label="Size" value={size} options={SIZES} onChange={setSize} />
          <Seg label="Surface" value={surface} options={['dark', 'light'] as const} onChange={setSurface} />
        </div>
        <div className="stage-body" aria-live="polite">
          {size === 24 && (
            <div className="in-chat">
              <p className="msg">Compare the top three vector databases.</p>
              <p className="status"><AgentOrb state={state} size={24} />{CHIP[state]}</p>
            </div>
          )}
          {size === 48 && <div className="in-header"><AgentOrb state={state} size={48} /><div><b>Research agent</b><span>{CHIP[state]}</span></div></div>}
          {size === 160 && <div className="in-empty"><AgentOrb state={state} size={160} /><span key={state}>{CHIP[state]}</span></div>}
        </div>
        <div className="stage-states" role="group" aria-label="State">
          {AGENT_ORB_STATES.map(s => <button key={s} aria-pressed={s === state} onClick={() => setState(s)}>{cap(s)}</button>)}
        </div>
      </div>
      <div className="code-line"><code>{code}</code><CopyButton id="code" text={code} copied={copied} copy={copy} /></div>
    </Reveal>
  );
}

/* ---------- 4. Install ---------- */
const PMS = { npm: 'npm i agent-orbs', pnpm: 'pnpm add agent-orbs', yarn: 'yarn add agent-orbs' } as const;
function Install({ copied, copy }: Copy) {
  const [pm, setPm] = React.useState<keyof typeof PMS>('npm');
  const usage = `import { AgentOrb } from 'agent-orbs';\n\n<AgentOrb state="searching" size={24} />`;
  return (
    <Reveal id="install" className="section">
      <div className="sec-head">
        <h2>Install</h2>
        <div className="tabs" role="group" aria-label="Package manager">
          {(Object.keys(PMS) as (keyof typeof PMS)[]).map(k => <button key={k} aria-pressed={k === pm} onClick={() => setPm(k)}>{k}</button>)}
        </div>
      </div>
      <div className="panel">
        <div className="panel-head"><span>{pm}</span><CopyButton id="pm" text={PMS[pm]} copied={copied} copy={copy} /></div>
        <pre><code>{PMS[pm]}</code></pre>
      </div>
      <div className="panel">
        <div className="panel-head"><span>Usage</span><CopyButton id="usage" text={usage} copied={copied} copy={copy} /></div>
        <pre><code>{usage}</code></pre>
      </div>
      <p className="facts">~9 KB · React or vanilla JS · Follows your theme · Respects reduced motion · MIT</p>
    </Reveal>
  );
}

/* ---------- 5. Get notified ---------- */
function Notify() {
  const [done, setDone] = React.useState(false);
  return (
    <Reveal className="notify" id="notify">
      <AgentOrb state="connecting" size={96} aria-hidden />
      <h2>More agent components are coming.</h2>
      <p>New releases go out to the list first.</p>
      {!WAITLIST_ACTION ? (
        <a className="btn primary" href={REPO_URL}>Watch releases on GitHub</a>
      ) : done ? (
        <p className="ok" role="status">Almost there. Check your inbox and click the confirm link.</p>
      ) : (
        // A real form post, like Buttondown's own embed: their confirmation page opens in a new tab.
        <form className="signup" action={WAITLIST_ACTION} method="post" target="_blank" onSubmit={() => setTimeout(() => setDone(true), 0)}>
          <label className="sr" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required placeholder="you@company.com" autoComplete="email" />
          <button className="btn primary" type="submit">Notify me</button>
        </form>
      )}
      <p className="fine">One short email per release. Unsubscribe anytime.</p>
    </Reveal>
  );
}

function App() {
  const [copied, copy] = useCopy();
  const [state, setState] = React.useState<AgentOrbState>('searching');
  const pick = (s: AgentOrbState) => { setState(s); document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return (
    <>
      <nav className="nav">
        <a className="brand" href="#top"><AgentOrb state="breathing" size={20} aria-hidden />agent-orbs</a>
        <div className="nav-links"><a href="#playground">Playground</a><a href="#install">Install</a><a className="gh" href={REPO_URL}>GitHub</a></div>
      </nav>
      <main>
        <Title copied={copied} copy={copy} />
        <Masonry state={state} onPick={pick} />
        <Playground state={state} setState={setState} copied={copied} copy={copy} />
        <Install copied={copied} copy={copy} />
        <Notify />
      </main>
      <footer className="foot"><span>agent-orbs · MIT</span><a href="https://github.com/masudurui">Masudur Rahman</a></footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);

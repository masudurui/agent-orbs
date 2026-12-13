import * as React from 'react';
import { createRoot } from 'react-dom/client';
// The demo imports the package by name, exactly as an app would (resolved to ../dist by demo/build.mjs).
import { AgentOrb, AGENT_ORB_STATES, AGENT_ORB_STATE_INFO, type AgentOrbState } from 'agent-orbs';

const REPO_URL = 'https://github.com/masudurui/agent-orbs';

/**
 * Waitlist. Leave empty until you have a form, and the page shows "Watch releases on GitHub".
 * With Buttondown (free): 'https://buttondown.com/api/emails/embed-subscribe/YOUR_USERNAME'
 * Any service that accepts a plain form POST with an `email` field works the same way.
 */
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

function CopyButton({ id, text, copied, copy }: { id: string; text: string; copied: string | null; copy: (k: string, t: string) => void }) {
  const done = copied === id;
  return (
    <button className={'copy' + (done ? ' done' : '')} onClick={() => copy(id, text)} aria-label={done ? 'Copied' : 'Copy'}>
      {done ? 'Copied' : 'Copy'}
    </button>
  );
}

/** Fades a section in once it scrolls into view (skipped for reduced motion). */
function Reveal({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = React.useRef<HTMLElement>(null);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current; if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <section ref={ref} id={id} className={`block ${className} ${shown ? 'in' : ''}`}>{children}</section>;
}

/* 1 — Hero is the playground: the real component, at real sizes, on dark or light, with the exact code */
const SIZES = [24, 48, 160] as const;
type Size = (typeof SIZES)[number];

function Seg<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      <span className="seg-label">{label}</span>
      {options.map(o => <button key={String(o)} aria-pressed={o === value} onClick={() => onChange(o)}>{typeof o === 'string' ? cap(o) : o}</button>)}
    </div>
  );
}

function Hero({ state, copied, copy }: { state: AgentOrbState; copied: string | null; copy: (k: string, t: string) => void }) {
  const [size, setSize] = React.useState<Size>(160);
  const [surface, setSurface] = React.useState<'dark' | 'light'>('dark');
  const code = `<AgentOrb state="${state}" size={${size}} />`;
  return (
    <header className="hero" id="top">
      <h1>Status orbs for AI agents.</h1>
      <p className="lede">Eight states of motion, one orbital language. Free and MIT.</p>

      <div className={`stage ${surface}`}>
        <div className="stage-bar">
          <Seg label="Size" value={size} options={SIZES} onChange={setSize} />
          <Seg label="Surface" value={surface} options={['dark', 'light'] as const} onChange={setSurface} />
        </div>
        <div className="stage-body" aria-live="polite">
          {size === 24 && (
            // how it sits in a chat: inline, next to the status text
            <div className="in-chat">
              <p className="msg">Compare the top three vector databases.</p>
              <p className="status"><AgentOrb state={state} size={24} />{CHIP[state]}</p>
            </div>
          )}
          {size === 48 && (
            // message header / card
            <div className="in-header"><AgentOrb state={state} size={48} /><div><b>Research agent</b><span>{CHIP[state]}</span></div></div>
          )}
          {size === 160 && (
            <div className="in-empty"><AgentOrb state={state} size={160} /><span key={state}>{CHIP[state]}</span></div>
          )}
        </div>
      </div>

      <div className="code-line"><code>{code}</code><CopyButton id="code" text={code} copied={copied} copy={copy} /></div>
      <div className="actions">
        <a className="btn primary" href={REPO_URL}>Star on GitHub</a>
        <button className="btn" onClick={() => copy('prompt', AGENT_PROMPT)}>{copied === 'prompt' ? 'Prompt copied' : 'Copy prompt for your agent'}</button>
      </div>
    </header>
  );
}

/* 2 — Grid: all eight, equal cards. Clicking one shows it in the hero. */
function States({ state, onPick }: { state: AgentOrbState; onPick: (s: AgentOrbState) => void }) {
  return (
    <Reveal id="states">
      <h2>Eight states</h2>
      <p className="sub">Pick one to see it above.</p>
      <div className="grid">
        {AGENT_ORB_STATES.map(s => (
          <button key={s} className={'card' + (s === state ? ' on' : '')} onClick={() => onPick(s)}
            aria-pressed={s === state} title={AGENT_ORB_STATE_INFO[s].metaphor}>
            <AgentOrb state={s} size={128} aria-hidden />
            <span className="pill"><AgentOrb state={s} size={20} aria-hidden />{cap(s)}</span>
          </button>
        ))}
      </div>
    </Reveal>
  );
}

/* 3 — Install */
const PMS = { npm: 'npm i agent-orbs', pnpm: 'pnpm add agent-orbs', yarn: 'yarn add agent-orbs' } as const;
function Install({ copied, copy }: { copied: string | null; copy: (k: string, t: string) => void }) {
  const [pm, setPm] = React.useState<keyof typeof PMS>('npm');
  return (
    <Reveal id="install">
      <h2>Install</h2>
      <div className="codebox">
        <div className="bar">
          <div className="seg" role="group" aria-label="Package manager">
            {(Object.keys(PMS) as (keyof typeof PMS)[]).map(k => <button key={k} aria-pressed={k === pm} onClick={() => setPm(k)}>{k}</button>)}
          </div>
          <CopyButton id="pm" text={PMS[pm]} copied={copied} copy={copy} />
        </div>
        <pre><code>{PMS[pm]}{'\n\n'}<span className="dim">import {'{ AgentOrb }'} from 'agent-orbs';</span>{'\n'}<span className="dim">{'<AgentOrb state="searching" size={24} />'}</span></code></pre>
      </div>
      <p className="facts">~9 KB · React or vanilla JS · Follows your theme · Respects reduced motion · MIT</p>
    </Reveal>
  );
}

/* 4 — Get notified */
function Notify() {
  const [done, setDone] = React.useState(false);
  return (
    <Reveal className="notify" id="notify">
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
  const [state, setState] = React.useState<AgentOrbState>('working');
  const [auto, setAuto] = React.useState(true);
  // The hero cycles through the states until someone picks one.
  React.useEffect(() => {
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setState(s => AGENT_ORB_STATES[(AGENT_ORB_STATES.indexOf(s) + 1) % AGENT_ORB_STATES.length]), 4200);
    return () => clearInterval(id);
  }, [auto]);
  const pick = (s: AgentOrbState) => { setAuto(false); setState(s); document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <>
      <nav className="nav">
        <a className="brand" href="#top"><AgentOrb state="breathing" size={20} aria-hidden />agent-orbs</a>
        <a className="gh" href={REPO_URL}>GitHub</a>
      </nav>
      <main>
        <Hero state={state} copied={copied} copy={copy} />
        <States state={state} onPick={pick} />
        <Install copied={copied} copy={copy} />
        <Notify />
      </main>
      <footer className="foot"><span>agent-orbs · MIT</span><a href="https://github.com/masudurui">Masudur Rahman</a></footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);

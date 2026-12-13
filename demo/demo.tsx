import * as React from 'react';
import { createRoot } from 'react-dom/client';
// The demo imports the package by name, exactly as an app would (resolved to ../dist by demo/build.mjs).
import { AgentOrb, AGENT_ORB_STATES, AGENT_ORB_STATE_INFO, type AgentOrbState } from 'agent-orbs';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function Playground() {
  const [state, setState] = React.useState<AgentOrbState>('working');
  const [paused, setPaused] = React.useState(false);
  const [speed, setSpeed] = React.useState(1);
  return (
    <section className="play">
      <AgentOrb state={state} size={260} paused={paused} speed={speed} />
      <div className="tabs" role="group" aria-label="State">
        {AGENT_ORB_STATES.map(s => (
          <button key={s} aria-pressed={s === state} onClick={() => setState(s)}>{cap(s)}</button>
        ))}
      </div>
      <p className="meta"><b>{cap(state)}</b> — {AGENT_ORB_STATE_INFO[state].metaphor}</p>
      <div className="controls">
        <button onClick={() => setPaused(p => !p)}>{paused ? 'Play' : 'Pause'}</button>
        <label>Speed <input type="range" min={0.25} max={2} step={0.25} value={speed} onChange={e => setSpeed(+e.target.value)} /> {speed}×</label>
      </div>
      <pre className="code">{`<AgentOrb state="${state}" size={48} />`}</pre>
    </section>
  );
}

function Panel({ theme }: { theme: 'dark' | 'light' }) {
  return (
    <section className={`panel ${theme}`}>
      <h2>{theme === 'dark' ? 'Dark surface' : 'Light surface'} · theme="auto" (follows text colour)</h2>
      <table>
        <thead><tr><th>state</th><th>20</th><th>24</th><th>48</th><th>64</th><th>in a chat row</th></tr></thead>
        <tbody>
          {AGENT_ORB_STATES.map(s => (
            <tr key={s}>
              <td>{s}</td>
              <td><AgentOrb state={s} size="xs" /></td>
              <td><AgentOrb state={s} size="sm" /></td>
              <td><AgentOrb state={s} size="md" /></td>
              <td><AgentOrb state={s} size="lg" /></td>
              <td><span className="chip"><AgentOrb state={s} size={20} />{AGENT_ORB_STATE_INFO[s].label}…</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function App() {
  return (
    <main>
      <header><h1>agent-orbs</h1><p>Eight agent states, one orbital language. <code>{'<AgentOrb state="searching" />'}</code></p></header>
      <Playground />
      <div className="panels"><Panel theme="dark" /><Panel theme="light" /></div>
      <section className="grid">
        {AGENT_ORB_STATES.map(s => (
          <figure key={s}><AgentOrb state={s} size="xl" /><figcaption><b>{s}</b><span>{AGENT_ORB_STATE_INFO[s].metaphor}</span></figcaption></figure>
        ))}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);

---
name: agent-orbs
description: Add animated status orbs to an AI agent or chat UI with the agent-orbs package, replacing "Thinking…" text, spinners and loading dots with one orb per agent activity (working, searching, solving, listening, connecting, weaving, composing, breathing). Use when building or polishing an AI chat, copilot or agent interface, or when the user asks for better loading, thinking, searching or tool-call indicators.
---

# agent-orbs

`agent-orbs` (MIT, about 9 KB gzipped, no runtime dependencies) draws a small canvas orb whose motion says what the agent is doing. Eight states share one visual language, so a page never mixes spinner styles. Live demo: https://orbs.srcget.pro

## 1. Install

```bash
npm i agent-orbs
```

React is an optional peer (17 or newer). Non-React apps use `agent-orbs/vanilla`.

## 2. Find what to replace

Search the codebase for the agent's busy indicators before adding anything:

- text like "Thinking…", "Searching…", "Generating…", "Loading…"
- spinners, bouncing dots, skeleton shimmer inside the chat thread
- tool-call or step rows ("Calling search_web", "Running 3 tools")
- the idle or empty state of the assistant (avatar, logo, blank panel)

Replace only agent-activity indicators. Leave page loaders, form submit spinners and data-table skeletons alone.

## 3. Map activity to a state

| What the agent is doing | State |
|---|---|
| Thinking before the first token, generic busy | `working` |
| Web search, retrieval, RAG, reading files | `searching` |
| Reasoning, planning, chain-of-thought, math | `solving` |
| Voice input, microphone open, user typing | `listening` |
| Auth, connecting a tool or MCP server, handshakes | `connecting` |
| Several tools at once, multi-step runs | `weaving` |
| Streaming the reply | `composing` |
| Idle, ready, waiting for input | `breathing` |

Drive the state from the app's real events (stream started, tool call began, first token arrived). Never cycle states on a timer in production: the orb must tell the truth.

## 4. Place it at the right size

| Where | Size | Notes |
|---|---|---|
| Inline in the thread, left of the status text | `24` (`'sm'`) | The most common place. Keep the text visible next to it. |
| Chat or agent header, beside the agent's name | `48` (`'md'`) | Swap the static avatar for the orb while busy. |
| Empty state, onboarding, voice mode | `160` (`'xl'`) | Centre it with a one-line caption under it. |

Sizes under 40 px draw a simplified tiny version and 40 to 111 px a compact one, so small orbs stay readable. Don't scale a large orb down with CSS; pass the size.

## 5. React

```tsx
import { AgentOrb, type AgentOrbState } from 'agent-orbs';

function AgentStatus({ state, label }: { state: AgentOrbState; label: string }) {
  return (
    <p className="agent-status" aria-live="polite">
      <AgentOrb state={state} size={24} />
      <span>{label}</span>
    </p>
  );
}
```

Props: `state`, `size` (pixels or `'xs' | 'sm' | 'md' | 'lg' | 'xl'`), `theme` (`'auto' | 'dark' | 'light'`), `color` (any CSS colour, overrides theme), `paused`, `speed`, `reducedMotion` (`'auto' | 'always' | 'never'`), `transitionMs` (crossfade between states, default 450). The component renders a canvas with `role="img"`; pass `aria-label` when there is no visible label beside it.

Next.js App Router: the package already ships `"use client"`, so import it directly in a client or server component tree.

## 6. Vanilla JS, Vue, Svelte, anything else

```ts
import { createAgentOrb } from 'agent-orbs/vanilla';

const orb = createAgentOrb(canvasEl, { state: 'working' });
orb.setState('searching');          // on each agent event
orb.setOptions({ theme: 'light' }); // any option later
orb.destroy();                      // when the element is removed
```

Give the canvas its size with CSS (`width` and `height` in px); the engine handles device pixel ratio.

## 7. Theme

Keep `theme="auto"`: the orb uses the surrounding text colour (`currentColor`), so it follows dark mode and any theme system with no extra code. Set `color` only when the design calls for a specific accent.

## 8. Rules that keep it good

- Always keep a short status text next to a 24 px orb. The orb shows motion; the words say what is happening.
- One orb per agent. Don't put an orb in the header and another in the thread for the same agent at the same moment, except a 48 px header orb with 24 px tool rows below it.
- Respect reduced motion: the default `reducedMotion="auto"` already holds the orb on a still pose of its state for users who ask for less motion, while state changes still show. Don't override it to `'never'`.
- Many orbs on one page are fine: they share one animation loop and stop drawing when off-screen or in a hidden tab.

## 9. Check your work

- Trigger each agent activity once and confirm the orb switches to the mapped state.
- Toggle dark and light mode; the orb should change colour with the text.
- Turn on reduced motion in the OS; the orb should hold still and still change state.
- Run the app's type check and build.

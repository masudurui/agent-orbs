# agent-orbs

**Status orbs for AI agents: eight states of motion in one orbital language.**

[![npm](https://img.shields.io/npm/v/agent-orbs?color=111&label=npm)](https://www.npmjs.com/package/agent-orbs)
[![license](https://img.shields.io/badge/license-MIT-111)](./LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/masudurui/agent-orbs?style=flat&color=111)](https://github.com/masudurui/agent-orbs)

`agent-orbs` shows what your agent is doing (thinking, searching, solving, writing) in place of a generic spinner. Each state has its own motion, and every state is built from the same small set of shapes: a sphere drawn only as circles, orbs on real orbits, and depth shown through brightness. It renders to canvas, weighs about 9 KB gzipped, has no runtime dependencies, and works with or without React.

<p align="center">
  <a href="https://orbs.srcget.pro/"><img src="./.github/demo.gif" alt="agent-orbs: the eight states, working, searching, solving, listening, connecting, weaving, composing and breathing" width="100%"></a>
  <br>
  <a href="https://orbs.srcget.pro/"><b>Live demo →</b></a>
</p>

## Install

```sh
npm install agent-orbs
```

```sh
pnpm add agent-orbs
```

```sh
yarn add agent-orbs
```

React 17 or later is a peer dependency. The vanilla entry needs nothing.

## Quick start

### React

```tsx
import { AgentOrb } from 'agent-orbs';

export function Status() {
  return (
    <div className="flex items-center gap-2 text-sm text-neutral-400">
      <AgentOrb state="searching" size={24} />
      Searching 14 sources…
    </div>
  );
}
```

Change `state` and the orb crossfades to the new motion. There is nothing to remount and nothing to configure.

### Vanilla

```ts
import { createAgentOrb } from 'agent-orbs/vanilla';

const canvas = document.querySelector('canvas')!; // size it with CSS, e.g. 48×48
const orb = createAgentOrb(canvas, { state: 'listening' });

orb.setState('composing');
orb.setOptions({ speed: 1.25 });
orb.destroy();
```

## Claude skill

Let Claude add the orbs for you. The repo ships a Claude skill at [`skills/agent-orbs/SKILL.md`](./skills/agent-orbs/SKILL.md): it finds your agent's spinners and "Thinking…" text, maps each activity to the right state, and places each orb at the right size (24 inline, 48 in the header, 160 for empty states).

**Claude Code:** copy the folder into your skills directory, then ask Claude to "add agent-orbs to my chat UI".

```bash
mkdir -p ~/.claude/skills && cp -r skills/agent-orbs ~/.claude/skills/
```

**Claude apps:** download [`agent-orbs.skill`](./skills/agent-orbs.skill) and upload it in Claude's skills settings.

## Props and states

### States

| `state` | Motion | Use it for |
|---|---|---|
| `working` | A mill wheel: three weights ride one steady wheel and press the surface as they pass | Thinking, planning, general progress |
| `searching` | A lighthouse: a beam circles the near side, and one light rides its tip | Web search, retrieval, reading sources |
| `solving` | Tumblers in a lock: rings wander, click into line one by one, and the core flashes | Reasoning, debugging, code analysis |
| `listening` | Ripples arriving at the shore: rings close in on a core that swells with the voice | Microphone open, voice input |
| `connecting` | Two moons finding each other: separate orbits fall into one shared dance | Auth, connecting tools or MCP servers, sync |
| `weaving` | A shuttle through a loom: three threads pass over and under, and leave a braid | Multi-step tool use, orchestration, sub-agents |
| `composing` | A pen writing constellations: circles set down one by one | Streaming a reply, drafting text or code |
| `breathing` | A sleeping star: breathes in slowly, then out more slowly | Idle, ready, waiting for input |

`AGENT_ORB_STATES` exports this list as a typed tuple.

### Props

| Prop | Type | Default | |
|---|---|---|---|
| `state` | `AgentOrbState` | `'working'` | One of the eight states. Crossfades on change. |
| `size` | `number \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `48` | Presets in `ORB_SIZES`: 20 · 24 · 48 · 64 · 160 |
| `theme` | `'auto' \| 'dark' \| 'light'` | `'auto'` | `auto` follows the surrounding text colour |
| `color` | `string` | — | Any CSS colour. Overrides `theme`. |
| `paused` | `boolean` | `false` | Holds the current frame |
| `speed` | `number` | `1` | Playback multiplier |
| `reducedMotion` | `'auto' \| 'always' \| 'never'` | `'auto'` | `auto` respects `prefers-reduced-motion` |
| `transitionMs` | `number` | `450` | Crossfade between states |

`className`, `style`, `ref` and other `<canvas>` props pass through. The canvas has `role="img"` and an `aria-label` that follows the state. The orb is decorative, so keep the real status in text beside it.

**Sizes are drawn, not scaled.** Below 40 px, each state switches to its own bold mark with a heavier stroke. From 40 to 111 px it uses a compact drawing, and from 112 px up full detail. Use 24 next to text, 48–64 in headers and cards, and 160 for empty states.

For imperative control (`seek`, `setOptions`, non-React hosts), use `AgentOrbEngine` directly.

## Why agent UIs need this

A spinner says *wait*. An agent is rarely just waiting: it is searching, then reasoning, then calling a tool, then writing. When every one of those phases looks like the same spinning ring, users can't tell progress from a stall, and long runs feel longer than they are.

`agent-orbs` gives each phase its own motion and keeps all of them in one visual family. That way the indicator carries information without becoming decoration. The details are the ones that are easy to skip:

- **Real orbits.** Orbs accelerate near the core and slow at the far end, so the motion has weight.
- **Depth cues.** When orbs cross, the front one brightens and the rear one dims.
- **A separate small design.** At 24 px each state is redrawn as a bold mark, not shrunk into noise.
- **Exact loops.** Each state is a pure function of time, so loops close with no seam.
- **Considerate by default.** It follows your text colour and respects reduced motion. Every orb on the page shares one animation loop, and drawing stops off-screen and in background tabs.

## Roadmap

- **Now:** `agent-orbs`, free and MIT.
- **Next:** more free components for agent interfaces: tool-call rows, streaming text, step timelines and source chips.
- **Later:** a complete, high-taste agent UI kit. Part of it will be free and part paid.

`agent-orbs` stays free and MIT, permanently.

## Get notified

New components ship to the list first, with a short note about how each one was designed.

**[Join the waitlist →](https://orbs.srcget.pro/#notify)**

No spam, one email per release. Starring the repo also helps.

## Contributing

Issues and pull requests are welcome.

```sh
git clone https://github.com/masudurui/agent-orbs
cd agent-orbs
npm install
npm run typecheck
npm run demo      # builds the package and bundles demo/index.html
```

- `src/engine/states.ts` holds the eight states. Each is a pure function `draw(painter, seconds)`.
- `src/engine/painter.ts` is the shared drawing vocabulary: surface circles, rings, orbs and trails.
- New states should reuse that vocabulary and include a dedicated under-40 px drawing.
- Please attach a short screen recording to any visual change.

## License

[MIT](./LICENSE). Free for personal and commercial use.

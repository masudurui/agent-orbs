/** No-React entry: `import { createAgentOrb } from 'agent-orbs/vanilla'`. */
import { AgentOrbEngine, type AgentOrbOptions } from './engine/engine';

export { AgentOrbEngine };
export type { AgentOrbOptions, AgentOrbTheme } from './engine/engine';
export { AGENT_ORB_STATES, STATES as AGENT_ORB_STATE_INFO } from './engine/states';
export type { AgentOrbState, AgentOrbStateInfo } from './engine/states';

/** Mount an orb into a <canvas> (size it with CSS) and get back the engine. */
export const createAgentOrb = (canvas: HTMLCanvasElement, options?: AgentOrbOptions): AgentOrbEngine =>
  new AgentOrbEngine(canvas, options);

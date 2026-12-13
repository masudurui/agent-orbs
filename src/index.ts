// React component
export { AgentOrb, ORB_SIZES } from './AgentOrb';
export type { AgentOrbProps, AgentOrbSize } from './AgentOrb';

// States: the list, their labels and metaphors
export { AGENT_ORB_STATES, STATES as AGENT_ORB_STATE_INFO } from './engine/states';
export type { AgentOrbState, AgentOrbStateInfo } from './engine/states';

// Engine (for advanced use: imperative control, seek, non-React hosts)
export { AgentOrbEngine } from './engine/engine';
export type { AgentOrbOptions, AgentOrbTheme, AgentOrbReducedMotion } from './engine/engine';
export type { Tier as AgentOrbDetailTier } from './engine/painter';

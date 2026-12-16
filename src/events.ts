/** The seven agent events the engine understands. */
export const AGENT_EVENTS = ['idle', 'greet', 'thinking', 'working', 'talking', 'done', 'error'] as const;

export type AgentEvent = (typeof AGENT_EVENTS)[number];

/** The five animation states every Personifold character ships with. */
export const MASCOT_STATES = ['idle', 'wave', 'thinking', 'talk', 'celebrate'] as const;

export type MascotState = (typeof MASCOT_STATES)[number];

/**
 * Agent event to mascot state, engine v0.
 * done plays celebrate and returns to idle after RETURN_TO_IDLE_MS.
 * error keeps the character on idle and shows the oops image over it for RETURN_TO_IDLE_MS.
 * working has no state of its own in v0 and reuses thinking.
 */
export const STATE_FOR_EVENT: Readonly<Record<AgentEvent, MascotState>> = Object.freeze({
  idle: 'idle',
  greet: 'wave',
  thinking: 'thinking',
  working: 'thinking',
  talking: 'talk',
  done: 'celebrate',
  error: 'idle',
});

/** How long done and error hold before the mascot goes back to idle, in milliseconds. */
export const RETURN_TO_IDLE_MS = 2500;

export function isAgentEvent(value: unknown): value is AgentEvent {
  return typeof value === 'string' && (AGENT_EVENTS as readonly string[]).includes(value);
}

/** The mascot state an event shows first (before any return to idle). */
export function stateForEvent(event: AgentEvent): MascotState {
  if (!isAgentEvent(event)) throw new RangeError(`Unknown agent event: ${String(event)}`);
  return STATE_FOR_EVENT[event];
}

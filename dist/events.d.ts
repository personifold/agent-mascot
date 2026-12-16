/** The seven agent events the engine understands. */
export declare const AGENT_EVENTS: readonly ["idle", "greet", "thinking", "working", "talking", "done", "error"];
export type AgentEvent = (typeof AGENT_EVENTS)[number];
/** The five animation states every Personifold character ships with. */
export declare const MASCOT_STATES: readonly ["idle", "wave", "thinking", "talk", "celebrate"];
export type MascotState = (typeof MASCOT_STATES)[number];
/**
 * Agent event to mascot state, engine v0.
 * done plays celebrate and returns to idle after RETURN_TO_IDLE_MS.
 * error keeps the character on idle and shows the oops image over it for RETURN_TO_IDLE_MS.
 * working has no state of its own in v0 and reuses thinking.
 */
export declare const STATE_FOR_EVENT: Readonly<Record<AgentEvent, MascotState>>;
/** How long done and error hold before the mascot goes back to idle, in milliseconds. */
export declare const RETURN_TO_IDLE_MS = 2500;
export declare function isAgentEvent(value: unknown): value is AgentEvent;
/** The mascot state an event shows first (before any return to idle). */
export declare function stateForEvent(event: AgentEvent): MascotState;

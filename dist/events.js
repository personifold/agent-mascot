/** The seven agent events the engine understands. */
export const AGENT_EVENTS = ['idle', 'greet', 'thinking', 'working', 'talking', 'done', 'error'];
/** The five animation states every Personifold character ships with. */
export const MASCOT_STATES = ['idle', 'wave', 'thinking', 'talk', 'celebrate'];
/**
 * Agent event to mascot state, engine v0.
 * done plays celebrate and returns to idle after RETURN_TO_IDLE_MS.
 * error keeps the character on idle and shows the oops image over it for RETURN_TO_IDLE_MS.
 * working has no state of its own in v0 and reuses thinking.
 */
export const STATE_FOR_EVENT = Object.freeze({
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
export function isAgentEvent(value) {
    return typeof value === 'string' && AGENT_EVENTS.includes(value);
}
/** The mascot state an event shows first (before any return to idle). */
export function stateForEvent(event) {
    if (!isAgentEvent(event))
        throw new RangeError(`Unknown agent event: ${String(event)}`);
    return STATE_FOR_EVENT[event];
}

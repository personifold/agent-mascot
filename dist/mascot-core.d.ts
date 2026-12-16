import { type AgentEvent, type MascotState } from './events.js';
/** Anything that can show one of the mascot states. */
export interface StatePlayer {
    setState(state: MascotState): void;
    destroy(): void;
}
/** Shows and hides the oops image over the character. */
export interface OopsOverlay {
    show(): void;
    hide(): void;
    destroy(): void;
}
export interface MascotCoreOptions {
    player: StatePlayer;
    oops?: OopsOverlay | null;
    /** How long done and error hold before idle. Defaults to 2500 ms. */
    holdMs?: number;
}
/**
 * The renderer-free part of the engine: it turns agent events into mascot states and runs the
 * timed returns to idle. AgentMascot wires it to a dotLottie player; tests wire it to fakes.
 */
export declare class MascotCore {
    private readonly player;
    private readonly oops;
    private readonly holdMs;
    private timer;
    private currentEvent;
    private currentState;
    private isDestroyed;
    private oopsShown;
    constructor({ player, oops, holdMs }: MascotCoreOptions);
    /** The last event set (idle again once a done or error has run its course). */
    get event(): AgentEvent;
    /** The state the character shows now. */
    get state(): MascotState;
    /** True while the oops image is on screen. */
    get oopsVisible(): boolean;
    get destroyed(): boolean;
    /** Move the mascot to the state for an agent event. Unknown events throw a RangeError. */
    set(event: AgentEvent): void;
    /** Stop the timers, remove the oops image and free the player. Later set() calls do nothing. */
    destroy(): void;
    private backToIdle;
    private apply;
    private hideOops;
    private clearTimer;
}

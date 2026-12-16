import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { AgentEvent, MascotState } from './events.js';
export interface AgentMascotOptions {
    /** The canvas the character is drawn on. */
    canvas: HTMLCanvasElement;
    /** URL of the character's .lottie file. */
    src: string;
    /** URL of the oops PNG shown over the canvas on error. Without it, error stays on idle. */
    oops?: string;
    /** The state machine id inside the .lottie. Defaults to 'mascot'. */
    machineId?: string;
    /** The text input of that state machine. Defaults to 'state'. */
    input?: string;
}
/** A dotLottie mascot whose animation state follows your AI agent. */
export declare class AgentMascot {
    /** The underlying dotLottie player, for anything the engine does not cover. */
    readonly player: DotLottie;
    private readonly core;
    constructor({ canvas, src, oops, machineId, input }: AgentMascotOptions);
    /** Show the state for an agent event: idle, greet, thinking, working, talking, done or error. */
    set(event: AgentEvent): void;
    /** The last event set (idle again once done or error has run its course). */
    get event(): AgentEvent;
    /** The animation state the character shows now. */
    get state(): MascotState;
    /** True while the oops image is on screen. */
    get oopsVisible(): boolean;
    /** Stop timers, remove the oops image and free the player. */
    destroy(): void;
}

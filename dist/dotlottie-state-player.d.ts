import type { StatePlayer } from './mascot-core.js';
/** The few dotLottie player calls the engine uses. DotLottie from @lottiefiles/dotlottie-web has them all. */
export interface DotLottieLike {
    readonly isLoaded: boolean;
    readonly isStateMachineRunning: boolean;
    addEventListener(type: 'load', listener: () => void): void;
    removeEventListener(type: 'load', listener: () => void): void;
    stateMachineLoad(id: string): boolean | Promise<boolean>;
    stateMachineStart(): boolean | Promise<boolean>;
    stateMachineSetStringInput(name: string, value: string): boolean | Promise<boolean>;
    destroy(): void | Promise<void>;
}
export interface DotLottieStatePlayerOptions {
    machineId: string;
    input: string;
}
/**
 * Drives a dotLottie state machine through one text input. A state set before the file has
 * loaded is kept and applied once it loads.
 */
export declare function dotLottieStatePlayer(player: DotLottieLike, { machineId, input }: DotLottieStatePlayerOptions): StatePlayer;

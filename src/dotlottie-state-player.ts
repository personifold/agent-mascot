import type { MascotState } from './events.js';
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
export function dotLottieStatePlayer(
  player: DotLottieLike,
  { machineId, input }: DotLottieStatePlayerOptions,
): StatePlayer {
  let wanted: MascotState = 'idle';
  let ready = false;

  const push = (): void => {
    if (ready) void player.stateMachineSetStringInput(input, wanted);
  };

  const onLoad = (): void => {
    if (!player.isStateMachineRunning) {
      void player.stateMachineLoad(machineId);
      void player.stateMachineStart();
    }
    ready = true;
    push();
  };

  player.addEventListener('load', onLoad);
  if (player.isLoaded) onLoad();

  return {
    setState(state: MascotState): void {
      wanted = state;
      push();
    },
    destroy(): void {
      ready = false;
      player.removeEventListener('load', onLoad);
      void player.destroy();
    },
  };
}

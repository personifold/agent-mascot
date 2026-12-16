import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { AgentEvent, MascotState } from './events.js';
import { MascotCore } from './mascot-core.js';
import { dotLottieStatePlayer } from './dotlottie-state-player.js';
import { createOopsOverlay } from './oops-overlay.js';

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
export class AgentMascot {
  /** The underlying dotLottie player, for anything the engine does not cover. */
  readonly player: DotLottie;
  private readonly core: MascotCore;

  constructor({ canvas, src, oops, machineId = 'mascot', input = 'state' }: AgentMascotOptions) {
    if (!canvas) throw new TypeError('AgentMascot needs a canvas');
    if (!src) throw new TypeError('AgentMascot needs a src (the .lottie URL)');
    this.player = new DotLottie({ canvas, src, autoplay: true, stateMachineId: machineId });
    this.core = new MascotCore({
      player: dotLottieStatePlayer(this.player, { machineId, input }),
      oops: oops ? createOopsOverlay(canvas, oops) : null,
    });
  }

  /** Show the state for an agent event: idle, greet, thinking, working, talking, done or error. */
  set(event: AgentEvent): void {
    this.core.set(event);
  }

  /** The last event set (idle again once done or error has run its course). */
  get event(): AgentEvent {
    return this.core.event;
  }

  /** The animation state the character shows now. */
  get state(): MascotState {
    return this.core.state;
  }

  /** True while the oops image is on screen. */
  get oopsVisible(): boolean {
    return this.core.oopsVisible;
  }

  /** Stop timers, remove the oops image and free the player. */
  destroy(): void {
    this.core.destroy();
  }
}

import { type AgentEvent, type MascotState, RETURN_TO_IDLE_MS, stateForEvent } from './events.js';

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
export class MascotCore {
  private readonly player: StatePlayer;
  private readonly oops: OopsOverlay | null;
  private readonly holdMs: number;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private currentEvent: AgentEvent = 'idle';
  private currentState: MascotState = 'idle';
  private isDestroyed = false;
  private oopsShown = false;

  constructor({ player, oops = null, holdMs = RETURN_TO_IDLE_MS }: MascotCoreOptions) {
    if (!player || typeof player.setState !== 'function') throw new TypeError('MascotCore needs a player');
    this.player = player;
    this.oops = oops;
    this.holdMs = holdMs;
  }

  /** The last event set (idle again once a done or error has run its course). */
  get event(): AgentEvent {
    return this.currentEvent;
  }

  /** The state the character shows now. */
  get state(): MascotState {
    return this.currentState;
  }

  /** True while the oops image is on screen. */
  get oopsVisible(): boolean {
    return this.oopsShown;
  }

  get destroyed(): boolean {
    return this.isDestroyed;
  }


  /** Move the mascot to the state for an agent event. Unknown events throw a RangeError. */
  set(event: AgentEvent): void {
    if (this.isDestroyed) return;
    const first = stateForEvent(event);
    this.clearTimer();
    this.hideOops();
    this.currentEvent = event;
    this.apply(first);

    if (event === 'done') {
      this.timer = setTimeout(() => this.backToIdle(), this.holdMs);
    } else if (event === 'error' && this.oops) {
      this.oops.show();
      this.oopsShown = true;
      this.timer = setTimeout(() => this.backToIdle(), this.holdMs);
    }
  }

  /** Stop the timers, remove the oops image and free the player. Later set() calls do nothing. */
  destroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.clearTimer();
    this.hideOops();
    this.oops?.destroy();
    this.player.destroy();
  }

  private backToIdle(): void {
    this.timer = undefined;
    if (this.isDestroyed) return;
    this.hideOops();
    this.currentEvent = 'idle';
    this.apply('idle');
  }

  private apply(state: MascotState): void {
    this.currentState = state;
    this.player.setState(state);
  }

  private hideOops(): void {
    if (this.oopsShown && this.oops) this.oops.hide();
    this.oopsShown = false;
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }
}

import { RETURN_TO_IDLE_MS, stateForEvent } from './events.js';
/**
 * The renderer-free part of the engine: it turns agent events into mascot states and runs the
 * timed returns to idle. AgentMascot wires it to a dotLottie player; tests wire it to fakes.
 */
export class MascotCore {
    player;
    oops;
    holdMs;
    timer;
    currentEvent = 'idle';
    currentState = 'idle';
    isDestroyed = false;
    oopsShown = false;
    constructor({ player, oops = null, holdMs = RETURN_TO_IDLE_MS }) {
        if (!player || typeof player.setState !== 'function')
            throw new TypeError('MascotCore needs a player');
        this.player = player;
        this.oops = oops;
        this.holdMs = holdMs;
    }
    /** The last event set (idle again once a done or error has run its course). */
    get event() {
        return this.currentEvent;
    }
    /** The state the character shows now. */
    get state() {
        return this.currentState;
    }
    /** True while the oops image is on screen. */
    get oopsVisible() {
        return this.oopsShown;
    }
    get destroyed() {
        return this.isDestroyed;
    }
    /** Move the mascot to the state for an agent event. Unknown events throw a RangeError. */
    set(event) {
        if (this.isDestroyed)
            return;
        const first = stateForEvent(event);
        this.clearTimer();
        this.hideOops();
        this.currentEvent = event;
        this.apply(first);
        if (event === 'done') {
            this.timer = setTimeout(() => this.backToIdle(), this.holdMs);
        }
        else if (event === 'error' && this.oops) {
            this.oops.show();
            this.oopsShown = true;
            this.timer = setTimeout(() => this.backToIdle(), this.holdMs);
        }
    }
    /** Stop the timers, remove the oops image and free the player. Later set() calls do nothing. */
    destroy() {
        if (this.isDestroyed)
            return;
        this.isDestroyed = true;
        this.clearTimer();
        this.hideOops();
        this.oops?.destroy();
        this.player.destroy();
    }
    backToIdle() {
        this.timer = undefined;
        if (this.isDestroyed)
            return;
        this.hideOops();
        this.currentEvent = 'idle';
        this.apply('idle');
    }
    apply(state) {
        this.currentState = state;
        this.player.setState(state);
    }
    hideOops() {
        if (this.oopsShown && this.oops)
            this.oops.hide();
        this.oopsShown = false;
    }
    clearTimer() {
        if (this.timer !== undefined)
            clearTimeout(this.timer);
        this.timer = undefined;
    }
}

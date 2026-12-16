import { DotLottie } from '@lottiefiles/dotlottie-web';
import { MascotCore } from './mascot-core.js';
import { dotLottieStatePlayer } from './dotlottie-state-player.js';
import { createOopsOverlay } from './oops-overlay.js';
/** A dotLottie mascot whose animation state follows your AI agent. */
export class AgentMascot {
    /** The underlying dotLottie player, for anything the engine does not cover. */
    player;
    core;
    constructor({ canvas, src, oops, machineId = 'mascot', input = 'state' }) {
        if (!canvas)
            throw new TypeError('AgentMascot needs a canvas');
        if (!src)
            throw new TypeError('AgentMascot needs a src (the .lottie URL)');
        this.player = new DotLottie({ canvas, src, autoplay: true, stateMachineId: machineId });
        this.core = new MascotCore({
            player: dotLottieStatePlayer(this.player, { machineId, input }),
            oops: oops ? createOopsOverlay(canvas, oops) : null,
        });
    }
    /** Show the state for an agent event: idle, greet, thinking, working, talking, done or error. */
    set(event) {
        this.core.set(event);
    }
    /** The last event set (idle again once done or error has run its course). */
    get event() {
        return this.core.event;
    }
    /** The animation state the character shows now. */
    get state() {
        return this.core.state;
    }
    /** True while the oops image is on screen. */
    get oopsVisible() {
        return this.core.oopsVisible;
    }
    /** Stop timers, remove the oops image and free the player. */
    destroy() {
        this.core.destroy();
    }
}

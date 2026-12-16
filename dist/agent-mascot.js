var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/events.ts
var AGENT_EVENTS = ["idle", "greet", "thinking", "working", "talking", "done", "error"];
var MASCOT_STATES = ["idle", "wave", "thinking", "talk", "celebrate"];
var STATE_FOR_EVENT = Object.freeze({
  idle: "idle",
  greet: "wave",
  thinking: "thinking",
  working: "thinking",
  talking: "talk",
  done: "celebrate",
  error: "idle"
});
var RETURN_TO_IDLE_MS = 2500;
function isAgentEvent(value) {
  return typeof value === "string" && AGENT_EVENTS.includes(value);
}
function stateForEvent(event) {
  if (!isAgentEvent(event)) throw new RangeError(`Unknown agent event: ${String(event)}`);
  return STATE_FOR_EVENT[event];
}

// src/mascot-core.ts
var MascotCore = class {
  constructor({ player, oops = null, holdMs = RETURN_TO_IDLE_MS }) {
    __publicField(this, "player");
    __publicField(this, "oops");
    __publicField(this, "holdMs");
    __publicField(this, "timer");
    __publicField(this, "currentEvent", "idle");
    __publicField(this, "currentState", "idle");
    __publicField(this, "isDestroyed", false);
    __publicField(this, "oopsShown", false);
    if (!player || typeof player.setState !== "function") throw new TypeError("MascotCore needs a player");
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
    if (this.isDestroyed) return;
    const first = stateForEvent(event);
    this.clearTimer();
    this.hideOops();
    this.currentEvent = event;
    this.apply(first);
    if (event === "done") {
      this.timer = setTimeout(() => this.backToIdle(), this.holdMs);
    } else if (event === "error" && this.oops) {
      this.oops.show();
      this.oopsShown = true;
      this.timer = setTimeout(() => this.backToIdle(), this.holdMs);
    }
  }
  /** Stop the timers, remove the oops image and free the player. Later set() calls do nothing. */
  destroy() {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.clearTimer();
    this.hideOops();
    this.oops?.destroy();
    this.player.destroy();
  }
  backToIdle() {
    this.timer = void 0;
    if (this.isDestroyed) return;
    this.hideOops();
    this.currentEvent = "idle";
    this.apply("idle");
  }
  apply(state) {
    this.currentState = state;
    this.player.setState(state);
  }
  hideOops() {
    if (this.oopsShown && this.oops) this.oops.hide();
    this.oopsShown = false;
  }
  clearTimer() {
    if (this.timer !== void 0) clearTimeout(this.timer);
    this.timer = void 0;
  }
};

// src/dotlottie-state-player.ts
function dotLottieStatePlayer(player, { machineId, input }) {
  let wanted = "idle";
  let ready = false;
  const push = () => {
    if (ready) void player.stateMachineSetStringInput(input, wanted);
  };
  const onLoad = () => {
    if (!player.isStateMachineRunning) {
      void player.stateMachineLoad(machineId);
      void player.stateMachineStart();
    }
    ready = true;
    push();
  };
  player.addEventListener("load", onLoad);
  if (player.isLoaded) onLoad();
  return {
    setState(state) {
      wanted = state;
      push();
    },
    destroy() {
      ready = false;
      player.removeEventListener("load", onLoad);
      void player.destroy();
    }
  };
}

// src/oops-overlay.ts
function createOopsOverlay(canvas, src) {
  const img = canvas.ownerDocument.createElement("img");
  img.src = src;
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.className = "agent-mascot-oops";
  img.draggable = false;
  const style = img.style;
  style.position = "absolute";
  style.pointerEvents = "none";
  style.objectFit = "contain";
  style.zIndex = "1";
  style.display = "none";
  canvas.insertAdjacentElement("afterend", img);
  return {
    show() {
      style.left = `${canvas.offsetLeft}px`;
      style.top = `${canvas.offsetTop}px`;
      style.width = `${canvas.offsetWidth}px`;
      style.height = `${canvas.offsetHeight}px`;
      style.display = "block";
    },
    hide() {
      style.display = "none";
    },
    destroy() {
      img.remove();
    }
  };
}

// src/adapters.ts
function fromStatus(mascot) {
  let last;
  let replying = false;
  return (status) => {
    if (status === last) return;
    last = status;
    switch (status) {
      case "submitted":
        replying = true;
        mascot.set("thinking");
        break;
      case "streaming":
        replying = true;
        mascot.set("talking");
        break;
      case "ready":
        if (replying) mascot.set("done");
        replying = false;
        break;
      case "error":
        replying = false;
        mascot.set("error");
        break;
      default:
        break;
    }
  };
}
async function* wrapStream(mascot, source) {
  let started = false;
  let settled = false;
  try {
    for await (const chunk of source) {
      if (!started) {
        started = true;
        mascot.set("talking");
      }
      yield chunk;
    }
    settled = true;
    mascot.set("done");
  } catch (error) {
    settled = true;
    mascot.set("error");
    throw error;
  } finally {
    if (!settled) mascot.set("idle");
  }
}

// src/mascot.ts
import { DotLottie } from "https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-web@0.84.0/+esm";
var AgentMascot = class {
  constructor({ canvas, src, oops, machineId = "mascot", input = "state" }) {
    /** The underlying dotLottie player, for anything the engine does not cover. */
    __publicField(this, "player");
    __publicField(this, "core");
    if (!canvas) throw new TypeError("AgentMascot needs a canvas");
    if (!src) throw new TypeError("AgentMascot needs a src (the .lottie URL)");
    this.player = new DotLottie({ canvas, src, autoplay: true, stateMachineId: machineId });
    this.core = new MascotCore({
      player: dotLottieStatePlayer(this.player, { machineId, input }),
      oops: oops ? createOopsOverlay(canvas, oops) : null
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
};

// src/index.ts
import { DotLottie as DotLottie2 } from "https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-web@0.84.0/+esm";
export {
  AGENT_EVENTS,
  AgentMascot,
  DotLottie2 as DotLottie,
  MASCOT_STATES,
  MascotCore,
  RETURN_TO_IDLE_MS,
  STATE_FOR_EVENT,
  createOopsOverlay,
  dotLottieStatePlayer,
  fromStatus,
  isAgentEvent,
  stateForEvent,
  wrapStream
};

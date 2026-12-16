// Small fakes shared by the tests: a state player, an oops overlay, a dotLottie player and a canvas.

export function fakePlayer() {
  const states = [];
  return {
    states,
    destroyed: 0,
    setState(state) {
      states.push(state);
    },
    destroy() {
      this.destroyed += 1;
    },
  };
}

export function fakeOops() {
  const calls = [];
  return {
    calls,
    visible: false,
    show() {
      calls.push('show');
      this.visible = true;
    },
    hide() {
      calls.push('hide');
      this.visible = false;
    },
    destroy() {
      calls.push('destroy');
    },
  };
}

export function fakeDotLottie({ loaded = false, running = false } = {}) {
  const listeners = new Map();
  const log = [];
  return {
    log,
    isLoaded: loaded,
    isStateMachineRunning: running,
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type, fn) {
      if (listeners.get(type) === fn) listeners.delete(type);
    },
    fire(type) {
      if (type === 'load') this.isLoaded = true;
      listeners.get(type)?.();
    },
    hasListener(type) {
      return listeners.has(type);
    },
    stateMachineLoad(id) {
      log.push(['load', id]);
      return true;
    },
    stateMachineStart() {
      log.push(['start']);
      this.isStateMachineRunning = true;
      return true;
    },
    stateMachineSetStringInput(name, value) {
      log.push(['input', name, value]);
      return true;
    },
    destroy() {
      log.push(['destroy']);
    },
  };
}

export function fakeCanvas() {
  const inserted = [];
  const doc = {
    createElement(tag) {
      const attrs = {};
      return {
        tag,
        style: {},
        attrs,
        removed: false,
        setAttribute(name, value) {
          attrs[name] = value;
        },
        remove() {
          this.removed = true;
        },
      };
    },
  };
  return {
    inserted,
    ownerDocument: doc,
    offsetLeft: 10,
    offsetTop: 20,
    offsetWidth: 320,
    offsetHeight: 300,
    insertAdjacentElement(where, el) {
      inserted.push([where, el]);
      return el;
    },
  };
}

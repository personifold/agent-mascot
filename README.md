## What is this?
A tiny, free engine that makes a mascot react to your AI agent: thinking, talking, done, oops. MIT licensed. Ships with Kagzi, our free fox (CC BY 4.0). Characters sold once, only to your product: https://personifold.com/agents

# agent-mascot

Framework-free TypeScript on the open-source dotLottie web player (`@lottiefiles/dotlottie-web`). You send it
agent events (`thinking`, `talking`, `done` and so on) and it moves a dotLottie character's state machine to the
matching animation.

## Install

No npm package: use the browser bundle from jsDelivr, or install straight from this repo.

Browser, no build step (an ES module):

```html
<canvas id="mascot" width="512" height="512" style="width: 240px; height: 240px"></canvas>
<script type="module">
  import { AgentMascot } from 'https://cdn.jsdelivr.net/gh/personifold/agent-mascot@v0.1.0/dist/agent-mascot.js';

  const mascot = new AgentMascot({
    canvas: document.getElementById('mascot'),
    src: '/kagzi/kagzi.lottie',
    oops: '/kagzi/oops.png',
  });

  mascot.set('thinking');
</script>
```

With a bundler, from the repo (pinned to the tag):

```sh
npm install github:personifold/agent-mascot#v0.1.0
```

```js
import { AgentMascot, fromStatus, wrapStream } from 'agent-mascot';
```

The browser bundle is the engine only (about 8 KB). It imports the dotLottie web player 0.84.0 from jsDelivr, and
the player fetches its WebAssembly file from a CDN too. With a bundler, the player comes from your own
`node_modules`; to host the WebAssembly file yourself, call `DotLottie.setWasmUrl(url)` (re-exported by this
package) before you create a mascot.

The `.lottie` file must be served over http(s): a browser will not load it from a `file://` address.

## API

### `new AgentMascot(options)`

| Option | Type | Default | What it is |
|---|---|---|---|
| `canvas` | `HTMLCanvasElement` | required | The canvas the character is drawn on |
| `src` | `string` | required | URL of the character's `.lottie` file |
| `oops` | `string` | none | URL of the oops PNG shown over the canvas on `error`. Without it, `error` stays on idle |
| `machineId` | `string` | `'mascot'` | The state machine id inside the `.lottie` |
| `input` | `string` | `'state'` | The text input of that state machine |

Every Personifold character, Kagzi included, uses the machine `mascot` and the input `state`, so the defaults fit.

### `mascot.set(event)`

Shows the state for an agent event (table below). An unknown event throws a `RangeError`. Any new event cancels a
pending return to idle and hides the oops image. Events set before the file has loaded are applied once it loads.

### `mascot.destroy()`

Stops the timers, removes the oops image and frees the player. Later `set()` calls do nothing.

Read-only extras: `mascot.event` (the last event, back to `idle` after done or error), `mascot.state` (the
animation state shown now), `mascot.oopsVisible` and `mascot.player` (the underlying dotLottie player).

### `fromStatus(mascot)`

For a chat UI built on the AI SDK `useChat` hook. Returns a function to call with each new `status`:

| `useChat` status | Event |
|---|---|
| `submitted` | `thinking` |
| `streaming` | `talking` |
| `ready`, after a reply | `done` |
| `error` | `error` |

The first `ready` (before any request), repeats of the same status and unknown values do nothing.

```tsx
const { status } = useChat();
const update = useMemo(() => fromStatus(mascot), [mascot]);
useEffect(() => update(status), [status]);
```

Checked on 16 Dec 2026 against the AI SDK docs (ai-sdk.dev, `useChat` reference) and the type
`ChatStatus = 'submitted' | 'streaming' | 'ready' | 'error'` in the `ai` package, version 7.1.7.

### `wrapStream(mascot, asyncIterable)`

For any streamed reply. Returns an async iterable that passes every chunk through unchanged: `talking` on the
first chunk, `done` when the stream ends, `error` if it throws (the error is rethrown). If your loop stops early,
the mascot goes back to idle.

```js
for await (const chunk of wrapStream(mascot, stream)) {
  output.textContent += chunk;
}
```

### Without the dotLottie player

`agent-mascot/core` exports the same logic with no player import: `MascotCore`, the event table
(`AGENT_EVENTS`, `STATE_FOR_EVENT`, `RETURN_TO_IDLE_MS`), both adapters, `dotLottieStatePlayer` and
`createOopsOverlay`. Give `MascotCore` any object with `setState(state)` and `destroy()` to drive another renderer.

## Agent event to mascot state

| Agent event | `set()` call | Mascot state | Note |
|---|---|---|---|
| idle | `set('idle')` | idle | |
| greet, or waiting on the user | `set('greet')` | wave | |
| thinking (request sent, no tokens yet) | `set('thinking')` | thinking | |
| working (a tool call is running) | `set('working')` | thinking | v0 has no separate working state, see below |
| talking (tokens streaming) | `set('talking')` | talk | |
| done (the reply or the job finished) | `set('done')` | celebrate, then idle after 2.5 s | |
| error | `set('error')` | the oops PNG over the canvas for 2.5 s, then idle | with no oops image, stays idle |

## The "working" state gap

The characters ship five animation states: idle, talk, celebrate, wave and thinking. There is no separate
animation for "a tool call is running" yet, so `working` shows the thinking animation in v0. Your code can already
send `working`; when a character gains its own working state, only the table changes.

## Examples

- `examples/html/`: plain HTML. Kagzi with one button per event. Serve the repo root with any local web server
  (for example `npx http-server -a 127.0.0.1 .`) and open `/examples/html/` on it.
- `examples/react/`: a React component, a scripted sample run and a `useChat` example. See its README.

## Develop

```sh
npm ci
npm run build   # dist/: ES modules with types, plus the browser bundle dist/agent-mascot.js
npm test        # builds, then runs the node tests
```

## Licence

- Engine code: MIT, see `LICENSE`.
- Kagzi (`examples/assets/kagzi/`): CC BY 4.0, see `examples/assets/kagzi/LICENSE.txt`. Credit line:
  `Mascot: Kagzi by Personifold (https://personifold.com/free-mascot)`
- The dotLottie web player (`@lottiefiles/dotlottie-web`) is a separate MIT-licensed package; it is not copied
  into this repo.

Kagzi is free for everyone, so it is not exclusive to your app. Want a character only your product will ever
have? https://personifold.com/agents

Questions: help@personifold.com

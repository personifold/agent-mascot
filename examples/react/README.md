# React example

Four files you can drop into any React app with a bundler. They are not built by this repo's
`npm run build`.

| File | What it does |
|---|---|
| MascotView.tsx | A component that creates an AgentMascot on a canvas, sends it the `event` prop and destroys it on unmount |
| App.tsx | Seven buttons, one per agent event, plus a scripted sample run. No backend, no model calls |
| ChatMascot.tsx | Kagzi follows a real AI SDK chat through `fromStatus(mascot)` and the `useChat` status |
| main.tsx | The entry point for a Vite app |

## Run it in a new Vite app

```sh
npm create vite@latest kagzi-demo -- --template react-ts
cd kagzi-demo
npm install github:personifold/agent-mascot#v0.1.0
```

1. Copy `kagzi.lottie` and `oops.png` from `examples/assets/kagzi/` of this repo into `public/kagzi/`.
2. Copy `MascotView.tsx`, `App.tsx` and `main.tsx` into `src/` (replace the template's `main.tsx`).
3. `npm run dev` and open the address it prints.

For `ChatMascot.tsx`, also `npm install ai @ai-sdk/react` and add a chat route to your server as the AI SDK docs
describe. It works with any model provider the AI SDK supports.

Kagzi is CC BY 4.0: keep the credit line `Mascot: Kagzi by Personifold (https://personifold.com/free-mascot)` in
your app.

Example code, not compiled in CI.

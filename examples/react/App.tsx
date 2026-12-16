// No backend needed: a scripted fake agent run, so you can see every event without a model.
import { useRef, useState } from 'react';
import { AGENT_EVENTS, type AgentEvent, type AgentMascot } from 'agent-mascot';
import { MascotView } from './MascotView';

const SAMPLE_RUN: Array<[AgentEvent, number]> = [
  ['greet', 1500],
  ['thinking', 1500],
  ['working', 1500],
  ['talking', 2500],
  ['done', 0],
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function App() {
  const mascotRef = useRef<AgentMascot | null>(null);
  const [last, setLast] = useState<AgentEvent>('idle');

  // Buttons call the mascot directly, so pressing the same event twice replays it (done, error).
  function send(event: AgentEvent) {
    mascotRef.current?.set(event);
    setLast(event);
  }

  async function runSample() {
    for (const [event, ms] of SAMPLE_RUN) {
      send(event);
      await wait(ms);
    }
  }

  return (
    <main style={{ textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <MascotView
        event="idle"
        src="/kagzi/kagzi.lottie"
        oops="/kagzi/oops.png"
        onReady={(mascot) => (mascotRef.current = mascot)}
      />
      <p>
        {AGENT_EVENTS.map((name) => (
          <button key={name} type="button" onClick={() => send(name)} aria-pressed={last === name}>
            {name}
          </button>
        ))}
      </p>
      <p>
        <button type="button" onClick={runSample}>Run a sample</button>
      </p>
      <p style={{ fontSize: 12 }}>Mascot: Kagzi by Personifold (https://personifold.com/free-mascot), CC BY 4.0</p>
    </main>
  );
}

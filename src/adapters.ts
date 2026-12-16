import type { AgentEvent } from './events.js';

/** Anything with a set(event) method: an AgentMascot, a MascotCore or your own wrapper. */
export interface MascotTarget {
  set(event: AgentEvent): void;
}

/** The chat status values of the AI SDK useChat hook. */
export type ChatStatus = 'submitted' | 'streaming' | 'ready' | 'error';

/**
 * Returns a function to call with each new chat status.
 * submitted -> thinking, streaming -> talking, ready after a reply -> done, error -> error.
 * A first ready (before any request) and repeats of the same status do nothing; unknown values are ignored.
 */
export function fromStatus(mascot: MascotTarget): (status: ChatStatus | string) => void {
  let last: string | undefined;
  let replying = false;
  return (status) => {
    if (status === last) return;
    last = status;
    switch (status) {
      case 'submitted':
        replying = true;
        mascot.set('thinking');
        break;
      case 'streaming':
        replying = true;
        mascot.set('talking');
        break;
      case 'ready':
        if (replying) mascot.set('done');
        replying = false;
        break;
      case 'error':
        replying = false;
        mascot.set('error');
        break;
      default:
        break;
    }
  };
}

/**
 * Passes every chunk of an async iterable through unchanged while the mascot follows it:
 * talking on the first chunk, done when the stream ends, error if it throws (the error is
 * rethrown). If the reader stops early, the mascot goes back to idle.
 */
export async function* wrapStream<T>(mascot: MascotTarget, source: AsyncIterable<T>): AsyncGenerator<T, void, undefined> {
  let started = false;
  let settled = false;
  try {
    for await (const chunk of source) {
      if (!started) {
        started = true;
        mascot.set('talking');
      }
      yield chunk;
    }
    settled = true;
    mascot.set('done');
  } catch (error) {
    settled = true;
    mascot.set('error');
    throw error;
  } finally {
    if (!settled) mascot.set('idle');
  }
}

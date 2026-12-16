import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromStatus, wrapStream } from '../dist/core.js';

function recorder() {
  const events = [];
  return { events, set: (event) => events.push(event) };
}

async function* chunks(items, failAfter) {
  let n = 0;
  for (const item of items) {
    if (n === failAfter) throw new Error('stream broke');
    n += 1;
    yield item;
  }
  if (failAfter !== undefined && n === failAfter) throw new Error('stream broke');
}

test('fromStatus maps a full chat turn: submitted, streaming, ready', () => {
  const mascot = recorder();
  const update = fromStatus(mascot);
  for (const status of ['ready', 'submitted', 'streaming', 'streaming', 'ready']) update(status);
  assert.deepEqual(mascot.events, ['thinking', 'talking', 'done']);
});

test('fromStatus: the first ready before any request does nothing', () => {
  const mascot = recorder();
  fromStatus(mascot)('ready');
  assert.deepEqual(mascot.events, []);
});

test('fromStatus: error maps to error, and the ready after it is not a done', () => {
  const mascot = recorder();
  const update = fromStatus(mascot);
  for (const status of ['submitted', 'error', 'ready']) update(status);
  assert.deepEqual(mascot.events, ['thinking', 'error']);
});

test('fromStatus: a reply that never streamed still ends with done', () => {
  const mascot = recorder();
  const update = fromStatus(mascot);
  for (const status of ['submitted', 'ready', 'submitted', 'streaming', 'ready']) update(status);
  assert.deepEqual(mascot.events, ['thinking', 'done', 'thinking', 'talking', 'done']);
});

test('fromStatus ignores unknown values', () => {
  const mascot = recorder();
  const update = fromStatus(mascot);
  update('loading');
  update('submitted');
  update('loading');
  assert.deepEqual(mascot.events, ['thinking']);
});

test('wrapStream: talking on the first chunk, done at the end, chunks passed through', async () => {
  const mascot = recorder();
  const seen = [];
  for await (const chunk of wrapStream(mascot, chunks(['Hel', 'lo', '!']))) {
    seen.push([chunk, [...mascot.events]]);
  }
  assert.deepEqual(seen, [
    ['Hel', ['talking']],
    ['lo', ['talking']],
    ['!', ['talking']],
  ]);
  assert.deepEqual(mascot.events, ['talking', 'done']);
});

test('wrapStream: an empty stream goes straight to done', async () => {
  const mascot = recorder();
  for await (const _ of wrapStream(mascot, chunks([]))) assert.fail('no chunks expected');
  assert.deepEqual(mascot.events, ['done']);
});

test('wrapStream: a throw sets error and is rethrown', async () => {
  const mascot = recorder();
  const seen = [];
  await assert.rejects(async () => {
    for await (const chunk of wrapStream(mascot, chunks(['a', 'b', 'c'], 2))) seen.push(chunk);
  }, /stream broke/);
  assert.deepEqual(seen, ['a', 'b']);
  assert.deepEqual(mascot.events, ['talking', 'error']);
});

test('wrapStream: a throw before any chunk sets error only', async () => {
  const mascot = recorder();
  await assert.rejects(async () => {
    for await (const _ of wrapStream(mascot, chunks(['a'], 0))) assert.fail('no chunks expected');
  });
  assert.deepEqual(mascot.events, ['error']);
});

test('wrapStream: a reader that stops early sends the mascot back to idle', async () => {
  const mascot = recorder();
  for await (const chunk of wrapStream(mascot, chunks(['a', 'b', 'c']))) {
    if (chunk === 'a') break;
  }
  assert.deepEqual(mascot.events, ['talking', 'idle']);
});

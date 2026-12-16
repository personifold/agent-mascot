import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AGENT_EVENTS, MASCOT_STATES, STATE_FOR_EVENT, RETURN_TO_IDLE_MS, stateForEvent, isAgentEvent } from '../dist/core.js';

test('the engine knows exactly the seven agent events', () => {
  assert.deepEqual([...AGENT_EVENTS], ['idle', 'greet', 'thinking', 'working', 'talking', 'done', 'error']);
});

test('each event maps to the state in the v0 table', () => {
  assert.deepEqual({ ...STATE_FOR_EVENT }, {
    idle: 'idle',
    greet: 'wave',
    thinking: 'thinking',
    working: 'thinking',
    talking: 'talk',
    done: 'celebrate',
    error: 'idle',
  });
  for (const event of AGENT_EVENTS) assert.ok(MASCOT_STATES.includes(stateForEvent(event)), event);
});

test('the hold before idle is 2.5 s', () => {
  assert.equal(RETURN_TO_IDLE_MS, 2500);
});

test('unknown events are rejected', () => {
  assert.equal(isAgentEvent('celebrate'), false);
  assert.equal(isAgentEvent(undefined), false);
  assert.equal(isAgentEvent('done'), true);
  assert.throws(() => stateForEvent('working-hard'), RangeError);
});

test('the table cannot be changed at run time', () => {
  assert.ok(Object.isFrozen(STATE_FOR_EVENT));
});

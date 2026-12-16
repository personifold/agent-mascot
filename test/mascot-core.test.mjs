import { test, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { MascotCore } from '../dist/core.js';
import { fakePlayer, fakeOops } from './helpers.mjs';

beforeEach(() => mock.timers.enable({ apis: ['setTimeout'] }));
afterEach(() => mock.timers.reset());

test('plain events set their state at once and stay there', () => {
  const player = fakePlayer();
  const mascot = new MascotCore({ player });
  for (const event of ['greet', 'thinking', 'working', 'talking', 'idle']) mascot.set(event);
  assert.deepEqual(player.states, ['wave', 'thinking', 'thinking', 'talk', 'idle']);
  mock.timers.tick(10_000);
  assert.deepEqual(player.states, ['wave', 'thinking', 'thinking', 'talk', 'idle']);
});

test('done plays celebrate, then idle after 2.5 s', () => {
  const player = fakePlayer();
  const mascot = new MascotCore({ player });
  mascot.set('done');
  assert.equal(mascot.state, 'celebrate');
  assert.equal(mascot.event, 'done');
  mock.timers.tick(2499);
  assert.equal(mascot.state, 'celebrate');
  mock.timers.tick(1);
  assert.equal(mascot.state, 'idle');
  assert.equal(mascot.event, 'idle');
  assert.deepEqual(player.states, ['celebrate', 'idle']);
});

test('a new event during the done hold cancels the return to idle', () => {
  const player = fakePlayer();
  const mascot = new MascotCore({ player });
  mascot.set('done');
  mock.timers.tick(1000);
  mascot.set('thinking');
  mock.timers.tick(5000);
  assert.deepEqual(player.states, ['celebrate', 'thinking']);
});

test('done twice restarts the 2.5 s hold', () => {
  const player = fakePlayer();
  const mascot = new MascotCore({ player });
  mascot.set('done');
  mock.timers.tick(2000);
  mascot.set('done');
  mock.timers.tick(2000);
  assert.equal(mascot.state, 'celebrate');
  mock.timers.tick(500);
  assert.equal(mascot.state, 'idle');
});

test('error shows the oops image for 2.5 s over idle, then hides it', () => {
  const player = fakePlayer();
  const oops = fakeOops();
  const mascot = new MascotCore({ player, oops });
  mascot.set('talking');
  mascot.set('error');
  assert.equal(mascot.state, 'idle');
  assert.equal(oops.visible, true);
  assert.equal(mascot.oopsVisible, true);
  mock.timers.tick(2499);
  assert.equal(oops.visible, true);
  mock.timers.tick(1);
  assert.equal(oops.visible, false);
  assert.equal(mascot.oopsVisible, false);
  assert.equal(mascot.state, 'idle');
  assert.equal(mascot.event, 'idle');
});

test('error with no oops image stays on idle', () => {
  const player = fakePlayer();
  const mascot = new MascotCore({ player });
  mascot.set('talking');
  mascot.set('error');
  assert.equal(mascot.state, 'idle');
  assert.equal(mascot.oopsVisible, false);
  mock.timers.tick(10_000);
  assert.deepEqual(player.states, ['talk', 'idle']);
});

test('a new event hides the oops image at once', () => {
  const oops = fakeOops();
  const mascot = new MascotCore({ player: fakePlayer(), oops });
  mascot.set('error');
  mascot.set('thinking');
  assert.equal(oops.visible, false);
  assert.equal(mascot.state, 'thinking');
  mock.timers.tick(5000);
  assert.equal(mascot.state, 'thinking');
});

test('unknown events throw and change nothing', () => {
  const player = fakePlayer();
  const mascot = new MascotCore({ player });
  mascot.set('talking');
  assert.throws(() => mascot.set('celebrate'), RangeError);
  assert.equal(mascot.state, 'talk');
  assert.deepEqual(player.states, ['talk']);
});

test('destroy stops timers, removes the oops image, frees the player and ignores later events', () => {
  const player = fakePlayer();
  const oops = fakeOops();
  const mascot = new MascotCore({ player, oops });
  mascot.set('error');
  mascot.destroy();
  assert.equal(mascot.destroyed, true);
  assert.equal(player.destroyed, 1);
  assert.deepEqual(oops.calls, ['show', 'hide', 'destroy']);
  mock.timers.tick(5000);
  mascot.set('talking');
  mascot.destroy();
  assert.deepEqual(player.states, ['idle']);
  assert.equal(player.destroyed, 1);
});

test('destroy during the done hold leaves the state alone', () => {
  const player = fakePlayer();
  const mascot = new MascotCore({ player });
  mascot.set('done');
  mascot.destroy();
  mock.timers.tick(5000);
  assert.deepEqual(player.states, ['celebrate']);
});

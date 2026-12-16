import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dotLottieStatePlayer, createOopsOverlay } from '../dist/core.js';
import { fakeDotLottie, fakeCanvas } from './helpers.mjs';

test('a state set before load is applied once the file loads, with the machine started', () => {
  const lottie = fakeDotLottie();
  const player = dotLottieStatePlayer(lottie, { machineId: 'mascot', input: 'state' });
  player.setState('wave');
  assert.deepEqual(lottie.log, []);
  lottie.fire('load');
  assert.deepEqual(lottie.log, [['load', 'mascot'], ['start'], ['input', 'state', 'wave']]);
  player.setState('talk');
  assert.deepEqual(lottie.log.at(-1), ['input', 'state', 'talk']);
});

test('a machine the player already runs is not loaded twice, and custom ids are used', () => {
  const lottie = fakeDotLottie({ loaded: true, running: true });
  const player = dotLottieStatePlayer(lottie, { machineId: 'fox', input: 'mood' });
  assert.deepEqual(lottie.log, [['input', 'mood', 'idle']]);
  player.setState('celebrate');
  assert.deepEqual(lottie.log.at(-1), ['input', 'mood', 'celebrate']);
});

test('destroy frees the player and drops the load listener', () => {
  const lottie = fakeDotLottie();
  const player = dotLottieStatePlayer(lottie, { machineId: 'mascot', input: 'state' });
  player.destroy();
  assert.equal(lottie.hasListener('load'), false);
  assert.deepEqual(lottie.log, [['destroy']]);
  player.setState('talk');
  assert.deepEqual(lottie.log, [['destroy']]);
});

test('the oops overlay sits over the canvas, hidden until shown, and is removed on destroy', () => {
  const canvas = fakeCanvas();
  const overlay = createOopsOverlay(canvas, 'oops.png');
  const [[where, img]] = canvas.inserted;
  assert.equal(where, 'afterend');
  assert.equal(img.tag, 'img');
  assert.equal(img.src, 'oops.png');
  assert.equal(img.style.position, 'absolute');
  assert.equal(img.style.pointerEvents, 'none');
  assert.equal(img.style.display, 'none');
  overlay.show();
  assert.equal(img.style.display, 'block');
  assert.deepEqual([img.style.left, img.style.top, img.style.width, img.style.height], ['10px', '20px', '320px', '300px']);
  overlay.hide();
  assert.equal(img.style.display, 'none');
  overlay.destroy();
  assert.equal(img.removed, true);
});

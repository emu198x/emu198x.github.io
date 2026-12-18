import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playerSize } from '../src/lib/player-size.js';

// The player's own rule (web-player/src/presentation.js, frameViewport): the
// largest whole step with floor((width + 0.5) / shown) and floor(height /
// frame height), on a canvas in the screen's display shape.
const step = ([width, ratio], { height, ratio: shape }) => {
  const canvasHeight = Math.round(width / Number(ratio));
  return Math.min(Math.floor((width + 0.5) / (height * shape)), Math.floor(canvasHeight / height));
};

const screens = {
  spectrum: [{ width: 352, height: 296, ratio: 1.2544756756756756 }, 2],
  c64: [{ width: 416, height: 312, ratio: 1.2492 }, 2],
  amiga: [{ width: 768, height: 576, ratio: 1.388 }, 1],
  nes: [{ width: 256, height: 240, ratio: 1.219047619047619 }, 2],
  gameBoy: [{ width: 160, height: 144, ratio: 160 / 144 }, 4],
};

test('each player gets the largest whole step that fits 800 by 640', () => {
  for (const [name, [shape, expected]] of Object.entries(screens)) {
    assert.equal(step(playerSize(shape), shape), expected, name);
  }
});

test('the box is in the screen’s display shape', () => {
  assert.equal(playerSize(screens.c64[0])[1], '1.2492');
});

test('a machine with no capture keeps the old size', () => {
  assert.deepEqual(playerSize(undefined), [760, '768 / 576']);
});

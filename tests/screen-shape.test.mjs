import { test } from 'node:test';
import assert from 'node:assert/strict';
import { captureTargets } from '../src/data/boot-screenshots.js';
import { pixelShapes } from '../src/data/pixel-shapes.js';
import { pixelShape } from '../src/lib/screen-shape.js';

const targets = captureTargets();

// Without a recorded shape a picture falls back to square pixels, which is
// wrong for nearly every machine and looks only slightly wrong on the page.
test('every published capture has a pixel shape', () => {
  const missing = targets.filter((target) => target.hasImage && !pixelShape(target.id)).map(({ id }) => id);
  assert.deepEqual(missing, []);
});

test('every pixel shape belongs to one capture', () => {
  const ids = pixelShapes.flatMap(([, list]) => list);
  assert.deepEqual(ids.filter((id, at) => ids.indexOf(id) !== at), []);
  const known = new Set(targets.map(({ id }) => id));
  assert.deepEqual(ids.filter((id) => !known.has(id)), []);
});

// A pixel shape recorded for the wrong width (half of it, say, for a capture
// that doubles every pixel) gives a picture no television could show.
// The CoCo's emulator draws an NTSC machine into a PAL-sized frame, so its
// pictures have extra border and come out nearly square: emu198x/emu198x#2839.
const knownWrong = new Set(['tandy-coco', 'tandy-coco-2']);

test('every capture is about the shape of a television, a monitor or a handheld', () => {
  for (const { id, shape } of targets.filter((target) => target.hasImage && !knownWrong.has(target.id))) {
    assert(shape.ratio > 1.1 && shape.ratio < 1.7, `${id} would be shown ${shape.ratio.toFixed(2)} times as wide as it is tall`);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DERIVE_ON, accessibleInk, contrastRatio } from '../src/lib/contrast.js';
import { machineColours, spotFor } from '../src/data/machine-colours.js';

test('each curated machine gets a fill for white text and an ink for text on paper', () => {
  for (const { prefix } of machineColours) {
    const spot = spotFor(`${prefix}x`);
    assert.ok(contrastRatio(spot.fill, '#ffffff') >= 4.5, `${prefix} fill`);
    assert.ok(contrastRatio(spot.ink, DERIVE_ON) >= 4.5, `${prefix} ink`);
    assert.ok(contrastRatio(spot.ink, '#ffffff') >= 4.5, `${prefix} ink on white`);
  }
});

test('every model of a curated machine takes its colour, and nothing else does', () => {
  assert.equal(spotFor('sinclair-zx-spectrum-issue2').ink, spotFor('sinclair-zx-spectrum').ink);
  assert.ok(spotFor('commodore-c64c-pal'));
  assert.ok(spotFor('commodore-amiga-a1200-pal'));
  assert.ok(spotFor('nintendo-nes-pal'));
  for (const id of ['nintendo-snes-pal', 'commodore-c128-pal', 'commodore-pet-4032', 'timex-tc2068', 'acorn-electron']) {
    assert.equal(spotFor(id), null, id);
  }
});

test('a colour that already meets the floor is left alone', () => {
  assert.equal(accessibleInk('#0055aa', DERIVE_ON), '#0055aa');
  assert.notEqual(accessibleInk('#706deb', DERIVE_ON), '#706deb');
});

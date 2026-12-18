import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playerHasItsRoms } from '../src/lib/browser-player.js';

const entry = {
  defaultVariant: 'a',
  variants: [
    { id: 'a', firmware: [{ id: 'rom', bundled: true }] },
    { id: 'b', firmware: [{ id: 'rom' }] },
    { id: 'c', firmware: [{ id: 'rom', bundled: true }, { id: 'extra', optional: true }] },
    { id: 'd', firmware: [] },
  ],
};

test('a player has its ROMs when every required one is built in', () => {
  assert.equal(playerHasItsRoms({ entry }), true, 'default variant');
  assert.equal(playerHasItsRoms({ entry, variant: 'c' }), true, 'optional ROMs do not count');
});

test('a player that needs a ROM from the visitor, or needs none at all, does not', () => {
  assert.equal(playerHasItsRoms({ entry, variant: 'b' }), false);
  assert.equal(playerHasItsRoms({ entry, variant: 'd' }), false);
  assert.equal(playerHasItsRoms(null), false);
});

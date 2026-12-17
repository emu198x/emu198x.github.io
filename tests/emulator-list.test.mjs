import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OTHER_MAKERS, groupByMaker, listEmulators } from '../src/lib/emulator-list.js';
import { EMULATORS } from '../src/data/emulators.js';
import { browserPlayerFor } from '../src/lib/browser-player.js';
import { loadSiteData } from '../src/lib/site-data.js';

const release = { repo: 'emu198x/emu198x', tag: 'v0.5.0', version: '0.5.0' };
const builds = [{ file: 'one.zip' }];
const machine = (machineId, crate, over = {}) => ({ machineId, crate, release, builds, captures: [], ...over });

test('machines that ship in one program are one entry', () => {
  const list = listEmulators({
    matrix: [machine('amiga-a500', 'emu198x-amiga'), machine('nes', 'emu198x-nes'), machine('amiga-a1200', 'emu198x-amiga')],
    descriptions: { 'emu198x-amiga': { name: 'Amiga', maker: 'Commodore', models: ['A500'], roms: 'a ROM' } },
  });
  assert.deepEqual(list.map(({ crate }) => crate), ['emu198x-amiga', 'emu198x-nes']);
  assert.ok(list[0].terms.includes('amiga-a1200'), 'a registry id should be searchable');
});

test('an emulator with no description is listed under its crate name', () => {
  const [entry] = listEmulators({ matrix: [machine('new', 'emu198x-new')], descriptions: {} });
  assert.equal(entry.name, 'emu198x-new');
  assert.equal(entry.described, false);
  assert.equal(entry.maker, OTHER_MAKERS);
  assert.deepEqual(entry.builds, builds);
});

test('an emulator with no archives is listed with no downloads', () => {
  const [entry] = listEmulators({ matrix: [machine('new', 'emu198x-new', { builds: [] })], descriptions: {} });
  assert.deepEqual(entry.builds, []);
});

test('what a visitor supplies is one sentence, with any note after it', () => {
  const needs = (words) => listEmulators({
    matrix: [machine('x', 'emu198x-x')], descriptions: { 'emu198x-x': { name: 'X', maker: 'X', models: [], ...words } },
  })[0].needs;
  assert.equal(needs({ roms: 'a ROM' }), 'You supply a ROM.');
  assert.equal(needs({ roms: null, note: 'Disks need a BIOS.' }), 'No system ROM needed. Disks need a BIOS.');
  assert.equal(listEmulators({ matrix: [machine('x', 'emu198x-x')], descriptions: {} })[0].needs, null);
});

test('the picture is a machine with a boot capture, the described one if it has one', () => {
  const boot = (hasImage) => ({ captures: [{ kind: 'boot', hasImage }] });
  const pictured = (matrix) => listEmulators({
    matrix, descriptions: { 'emu198x-x': { name: 'X', maker: 'X', models: [], roms: null, play: 'pal' } },
  })[0].pictured?.machineId ?? null;
  assert.equal(pictured([machine('ntsc', 'emu198x-x', boot(true)), machine('pal', 'emu198x-x', boot(true))]), 'pal');
  assert.equal(pictured([machine('ntsc', 'emu198x-x', boot(true)), machine('pal', 'emu198x-x', boot(false))]), 'ntsc');
  assert.equal(pictured([machine('ntsc', 'emu198x-x')]), null);
});

test('the browser link prefers the machine its description names', () => {
  const matrix = [machine('ntsc', 'emu198x-x'), machine('pal', 'emu198x-x')];
  const path = (playerFor, play) =>
    listEmulators({ matrix, descriptions: { 'emu198x-x': { name: 'X', maker: 'X', models: [], roms: null, play } }, playerFor })[0].playPath;
  assert.equal(path(() => true, 'pal'), '/systems/pal/');
  assert.equal(path(() => true), '/systems/ntsc/');
  assert.equal(path((id) => id === 'ntsc', 'pal'), '/systems/ntsc/');
  assert.equal(path(() => null), null);
});

test('makers with one emulator share the last group', () => {
  const emulators = [['ZX81', 'Sinclair'], ['ZX80', 'Sinclair'], ['Sord M5', 'Sord'], ['Atari 7800', 'Atari'], ['Atari 2600', 'Atari'], ['emu198x-new', OTHER_MAKERS]]
    .map(([name, maker]) => ({ name, maker }));
  assert.deepEqual(
    groupByMaker(emulators).map(({ maker, id, emulators: list }) => [maker, id, list.map(({ name }) => name)]),
    [
      ['Atari', 'atari', ['Atari 2600', 'Atari 7800']],
      ['Sinclair', 'sinclair', ['ZX80', 'ZX81']],
      [OTHER_MAKERS, 'other-makers', ['emu198x-new', 'Sord M5']],
    ],
  );
});

// A description for an emulator that has been renamed or removed would sit in
// the file unread. The other direction is a build warning, not a failure: a new
// emulator upstream should reach the page before anyone writes about it.
test('every description belongs to an emulator in the registry', () => {
  const crates = new Map();
  for (const { crate, machineId } of loadSiteData().fleet) crates.set(crate, [...(crates.get(crate) ?? []), machineId]);
  // The package's own copy: public/emulators is only there after a build.
  const catalog = JSON.parse(readFileSync(new URL('../node_modules/@emu198x/player/catalog.json', import.meta.url), 'utf8'));
  for (const [crate, { name, maker, models, roms, play, picture }] of Object.entries(EMULATORS)) {
    assert.ok(crates.has(crate), `${crate} is described and is not in the registry`);
    if (picture) assert.ok(crates.get(crate).includes(picture), `${crate} pictures ${picture}, which it does not run`);
    assert.ok(name && maker && Array.isArray(models), `${crate} is missing a name, maker or models`);
    assert.ok(roms === null || roms.length > 0, `${crate} does not say which ROMs it needs`);
    if (play) {
      assert.ok(crates.get(crate).includes(play), `${crate} links to ${play}, which it does not run`);
      assert.ok(browserPlayerFor(play, catalog), `${crate} links to ${play}, which has no browser player`);
    }
  }
});

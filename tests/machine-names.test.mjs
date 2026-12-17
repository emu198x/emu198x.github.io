import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MACHINES } from '../src/data/machines.js';
import { byModel, machineName, modelName, unnamed } from '../src/lib/machine-names.js';
import { loadSiteData } from '../src/lib/site-data.js';

const { fleet } = loadSiteData();

// A new machine upstream should reach the site before anyone names it, so a
// missing name is a build warning. A name for a machine that has gone is a
// line nobody will read again.
test('every name belongs to a machine in the registry', () => {
  const ids = new Set(fleet.map(({ machineId }) => machineId));
  for (const id of Object.keys(MACHINES)) assert.ok(ids.has(id), `${id} is named and is not in the registry`);
});

test('no two machines share a name', () => {
  const names = fleet.map(machineName);
  assert.deepEqual(names.filter((name, at) => names.indexOf(name) !== at), []);
});

test('no two machines in one emulator share a model name', () => {
  const seen = new Set();
  for (const entry of fleet) {
    const key = `${entry.crate}: ${modelName(entry)}`;
    assert.ok(!seen.has(key), key);
    seen.add(key);
  }
});

test('an unlisted machine takes its capture name, then its id, and sorts last', () => {
  const bare = { machineId: 'new-machine', captures: [] };
  const captured = { machineId: 'new-machine', captures: [{ kind: 'boot', name: 'New Machine' }] };
  assert.equal(machineName(bare), 'new-machine');
  assert.equal(machineName(captured), 'New Machine');
  assert.equal(modelName(captured), 'New Machine');
  assert.deepEqual(unnamed([bare, { machineId: 'oric' }]), ['new-machine']);
  assert.deepEqual([bare, { machineId: 'oric' }].sort(byModel).map(({ machineId }) => machineId), ['oric', 'new-machine']);
});

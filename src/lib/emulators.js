/**
 * Every emulator, with its downloads: loaded once per build and shared by the
 * downloads page, the systems index and each machine's page.
 *
 * The machines come from the flagship's registry and the archives from the
 * published releases, so an emulator added upstream appears on its own. Only
 * the words are written by hand, in src/data/.
 */
import { loadSiteData } from './site-data.js';
import { browserPlayerFor } from './browser-player.js';
import { listEmulators } from './emulator-list.js';
import { unnamed } from './machine-names.js';
import { buildMatrix, readMacApp, readReleases } from './releases.js';
import { EMULATORS } from '../data/emulators.js';
import catalog from '../../public/emulators/catalog.json';

let loading = null;

async function load() {
  const { fleet } = loadSiteData();
  const releases = await readReleases(fleet);
  const emulators = listEmulators({
    matrix: buildMatrix({ machines: fleet, releases }),
    descriptions: EMULATORS,
    playerFor: (machineId) => browserPlayerFor(machineId, catalog),
  });
  for (const emulator of emulators) {
    emulator.macApp = await readMacApp(emulator.crate, releases.main);
  }
  if (emulators.every(({ builds }) => builds.length === 0)) {
    throw new Error(`releases: v${releases.main.version} has no archives matching the machine registry`);
  }
  for (const { crate, described } of emulators) {
    if (!described) console.warn(`emulators: ${crate} has no description in src/data/emulators.js`);
  }
  for (const machineId of unnamed(fleet)) {
    console.warn(`emulators: ${machineId} has no name in src/data/machines.js`);
  }
  return { emulators, main: releases.main };
}

export function loadEmulators() {
  loading ??= load();
  return loading;
}

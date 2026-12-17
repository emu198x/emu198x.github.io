/**
 * The downloads page's list: one entry per emulator, grouped by maker.
 *
 * The registry has a row for every board, and a row is not a download: the
 * Amiga's fourteen share one program. The page used to show a card for each
 * row, so the same five archives appeared fourteen times over. This joins the
 * rows that ship in one program, and adds what `src/data/emulators.js` says
 * about it.
 */

/** The heading for makers with a single emulator. */
export const OTHER_MAKERS = 'Other makers';

const byName = (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true });

/**
 * One entry per crate with at least one archive. `playerFor` says whether a
 * machine has a browser player; the entry links to the first that does, or to
 * the one its description names.
 */
export function listEmulators({ matrix, descriptions, playerFor = () => null }) {
  const crates = new Map();
  for (const machine of matrix) {
    if (machine.builds.length === 0) continue;
    if (!crates.has(machine.crate)) crates.set(machine.crate, []);
    crates.get(machine.crate).push(machine);
  }

  return [...crates].map(([crate, machines]) => {
    const described = descriptions[crate];
    const { release, builds } = machines[0];
    const machineIds = machines.map((machine) => machine.machineId);
    const playable = [described?.play, ...machineIds].find((id) => id && playerFor(id));
    const entry = {
      crate,
      described: described !== undefined,
      name: described?.name ?? crate,
      maker: described?.maker ?? OTHER_MAKERS,
      models: described?.models ?? [],
      roms: described?.roms,
      note: described?.note ?? null,
      playPath: playable ? `/systems/${playable}/` : null,
      release,
      builds,
    };
    return {
      ...entry,
      terms: [entry.name, entry.maker, ...entry.models, ...(described?.also ?? []), crate, ...machineIds],
    };
  });
}

/**
 * Makers with two or more emulators get a group; the rest share the last one.
 * A heading for each of fourteen makers with one emulator would add fourteen
 * headings and no order.
 */
export function groupByMaker(emulators) {
  const makers = new Map();
  for (const emulator of emulators) {
    makers.set(emulator.maker, [...(makers.get(emulator.maker) ?? []), emulator]);
  }
  const groups = [];
  const others = [];
  for (const [maker, list] of makers) {
    if (maker !== OTHER_MAKERS && list.length > 1) groups.push({ maker, emulators: list.sort(byName) });
    else others.push(...list);
  }
  groups.sort((a, b) => a.maker.localeCompare(b.maker, 'en'));
  if (others.length > 0) groups.push({ maker: OTHER_MAKERS, emulators: others.sort(byName) });
  return groups.map((group) => ({
    ...group,
    id: group.maker.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  }));
}

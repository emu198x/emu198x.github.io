/**
 * What a page calls a machine. Every heading, link and table takes the name
 * from here, so one machine has one name across the site.
 */
import { MACHINES } from '../data/machines.js';
import { bootCapture } from './fleet.js';

const order = new Map(Object.keys(MACHINES).map((id, at) => [id, at]));

/** The machine's full name: its boot capture's, then its id, if unlisted. */
export function machineName(entry) {
  return MACHINES[entry.machineId]?.name ?? bootCapture(entry)?.name ?? entry.machineId;
}

/** What sets it apart from the other machines in its emulator. */
export function modelName(entry) {
  return MACHINES[entry.machineId]?.model ?? machineName(entry);
}

/** The order src/data/machines.js lists them in; anything unlisted comes last. */
export function byModel(a, b) {
  return (order.get(a.machineId) ?? Infinity) - (order.get(b.machineId) ?? Infinity) ||
    a.machineId.localeCompare(b.machineId);
}

export function unnamed(fleet) {
  return fleet.filter(({ machineId }) => !MACHINES[machineId]).map(({ machineId }) => machineId);
}

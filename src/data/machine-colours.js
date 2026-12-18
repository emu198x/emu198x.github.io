import { DERIVE_ON, accessibleInk } from '../lib/contrast.js';

// Each curated machine's primary colour: the page's one spot ink on that
// machine's pages (198x decisions/family-visual-identity.md §3). Code198x's
// system files declare them, with their sources: code198x/website,
// src/content/systems/*.yaml. Copy a new one from there; never pick one here.
// A machine with no curated colour keeps the project colour.
export const machineColours = [
  { prefix: 'sinclair-zx-spectrum', primary: '#c20000' }, // screen red
  { prefix: 'commodore-c64', primary: '#706deb' }, // VIC-II light blue
  { prefix: 'commodore-amiga-', primary: '#0055aa' }, // Workbench 1.x blue
  { prefix: 'nintendo-nes-', primary: '#e60012' }, // logo red
];

/**
 * The spot ink for a machine's pages, or null: `fill` carries white text and
 * `ink` is the colour set as text, each derived to clear 4.5:1 (§3a).
 */
export function spotFor(machineId) {
  const curated = machineColours.find(({ prefix }) => machineId.startsWith(prefix));
  if (!curated) return null;
  return { fill: accessibleInk(curated.primary, '#ffffff'), ink: accessibleInk(curated.primary, DERIVE_ON) };
}

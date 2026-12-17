import { readFileSync } from 'node:fs';
import { pixelShapes } from '../data/pixel-shapes.js';

const shapeById = new Map(pixelShapes.flatMap(([ratio, ids]) => ids.map((id) => [id, ratio])));

/** The pixel shape recorded for a capture, or undefined. */
export const pixelShape = (id) => shapeById.get(id);

/** Width and height from a PNG's header, which is always its first chunk. */
export function pngSize(path) {
  const header = readFileSync(path).subarray(0, 24);
  if (header.toString('latin1', 1, 4) !== 'PNG') throw new Error(`${path} is not a PNG`);
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
}

/**
 * The shape a capture should be shown in. Its file holds the machine's raw
 * pixels, and few machines had square ones, so shown as it stands a picture
 * comes out too wide or too narrow. The file itself is never changed.
 */
export function screenShape(id, path) {
  const { width, height } = pngSize(path);
  return { width, height, ratio: (width * (pixelShape(id) ?? 1)) / height };
}

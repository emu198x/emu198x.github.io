// How big to make a machine's browser player.
//
// The player scales a screen by whole steps by default, and falls back to a
// blurred fit when even one step does not fit its box. So the box is made the
// width of the largest whole step of the screen that fits within MAX_WIDTH by
// MAX_HEIGHT, in the screen's display shape. The player's own test is
// floor((width + 0.5) / shown) on device pixels; two pixels of headroom cover
// rounding between CSS and device pixels.
export const MAX_WIDTH = 800;
export const MAX_HEIGHT = 640;
const HEADROOM = 2;

/** [width in CSS pixels, aspect-ratio] for a screen, or the old default. */
export function playerSize(shape) {
  if (!shape) return [760, '768 / 576'];
  const shown = shape.height * shape.ratio;
  const step = Math.min(Math.floor(MAX_WIDTH / shown), Math.floor(MAX_HEIGHT / shape.height));
  if (step < 1) return [MAX_WIDTH, shape.ratio.toFixed(4)];
  return [Math.ceil(shown * step) + HEADROOM, shape.ratio.toFixed(4)];
}

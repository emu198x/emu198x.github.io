// How wide one pixel of each capture is against its height, on the screen the
// machine was made for. Each number is what Emu198x itself uses for that machine
// and video standard, from the runtime's `pixel_aspect_ratio`, so a picture here
// has the shape the emulator's window gives it. The emulator's reasoning is in
// its pixel-aspect-comes-from-the-raster decision.
//
// A capture with a doubled width or height has half or twice the number.

const PAL_TMS = 1.3819;
const NTSC_TMS = 8 / 7;
const PAL_FINE = 1.041;
const NTSC_FINE = 6 / 7;

export const pixelShapes = [
  // Computers on a PAL television
  [PAL_FINE, [
    'commodore-amiga-a1000-pal', 'commodore-amiga-a500-rev5-pal', 'commodore-amiga-a500-rev6a-pal',
    'commodore-amiga-a2000cr-rev6-pal', 'commodore-amiga-a500-plus-pal', 'commodore-amiga-a600-pal',
    'commodore-amiga-a500-rev5-pal-software', 'acorn-atom', 'acorn-atom-software', 'dragon-32',
    'zx-spectrum-128k', 'zx-spectrum-plus2', 'zx-spectrum-plus2a', 'zx-spectrum-plus2b', 'zx-spectrum-plus3',
  ]],
  [PAL_FINE / 2, ['commodore-amiga-a1200-pal', 'dragon-software']],
  [1.0549, ['zx-spectrum', 'zx-spectrum-16k', 'zx-spectrum-plus', 'pentagon-128', 'scorpion-zs256', 'sinclair-zx-spectrum-software']],
  [1.0549 / 2, ['timex-tc2048']],
  [0.9369, ['commodore-c64-pal-breadbin', 'commodore-c64c-pal', 'commodore-c128-pal', 'commodore-c64-software']],
  [1.1361, ['jupiter-ace', 'zx80', 'zx81', 'sinclair-zx81-software']],
  [0.9231, ['acorn-bbc-micro']],
  [0.4615, ['acorn-electron', 'acorn-electron-software', 'amstrad-cpc464', 'amstrad-cpc664', 'amstrad-cpc6128']],
  [0.4603, ['atari-520st-pal', 'atari-1040st-pal']],
  [1.2308, ['oric-atmos']],
  [PAL_TMS, ['memotech-mtx', 'tatung-einstein', 'sord-m5-pal']],

  // Computers on an NTSC television
  [NTSC_FINE, [
    'commodore-amiga-a1000-ntsc', 'commodore-amiga-a500-rev5-ntsc', 'commodore-amiga-a500-rev6a-ntsc',
    'commodore-amiga-a2000cr-rev6-ntsc', 'commodore-amiga-a500-plus-ntsc', 'commodore-amiga-a600-ntsc',
    'atari-800xl', 'mattel-aquarius',
  ]],
  [NTSC_FINE / 2, ['commodore-amiga-a1200-ntsc', 'tandy-coco', 'tandy-coco-2']],
  [0.75, ['commodore-c64-ntsc-breadbin', 'commodore-c64c-ntsc', 'commodore-c128-ntsc']],
  [1.5, ['commodore-vic-20']],
  [0.383, ['atari-520st-ntsc', 'atari-1040st-ntsc']],
  [NTSC_TMS, ['spectravideo-svi-328', 'sord-m5-ntsc']],
  [NTSC_TMS / 2, ['sony-hb-f1']],

  // Computers with a monitor of their own
  [0.8611, ['commodore-pet-2001n-32k', 'commodore-pet-4032']],
  [0.5644, ['commodore-pet-8032']],

  // Consoles
  [NTSC_TMS, [
    'nintendo-nes-ntsc', 'colecovision', 'sega-sg-1000-ntsc', 'sega-sg-1000-ii-ntsc', 'sega-master-system',
    'sega-master-system-japan', 'sega-master-system-1-ntsc', 'sega-master-system-2-ntsc', 'sega-mark-iii',
  ]],
  [1.388, [
    'sega-master-system-pal', 'sega-master-system-1-pal', 'sega-master-system-2-pal', 'nintendo-nes-pal',
  ]],
  [1.3753, ['sega-sg-1000-pal']],
  [NTSC_TMS / 2, ['nintendo-snes-ntsc']],
  [1.388 / 2, ['nintendo-snes-pal']],
  [0.9143, ['sega-mega-drive-japan', 'sega-genesis']],
  [1.1104, ['sega-mega-drive-europe']],
  [1.0227, ['snk-neo-geo']],
  [12 / 7, ['atari-2600']],
  [2.08, ['atari-2600-pal']],
  [NTSC_FINE, ['atari-5200-ca018087', 'atari-5200-ca020108', 'atari-5200-ca021374', 'atari-7800']],
  [1.041, ['atari-7800-pal']],

  // Handhelds
  [1, [
    'nintendo-game-boy', 'nintendo-game-boy-pocket', 'nintendo-super-game-boy', 'nintendo-super-game-boy-2',
    'nintendo-game-boy-color', 'nintendo-game-boy-advance',
  ]],
  [6 / 5, ['sega-game-gear']],
];

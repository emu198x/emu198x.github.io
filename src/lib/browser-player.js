// Physical board -> existing browser family/profile. IDs are stated rather
// than inferred from names: a published player can predate a board split.
export const boardProfiles = Object.freeze([
  ['commodore-amiga-a1000-pal', 'commodore-amiga', 'a1000'],
  ['commodore-amiga-a1000-ntsc', 'commodore-amiga', 'a1000-ntsc'],
  ['commodore-amiga-a500-rev5-pal', 'commodore-amiga', 'a500-a501'],
  ['commodore-amiga-a500-rev5-ntsc', 'commodore-amiga', 'a500-a501-ntsc'],
  ['commodore-amiga-a500-rev6a-pal', 'commodore-amiga', 'a500-maxed'],
  ['commodore-amiga-a500-rev6a-ntsc', 'commodore-amiga', 'a500-maxed-ntsc'],
  ['commodore-amiga-a2000cr-rev6-pal', 'commodore-amiga', 'a2000'],
  ['commodore-amiga-a2000cr-rev6-ntsc', 'commodore-amiga', 'a2000-ntsc'],
  ['commodore-amiga-a500-plus-pal', 'commodore-amiga', 'commodore-amiga-a500-plus-ecs-pal'],
  ['commodore-amiga-a500-plus-ntsc', 'commodore-amiga', 'commodore-amiga-a500-plus-ecs-ntsc'],
  ['commodore-amiga-a600-pal', 'commodore-amiga', 'commodore-amiga-a600-ecs-pal'],
  ['commodore-amiga-a600-ntsc', 'commodore-amiga', 'commodore-amiga-a600-ecs-ntsc'],
  ['commodore-amiga-a1200-pal', 'commodore-amiga', 'commodore-amiga-a1200-aga-pal'],
  ['commodore-amiga-a1200-ntsc', 'commodore-amiga', 'commodore-amiga-a1200-aga-ntsc'],
  ...['sega-sg-1000-ntsc', 'sega-sg-1000-pal', 'sega-sg-1000-ii-ntsc'].map(id => [id, 'sega-sg-1000', id]),
  ['nintendo-snes-ntsc', 'nintendo-snes', 'snes-ntsc'],
  ['nintendo-snes-pal', 'nintendo-snes', 'snes-pal'],
  ['commodore-c64-pal-breadbin', 'commodore-c64', 'pal'],
  ['commodore-c64-ntsc-breadbin', 'commodore-c64', 'ntsc'],
  ['commodore-c64c-pal', 'commodore-c64', 'c64c-pal'],
  ['commodore-c64c-ntsc', 'commodore-c64', 'c64c-ntsc'],
  ['commodore-c128-pal', 'commodore-c128', 'c128-pal'],
  ['commodore-c128-ntsc', 'commodore-c128', 'c128-ntsc'],
  ['atari-520st-pal', 'atari-st', '520st-pal'],
  ['atari-520st-ntsc', 'atari-st', '520st-ntsc'],
  ['atari-1040st-pal', 'atari-st', '1040st-pal'],
  ['atari-1040st-ntsc', 'atari-st', '1040st-ntsc'],
  ['amstrad-cpc464', 'amstrad-cpc', 'amstrad-cpc464'],
  ['amstrad-cpc664', 'amstrad-cpc', 'amstrad-cpc664'],
  ['amstrad-cpc6128', 'amstrad-cpc', 'amstrad-cpc6128'],
  ['nintendo-nes-ntsc', 'nintendo-nes', 'nintendo-nes-ntsc'],
  ['nintendo-nes-pal', 'nintendo-nes', 'nintendo-nes-pal'],
  ['sega-mega-drive-japan', 'sega-mega-drive', 'mega-drive-japan'],
  ['sega-genesis', 'sega-mega-drive', 'genesis'],
  ['sega-mega-drive-europe', 'sega-mega-drive', 'mega-drive-europe'],
  ['mattel-aquarius', 'mattel-aquarius', 'mattel-aquarius'],
  ['mattel-aquarius-pal', 'mattel-aquarius', 'mattel-aquarius-pal'],
  ['atari-800xl', 'atari-800xl', 'atari-800xl-ntsc'],
  ['atari-800xl-pal', 'atari-800xl', 'atari-800xl-pal'],
  ['atari-130xe-ntsc', 'atari-800xl', 'atari-130xe-ntsc'],
  ['atari-130xe-pal', 'atari-800xl', 'atari-130xe-pal'],
  ['atari-2600', 'atari-2600', 'atari-2600-ntsc'],
  ['atari-2600-pal', 'atari-2600', 'atari-2600-pal'],
  ...['atari-5200-ca018087', 'atari-5200-ca020108', 'atari-5200-ca021374'].map(id => [id, 'atari-5200', id]),
  ['atari-7800', 'atari-7800', 'atari-7800-ntsc'],
  ['atari-7800-pal', 'atari-7800', 'atari-7800-pal'],
  ['sinclair-zx80', 'sinclair-zx80', 'sinclair-zx80'],
  ['sinclair-zx80-usa', 'sinclair-zx80', 'sinclair-zx80-usa'],
  ['sinclair-zx81', 'sinclair-zx81', 'sinclair-zx81'],
  ['timex-ts1000', 'sinclair-zx81', 'timex-ts1000'],
  ['sinclair-zx-spectrum-issue1', 'sinclair-zx-spectrum', 'spectrum_48k_issue1'],
  ['sinclair-zx-spectrum-issue2', 'sinclair-zx-spectrum', 'spectrum_48k_issue2'],
  ...['issue3', 'issue3b', 'issue4a', 'issue4b', 'issue5-6c001e6', 'issue5-6c001e7', 'issue6a'].map(issue =>
    [`sinclair-zx-spectrum-${issue}`, 'sinclair-zx-spectrum', `spectrum_${issue.replace('-', '_')}_48k`]),
  ['timex-tc2068', 'sinclair-zx-spectrum', 'timex_tc2068'],
  ['timex-ts2068', 'sinclair-zx-spectrum', 'timex_ts2068'],
  ['acorn-bbc-micro', 'acorn-bbc-micro', 'acorn-bbc-micro-b'],
  ['acorn-bbc-micro-b-plus', 'acorn-bbc-micro', 'acorn-bbc-micro-b-plus'],
  ['acorn-bbc-master-128', 'acorn-bbc-micro', 'acorn-bbc-master-128'],
  ['commodore-pet-2001-320008', 'commodore-pet', 'commodore-pet-2001-320008-8k'],
  ['oric', 'oric-atmos', 'atmos'],
  ['dragon', 'dragon', 'dragon32'],
  ['dragon-64', 'dragon', 'dragon64'],
  ['tandy-coco', 'tandy-coco', 'coco1', {legacyFamily: 'dragon', name: 'Tandy CoCo 1'}],
  ['tandy-coco-2', 'tandy-coco', 'coco2', {legacyFamily: 'dragon', name: 'Tandy CoCo 2'}],
  ['nintendo-game-boy', 'nintendo-game-boy', 'dmg'],
  ['nintendo-game-boy-pocket', 'nintendo-game-boy', 'mgb'],
  ['nintendo-super-game-boy', 'nintendo-game-boy', 'sgb'],
  ['nintendo-super-game-boy-2', 'nintendo-game-boy', 'sgb2'],
  ['nintendo-game-boy-color', 'nintendo-game-boy', 'cgb'],
  ['nintendo-game-boy-advance', 'nintendo-game-boy', 'agb'],
  ['sega-master-system', 'sega-master-system', 'sms-ntsc'],
  ['sega-master-system-pal', 'sega-master-system', 'sms-pal'],
  ['sega-master-system-japan', 'sega-master-system', 'sms-japan-ntsc'],
  ['sega-master-system-1-ntsc', 'sega-master-system', 'sms1-ntsc'],
  ['sega-master-system-1-pal', 'sega-master-system', 'sms1-pal'],
  ['sega-master-system-2-ntsc', 'sega-master-system', 'sms2-ntsc'],
  ['sega-master-system-2-pal', 'sega-master-system', 'sms2-pal'],
  ['sega-mark-iii', 'sega-master-system', 'mark-iii'],
  ['sega-game-gear', 'sega-game-gear', 'game-gear'],
  ...['coleco-colecovision', 'commodore-vic-20', 'sord-m5', 'spectravideo-svi-328'].flatMap(family =>
    ['ntsc', 'pal'].map(region => [`${family}-${region}`, family, `${family}-${region}`])),
  ...['sony-hb-10p', 'toshiba-hx-10', 'mitsubishi-ml-f80', 'yamaha-cx5m', 'mitsubishi-ml-fx1', 'sony-hb-10']
    .map(id => [id, 'msx', id]),
  ['philips-vg-8235-00', 'msx2', 'philips-vg-8235'],
  ['sony-hb-f1', 'msx2', 'sony-hb-f1'],
  ['panasonic-fs-a1', 'msx2', 'panasonic-fs-a1'],
]);

export function browserPlayerFor(machineId, catalog) {
  // Verified 0.44.2 constructor: PAL A500 rev 5 with A501 RAM/clock only.
  // Catalogue selectors alone do not make the binding switch boards.
  if (machineId === 'commodore-amiga' || (machineId.startsWith('commodore-amiga-') && machineId !== 'commodore-amiga-a500-rev5-pal')) return null;
  // The pinned SG family can switch into the old PAL clock/phase contract.
  // Enable these board embeds after a corrected family module is published.
  if (['sega-sg-1000', 'sega-sg-1000-ntsc', 'sega-sg-1000-pal', 'sega-sg-1000-ii-ntsc'].includes(machineId)) return null;
  // Player 0.44.2's PET profiles use the old hybrid firmware/video contract.
  // Even its matching 40/80 ID strings do not qualify these corrected boards.
  // Enable exact mappings only after a corrected player has been published.
  if (['commodore-pet', 'commodore-pet-2001n-32k', 'commodore-pet-4032', 'commodore-pet-8032'].includes(machineId)) return null;
  if (['sega-sg-1000', 'microsoft-msx1', 'microsoft-msx2', 'sega-mega-drive', 'nintendo-nes', 'nintendo-snes', 'amstrad-cpc', 'atari-st', 'commodore-c64', 'commodore-c128'].includes(machineId)) return null;
  const board = boardProfiles.find(([id]) => id === machineId);
  if (board) {
    const [, family, variant, {legacyFamily, name} = {}] = board;
    // During a family split, older packages may still ship the same board
    // under its old family. Neither family may substitute a default.
    for (const id of legacyFamily ? [family, legacyFamily] : [family]) {
      const entry = catalog.find(item => item.id === id);
      if (entry?.variants?.some(item => item.id === variant)) {
        return name ? {entry, variant, name} : {entry, variant};
      }
    }
    return null;
  }
  const entry = catalog.find(item => item.id === machineId || item.aliases.includes(machineId));
  return entry ? {entry, variant: entry.variantAliases?.[machineId]} : null;
}

/**
 * Whether a player opens with every ROM its model needs built in, so the
 * visitor supplies nothing. `player` is what browserPlayerFor returns.
 */
export function playerHasItsRoms(player) {
  if (!player) return false;
  const id = player.variant ?? player.entry.defaultVariant;
  const firmware = player.entry.variants?.find((variant) => variant.id === id)?.firmware ?? [];
  const required = firmware.filter(({ optional }) => !optional);
  return required.length > 0 && required.every(({ bundled }) => bundled);
}

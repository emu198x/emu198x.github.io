/**
 * What a visitor needs to know about each emulator before downloading it.
 *
 * The registry joins machines to crates and says nothing a visitor would
 * recognise, so the names, the models and the ROMs are stated here, keyed by
 * crate. An emulator this file does not describe is still listed, under its
 * crate name, and the build prints a warning: a missing description must not
 * remove a download. An entry for an emulator the registry does not have fails
 * `tests/emulator-list.test.mjs`.
 *
 *   name     The emulator's heading.
 *   maker    The group it is listed under, when the maker has more than one.
 *   models   What it can be, as a visitor would say it. Read from the released
 *            program's own --model list, not from the registry, whose rows are
 *            boards: it has nine Spectrum issues and no 128. Empty when the
 *            only model is the name.
 *   also     Other names people search for. Never shown.
 *   roms     The system ROMs a visitor has to supply, or null when the
 *            emulator starts a cartridge without any. Checked by running each
 *            released program with an empty home folder.
 *   note     Anything a visitor would otherwise find out too late.
 *   play     Which machine's page to open for the browser player, when the
 *            first one with a player is not the obvious choice.
 *   picture  Which machine's capture to show for it, when not the one in
 *            play. A PAL machine shows a picture made for NTSC flattened.
 */
export const EMULATORS = {
  'emu198x-acorn-atom': {
    name: 'Acorn Atom',
    maker: 'Acorn',
    models: ['2.5 KB', '32 KB'],
    roms: 'the combined Atom ROM',
  },
  'emu198x-acorn-bbc-micro': {
    name: 'BBC Micro',
    maker: 'Acorn',
    models: ['Model B', 'Model B+', 'Master 128'],
    also: ['Acorn BBC Micro', 'Beeb', 'BBC B', 'BBC Master'],
    roms: 'the MOS, BASIC and teletext character ROMs',
    play: 'acorn-bbc-micro',
  },
  'emu198x-acorn-electron': {
    name: 'Acorn Electron',
    maker: 'Acorn',
    models: ['Electron', 'Electron with Plus 3'],
    roms: 'the Electron OS and BBC BASIC II ROMs',
  },
  'emu198x-amiga': {
    name: 'Commodore Amiga',
    maker: 'Commodore',
    models: ['A500', 'A500+', 'A600', 'A1000', 'A1200', 'A2000'],
    also: ['Amiga 500', 'Amiga 500 Plus', 'Amiga 600', 'Amiga 1000', 'Amiga 1200', 'Amiga 2000', 'GVP A530', 'OCS', 'ECS', 'AGA'],
    roms: 'a Kickstart ROM',
  },
  'emu198x-amstrad-cpc': {
    name: 'Amstrad CPC',
    maker: 'Amstrad',
    models: ['CPC 464', 'CPC 664', 'CPC 6128'],
    roms: 'the CPC firmware, and AMSDOS for the 664 and 6128',
  },
  'emu198x-apple-ii': {
    name: 'Apple II',
    maker: 'Apple',
    models: ['Original Apple II'],
    also: ['Apple 2', 'Apple ]['],
    roms: 'the Monitor and Integer BASIC ROM, and the character set',
  },
  'emu198x-atari-2600': {
    name: 'Atari 2600',
    maker: 'Atari',
    models: ['NTSC', 'PAL'],
    also: ['VCS'],
    roms: null,
  },
  'emu198x-atari-5200': {
    name: 'Atari 5200',
    maker: 'Atari',
    models: ['Four-port', 'Two-port'],
    also: ['SuperSystem'],
    roms: 'the 5200 BIOS',
  },
  'emu198x-atari-7800': {
    name: 'Atari 7800',
    maker: 'Atari',
    models: ['NTSC', 'PAL'],
    also: ['ProSystem'],
    roms: null,
  },
  'emu198x-atari-800xl': {
    name: 'Atari 800XL and 130XE',
    maker: 'Atari',
    models: ['800XL', '130XE'],
    also: ['Atari 8-bit'],
    roms: 'the XL OS ROM, and Atari BASIC if you want it',
    note: 'Cartridges start without them.',
    play: 'atari-800xl',
  },
  'emu198x-atari-st': {
    name: 'Atari ST',
    maker: 'Atari',
    models: ['520ST', '1040ST'],
    roms: 'a TOS ROM',
  },
  'emu198x-c64': {
    name: 'Commodore 64 and 128',
    maker: 'Commodore',
    models: ['C64', 'C64C', 'C128'],
    also: ['CBM 64', 'SID'],
    roms: 'the KERNAL, BASIC and character ROMs',
    play: 'commodore-c64-pal-breadbin',
  },
  'emu198x-colecovision': {
    name: 'ColecoVision',
    maker: 'Coleco',
    models: ['NTSC', 'PAL'],
    roms: 'the ColecoVision BIOS',
  },
  'emu198x-commodore-pet': {
    name: 'Commodore PET',
    maker: 'Commodore',
    models: ['2001', '2001N / 3032', '4032', '8032'],
    also: ['CBM'],
    roms: 'the KERNAL, BASIC, editor and character ROMs',
  },
  'emu198x-commodore-vic-20': {
    name: 'Commodore VIC-20',
    maker: 'Commodore',
    models: ['NTSC', 'PAL'],
    also: ['VC-20', 'VC20'],
    roms: 'the KERNAL, BASIC and character ROMs',
  },
  'emu198x-dragon': {
    name: 'Dragon 32 and 64',
    maker: 'Dragon Data',
    models: ['Dragon 32', 'Dragon 64'],
    roms: 'the Dragon BASIC ROM, or both ROMs for the 64',
  },
  'emu198x-game-boy': {
    name: 'Game Boy',
    maker: 'Nintendo',
    models: ['Game Boy', 'Pocket', 'Color', 'Super Game Boy', 'Super Game Boy 2', 'Advance'],
    also: ['Nintendo Game Boy', 'Gameboy', 'DMG', 'GBC', 'GBA', 'SGB', 'Colour'],
    roms: null,
    note: 'The Advance runs Game Boy Color games only.',
    picture: 'nintendo-game-boy-color',
  },
  'emu198x-jupiter-ace': {
    name: 'Jupiter Ace',
    maker: 'Jupiter Cantab',
    models: ['3 KB', '16 KB', '48 KB'],
    roms: 'the Ace Forth ROM',
  },
  'emu198x-mattel-aquarius': {
    name: 'Mattel Aquarius',
    maker: 'Mattel',
    models: ['NTSC', 'PAL'],
    roms: 'the BASIC and character ROMs',
  },
  'emu198x-memotech-mtx': {
    name: 'Memotech MTX',
    maker: 'Memotech',
    models: ['MTX 500', 'MTX 512'],
    roms: 'the MTX OS and BASIC ROM',
  },
  'emu198x-msx': {
    name: 'MSX and MSX2',
    maker: 'MSX',
    models: ['Sony HB-10 and HB-10P', 'Toshiba HX-10', 'Mitsubishi ML-F80 and ML-FX1', 'Yamaha CX5M', 'Philips VG-8235', 'Sony HB-F1', 'Panasonic FS-A1'],
    roms: 'the main MSX ROM, and the SUB-ROM for MSX2',
  },
  'emu198x-nes': {
    name: 'NES',
    maker: 'Nintendo',
    models: ['NTSC', 'PAL'],
    also: ['Nintendo Entertainment System', 'Famicom', 'Famicom Disk System', 'FDS'],
    roms: null,
    note: 'Famicom Disk System games need its BIOS.',
  },
  'emu198x-oric-atmos': {
    name: 'Oric-1 and Atmos',
    maker: 'Oric',
    models: ['Oric-1', 'Atmos'],
    also: ['Tangerine'],
    roms: 'the BASIC and OS ROM for your model',
  },
  'emu198x-sega-game-gear': {
    name: 'Game Gear',
    maker: 'Sega',
    models: [],
    also: ['Sega Game Gear', 'GameGear'],
    roms: null,
  },
  'emu198x-sega-master-system': {
    name: 'Master System',
    maker: 'Sega',
    models: ['Master System', 'Master System II', 'Mark III'],
    also: ['Sega Master System', 'SMS', 'Master System 2', 'Mark 3'],
    roms: null,
    play: 'sega-master-system-pal',
    picture: 'sega-master-system',
  },
  'emu198x-sega-mega-drive': {
    name: 'Mega Drive',
    maker: 'Sega',
    models: ['Mega Drive', 'Genesis'],
    also: ['Sega Mega Drive', 'Sega Genesis'],
    roms: null,
    play: 'sega-mega-drive-europe',
    picture: 'sega-mega-drive-japan',
  },
  'emu198x-sega-sg-1000': {
    name: 'SG-1000',
    maker: 'Sega',
    models: ['SG-1000', 'SG-1000 II'],
    also: ['Sega SG-1000'],
    roms: null,
  },
  'emu198x-sinclair-zx80': {
    name: 'ZX80',
    maker: 'Sinclair',
    models: ['1 KB', '16 KB', 'US model'],
    also: ['Sinclair ZX80'],
    roms: 'the ZX80 ROM',
  },
  'emu198x-sinclair-zx81': {
    name: 'ZX81',
    maker: 'Sinclair',
    models: ['ZX81', 'Timex Sinclair 1000'],
    also: ['Sinclair ZX81', 'TS1000', 'TS 1000'],
    roms: 'the ZX81 ROM',
  },
  'emu198x-snes': {
    name: 'Super Nintendo',
    maker: 'Nintendo',
    models: ['NTSC', 'PAL', 'Super Famicom'],
    also: ['SNES', 'Super NES', 'Super Nintendo Entertainment System'],
    roms: null,
  },
  'emu198x-snk-neo-geo': {
    name: 'Neo Geo AES',
    maker: 'SNK',
    models: [],
    also: ['NeoGeo'],
    roms: 'the AES BIOS',
  },
  'emu198x-sord-m5': {
    name: 'Sord M5',
    maker: 'Sord',
    models: ['NTSC', 'PAL'],
    roms: 'the M5 monitor ROM',
  },
  'emu198x-spectravideo-svi-328': {
    name: 'Spectravideo SVI-328',
    maker: 'Spectravideo',
    models: ['NTSC', 'PAL'],
    roms: 'the SVI-328 system ROM',
  },
  'emu198x-spectrum': {
    name: 'ZX Spectrum',
    maker: 'Sinclair',
    models: ['16K', '48K', 'Spectrum+', '128', '+2', '+2A', '+2B', '+3', 'Pentagon 128', 'Scorpion ZS-256', 'Timex TC2048, TC2068 and TS2068'],
    also: ['Sinclair ZX Spectrum', 'Speccy', 'Spectrum 128K', 'Spectrum Plus 2', 'Spectrum Plus 2A', 'Spectrum Plus 3'],
    roms: 'the ROM for your model',
    play: 'sinclair-zx-spectrum',
  },
  'emu198x-tandy-coco': {
    name: 'Tandy Color Computer',
    maker: 'Tandy',
    models: ['CoCo 1', 'CoCo 2'],
    also: ['TRS-80 Color Computer', 'Colour Computer'],
    roms: 'the Color BASIC ROM',
  },
  'emu198x-tatung-einstein': {
    name: 'Tatung Einstein',
    maker: 'Tatung',
    models: ['TC-01'],
    roms: 'the MOS ROM',
  },
};

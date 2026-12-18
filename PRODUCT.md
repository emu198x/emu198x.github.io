# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**First: people who want to play.** Players, collectors and returning owners who
want an accurate, free emulator for a machine they care about. They arrive from a
search or a link, look for their machine, judge whether it is good enough, and
download it or try it in the browser. Many know the machine better than the
site does.

**Also served, in this order:**

- Developers and automators who drive emulators headlessly: tests, CI, captures,
  JSON scripts, MCP clients and AI agents.
- People writing new software for these machines, including Code198x learners.
- People who judge emulators by test suites and hardware evidence.

The later readers should find their pages easily, but the site leads with the
machines and with playing them.

## Product Purpose

Emu198x is a multi-system emulator suite for vintage computers and consoles. Its
aim, for each system, is to match or beat the emulator people already use, on
each operating system it ships for. A system passes when it is accurate and runs
at full speed; the desktop experience and the developer tools follow. Depth comes
before breadth: the Spectrum, Commodore 64, NES and Amiga come first.

The website's job is to help a visitor find their machine, see how well
Emu198x runs it, try it, and download it.

## Positioning

- **Checkable accuracy.** Claims are measured and published with their evidence,
  such as boot captures and test results, and the kind of evidence is named.
  Nothing is merely asserted.
- **Scriptable and headless.** Every machine can be driven by a JSON script or an
  MCP client and gives the same frames every time.
- **Many machines, one suite.** The same controls, options and tools on each
  machine.
- **Free, open and in the browser.** Free and open source, with a player on each
  system page that needs no install.

## Operating Context

- Visitors compare Emu198x with the emulator they already use for a machine.
- The site is static, built with Astro and deployed to GitHub Pages.
- The changelog, the system registry and the accuracy evidence come from the
  Emu198x repository at build time.
- Each system page embeds the shared browser player, the `@emu198x/player` npm
  package, pinned to a release.
- Downloads come from GitHub releases; the downloads page picks the visitor's
  operating system and shows every build for it.
- Windows and Linux builds are unverified until they are tested; say so where it
  matters.

## Capabilities and Constraints

- **Free to host.** Static pages on free tiers only; no server costs.
- **No firmware or visitor media on the site.** The site copies no ROM, BIOS or
  game. The only firmware is what the player's publish job compiles in (the
  Spectrum 48K ROM). Bundled demos are the project's own test cards, built from
  source.
- **Counts come from the registry.** Machine counts, surfaces and evidence are
  computed at build time from the same data, never typed into a page.
- **Truthful status.** Planned work is labelled as planned. Primary and extended
  machines are counted from each machine's own evidence.

## Brand Commitments

- The Emu198x wordmark from the family logo suite, used unchanged: `EMU` in the
  Emu198x colour and `198x` in the family suffix colour, or a one-colour
  variant.
- The family visual identity is binding (umbrella
  `decisions/family-visual-identity.md`): its wordmark, palette, typefaces and
  one spot ink per page, with machine content taking the spot ink first.
- Captures are evidence: shown whole, untinted, at whole-number scales and in the
  machine's display shape.
- Plain voice: short words, facts and sourced detail, no hype.

## Evidence on Hand

- Boot captures for each machine in `public/media/boot/`, with their provenance
  in `src/data/boot-screenshots.js`.
- Emu198x test cards for many machines, drawn by each machine's own hardware.
- The accuracy page's evidence levels, from captures of original machines down
  to self-minted regression images.
- The changelog and release history.
- No testimonials, reviews, user counts or benchmark comparisons exist. Don't
  invent them.

## Product Principles

1. Lead with the machine and with playing it.
2. Every claim on the page is one the visitor could check.
3. Say what is unverified or planned, plainly.
4. One suite: the same experience on every machine.
5. Free and open, with nothing to install to try it.

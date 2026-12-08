/**
 * The release matrix: which archive a reader needs, for which machine, on
 * which target.
 *
 * Nothing here enumerates machines. The machine axis comes from the registry
 * — the same `readRegistry` join that drives /systems/ and the homepage — so
 * a machine added upstream appears on /downloads/ in the next build instead
 * of waiting for someone to remember this file. The page listed six binaries
 * against a release of thirty for exactly that reason.
 *
 * The join from a machine to its archive is `crate`, and only `crate`. Eight
 * of the thirty machine ids differ from their crate name
 * (`sinclair-zx-spectrum` ships as `emu198x-spectrum`), so a name built from
 * `machineId` would 404 on eight of every thirty links. systems.toml exists
 * because inferring that join by pattern produced wrong answers three times.
 *
 * Counted, not estimated: this comment said nine until someone counted. The
 * number is incidental — the join is read per machine and would be right at
 * any count — but a wrong number in a comment about not guessing is a poor
 * advertisement for the rule.
 */
export const REPO = 'emu198x/emu198x';

/**
 * The five targets the release builds, in the order the page lists them.
 *
 * Apple silicon leads macOS deliberately. It is the majority Mac in the
 * period this release ships into, and the ordering has to be right in the
 * HTML because it is the ordering a reader gets when no script runs and when
 * the architecture cannot be established — which, on Safari, is always.
 *
 * `os` and `arch` are what the browser-side detection matches on. They are
 * not derived from the target triple at runtime: the triple is a build
 * identifier and reading meaning out of its substrings is the same guess
 * this module refuses to make about crate names.
 */
export const TARGETS = [
  {
    id: 'aarch64-apple-darwin',
    os: 'macos',
    arch: 'arm64',
    osLabel: 'macOS',
    archLabel: 'Apple silicon',
    hint: 'M1 and later',
    ext: 'tar.gz',
  },
  {
    id: 'x86_64-apple-darwin',
    os: 'macos',
    arch: 'x64',
    osLabel: 'macOS',
    archLabel: 'Intel',
    hint: 'Macs before Apple silicon',
    ext: 'tar.gz',
  },
  {
    id: 'x86_64-pc-windows-msvc',
    os: 'windows',
    arch: 'x64',
    osLabel: 'Windows',
    archLabel: 'x86-64',
    hint: '64-bit Windows',
    ext: 'zip',
  },
  {
    id: 'aarch64-unknown-linux-gnu',
    os: 'linux',
    arch: 'arm64',
    osLabel: 'Linux',
    archLabel: 'ARM64',
    hint: 'glibc, 64-bit ARM',
    ext: 'tar.gz',
  },
  {
    id: 'x86_64-unknown-linux-gnu',
    os: 'linux',
    arch: 'x64',
    osLabel: 'Linux',
    archLabel: 'x86-64',
    hint: 'glibc, 64-bit',
    ext: 'tar.gz',
  },
];

const SEMVER = /^\d+\.\d+\.\d+$/;

/**
 * Every archive extension cargo-dist can emit. Releases up to v0.22.2 shipped
 * `.tar.xz` on Unix targets; later ones ship `.tar.gz`, which packages in a
 * fraction of the time. Listed longest-first so `tar.gz` is tried as a whole
 * rather than matching a bare `gz`.
 */
export const ARCHIVE_EXTENSIONS = ['tar.zst', 'tar.gz', 'tar.xz', 'zip'];

/**
 * The archive a machine's crate ships as, on one target.
 *
 * With a release manifest to hand, the name is whichever archive that release
 * actually published for the crate and target, so a page built against an
 * older release keeps its links when the format changes. Without one, the
 * target's current default extension.
 */
export function assetName(crate, target, releaseAssets) {
  if (typeof crate !== 'string' || crate.length === 0) {
    throw new Error('releases: a machine reached the download matrix with no crate name');
  }
  if (releaseAssets instanceof Set) {
    for (const ext of ARCHIVE_EXTENSIONS) {
      const name = `${crate}-${target.id}.${ext}`;
      if (releaseAssets.has(name)) return name;
    }
  }
  return `${crate}-${target.id}.${target.ext}`;
}

export function assetUrl(version, name) {
  return `https://github.com/${REPO}/releases/download/v${version}/${name}`;
}

export function releaseUrl(version) {
  return `https://github.com/${REPO}/releases/tag/v${version}`;
}

/** Read the version and archives from the same published cargo-dist manifest. */
export async function readLatestRelease(fetchImpl = fetch) {
  const url = `https://github.com/${REPO}/releases/latest/download/dist-manifest.json`;
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`releases: ${url} returned ${response.status}`);
  }
  const manifest = await response.json();
  const version = typeof manifest?.announcement_tag === 'string'
    && manifest.announcement_tag.startsWith('v')
    ? manifest.announcement_tag.slice(1)
    : '';
  const error = `releases: ${url} is not a usable stable release manifest`;
  if (!SEMVER.test(version) || !Array.isArray(manifest?.releases)) {
    throw new Error(error);
  }
  const releaseAssets = new Set(
    manifest.releases
      .flatMap((release) => release?.artifacts ?? [])
      .filter((name) => typeof name === 'string' && name.length > 0),
  );
  if (releaseAssets.size === 0) throw new Error(error);
  return { version, releaseAssets };
}

/**
 * The one checksum file that covers the whole release.
 *
 * Each archive also ships its own `.sha256`, but linking all hundred and
 * twenty of them would double the page's links for a step most readers take
 * once. The aggregate lists every archive in the release, so one link does
 * the same job.
 */
export function checksumsUrl(version) {
  return assetUrl(version, 'sha256.sum');
}

/**
 * Every machine, every target, every URL — the whole matrix, built once and
 * rendered in full. The page never filters this down: browser detection
 * reorders and marks what it finds, and someone fetching a build for another
 * machine still has every archive in front of them.
 */
export function buildMatrix({ machines, version, releaseAssets }) {
  if (!SEMVER.test(String(version))) {
    throw new Error(`releases: "${version}" is not a released version number`);
  }
  if (!Array.isArray(machines) || machines.length === 0) {
    throw new Error('releases: the registry handed the download matrix no machines');
  }

  if (!(releaseAssets instanceof Set)) {
    throw new Error('releases: no release manifest was supplied for the download matrix');
  }

  return machines.map((machine) => ({
    ...machine,
    builds: TARGETS.flatMap((target) => {
      const file = assetName(machine.crate, target, releaseAssets);
      return releaseAssets.has(file) ? [{ target, file, url: assetUrl(version, file) }] : [];
    }),
  }));
}

/** The count the page publishes, measured from the matrix it just built. */
export function archiveCount(matrix) {
  return new Set(matrix.flatMap((machine) => machine.builds.map((build) => build.file))).size;
}

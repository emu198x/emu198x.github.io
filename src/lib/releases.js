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
 *
 * Most archives come from Emu198x's own release. A family that releases its
 * emulator from its own repository says so in the registry
 * (`release_repository`), and its version and archives are read from there.
 */
export const REPO = 'emu198x/emu198x';

/** The last main release with Intel Mac files. This never changes. */
export const LAST_INTEL_MAC = '0.71.0';

/**
 * The five targets the release builds, in the order the page lists them.
 *
 * Apple silicon leads macOS deliberately. It is the majority Mac in the
 * period this release ships into, and the ordering has to be right in the
 * HTML because it is the ordering a reader gets when no script runs and when
 * the architecture cannot be established — which, on Safari, is always.
 *
 * Linux leads with x86-64 for the same reason.
 *
 * `os` is what the browser-side detection matches on. `os` and `arch` are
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
    id: 'x86_64-unknown-linux-gnu',
    os: 'linux',
    arch: 'x64',
    osLabel: 'Linux',
    archLabel: 'x86-64',
    hint: 'glibc, 64-bit',
    ext: 'tar.gz',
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
];

/** Each operating system once, as [os, label], in the order above. */
export const SYSTEMS = [...new Map(TARGETS.map(({ os, osLabel }) => [os, osLabel]))];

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

export function assetUrl({ repo, tag }, name) {
  return `https://github.com/${repo}/releases/download/${tag}/${name}`;
}

export function releaseUrl({ repo, tag }) {
  return `https://github.com/${repo}/releases/tag/${tag}`;
}

/**
 * The day a release was made, from its title in the manifest ("X.Y.Z -
 * YYYY-MM-DD", copied from the changelog heading). The title is prose, so one
 * that reads differently gives no date rather than a failed build.
 */
function releaseDate(manifest, version) {
  const [, title, date] = /^(\S+) - (\d{4}-\d{2}-\d{2})$/.exec(manifest.announcement_title ?? '') ?? [];
  return title === version ? date : null;
}

/**
 * Read the version and archives from the same published cargo-dist manifest.
 *
 * Emu198x tags its release `vX.Y.Z`. A family repository tags one emulator,
 * `<crate>-vX.Y.Z`, so a latest release that belongs to something else in the
 * repository fails here instead of linking the wrong files.
 */
export async function readLatestRelease(fetchImpl = fetch, { repo = REPO, tagPrefix = 'v' } = {}) {
  const url = `https://github.com/${repo}/releases/latest/download/dist-manifest.json`;
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`releases: ${url} returned ${response.status}`);
  }
  const manifest = await response.json();
  const tag = manifest?.announcement_tag;
  const version = typeof tag === 'string' && tag.startsWith(tagPrefix)
    ? tag.slice(tagPrefix.length)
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
  return { repo, tag, version, date: releaseDate(manifest, version), releaseAssets };
}

/**
 * Emu198x's latest release, and the latest release of each emulator the
 * registry says comes from its own repository, keyed by crate.
 */
export async function readReleases(machines, fetchImpl = fetch) {
  const repositories = new Map(
    machines
      .filter((machine) => machine.releaseRepository)
      .map((machine) => [machine.crate, machine.releaseRepository]),
  );
  const [main, ...own] = await Promise.all([
    readLatestRelease(fetchImpl),
    ...[...repositories].map(([crate, repo]) =>
      readLatestRelease(fetchImpl, { repo, tagPrefix: `${crate}-v` })),
  ]);
  return { main, families: new Map([...repositories.keys()].map((crate, i) => [crate, own[i]])) };
}

/**
 * The native Mac app, by the emulator it is an app for.
 *
 * A later job builds it and attaches it to the published release, so the
 * manifest never lists it and the release is asked for the file instead.
 */
export const MAC_APPS = { 'emu198x-spectrum': 'Emu198x-Spectrum.dmg' };

/** An emulator's Mac app in a release, or null while the release has none. */
export async function readMacApp(crate, release, fetchImpl = fetch) {
  const file = MAC_APPS[crate];
  if (!file) return null;
  const url = assetUrl(release, file);
  const response = await fetchImpl(url, { method: 'HEAD' });
  if (response.ok) return { file, url };
  if (response.status === 404) return null;
  throw new Error(`releases: ${url} returned ${response.status}`);
}

/**
 * The one checksum file that covers the whole release.
 *
 * Each archive also ships its own `.sha256`, but linking all hundred and
 * twenty of them would double the page's links for a step most readers take
 * once. The aggregate lists every archive in the release, so one link does
 * the same job.
 */
export function checksumsUrl(release) {
  return assetUrl(release, 'sha256.sum');
}

/**
 * Every machine, every target, every URL: the whole matrix, built once. The page
 * lists every archive in it, whatever computer the visitor is using.
 */
export function buildMatrix({ machines, releases }) {
  if (!Array.isArray(machines) || machines.length === 0) {
    throw new Error('releases: the registry handed the download matrix no machines');
  }

  return machines.map((machine) => {
    const release = machine.releaseRepository
      ? releases?.families?.get(machine.crate)
      : releases?.main;
    if (!(release?.releaseAssets instanceof Set)) {
      throw new Error(`releases: no release manifest was supplied for ${machine.crate}`);
    }
    if (!SEMVER.test(String(release.version))) {
      throw new Error(`releases: "${release.version}" is not a released version number`);
    }
    return {
      ...machine,
      release,
      builds: TARGETS.flatMap((target) => {
        const file = assetName(machine.crate, target, release.releaseAssets);
        return release.releaseAssets.has(file) ? [{ target, file, url: assetUrl(release, file) }] : [];
      }),
    };
  });
}

/** The count the page publishes, measured from the matrix it just built. */
export function archiveCount(matrix) {
  return new Set(matrix.flatMap((machine) => machine.builds.map((build) => build.file))).size;
}

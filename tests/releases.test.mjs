import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TARGETS,
  archiveCount,
  assetName,
  assetUrl,
  buildMatrix,
  checksumsUrl,
  readLatestRelease,
  readMacApp,
  readReleases,
  releaseUrl,
} from '../src/lib/releases.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOWNLOADS = join(ROOT, 'src/pages/downloads/index.astro');

const SPECTRUM = {
  machineId: 'sinclair-zx-spectrum',
  crate: 'emu198x-spectrum',
  label: 'system:spectrum',
  milestone: 'ZX Spectrum 100%',
};

const ATOM = {
  machineId: 'acorn-atom',
  crate: 'emu198x-acorn-atom',
  label: 'system:atom',
  milestone: 'Acorn Atom 100%',
};

function releaseAssets(...machines) {
  return new Set(
    machines.flatMap((machine) => TARGETS.map((target) => assetName(machine.crate, target))),
  );
}

/** Emu198x's own release, as readReleases returns it. */
function suite(assets, version = '0.5.0') {
  return {
    main: { repo: 'emu198x/emu198x', tag: `v${version}`, version, releaseAssets: assets },
    families: new Map(),
  };
}

test('the five release targets are listed, Apple silicon before Intel', () => {
  assert.deepEqual(
    TARGETS.map((target) => target.id),
    [
      'aarch64-apple-darwin',
      'x86_64-apple-darwin',
      'x86_64-pc-windows-msvc',
      'x86_64-unknown-linux-gnu',
      'aarch64-unknown-linux-gnu',
    ],
  );
});

test('Windows ships a zip and the other four ship tar.gz', () => {
  const byId = Object.fromEntries(TARGETS.map((target) => [target.id, target.ext]));
  assert.equal(byId['x86_64-pc-windows-msvc'], 'zip');
  assert.equal(byId['aarch64-apple-darwin'], 'tar.gz');
  assert.equal(byId['x86_64-apple-darwin'], 'tar.gz');
  assert.equal(byId['aarch64-unknown-linux-gnu'], 'tar.gz');
  assert.equal(byId['x86_64-unknown-linux-gnu'], 'tar.gz');
});

test('an older release that shipped tar.gz still resolves through its manifest', () => {
  // Releases up to v0.22.2 published .tar.gz on Unix targets. A page built
  // against one of them must link the archive that exists, not the current
  // default.
  const appleSilicon = TARGETS.find((target) => target.id === 'aarch64-apple-darwin');
  const assets = new Set(['emu198x-spectrum-aarch64-apple-darwin.tar.xz']);
  assert.equal(
    assetName('emu198x-spectrum', appleSilicon, assets),
    'emu198x-spectrum-aarch64-apple-darwin.tar.xz',
  );
  assert.equal(
    assetName('emu198x-spectrum', appleSilicon, new Set()),
    'emu198x-spectrum-aarch64-apple-darwin.tar.gz',
  );
});

test('macOS and Linux offer both architectures; Windows offers x86-64', () => {
  // The whole detection design rests on this shape: one build means detecting
  // the OS resolves it, two means the architecture has to be established or
  // both offered.
  const counts = new Map();
  for (const target of TARGETS) counts.set(target.os, (counts.get(target.os) ?? 0) + 1);
  assert.equal(counts.get('macos'), 2);
  assert.equal(counts.get('windows'), 1);
  assert.equal(counts.get('linux'), 2);
});

test('an asset name is the crate, the target triple and the extension', () => {
  const [appleSilicon, , windows] = TARGETS;
  assert.equal(
    assetName('emu198x-spectrum', appleSilicon),
    'emu198x-spectrum-aarch64-apple-darwin.tar.gz',
  );
  assert.equal(
    assetName('emu198x-spectrum', windows),
    'emu198x-spectrum-x86_64-pc-windows-msvc.zip',
  );
});

test('the asset name is built from the crate, never the machine id', () => {
  // Eight of the thirty machine ids differ from their crate. Building
  // `emu198x-sinclair-zx-spectrum-...` would 404 on every one of them.
  const [appleSilicon] = TARGETS;
  const built = assetName(SPECTRUM.crate, appleSilicon);
  assert.ok(!built.includes(SPECTRUM.machineId));
  assert.ok(built.startsWith(`${SPECTRUM.crate}-`));
});

test('a machine with no crate fails rather than building a broken name', () => {
  assert.throws(() => assetName(undefined, TARGETS[0]), /no crate name/);
  assert.throws(() => assetName('', TARGETS[0]), /no crate name/);
});

test('download URLs carry the version tag', () => {
  assert.equal(
    assetUrl(suite().main, 'emu198x-c64-x86_64-unknown-linux-gnu.tar.gz'),
    'https://github.com/emu198x/emu198x/releases/download/v0.5.0/emu198x-c64-x86_64-unknown-linux-gnu.tar.gz',
  );
  assert.equal(releaseUrl(suite().main), 'https://github.com/emu198x/emu198x/releases/tag/v0.5.0');
});

test('downloads use the latest public manifest for both version and files', async () => {
  const release = await readLatestRelease(async (url) => {
    assert.equal(
      url,
      'https://github.com/emu198x/emu198x/releases/latest/download/dist-manifest.json',
    );
    return {
      ok: true,
      async json() {
        return {
          announcement_tag: 'v0.5.0',
          releases: [{ artifacts: ['one.tar.gz'] }, { artifacts: ['two.zip'] }],
        };
      },
    };
  });
  assert.equal(release.version, '0.5.0');
  assert.deepEqual([...release.releaseAssets], ['one.tar.gz', 'two.zip']);
});

test('an unavailable or invalid public release manifest fails the build', async () => {
  await assert.rejects(
    readLatestRelease(async () => ({ ok: false, status: 404 })),
    /returned 404/,
  );
  for (const data of [
    { announcement_tag: 'v0.5.0-rc.1', releases: [] },
    { announcement_tag: 'v0.5.0', releases: [] },
    { announcement_tag: 'v0.5.0', releases: null },
  ]) {
    await assert.rejects(
      readLatestRelease(async () => ({
        ok: true,
        async json() { return data; },
      })),
      /not a usable stable release manifest/,
    );
  }
});

test('the matrix gives every machine every artifact the release contains', () => {
  const matrix = buildMatrix({
    machines: [SPECTRUM, ATOM],
    releases: suite(releaseAssets(SPECTRUM, ATOM)),
  });
  assert.equal(matrix.length, 2);
  for (const machine of matrix) {
    assert.equal(machine.builds.length, 5);
    assert.deepEqual(
      machine.builds.map((build) => build.target.id),
      TARGETS.map((target) => target.id),
    );
  }
  assert.equal(archiveCount(matrix), 10);
});

test('machines sharing a shipped crate keep their links and count archives once', () => {
  const c64 = { machineId: 'commodore-c64', crate: 'emu198x-c64' };
  const c128 = { machineId: 'commodore-c128', crate: 'emu198x-c64' };
  const matrix = buildMatrix({
    machines: [c64, c128, SPECTRUM],
    releases: suite(releaseAssets(c64, SPECTRUM)),
  });
  assert.deepEqual(matrix.map(machine => machine.machineId), [c64.machineId, c128.machineId, SPECTRUM.machineId]);
  assert.deepEqual(matrix[0].builds, matrix[1].builds);
  assert.equal(matrix[0].builds.length, TARGETS.length);
  assert.equal(archiveCount(matrix), releaseAssets(c64, SPECTRUM).size);
});

test('the matrix omits an artifact the release did not publish', () => {
  const assets = releaseAssets(SPECTRUM);
  assets.delete(assetName(SPECTRUM.crate, TARGETS[2]));
  const [spectrum] = buildMatrix({
    machines: [SPECTRUM],
    releases: suite(assets),
  });
  assert.equal(spectrum.builds.length, 4);
  assert.ok(spectrum.builds.every((build) => assets.has(build.file)));
});

test('the matrix keeps the registry fields it was handed', () => {
  const [spectrum] = buildMatrix({
    machines: [SPECTRUM],
    releases: suite(releaseAssets(SPECTRUM)),
  });
  assert.equal(spectrum.machineId, 'sinclair-zx-spectrum');
  assert.equal(spectrum.crate, 'emu198x-spectrum');
  assert.equal(spectrum.milestone, 'ZX Spectrum 100%');
});

test('one checksum file covers the whole release', () => {
  assert.equal(
    checksumsUrl(suite().main),
    'https://github.com/emu198x/emu198x/releases/download/v0.5.0/sha256.sum',
  );
});

test('the matrix keeps the registry order it was handed', () => {
  const matrix = buildMatrix({
    machines: [ATOM, SPECTRUM],
    releases: suite(releaseAssets(ATOM, SPECTRUM)),
  });
  assert.deepEqual(
    matrix.map((machine) => machine.machineId),
    ['acorn-atom', 'sinclair-zx-spectrum'],
  );
});

test('an unreleased version string fails rather than linking nowhere', () => {
  const assets = releaseAssets(SPECTRUM);
  const withVersion = (version) => ({ main: { ...suite(assets).main, version }, families: new Map() });
  assert.throws(() => buildMatrix({ machines: [SPECTRUM], releases: suite(assets, 'latest') }), /not a released version/);
  assert.throws(() => buildMatrix({ machines: [SPECTRUM], releases: suite(assets, 'v0.5.0') }), /not a released version/);
  assert.throws(() => buildMatrix({ machines: [SPECTRUM], releases: withVersion(undefined) }), /not a released version/);
});

test('an empty registry fails rather than rendering a page with no downloads', () => {
  assert.throws(() => buildMatrix({ machines: [], releases: suite(new Set()) }), /no machines/);
});

test('the live registry joins every machine to the current target set', async () => {
  // A guard on the registry-to-archive join and uniqueness across targets.
  // It reads the flagship checkout the rest of the build already needs.
  const { loadSiteData } = await import('../src/lib/site-data.js');
  const { fleet } = loadSiteData();
  const matrix = buildMatrix({
    machines: fleet,
    releases: {
      ...suite(releaseAssets(...fleet)),
      families: new Map(
        fleet
          .filter((machine) => machine.releaseRepository)
          .map((machine) => [machine.crate, {
            repo: machine.releaseRepository,
            tag: `${machine.crate}-v0.5.0`,
            version: '0.5.0',
            releaseAssets: releaseAssets(machine),
          }]),
      ),
    },
  });

  assert.equal(archiveCount(matrix), new Set(fleet.map(machine => machine.crate)).size * TARGETS.length);

  const owners = new Map();
  for (const machine of matrix) {
    const targets = new Set();
    for (const build of machine.builds) {
      assert.match(
        build.file,
        /^emu198x-[a-z0-9-]+-(aarch64-apple-darwin|x86_64-apple-darwin|x86_64-pc-windows-msvc|aarch64-unknown-linux-gnu|x86_64-unknown-linux-gnu)\.(tar\.gz|tar\.xz|zip)$/,
      );
      assert.ok(!targets.has(build.target.id), `duplicate target for ${machine.machineId}`);
      targets.add(build.target.id);
      if (owners.has(build.file)) {
        assert.equal(owners.get(build.file), machine.crate, `different crates claim ${build.file}`);
      }
      owners.set(build.file, machine.crate);
    }
  }
});

// The page this module exists for listed six binaries against a release of
// thirty, because the six were typed into it. These gates fail the moment any
// of that comes back as a literal.
test('the pages derive their machines and their versions', () => {
  const source = readFileSync(join(ROOT, 'src/lib/emulators.js'), 'utf8');
  assert.match(source, /loadSiteData\(\)/);
  assert.match(source, /buildMatrix/);
  assert.match(source, /readReleases\(fleet\)/);
  for (const page of ['downloads/index.astro', 'systems/index.astro', 'systems/[machine].astro']) {
    assert.match(readFileSync(join(ROOT, 'src/pages', page), 'utf8'), /await loadEmulators\(\)/, page);
  }
});

test('a release date is read from the manifest title, and only from that form', async () => {
  const read = (announcement_title) => readLatestRelease(async () => ({
    ok: true,
    json: async () => ({ announcement_tag: 'v0.62.0', announcement_title, releases: [{ artifacts: ['a.zip'] }] }),
  }));
  assert.equal((await read('0.62.0 - 2026-12-17')).date, '2026-12-17');
  for (const title of [undefined, '0.62.0', '0.61.0 - 2026-12-17', 'The big one']) {
    assert.equal((await read(title)).date, null);
  }
});

test('the downloads page states no version number of its own', () => {
  const source = readFileSync(DOWNLOADS, 'utf8');
  assert.deepEqual(source.match(/\b\d+\.\d+\.\d+\b/g), null);
});

test('the downloads page builds no URL and no archive name by hand', () => {
  const source = readFileSync(DOWNLOADS, 'utf8');
  assert.ok(!source.includes('releases/download/'), 'a download URL is typed into the page');
  assert.ok(!/-(?:aarch64|x86_64)-(?:apple|pc|unknown)-/.test(source), 'an archive name is typed into the page');
});

test('the downloads page has dropped the --no-default-features example', () => {
  // Script and MCP modes compile in regardless of the `ui` feature, so the
  // flag told readers to make a build they did not need.
  assert.ok(!readFileSync(DOWNLOADS, 'utf8').includes('--no-default-features'));
});

// A version that updates itself inside a sentence whose evidence does not.
// The /systems/ run-report said "all thirty of release {version}'s Apple
// silicon builds ... twenty of them were run and opened a native window",
// with {version} read from the flagship changelog. v0.6.0 shipped the day
// after the run, so the next build would have reported thirty 0.6.0 binaries
// nobody had started. A number derived from the current release cannot stand
// in a sentence about what was run: the release moves and the run does not.
test('the /systems/ run-report names the release it was run against', () => {
  const source = readFileSync(join(ROOT, 'src/pages/systems/index.astro'), 'utf8');
  // Matched on a fragment that survives the file's line wrapping: the
  // sentence itself breaks across lines and a longer literal would fail for
  // a formatting reason rather than a truthful one.
  const marker = source.indexOf('opened a native window');
  assert.notEqual(marker, -1, '/systems/ no longer carries the run-report sentence');

  const start = source.lastIndexOf('<p>', marker);
  const paragraph = source.slice(start, source.indexOf('</p>', marker));

  assert.match(paragraph, /release 0\.5\.0/, 'the run-report does not name the release that was run');
  assert.ok(
    !/\{\s*version\s*\}/.test(paragraph),
    'the run-report interpolates the current version into a claim about a past run',
  );
});


test('published Linux ARM64 archives are reachable alongside x86-64', () => {
  const assets = new Set([
    'emu198x-spectrum-aarch64-unknown-linux-gnu.tar.gz',
    'emu198x-spectrum-x86_64-unknown-linux-gnu.tar.gz',
  ]);
  const [machine] = buildMatrix({ machines: [SPECTRUM], releases: suite(assets, '0.29.0') });
  assert.deepEqual(new Set(machine.builds.map(build => build.file)), assets);
});

const CPC464 = {
  machineId: 'amstrad-cpc464',
  crate: 'emu198x-amstrad-cpc',
  releaseRepository: 'emu198x/amstrad-cpc',
};
const CPC6128 = { ...CPC464, machineId: 'amstrad-cpc6128' };

function manifests(tags) {
  const fetched = [];
  const fetchImpl = async (url) => {
    fetched.push(url);
    const repo = url.match(/github\.com\/([^/]+\/[^/]+)\//)[1];
    const { tag, assets } = tags[repo] ?? {};
    return {
      ok: tag !== undefined,
      status: 404,
      async json() {
        return { announcement_tag: tag, releases: [{ artifacts: [...assets] }] };
      },
    };
  };
  return { fetched, fetchImpl };
}

test('an emulator released from its own repository takes its version and files from there', async () => {
  const { fetched, fetchImpl } = manifests({
    'emu198x/emu198x': { tag: 'v0.5.0', assets: releaseAssets(SPECTRUM, CPC464) },
    'emu198x/amstrad-cpc': { tag: 'emu198x-amstrad-cpc-v0.6.1', assets: releaseAssets(CPC464) },
  });
  const machines = [CPC464, CPC6128, SPECTRUM];
  const releases = await readReleases(machines, fetchImpl);
  assert.equal(fetched.length, 2, 'machines that share an emulator share one request');

  const [cpc464, cpc6128, spectrum] = buildMatrix({ machines, releases });
  assert.deepEqual(cpc464.builds, cpc6128.builds);
  assert.equal(cpc464.builds.length, TARGETS.length);
  assert.equal(
    cpc464.builds[0].url,
    'https://github.com/emu198x/amstrad-cpc/releases/download/emu198x-amstrad-cpc-v0.6.1/emu198x-amstrad-cpc-aarch64-apple-darwin.tar.gz',
  );
  assert.equal(
    checksumsUrl(cpc464.release),
    'https://github.com/emu198x/amstrad-cpc/releases/download/emu198x-amstrad-cpc-v0.6.1/sha256.sum',
  );
  assert.equal(spectrum.release.version, '0.5.0');
});

test('a family release that is missing, or is for something else, fails the build', async () => {
  const main = { tag: 'v0.5.0', assets: releaseAssets(SPECTRUM) };
  await assert.rejects(
    readReleases([CPC464], manifests({ 'emu198x/emu198x': main }).fetchImpl),
    /amstrad-cpc.* returned 404/,
  );
  for (const tag of ['v0.6.1', 'emu198x-runtime-amstrad-cpc-v0.6.1', 'emu198x-amstrad-cpc-v0.6.1-rc.1']) {
    const { fetchImpl } = manifests({
      'emu198x/emu198x': main,
      'emu198x/amstrad-cpc': { tag, assets: releaseAssets(CPC464) },
    });
    await assert.rejects(readReleases([CPC464], fetchImpl), /not a usable stable release manifest/);
  }
});

test('the Mac app is offered only by a release that has it', async () => {
  const { main } = suite(new Set());
  const url = 'https://github.com/emu198x/emu198x/releases/download/v0.5.0/Emu198x-Spectrum.dmg';
  const answer = (status) => async (asked, { method }) => {
    assert.equal(asked, url);
    assert.equal(method, 'HEAD');
    return { ok: status === 200, status };
  };
  assert.deepEqual(await readMacApp('emu198x-spectrum', main, answer(200)), { file: 'Emu198x-Spectrum.dmg', url });
  assert.equal(await readMacApp('emu198x-spectrum', main, answer(404)), null);
  // A fault at GitHub fails the build, so a deploy never drops the app.
  await assert.rejects(readMacApp('emu198x-spectrum', main, answer(503)), /returned 503/);
  assert.equal(await readMacApp('emu198x-c64', main, () => assert.fail('asked for nothing')), null);
});

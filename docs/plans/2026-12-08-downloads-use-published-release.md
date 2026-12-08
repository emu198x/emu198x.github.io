# Build downloads from the latest published release

The changelog gained v0.53.1 before GitHub published its files, so a build
against that changelog failed even though the previous release was available.

1. In `tests/releases.test.mjs`, reproduce an unavailable changelog version
   alongside an available public manifest. Keep negative controls for missing
   and invalid manifests.
2. In `src/lib/releases.js` and the downloads page, read the version and asset
   names together from GitHub's latest published manifest. Count only machines
   with files in that release.
3. Run the Node suite and build the site while the checkout's changelog names
   a newer version. Check the rendered release link and archive count.

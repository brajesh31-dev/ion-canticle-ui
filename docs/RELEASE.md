
# Build, verify, and release

1. Run `npm run check`, `npm run verify:pack`, and `npm run build` with Node 20 or later.
2. Use current Chromium or Chrome for the interaction suite. The runner accepts `BROWSER_BIN` and a Playwright Core import path via `ION_PLAYWRIGHT_PATH`. The CI workflow pins the browser-control helper externally to the package.
3. For GitHub Pages, set Source to GitHub Actions. The workflow builds from the triggering commit and records its full SHA in `version.json`. Verify the live Pages file matches the intended SHA and open all six isolate routes.
4. Do not move tags or overwrite published tarballs. For a release, build a clean tarball, record a SHA-256, install into an isolated consumer, and publish only authorized channels after exact-commit verification.

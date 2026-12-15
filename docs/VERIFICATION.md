# Verification

Run Node 20+ and a real Chromium. Playwright Core sits outside the runtime package. Point the interaction tests at its installed directory and the Chromium binary.

~~~sh
npm test
npm run verify:pack
npm run build
ION_PLAYWRIGHT_PATH=/path/to/playwright-core BROWSER_BIN=/path/to/chromium npm run test:browser
~~~

| Gate | Evidence |
| --- | --- |
| Contracts | Threshold inclusivity, transfer breakpoints, chain topology and no duplicate tag registration. |
| Browser | Original gallery and six independent routes; real keyboard, pointer, touch/cancel, narrow screens and reduced motion. |
| Package | Verify content allowlist, extract an offline consumer, and import the umbrella and independent flagship. |
| Hosted | Check exact commit Actions including CodeQL and content scans, Pages source marker, matched served files, and a live interaction. |
| Native alerts | Inspect Dependabot, malware, secrets and CodeQL views. Check issues, PRs and branch state. |

The package check is not public publication. Chromium is interaction evidence, not a cross-browser or accessibility certification.

# Dependency policy

The browser implementation has no package dependency. Chromium and Playwright are verification tools installed separately; package tests do not pull them into consumers. Maintain pinned reviewed workflow actions and validate affected tests when updating the runner. Implementations and documentation should work with ordinary static file hosting.

Dependabot alerts and actual change proposals require different evidence. Review each on its merits. Check CodeQL, secret and malware findings on main before authorized publication. Leave release workflows absent or inert until publication is in scope; local tarball tests require no registry credential.

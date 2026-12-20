# Development workflow

Start from `website/foundation`. One engineer owns the complete website and opens a pull request into that branch. Use the existing checkout and keep application, content, and validation changes in reviewable commits.

Review the creative brief and asset notes before editing. Use the current Windows source in `Hearly_HQ` for read-only reference and the public claims list for launch wording. The two repositories have separate release decisions.

Install from the lockfile with `npm ci`. Use the installed GSAP React and timeline skills for scoped motion. Prefer transforms and opacity, a stable reading order, native scrolling, and explicit reduced-motion behavior.

Run `npm run lint`, `npm run build`, and `npm run test:e2e`. Install Chromium with `npx playwright install chromium` or select a compatible installed browser with `HEARLY_CHROMIUM_PATH`. Review the desktop, tablet, and mobile output. Keep the demo responsive with cancellation and replay, and verify that it requests neither device access nor live AI.

Document actual results and launch blockers. The owner approves publishing and any merge into `main`.

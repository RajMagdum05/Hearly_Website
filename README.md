# Hearly Website

**Intelligence, more naturally.** Ask naturally. Understand clearly.

Hearly’s public website uses React, Vite, GSAP, CSS, and SVG. The interactive tour and context explorer use scripted content and require no website account or live AI.

## Develop
Use Node 22.12 or later. Start work from `website/foundation` and open website PRs into that branch.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run lint
npx playwright install chromium
npm run test:e2e
```

The Playwright suite tests the production output at desktop, tablet, and mobile sizes. If a managed environment already supplies Chromium, set `HEARLY_CHROMIUM_PATH` to its executable path when running the suite.

## Project guide
- [Agent instructions](AGENTS.md)
- [Current handoff](HANDOFF.md)
- [Product facts and asset provenance](website-context/ASSETS_AND_FACTS.md)
- [Development workflow](website-context/DEVELOPMENT.md)
- [Creative brief](website-context/CREATIVE_BRIEF.md)

`src/hero/` contains the Alt+X tour, `src/sections/` contains the context explorer and story, and `src/config/product.js` contains public product copy and the installer configuration. Current SVG marks are in `public/brand/`. Local Instrument Sans, Instrument Serif, and Geist Mono files and licenses are in `public/fonts/`. Authored demo photography is distributed as WebP in `public/scenes/`.

Publishing requires the owner’s approval and confirmed installer, compatibility, privacy, support, and legal details.

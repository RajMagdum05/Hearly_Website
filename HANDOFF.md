# Foundation handoff

Branch: `website/foundation`  
Status: **Ready for parallel development** (`website/hero` by Codex, `website/story` by Antigravity). Do **not** merge to `main` or deploy without owner approval.

## 1. Completed foundation work
- **Cleanup verified:** Confirmed obsolete Chrome/meeting/developer landing components, nested `vite-project/`, and developer images remain removed.
- **Removed inactive legacy effects:**
  - `src/components/Antigravity.jsx` (Three.js/WebGL particle canvas, crimson `#AB1509`, 12 ESLint errors, conflicts with "avoid heavy WebGL" and "no constant particles").
  - `src/components/TargetCursor.jsx` + `TargetCursor.css` (custom cursor hiding native cursor; banned by `design-taste-frontend`).
  - `src/components/ui/HearlyFooter.jsx` and `src/components/ui/hover-footer.jsx` (legacy crimson footers with "Add to Chrome" / broken `#` links / `framer-motion`).
- **Refactored reusable UI primitives:**
  - `src/components/ui/spotlight-card.jsx` — lightweight element-local pointer spotlight using Hearly dark/lime CSS variables (no global `document` listeners, no `<style>` injection, no crimson).
  - `src/components/ui/holographic-card.jsx` — lightweight CSS `perspective(1200px)` specular tilt surface (`maxYaw=7`, `maxPitch=5`, `700ms` reset), respects `prefers-reduced-motion`.
- **Shared design system (`src/index.css`, `tailwind.config.js`, `index.html`):**
  - Palette tokens (**provisional dark/lime pending owner confirmation**): `--bg: #0B0D0C`, `--bg-elevated: #121614`, `--surface: #1C201F`, `--surface-hover: #232826`, `--accent: #C5F04A`, `--accent-hover: #D2F56B`, `--accent-ink: #10140A`, `--text: #F2F4F1`, `--text-secondary: #C6CCC8`, `--muted: #969F9A`, `--border: #2C332F`, `--border-strong: #3F4843`.
  - Contrast: primary text (`#F2F4F1` on `#0B0D0C`) and muted text (`#969F9A` on `#0B0D0C` / `#1C201F`) meet WCAG AA (>= 4.5:1).
  - Typography: `Geist` + `Geist Mono` (SIL OFL Google Fonts) with clean system fallbacks. Legacy `Helvetica*.ttf` and `CitadelScript-Regular.otf` in `public/fonts/` are **not loaded** (commercial license risk).
  - Motion tokens (`emil-design-eng`): `--ease-out`, `--ease-in-out`, `--duration-press` (140ms), `--duration-ui` (200ms), `--duration-panel` (320ms), `--duration-reset` (700ms), active button `scale(0.97)`, and global `prefers-reduced-motion: reduce`.
  - Shared accessible shell (`src/App.jsx`): skip-to-content link, sticky minimal header with `public/brand/hearly-mark-lime.svg` + `Hearly` wordmark, concise `#product` / `#story` / `#download` links (`>= 44px` touch target height), no website login/auth UI, minimal footer.
- **Dependencies audited & cleaned (`package.json`, `package-lock.json`):**
  - Removed 20 packages total: `three`, `@react-three/fiber`, `framer-motion`, `motion`, `@studio-freight/lenis` (deprecated), `lenis` (scroll hijack).
  - Retained: `react`, `react-dom`, `gsap`, `@gsap/react`, `clsx`, `tailwind-merge`, `lucide-react`.
  - Dev/test: `@playwright/test` (`^1.66.1`), `playwright.config.js` (desktop `1440×900`, tablet `768×1024`, mobile `390×844` with loopback proxy bypass), `tests/foundation.spec.js`, and `"test:e2e": "playwright test"`.
- **Skills installed locally:** `design-taste-frontend`, `emil-design-eng`, and official `gsap-*` skills (`gsap-core`, `gsap-frameworks`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-utils`).

## 2. Parallel component boundaries & ownership rules
Both parallel branches start from this approved `website/foundation` commit in separate git worktrees.

| Branch | Owner | Owned paths | Do **not** edit without coordination |
|---|---|---|---|
| `website/hero` | Codex | `src/hero/` (`Hero.jsx` mounted at `#product`, `data-boundary="hero"`), hero-specific assets/tests | `src/App.jsx`, `src/index.css`, `tailwind.config.js`, `index.html`, `package*.json`, `playwright.config.js`, `src/config/product.js`, `src/sections/` |
| `website/story` | Antigravity | `src/sections/` (`Story.jsx` mounted at `#story`, `data-boundary="story"`), section-specific assets/tests | `src/App.jsx`, `src/index.css`, `tailwind.config.js`, `index.html`, `package*.json`, `playwright.config.js`, `src/config/product.js`, `src/hero/` |

Key shared contracts:
- `src/config/product.js` exports `PRODUCT_NAME`, `PAGE_TITLE`, `HERO_HEADLINE`, `TAGLINE`, `PHILOSOPHY_LINE`, `FINAL_LINE`, `downloadUrl` (currently `''`), `PALETTE_STATUS`, and `SHORTCUT_LABEL` (`'Alt+X'`, provisional).
- Keep hero & story universal (everyday desktop context; never lead with coding, lectures, or meetings).
- Use `useGSAP()` from `@gsap/react` with scoped refs and cleanup. Do not introduce Framer Motion or WebGL particles.

## 3. Verification results (run on `website/foundation`)
- `npm run lint` — **PASS** (`0` errors, `0` warnings; fixed ESLint config for node globals in `*.config.js` and `tests/**/*.js`, ignored `test-results` and `playwright-report`).
- `npm run build` — **PASS** (`vite build` succeeded; `dist/index.html` 1.45 kB, `dist/assets/index-D-hUGejK.css` 9.94 kB / 3.26 kB gzip, `dist/assets/index-CEJKNcmt.js` 193.65 kB / 60.95 kB gzip).
- `npm run test:e2e` — **PASS** (`6/6` passed in `17.3s` across desktop `1440×900`, tablet `768×1024`, mobile `390×844`: title, brand SVG loaded, `hero`/`story`/`download` boundaries visible, no horizontal overflow, no login controls, keyboard skip-link focus, `>= 44px` touch targets, `0` console errors).

## 4. Assets inspected (no private HQ files copied)
- `public/brand/` contains the 4 current SVGs imported from `R:\New Hearly\Brand & Marketing\App Branding\hearly-logo\svg`: `hearly-logo.svg` (note: contains embedded C2PA metadata), `hearly-mark-black.svg`, `hearly-mark-lime.svg`, `hearly-mark-white.svg`.
- Verified existence (filenames only) of 7 simulated notepad UI screenshots in `R:\New Hearly\Brand & Marketing\social\10_Website\notepad-screenshots\`: `01-ready-dark.png`, `02-listening-dark.png`, `02-listening-light.png`, `03-processing-dark.png`, `04-teaching-step-by-step-dark.png`, `05-full-answer-dark.png`, `05-full-answer-light.png`. **Not copied** pending owner clearance.

## 5. Pending owner decisions / blockers
1. **Brand palette confirmation:** Provisional dark/lime (`#0B0D0C` / `#C5F04A`) vs. legacy cream/crimson.
2. **Product facts & shortcut:** Confirm `Alt+X` live shortcut semantics, Windows version, installer URL (`src/config/product.js`), pricing, privacy wording, and legal/support links.
3. **Asset clearance:** Confirm whether the 7 notepad UI screenshots (simulated lifecycle, not live AI proof) can be copied into this public repo and labelled accordingly.
4. **Legacy fonts in `public/fonts/`:** Confirm whether `CitadelScript-Regular.otf` and `Helvetica*.ttf` should be deleted from the repo (currently unused).
5. **Security/audit:** `npm audit` reports 15 vulnerabilities in transitive dependencies (unchanged by uninstalling dead runtime libraries); review before production release.
6. **Hosting:** Confirm deployment target (GitHub Pages was previously disabled per README).

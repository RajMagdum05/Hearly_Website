# Hearly website handoff

The integrated experience starts at `website/foundation` and is submitted through `website/complete`. PR #3 is the earlier foundation review into `main` and remains separate. The `website/hero` and `website/story` remote branches contained the same base as foundation. The useful Playwright and GSAP setup from `work` was already present. The Vercel skills commit and older application scaffolding were outside the scope of this integration.

## Experience

- `src/hero/` owns the desktop tour. A scoped GSAP timeline drives the physical keycaps, camera, localized light, capsule, question, focus, and response. Stop, replay, scenario changes, and tab hiding clear the active timeline. Reduced motion advances on request.
- `src/visuals/` provides viewport loading, bounded resolution, demand rendering, and WebGL context-loss handling. The desktop and explanation layers share a lazy Three.js and React Three Fiber renderer. Both use procedural geometry. Responsive HTML and CSS versions preserve the story and controls on smaller screens, for reduced motion, and without WebGL.
- `src/sections/` contains the persistent capsule, six context changes, the conceptual layer explorer, the workflow, FAQ, and final logo and shortcut reveal. The diagrams, sample contexts, and answers are authored website demonstrations.
- The capsule and notepad were checked against the Windows and shared UI source in Hearly HQ. The Windows app distinguishes tap for text from hold and release for voice. The public site demonstrates the latter with a scripted sequence. The site requests no microphone or screen permissions and makes no AI service calls.

## Approved editorial direction

The site uses an ivory and graphite editorial shell, a sage desktop and story chapter, a warm studio treatment for the layer model, and an olive-black closing scene. The Windows capsule and notepad retain their own product colors. Instrument Sans and Instrument Serif fonts and the scenario WebPs are served locally. The visual refresh preserves the scripted states, WebGL safeguards, and non-WebGL controls.

## Validation

Run with the lockfile and the project's Playwright config. Cloud testing used system Chromium via `HEARLY_CHROMIUM_PATH=/usr/bin/chromium`.

- Production build and ESLint pass. Playwright covers desktop 1440×900, tablet 768×1024, and mobile 390×844.
- The browser suite covers animation states, cancellation, replay, pointer reset, reduced motion, touch layouts, context changes, keyboard FAQ, layer controls, fallback operation, asset loading, internal links, and metadata.
- A separate desktop Chromium pass with software WebGL verified both scenes, the camera move, the response lifecycle, layer recombination, and recovery from WebGL context loss. Tablet and mobile checks used the CSS fallback. The 320px reduced-motion layout was also checked in Chromium. Physical mobile hardware remains untested.
- The main JS bundle is about 113 kB gzipped. The shared WebGL chunk is about 246 kB gzipped and is fetched only when a supported scene approaches the viewport. The chunk exceeds Vite’s uncompressed size threshold. The browser checks made no external asset requests. Local load timings measure this Cloud machine. The three scenario images total about 132 KiB and load as selected.
- Automated axe checks reported no violations in the desktop and mobile demo states. Gradient contrast required manual checks. Sampled label and text pairs ranged from 4.89:1 to 14.27:1.
- The production dependency audit reported zero known vulnerabilities at the time it ran. Browser compatibility data generated an age advisory during the build.

## Release checks still open

Confirm the Windows installer and supported versions, pricing, support contact, and privacy and legal URLs. The download page intentionally has no installer link yet. Context highlighting and visual overlays remain labeled in development. The samples illustrate formats and do not establish feature availability in a released desktop build.

The GitHub repository reports Pages disabled. Select and configure a hosting destination, then verify the installer and final production URL after owner approval. The implementation has no deployment workflow.

# Hearly website
Use this repository as the website implementation target. Start from `website/foundation`. One engineer owns the hero, story, shared shell, and integration. Submit cohesive changes through a pull request targeting `website/foundation`. Leave `main` and deployment for owner approval.

## Product
Hearly is a desktop companion for asking natural questions and understanding what’s in front of you. Keep the examples relatable across home, work, creativity, learning, and everyday curiosity. Use “Intelligence, more naturally.” and “Ask naturally. Understand clearly.” Read [the creative brief](website-context/CREATIVE_BRIEF.md) and [product facts](website-context/ASSETS_AND_FACTS.md) before changing claims or artwork.

The separate `RajMagdum05/Hearly_HQ` repository is a read-only reference for product behavior and design. Keep unpublished product footage, private material, credentials, and backend or billing work out of this repository. Use cleared brand assets and keep the website demos scripted. They must not request microphone or screen permissions or use live AI.

## Implementation and verification
- Preserve the existing `src/hero/` and `src/sections/` boundaries. Use shared design tokens for the shell and components.
- Keep the hero deterministic. Support stop, replay, keyboard, touch, and reduced motion. The demo may illustrate the Windows hold-to-ask gesture with a single browser activation.
- Use the installed design and GSAP skills. Keep animations scoped and clean up timelines and listeners. Preserve native scrolling.
- Keep download and other release facts gated on owner confirmation. Clearly label illustrative and in-development capabilities.
- Run the production build, lint, and Playwright against desktop, tablet, and mobile. Check metadata, assets, and links. Record actual results and remaining release blockers in the handoff.

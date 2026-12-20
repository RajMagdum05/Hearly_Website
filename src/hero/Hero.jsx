import { HERO_HEADLINE, TAGLINE } from '../config/product.js';

/*
 * Codex-owned Hero boundary (branch: website/hero).
 * Replace this foundation placeholder with the interactive Alt+X scripted hero
 * per AGENTS.md and website-context/CREATIVE_BRIEF.md.
 */
export default function Hero() {
  return (
    <section
      className="shell flex min-h-[calc(100dvh-var(--nav-height))] flex-col justify-center py-16 md:py-24"
      id="product"
      data-boundary="hero"
      aria-labelledby="hero-heading"
    >
      <div className="max-w-3xl">
        <span className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          Foundation hero slot
        </span>
        <h1 className="display-title mt-5" id="hero-heading">
          {HERO_HEADLINE}
        </h1>
        <p className="lead mt-6">{TAGLINE}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a className="button" href="#download">
            Download details
          </a>
          <a className="button button-secondary" href="#story">
            See how it works
          </a>
        </div>
      </div>
    </section>
  );
}

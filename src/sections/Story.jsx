import { PHILOSOPHY_LINE } from '../config/product.js';

/*
 * Antigravity-owned Story boundary (branch: website/story).
 * Replace this foundation placeholder with the universal desktop story sections
 * per AGENTS.md and website-context/CREATIVE_BRIEF.md.
 */
export default function Story() {
  return (
    <section
      className="shell section section-quiet"
      id="story"
      data-boundary="story"
      aria-labelledby="story-heading"
    >
      <div className="max-w-2xl">
        <span className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          Foundation story slot
        </span>
        <h2 className="section-title mt-4" id="story-heading">
          {PHILOSOPHY_LINE}
        </h2>
        <p className="lead mt-5">
          Bring AI closer to what you are exploring. Ask naturally and get clarity in the form that makes sense.
        </p>
      </div>
    </section>
  );
}

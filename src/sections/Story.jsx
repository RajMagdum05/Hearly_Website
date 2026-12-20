import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PHILOSOPHY_LINE } from '../config/product.js';
import { contexts } from './contexts.js';
import ExplodedView from './ExplodedView.jsx';
import './Story.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function ReflectionDiagram() {
  return (
    <figure className="story-diagram">
      <svg viewBox="0 0 280 102" role="img" aria-label="Light reaches a puddle and reflects upward at the same angle">
        <path d="M18 76H262" stroke="currentColor" opacity=".35" />
        <path d="M140 14V88" stroke="currentColor" opacity=".3" strokeDasharray="3 5" />
        <path className="story-ray" d="M44 22L140 76L236 22" pathLength="1" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="140" cy="76" r="4" fill="var(--accent)" />
        <text x="18" y="97">Water surface</text>
      </svg>
    </figure>
  );
}

function ContextExplorer() {
  const [selected, setSelected] = useState(0);
  const scope = useRef(null);
  const context = contexts[selected];

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: '.story-runtime', start: 'top 90%', once: true },
        defaults: { ease: 'power2.out' },
      });
      timeline.from('.story-context-shift', { y: 8, opacity: 0.6, duration: 0.32 })
        .from('.story-answer-shift', { y: 6, opacity: 0.55, duration: 0.3 }, '-=0.16');
      if (context.visual) timeline.fromTo('.story-ray', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.72 }, '-=0.18');
    });
    return () => media.revert();
  }, { scope, dependencies: [selected, context.visual], revertOnUpdate: true });

  return (
    <div className="story-explorer" ref={scope}>
      <div className="story-contexts" role="group" aria-label="Choose a desktop context">
        {contexts.map(({ id, label }, index) => (
          <button key={id} type="button" aria-pressed={index === selected} aria-controls="story-example" onClick={() => setSelected(index)}>
            <span>{label}</span><span aria-hidden="true" className="story-context-indicator" />
          </button>
        ))}
      </div>
      <div className="story-runtime" id="story-example">
        <div className="story-runtime-bar">
          <span className="story-sandbox-label">Scripted example</span>
          <div className="story-persistent"><img width="16" height="16" alt="" src={`${import.meta.env.BASE_URL}brand/hearly-mark-lime.svg`} /> Hearly</div>
        </div>
        <div className="story-runtime-content" aria-live="polite" aria-atomic="true">
          <div className="story-context-shift">
            <div className="story-document">
              <p className="story-meta">{context.source}</p>
              <h3>{context.title}</h3>
              <p>{context.excerpt}</p>
            </div>
            <p className="story-question"><span className="story-meta">Question</span> {context.question}</p>
          </div>
          <div className="story-answer-shift">
            <div className="story-answer">
              <p className="story-meta">{context.format} <span>· {context.visual ? 'In development' : 'Simulated'}</span></p>
              <p>{context.answer}</p>
              {context.visual && <ReflectionDiagram />}
              <p className="story-caption">{context.caption}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const workflow = [
  ['Ask in your own words', 'Start with the question that came to mind. The Windows implementation supports holding Alt+X to ask by voice.'],
  ['Give the question context', 'The demo uses a detail from the example on screen. Context highlighting is in development.'],
  ['Get an explanation that fits', 'See how a short answer, a few steps, or a comparison can make the same kind of everyday question easier to understand.'],
];

const questions = [
  ['What is Hearly?', 'Hearly is a desktop AI companion designed to help you ask about what you’re looking at and get an explanation you can follow.'],
  ['Does the website listen or see my screen?', 'No. The website uses scripted questions, sample desktops and authored responses. The demos make no microphone or screen capture requests and make no AI calls.'],
  ['Can I download Hearly today?', 'A public Windows installer link hasn’t been confirmed. Check the download section for the current release status.'],
  ['Is there a price or subscription?', 'Public pricing hasn’t been announced.'],
  ['Where can I find support and legal information?', 'Official support, privacy and terms links will be published when confirmed. The website demo and the desktop app have separate data practices.'],
];

export default function Story() {
  return (
    <section id="story" data-boundary="story" aria-labelledby="story-heading" className="hearly-story">
      <div className="shell section section-quiet">
        <div className="story-intro">
          <h2 className="section-title" id="story-heading">{PHILOSOPHY_LINE}</h2>
          <p className="lead">The question is usually right there, in the thing you’re already reading, making, or trying to figure out.</p>
        </div>
        <ContextExplorer />
        <p className="story-note">These examples illustrate response formats. The illustrated overlay and on-screen highlighting are in development.</p>
      </div>

      <ExplodedView />

      <div className="story-workflow">
        <div className="shell section story-workflow-grid">
          <div>
            <span className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />How it works</span>
            <h2 className="section-title">Stay with what you’re curious about.</h2>
            <p className="body-copy">Hearly brings the question and the explanation into the same place as the thing you’re exploring.</p>
          </div>
          <ol>{workflow.map(([title, copy]) => <li key={title}><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ol>
        </div>
      </div>

      <div className="shell section story-faq" id="faq">
        <div>
          <h2 className="section-title">Good to know.</h2>
          <p className="body-copy">What the site shows, what’s still in development, and how to get Hearly.</p>
        </div>
        <div>{questions.map(([question, answer]) => (
          <details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>
        ))}</div>
      </div>
    </section>
  );
}

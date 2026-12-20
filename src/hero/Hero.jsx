import { useRef, useState } from 'react';
import { HERO_HEADLINE, TAGLINE, SHORTCUT_LABEL } from '../config/product.js';
import { scenarios, stateCopy } from './scenarios.js';
import useHeroMotion from './useHeroMotion.js';
import DesktopScene from './DesktopScene.jsx';
import './Hero.css';

function Arrow() {
  return <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 15 15 4M4 4h11v11" /></svg>;
}

export default function Hero() {
  const root = useRef(null);
  const playButton = useRef(null);
  const [selected, setSelected] = useState(0);
  const { state, reduced, controller, resetState } = useHeroMotion(root, selected);
  const running = ['activating', 'listening', 'processing', 'responding'].includes(state);
  const play = () => controller.current.play?.();
  const stop = () => {
    controller.current.stop?.();
    playButton.current?.focus({ preventScroll: true });
  };
  const choose = (index) => {
    if (index === selected) return;
    controller.current.stop?.();
    setSelected(index);
    resetState();
  };
  const onKeyDown = (event) => {
    if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.altKey && !event.ctrlKey && !event.metaKey && (event.key.toLowerCase() === 'x' || event.code === 'KeyX')) {
      event.preventDefault();
      if (!event.repeat) play();
    } else if (event.key === 'Escape' && (running || state === 'completed')) {
      event.preventDefault();
      stop();
    }
  };

  return (
    <section className="hh-hero shell" id="product" data-boundary="hero" data-state={state} ref={root} aria-labelledby="hero-heading" onKeyDown={onKeyDown}>
      <div className="hh-intro">
        <div>
          <span className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />Hearly for desktop</span>
          <h1 id="hero-heading" className="display-title" aria-label={HERO_HEADLINE}>Intelligence,<br />more naturally.</h1>
        </div>
        <div className="hh-intro-aside">
          <p className="lead">{TAGLINE}</p>
          <p className="body-copy">A question about what’s in front of you.<br className="hh-desktop-break" /> A little help making sense of it.</p>
          <a className="hh-story-link" href="#story">Meet your desktop companion <Arrow /></a>
        </div>
      </div>

      <div className="hh-demo-heading">
        <span className="hh-demo-label"><span aria-hidden="true" className="hh-small-square" />Scripted product preview</span>
      </div>
      <div className="hh-scenarios" role="group" aria-label="Choose an everyday context">
        {scenarios.map((scenario, index) => <button key={scenario.id} type="button" aria-pressed={selected === index} onClick={() => choose(index)}>{scenario.label}</button>)}
      </div>
      <div className="hh-controls">
        <div className="hh-playback">
          <button type="button" className="button hh-play" ref={playButton} onClick={play} aria-keyshortcuts="Alt+X" aria-describedby="hh-demo-help">
            {state === 'completed' || state === 'interrupted' ? <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 7a6 6 0 1 1 0 6M4 3v5h5" /></svg> : <Arrow />}
            {reduced && running ? 'Next step' : state === 'completed' || state === 'interrupted' ? 'Replay demo' : running ? 'Restart demo' : 'Try the demo'}
          </button>
          {running && <button type="button" className="hh-stop" onClick={stop}>Stop<span className="hh-escape" aria-hidden="true">Esc</span></button>}
          <span className="hh-key-hint" id="hh-demo-help">{reduced ? 'Reduced motion · advance at your pace' : `or ${SHORTCUT_LABEL} while this demo is focused`}</span>
        </div>
        <p className="hh-narration" role="status" aria-live="polite" aria-atomic="true">{stateCopy[state]}</p>
      </div>
      <div className="hh-stage" data-testid="hero-stage" onPointerMove={event => controller.current.move?.(event)} onPointerLeave={() => controller.current.leave?.()} onPointerCancel={() => controller.current.leave?.()}>
        <DesktopScene scenario={scenarios[selected]} state={state} onDismiss={stop} />
      </div>
      <p className="hh-disclosure">Simulated desktop and responses. No microphone, screen capture or live AI. The capsule follows the Windows app design. Context highlighting is in development.</p>
    </section>
  );
}

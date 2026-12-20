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
        <h1 id="hero-heading" className="display-title" aria-label={HERO_HEADLINE}>
          Intelligence,<br /><em>more naturally.</em>
        </h1>
        <div className="hh-intro-aside">
          <p className="lead">{TAGLINE}</p>
          <p className="body-copy">A desktop companion for the questions that come up as you go.</p>
        </div>
      </div>

      <div className="hh-controls">
        <div className="hh-playback">
          <button type="button" className="button hh-play" ref={playButton} onClick={play} aria-keyshortcuts="Alt+X" aria-describedby="hh-demo-help">
            {reduced && running ? 'Next step' : state === 'completed' || state === 'interrupted' ? 'Replay demo' : running ? 'Restart demo' : 'Try the demo'}
            {state === 'completed' || state === 'interrupted' ? <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 7a6 6 0 1 1 0 6M4 3v5h5" /></svg> : <Arrow />}
          </button>
          {running && <button type="button" className="hh-stop" onClick={stop}>Stop<span className="hh-escape" aria-hidden="true">Esc</span></button>}
          <span className="hh-key-hint" id="hh-demo-help">{reduced ? 'Advance at your pace' : <>or <kbd>{SHORTCUT_LABEL}</kbd> while focused here</>}</span>
        </div>
        <div className="hh-scenarios" role="group" aria-label="Choose an everyday context">
          {scenarios.map((scenario, index) => <button key={scenario.id} type="button" aria-pressed={selected === index} onClick={() => choose(index)}>{scenario.label}</button>)}
        </div>
      </div>
      <div className="hh-stage" data-testid="hero-stage" onPointerMove={event => controller.current.move?.(event)} onPointerLeave={() => controller.current.leave?.()} onPointerCancel={() => controller.current.leave?.()}>
        <DesktopScene scenario={scenarios[selected]} state={state} onDismiss={stop} />
      </div>
      <div className="hh-caption">
        <p className="hh-disclosure">Scripted demo. No microphone, screen capture or live AI. Context highlighting is in development.</p>
        <p className="hh-narration" role="status" aria-live="polite" aria-atomic="true">{running || state === 'interrupted' ? stateCopy[state] : ''}</p>
      </div>
    </section>
  );
}

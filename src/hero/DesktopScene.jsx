import HardwareLayer from './HardwareLayer.jsx';

function Landscape({ kind }) {
  return (
    <svg className="hh-landscape" viewBox="0 0 640 220" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="640" height="220" fill="#242e29" />
      <circle cx="470" cy="58" r="27" fill="#b9c6a4" />
      <path d="M0 160 Q110 14 250 118 T640 102 V220 H0Z" fill="#475447" />
      <path d="M0 183 Q128 87 318 160 T640 137 V220 H0Z" fill="#6e7b61" />
      <path d="M0 207 Q145 165 304 190 T640 162 V220 H0Z" fill="#8e9878" />
      {kind === 'away' ? <path d="M0 205 Q270 130 640 191 M0 214 Q270 139 640 200" fill="none" stroke="#d5dac9" strokeWidth="2" /> : <path d="M222 220 Q366 165 291 158 Q222 151 342 115" fill="none" stroke="#c9d0bb" strokeWidth="12" />}
      {kind === 'dinner' && <g fill="none" stroke="#d9dfc9" strokeWidth="3"><ellipse cx="320" cy="148" rx="70" ry="24" /><path d="M250 148 Q260 205 320 205 Q380 205 390 148 M300 105 Q288 88 304 72 M326 105 Q314 88 330 72" /></g>}
    </svg>
  );
}

export default function DesktopScene({ scenario, state, onDismiss }) {
  const hasQuestion = ['listening', 'processing', 'responding', 'completed'].includes(state);
  const hasAnswer = ['responding', 'completed'].includes(state);
  const active = !['idle', 'interrupted'].includes(state);
  return (
    <div className="hh-world" data-testid="hero-world">
      <HardwareLayer />
      <div className="hh-camera-rig">
      <div className="hh-desktop-backdrop" aria-hidden="true"><span>Personal space</span><span>Saturday</span></div>
      <article className="hh-window">
        <div className="hh-window-bar"><span className="hh-window-dots" aria-hidden="true"><i /><i /><i /></span><span>{scenario.app}</span><span className="hh-window-menu" aria-hidden="true">···</span></div>
        <div className="hh-document">
          <div className="hh-document-label">{scenario.kind}<span>Sample content</span></div>
          <h2>{scenario.title}</h2>
          <p className="hh-note">{scenario.note}</p>
          <Landscape kind={scenario.id} />
          <div className="hh-context-target">
            <div className="hh-context-ring" aria-hidden="true" />
            <span className="hh-context-value">{scenario.focus}</span>
            <span className="hh-note">{scenario.detail}</span>
          </div>
          <div className="hh-document-footer"><span>Made for a slower day.</span><span aria-hidden="true">—</span></div>
        </div>
      </article>
      <div className="hh-desktop-caption" aria-hidden="true">Your world. A little more understood.</div>
      <div className="hh-capsule-layer">
        <div className="hh-activation-glow" aria-hidden="true" />
        <div className="hh-toggle" data-listening={state === 'listening'} aria-hidden={!active}>
          <span className="hh-capsule-ready">
            <img src={`${import.meta.env.BASE_URL}brand/hearly-mark-lime.svg`} width="16" height="16" alt="" />
            <strong>Hearly</strong><i aria-hidden="true" />
            <span>{state === 'processing' ? 'Thinking' : hasAnswer ? 'Explaining' : 'Ready'}</span>
          </span>
          {/* The Windows listening capsule uses the five bars of Signal H as its meter. */}
          <svg className="hh-wave" data-listening={state === 'listening'} viewBox="0 0 24 24" aria-hidden="true">
            {[[2, 8.95, 2.4, 6.1], [6.3, 3.25, 2.6, 17.5], [10.8, 8, 2.4, 8], [15.1, 3.25, 2.6, 17.5], [19.6, 8.95, 2.4, 6.1]].map(([x, y, width, height], index) => (
              <rect key={x} x={x} y={y} width={width} height={height} rx={width / 2} style={{ animationDelay: `${index * -0.11}s` }} />
            ))}
          </svg>
          {state === 'listening' && <span className="sr-only">Listening</span>}
        </div>
      </div>
      <div className="hh-companion-layer">
        <div className="hh-companion-anchor">
          {!active && <div className="hh-idle-note"><span className="hh-idle-line" /><p>A question comes to mind.</p><span>Bring Hearly into the moment.<br />Try the demo below.</span></div>}
          <div className="hh-transcript" aria-hidden={!hasQuestion}><span>Scripted question</span><p>“{scenario.question}”</p></div>
          <div className="hh-answer-motion" aria-hidden={!hasAnswer}>
            <div className="hh-answer">
              <div className="hh-notepad-bar">
                <img src={`${import.meta.env.BASE_URL}brand/hearly-mark-lime.svg`} width="16" height="16" alt="" />
                <span>Hearly notepad</span>
                <span className="hh-notepad-sim">Simulated</span>
                <button type="button" aria-label="Dismiss response" tabIndex={hasAnswer ? 0 : -1} onClick={onDismiss}>
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m3 3 8 8m0-8-8 8" /></svg>
                </button>
              </div>
              <div className="hh-notepad-context">{scenario.focus}</div>
              <div className="hh-notepad-content">
              <div className="hh-answer-eyebrow"><span className="hh-answer-dot" />{scenario.format}</div>
              <h3>{scenario.answerTitle}</h3>
              {scenario.steps && <ol>{scenario.steps.map(step => <li key={step}>{step}</li>)}</ol>}
              {scenario.comparison && <div className="hh-comparison">{scenario.comparison.map(([name, time, note]) => <div key={name}><strong>{name}</strong><span>{time}</span><small>{note}</small></div>)}</div>}
              {scenario.answer && <p>{scenario.answer}</p>}
              <p className="hh-takeaway">{scenario.takeaway}</p>
              <div className="hh-answer-footnote">Illustrative response · No live AI</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="hh-keyboard-layer" aria-hidden="true">
        <div className="hh-keyboard-base"><span className="hh-keycap">Alt</span><span className="hh-key-plus">+</span><span className="hh-keycap">X</span><span className="hh-shortcut-caption">Hold to ask</span></div>
      </div>
      </div>
    </div>
  );
}

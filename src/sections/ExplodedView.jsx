import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import SpatialBoundary from '../visuals/SpatialBoundary.jsx';
import useSpatialEnhancement from '../visuals/useSpatialEnhancement.js';
import { layers } from './layers.js';

const LayerHardware = lazy(() => import('./LayerHardware.jsx'));

export default function ExplodedView() {
  const view = useRef(null);
  const enabled = useSpatialEnhancement(view);
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onUnavailable = useCallback(() => {
    setReady(false);
    setFailed(true);
  }, []);
  const webgl = enabled && ready && !failed;

  return (
    <section className="story-exploded section" aria-labelledby="layers-title">
      <div className="shell story-exploded-layout">
        <div className="story-exploded-copy">
          <span className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" /> Conceptual view</span>
          <h2 className="section-title" id="layers-title">Inside an explanation.</h2>
          <p className="body-copy">Follow a question from what you’re looking at to an answer you can use.</p>
          <button className="button button-secondary" type="button" aria-pressed={expanded} aria-controls="story-layer-view" onClick={() => setExpanded(value => !value)}>
            {expanded ? 'Bring layers together' : 'Separate the layers'}
          </button>
          <div className="story-layer-list" role="group" aria-label="Choose an explanation layer">
            {layers.map((layer, index) => (
              <button type="button" key={layer.name} aria-pressed={selected === index} onClick={() => {
                setSelected(index);
                setExpanded(true);
              }}>{layer.name}</button>
            ))}
          </div>
          <p className="story-layer-description" role="status">{layers[selected].detail}</p>
        </div>
        <div className="story-layer-view" id="story-layer-view" ref={view} data-expanded={expanded} data-renderer={webgl ? 'webgl' : 'css'}>
          <div className="story-layer-fallback" aria-hidden="true">
            {layers.map((layer, index) => (
              <div className="story-plate" key={layer.name} data-active={selected === index} style={{ '--layer-offset': index - 2 }}>
                <svg viewBox="-1.35 -0.8 2.7 1.6" fill="none"><polyline points={layer.trace.map(point => point.join(',')).join(' ')} stroke="currentColor" strokeWidth=".035" strokeLinejoin="round" /></svg>
              </div>
            ))}
          </div>
          {enabled && !failed && (
            <SpatialBoundary onUnavailable={onUnavailable}>
              <Suspense fallback={null}>
                <LayerHardware expanded={expanded} selected={selected} onReady={onReady} onUnavailable={onUnavailable} />
              </Suspense>
            </SpatialBoundary>
          )}
          <span className="story-layer-caption">{expanded ? 'Separated view' : 'Assembled view'}</span>
        </div>
      </div>
    </section>
  );
}

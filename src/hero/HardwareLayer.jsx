import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import SpatialBoundary from '../visuals/SpatialBoundary.jsx';
import useSpatialEnhancement from '../visuals/useSpatialEnhancement.js';

const Hardware = lazy(() => import('./DesktopHardware.jsx'));

export default function HardwareLayer() {
  const marker = useRef(null);
  const [failed, setFailed] = useState(false);
  const enabled = useSpatialEnhancement(marker);
  const [world, setWorld] = useState(null);

  useEffect(() => {
    if (enabled) setWorld(marker.current.closest('.hh-world'));
  }, [enabled]);

  const ready = useCallback(() => {
    marker.current?.closest('.hh-world')?.setAttribute('data-renderer', 'webgl');
  }, []);
  const unavailable = useCallback(() => {
    setFailed(true);
    marker.current?.closest('.hh-world')?.removeAttribute('data-renderer');
  }, []);

  useEffect(() => {
    if (!enabled) marker.current?.closest('.hh-world')?.removeAttribute('data-renderer');
  }, [enabled]);

  return (
    <div ref={marker} className="hh-hardware-slot" aria-hidden="true">
      {enabled && !failed && world && (
        <SpatialBoundary onUnavailable={unavailable}>
          <Suspense fallback={null}>
            <Hardware world={world} onReady={ready} onUnavailable={unavailable} />
          </Suspense>
        </SpatialBoundary>
      )}
    </div>
  );
}

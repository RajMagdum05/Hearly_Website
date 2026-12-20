import { useEffect, useState } from 'react';

const spatialQuery = '(min-width: 800px) and (prefers-reduced-motion: no-preference)';

export default function useSpatialEnhancement(ref) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(spatialQuery);
    let observer;
    const update = () => {
      observer?.disconnect();
      if (!media.matches || navigator.connection?.saveData || !window.WebGL2RenderingContext) {
        setEnabled(false);
        return;
      }
      observer = new IntersectionObserver((entries) => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          const context = document.createElement('canvas').getContext('webgl2');
          if (context) context.getExtension('WEBGL_lose_context')?.loseContext();
          setEnabled(Boolean(context));
        }
      }, { rootMargin: '240px' });
      observer.observe(ref.current);
    };
    update();
    media.addEventListener('change', update);
    return () => {
      observer?.disconnect();
      media.removeEventListener('change', update);
    };
  }, [ref]);

  return enabled;
}

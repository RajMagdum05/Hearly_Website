import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';

function GraphicsLifecycle({ onReady, onUnavailable }) {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    const lost = () => onUnavailable();
    canvas.addEventListener('webglcontextlost', lost);
    // Run after the first demand frame so the CSS version covers startup.
    const frame = requestAnimationFrame(onReady);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, [canvas, onReady, onUnavailable]);
  return null;
}

export default function SpatialCanvas({ children, camera, orthographic = false, onReady, onUnavailable }) {
  // Limit the pixel budget in high-DPI and lower-memory environments.
  const lowMemory = (navigator.deviceMemory ?? 8) <= 4;
  return (
    <Canvas
      aria-hidden="true"
      camera={camera}
      orthographic={orthographic}
      dpr={[1, lowMemory ? 1 : 1.5]}
      frameloop="demand"
      gl={{ alpha: true, antialias: !lowMemory, powerPreference: 'low-power' }}
    >
      <GraphicsLifecycle onReady={onReady} onUnavailable={onUnavailable} />
      {children}
    </Canvas>
  );
}

import { useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import SpatialCanvas from '../visuals/SpatialCanvas.jsx';
import { layers } from './layers.js';

const camera = { position: [6.2, 4.6, 8], fov: 37, near: 0.1, far: 35 };

function Plates({ expanded, selected }) {
  const plates = useRef([]);
  const invalidate = useThree(state => state.invalidate);
  const slab = useMemo(() => new RoundedBoxGeometry(3.85, 0.11, 2.23, 2, 0.07), []);
  const traces = useMemo(() => layers.map(layer => layer.trace.map(([x, y]) => new Vector3(x, 0.067, y))), []);
  const tracesRef = useRef([]);
  const animation = useRef(null);

  useGSAP(() => {
    animation.current?.kill();
    const timeline = gsap.timeline({ defaults: { duration: 0.7, ease: 'power3.inOut' }, onUpdate: invalidate });
    animation.current = timeline;
    plates.current.forEach((plate, index) => {
      const offset = 2 - index;
      timeline.to(plate.position, { y: offset * (expanded ? 0.72 : 0.16), z: offset * (expanded ? -0.18 : 0) }, index * 0.045);
      timeline.to(tracesRef.current[index], { opacity: index === selected ? 1 : 0.32, duration: 0.24 }, 0);
    });
  }, { dependencies: [expanded, selected] });

  return (
    <>
      <hemisphereLight args={['#fff2db', '#918776', 1.6]} />
      <directionalLight position={[-4, 7, 5]} intensity={2.4} color="#fff2dc" />
      <directionalLight position={[2, -3, 2]} intensity={0.54} color="#c6d0c1" />
      <group rotation={[0, -0.20, 0]}>
        {layers.map((layer, index) => (
          <group key={layer.name} ref={element => { plates.current[index] = element; }} position={[0, (2 - index) * 0.16, 0]}>
            <mesh geometry={slab}>
              <meshStandardMaterial color={index === selected ? '#748069' : '#3a4338'} roughness={0.82} metalness={0.09} />
            </mesh>
            <line>
              <bufferGeometry onUpdate={geometry => geometry.setFromPoints(traces[index])} />
              <lineBasicMaterial color="#c5f04a" transparent opacity={0.33} ref={material => { tracesRef.current[index] = material; }} />
            </line>
            <mesh position={[0, 0, 1.116]}>
              <boxGeometry args={[1.55, 0.013, 0.012]} />
              <meshBasicMaterial color={index === selected ? '#c5f04a' : '#74816f'} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

export default function LayerHardware({ expanded, selected, onReady, onUnavailable }) {
  return (
    <div className="story-layer-canvas" aria-hidden="true">
      <SpatialCanvas camera={camera} onReady={onReady} onUnavailable={onUnavailable}>
        <Plates expanded={expanded} selected={selected} />
      </SpatialCanvas>
    </div>
  );
}

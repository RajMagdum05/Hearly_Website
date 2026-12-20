import { useEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import SpatialCanvas from '../visuals/SpatialCanvas.jsx';

const camera = { position: [0, 0, 900], near: 1, far: 1600 };
const graphite = '#28302b';

function RoundedBlock({ size, radius = 6, position, color = graphite, metalness = 0.1 }) {
  const [width, height, depth] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 2, radius), [width, height, depth, radius]);
  return (
    <mesh geometry={geometry} position={position}>
      <meshStandardMaterial color={color} roughness={0.74} metalness={metalness} />
    </mesh>
  );
}

function Keycap({ label, position, motionRef }) {
  const lettering = useMemo(() => {
    const surface = document.createElement('canvas');
    surface.width = 128;
    surface.height = 128;
    const context = surface.getContext('2d');
    context.fillStyle = '#eef3e9';
    context.font = '600 42px monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(label, 64, 64);
    const texture = new CanvasTexture(surface);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [label]);
  useEffect(() => () => lettering.dispose(), [lettering]);

  return (
    <group position={position}>
      <RoundedBlock size={[57, 49, 15]} radius={5} color="#242c26" position={[0, 0, -5]} />
      <group ref={motionRef}>
        <RoundedBlock size={[55, 47, 10]} radius={6} color="#4b594b" position={[0, 1, 6]} />
        <mesh position={[0, 1, 11.1]}>
          <planeGeometry args={[52, 46]} />
          <meshBasicMaterial map={lettering} transparent depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

function DesktopModel({ world }) {
  const { width, height } = useThree(state => state.size);
  const invalidate = useThree(state => state.invalidate);
  const view = useThree(state => state.camera);
  const alt = useRef(null);
  const x = useRef(null);
  const light = useRef(null);
  const edge = useRef(null);
  const [frameHeight, setFrameHeight] = useState(432);

  useEffect(() => {
    const screen = world.querySelector('.hh-window');
    const observer = new ResizeObserver(() => setFrameHeight(screen.offsetHeight));
    observer.observe(screen);
    return () => observer.disconnect();
  }, [world]);

  useEffect(() => {
    const apply = ({ detail }) => {
      const pan = 1 - 1 / detail.zoom;
      view.zoom = detail.zoom;
      view.position.x = -width * 0.34 * pan;
      view.position.y = -height * 0.35 * pan;
      view.updateProjectionMatrix();
      alt.current.position.set(0, -detail.alt * 0.55, -detail.alt);
      x.current.position.set(0, -detail.x * 0.55, -detail.x);
      light.current.intensity = detail.glow * 5100;
      edge.current.emissiveIntensity = detail.glow * 0.9;
      invalidate();
    };
    world.addEventListener('hearly:hardware', apply);
    return () => world.removeEventListener('hearly:hardware', apply);
  }, [world, invalidate, view, width, height]);

  const bezelWidth = width * (width <= 1000 ? 0.58 : 0.61) + 22;
  const centerX = -width / 2 + width * 0.035 + (bezelWidth - 22) / 2;
  const centerY = height / 2 - 54 - frameHeight / 2;
  const keyboardX = -width / 2 + width * 0.07 + 92;
  const keyboardY = -height / 2 + 52;

  return (
    <>
      <ambientLight intensity={1.25} />
      <directionalLight position={[-300, 440, 600]} intensity={2.2} color="#edf5e8" />
      <directionalLight position={[450, -70, 130]} intensity={0.45} color="#bac6bb" />
      <group position={[centerX, centerY, -34]}>
        <RoundedBlock size={[bezelWidth, frameHeight + 29, 23]} radius={15} color="#333c35" />
        <RoundedBlock size={[bezelWidth - 4, frameHeight + 25, 10]} radius={12} color="#1e2621" position={[0, 0, 14]} />
        <RoundedBlock size={[51, 43, 21]} radius={6} color="#303b33" position={[0, -frameHeight / 2 - 17, -16]} />
        <RoundedBlock size={[165, 11, 61]} radius={5} color="#242c27" position={[0, -frameHeight / 2 - 38, -5]} />
      </group>
      <group position={[keyboardX, keyboardY, 4]} rotation={[0.32, -0.04, 0]}>
        <RoundedBlock size={[172, 75, 15]} radius={9} color="#252e28" />
        <RoundedBlock size={[170, 69, 6]} radius={8} color="#364139" position={[0, 1, 8]} />
        <mesh position={[0, -33, 12]}>
          <boxGeometry args={[121, 1.1, 1]} />
          <meshStandardMaterial ref={edge} color="#566b4e" emissive="#c5f04a" emissiveIntensity={0} roughness={0.65} />
        </mesh>
        <pointLight ref={light} color="#c5f04a" position={[0, -25, 49]} intensity={0} distance={115} decay={2} />
        <Keycap label="Alt" position={[-39, 1, 10]} motionRef={alt} />
        <Keycap label="X" position={[39, 1, 10]} motionRef={x} />
      </group>
    </>
  );
}

export default function DesktopHardware({ world, onReady, onUnavailable }) {
  return (
    <div className="hh-hardware" aria-hidden="true">
      <SpatialCanvas orthographic camera={camera} onReady={onReady} onUnavailable={onUnavailable}>
        <DesktopModel world={world} />
      </SpatialCanvas>
    </div>
  );
}

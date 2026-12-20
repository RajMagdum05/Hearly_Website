import { useEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import SpatialCanvas from '../visuals/SpatialCanvas.jsx';

const camera = { position: [0, 0, 900], near: 1, far: 1600 };
const graphite = '#202420';

function RoundedBlock({ size, radius = 6, position, color = graphite, metalness = 0.1 }) {
  const [width, height, depth] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(width, height, depth, 2, radius), [width, height, depth, radius]);
  return (
    <mesh geometry={geometry} position={position}>
      <meshStandardMaterial color={color} roughness={0.74} metalness={metalness} />
    </mesh>
  );
}

function useShadowMap() {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const falloff = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    falloff.addColorStop(0, 'rgb(29 35 26 / 58%)');
    falloff.addColorStop(0.45, 'rgb(29 35 26 / 28%)');
    falloff.addColorStop(1, 'rgb(29 35 26 / 0%)');
    ctx.fillStyle = falloff;
    ctx.fillRect(0, 0, 64, 64);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return map;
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
      <RoundedBlock size={[57, 49, 15]} radius={5} color="#1b201b" position={[0, 0, -5]} />
      <group ref={motionRef}>
        <RoundedBlock size={[55, 47, 10]} radius={6} color="#363d35" position={[0, 1, 6]} />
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
  const [frame, setFrame] = useState(null);
  const shadow = useShadowMap();

  useEffect(() => {
    const screen = world.querySelector('.hh-window');
    const observer = new ResizeObserver(() => {
      setFrame({
        height: screen.offsetHeight,
        width: screen.offsetWidth,
        left: screen.offsetLeft,
        top: screen.offsetTop,
      });
    });
    observer.observe(screen);
    return () => observer.disconnect();
  }, [world]);

  useEffect(() => {
    const apply = ({ detail }) => {
      const pan = 1 - 1 / detail.zoom;
      view.zoom = detail.zoom;
      view.position.x = width * 0.29 * pan;
      view.position.y = -height * 0.29 * pan;
      view.updateProjectionMatrix();
      alt.current.position.set(0, -detail.alt * 0.55, -detail.alt);
      x.current.position.set(0, -detail.x * 0.55, -detail.x);
      light.current.intensity = detail.glow * 3100;
      edge.current.emissiveIntensity = detail.glow * 0.58;
      invalidate();
    };
    world.addEventListener('hearly:hardware', apply);
    return () => world.removeEventListener('hearly:hardware', apply);
  }, [world, invalidate, view, width, height]);

  const frameHeight = frame?.height ?? 404;
  const screenWidth = frame?.width ?? width * 0.61;
  const bezelWidth = screenWidth + 22;
  const centerX = -width / 2 + (frame?.left ?? width * 0.035) + screenWidth / 2;
  const centerY = height / 2 - (frame?.top ?? 58) - frameHeight / 2;
  const keyboardX = width * 0.29;
  const keyboardY = -height * 0.29;

  return (
    <>
      <hemisphereLight args={['#fff5de', '#7c8677', 1.68]} />
      <directionalLight position={[-410, 540, 400]} intensity={2.35} color="#fff4df" />
      <directionalLight position={[430, -45, 180]} intensity={0.54} color="#d7e0d3" />
      <mesh position={[centerX + 19, centerY - frameHeight / 2 - 39, -55]}>
        <planeGeometry args={[287, 51]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={0.8} />
      </mesh>
      <mesh position={[keyboardX + 20, keyboardY - 15, -50]} rotation={[0, 0, -0.05]}>
        <planeGeometry args={[287, 119]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <group position={[centerX, centerY, -34]}>
        <RoundedBlock size={[bezelWidth, frameHeight + 29, 23]} radius={15} color="#626b60" metalness={0.23} />
        <RoundedBlock size={[bezelWidth - 4, frameHeight + 25, 10]} radius={12} color="#252b23" position={[0, 0, 14]} />
        <RoundedBlock size={[51, 43, 21]} radius={6} color="#72796c" position={[0, -frameHeight / 2 - 17, -16]} />
        <RoundedBlock size={[165, 11, 61]} radius={5} color="#525a50" position={[0, -frameHeight / 2 - 38, -5]} />
      </group>
      <group position={[keyboardX, keyboardY, 4]} rotation={[0.39, -0.07, 0.035]}>
        <RoundedBlock size={[190, 78, 15]} radius={9} color="#777f72" metalness={0.2} />
        <RoundedBlock size={[186, 72, 6]} radius={8} color="#b0b8a9" metalness={0.2} position={[0, 1, 8]} />
        <mesh position={[0, -33, 12]}>
          <boxGeometry args={[121, 1.1, 1]} />
          <meshStandardMaterial ref={edge} color="#707b6a" emissive="#c5f04a" emissiveIntensity={0} roughness={0.65} />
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

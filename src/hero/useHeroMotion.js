import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);
const steps = ['activating', 'listening', 'processing', 'responding', 'completed'];

export default function useHeroMotion(root, scenario) {
  const [state, setState] = useState('idle');
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const controller = useRef({});

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => {
      controller.current.stop?.();
      setReduced(media.matches);
    };
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);

  useGSAP((context, contextSafe) => {
    const select = context.selector;
    const keys = select('.hh-keycap');
    const toggle = select('.hh-toggle');
    const glow = select('.hh-activation-glow');
    const focus = select('.hh-context-ring');
    const response = select('.hh-answer-motion');
    const transcript = select('.hh-transcript');
    const world = select('.hh-world')[0];
    const rig = select('.hh-camera-rig');
    const hardware = { alt: 0, x: 0, glow: 0, zoom: 1 };
    const renderHardware = () => {
      world.dispatchEvent(new CustomEvent('hearly:hardware', { detail: hardware }));
    };
    const pitch = gsap.quickTo(world, 'rotationX', { duration: 0.45, ease: 'power2.out' });
    const yaw = gsap.quickTo(world, 'rotationY', { duration: 0.45, ease: 'power2.out' });
    const resetTilt = () => {
      pitch.tween.duration(reduced ? 0 : 0.7);
      yaw.tween.duration(reduced ? 0 : 0.7);
      pitch(0);
      yaw(0);
    };
    let timeline;
    let current = 'idle';
    let currentStep = -1;
    const change = (next) => { current = next; setState(next); };
    const resetVisuals = () => {
      timeline?.kill();
      Object.assign(hardware, { alt: 0, x: 0, glow: 0, zoom: 1 });
      renderHardware();
      gsap.set(rig, { scale: 1 });
      gsap.set(keys, { y: 0 });
      gsap.set([...toggle, ...glow, ...focus, ...response, ...transcript], { opacity: 0 });
      gsap.set(response, { y: reduced ? 0 : 10, scale: reduced ? 1 : 0.98 });
    };
    resetVisuals();

    const stop = contextSafe(() => {
      resetVisuals();
      resetTilt();
      change('interrupted');
    });
    const advance = contextSafe(() => {
      currentStep = Math.min(currentStep + 1, steps.length - 1);
      const next = steps[currentStep];
      gsap.set(toggle, { opacity: 1 });
      gsap.set(transcript, { opacity: currentStep >= 1 ? 1 : 0 });
      gsap.set(focus, { opacity: currentStep >= 2 ? 1 : 0 });
      gsap.set(response, { opacity: currentStep >= 3 ? 1 : 0, y: 0, scale: 1 });
      change(next);
    });
    const start = contextSafe(() => {
      resetVisuals();
      currentStep = -1;
      if (reduced) { advance(); return; }
      change('activating');
      timeline = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.32 }, onUpdate: renderHardware });
      if (world.dataset.renderer === 'webgl') {
        timeline.to(rig, { scale: 1.075, duration: 0.65, ease: 'power2.inOut' }, 0.85)
          .to(hardware, { zoom: 1.075, duration: 0.65, ease: 'power2.inOut' }, 0.85)
          .to(rig, { scale: 1, duration: 0.65, ease: 'power2.inOut' }, 1.9)
          .to(hardware, { zoom: 1, duration: 0.65, ease: 'power2.inOut' }, 1.9);
      }
      timeline.addLabel('keypress', 1.5)
        .to(hardware, { alt: 6, duration: 0.14 }, 'keypress')
        .to(hardware, { x: 6, glow: 1, duration: 0.17 }, 'keypress+=0.04')
        .to(hardware, { alt: 0, x: 0, glow: 0.18, duration: 0.18 }, 3.5)
        .to(hardware, { glow: 0, duration: 0.4 }, 5.6)
        .to(keys, { y: 6, duration: 0.14, stagger: 0.04 }, 'keypress')
        .to(glow, { opacity: 1, duration: 0.35 }, 'keypress')
        .to(keys, { y: 0, duration: 0.18, stagger: 0.03 }, 3.5)
        .to(toggle, { opacity: 1 }, 2.1)
        .addLabel('listening', 2.5)
        .call(() => change('listening'), [], 'listening')
        .to(transcript, { opacity: 1 }, 'listening')
        .addLabel('context', 3.5)
        .call(() => change('processing'), [], 'context')
        .to(focus, { opacity: 1 }, 'context')
        .to(glow, { opacity: 0.32 }, 'context')
        .addLabel('answer', 4.5)
        .call(() => change('responding'), [], 'answer')
        .to(response, { opacity: 1, y: 0, scale: 1, duration: 0.5 }, 'answer')
        .to(glow, { opacity: 0, duration: 0.4 }, 5.6)
        .call(() => change('completed'), [], 6);
    });
    const play = contextSafe(() => {
      if (reduced && steps.includes(current) && current !== 'completed') advance();
      else start();
    });
    const move = contextSafe((event) => {
      if (reduced || event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      yaw.tween.duration(0.45);
      pitch.tween.duration(0.45);
      yaw(x * 7);
      pitch(-y * 5);
    });
    const leave = contextSafe(resetTilt);
    controller.current = { play, stop, move, leave };
    const visibility = () => { if (document.hidden && steps.includes(current) && current !== 'completed') stop(); };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      timeline?.kill();
      controller.current = {};
      document.removeEventListener('visibilitychange', visibility);
    };
  }, { scope: root, dependencies: [scenario, reduced], revertOnUpdate: true });

  return { state, reduced, controller, resetState: () => setState('idle') };
}

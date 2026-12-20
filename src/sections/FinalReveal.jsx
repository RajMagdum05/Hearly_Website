import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function FinalReveal() {
  const scope = useRef(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { trigger: scope.current, start: 'top 82%', once: true },
      });
      timeline.from('.final-keys', { y: 12, opacity: 0.35, duration: 0.45 })
        .from('.final-capsule', { scale: 0.93, opacity: 0.25, duration: 0.4 }, '-=0.18')
        .from('.final-mark', { y: 8, opacity: 0.4, duration: 0.45 }, '-=0.2');
    });
    return () => media.revert();
  }, { scope });

  const mark = `${import.meta.env.BASE_URL}brand/hearly-mark-lime.svg`;
  return (
    <div ref={scope} className="final-reveal" aria-hidden="true">
      <img className="final-mark" src={mark} width="122" height="122" alt="" />
      <span className="final-capsule"><img src={mark} width="16" height="16" alt="" /> Hearly <span>Ready</span></span>
      <div className="final-keys"><kbd>Alt</kbd><span>+</span><kbd>X</kbd></div>
    </div>
  );
}

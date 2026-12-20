import { useRef } from 'react';
import { cn } from '../../lib/utils.js';

/*
 * Lightweight specular tilt surface retained from legacy HolographicCard
 * and refactored to CSS perspective 1200px with Hearly's matte dark tokens.
 * Respects prefers-reduced-motion and resets smoothly on pointer leave (700ms).
 */
export function HolographicCard({
  children,
  className = '',
  style = {},
  maxYaw = 7,
  maxPitch = 5,
}) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const glareRef = useRef(null);

  const reducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e) => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || e.pointerType === 'touch' || reducedMotion()) return;

    const rect = outer.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const yaw = (px - 0.5) * 2 * maxYaw;
    const pitch = (0.5 - py) * 2 * maxPitch;

    inner.style.transition = 'transform 120ms var(--ease-out)';
    inner.style.transform = `rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;

    if (glareRef.current) {
      glareRef.current.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      glareRef.current.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      glareRef.current.style.opacity = '1';
    }
  };

  const handlePointerLeave = () => {
    const inner = innerRef.current;
    if (inner) {
      inner.style.transition = 'transform var(--duration-reset) var(--ease-out)';
      inner.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={outerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('relative', className)}
      style={{ perspective: '1200px', ...style }}
    >
      <div
        ref={innerRef}
        className="surface-card overflow-hidden"
        style={{
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{
            background:
              'radial-gradient(320px circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(242, 244, 241, 0.08), transparent 65%)',
            transition: 'opacity var(--duration-panel) var(--ease-out)',
          }}
        />
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}

export default HolographicCard;

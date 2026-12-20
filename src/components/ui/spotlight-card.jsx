import { useRef } from 'react';
import { cn } from '../../lib/utils.js';

/*
 * Lightweight local-pointer spotlight surface retained from legacy components
 * and refactored to Hearly's provisional dark/lime token system.
 * Uses element-local pointer tracking only (no global listeners or <style> injection).
 */
export function SpotlightCard({ children, className = '', style = {} }) {
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    const el = cardRef.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    el.style.setProperty('--spot-opacity', '1');
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--spot-opacity', '0');
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('surface-card overflow-hidden', className)}
      style={{
        '--spot-x': '50%',
        '--spot-y': '50%',
        '--spot-opacity': '0',
        ...style,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(240px circle at var(--spot-x) var(--spot-y), var(--accent-muted), transparent 72%)',
          opacity: 'var(--spot-opacity)',
          transition: 'opacity var(--duration-panel) var(--ease-out)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

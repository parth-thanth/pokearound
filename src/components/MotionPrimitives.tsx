import { useRef } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { EASE_ENTRANCE } from '../config/constants';
import { usePrefersReducedMotion } from '../three/hooks/isSoftwareGl';

const MAGNETIC_MAX_PX = 6;

/**
 * Masked line-by-line headline reveal animating strictly transform and opacity.
 * Observes the unclipped outer container so IntersectionObserver always sees
 * the heading (avoiding clipped 0%-visible observer deadlocks).
 */
export function LineReveal({
  lines,
  className = '',
  lineDelay = 0.08,
  initialDelay = 0.04,
  immediate = false,
}: {
  lines: readonly string[];
  className?: string;
  lineDelay?: number;
  initialDelay?: number;
  immediate?: boolean;
}) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.1 });
  const reducedMotion = usePrefersReducedMotion();
  const visible = immediate || inView;

  if (reducedMotion) {
    return (
      <span ref={containerRef} className="block">
        {lines.map((line, idx) => (
          <span key={`${line}-${idx}`} className={`block ${className}`}>
            {line}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span ref={containerRef} className="block">
      {lines.map((line, idx) => (
        <span key={`${line}-${idx}`} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            initial={{ opacity: 0, y: '100%' }}
            animate={visible ? { opacity: 1, y: '0%' } : { opacity: 0, y: '100%' }}
            transition={{
              duration: 0.52,
              delay: initialDelay + idx * lineDelay,
              ease: EASE_ENTRANCE,
            }}
            className={`block will-change-transform ${className}`}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Desktop-only subtle magnetic offset (max 6 px) toward the cursor plus soft
 * 0.97 press scale, animating strictly transform.
 */
export function MagneticButton({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.4 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(Math.max(-MAGNETIC_MAX_PX, Math.min(MAGNETIC_MAX_PX, normX * MAGNETIC_MAX_PX)));
    rawY.set(Math.max(-MAGNETIC_MAX_PX, Math.min(MAGNETIC_MAX_PX, normY * MAGNETIC_MAX_PX)));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={reducedMotion ? undefined : { x, y }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

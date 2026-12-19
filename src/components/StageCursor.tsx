import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Desktop-only 10 px trailing cyan dot scoped strictly to the 3D stage.
 * Preserves the native system cursor.
 */
export function StageCursor({
  active,
  containerRef,
}: {
  active: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [visible, setVisible] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(true);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 380, damping: 32, mass: 0.45 });
  const springY = useSpring(rawY, { stiffness: 380, damping: 32, mass: 0.45 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(pointer: fine)');
    setIsFinePointer(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!active || !isFinePointer) return;
    const el = containerRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const rect = el.getBoundingClientRect();
      rawX.set(e.clientX - rect.left);
      rawY.set(e.clientY - rect.top);
      setVisible(true);
    };

    const onLeave = () => setVisible(false);

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [active, isFinePointer, containerRef, rawX, rawY]);

  if (!active || !isFinePointer) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-30 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center will-change-transform"
      style={{ x: springX, y: springY }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.16 }}
      data-testid="stage-cursor"
    >
      <span className="w-[10px] h-[10px] rounded-full bg-[#22D3EE] opacity-75" />
    </motion.div>
  );
}

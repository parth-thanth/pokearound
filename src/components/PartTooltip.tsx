import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { clampTooltipPosition } from '../data/menu';
import { useLabStore } from '../store/useLabStore';

const EASE_OUT: [number, number, number, number] = [0, 0, 0.2, 1];

/**
 * Renders:
 * 1. Instant cursor-following name chip on desktop hover (name only, zero delay).
 * 2. Click-opened description card (16 px radius, soft shadow, max 280 px wide,
 *    bold title, description, close "x" button, 220 ms fade + 6 px upward slide).
 */
export function PartTooltip() {
  const hoverChip = useLabStore((s) => s.hoverChip);
  const detailCard = useLabStore((s) => s.detailCard);
  const closeDetailCard = useLabStore((s) => s.closeDetailCard);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

  const chipPos = hoverChip
    ? clampTooltipPosition(hoverChip.x, hoverChip.y, 190, 36, vw, vh, 16)
    : { left: 0, top: 0 };

  const cardPos = detailCard
    ? clampTooltipPosition(detailCard.x, detailCard.y, 280, 140, vw, vh, 16)
    : { left: 0, top: 0 };

  const showHoverChip = hoverChip !== null && !detailCard;

  return (
    <>
      {/* 1. Instant hover name chip (pointer-events-none, follows cursor smoothly) */}
      <AnimatePresence>
        {showHoverChip && (
          <motion.div
            key="hover-name-chip"
            initial={{ opacity: 0, x: chipPos.left, y: chipPos.top }}
            animate={{ opacity: 1, x: chipPos.left, y: chipPos.top }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.08, ease: EASE_OUT },
              x: { type: 'spring', stiffness: 620, damping: 42, mass: 0.35 },
              y: { type: 'spring', stiffness: 620, damping: 42, mass: 0.35 },
            }}
            className="fixed top-0 left-0 z-[58] pointer-events-none will-change-transform px-3 py-1.5 rounded-full border border-black/12 dark:border-white/14 bg-white/95 dark:bg-[#222226]/95 text-[#111111] dark:text-[#F5F5F3] shadow-[0_6px_18px_rgba(0,0,0,0.08)] dark:shadow-[0_6px_18px_rgba(0,0,0,0.38)]"
            data-testid="hover-name-chip"
          >
            <span className="text-[12px] font-semibold tracking-[0.01em] whitespace-nowrap block">
              {hoverChip.name}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Click-opened description card (16 px radius, max 280 px wide, single card) */}
      <AnimatePresence>
        {detailCard && (
          <motion.div
            key="part-detail-card"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            style={{ left: cardPos.left, top: cardPos.top }}
            className="fixed z-[60] w-[280px] max-w-[calc(100vw-32px)] rounded-[16px] bg-white dark:bg-[#222226] border border-black/8 dark:border-white/12 shadow-[0_14px_38px_rgba(0,0,0,0.14)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.48)] text-[#111111] dark:text-[#F5F5F3] p-4"
            role="dialog"
            aria-label={detailCard.name}
            aria-live="polite"
            data-testid="part-detail-card"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={detailCard.partId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[14px] font-bold leading-[1.3] text-[#111111] dark:text-[#F5F5F3]">
                    {detailCard.name}
                  </h3>
                  <button
                    type="button"
                    aria-label="Close part details"
                    onClick={closeDetailCard}
                    data-testid="close-detail-card"
                    className="shrink-0 -mt-0.5 -mr-1 p-1 rounded-full text-[#5A5A55] dark:text-[#9A9AA2] hover:text-[#111111] dark:hover:text-[#F5F5F3] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
                  >
                    <X size={15} strokeWidth={1.9} />
                  </button>
                </div>
                <p className="mt-2 text-[13px] font-normal leading-[1.52] text-[#5A5A55] dark:text-[#C5C5CC]">
                  {detailCard.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

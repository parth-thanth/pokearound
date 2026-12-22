import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { SITE } from '../config/site';
import { usePrefersReducedMotion } from '../three/hooks/isSoftwareGl';

type LogoSize = 'sm' | 'md' | 'lg';

const MARK_SIZE: Record<LogoSize, number> = {
  sm: 22,
  md: 28,
  lg: 44,
};

const WORDMARK_CLASS: Record<LogoSize, string> = {
  sm: 'text-[15px]',
  md: 'text-[18px] sm:text-[19px]',
  lg: 'text-[30px] sm:text-[36px]',
};

const LID_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 22,
  mass: 0.55,
};

/**
 * Minimal geometric Poke Around logo lockup:
 * - Rounded hardware shell with a hinged lid that lifts 3 px and tilts on hover/focus
 * - Signature cyan dot inside that peeks out and blinks once
 * - Clean lowercase Space Grotesk wordmark
 */
export function PokeAroundLogo({
  size = 'md',
  className = '',
  active,
}: {
  size?: LogoSize;
  className?: string;
  /** Optional externally controlled hover/focus trigger (e.g. from header link). */
  active?: boolean;
}) {
  const [selfHovered, setSelfHovered] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const isActive = (active ?? selfHovered) && !reducedMotion;
  const px = MARK_SIZE[size];

  return (
    <span
      className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}
      onMouseEnter={active === undefined ? () => setSelfHovered(true) : undefined}
      onMouseLeave={active === undefined ? () => setSelfHovered(false) : undefined}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="overflow-visible shrink-0"
      >
        {/* Inner glowing cyan dot (blinks once on hover/focus) */}
        <motion.circle
          cx="16"
          cy="14.5"
          r="2.7"
          fill="#22D3EE"
          initial={false}
          animate={
            isActive
              ? { opacity: [1, 0.2, 1], scale: [1, 1.18, 1] }
              : { opacity: 1, scale: 1 }
          }
          transition={
            isActive
              ? { duration: 0.42, ease: 'easeInOut', times: [0, 0.45, 1] }
              : { duration: 0.18 }
          }
          style={{ transformOrigin: '16px 14.5px' }}
        />

        {/* Lower open gadget shell (simple, crisp U-profile with subtle side pins) */}
        <path
          d="M6.5 14.5H25.5V22.5C25.5 24.433 23.933 26 22 26H10C8.067 26 6.5 24.433 6.5 22.5V14.5Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <line x1="12" y1="26" x2="12" y2="28.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <line x1="16" y1="26" x2="16" y2="28.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <line x1="20" y1="26" x2="20" y2="28.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />

        {/* Hinged top lid: lifts 3px and tilts slightly on hover/focus with smooth spring */}
        <motion.g
          initial={false}
          animate={isActive ? { y: -3, rotate: -11 } : { y: 0, rotate: 0 }}
          transition={LID_SPRING}
          style={{ transformOrigin: '6.5px 12px' }}
        >
          <rect
            x="5.5"
            y="8.4"
            width="21"
            height="4.4"
            rx="1.8"
            fill="currentColor"
          />
          <line
            x1="12.5"
            y1="6.4"
            x2="19.5"
            y2="6.4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </motion.g>
      </svg>

      <span
        className={`font-display font-bold tracking-[-0.035em] leading-none text-[#111111] dark:text-[#F5F5F3] ${WORDMARK_CLASS[size]}`}
      >
        {SITE.name.toLowerCase()}
        <span className="text-[#22D3EE]" aria-hidden="true">
          .
        </span>
      </span>
    </span>
  );
}

export function EmailIcon({ size = 16 }: { size?: number }) {
  return <Mail size={size} strokeWidth={1.75} aria-hidden="true" />;
}

export function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedInIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" />
      <line x1="7.5" y1="10.5" x2="7.5" y2="16.5" />
      <circle cx="7.5" cy="7.5" r="0.85" fill="currentColor" stroke="none" />
      <path d="M11.5 16.5v-3.4a2.4 2.4 0 0 1 4.8 0v3.4" />
      <line x1="11.5" y1="10.5" x2="11.5" y2="16.5" />
    </svg>
  );
}

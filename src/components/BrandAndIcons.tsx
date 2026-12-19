import { Mail } from 'lucide-react';
import { SITE } from '../config/site';

type LogoSize = 'sm' | 'md' | 'lg';

const LOGO_HEIGHT_CLASS: Record<LogoSize, string> = {
  sm: 'h-[26px]',
  md: 'h-[30px] sm:h-[34px]',
  lg: 'h-[48px] sm:h-[58px]',
};

/**
 * Uploaded Poke Around brand logo lockup with exact light/dark artwork variants.
 * Preserves aspect ratio and stays razor sharp on high-DPI displays.
 */
export function PokeAroundLogo({
  size = 'md',
  className = '',
}: {
  size?: LogoSize;
  className?: string;
}) {
  const heightClass = LOGO_HEIGHT_CLASS[size];
  return (
    <span className={`inline-flex items-center shrink-0 ${className}`}>
      <img
        src={SITE.logo.light}
        alt={SITE.logo.alt}
        width={538}
        height={120}
        decoding="async"
        className={`${heightClass} w-auto object-contain select-none dark:hidden`}
      />
      <img
        src={SITE.logo.dark}
        alt={SITE.logo.alt}
        width={546}
        height={120}
        decoding="async"
        className={`${heightClass} w-auto object-contain select-none hidden dark:block`}
      />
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

import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { EASE_ENTRANCE } from '../config/constants';
import { SITE } from '../config/site';
import { useLabStore } from '../store/useLabStore';
import { EmailIcon, InstagramIcon, LinkedInIcon, PokeAroundLogo } from './BrandAndIcons';

function getActionIcon(id: 'instagram' | 'linkedin' | 'email') {
  switch (id) {
    case 'instagram':
      return <InstagramIcon size={20} />;
    case 'linkedin':
      return <LinkedInIcon size={20} />;
    case 'email':
      return <EmailIcon size={20} />;
  }
}

export function AboutPage() {
  const goHome = useLabStore((s) => s.goHome);

  const handleBackHome = (e?: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    e?.preventDefault();
    if (window.location.pathname !== '/' || window.location.search.includes('component=')) {
      window.history.replaceState(null, '', '/');
    }
    goHome();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <section
      data-testid="about-page"
      aria-labelledby="about-heading"
      className="min-h-[100svh] pt-[72px] flex flex-col justify-between"
    >
      <div className="max-w-[1200px] w-full mx-auto px-6 md:px-10 flex-1 flex flex-col items-center justify-center text-center py-20 md:py-28">
        {/* 1. Large clean Poke Around logo linking home */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE_ENTRANCE }}
          className="mb-10 md:mb-12"
        >
          <a
            href="/"
            onClick={handleBackHome}
            aria-label={`${SITE.name} home`}
            className="inline-flex items-center hover:opacity-80 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-4"
          >
            <PokeAroundLogo size="lg" />
          </a>
        </motion.div>

        {/* 2. Display headline */}
        <motion.h1
          id="about-heading"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.06, ease: EASE_ENTRANCE }}
          className="font-display font-bold text-[clamp(3.2rem,8vw,6.8rem)] leading-[0.9] text-[#111111] dark:text-[#F5F5F3] max-w-[16ch]"
        >
          {SITE.about.headline}
        </motion.h1>

        {/* 3. Two short sentences */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, delay: 0.14, ease: EASE_ENTRANCE }}
          className="mt-7 text-[17px] md:text-[18px] leading-[1.6] text-[#5A5A55] dark:text-[#9A9AA2] max-w-[52ch]"
        >
          {SITE.about.body}
        </motion.p>

        {/* 4. Three large clean action links in a row (stacked on mobile) */}
        <motion.nav
          aria-label="Contact links"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease: EASE_ENTRANCE }}
          className="mt-12 md:mt-16 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-7 sm:gap-10 md:gap-14"
        >
          {SITE.about.actions.map((action) => (
            <a
              key={action.id}
              href={action.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={action.ariaLabel}
              className="group relative inline-flex items-center gap-3 pb-1.5 text-[16px] md:text-[18px] font-medium text-[#111111] dark:text-[#F5F5F3] border-b border-black/15 dark:border-white/15 hover:border-[#22D3EE] dark:hover:border-[#22D3EE] hover:-translate-y-[2px] transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-4"
            >
              <span className="text-[#111111] dark:text-[#F5F5F3] group-hover:text-[#22D3EE] transition-colors duration-200">
                {getActionIcon(action.id)}
              </span>
              <span>{action.label}</span>
            </a>
          ))}
        </motion.nav>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.28, ease: EASE_ENTRANCE }}
          className="mt-14"
        >
          <button
            type="button"
            onClick={handleBackHome}
            data-testid="about-home-button"
            className="group inline-flex items-center gap-2.5 nav-underline text-[12px] font-medium uppercase tracking-[0.12em] text-[#5A5A55] dark:text-[#9A9AA2] hover:text-[#111111] dark:hover:text-[#F5F5F3] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
          >
            <ArrowLeft
              size={14}
              className="group-hover:-translate-x-1 transition-transform duration-200"
            />
            <span>Back to library</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
}

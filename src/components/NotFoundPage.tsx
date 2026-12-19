import { motion } from 'framer-motion';
import { ArrowLeft, Search } from 'lucide-react';
import { EASE_ENTRANCE } from '../config/constants';
import { SITE } from '../config/site';
import { useLabStore } from '../store/useLabStore';

export function NotFoundPage() {
  const goHome = useLabStore((s) => s.goHome);
  const setSearchOpen = useLabStore((s) => s.setSearchOpen);

  const handleBackHome = () => {
    if (window.location.pathname !== '/' || window.location.search.includes('component=')) {
      window.history.replaceState(null, '', '/');
    }
    goHome();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <section
      data-testid="not-found-page"
      aria-labelledby="not-found-heading"
      className="min-h-[100svh] pt-[72px] flex flex-col justify-between"
    >
      <div className="max-w-[1600px] w-full mx-auto px-6 md:px-10 flex-1 flex flex-col justify-center py-16">
        <div className="border-t border-black/12 dark:border-white/12 pt-10 md:pt-14">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_ENTRANCE }}
            className="text-[12px] font-mono-tabular font-medium uppercase tracking-[0.16em] text-[#5A5A55] dark:text-[#9A9AA2] mb-4"
          >
            Error 404 · Component not found
          </motion.p>

          <motion.h1
            id="not-found-heading"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05, ease: EASE_ENTRANCE }}
            className="font-display font-bold text-[clamp(6rem,18vw,14rem)] leading-[0.84] tracking-[-0.02em] text-[#111111] dark:text-[#F5F5F3]"
          >
            404
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12, ease: EASE_ENTRANCE }}
            className="mt-6 text-[16px] md:text-[17px] leading-[1.55] text-[#5A5A55] dark:text-[#9A9AA2] max-w-[44ch]"
          >
            {SITE.copy.notFound}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.18, ease: EASE_ENTRANCE }}
            className="mt-9 flex flex-wrap items-center gap-6"
          >
            <button
              type="button"
              onClick={handleBackHome}
              data-testid="not-found-home"
              className="group inline-flex items-center gap-3 px-7 h-12 bg-[#111111] dark:bg-[#F5F5F3] text-[#F5F5F3] dark:text-[#0B0B0C] text-[13px] font-semibold uppercase tracking-[0.1em] hover:bg-[#22D3EE] hover:text-[#0B0B0C] dark:hover:bg-[#22D3EE] dark:hover:text-[#0B0B0C] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              <ArrowLeft
                size={15}
                className="group-hover:-translate-x-1 transition-transform duration-200"
              />
              <span>Back to library</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              data-testid="not-found-search"
              className="nav-underline inline-flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.1em] text-[#111111] dark:text-[#F5F5F3] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              <Search size={14} strokeWidth={1.75} />
              <span>Search components</span>
            </button>
          </motion.div>
        </div>
      </div>

      <div className="max-w-[1600px] w-full mx-auto px-6 md:px-10">
        <div className="border-t border-black/10 dark:border-white/10 py-5 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#5A5A55] dark:text-[#9A9AA2]">
          <span>{SITE.name} Index</span>
          <span className="font-mono-tabular">1 unit = 1 mm</span>
        </div>
      </div>
    </section>
  );
}

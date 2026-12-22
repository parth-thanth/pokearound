import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import {
  DURATION,
  EASE_ENTRANCE,
  EASE_STATE,
  HEADER_SCROLL_THRESHOLD_PX,
  MENU_CLOSE_DELAY_MS,
} from '../config/constants';
import { SITE } from '../config/site';
import { buildMegaMenu } from '../data/menu';
import { CategoryId, ComponentId } from '../data/types';
import { useLabStore } from '../store/useLabStore';
import { PokeAroundLogo } from './BrandAndIcons';

export function Navbar() {
  const theme = useLabStore((s) => s.theme);
  const view = useLabStore((s) => s.view);
  const toggleTheme = useLabStore((s) => s.toggleTheme);
  const goHome = useLabStore((s) => s.goHome);
  const selectComponent = useLabStore((s) => s.selectComponent);
  const setSearchOpen = useLabStore((s) => s.setSearchOpen);

  const menuGroups = useMemo(() => buildMegaMenu(), []);
  const [scrolled, setScrolled] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<CategoryId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoActive, setLogoActive] = useState(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<CategoryId | null>('passive');

  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > HEADER_SCROLL_THRESHOLD_PX);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveCategoryId(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openCategory = (id: CategoryId) => {
    clearCloseTimer();
    setActiveCategoryId(id);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveCategoryId(null);
    }, MENU_CLOSE_DELAY_MS);
  };

  const handleSelectComponent = (id: ComponentId) => {
    clearCloseTimer();
    setActiveCategoryId(null);
    setMobileOpen(false);
    selectComponent(id);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const activeGroup = useMemo(
    () => menuGroups.find((g) => g.id === activeCategoryId) ?? null,
    [menuGroups, activeCategoryId]
  );

  const isSolid =
    scrolled || activeCategoryId !== null || mobileOpen || view === 'component' || view === 'about';

  return (
    <>
      <header
        ref={headerRef}
        onMouseLeave={scheduleClose}
        className={`fixed top-0 left-0 right-0 z-50 h-[72px] transition-colors duration-300 ${
          isSolid
            ? 'bg-[#F5F5F3]/95 dark:bg-[#18181B]/95 border-b border-black/10 dark:border-white/10'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="h-full max-w-[1600px] mx-auto px-6 md:px-10 flex items-center justify-between gap-4">
          {/* Left: Uploaded Poke Around Logo linking to Home ("/") */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setActiveCategoryId(null);
              setMobileOpen(false);
              goHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label={`${SITE.name} home`}
            aria-current={view === 'home' ? 'page' : undefined}
            onMouseEnter={() => setLogoActive(true)}
            onMouseLeave={() => setLogoActive(false)}
            onFocus={() => setLogoActive(true)}
            onBlur={() => setLogoActive(false)}
            className="inline-flex items-center whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-4"
          >
            <PokeAroundLogo size="md" active={logoActive} />
          </a>

          {/* Center: Single-row category triggers (desktop) */}
          <nav
            aria-label="Component categories"
            className="hidden lg:flex items-center gap-6 xl:gap-8"
          >
            {menuGroups.map((group) => {
              const isOpen = activeCategoryId === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onMouseEnter={() => openCategory(group.id)}
                  onFocus={() => openCategory(group.id)}
                  onClick={() => setActiveCategoryId(isOpen ? null : group.id)}
                  aria-expanded={isOpen}
                  className={`btn-press font-nav flex items-center gap-1 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2 ${
                    isOpen
                      ? 'text-[#111111] dark:text-[#F5F5F3]'
                      : 'text-[#111111]/72 dark:text-[#F5F5F3]/72 hover:text-[#111111] dark:hover:text-[#F5F5F3]'
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    size={13}
                    strokeWidth={1.8}
                    className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: Search & Theme toggle + Mobile Hamburger */}
          <div className="flex items-center gap-1 md:gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveCategoryId(null);
                setSearchOpen(true);
              }}
              aria-label="Search components"
              data-testid="search-button"
              className="btn-press w-10 h-10 flex items-center justify-center rounded-full text-[#111111] dark:text-[#F5F5F3] hover:bg-black/6 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              <Search size={18} strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              data-testid="theme-toggle"
              className="btn-press w-10 h-10 flex items-center justify-center rounded-full text-[#111111] dark:text-[#F5F5F3] hover:bg-black/6 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              {theme === 'light' ? (
                <Moon size={18} strokeWidth={1.75} />
              ) : (
                <Sun size={18} strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              data-testid="mobile-menu-button"
              className="btn-press lg:hidden w-10 h-10 flex items-center justify-center rounded-full text-[#111111] dark:text-[#F5F5F3] hover:bg-black/6 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              {mobileOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        {/* Full-width Desktop Mega Menu (clip-reveal 400ms) */}
        <AnimatePresence>
          {activeGroup && activeGroup.subcategories.length > 0 && (
            <motion.div
              key="mega-menu-shell"
              initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.96 }}
              animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
              exit={{ clipPath: 'inset(0 0 100% 0)', opacity: 0.96 }}
              transition={{ duration: DURATION.menu, ease: EASE_STATE }}
              onMouseEnter={clearCloseTimer}
              onMouseLeave={scheduleClose}
              className="hidden lg:block absolute top-[72px] left-0 right-0 bg-[#F5F5F3] dark:bg-[#18181B] border-b border-black/10 dark:border-white/10"
              data-testid="mega-menu"
            >
              <div className="max-w-[1600px] mx-auto px-10 py-12">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeGroup.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: EASE_ENTRANCE }}
                    className="grid grid-cols-3 xl:grid-cols-4 gap-12"
                  >
                    {activeGroup.subcategories.map((sub, subIdx) => (
                      <div key={sub.name} className="space-y-4">
                        <h3 className="font-display text-[20px] font-semibold leading-tight text-[#111111] dark:text-[#F5F5F3]">
                          {sub.name}
                        </h3>
                        <ul className="space-y-2.5">
                          {sub.items.map((item, itemIdx) => (
                            <motion.li
                              key={item.label}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.3,
                                delay: Math.min(0.28, (subIdx * 2 + itemIdx) * 0.045),
                                ease: EASE_ENTRANCE,
                              }}
                            >
                              {item.available && item.componentId ? (
                                <button
                                  type="button"
                                  onClick={() => handleSelectComponent(item.componentId!)}
                                  className="nav-underline text-[15px] font-normal text-[#111111] dark:text-[#F5F5F3] hover:text-[#111111] dark:hover:text-[#F5F5F3] cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
                                >
                                  {item.label}
                                </button>
                              ) : (
                                <span className="text-[15px] text-[#5A5A55]/65 dark:text-[#9A9AA2]/55 inline-flex items-baseline gap-2">
                                  <span>{item.label}</span>
                                  <span className="text-[11px] tracking-[0.02em]">{SITE.copy.comingSoon}</span>
                                </span>
                              )}
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Soft 35% black backdrop dim while mega menu is open */}
      <AnimatePresence>
        {activeGroup && activeGroup.subcategories.length > 0 && (
          <motion.div
            key="mega-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={() => setActiveCategoryId(null)}
            className="hidden lg:block fixed inset-0 top-[72px] z-40 bg-black/35"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Mobile full-screen accordion navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: EASE_STATE }}
            className="lg:hidden fixed inset-0 top-[72px] z-40 bg-[#F5F5F3] dark:bg-[#18181B] overflow-y-auto px-6 py-8"
            data-testid="mobile-drawer"
          >
            <div className="divide-y divide-black/10 dark:divide-white/10">
              {menuGroups.map((group) => {
                const expanded = mobileExpandedId === group.id;
                return (
                  <div key={group.id} className="py-4">
                    <button
                      type="button"
                      onClick={() => setMobileExpandedId(expanded ? null : group.id)}
                      aria-expanded={expanded}
                      className="w-full flex items-center justify-between py-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
                    >
                      <span className="font-display text-[24px] font-semibold leading-tight text-[#111111] dark:text-[#F5F5F3]">
                        {group.label}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-[#111111]/70 dark:text-[#F5F5F3]/70 transition-transform duration-300 ${
                          expanded ? 'rotate-180' : 'rotate-0'
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE_STATE }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 pb-2 space-y-5 pl-1">
                            {group.subcategories.map((sub) => (
                              <div key={sub.name} className="space-y-2">
                                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#5A5A55] dark:text-[#9A9AA2]">
                                  {sub.name}
                                </p>
                                <ul className="space-y-2">
                                  {sub.items.map((item) => (
                                    <li key={item.label}>
                                      {item.available && item.componentId ? (
                                        <button
                                          type="button"
                                          onClick={() => handleSelectComponent(item.componentId!)}
                                          className="text-[16px] text-[#111111] dark:text-[#F5F5F3] hover:text-[#22D3EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
                                        >
                                          {item.label}
                                        </button>
                                      ) : (
                                        <span className="text-[16px] text-[#5A5A55]/60 dark:text-[#9A9AA2]/50">
                                          {item.label}{' '}
                                          <span className="text-[11px] tracking-[0.02em]">
                                            — {SITE.copy.comingSoon}
                                          </span>
                                        </span>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

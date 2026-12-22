import { useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { DURATION, EASE_ENTRANCE } from './config/constants';
import { parseRouteLocation, readHistoryDepth } from './config/navigation';
import { SITE } from './config/site';
import { COMPONENTS } from './data/components';
import { useLabStore } from './store/useLabStore';
import { usePrefersReducedMotion } from './three/hooks/isSoftwareGl';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { ComponentPage } from './components/ComponentPage';
import { AboutPage } from './components/AboutPage';
import { NotFoundPage } from './components/NotFoundPage';
import { SearchOverlay } from './components/SearchOverlay';
import { PartTooltip } from './components/PartTooltip';

export default function App() {
  const theme = useLabStore((s) => s.theme);
  const view = useLabStore((s) => s.view);
  const setTheme = useLabStore((s) => s.setTheme);
  const goHome = useLabStore((s) => s.goHome);
  const goAbout = useLabStore((s) => s.goAbout);
  const goNotFound = useLabStore((s) => s.goNotFound);
  const selectComponent = useLabStore((s) => s.selectComponent);
  const setExplodeTarget = useLabStore((s) => s.setExplodeTarget);
  const setSearchOpen = useLabStore((s) => s.setSearchOpen);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    document.title = SITE.pageTitle;
  }, []);

  // Apply URL route on initial load and restore visited pages on browser Back/Forward
  useEffect(() => {
    const validIds = new Set<string>(COMPONENTS.map((c) => c.id));

    const applyLocation = (applyThemeParam: boolean) => {
      const route = parseRouteLocation(window.location.pathname, window.location.search, validIds);
      if (applyThemeParam && route.theme) {
        setTheme(route.theme);
      }

      if (route.view === 'about') {
        goAbout({ pushHistory: false });
      } else if (route.view === 'component' && route.componentId) {
        selectComponent(route.componentId, { pushHistory: false });
      } else if (route.view === 'not-found') {
        goNotFound();
      } else {
        goHome({ pushHistory: false });
      }

      if (route.explode !== undefined) {
        setExplodeTarget(route.explode);
      }
    };

    // Tag initial entry with depth 0 so in-app Back never leaves the site unexpectedly
    const currentDepth = readHistoryDepth(window.history.state);
    window.history.replaceState(
      { inApp: true, depth: currentDepth },
      '',
      `${window.location.pathname}${window.location.search}${window.location.hash}`
    );
    applyLocation(true);

    const onPopState = () => {
      applyLocation(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setTheme, goHome, goAbout, goNotFound, selectComponent, setExplodeTarget]);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Global Cmd/Ctrl + K shortcut to open component search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchOpen]);

  // Lenis smooth scrolling on the Home showcase only (so 3D OrbitControls wheel zoom stays crisp)
  useEffect(() => {
    if (view !== 'home' || reducedMotion) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [view, reducedMotion]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F5F5F3] dark:bg-[#18181B] text-[#111111] dark:text-[#F5F5F3] transition-colors duration-300">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:px-4 focus:py-2 focus:bg-[#111111] focus:text-[#F5F5F3] dark:focus:bg-[#F5F5F3] dark:focus:text-[#18181B] focus:text-[12px] focus:font-semibold focus:uppercase focus:tracking-[0.1em] focus:outline-2 focus:outline-[#22D3EE]"
        >
          Skip to content
        </a>

        <Navbar />

        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          <AnimatePresence mode="wait">
            {view === 'home' ? (
              <motion.div
                key="home-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: DURATION.page, ease: EASE_ENTRANCE }}
              >
                <HomePage />
              </motion.div>
            ) : view === 'component' ? (
              <motion.div
                key="component-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: DURATION.page, ease: EASE_ENTRANCE }}
              >
                <ComponentPage />
              </motion.div>
            ) : view === 'about' ? (
              <motion.div
                key="about-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: DURATION.page, ease: EASE_ENTRANCE }}
              >
                <AboutPage />
              </motion.div>
            ) : (
              <motion.div
                key="not-found-view"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: DURATION.page, ease: EASE_ENTRANCE }}
              >
                <NotFoundPage />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <SearchOverlay />
        <PartTooltip />
      </div>
    </MotionConfig>
  );
}

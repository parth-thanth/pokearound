import { useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { DURATION, EASE_STATE } from './config/constants';
import { SITE } from './config/site';
import { COMPONENTS } from './data/components';
import { ComponentId } from './data/types';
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
  const goAbout = useLabStore((s) => s.goAbout);
  const goNotFound = useLabStore((s) => s.goNotFound);
  const selectComponent = useLabStore((s) => s.selectComponent);
  const setExplodeTarget = useLabStore((s) => s.setExplodeTarget);
  const setSearchOpen = useLabStore((s) => s.setSearchOpen);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    document.title = SITE.pageTitle;
  }, []);

  // Apply URL query parameters on initial load for deep linking (?component=&theme=&explode=)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get('theme');
    if (themeParam === 'dark' || themeParam === 'light') {
      setTheme(themeParam);
    }

    const pathname = window.location.pathname;
    if (pathname === '/about') {
      goAbout();
      return;
    }

    const isKnownRoot = pathname === '/' || pathname === '/index.html';
    const compParam = params.get('component');

    if (!isKnownRoot) {
      goNotFound();
      return;
    }

    if (compParam !== null) {
      if (COMPONENTS.some((c) => c.id === compParam)) {
        selectComponent(compParam as ComponentId);
      } else {
        goNotFound();
        return;
      }
    }

    const explodeParam = params.get('explode');
    if (explodeParam !== null) {
      const parsed = Number.parseFloat(explodeParam);
      if (Number.isFinite(parsed)) {
        setExplodeTarget(Math.max(0, Math.min(1, parsed)));
      }
    }
  }, [setTheme, goAbout, goNotFound, selectComponent, setExplodeTarget]);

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
      <div className="min-h-screen bg-[#F5F5F3] dark:bg-[#0B0B0C] text-[#111111] dark:text-[#F5F5F3] transition-colors duration-300">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:px-4 focus:py-2 focus:bg-[#111111] focus:text-[#F5F5F3] dark:focus:bg-[#F5F5F3] dark:focus:text-[#0B0B0C] focus:text-[12px] focus:font-semibold focus:uppercase focus:tracking-[0.1em] focus:outline-2 focus:outline-[#22D3EE]"
        >
          Skip to content
        </a>

        <Navbar />

        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          <AnimatePresence mode="wait">
            {view === 'home' ? (
              <motion.div
                key="home-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.scene * 0.6, ease: EASE_STATE }}
              >
                <HomePage />
              </motion.div>
            ) : view === 'component' ? (
              <motion.div
                key="component-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.scene * 0.6, ease: EASE_STATE }}
              >
                <ComponentPage />
              </motion.div>
            ) : view === 'about' ? (
              <motion.div
                key="about-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.scene * 0.6, ease: EASE_STATE }}
              >
                <AboutPage />
              </motion.div>
            ) : (
              <motion.div
                key="not-found-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.scene * 0.6, ease: EASE_STATE }}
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

import { memo, useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { EASE_ENTRANCE } from '../config/constants';
import { SITE } from '../config/site';
import { COMPONENTS, getComponentById } from '../data/components';
import { ComponentDefinition, ComponentId } from '../data/types';
import { useLabStore } from '../store/useLabStore';
import { usePrefersReducedMotion } from '../three/hooks/isSoftwareGl';
import { CardPreview, PreviewHoverTarget, SharedCardPreviewHost } from '../three/scene/CardPreview';
import { StudioStage } from '../three/scene/StudioStage';
import { EmailIcon, InstagramIcon, LinkedInIcon, PokeAroundLogo } from './BrandAndIcons';
import { LineReveal, MagneticButton } from './MotionPrimitives';

const ComponentCard = memo(function ComponentCard({
  component,
  index,
  is3dReady,
  onHoverStart,
  onHoverEnd,
  onSelectComponent,
}: {
  component: ComponentDefinition;
  index: number;
  is3dReady: boolean;
  onHoverStart: (target: PreviewHoverTarget) => void;
  onHoverEnd: (id: ComponentId) => void;
  onSelectComponent: (id: ComponentId) => void;
}) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const tileRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const applyTileTilt = (nx: number, ny: number) => {
    const tile = tileRef.current;
    if (!tile) return;
    const tiltTarget = tile.querySelector<HTMLElement>('[data-preview-tilt="true"]');
    if (!tiltTarget) return;
    if (reducedMotion || (nx === 0 && ny === 0)) {
      tiltTarget.style.transform = '';
      return;
    }
    const rx = (-ny * 5.5).toFixed(2);
    const ry = (nx * 7.5).toFixed(2);
    tiltTarget.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handleEnter = () => {
    if (tileRef.current) {
      onHoverStart({ component, tileEl: tileRef.current, pointerRef });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const tile = tileRef.current;
    if (!tile) return;
    const rect = tile.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
    applyTileTilt(nx, ny);
  };

  const handlePointerLeave = () => {
    onHoverEnd(component.id);
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    applyTileTilt(0, 0);
  };

  return (
    <motion.button
      type="button"
      onClick={() => onSelectComponent(component.id)}
      onMouseEnter={handleEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onFocus={handleEnter}
      onBlur={handlePointerLeave}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.06, ease: EASE_ENTRANCE }}
      data-testid={`card-${component.id}`}
      className="btn-press group text-left flex flex-col border-t border-black/12 dark:border-white/12 pt-5 pb-8 cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-4"
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#5A5A55] dark:text-[#9A9AA2] mb-4">
        <span>{component.subcategory}</span>
        <span className="font-mono-tabular">
          {String(component.parts.length).padStart(2, '0')} parts
        </span>
      </div>

      {/* Minimal generous tile */}
      <div
        ref={tileRef}
        className="relative aspect-[4/3] w-full bg-[#ECECE8] dark:bg-[#222226] overflow-hidden mb-5"
      >
        <CardPreview component={component} is3dReady={is3dReady} />
        <div
          className={`absolute bottom-3 right-3 text-[#111111] dark:text-[#F5F5F3] transition-opacity duration-300 ${
            is3dReady ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <ArrowDownRight size={18} className="text-[#22D3EE]" />
        </div>
      </div>

      <div className="flex items-start justify-between gap-4 min-h-[64px]">
        <h3 className="font-display text-[21px] md:text-[23px] font-semibold leading-[1.15] text-[#111111] dark:text-[#F5F5F3] transition-colors">
          {component.name}
        </h3>
        <ArrowRight
          size={16}
          className="shrink-0 mt-1.5 text-[#5A5A55] dark:text-[#9A9AA2] group-hover:text-[#22D3EE] group-hover:translate-x-1 transition-all duration-300"
        />
      </div>

      <p className="mt-2.5 text-[14px] leading-[1.5] text-[#5A5A55] dark:text-[#9A9AA2] max-w-[38ch]">
        {component.tagline}
      </p>
    </motion.button>
  );
});

function CollectionSection({
  onSelectComponent,
}: {
  onSelectComponent: (id: ComponentId) => void;
}) {
  const [hoveredPreview, setHoveredPreview] = useState<PreviewHoverTarget | null>(null);
  const [readyPreviewId, setReadyPreviewId] = useState<ComponentId | null>(null);

  const handleHoverStart = useCallback((target: PreviewHoverTarget) => {
    setHoveredPreview(target);
    setReadyPreviewId((prev) => (prev === target.component.id ? prev : null));
  }, []);

  const handleHoverEnd = useCallback((id: ComponentId) => {
    setHoveredPreview((prev) => (prev?.component.id === id ? null : prev));
    setReadyPreviewId((prev) => (prev === id ? null : prev));
  }, []);

  const handlePreviewReady = useCallback((id: ComponentId) => {
    setReadyPreviewId(id);
  }, []);

  const handleCardSelect = useCallback(
    (id: ComponentId) => {
      setHoveredPreview(null);
      setReadyPreviewId(null);
      onSelectComponent(id);
    },
    [onSelectComponent]
  );

  return (
    <section
      id="collection"
      className="max-w-[1600px] mx-auto px-6 md:px-10 pt-20 md:pt-28 pb-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#5A5A55] dark:text-[#9A9AA2] mb-3">
            Library v1
          </p>
          <h2 className="font-display font-bold text-[clamp(2.2rem,3.6vw,3.25rem)] leading-[1.05] text-[#111111] dark:text-[#F5F5F3]">
            <LineReveal lines={['Pick a component']} />
          </h2>
        </div>
        <p className="text-[15px] leading-[1.55] text-[#5A5A55] dark:text-[#9A9AA2] max-w-[40ch]">
          Hover any tile for a live 3D preview. Select it to slide open every internal layer and read verified specifications.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-10">
        {COMPONENTS.map((comp, idx) => (
          <ComponentCard
            key={comp.id}
            component={comp}
            index={idx}
            is3dReady={
              hoveredPreview?.component.id === comp.id && readyPreviewId === comp.id
            }
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
            onSelectComponent={handleCardSelect}
          />
        ))}
      </div>

      <SharedCardPreviewHost
        target={hoveredPreview}
        ready={hoveredPreview !== null && readyPreviewId === hoveredPreview.component.id}
        onReady={handlePreviewReady}
      />
    </section>
  );
}

export function HomePage() {
  const selectComponent = useLabStore((s) => s.selectComponent);
  const goAbout = useLabStore((s) => s.goAbout);
  const goHome = useLabStore((s) => s.goHome);
  const heroComponent = getComponentById('half-size-breadboard');

  const handleSelectComponent = useCallback(
    (id: ComponentId) => {
      selectComponent(id);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [selectComponent]
  );

  const scrollToCollection = () => {
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full">
      {/* Full-bleed Hero Stage */}
      <section className="relative min-h-[100svh] pt-[72px] flex flex-col justify-between overflow-hidden">
        <div className="max-w-[1600px] w-full mx-auto px-6 md:px-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 py-8 md:py-12">
          {/* Left Typography */}
          <div className="lg:col-span-5 relative z-10 order-2 lg:order-1 pb-6 lg:pb-0">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_ENTRANCE }}
              className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#5A5A55] dark:text-[#9A9AA2] mb-5"
            >
              Interactive 3D Electronics Explorer
            </motion.p>

            <h1 className="font-display font-bold text-[clamp(2.05rem,4.1vw,3.9rem)] leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F3] max-w-[16ch]">
              <LineReveal
                lines={['Every gadget has a', 'secret. Go find it.']}
                initialDelay={0.05}
                lineDelay={0.09}
                immediate
              />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_ENTRANCE }}
              className="mt-5 font-tagline text-[24px] md:text-[27px] font-normal leading-[1.3] text-[#5A5A55] dark:text-[#A1A1AA] max-w-[38ch]"
            >
              {SITE.hero.subline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.28, ease: EASE_ENTRANCE }}
              className="mt-8 flex flex-col items-start gap-2.5"
            >
              <div className="flex flex-wrap items-center gap-6">
                <MagneticButton>
                  <button
                    type="button"
                    onClick={scrollToCollection}
                    data-testid="start-exploring-cta"
                    className="btn-press group inline-flex items-center gap-3 px-7 h-12 bg-[#111111] dark:bg-[#F5F5F3] text-[#F5F5F3] dark:text-[#18181B] text-[13px] font-semibold uppercase tracking-[0.1em] hover:bg-[#22D3EE] hover:text-[#18181B] dark:hover:bg-[#22D3EE] dark:hover:text-[#18181B] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
                  >
                    <span>{SITE.hero.ctaLabel}</span>
                    <ArrowRight
                      size={15}
                      className="group-hover:translate-x-1 transition-transform duration-200"
                    />
                  </button>
                </MagneticButton>

                <button
                  type="button"
                  onClick={() => {
                    selectComponent('half-size-breadboard');
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className="btn-press nav-underline text-[13px] font-medium uppercase tracking-[0.1em] text-[#111111] dark:text-[#F5F5F3] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
                >
                  Open Breadboard
                </button>
              </div>
              <p className="text-[12px] tracking-[0.04em] text-[#5A5A55] dark:text-[#9A9AA2]">
                {SITE.hero.ctaNote}
              </p>
            </motion.div>
          </div>

          {/* Right Live Rotating 3D Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.78, delay: 0.1, ease: EASE_ENTRANCE }}
            className="lg:col-span-7 order-1 lg:order-2 flex flex-col w-full relative"
          >
            <div className="h-[36vh] min-h-[280px] sm:h-[46vh] lg:h-[68vh] w-full">
              <StudioStage component={heroComponent} explode={0.34} heroMode />
            </div>
            <div className="mt-1 text-center lg:text-right text-[11px] font-mono-tabular uppercase tracking-[0.12em] text-[#5A5A55]/75 dark:text-[#9A9AA2]/70 pointer-events-none">
              Half-size Breadboard · 83.5 × 54.5 mm
            </div>
          </motion.div>
        </div>

        {/* Thin bottom divider anchoring hero */}
        <div className="max-w-[1600px] w-full mx-auto px-6 md:px-10">
          <div className="border-t border-black/10 dark:border-white/10 py-4 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#5A5A55] dark:text-[#9A9AA2]">
            <span>{COMPONENTS.length} interactive components</span>
            <span>Scroll to inspect</span>
          </div>
        </div>
      </section>

      {/* Component Collection Grid (isolated hover state for 60 fps) */}
      <CollectionSection onSelectComponent={handleSelectComponent} />

      {/* Minimal Footer */}
      <footer className="max-w-[1600px] mx-auto px-6 md:px-10 border-t border-black/10 dark:border-white/10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-[13px] text-[#5A5A55] dark:text-[#9A9AA2]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              goHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label={`${SITE.name} home`}
            className="inline-flex items-center hover:opacity-80 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
          >
            <PokeAroundLogo size="sm" />
          </a>
          <span>{SITE.copy.footerCredit}</span>
          <button
            type="button"
            onClick={() => {
              goAbout();
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            data-testid="footer-about-link"
            className="nav-underline text-[12px] uppercase tracking-[0.1em] text-[#111111] dark:text-[#F5F5F3] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
          >
            About
          </button>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-4">
            <a
              href={SITE.creator.emailHref}
              aria-label={`Email ${SITE.creator.name}`}
              title={SITE.creator.email}
              className="text-[#5A5A55] dark:text-[#9A9AA2] hover:text-[#22D3EE] hover:-translate-y-[2px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              <EmailIcon size={17} />
            </a>
            <a
              href={SITE.creator.instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${SITE.creator.instagramHandle}`}
              title={SITE.creator.instagramHandle}
              className="text-[#5A5A55] dark:text-[#9A9AA2] hover:text-[#22D3EE] hover:-translate-y-[2px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              <InstagramIcon size={17} />
            </a>
            <a
              href={SITE.creator.linkedinHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`LinkedIn profile of ${SITE.creator.name}`}
              title={SITE.creator.linkedinLabel}
              className="text-[#5A5A55] dark:text-[#9A9AA2] hover:text-[#22D3EE] hover:-translate-y-[2px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              <LinkedInIcon size={17} />
            </a>
          </div>
          <span className="hidden sm:inline text-[12px] font-mono-tabular">
            1 unit = 1 mm · Procedural WebGL Geometry
          </span>
        </div>
      </footer>
    </div>
  );
}

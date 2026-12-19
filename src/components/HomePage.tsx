import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { EASE_ENTRANCE } from '../config/constants';
import { SITE } from '../config/site';
import { COMPONENTS, getComponentById } from '../data/components';
import { ComponentDefinition } from '../data/types';
import { useLabStore } from '../store/useLabStore';
import { CardPreview } from '../three/scene/CardPreview';
import { StudioStage } from '../three/scene/StudioStage';
import { EmailIcon, InstagramIcon, LinkedInIcon, PokeAroundLogo } from './BrandAndIcons';

function ComponentCard({
  component,
  index,
  onSelect,
}: {
  component: ComponentDefinition;
  index: number;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.52, delay: (index % 4) * 0.055, ease: EASE_ENTRANCE }}
      data-testid={`card-${component.id}`}
      className="group text-left flex flex-col border-t border-black/12 dark:border-white/12 pt-5 pb-8 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-4"
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#5A5A55] dark:text-[#9A9AA2] mb-4">
        <span>{component.subcategory}</span>
        <span className="font-mono-tabular">
          {String(component.parts.length).padStart(2, '0')} parts
        </span>
      </div>

      {/* Minimal generous tile */}
      <div className="relative aspect-[4/3] w-full bg-[#ECECE8] dark:bg-[#141416] overflow-hidden mb-5">
        <CardPreview component={component} active={hovered} />
        <div className="absolute bottom-3 right-3 text-[#111111] dark:text-[#F5F5F3] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <ArrowDownRight size={18} className="text-[#22D3EE]" />
        </div>
      </div>

      <div className="flex items-start justify-between gap-4 min-h-[64px]">
        <h3 className="font-display text-[30px] md:text-[34px] font-bold leading-[0.96] text-[#111111] dark:text-[#F5F5F3] transition-colors">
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
}

export function HomePage() {
  const selectComponent = useLabStore((s) => s.selectComponent);
  const goAbout = useLabStore((s) => s.goAbout);
  const goHome = useLabStore((s) => s.goHome);
  const heroComponent = getComponentById('half-size-breadboard');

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

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: EASE_ENTRANCE }}
              className="font-display font-bold text-[clamp(4.2rem,9.2vw,8.6rem)] leading-[0.86] text-[#111111] dark:text-[#F5F5F3]"
            >
              {SITE.hero.headline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_ENTRANCE }}
              style={{ fontFamily: SITE.taglineFont.css }}
              className="mt-6 italic text-[22px] md:text-[25px] leading-[1.35] tracking-normal text-[#5A5A55] dark:text-[#9A9AA2] max-w-[38ch]"
            >
              {SITE.tagline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_ENTRANCE }}
              className="mt-8 flex flex-col items-start gap-2.5"
            >
              <div className="flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={scrollToCollection}
                  data-testid="start-exploring-cta"
                  className="group inline-flex items-center gap-3 px-7 h-12 bg-[#111111] dark:bg-[#F5F5F3] text-[#F5F5F3] dark:text-[#0B0B0C] text-[13px] font-semibold uppercase tracking-[0.1em] hover:bg-[#22D3EE] hover:text-[#0B0B0C] dark:hover:bg-[#22D3EE] dark:hover:text-[#0B0B0C] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
                >
                  <span>{SITE.hero.ctaLabel}</span>
                  <ArrowRight
                    size={15}
                    className="group-hover:translate-x-1 transition-transform duration-200"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    selectComponent('half-size-breadboard');
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className="nav-underline text-[13px] font-medium uppercase tracking-[0.1em] text-[#111111] dark:text-[#F5F5F3] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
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

      {/* Component Collection Grid */}
      <section
        id="collection"
        className="max-w-[1600px] mx-auto px-6 md:px-10 pt-20 md:pt-28 pb-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#5A5A55] dark:text-[#9A9AA2] mb-3">
              Library v1
            </p>
            <h2 className="font-display font-bold text-[clamp(3rem,5.5vw,5rem)] leading-[0.9] text-[#111111] dark:text-[#F5F5F3]">
              Pick a component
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
              onSelect={() => {
                selectComponent(comp.id);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
            />
          ))}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="max-w-[1600px] mx-auto px-6 md:px-10 border-t border-black/10 dark:border-white/10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-[13px] text-[#5A5A55] dark:text-[#9A9AA2]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              if (window.location.pathname !== '/' || window.location.search.includes('component=')) {
                window.history.replaceState(null, '', '/');
              }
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
              window.history.replaceState(null, '', '/about');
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

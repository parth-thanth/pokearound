import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EASE_ENTRANCE } from '../config/constants';
import { getComponentById } from '../data/components';
import { getAdjacentComponents } from '../data/menu';
import { useLabStore } from '../store/useLabStore';
import { useExplode, useExplodeKeyboard } from '../three/hooks/useExplode';
import { StudioStage } from '../three/scene/StudioStage';
import { LineReveal } from './MotionPrimitives';
import { OpenSlider } from './OpenSlider';

export function ComponentPage() {
  const activeComponentId = useLabStore((s) => s.activeComponentId);
  const selectComponent = useLabStore((s) => s.selectComponent);
  const goHome = useLabStore((s) => s.goHome);
  const goBack = useLabStore((s) => s.goBack);
  const hoveredPartId = useLabStore((s) => s.hoveredPartId);
  const selectedPartId = useLabStore((s) => s.selectedPartId);
  const hasClickedPart = useLabStore((s) => s.hasClickedPart);
  const setHoveredPartId = useLabStore((s) => s.setHoveredPartId);
  const setHoverChip = useLabStore((s) => s.setHoverChip);
  const openDetailCard = useLabStore((s) => s.openDetailCard);
  const closeDetailCard = useLabStore((s) => s.closeDetailCard);
  const searchOpen = useLabStore((s) => s.searchOpen);

  const component = getComponentById(activeComponentId);
  const { prev, next } = getAdjacentComponents(component.id);

  const { target, setTarget, toggle, resetToClosed, displayValue } = useExplode();
  useExplodeKeyboard(!searchOpen, toggle, target, setTarget);

  const activePartId = selectedPartId ?? hoveredPartId;

  const handlePartSelect = (partId: string, el: HTMLButtonElement) => {
    const part = component.parts.find((p) => p.id === partId);
    if (!part) return;
    if (selectedPartId === partId) {
      closeDetailCard();
      return;
    }
    const rect = el.getBoundingClientRect();
    openDetailCard({
      partId: part.id,
      name: part.name,
      description: part.description,
      source: 'keyboard',
      x: Math.max(24, rect.left - 300),
      y: rect.top,
    });
  };

  return (
    <div className="pt-[72px] min-h-[100svh] flex flex-col lg:flex-row">
      {/* Left ~70%: Interactive 3D Stage + Floating Glass Pill Slider */}
      <div className="w-full lg:w-[68%] xl:w-[70%] flex flex-col justify-between min-h-[54vh] lg:min-h-[calc(100svh-72px)] relative">
        <div className="relative flex-1 min-h-[420px] lg:min-h-0">
          <StudioStage component={component} explode={displayValue} />
        </div>

        {/* One-time subtle hint / "Fully poked." message + floating pill OpenSlider */}
        <div className="pb-5 pt-2 flex flex-col items-center gap-4">
          <div className="relative h-5 w-full flex items-center justify-center pointer-events-none select-none">
            <p
              aria-hidden={hasClickedPart || target >= 0.995}
              className={`absolute text-[11.5px] tracking-[0.04em] text-[#5A5A55] dark:text-[#9A9AA2] transition-opacity duration-300 ease-out ${
                hasClickedPart || target >= 0.995 ? 'opacity-0' : 'opacity-100'
              }`}
              data-testid="stage-click-hint"
            >
              Click any part to learn what it does
            </p>
            <p
              role="status"
              aria-live="polite"
              aria-hidden={target < 0.995}
              data-testid="fully-poked-label"
              className={`absolute text-[11.5px] font-medium tracking-[0.06em] text-[#22D3EE] transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity ${
                target >= 0.995 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
              }`}
            >
              Fully poked.
            </p>
          </div>
          <OpenSlider value={target} onChange={setTarget} onReset={resetToClosed} />
        </div>
      </div>

      {/* Right ~30%: Minimal Specification & Parts Inspector Panel */}
      <aside className="w-full lg:w-[32%] xl:w-[30%] lg:max-h-[calc(100svh-72px)] lg:overflow-y-auto border-t lg:border-t-0 lg:border-l border-black/10 dark:border-white/10 px-6 md:px-8 py-8 flex flex-col justify-between gap-10">
        <motion.div
          key={component.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_ENTRANCE }}
          className="space-y-9"
        >
          {/* Back button & Breadcrumb */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={goBack}
              data-testid="back-button"
              className="btn-press group inline-flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#5A5A55] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-[#F5F5F3] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
            >
              <ArrowLeft
                size={13}
                className="group-hover:-translate-x-0.5 transition-transform duration-150"
              />
              <span>Back</span>
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#5A5A55] dark:text-[#9A9AA2]"
            >
              <button
                type="button"
                onClick={() => goHome()}
                className="uppercase hover:text-[#111111] dark:hover:text-[#F5F5F3] transition-colors cursor-pointer"
              >
                {component.category}
              </button>
              <span>/</span>
              <span>{component.subcategory}</span>
              <span>/</span>
              <span className="text-[#111111] dark:text-[#F5F5F3]">{component.shortName}</span>
            </nav>
          </div>

          {/* Headline & tagline */}
          <div>
            <h1 className="font-display font-bold text-[clamp(1.95rem,2.7vw,2.65rem)] leading-[1.08] text-[#111111] dark:text-[#F5F5F3]">
              <LineReveal key={component.id} lines={[component.name]} initialDelay={0.04} immediate />
            </h1>
            <p className="mt-4 text-[15px] leading-[1.55] text-[#5A5A55] dark:text-[#9A9AA2]">
              {component.tagline}
            </p>
          </div>

          {/* Key Specs Table */}
          <section aria-labelledby="specs-heading">
            <h2
              id="specs-heading"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A55] dark:text-[#9A9AA2] pb-3 border-b border-black/12 dark:border-white/12"
            >
              Key specs
            </h2>
            <dl className="divide-y divide-black/8 dark:divide-white/8">
              {component.specs.map((row) => (
                <div key={row.label} className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-[12.5px] text-[#5A5A55] dark:text-[#9A9AA2] shrink-0">
                    {row.label}
                  </dt>
                  <dd className="text-[12.5px] font-mono-tabular text-right text-[#111111] dark:text-[#F5F5F3]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Optional factual note or safety warning */}
          {(component.warning || component.note) && (
            <div
              role={component.warning ? 'alert' : 'note'}
              data-testid={component.warning ? 'component-warning' : 'component-note'}
              className="py-3.5 border-y border-black/12 dark:border-white/12 space-y-1"
            >
              <span
                className={`block text-[10.5px] font-semibold uppercase tracking-[0.14em] ${
                  component.warning
                    ? 'text-[#B45309] dark:text-[#F59E0B]'
                    : 'text-[#0891B2] dark:text-[#22D3EE]'
                }`}
              >
                {component.warning ? 'Warning' : 'Note'}
              </span>
              <p className="text-[13px] leading-[1.5] text-[#111111] dark:text-[#F5F5F3]">
                {component.warning ?? component.note}
              </p>
            </div>
          )}

          {/* Interactive Parts List (synced bidirectionally with 3D stage) */}
          <section aria-labelledby="parts-heading">
            <div className="flex items-baseline justify-between pb-3 border-b border-black/12 dark:border-white/12">
              <h2
                id="parts-heading"
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A55] dark:text-[#9A9AA2]"
              >
                Parts inside
              </h2>
              <span className="text-[11px] font-mono-tabular text-[#5A5A55] dark:text-[#9A9AA2]">
                {component.parts.length}
              </span>
            </div>

            <ul className="divide-y divide-black/8 dark:divide-white/8">
              {component.parts.map((part, idx) => {
                const isActive = activePartId === part.id;
                const isSelected = selectedPartId === part.id;
                return (
                  <li key={part.id}>
                    <button
                      type="button"
                      onMouseEnter={() => {
                        setHoveredPartId(part.id);
                      }}
                      onMouseLeave={() => {
                        const state = useLabStore.getState();
                        if (state.hoveredPartId === part.id) {
                          setHoveredPartId(null);
                        }
                        if (state.hoverChip?.partId === part.id) {
                          setHoverChip(null);
                        }
                      }}
                      onFocus={() => setHoveredPartId(part.id)}
                      onBlur={() => {
                        if (useLabStore.getState().hoveredPartId === part.id) {
                          setHoveredPartId(null);
                        }
                      }}
                      onClick={(e) => handlePartSelect(part.id, e.currentTarget)}
                      aria-expanded={isSelected}
                      className={`w-full py-3 flex items-baseline gap-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-[-2px] ${
                        isActive
                          ? 'text-[#111111] dark:text-[#F5F5F3]'
                          : 'text-[#111111]/80 dark:text-[#F5F5F3]/80 hover:text-[#111111] dark:hover:text-[#F5F5F3]'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-mono-tabular transition-colors ${
                          isActive ? 'text-[#22D3EE]' : 'text-[#5A5A55] dark:text-[#9A9AA2]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[14px] font-medium block flex-1">{part.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Sources */}
          <section aria-labelledby="sources-heading" className="pt-1">
            <h2
              id="sources-heading"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A5A55] dark:text-[#9A9AA2] pb-2.5 border-b border-black/12 dark:border-white/12"
            >
              Sources
            </h2>
            <ul className="mt-3 space-y-2.5">
              {component.sources.map((src) => (
                <li key={src.title} className="text-[12px] leading-[1.45]">
                  <span className="font-medium text-[#111111] dark:text-[#F5F5F3] block">
                    {src.title}
                  </span>
                  <span className="text-[#5A5A55] dark:text-[#9A9AA2]">{src.note}</span>
                </li>
              ))}
            </ul>
          </section>
        </motion.div>

        {/* Prev / Next Component Navigation */}
        <div className="pt-6 border-t border-black/12 dark:border-white/12 grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              selectComponent(prev.id);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            data-testid="prev-component"
            className="btn-press group text-left space-y-1 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#5A5A55] dark:text-[#9A9AA2] group-hover:text-[#22D3EE] transition-colors">
              <ArrowLeft size={12} />
              Previous
            </span>
            <span className="block font-display text-[16px] font-semibold leading-tight text-[#111111] dark:text-[#F5F5F3]">
              {prev.shortName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              selectComponent(next.id);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            data-testid="next-component"
            className="btn-press group text-right space-y-1 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#5A5A55] dark:text-[#9A9AA2] group-hover:text-[#22D3EE] transition-colors justify-end">
              Next
              <ArrowRight size={12} />
            </span>
            <span className="block font-display text-[16px] font-semibold leading-tight text-[#111111] dark:text-[#F5F5F3]">
              {next.shortName}
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}

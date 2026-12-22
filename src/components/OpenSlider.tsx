import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SITE } from '../config/site';
import { usePrefersReducedMotion } from '../three/hooks/isSoftwareGl';

interface OpenSliderProps {
  /** Authoritative slider value (0..1) used for thumb/fill/ARIA. */
  value: number;
  onChange: (value: number) => void;
  onReset: () => void;
}

const TICKS = [0.25, 0.5, 0.75] as const;

export function OpenSlider({ value, onChange, onReset }: OpenSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const clamped = Math.max(0, Math.min(1, value));
  const pct = Math.round(clamped * 100);
  const pctCss = `${(clamped * 100).toFixed(3)}%`;

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (clientX - rect.left) / rect.width;
    onChange(Math.max(0, Math.min(1, ratio)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    draggingRef.current = true;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const thumbScale = reducedMotion
    ? 1
    : isDragging
      ? 1.15
      : isHovered
        ? 1.08
        : 1;

  return (
    <div className="w-[calc(100%-32px)] max-w-[460px] h-[56px] mx-auto px-4 sm:px-5 rounded-full backdrop-blur-md bg-white/75 dark:bg-[#222226]/80 border border-black/10 dark:border-white/12 shadow-[0_10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.38)] flex items-center gap-3.5">
      {/* Left label: Closed */}
      <button
        type="button"
        onClick={() => onChange(0)}
        aria-label="Set component closed"
        className={`shrink-0 text-[10.5px] font-semibold uppercase tracking-[0.06em] transition-opacity duration-150 cursor-pointer text-[#111111] dark:text-[#F5F5F3] focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2 rounded ${
          clamped <= 0.5 ? 'opacity-100' : 'opacity-50 hover:opacity-80'
        }`}
      >
        {SITE.copy.sliderClosed}
      </button>

      {/* Outer pointer-capture hit area inset by half the thumb width (14 px) so the thumb never clips either label */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        className="relative flex-1 h-full px-[14px] flex items-center touch-none select-none cursor-pointer"
      >
        <div ref={trackRef} className="relative w-full h-[6px] flex items-center">
          {/* 6 px rounded track */}
          <div className="relative w-full h-[6px] rounded-full bg-black/10 dark:bg-white/12">
            {/* Cyan active fill */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#22D3EE]"
              style={{ width: pctCss }}
            />

            {/* Three subtle tick marks at 25%, 50%, 75% */}
            {TICKS.map((tick) => (
              <span
                key={tick}
                aria-hidden="true"
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[1.5px] h-[10px] rounded-full bg-black/18 dark:bg-white/22 pointer-events-none"
                style={{ left: `${tick * 100}%` }}
              />
            ))}
          </div>

          {/* 28 px white thumb with 2 px cyan ring + drag percentage tooltip */}
          <div
            aria-hidden="true"
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{ left: pctCss }}
          >
            {/* Percentage tooltip shown above thumb while dragging */}
            <div
              className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-0.5 rounded-full bg-[#111111] dark:bg-[#F5F5F3] text-[#F5F5F3] dark:text-[#18181B] text-[11px] font-mono-tabular font-medium whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.18)] ${
                reducedMotion ? 'transition-opacity duration-100' : 'transition-all duration-150 ease-out'
              } ${
                isDragging
                  ? 'opacity-100 translate-y-0'
                  : reducedMotion
                    ? 'opacity-0'
                    : 'opacity-0 translate-y-1'
              }`}
            >
              {pct}%
            </div>

            <div
              className="w-[28px] h-[28px] rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.2)] ring-2 ring-[#22D3EE] will-change-transform"
              style={{
                transform: `scale(${thumbScale})`,
                transition: reducedMotion ? 'none' : 'transform 150ms ease',
              }}
            />
          </div>
        </div>

        {/* Real accessible range input underneath (kept out of flex flow) */}
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={clamped}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          aria-label="Open the component"
          aria-valuetext={`${pct} percent open`}
          data-testid="explode-slider"
          className="sr-only peer"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-0.5 top-1/2 -translate-y-1/2 h-[38px] rounded-full opacity-0 peer-focus-visible:opacity-100 ring-2 ring-[#22D3EE]"
        />
      </div>

      {/* Right label: Poke it open */}
      <button
        type="button"
        onClick={() => onChange(1)}
        aria-label="Set component fully open"
        data-testid="open-button"
        className={`shrink-0 text-[10.5px] font-semibold uppercase tracking-[0.06em] transition-opacity duration-150 cursor-pointer text-[#111111] dark:text-[#F5F5F3] focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2 rounded ${
          clamped > 0.5 ? 'opacity-100' : 'opacity-50 hover:opacity-80'
        }`}
      >
        {SITE.copy.sliderOpen}
      </button>

      {/* Circular reset button animating smoothly back to Closed */}
      <button
        type="button"
        onClick={onReset}
        disabled={clamped <= 0.001}
        aria-label="Reset component to closed"
        data-testid="reset-slider-button"
        className="shrink-0 w-[30px] h-[30px] rounded-full flex items-center justify-center border border-black/10 dark:border-white/12 text-[#111111] dark:text-[#F5F5F3] hover:text-[#22D3EE] hover:border-[#22D3EE] transition-colors duration-150 disabled:opacity-35 disabled:pointer-events-none cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] focus-visible:outline-offset-2"
      >
        <RotateCcw size={13} strokeWidth={2} />
      </button>
    </div>
  );
}

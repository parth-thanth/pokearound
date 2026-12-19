import { useCallback, useEffect, useRef, useState } from 'react';
import { DURATION } from '../../config/constants';
import { useLabStore } from '../../store/useLabStore';
import { easeState } from '../../data/menu';
import { usePrefersReducedMotion } from './isSoftwareGl';

/**
 * Provides smooth, overshoot-free exponential chasing toward the slider value (0..1).
 * Cancels any running programmatic toggle/reset animation immediately when the user drags.
 * Stops its requestAnimationFrame loop automatically once settled.
 */
export function useExplode(): {
  target: number;
  setTarget: (v: number) => void;
  toggle: () => void;
  resetToClosed: () => void;
  dampedValueRef: React.MutableRefObject<number>;
  displayValue: number;
} {
  const target = useLabStore((s) => s.explodeTarget);
  const setStoreTarget = useLabStore((s) => s.setExplodeTarget);
  const reducedMotion = usePrefersReducedMotion();

  const dampedValueRef = useRef<number>(target);
  const lastDisplayRef = useRef<number>(target);
  const [displayValue, setDisplayValue] = useState<number>(target);
  const tweenRef = useRef<{
    active: boolean;
    from: number;
    to: number;
    durationMs: number;
    startTime: number;
  } | null>(null);

  // Manual drag / slider / keyboard change cancels any running animation immediately
  const setTarget = useCallback(
    (value: number) => {
      const clamped = Math.max(0, Math.min(1, value));
      tweenRef.current = null;
      if (reducedMotion) {
        dampedValueRef.current = clamped;
        lastDisplayRef.current = clamped;
        setDisplayValue(clamped);
      }
      setStoreTarget(clamped);
    },
    [reducedMotion, setStoreTarget]
  );

  const runTween = useCallback(
    (to: number, durationMs: number) => {
      const clamped = Math.max(0, Math.min(1, to));
      if (reducedMotion) {
        tweenRef.current = null;
        dampedValueRef.current = clamped;
        lastDisplayRef.current = clamped;
        setDisplayValue(clamped);
        setStoreTarget(clamped);
        return;
      }
      tweenRef.current = {
        active: true,
        from: dampedValueRef.current,
        to: clamped,
        durationMs,
        startTime: performance.now(),
      };
      setStoreTarget(clamped);
    },
    [reducedMotion, setStoreTarget]
  );

  const toggle = useCallback(() => {
    const current = useLabStore.getState().explodeTarget;
    runTween(current > 0.5 ? 0 : 1, DURATION.spaceToggleMs);
  }, [runTween]);

  const resetToClosed = useCallback(() => {
    runTween(0, DURATION.resetMs);
  }, [runTween]);

  // Run RAF loop strictly while moving toward target or tweening; zero idle cost
  useEffect(() => {
    if (reducedMotion) {
      if (dampedValueRef.current !== target) {
        dampedValueRef.current = target;
        lastDisplayRef.current = target;
        setDisplayValue(target);
      }
      return;
    }

    const alreadySettled =
      !tweenRef.current?.active && Math.abs(target - dampedValueRef.current) < 0.0005;

    if (alreadySettled) {
      if (lastDisplayRef.current !== target) {
        lastDisplayRef.current = target;
        setDisplayValue(target);
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const tween = tweenRef.current;
      let settled = false;

      if (tween?.active) {
        const p = Math.min(1, (now - tween.startTime) / tween.durationMs);
        const eased = easeState(p);
        dampedValueRef.current = tween.from + (tween.to - tween.from) * eased;
        if (p >= 1) {
          tween.active = false;
          dampedValueRef.current = tween.to;
          settled = true;
        }
      } else {
        // Pure exponential smoothing: zero overshoot, zero bounce, settles in ~200 ms
        dampedValueRef.current +=
          (target - dampedValueRef.current) * (1 - Math.exp(-14 * dt));
        if (Math.abs(target - dampedValueRef.current) < 0.0005) {
          dampedValueRef.current = target;
          settled = true;
        }
      }

      if (settled || Math.abs(dampedValueRef.current - lastDisplayRef.current) > 0.001) {
        lastDisplayRef.current = dampedValueRef.current;
        setDisplayValue(dampedValueRef.current);
      }

      if (!settled) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, reducedMotion]);

  return { target, setTarget, toggle, resetToClosed, dampedValueRef, displayValue };
}

/**
 * Registers Spacebar to toggle Open/Closed (900 ms ease), Arrow keys (+/-0.02),
 * PageUp/PageDown (+/-0.1), and Home/End (0/1).
 */
export function useExplodeKeyboard(
  enabled: boolean,
  onToggle: () => void,
  currentTarget: number,
  onSetTarget: (v: number) => void
) {
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
        if (e.code === 'Space') {
          e.preventDefault();
          onToggle();
        }
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        onToggle();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        onSetTarget(Math.min(1, currentTarget + 0.02));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        onSetTarget(Math.max(0, currentTarget - 0.02));
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        onSetTarget(Math.min(1, currentTarget + 0.1));
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        onSetTarget(Math.max(0, currentTarget - 0.1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        onSetTarget(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        onSetTarget(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, onToggle, currentTarget, onSetTarget]);
}

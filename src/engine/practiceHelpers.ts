import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Expand a progression of full-bar (1) and half-bar (0.5) slots into a half-bar timeline.
 * Each entry is the slot index active during that half-bar unit.
 */
export function buildHalfBarTimeline(slots: { durationBars?: 1 | 0.5 }[]): number[] {
  if (slots.length === 0) return [0, 0];
  const timeline: number[] = [];
  for (let i = 0; i < slots.length; i++) {
    if (slots[i].durationBars === 0.5) {
      timeline.push(i);
    } else {
      timeline.push(i, i);
    }
  }
  return timeline;
}

/**
 * Compute swung duration for a binary subdivision step.
 * Even step (0, 2, 4...) gets `2 * base * swingRatio`; odd step gets `2 * base * (1 - swingRatio)`.
 * Total duration of every pair is strictly conserved (`2 * baseStepSec`).
 */
export function computeSwungStepDuration(
  stepIdx: number,
  baseStepSec: number,
  swingRatio: number,
  isCompound = false
): number {
  const clamped = Math.max(0.5, Math.min(0.67, swingRatio));
  if (isCompound || Math.abs(clamped - 0.5) < 0.001) {
    return baseStepSec;
  }
  return stepIdx % 2 === 0
    ? baseStepSec * 2 * clamped
    : baseStepSec * 2 * (1 - clamped);
}

/**
 * Tap Tempo hook: averages up to 5 recent tap intervals, resetting after 2.2s idle.
 */
export function useTapTempo(onBpmChange: (bpm: number) => void, minBpm = 45, maxBpm = 180) {
  const tapsRef = useRef<number[]>([]);
  const [pulse, setPulse] = useState(false);

  const tap = useCallback(() => {
    const now = performance.now();
    const prev = tapsRef.current;
    if (prev.length > 0 && now - prev[prev.length - 1] > 2200) {
      tapsRef.current = [now];
    } else {
      tapsRef.current = [...prev.slice(-4), now];
    }

    setPulse(true);
    window.setTimeout(() => setPulse(false), 140);

    const pts = tapsRef.current;
    if (pts.length >= 2) {
      let sum = 0;
      for (let i = 1; i < pts.length; i++) {
        sum += pts[i] - pts[i - 1];
      }
      const avgMs = sum / (pts.length - 1);
      if (avgMs > 120) {
        const nextBpm = Math.max(minBpm, Math.min(maxBpm, Math.round(60000 / avgMs)));
        onBpmChange(nextBpm);
      }
    }
  }, [onBpmChange, minBpm, maxBpm]);

  return { tap, pulse };
}

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

/**
 * Keep tablet/mobile/laptop screens awake while practice audio or timers are active.
 */
export function useWakeLock(active: boolean): boolean {
  const [locked, setLocked] = useState(false);
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };
    if (!nav.wakeLock) return;

    let cancelled = false;

    const acquire = async () => {
      if (!active || cancelled || document.visibilityState !== 'visible') return;
      try {
        const sentinel = await nav.wakeLock!.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        sentinelRef.current = sentinel;
        setLocked(true);
      } catch {
        setLocked(false);
      }
    };

    const release = async () => {
      const s = sentinelRef.current;
      sentinelRef.current = null;
      setLocked(false);
      if (s && !s.released) {
        try {
          await s.release();
        } catch {
          // Ignore release failures
        }
      }
    };

    if (active) {
      void acquire();
    } else {
      void release();
    }

    const onVisChange = () => {
      if (document.visibilityState === 'visible' && active) {
        void acquire();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisChange);
      void release();
    };
  }, [active]);

  return locked;
}

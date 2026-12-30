import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  SpiderDurationPresetId,
  SpiderFinger,
  SpiderPermutationId,
  SpiderScissorPairId,
  SpiderStageIdx,
} from '../types';
import {
  buildAllSpiderStages,
  formatSpiderTime,
  getDefaultPermutationForFinger,
  getDefaultScissorPairForFinger,
  getFirstEnabledSpiderStage,
  getSoloAnchors,
  getSpiderNoteInfo,
  isValidPermutationForFinger,
  SPIDER_DURATION_PRESET_ORDER,
  SPIDER_DURATION_PRESETS,
  SPIDER_FINGER_PALETTE,
  SPIDER_FINGER_PERMUTATIONS,
  SPIDER_FINGERS,
  SPIDER_FRET_POSITIONS,
  SPIDER_PERMUTATIONS,
  SPIDER_SCISSOR_PAIR_ORDER,
  SPIDER_SCISSOR_PAIRS,
  SPIDER_STRINGS,
  type SpiderStageSecsTuple,
  type SpiderStep,
} from '../data/spiderExercises';
import { audioEngine } from '../engine/audioEngine';
import { useI18n } from '../i18n/context';

interface SpiderTrainerProps {
  isDark: boolean;
  onPlaybackActivityChange?: (active: boolean, bpm: number) => void;
}

const STORAGE_KEY_SPIDER = 'guitar-studio:spider:v1';

// Studio-consistent SVG proportions matching DynamicFretboard (820x266) & RhythmLab (264px)
const SVG_W = 820;
const SVG_H = 268;
const SVG_LEFT = 54;
const FRET_WIDTH = 124; // 6 * 124 = 744 (54..798)
const BOARD_TOP = 16;
const BOARD_H = 192; // 16..208
const STRING_TOP_Y = 34;
const STRING_GAP_Y = 31.2; // 6 strings: 34 .. 190
const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15]);

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.1;

interface StoredSpiderPrefs {
  focusFinger: SpiderFinger;
  scissorPairId: SpiderScissorPairId;
  permutationId: SpiderPermutationId;
  baseFret: number;
  bpm: number;
  guitarSound: boolean;
  clickSound: boolean;
  autoChain: boolean;
  showPickHint: boolean;
  durationPreset: SpiderDurationPresetId;
  customStageSecs: SpiderStageSecsTuple;
}

const DEFAULT_SPIDER_PREFS: StoredSpiderPrefs = {
  focusFinger: 4,
  scissorPairId: '3-4',
  permutationId: '4321',
  baseFret: 5,
  bpm: 60,
  guitarSound: true,
  clickSound: true,
  autoChain: true,
  showPickHint: true,
  durationPreset: '3m',
  customStageSecs: [60, 60, 60],
};

function loadSpiderPrefs(): StoredSpiderPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SPIDER);
    if (!raw) return DEFAULT_SPIDER_PREFS;
    const p = JSON.parse(raw) as Partial<StoredSpiderPrefs>;

    const focusFinger: SpiderFinger =
      p.focusFinger === 1 || p.focusFinger === 2 || p.focusFinger === 3 || p.focusFinger === 4
        ? p.focusFinger
        : 4;

    const scissorPairId: SpiderScissorPairId =
      p.scissorPairId === '1-2' || p.scissorPairId === '2-3' || p.scissorPairId === '3-4'
        ? p.scissorPairId
        : getDefaultScissorPairForFinger(focusFinger);

    const permutationId: SpiderPermutationId = isValidPermutationForFinger(
      focusFinger,
      p.permutationId
    )
      ? p.permutationId
      : getDefaultPermutationForFinger(focusFinger);

    const baseFret =
      typeof p.baseFret === 'number' &&
      (SPIDER_FRET_POSITIONS as readonly number[]).includes(p.baseFret)
        ? p.baseFret
        : 5;

    const bpm =
      typeof p.bpm === 'number' && Number.isFinite(p.bpm)
        ? Math.max(40, Math.min(130, Math.round(p.bpm)))
        : 60;

    const durationPreset: SpiderDurationPresetId =
      p.durationPreset === '1.5m' ||
      p.durationPreset === '3m' ||
      p.durationPreset === '5m' ||
      p.durationPreset === '6m' ||
      p.durationPreset === 'custom'
        ? p.durationPreset
        : '3m';

    let customStageSecs: SpiderStageSecsTuple = [60, 60, 60];
    if (Array.isArray(p.customStageSecs) && p.customStageSecs.length === 3) {
      const cleaned = p.customStageSecs.map((v) =>
        Math.max(0, Math.min(600, Math.round((Number(v) || 0) / 15) * 15))
      ) as SpiderStageSecsTuple;
      if (cleaned[0] + cleaned[1] + cleaned[2] >= 15) {
        customStageSecs = cleaned;
      }
    }

    return {
      focusFinger,
      scissorPairId,
      permutationId,
      baseFret,
      bpm,
      guitarSound: typeof p.guitarSound === 'boolean' ? p.guitarSound : true,
      clickSound: typeof p.clickSound === 'boolean' ? p.clickSound : true,
      autoChain: typeof p.autoChain === 'boolean' ? p.autoChain : true,
      showPickHint: typeof p.showPickHint === 'boolean' ? p.showPickHint : true,
      durationPreset,
      customStageSecs,
    };
  } catch {
    return DEFAULT_SPIDER_PREFS;
  }
}

function saveSpiderPrefs(prefs: StoredSpiderPrefs): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_SPIDER, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

function getStringY(strNum: number): number {
  return STRING_TOP_Y + (strNum - 1) * STRING_GAP_Y;
}

export function SpiderTrainer({ isDark, onPlaybackActivityChange }: SpiderTrainerProps) {
  const { t } = useI18n();
  const initialPrefs = useMemo(() => loadSpiderPrefs(), []);

  // Core configuration states
  const [focusFinger, setFocusFinger] = useState<SpiderFinger>(initialPrefs.focusFinger);
  const [scissorPairId, setScissorPairId] = useState<SpiderScissorPairId>(initialPrefs.scissorPairId);
  const [permutationId, setPermutationId] = useState<SpiderPermutationId>(initialPrefs.permutationId);
  const [baseFret, setBaseFret] = useState<number>(initialPrefs.baseFret);
  const [bpm, setBpm] = useState<number>(initialPrefs.bpm);
  const [guitarSound, setGuitarSound] = useState<boolean>(initialPrefs.guitarSound);
  const [clickSound, setClickSound] = useState<boolean>(initialPrefs.clickSound);
  const [autoChain, setAutoChain] = useState<boolean>(initialPrefs.autoChain);
  const [showPickHint, setShowPickHint] = useState<boolean>(initialPrefs.showPickHint);

  // Duration customization states
  const [durationPreset, setDurationPreset] = useState<SpiderDurationPresetId>(
    initialPrefs.durationPreset
  );
  const [customStageSecs, setCustomStageSecs] = useState<SpiderStageSecsTuple>(
    initialPrefs.customStageSecs
  );
  const [customEditorOpen, setCustomEditorOpen] = useState<boolean>(false);
  const [bonusSecs, setBonusSecs] = useState<SpiderStageSecsTuple>([0, 0, 0]);

  const baseStageSecs: SpiderStageSecsTuple = useMemo(
    () =>
      durationPreset === 'custom'
        ? customStageSecs
        : SPIDER_DURATION_PRESETS[durationPreset].secs,
    [durationPreset, customStageSecs]
  );

  const stageDurationsSec: SpiderStageSecsTuple = useMemo(
    () => [
      baseStageSecs[0] + bonusSecs[0],
      baseStageSecs[1] + bonusSecs[1],
      baseStageSecs[2] + bonusSecs[2],
    ],
    [baseStageSecs, bonusSecs]
  );

  // Active stage, step & countdown states
  const [stageIdx, setStageIdx] = useState<SpiderStageIdx>(() =>
    getFirstEnabledSpiderStage(
      initialPrefs.durationPreset === 'custom'
        ? initialPrefs.customStageSecs
        : SPIDER_DURATION_PRESETS[initialPrefs.durationPreset].secs
    )
  );
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [remainingSec, setRemainingSec] = useState<SpiderStageSecsTuple>(() =>
    initialPrefs.durationPreset === 'custom'
      ? [...initialPrefs.customStageSecs]
      : [...SPIDER_DURATION_PRESETS[initialPrefs.durationPreset].secs]
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [animTick, setAnimTick] = useState<number>(0);
  const [beatLedState, setBeatLedState] = useState<'idle' | 'accent' | 'normal'>('idle');

  useEffect(() => {
    onPlaybackActivityChange?.(isPlaying, bpm);
    return () => {
      onPlaybackActivityChange?.(false, bpm);
    };
  }, [isPlaying, bpm, onPlaybackActivityChange]);

  // Persist user preferences
  useEffect(() => {
    saveSpiderPrefs({
      focusFinger,
      scissorPairId,
      permutationId,
      baseFret,
      bpm,
      guitarSound,
      clickSound,
      autoChain,
      showPickHint,
      durationPreset,
      customStageSecs,
    });
  }, [
    focusFinger,
    scissorPairId,
    permutationId,
    baseFret,
    bpm,
    guitarSound,
    clickSound,
    autoChain,
    showPickHint,
    durationPreset,
    customStageSecs,
  ]);

  // Build all 3 stages' step sequences
  const stages: Record<SpiderStageIdx, SpiderStep[]> = useMemo(
    () =>
      buildAllSpiderStages({
        focusFinger,
        permutationId,
        scissorPairId,
      }),
    [focusFinger, permutationId, scissorPairId]
  );

  const currentSteps = stages[stageIdx];
  const safeStepIdx = stepIdx % currentSteps.length;
  const currentStep = currentSteps[safeStepIdx];

  // Refs for jitter-free Web Audio lookahead scheduler & countdown timer
  const remainingRef = useRef<SpiderStageSecsTuple>(remainingSec);
  remainingRef.current = remainingSec;

  const liveRef = useRef({
    isPlaying,
    stageIdx,
    stages,
    bpm,
    baseFret,
    focusFinger,
    guitarSound,
    clickSound,
    autoChain,
    stageDurationsSec,
  });
  liveRef.current = {
    isPlaying,
    stageIdx,
    stages,
    bpm,
    baseFret,
    focusFinger,
    guitarSound,
    clickSound,
    autoChain,
    stageDurationsSec,
  };

  const schedRef = useRef<{
    lookaheadId: number | null;
    clockId: number | null;
    nextNoteTime: number;
    nextStepIdx: number;
    uiTimeouts: Set<number>;
    ledTimeoutId: number | null;
  }>({
    lookaheadId: null,
    clockId: null,
    nextNoteTime: 0,
    nextStepIdx: 0,
    uiTimeouts: new Set(),
    ledTimeoutId: null,
  });

  const tabScrollRef = useRef<HTMLDivElement | null>(null);
  const tabColRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const triggerBeatLed = useCallback((isAccent: boolean) => {
    if (schedRef.current.ledTimeoutId !== null) {
      window.clearTimeout(schedRef.current.ledTimeoutId);
    }
    setBeatLedState(isAccent ? 'accent' : 'normal');
    schedRef.current.ledTimeoutId = window.setTimeout(() => {
      setBeatLedState('idle');
      schedRef.current.ledTimeoutId = null;
    }, 115);
  }, []);

  const stopPlayback = useCallback(() => {
    liveRef.current.isPlaying = false;
    setIsPlaying(false);
    if (schedRef.current.lookaheadId !== null) {
      window.clearInterval(schedRef.current.lookaheadId);
      schedRef.current.lookaheadId = null;
    }
    if (schedRef.current.clockId !== null) {
      window.clearInterval(schedRef.current.clockId);
      schedRef.current.clockId = null;
    }
    schedRef.current.uiTimeouts.forEach((id) => window.clearTimeout(id));
    schedRef.current.uiTimeouts.clear();
  }, []);

  // Cleanup timers on unmount (Workspace tab switch isolation)
  useEffect(() => {
    return () => {
      stopPlayback();
      if (schedRef.current.ledTimeoutId !== null) {
        window.clearTimeout(schedRef.current.ledTimeoutId);
      }
    };
  }, [stopPlayback]);

  // Smoothly scroll TAB track to keep active column centered
  useEffect(() => {
    const container = tabScrollRef.current;
    const activeEl = tabColRefs.current[safeStepIdx];
    if (!container || !activeEl) return;
    const targetLeft =
      activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [safeStepIdx, stageIdx]);

  const schedulerTick = useCallback(() => {
    const ctx = audioEngine.ensureReady();
    if (!ctx || !liveRef.current.isPlaying) return;

    while (schedRef.current.nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      const curStageIdx = liveRef.current.stageIdx;
      const curStageSteps = liveRef.current.stages[curStageIdx];
      const playIdx = schedRef.current.nextStepIdx % curStageSteps.length;
      const step = curStageSteps[playIdx];
      const noteTime = schedRef.current.nextNoteTime;
      const fret = liveRef.current.baseFret + (step.activeFinger - 1);
      const isAccent = playIdx % 4 === 0;
      const isFocus = step.activeFinger === liveRef.current.focusFinger;

      if (liveRef.current.guitarSound) {
        const { midi } = getSpiderNoteInfo(step.activeString, fret);
        audioEngine.playMidiNote(midi, {
          startAt: noteTime,
          gain: isFocus ? 0.42 : 0.34,
          bright: step.pickDir === 'U',
        });
      }
      if (liveRef.current.clickSound) {
        audioEngine.playClick(isAccent, noteTime);
      }

      const delayMs = Math.max(0, (noteTime - ctx.currentTime) * 1000);
      const uiId = window.setTimeout(() => {
        schedRef.current.uiTimeouts.delete(uiId);
        if (!liveRef.current.isPlaying) return;
        setStepIdx(playIdx);
        setAnimTick((c) => c + 1);
        triggerBeatLed(isAccent);
      }, delayMs);
      schedRef.current.uiTimeouts.add(uiId);

      schedRef.current.nextStepIdx = (playIdx + 1) % curStageSteps.length;
      schedRef.current.nextNoteTime += 60 / liveRef.current.bpm;
    }
  }, [triggerBeatLed]);

  const startPlayback = useCallback(() => {
    if (liveRef.current.isPlaying) return;
    const ctx = audioEngine.ensureReady();
    if (!ctx) return;

    const durs = liveRef.current.stageDurationsSec;
    let activeStage = liveRef.current.stageIdx;
    let activeStep = safeStepIdx;
    const nextRem = [...remainingRef.current] as SpiderStageSecsTuple;

    const allDone = durs.every((d, i) => d === 0 || nextRem[i] === 0);
    if (allDone) {
      const resetRem: SpiderStageSecsTuple = [durs[0], durs[1], durs[2]];
      remainingRef.current = resetRem;
      setRemainingSec(resetRem);
      activeStage = getFirstEnabledSpiderStage(durs);
      activeStep = 0;
      liveRef.current.stageIdx = activeStage;
      setStageIdx(activeStage);
      setStepIdx(0);
    } else if (nextRem[activeStage] === 0) {
      if (durs[activeStage] > 0) {
        nextRem[activeStage] = durs[activeStage];
        remainingRef.current = nextRem;
        setRemainingSec(nextRem);
        activeStep = 0;
        setStepIdx(0);
      } else {
        const firstActive = nextRem.findIndex((r, i) => durs[i] > 0 && r > 0);
        if (firstActive >= 0) {
          activeStage = firstActive as SpiderStageIdx;
          liveRef.current.stageIdx = activeStage;
          setStageIdx(activeStage);
          activeStep = 0;
          setStepIdx(0);
        }
      }
    }

    liveRef.current.isPlaying = true;
    setIsPlaying(true);

    schedRef.current.nextStepIdx = activeStep;
    schedRef.current.nextNoteTime = ctx.currentTime + 0.035;
    schedulerTick();
    schedRef.current.lookaheadId = window.setInterval(schedulerTick, LOOKAHEAD_MS);

    // Accurate 1-second stage countdown clock (no off-by-one lag)
    schedRef.current.clockId = window.setInterval(() => {
      if (!liveRef.current.isPlaying) return;
      const curIdx = liveRef.current.stageIdx;
      const curRem = remainingRef.current[curIdx];

      if (curRem > 1) {
        const updated = [...remainingRef.current] as SpiderStageSecsTuple;
        updated[curIdx] = curRem - 1;
        remainingRef.current = updated;
        setRemainingSec(updated);
      } else {
        const updated = [...remainingRef.current] as SpiderStageSecsTuple;
        updated[curIdx] = 0;
        remainingRef.current = updated;
        setRemainingSec(updated);

        if (liveRef.current.autoChain) {
          let nextStage: SpiderStageIdx | null = null;
          for (let i = curIdx + 1; i <= 2; i++) {
            if (updated[i as SpiderStageIdx] > 0) {
              nextStage = i as SpiderStageIdx;
              break;
            }
          }
          if (nextStage !== null) {
            audioEngine.playPhaseChime(false);
            liveRef.current.stageIdx = nextStage;
            schedRef.current.nextStepIdx = 0;
            setStageIdx(nextStage);
            setStepIdx(0);
            return;
          }
        }

        const nowAllDone = liveRef.current.stageDurationsSec.every(
          (d, i) => d === 0 || updated[i] === 0
        );
        audioEngine.playPhaseChime(nowAllDone);
        stopPlayback();
      }
    }, 1000);
  }, [safeStepIdx, schedulerTick, stopPlayback]);

  const triggerStepAudition = useCallback(
    (step: SpiderStep, idxForAccent: number) => {
      const fret = liveRef.current.baseFret + (step.activeFinger - 1);
      const isAccent = idxForAccent % 4 === 0;
      const isFocus = step.activeFinger === liveRef.current.focusFinger;
      if (liveRef.current.guitarSound) {
        const { midi } = getSpiderNoteInfo(step.activeString, fret);
        audioEngine.playMidiNote(midi, {
          gain: isFocus ? 0.42 : 0.34,
          bright: step.pickDir === 'U',
        });
      }
      if (liveRef.current.clickSound) {
        audioEngine.playClick(isAccent);
      }
      triggerBeatLed(isAccent);
    },
    [triggerBeatLed]
  );

  const jumpToStep = useCallback(
    (targetIdx: number, playAudio = true) => {
      const curSteps = liveRef.current.stages[liveRef.current.stageIdx];
      const total = curSteps.length;
      const wrapped = ((targetIdx % total) + total) % total;
      setStepIdx(wrapped);
      setAnimTick((c) => c + 1);
      if (liveRef.current.isPlaying) {
        schedRef.current.nextStepIdx = (wrapped + 1) % total;
      }
      if (playAudio) {
        triggerStepAudition(curSteps[wrapped], wrapped);
      }
    },
    [triggerStepAudition]
  );

  const handleSelectStage = useCallback((idx: SpiderStageIdx) => {
    liveRef.current.stageIdx = idx;
    setStageIdx(idx);
    setStepIdx(0);
    if (liveRef.current.isPlaying) {
      schedRef.current.nextStepIdx = 0;
    }
  }, []);

  const handleReset = useCallback(() => {
    stopPlayback();
    setBonusSecs([0, 0, 0]);
    const resetRem: SpiderStageSecsTuple = [
      baseStageSecs[0],
      baseStageSecs[1],
      baseStageSecs[2],
    ];
    remainingRef.current = resetRem;
    setRemainingSec(resetRem);
    const firstEnabled = getFirstEnabledSpiderStage(baseStageSecs);
    liveRef.current.stageIdx = firstEnabled;
    setStageIdx(firstEnabled);
    setStepIdx(0);
  }, [baseStageSecs, stopPlayback]);

  const handleSelectFocusFinger = (f: SpiderFinger) => {
    setFocusFinger(f);
    setPermutationId(getDefaultPermutationForFinger(f));
    setScissorPairId(getDefaultScissorPairForFinger(f));
    setStepIdx(0);
    if (liveRef.current.isPlaying) {
      schedRef.current.nextStepIdx = 0;
    }
  };

  const handleSelectDurationPreset = (preset: SpiderDurationPresetId) => {
    if (preset === 'custom') {
      if (durationPreset === 'custom') {
        setCustomEditorOpen((open) => !open);
        return;
      }
      stopPlayback();
      setDurationPreset('custom');
      setCustomEditorOpen(true);
      const nextSecs: SpiderStageSecsTuple = [...customStageSecs];
      setBonusSecs([0, 0, 0]);
      remainingRef.current = nextSecs;
      setRemainingSec(nextSecs);
      if (nextSecs[stageIdx] === 0) {
        const first = getFirstEnabledSpiderStage(nextSecs);
        liveRef.current.stageIdx = first;
        setStageIdx(first);
        setStepIdx(0);
      }
      return;
    }

    stopPlayback();
    setDurationPreset(preset);
    setCustomEditorOpen(false);
    setBonusSecs([0, 0, 0]);
    const nextSecs: SpiderStageSecsTuple = [...SPIDER_DURATION_PRESETS[preset].secs];
    remainingRef.current = nextSecs;
    setRemainingSec(nextSecs);
    const first = getFirstEnabledSpiderStage(nextSecs);
    liveRef.current.stageIdx = first;
    setStageIdx(first);
    setStepIdx(0);
  };

  const handleAdjustCustomStageSec = (idx: SpiderStageIdx, deltaSec: number) => {
    const next: SpiderStageSecsTuple = [...customStageSecs];
    const proposed = Math.max(0, Math.min(600, next[idx] + deltaSec));
    next[idx] = proposed;
    if (next[0] + next[1] + next[2] < 15) return;

    stopPlayback();
    setDurationPreset('custom');
    setCustomStageSecs(next);
    setBonusSecs([0, 0, 0]);
    remainingRef.current = [...next];
    setRemainingSec([...next]);
    if (next[stageIdx] === 0) {
      const first = getFirstEnabledSpiderStage(next);
      liveRef.current.stageIdx = first;
      setStageIdx(first);
      setStepIdx(0);
    }
  };

  const handleExtend30s = () => {
    const nextBonus: SpiderStageSecsTuple = [...bonusSecs];
    nextBonus[stageIdx] += 30;
    setBonusSecs(nextBonus);
    const nextRem: SpiderStageSecsTuple = [...remainingRef.current];
    nextRem[stageIdx] += 30;
    remainingRef.current = nextRem;
    setRemainingSec(nextRem);
  };

  // Safe keyboard shortcuts: Space (Play/Pause), Left/Right (Prev/Next)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (liveRef.current.isPlaying) stopPlayback();
        else startPlayback();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        jumpToStep(safeStepIdx + 1, true);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        jumpToStep(safeStepIdx - 1, true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jumpToStep, safeStepIdx, startPlayback, stopPlayback]);

  // Derived metrics & palettes
  const fingerPalette = isDark ? SPIDER_FINGER_PALETTE.dark : SPIDER_FINGER_PALETTE.light;
  const totalConfiguredSec =
    stageDurationsSec[0] + stageDurationsSec[1] + stageDurationsSec[2];
  const totalRemainingSec =
    (stageDurationsSec[0] > 0 ? remainingSec[0] : 0) +
    (stageDurationsSec[1] > 0 ? remainingSec[1] : 0) +
    (stageDurationsSec[2] > 0 ? remainingSec[2] : 0);
  const allStagesDone =
    totalConfiguredSec > 0 &&
    stageDurationsSec.every((d, i) => d === 0 || remainingSec[i] === 0);
  const isMidwayPaused =
    !isPlaying &&
    !allStagesDone &&
    totalRemainingSec < totalConfiguredSec &&
    totalRemainingSec > 0;

  // Fretboard window calculation (supports nut rendering when baseFret === 1)
  const hasNut = baseFret === 1;
  const windowStartFret = hasNut ? 1 : baseFret - 1;
  const activeZoneStartCol = hasNut ? 0 : 1;
  const getFingerX = (f: SpiderFinger) =>
    SVG_LEFT + (activeZoneStartCol + (f - 1)) * FRET_WIDTH + FRET_WIDTH / 2;
  const thumbPivotX = (getFingerX(2) + getFingerX(3)) / 2;

  // Theme-matched SVG neck palette (Unified 1:1 with DynamicFretboard & RhythmLab)
  const neckPal = isDark
    ? {
        woodTop: '#211f24',
        woodMid: '#1a191e',
        woodBot: '#151418',
        woodStroke: '#2d2b33',
        zoneFill: 'rgba(255, 255, 255, 0.04)',
        fretWire: '#52525b',
        fretEdge: '#71717a',
        nutFill: '#d4d4d8',
        nutStroke: '#71717a',
        inlay: '#d4d4d8',
        inlayOpacity: 0.18,
        fretActiveText: '#e4e4e7',
        fretMutedText: '#71717a',
        strLabel: '#a1a1aa',
        strWound: '#c49b72',
        strPlain: '#b4b4bd',
        activeStroke: '#ffffff',
        thumbFill: 'rgba(16, 185, 129, 0.14)',
        thumbStroke: 'rgba(52, 211, 153, 0.38)',
        thumbArrow: 'rgba(52, 211, 153, 0.72)',
        thumbText: '#6ee7b7',
      }
    : {
        woodTop: '#faf6ef',
        woodMid: '#f3ebde',
        woodBot: '#ece2d0',
        woodStroke: '#ded4c2',
        zoneFill: 'rgba(180, 145, 95, 0.1)',
        fretWire: '#c3b8a6',
        fretEdge: '#9b907d',
        nutFill: '#ffffff',
        nutStroke: '#cbd5e1',
        inlay: '#9a8a73',
        inlayOpacity: 0.28,
        fretActiveText: '#334155',
        fretMutedText: '#94a3b8',
        strLabel: '#64748b',
        strWound: '#9e7c56',
        strPlain: '#64748b',
        activeStroke: '#ffffff',
        thumbFill: 'rgba(16, 185, 129, 0.1)',
        thumbStroke: 'rgba(5, 150, 105, 0.34)',
        thumbArrow: 'rgba(5, 150, 105, 0.7)',
        thumbText: '#047857',
      };

  const activeStringInfo = SPIDER_STRINGS[currentStep.activeString - 1];
  const activeFretNum = baseFret + (currentStep.activeFinger - 1);
  const activeNoteInfo = getSpiderNoteInfo(currentStep.activeString, activeFretNum);

  const stageNames: [string, string, string] = [
    t.spider.stage1Name,
    t.spider.stage2Name(scissorPairId),
    t.spider.stage3Name(t.spider.fingerShort[focusFinger]),
  ];

  const scissorAnchors = SPIDER_SCISSOR_PAIRS[scissorPairId].anchors;
  const soloAnchors = getSoloAnchors(focusFinger);

  const currentStageTip =
    stageIdx === 0
      ? t.spider.stage1Tip(t.spider.fingerFull[focusFinger])
      : stageIdx === 1
        ? t.spider.stage2Tip(
            scissorAnchors.map((f) => String(f)).join(' / '),
            scissorPairId
          )
        : t.spider.stage3Tip(
            soloAnchors.map((f) => String(f)).join(' / '),
            t.spider.fingerFull[focusFinger]
          );

  // Motion trail path calculation (prevString -> activeString)
  const motionTrail = useMemo(() => {
    if (!currentStep.prevString || currentStep.prevString === currentStep.activeString) {
      return null;
    }
    const x = getFingerX(currentStep.activeFinger);
    const y1 = getStringY(currentStep.prevString);
    const y2 = getStringY(currentStep.activeString);
    const dir = y2 > y1 ? 1 : -1;
    const startY = y1 + dir * 15;
    const endY = y2 - dir * 18;
    const curveOffset = Math.min(Math.abs(y2 - y1) * 0.44, 40);
    const ctrlX = x + (currentStep.activeFinger >= 3 ? curveOffset : -curveOffset);
    const midY = (startY + endY) / 2;
    return {
      d: `M ${x} ${startY} Q ${ctrlX} ${midY} ${x} ${endY}`,
      finger: currentStep.activeFinger,
    };
  }, [currentStep, activeZoneStartCol]);

  const focusColor = fingerPalette[focusFinger].main;

  return (
    <div className="space-y-4">
      {/* 1. UNIFIED TOP WORKSPACE HEADER & TARGET/FRET SELECTOR CARD */}
      <section className="space-y-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417]">
        {/* Row 1: Title + Meta Pill | Ergonomic Posture Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[16px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-[17px]">
              {t.spider.title}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: focusColor }}
              />
              {t.spider.fingerFull[focusFinger]} · {formatSpiderTime(totalConfiguredSec)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700 dark:border-emerald-700/50 dark:bg-emerald-950/50 dark:text-emerald-300">
              {t.spider.legendThumbCenter}
            </span>
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-medium text-amber-700 dark:border-amber-700/50 dark:bg-amber-950/50 dark:text-amber-300">
              {t.spider.legendLiftLow}
            </span>
          </div>
        </div>

        {/* Row 2: Target Finger Selector (Left) + Fret Position Selector (Right) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
          {/* Custom Focus Finger Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
              {t.spider.targetFingerLabel}
            </span>
            <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
              {SPIDER_FINGERS.map((f) => {
                const active = focusFinger === f;
                const pal = fingerPalette[f];
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => handleSelectFocusFinger(f)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-all ${
                      active
                        ? 'bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-50 dark:ring-zinc-700/80'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: pal.main,
                        boxShadow: active ? `0 0 6px ${pal.main}` : 'none',
                      }}
                    />
                    <span>
                      {f} {t.spider.fingerShort[f]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fret Position Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
              {t.spider.fretPositionLabel}
            </span>
            <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
              {SPIDER_FRET_POSITIONS.map((pos) => {
                const active = baseFret === pos;
                return (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setBaseFret(pos)}
                    className={`rounded-lg px-2.5 py-1 text-[12px] font-medium tabular-nums transition-colors ${
                      active
                        ? 'bg-white font-semibold text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {t.spider.fretRange(pos, pos + 3)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. MIDDLE 8:4 SPLIT: FRETBOARD STAGE (LEFT 8) + PRACTICE CONSOLE (RIGHT 4) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left 8 Columns: Interactive Fretboard Stage (Unified with RhythmLab & DynamicFretboard) */}
        <section className="flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] xl:col-span-8">
          {/* Top Status & Legend Strip */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[12px] font-bold text-amber-900 dark:border-amber-500/35 dark:bg-amber-950/40 dark:text-amber-200">
                {stageNames[stageIdx]}
              </span>
              <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[12px] font-semibold tabular-nums text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                {t.spider.stringFretNote(
                  activeStringInfo.label,
                  activeFretNum,
                  activeNoteInfo.label
                )}
              </span>
              <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[12px] font-semibold tabular-nums text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                {t.spider.stepPrefix}
                {String(safeStepIdx + 1).padStart(2, '0')} /{' '}
                {String(currentSteps.length).padStart(2, '0')}
              </span>
              {showPickHint && (
                <span
                  className={`rounded-lg px-2 py-1 text-[12px] font-bold ${
                    currentStep.pickDir === 'D'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                  }`}
                >
                  {currentStep.pickDir === 'D'
                    ? `↓ ${t.spider.pickDown}`
                    : `↑ ${t.spider.pickUp}`}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: focusColor }}
                />
                {t.spider.legendSolid}
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="h-2.5 w-2.5 rounded-full border-[1.5px] border-dashed"
                  style={{ borderColor: fingerPalette[1].main }}
                />
                {t.spider.legendLightTouch}
              </span>
              <span className="inline-flex items-center gap-1">
                <svg
                  className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeDasharray="3 2"
                  aria-hidden="true"
                >
                  <path d="M5 17C8 7 16 7 19 17" />
                  <polyline points="16 14 19 17 21 13" strokeDasharray="none" />
                </svg>
                {t.spider.legendCrossString}
              </span>
            </div>
          </div>

          {/* Centered Coach Hint / Completion Callout (Matching RhythmLab) */}
          <div className="mb-2 flex min-h-[30px] items-center justify-center">
            {allStagesDone ? (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1 text-[12px] font-bold text-emerald-800 dark:border-emerald-600/60 dark:bg-emerald-950/50 dark:text-emerald-200">
                <Check className="h-3.5 w-3.5" />
                <span>{t.spider.completedBanner(formatSpiderTime(totalConfiguredSec))}</span>
              </div>
            ) : (
              <div className="text-center text-[12px] text-zinc-500 dark:text-zinc-400">
                💡 {currentStageTip}
              </div>
            )}
          </div>

          {/* Studio Fretboard Tray (Identical Warm Maple / Dark Rosewood Container to RhythmLab) */}
          <div className="rounded-xl border border-[#e3d9c8] bg-[#f5efe6] p-2 shadow-inner dark:border-zinc-800 dark:bg-[#141317]">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              role="img"
              aria-label={t.spider.svgAria}
              className="block h-auto w-full select-none"
            >
              <defs>
                <linearGradient id="spider-wood-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={neckPal.woodTop} />
                  <stop offset="50%" stopColor={neckPal.woodMid} />
                  <stop offset="100%" stopColor={neckPal.woodBot} />
                </linearGradient>
                <filter id="spider-glow-active" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                {SPIDER_FINGERS.map((f) => (
                  <marker
                    key={f}
                    id={`spider-arrow-${f}`}
                    markerWidth="7"
                    markerHeight="7"
                    refX="5"
                    refY="3.5"
                    orient="auto"
                  >
                    <path
                      d="M0,0.5 L6.5,3.5 L0,6.5 Z"
                      fill={fingerPalette[f].main}
                      fillOpacity="0.92"
                    />
                  </marker>
                ))}
              </defs>

              {/* Wood Base */}
              <rect
                x={SVG_LEFT}
                y={BOARD_TOP}
                width={6 * FRET_WIDTH}
                height={BOARD_H}
                rx={6}
                fill="url(#spider-wood-grad)"
                stroke={neckPal.woodStroke}
                strokeWidth={1.5}
              />

              {/* Active 4-Fret Highlight Zone */}
              <rect
                x={SVG_LEFT + activeZoneStartCol * FRET_WIDTH}
                y={BOARD_TOP}
                width={4 * FRET_WIDTH}
                height={BOARD_H}
                fill={neckPal.zoneFill}
              />

              {/* Frets, Nut (1-4), Inlays & Bottom Localized Fret Numbers */}
              {Array.from({ length: 7 }, (_, i) => {
                const x = SVG_LEFT + i * FRET_WIDTH;
                const fretNum = windowStartFret + i;
                const isNutEdge = hasNut && i === 0;
                const isActiveCol =
                  i < 6 && i >= activeZoneStartCol && i < activeZoneStartCol + 4;
                const centerX = x + FRET_WIDTH / 2;

                return (
                  <g key={`fret-col-${i}`}>
                    {isNutEdge ? (
                      <rect
                        x={x - 3}
                        y={BOARD_TOP}
                        width={7}
                        height={BOARD_H}
                        rx={2}
                        fill={neckPal.nutFill}
                        stroke={neckPal.nutStroke}
                        strokeWidth={1.2}
                      />
                    ) : (
                      <line
                        x1={x}
                        y1={BOARD_TOP}
                        x2={x}
                        y2={BOARD_TOP + BOARD_H}
                        stroke={i === 0 ? neckPal.fretEdge : neckPal.fretWire}
                        strokeWidth={i === 0 ? 2.5 : 1.75}
                      />
                    )}

                    {i < 6 && (
                      <>
                        {INLAY_FRETS.has(fretNum) &&
                          (fretNum === 12 ? (
                            <>
                              <circle
                                cx={centerX}
                                cy={getStringY(2) + STRING_GAP_Y / 2}
                                r={5.5}
                                fill={neckPal.inlay}
                                opacity={neckPal.inlayOpacity}
                              />
                              <circle
                                cx={centerX}
                                cy={getStringY(5) - STRING_GAP_Y / 2}
                                r={5.5}
                                fill={neckPal.inlay}
                                opacity={neckPal.inlayOpacity}
                              />
                            </>
                          ) : (
                            <circle
                              cx={centerX}
                              cy={BOARD_TOP + BOARD_H / 2}
                              r={5.8}
                              fill={neckPal.inlay}
                              opacity={neckPal.inlayOpacity}
                            />
                          ))}

                        {/* Bottom Localized Fret Label (matching DynamicFretboard & RhythmLab) */}
                        <text
                          x={centerX}
                          y={226}
                          textAnchor="middle"
                          fontSize={12}
                          fontWeight={isActiveCol ? 700 : 500}
                          fill={isActiveCol ? neckPal.fretActiveText : neckPal.fretMutedText}
                          style={{ fontVariantNumeric: 'tabular-nums' }}
                        >
                          {t.fretboard.fretOnly(fretNum)}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              {/* 6 Guitar Strings (Unified STRING_NAMES_STD: e B G D A E) */}
              {SPIDER_STRINGS.map((s) => {
                const y = getStringY(s.num);
                const isStruck = s.num === currentStep.activeString;
                const activeColor = fingerPalette[currentStep.activeFinger].main;
                return (
                  <g key={`str-row-${s.num}`}>
                    <text
                      x={26}
                      y={y + 4}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={isStruck ? 700 : 600}
                      fill={isStruck ? activeColor : neckPal.strLabel}
                    >
                      {s.label}
                    </text>
                    <g
                      key={
                        isStruck && animTick > 0
                          ? `vib-${s.num}-${animTick}`
                          : `idle-${s.num}`
                      }
                      className={isStruck && animTick > 0 ? 'spider-string-vibrate' : undefined}
                    >
                      <line
                        x1={SVG_LEFT}
                        y1={y}
                        x2={SVG_LEFT + 6 * FRET_WIDTH}
                        y2={y}
                        stroke={
                          isStruck && animTick > 0
                            ? activeColor
                            : s.num >= 4
                              ? neckPal.strWound
                              : neckPal.strPlain
                        }
                        strokeWidth={s.thickness * 0.85}
                        opacity={isStruck ? 0.96 : s.num >= 4 ? 0.82 : 0.76}
                      />
                    </g>
                  </g>
                );
              })}

              {/* Motion Trail Curved Dashed Arrow */}
              {motionTrail && (
                <path
                  d={motionTrail.d}
                  fill="none"
                  stroke={fingerPalette[motionTrail.finger].main}
                  strokeWidth={2.2}
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                  opacity={0.88}
                  markerEnd={`url(#spider-arrow-${motionTrail.finger})`}
                  className="spider-motion-trail"
                />
              )}

              {/* 4 Interactive Finger Nodes */}
              {SPIDER_FINGERS.map((f) => {
                const x = getFingerX(f);
                const strNum = currentStep.positions[f];
                const y = getStringY(strNum);
                const isActive = f === currentStep.activeFinger;
                const isFocus = f === focusFinger;
                const pal = fingerPalette[f];
                const fret = baseFret + (f - 1);

                return (
                  <g
                    key={`finger-node-${f}`}
                    className="spider-finger-node cursor-pointer"
                    style={{
                      transform: `translate(${x}px, ${y}px)`,
                      opacity: isActive ? 1 : 0.74,
                    }}
                    onClick={() => {
                      const { midi } = getSpiderNoteInfo(strNum, fret);
                      audioEngine.playMidiNote(midi, { gain: 0.38, bright: false });
                    }}
                  >
                    {isActive && animTick > 0 && (
                      <circle
                        key={`sonar-${f}-${animTick}`}
                        cx={0}
                        cy={0}
                        r={isFocus ? 16.5 : 15}
                        fill="none"
                        stroke={pal.main}
                        strokeWidth={2.4}
                        className="spider-sonar-active"
                      />
                    )}

                    {isActive && isFocus && (
                      <circle
                        cx={0}
                        cy={0}
                        r={21}
                        fill="none"
                        stroke={pal.main}
                        strokeWidth={1.4}
                        strokeDasharray="3 3"
                        opacity={0.68}
                      />
                    )}

                    <circle
                      cx={0}
                      cy={0}
                      r={isActive ? (isFocus ? 16.5 : 15) : 13.5}
                      fill={pal.main}
                      fillOpacity={isActive ? 1 : 0.14}
                      stroke={isActive ? neckPal.activeStroke : pal.main}
                      strokeWidth={isActive ? 2.4 : 2}
                      strokeDasharray={isActive ? undefined : '4 3'}
                      filter={isActive ? 'url(#spider-glow-active)' : undefined}
                    />

                    <text
                      x={0}
                      y={4.5}
                      textAnchor="middle"
                      fontSize={13.5}
                      fontWeight={700}
                      fill={isActive ? pal.activeText : pal.main}
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {f}
                    </text>
                  </g>
                );
              })}

              {/* Thumb Pivot Anchor aligned between Finger 2 & Finger 3 */}
              <g transform={`translate(${thumbPivotX}, 252)`}>
                <rect
                  x={-44}
                  y={-10}
                  width={88}
                  height={20}
                  rx={10}
                  fill={neckPal.thumbFill}
                  stroke={neckPal.thumbStroke}
                  strokeWidth={1}
                />
                <path d="M0,-15 L-4.5,-10 L4.5,-10 Z" fill={neckPal.thumbArrow} />
                <text
                  x={0}
                  y={3.5}
                  textAnchor="middle"
                  fill={neckPal.thumbText}
                  fontSize={10.5}
                  fontWeight={600}
                >
                  {t.spider.thumbPivot}
                </text>
              </g>
            </svg>
          </div>

          {/* Bottom Strip: Finger Color Key + Stage-Specific Inline Switch (Permutation / Scissor Pair) */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <div className="flex flex-wrap items-center gap-3">
              {SPIDER_FINGERS.map((f) => {
                const isTarget = f === focusFinger;
                const pal = fingerPalette[f];
                return (
                  <span
                    key={f}
                    className={`inline-flex items-center gap-1.5 ${
                      isTarget ? 'font-bold' : 'font-medium opacity-85'
                    }`}
                    style={{ color: pal.main }}
                  >
                    <span
                      className={`rounded-full ${isTarget ? 'h-2.5 w-2.5' : 'h-2 w-2'}`}
                      style={{
                        backgroundColor: pal.main,
                        boxShadow: isTarget ? `0 0 6px ${pal.main}` : 'none',
                      }}
                    />
                    {f} {t.spider.fingerShort[f]}
                    {isTarget && <span className="text-[10px]">★</span>}
                  </span>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {stageIdx === 0 && (
                <>
                  <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                    {t.spider.permutationLabel}
                  </span>
                  <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
                    {SPIDER_FINGER_PERMUTATIONS[focusFinger].map((perm) => {
                      const active = permutationId === perm;
                      return (
                        <button
                          key={perm}
                          type="button"
                          onClick={() => {
                            setPermutationId(perm);
                            setStepIdx(0);
                            if (liveRef.current.isPlaying) {
                              schedRef.current.nextStepIdx = 0;
                            }
                          }}
                          className={`rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                            active
                              ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                          }`}
                        >
                          {SPIDER_PERMUTATIONS[perm].label}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {stageIdx === 1 && (
                <>
                  <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                    {t.spider.scissorPairLabel}
                  </span>
                  <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
                    {SPIDER_SCISSOR_PAIR_ORDER.map((pairId) => {
                      const active = scissorPairId === pairId;
                      return (
                        <button
                          key={pairId}
                          type="button"
                          onClick={() => {
                            setScissorPairId(pairId);
                            setStepIdx(0);
                            if (liveRef.current.isPlaying) {
                              schedRef.current.nextStepIdx = 0;
                            }
                          }}
                          className={`rounded-lg px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                            active
                              ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                          }`}
                        >
                          {pairId}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Right 4 Columns: Practice Control Console (Matching RhythmLab Console 1:1) */}
        <section className="flex flex-col justify-between gap-3.5 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] xl:col-span-4">
          {/* Top Block: Transport CTA + Step Controls + BPM Box */}
          <div className="space-y-3">
            {/* Primary Play/Pause + Step Prev/Next + Reset */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => (isPlaying ? stopPlayback() : startPlayback())}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-bold text-white shadow-xs transition-all active:scale-[0.98] ${
                  isPlaying
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    <span>{t.spider.pauseBtn}</span>
                  </>
                ) : allStagesDone ? (
                  <>
                    <RotateCcw className="h-4 w-4" />
                    <span>{t.spider.restartBtn}</span>
                  </>
                ) : isMidwayPaused ? (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>{t.spider.resumeBtn}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>{t.spider.playBtn}</span>
                  </>
                )}
                <kbd className="hidden rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold sm:inline">
                  Space
                </kbd>
              </button>

              <button
                type="button"
                title={t.spider.prevStepTitle}
                onClick={() => jumpToStep(safeStepIdx - 1, true)}
                className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                title={t.spider.nextStepTitle}
                onClick={() => jumpToStep(safeStepIdx + 1, true)}
                className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                title={t.spider.resetTitle}
                onClick={handleReset}
                className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Speed (BPM) Panel (Matching RhythmLab) */}
            <div className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full transition-all duration-75"
                    style={{
                      backgroundColor:
                        beatLedState === 'accent'
                          ? '#10b981'
                          : beatLedState === 'normal'
                            ? '#38bdf8'
                            : isDark
                              ? '#3f3f46'
                              : '#d4d4d8',
                      boxShadow:
                        beatLedState === 'accent'
                          ? '0 0 8px #10b981'
                          : beatLedState === 'normal'
                            ? '0 0 7px #38bdf8'
                            : 'none',
                    }}
                  />
                  <span className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-300">
                    {t.spider.bpmLabel}
                  </span>
                </div>
                <span className="font-mono text-[17px] font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {bpm}{' '}
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    BPM
                  </span>
                </span>
              </div>
              <input
                type="range"
                aria-label={t.spider.bpmAria}
                min={40}
                max={130}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-emerald-600 dark:accent-emerald-400"
              />
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { val: 50, label: t.spider.bpmSlow },
                  { val: 60, label: t.spider.bpmNormal },
                  { val: 90, label: t.spider.bpmFast },
                ].map((preset) => {
                  const active = bpm === preset.val;
                  return (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setBpm(preset.val)}
                      className={`rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/50 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Middle Block: 3-Stage Selector & Progress Strip (fills console seamlessly above Duration) */}
          <div className="grid grid-cols-3 gap-1.5">
            {([0, 1, 2] as const).map((idx) => {
              const isActive = stageIdx === idx;
              const dur = stageDurationsSec[idx];
              const rem = remainingSec[idx];
              const isSkipped = dur === 0;
              const isDone = dur > 0 && rem === 0;
              const pct = dur > 0 ? Math.min(100, ((dur - rem) / dur) * 100) : 0;
              const barColor =
                idx === 0
                  ? fingerPalette[1].main
                  : idx === 1
                    ? fingerPalette[3].main
                    : focusColor;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  className={`group relative overflow-hidden rounded-xl border px-2.5 py-2 text-left transition-all ${
                    isActive
                      ? 'border-emerald-400 bg-emerald-50/75 ring-1 ring-emerald-200/80 dark:border-emerald-500/60 dark:bg-emerald-950/35 dark:ring-emerald-500/25'
                      : isSkipped
                        ? 'border-zinc-200/70 bg-zinc-50/50 opacity-60 hover:opacity-90 dark:border-zinc-800/70 dark:bg-zinc-900/30'
                        : 'border-zinc-200 bg-zinc-50/70 hover:border-emerald-300/70 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/55 dark:hover:border-emerald-700/60 dark:hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`truncate text-[11px] font-bold ${
                        isSkipped
                          ? 'text-zinc-400 line-through dark:text-zinc-500'
                          : isActive
                            ? 'text-emerald-900 dark:text-emerald-100'
                            : 'text-zinc-700 dark:text-zinc-200'
                      }`}
                    >
                      {stageNames[idx]}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-1">
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {isSkipped ? t.spider.durationSkipped : formatSpiderTime(rem)}
                    </span>
                    {isDone && (
                      <Check className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </div>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: barColor }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Block: Duration Controls + 2x2 Sound/Mode Toggles */}
          <div className="space-y-3">
            {/* Practice Duration Presets + Live +30s */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-zinc-600 dark:text-zinc-300">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {t.spider.durationLabel}
                </span>
                <button
                  type="button"
                  title={t.spider.extend30sTitle}
                  onClick={handleExtend30s}
                  className="rounded-lg border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-zinc-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                >
                  +30s
                </button>
              </div>

              <div className="grid grid-cols-5 gap-1 rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/80">
                {SPIDER_DURATION_PRESET_ORDER.map((pid) => {
                  const active = durationPreset === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => handleSelectDurationPreset(pid)}
                      className={`rounded-lg py-1.5 text-[11px] font-semibold tabular-nums transition-all ${
                        active
                          ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {pid}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => handleSelectDurationPreset('custom')}
                  className={`inline-flex items-center justify-center gap-0.5 rounded-lg py-1.5 text-[11px] font-semibold transition-all ${
                    durationPreset === 'custom'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3 shrink-0" />
                  <span className="truncate">{t.spider.durationCustom}</span>
                </button>
              </div>

              {/* Collapsible Per-Stage Custom Duration Editor */}
              {customEditorOpen && (
                <div className="space-y-1.5 rounded-xl border border-zinc-200/80 bg-zinc-50/85 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/70">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {t.spider.durationCustomHint}
                    </span>
                    <span className="shrink-0 font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                      Σ{' '}
                      {formatSpiderTime(
                        customStageSecs[0] + customStageSecs[1] + customStageSecs[2]
                      )}
                    </span>
                  </div>
                  {([0, 1, 2] as const).map((idx) => {
                    const sec = customStageSecs[idx];
                    const totalOthers =
                      customStageSecs[0] + customStageSecs[1] + customStageSecs[2] - sec;
                    const canDec15 = sec >= 15 && totalOthers + sec - 15 >= 15;
                    const canDec60 = sec >= 60 && totalOthers + sec - 60 >= 15;
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-1.5 rounded-lg border border-zinc-200/80 bg-white px-2.5 py-1.5 dark:border-zinc-800 dark:bg-[#141417]"
                      >
                        <span className="truncate text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                          {stageNames[idx]}
                        </span>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            disabled={!canDec60}
                            onClick={() => handleAdjustCustomStageSec(idx, -60)}
                            className="rounded bg-zinc-100 px-1 py-0.5 text-[10px] font-semibold tabular-nums text-zinc-600 hover:bg-zinc-200 disabled:opacity-35 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                          >
                            -1m
                          </button>
                          <button
                            type="button"
                            disabled={!canDec15}
                            onClick={() => handleAdjustCustomStageSec(idx, -15)}
                            aria-label={`-15s ${stageNames[idx]}`}
                            className="flex h-5 w-5 items-center justify-center rounded bg-zinc-100 text-zinc-700 hover:bg-zinc-200 disabled:opacity-35 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span
                            className={`min-w-[38px] text-center font-mono text-[11px] font-bold tabular-nums ${
                              sec === 0
                                ? 'text-zinc-400 dark:text-zinc-500'
                                : 'text-zinc-900 dark:text-zinc-100'
                            }`}
                          >
                            {sec === 0 ? t.spider.durationSkipped : formatSpiderTime(sec)}
                          </span>
                          <button
                            type="button"
                            disabled={sec >= 600}
                            onClick={() => handleAdjustCustomStageSec(idx, 15)}
                            aria-label={`+15s ${stageNames[idx]}`}
                            className="flex h-5 w-5 items-center justify-center rounded bg-zinc-100 text-zinc-700 hover:bg-zinc-200 disabled:opacity-35 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={sec > 540}
                            onClick={() => handleAdjustCustomStageSec(idx, 60)}
                            className="rounded bg-zinc-100 px-1 py-0.5 text-[10px] font-semibold tabular-nums text-zinc-600 hover:bg-zinc-200 disabled:opacity-35 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                          >
                            +1m
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2x2 Unified Studio Toggle Buttons (Matching RhythmLab's Bottom Controls) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGuitarSound((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[12px] font-semibold transition-colors ${
                  guitarSound
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                }`}
              >
                <Music className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {guitarSound ? t.spider.guitarOn : t.spider.guitarOff}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setClickSound((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[12px] font-semibold transition-colors ${
                  clickSound
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                }`}
              >
                {clickSound ? (
                  <Volume2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="truncate">
                  {clickSound ? t.spider.metroOn : t.spider.metroOff}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAutoChain((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[12px] font-semibold transition-colors ${
                  autoChain
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                }`}
              >
                <Repeat className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {autoChain
                    ? t.spider.autoChainOn(formatSpiderTime(totalConfiguredSec))
                    : t.spider.autoChainOff}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowPickHint((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[12px] font-semibold transition-colors ${
                  showPickHint
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                }`}
              >
                <span className="font-mono text-[11px]">↓↑</span>
                <span className="truncate">
                  {showPickHint ? t.spider.pickHintOn : t.spider.pickHintOff}
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* 3. BOTTOM FULL-WIDTH SYNCHRONIZED INTERACTIVE VISUAL TAB */}
      <section className="space-y-2 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <span className="font-bold text-zinc-800 dark:text-zinc-100">
            {t.spider.tabTitle(currentSteps.length)}
          </span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {t.spider.clickNodeHint}
          </span>
        </div>

        <div
          ref={tabScrollRef}
          role="region"
          aria-label={t.spider.tabAria}
          className="studio-scroll overflow-x-auto pb-1"
        >
          <div className="relative inline-flex min-w-full items-stretch">
            {/* Sticky Left String Labels (Unified e B G D A E, pixel-aligned to 18px string rows) */}
            <div className="sticky left-0 z-10 flex select-none flex-col border-r border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-[11px] font-bold text-zinc-400 dark:border-zinc-800 dark:bg-[#141417] dark:text-zinc-500">
              {SPIDER_STRINGS.map((s) => (
                <div
                  key={`tab-lbl-${s.num}`}
                  className="flex h-[18px] items-center justify-center leading-none"
                >
                  {s.label}
                </div>
              ))}
              <div className="mt-1 flex flex-col items-center gap-0.5" aria-hidden="true">
                <span className="h-4" />
                {showPickHint && <span className="h-[9px]" />}
              </div>
            </div>

            {currentSteps.map((step, idx) => {
              const fretNum = baseFret + (step.activeFinger - 1);
              const pal = fingerPalette[step.activeFinger];
              const isCurrent = idx === safeStepIdx;
              const isFocusStep = step.activeFinger === focusFinger;

              return (
                <button
                  key={`${stageIdx}-${idx}`}
                  ref={(el) => {
                    tabColRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => jumpToStep(idx, true)}
                  className={`relative flex w-10 shrink-0 cursor-pointer flex-col justify-between rounded-lg py-1.5 transition-colors hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 ${
                    isCurrent ? 'bg-zinc-100 dark:bg-zinc-800/80' : ''
                  }`}
                  style={isCurrent ? { boxShadow: `inset 0 0 0 1.5px ${pal.ring}` } : undefined}
                >
                  {[1, 2, 3, 4, 5, 6].map((s) => {
                    const isNoteHere = s === step.activeString;
                    return (
                      <div key={s} className="relative flex h-[18px] items-center justify-center">
                        <div className="absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-zinc-200 dark:bg-zinc-800" />
                        {isNoteHere && (
                          <span
                            className="relative z-10 rounded px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none tabular-nums"
                            style={{
                              backgroundColor: isCurrent
                                ? pal.main
                                : isDark
                                  ? '#141417'
                                  : '#ffffff',
                              color: isCurrent ? pal.activeText : pal.main,
                            }}
                          >
                            {fretNum}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  <div className="mt-1 flex flex-col items-center gap-0.5">
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-full font-mono text-[9px] font-bold"
                      style={{
                        backgroundColor: pal.badgeBg,
                        color: pal.main,
                        border: `1px solid ${pal.ring}`,
                        boxShadow: isFocusStep ? `0 0 0 1.5px ${pal.main}` : undefined,
                      }}
                    >
                      {step.activeFinger}
                    </span>
                    {showPickHint && (
                      <span className="font-mono text-[9px] font-bold leading-none text-zinc-400 dark:text-zinc-500">
                        {step.pickDir === 'D' ? '↓' : '↑'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

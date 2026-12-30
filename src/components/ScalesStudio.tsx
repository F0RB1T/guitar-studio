import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Dices,
  Eye,
  Mic,
  MicOff,
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Square,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  AnnotationMode,
  CagedShapeId,
  ProgressionSlot,
  ScaleNotePoint,
  ScalePracticeModule,
  ScaleType,
} from '../types';
import { CHORD_DB } from '../data/chords';
import {
  buildPentatonicLickSequence,
  buildScaleRunSequence,
  buildThirdsSequence,
  CAGED_SCALE_SHAPES,
  CAGED_SHAPE_ORDER,
  computeFullFretboardScaleNotes,
  computeScaleBox,
  PRACTICE_PHASES_15MIN,
  SCALE_KEYS_12,
  type PracticeSequenceStep,
} from '../data/cagedScales';
import {
  getVoicingMidis,
  mod12,
  OPEN_STRING_MIDI,
  pcToInterval,
  pcToNoteName,
  pcToSolfege,
  STRING_NAMES_STD,
  stringIdxToNumber,
  transposeChordName,
} from '../data/musicTheory';
import { audioEngine } from '../engine/audioEngine';
import { MicPitchMonitor } from '../engine/pitchDetector';
import { AnnotationModeSwitch } from './AnnotationModeSwitch';
import { ChordSymbol } from './ChordSymbol';
import { useI18n } from '../i18n/context';

interface ScalesStudioProps {
  annotationMode: AnnotationMode;
  onAnnotationChange: (mode: AnnotationMode) => void;
  majorRootPc: number;
  onMajorRootPcChange: (pc: number) => void;
  shapeId: CagedShapeId;
  onShapeIdChange: (shape: CagedShapeId) => void;
  scaleType: ScaleType;
  onScaleTypeChange: (t: ScaleType) => void;
  isDark: boolean;
  progressionSlots?: ProgressionSlot[];
  capoFret?: number;
  onPlaybackActivityChange?: (active: boolean, bpm: number) => void;
}

type BackingMode = 'drone' | 'progression';
type BackingSource = 'synced' | 'pop' | 'jazz' | 'blues' | 'minor';

interface BackingChordEntry {
  name: string;
  rootPc: number;
  chordPcs: Set<number>;
  midis: number[];
}

function buildPresetBackingChords(
  majorRootPc: number,
  source: Exclude<BackingSource, 'synced'>,
  preferFlats: boolean
): BackingChordEntry[] {
  const mk = (semi: number, suffix: string, intervals: number[]): BackingChordEntry => {
    const rootPc = mod12(majorRootPc + semi);
    const baseMidi = 48 + rootPc; // C3..B3 guitar-friendly register
    const midis = [baseMidi - 12, ...intervals.map((iv) => baseMidi + iv)];
    return {
      name: `${pcToNoteName(rootPc, preferFlats)}${suffix}`,
      rootPc,
      chordPcs: new Set(intervals.map((iv) => mod12(rootPc + iv))),
      midis,
    };
  };

  if (source === 'jazz') {
    return [
      mk(2, 'm7', [0, 3, 7, 10]),
      mk(7, '7', [0, 4, 7, 10]),
      mk(0, 'maj7', [0, 4, 7, 11]),
      mk(9, 'm7', [0, 3, 7, 10]),
    ];
  }
  if (source === 'blues') {
    return [
      mk(0, '7', [0, 4, 7, 10]),
      mk(5, '7', [0, 4, 7, 10]),
      mk(7, '7', [0, 4, 7, 10]),
      mk(5, '7', [0, 4, 7, 10]),
    ];
  }
  if (source === 'minor') {
    return [
      mk(9, 'm', [0, 3, 7]),
      mk(5, '', [0, 4, 7]),
      mk(0, '', [0, 4, 7]),
      mk(7, '', [0, 4, 7]),
    ];
  }
  // 'pop': I - V - vi - IV
  return [
    mk(0, '', [0, 4, 7]),
    mk(7, '', [0, 4, 7]),
    mk(9, 'm', [0, 3, 7]),
    mk(5, '', [0, 4, 7]),
  ];
}

const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15]);

type TimerPresetId = '10m' | '15m' | '20m' | '30m' | 'custom';
type PhaseTuple = [number, number, number, number];

const TIMER_PRESET_MINS: Record<Exclude<TimerPresetId, 'custom'>, PhaseTuple> = {
  '10m': [3, 3, 2, 2],
  '15m': [4, 4, 4, 3],
  '20m': [5, 5, 5, 5],
  '30m': [8, 8, 7, 7],
};

const STORAGE_KEY_SCALE_TIMER = 'guitar-studio:scale-timer:v1';

interface StoredTimerPrefs {
  preset: TimerPresetId;
  customMins: PhaseTuple;
  autoAdvance: boolean;
}

function loadTimerPrefs(): StoredTimerPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SCALE_TIMER);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredTimerPrefs>;
      const preset: TimerPresetId =
        parsed.preset === '10m' ||
        parsed.preset === '15m' ||
        parsed.preset === '20m' ||
        parsed.preset === '30m' ||
        parsed.preset === 'custom'
          ? parsed.preset
          : '15m';
      let customMins: PhaseTuple = [4, 4, 4, 3];
      if (Array.isArray(parsed.customMins) && parsed.customMins.length === 4) {
        const cleaned = parsed.customMins.map((n) =>
          Math.max(0, Math.min(30, Math.round(Number(n) || 0)))
        ) as PhaseTuple;
        if (cleaned.reduce((a, b) => a + b, 0) > 0) {
          customMins = cleaned;
        }
      }
      const autoAdvance = typeof parsed.autoAdvance === 'boolean' ? parsed.autoAdvance : true;
      return { preset, customMins, autoAdvance };
    }
  } catch {
    // Ignore storage errors
  }
  return { preset: '15m', customMins: [4, 4, 4, 3], autoAdvance: true };
}

function saveTimerPrefs(prefs: StoredTimerPrefs): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_SCALE_TIMER, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

function getFirstEnabledIdx(mins: PhaseTuple): number {
  const idx = mins.findIndex((m) => m > 0);
  return idx >= 0 ? idx : 0;
}

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ScalesStudio({
  annotationMode,
  onAnnotationChange,
  majorRootPc,
  onMajorRootPcChange,
  shapeId,
  onShapeIdChange,
  scaleType,
  onScaleTypeChange,
  isDark,
  progressionSlots = [],
  capoFret = 0,
  onPlaybackActivityChange,
}: ScalesStudioProps) {
  const {
    t,
    tx,
    formatScaleKeyLabel,
    getCagedShapeText,
    getPracticePhaseText,
    getStepTag,
  } = useI18n();
  const [viewMode, setViewMode] = useState<'box' | 'full'>('box');
  const [showChordOutline, setShowChordOutline] = useState(true);
  const [highlightTriad, setHighlightTriad] = useState(false);

  // Practice countdown cockpit (presets + custom per-phase durations + accurate per-phase tracking)
  const initialTimerPrefs = useMemo(() => loadTimerPrefs(), []);
  const initialBaseMins: PhaseTuple =
    initialTimerPrefs.preset === 'custom'
      ? initialTimerPrefs.customMins
      : TIMER_PRESET_MINS[initialTimerPrefs.preset];
  const initialFirstIdx = getFirstEnabledIdx(initialBaseMins);

  // Practice module & playback
  const [activeModule, setActiveModule] = useState<ScalePracticeModule>(
    PRACTICE_PHASES_15MIN[initialFirstIdx].id
  );
  const [bpm, setBpm] = useState(80);
  const [subdivision, setSubdivision] = useState<'quarter' | 'eighth'>('eighth');
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [metronomeOnly, setMetronomeOnly] = useState(false);
  const [droneOn, setDroneOn] = useState(false);

  // Module 4: Live Harmony Backing Track × CAGED Chord-Tone Targeting
  const [backingMode, setBackingMode] = useState<BackingMode>('progression');
  const [backingSource, setBackingSource] = useState<BackingSource>('pop');
  const [backingPlaying, setBackingPlaying] = useState(false);
  const [backingChordIdx, setBackingChordIdx] = useState(0);
  const [backingBeat, setBackingBeat] = useState(0);

  // Interactive Mic Wait-for-Note mode (Scale / Thirds / Blind Quiz)
  const [micListenOn, setMicListenOn] = useState(false);
  const [micWaitStepIdx, setMicWaitStepIdx] = useState(0);
  const [micMatchedFlash, setMicMatchedFlash] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const micMonitorRef = useRef<MicPitchMonitor | null>(null);

  // Active note display (from demo OR clicking on fretboard)
  const [activeStep, setActiveStep] = useState<PracticeSequenceStep | null>(null);
  const [clickedNoteKey, setClickedNoteKey] = useState<string | null>(null);
  const [beatFlash, setBeatFlash] = useState(false);

  // Module 3: Blind transposition quiz
  const [quizTarget, setQuizTarget] = useState<{
    majorRootPc: number;
    shapeId: CagedShapeId;
    revealed: boolean;
  } | null>(null);

  const [timerPreset, setTimerPreset] = useState<TimerPresetId>(initialTimerPrefs.preset);
  const [customMins, setCustomMins] = useState<PhaseTuple>(initialTimerPrefs.customMins);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(initialTimerPrefs.autoAdvance);
  const [customEditorOpen, setCustomEditorOpen] = useState<boolean>(false);
  const [bonusSecs, setBonusSecs] = useState<PhaseTuple>([0, 0, 0, 0]);
  const [phaseIdx, setPhaseIdx] = useState<number>(initialFirstIdx);
  const [phaseRemainingSecs, setPhaseRemainingSecs] = useState<PhaseTuple>(
    () => initialBaseMins.map((m) => m * 60) as PhaseTuple
  );
  const [timerRunning, setTimerRunning] = useState(false);

  const basePhaseMins: PhaseTuple =
    timerPreset === 'custom' ? customMins : TIMER_PRESET_MINS[timerPreset];
  const phaseDurationsSec: PhaseTuple = useMemo(
    () => basePhaseMins.map((m, i) => m * 60 + bonusSecs[i]) as PhaseTuple,
    [basePhaseMins, bonusSecs]
  );

  useEffect(() => {
    saveTimerPrefs({ preset: timerPreset, customMins, autoAdvance });
  }, [timerPreset, customMins, autoAdvance]);

  const keyInfo = useMemo(
    () => SCALE_KEYS_12.find((k) => k.majorRootPc === majorRootPc) ?? SCALE_KEYS_12[0],
    [majorRootPc]
  );
  const shapeDef = CAGED_SCALE_SHAPES[shapeId];

  const boxData = useMemo(
    () => computeScaleBox(majorRootPc, shapeId, scaleType),
    [majorRootPc, shapeId, scaleType]
  );

  const fullNotes = useMemo(
    () => computeFullFretboardScaleNotes(majorRootPc, scaleType, boxData.notes),
    [majorRootPc, scaleType, boxData.notes]
  );

  const practiceSequence = useMemo(() => {
    if (activeModule === 'thirds') return buildThirdsSequence(boxData.notes);
    if (activeModule === 'improv') return buildPentatonicLickSequence(boxData.notes);
    return buildScaleRunSequence(boxData.notes);
  }, [activeModule, boxData.notes]);

  const backingChords: BackingChordEntry[] = useMemo(() => {
    if (backingSource === 'synced' && progressionSlots.length > 0) {
      const list: BackingChordEntry[] = [];
      for (const slot of progressionSlots) {
        const def = CHORD_DB[slot.chordId];
        if (!def) continue;
        const voicing = def.voicings[slot.voicingIdx] ?? def.voicings[0];
        const midis = getVoicingMidis(voicing, capoFret).map((m) => m.midi);
        const pcs = new Set(midis.map((m) => mod12(m)));
        list.push({
          name: capoFret > 0 ? transposeChordName(def, capoFret, keyInfo.preferFlats) : def.name,
          rootPc: mod12(def.rootPc + capoFret),
          chordPcs: pcs,
          midis,
        });
      }
      if (list.length > 0) return list;
    }
    const presetKey: Exclude<BackingSource, 'synced'> =
      backingSource === 'synced' ? 'pop' : backingSource;
    return buildPresetBackingChords(majorRootPc, presetKey, keyInfo.preferFlats);
  }, [backingSource, progressionSlots, capoFret, majorRootPc, keyInfo.preferFlats]);

  const activeBackingChord = backingPlaying
    ? backingChords[backingChordIdx % backingChords.length] ?? null
    : null;
  const nextBackingChord = backingPlaying
    ? backingChords[(backingChordIdx + 1) % backingChords.length] ?? null
    : null;

  useEffect(() => {
    const anyActive = isDemoPlaying || backingPlaying || timerRunning;
    onPlaybackActivityChange?.(anyActive, bpm);
    return () => {
      onPlaybackActivityChange?.(false, bpm);
    };
  }, [isDemoPlaying, backingPlaying, timerRunning, bpm, onPlaybackActivityChange]);

  const seqIdxRef = useRef(0);
  const seqRef = useRef(practiceSequence);
  seqRef.current = practiceSequence;

  useEffect(() => {
    return () => {
      audioEngine.stopDronePad(true);
      micMonitorRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (droneOn) {
      audioEngine.startDronePad(majorRootPc);
    } else {
      audioEngine.stopDronePad(false);
    }
  }, [droneOn, majorRootPc]);

  // Drift-free Web Audio Lookahead Scheduler for Scale/Thirds/Lick Demo
  useEffect(() => {
    if (!isDemoPlaying) {
      setActiveStep(null);
      return;
    }

    const ctx = audioEngine.ensureReady();
    if (!ctx) return;

    const stepsPerBeat = subdivision === 'eighth' ? 2 : 1;
    const stepSec = 60 / bpm / stepsPerBeat;
    seqIdxRef.current = 0;
    let nextTime = ctx.currentTime + 0.04;
    const uiTimers = new Set<number>();

    const tickLookahead = () => {
      const now = ctx.currentTime;
      while (nextTime < now + 0.11) {
        const seq = seqRef.current;
        if (seq.length === 0) break;
        const idx = seqIdxRef.current % seq.length;
        const step = seq[idx];

        audioEngine.playMidiNote(step.note.midi, {
          startAt: nextTime,
          gain: idx % stepsPerBeat === 0 ? 0.42 : 0.34,
          bright: step.pickDir === 'U',
          stringIdx: step.note.stringIdx,
        });
        if (idx % stepsPerBeat === 0) {
          audioEngine.playClick(idx % (stepsPerBeat * 4) === 0, nextTime);
        }

        const delayMs = Math.max(0, (nextTime - now) * 1000);
        const tid = window.setTimeout(() => {
          uiTimers.delete(tid);
          setActiveStep(step);
        }, delayMs);
        uiTimers.add(tid);

        seqIdxRef.current = idx + 1;
        nextTime += stepSec;
      }
    };

    tickLookahead();
    const id = window.setInterval(tickLookahead, 25);
    return () => {
      window.clearInterval(id);
      uiTimers.forEach((tid) => window.clearTimeout(tid));
      uiTimers.clear();
    };
  }, [isDemoPlaying, bpm, subdivision, activeModule, majorRootPc, shapeId, scaleType]);

  // Drift-free Web Audio Lookahead Scheduler for Live Harmony Backing Track (Module 4)
  useEffect(() => {
    if (!backingPlaying) {
      setBackingBeat(0);
      return;
    }
    const ctx = audioEngine.ensureReady();
    if (!ctx || backingChords.length === 0) return;

    const beatSec = 60 / bpm;
    let beatCounter = 0;
    let nextTime = ctx.currentTime + 0.05;
    const uiTimers = new Set<number>();

    const tickBacking = () => {
      const now = ctx.currentTime;
      while (nextTime < now + 0.12) {
        const beatInBar = beatCounter % 4;
        const barIdx = Math.floor(beatCounter / 4) % backingChords.length;
        const chord = backingChords[barIdx];

        audioEngine.playClick(beatInBar === 0, nextTime);
        if (beatInBar === 0) {
          audioEngine.strumMidiList(chord.midis, 22, nextTime);
        } else if (beatInBar === 2) {
          audioEngine.strumMidiList(chord.midis.slice(1), 18, nextTime);
        } else if (beatInBar === 3) {
          // Light up-brush on beat 4
          audioEngine.strumMidiList([...chord.midis.slice(-3)].reverse(), 14, nextTime);
        }

        const delayMs = Math.max(0, (nextTime - now) * 1000);
        const tid = window.setTimeout(() => {
          uiTimers.delete(tid);
          setBackingChordIdx(barIdx);
          setBackingBeat(beatInBar);
        }, delayMs);
        uiTimers.add(tid);

        beatCounter++;
        nextTime += beatSec;
      }
    };

    tickBacking();
    const id = window.setInterval(tickBacking, 25);
    return () => {
      window.clearInterval(id);
      uiTimers.forEach((tid) => window.clearTimeout(tid));
      uiTimers.clear();
    };
  }, [backingPlaying, bpm, backingChords]);

  // Interactive Mic Wait-for-Note Effect (matches pitch class on real guitar)
  const micTargetRef = useRef<{ targetPc: number | null; mode: ScalePracticeModule }>({
    targetPc: null,
    mode: activeModule,
  });
  const waitTargetStep =
    micListenOn && (activeModule === 'scale' || activeModule === 'thirds')
      ? practiceSequence[micWaitStepIdx % Math.max(1, practiceSequence.length)] ?? null
      : null;

  micTargetRef.current = {
    mode: activeModule,
    targetPc:
      activeModule === 'blind' && quizTarget && !quizTarget.revealed
        ? quizTarget.majorRootPc
        : waitTargetStep?.note.pc ?? null,
  };

  useEffect(() => {
    if (micListenOn && waitTargetStep) {
      setActiveStep(waitTargetStep);
    }
  }, [micListenOn, waitTargetStep]);

  const handleToggleMicListen = async () => {
    if (micListenOn) {
      micMonitorRef.current?.stop();
      setMicListenOn(false);
      setMicError(null);
      return;
    }

    setIsDemoPlaying(false);
    setMicError(null);
    if (!micMonitorRef.current) {
      micMonitorRef.current = new MicPitchMonitor();
    }

    let holdStart = 0;
    let cooldownUntil = 0;

    const status = await micMonitorRef.current.start((reading) => {
      const now = performance.now();
      if (now < cooldownUntil) return;
      const { targetPc, mode } = micTargetRef.current;
      if (targetPc === null || !reading || Math.abs(reading.cents) > 35) {
        holdStart = 0;
        return;
      }
      if (reading.pc === targetPc) {
        if (holdStart === 0) {
          holdStart = now;
        } else if (now - holdStart >= 160) {
          holdStart = 0;
          cooldownUntil = now + 420;
          setMicMatchedFlash(true);
          window.setTimeout(() => setMicMatchedFlash(false), 320);
          if (mode === 'blind') {
            audioEngine.playPhaseChime(false);
            setQuizTarget((prev) => (prev ? { ...prev, revealed: true } : prev));
          } else {
            setMicWaitStepIdx((cur) => cur + 1);
          }
        }
      } else {
        holdStart = 0;
      }
    });

    if (status === 'ok') {
      setMicListenOn(true);
    } else {
      setMicError(tx.scalesExtras.micError);
    }
  };

  useEffect(() => {
    if (!metronomeOnly || isDemoPlaying || backingPlaying) return;
    const ctx = audioEngine.ensureReady();
    if (!ctx) return;
    let beat = 0;
    const beatSec = 60 / bpm;
    let nextTime = ctx.currentTime + 0.04;
    const uiTimers = new Set<number>();

    const fireLookahead = () => {
      const now = ctx.currentTime;
      while (nextTime < now + 0.11) {
        audioEngine.playClick(beat % 4 === 0, nextTime);
        const delayMs = Math.max(0, (nextTime - now) * 1000);
        const tid = window.setTimeout(() => {
          uiTimers.delete(tid);
          setBeatFlash(true);
          window.setTimeout(() => setBeatFlash(false), 110);
        }, delayMs);
        uiTimers.add(tid);
        beat++;
        nextTime += beatSec;
      }
    };
    fireLookahead();
    const id = window.setInterval(fireLookahead, 25);
    return () => {
      window.clearInterval(id);
      uiTimers.forEach((tid) => window.clearTimeout(tid));
      uiTimers.clear();
    };
  }, [metronomeOnly, isDemoPlaying, backingPlaying, bpm]);

  const timerStateRef = useRef({
    phaseIdx,
    phaseRemainingSecs,
    phaseDurationsSec,
    autoAdvance,
  });
  timerStateRef.current = {
    phaseIdx,
    phaseRemainingSecs,
    phaseDurationsSec,
    autoAdvance,
  };

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      const {
        phaseIdx: curIdx,
        phaseRemainingSecs: rem,
        phaseDurationsSec: dur,
        autoAdvance: shouldAutoAdvance,
      } = timerStateRef.current;

      const curLeft = rem[curIdx] ?? 0;
      if (curLeft > 1) {
        const nextRem: PhaseTuple = [...rem] as PhaseTuple;
        nextRem[curIdx] = curLeft - 1;
        setPhaseRemainingSecs(nextRem);
        return;
      }

      const nextRem: PhaseTuple = [...rem] as PhaseTuple;
      nextRem[curIdx] = 0;
      setPhaseRemainingSecs(nextRem);
      setIsDemoPlaying(false);

      let nextIdx = -1;
      for (let offset = 1; offset < PRACTICE_PHASES_15MIN.length; offset++) {
        const cand = (curIdx + offset) % PRACTICE_PHASES_15MIN.length;
        if (dur[cand] > 0 && nextRem[cand] > 0) {
          nextIdx = cand;
          break;
        }
      }

      if (nextIdx !== -1) {
        audioEngine.playPhaseChime(false);
        setPhaseIdx(nextIdx);
        setActiveModule(PRACTICE_PHASES_15MIN[nextIdx].id);
        if (!shouldAutoAdvance) {
          setTimerRunning(false);
        }
      } else {
        audioEngine.playPhaseChime(true);
        setTimerRunning(false);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const handleSelectPhase = (idx: number) => {
    setPhaseIdx(idx);
    setActiveModule(PRACTICE_PHASES_15MIN[idx].id);
    if (isDemoPlaying) setIsDemoPlaying(false);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setBonusSecs([0, 0, 0, 0]);
    const resetRem = basePhaseMins.map((m) => m * 60) as PhaseTuple;
    setPhaseRemainingSecs(resetRem);
    const firstIdx = getFirstEnabledIdx(basePhaseMins);
    setPhaseIdx(firstIdx);
    setActiveModule(PRACTICE_PHASES_15MIN[firstIdx].id);
  };

  const handleSelectPreset = (nextPreset: TimerPresetId) => {
    if (nextPreset === 'custom') {
      if (timerPreset === 'custom') {
        setCustomEditorOpen((v) => !v);
        return;
      }
      setTimerPreset('custom');
      setCustomEditorOpen(true);
      setTimerRunning(false);
      setBonusSecs([0, 0, 0, 0]);
      setPhaseRemainingSecs(customMins.map((m) => m * 60) as PhaseTuple);
      const firstIdx = getFirstEnabledIdx(customMins);
      setPhaseIdx(firstIdx);
      setActiveModule(PRACTICE_PHASES_15MIN[firstIdx].id);
      return;
    }

    const mins = TIMER_PRESET_MINS[nextPreset];
    setTimerPreset(nextPreset);
    setCustomEditorOpen(false);
    setTimerRunning(false);
    setBonusSecs([0, 0, 0, 0]);
    setPhaseRemainingSecs(mins.map((m) => m * 60) as PhaseTuple);
    const firstIdx = getFirstEnabledIdx(mins);
    setPhaseIdx(firstIdx);
    setActiveModule(PRACTICE_PHASES_15MIN[firstIdx].id);
  };

  const handleAdjustCustomMin = (idx: number, delta: number) => {
    const nextMins: PhaseTuple = [...customMins] as PhaseTuple;
    const candidate = Math.max(0, Math.min(30, nextMins[idx] + delta));
    nextMins[idx] = candidate;
    if (nextMins.reduce((a, b) => a + b, 0) === 0) {
      nextMins[idx] = 1;
    }

    setTimerPreset('custom');
    setCustomMins(nextMins);
    setTimerRunning(false);
    setBonusSecs((prev) => {
      const next: PhaseTuple = [...prev] as PhaseTuple;
      next[idx] = 0;
      return next;
    });
    setPhaseRemainingSecs((prev) => {
      const next: PhaseTuple = [...prev] as PhaseTuple;
      next[idx] = nextMins[idx] * 60;
      return next;
    });

    if (nextMins[idx] === 0 && phaseIdx === idx) {
      const firstIdx = getFirstEnabledIdx(nextMins);
      setPhaseIdx(firstIdx);
      setActiveModule(PRACTICE_PHASES_15MIN[firstIdx].id);
    }
  };

  const handleToggleTimer = () => {
    if (timerRunning) {
      setTimerRunning(false);
      return;
    }
    const allFinished = phaseDurationsSec.every((d, i) => d === 0 || phaseRemainingSecs[i] === 0);
    if (allFinished) {
      const resetRem = basePhaseMins.map((m) => m * 60) as PhaseTuple;
      setBonusSecs([0, 0, 0, 0]);
      setPhaseRemainingSecs(resetRem);
      const firstIdx = getFirstEnabledIdx(basePhaseMins);
      setPhaseIdx(firstIdx);
      setActiveModule(PRACTICE_PHASES_15MIN[firstIdx].id);
      setTimerRunning(true);
      return;
    }
    if (phaseDurationsSec[phaseIdx] === 0 || phaseRemainingSecs[phaseIdx] === 0) {
      const firstPending = phaseDurationsSec.findIndex(
        (d, i) => d > 0 && phaseRemainingSecs[i] > 0
      );
      if (firstPending >= 0) {
        setPhaseIdx(firstPending);
        setActiveModule(PRACTICE_PHASES_15MIN[firstPending].id);
      }
    }
    setTimerRunning(true);
  };

  const handleAddOneMinute = () => {
    setBonusSecs((prev) => {
      const next: PhaseTuple = [...prev] as PhaseTuple;
      next[phaseIdx] += 60;
      return next;
    });
    setPhaseRemainingSecs((prev) => {
      const next: PhaseTuple = [...prev] as PhaseTuple;
      next[phaseIdx] += 60;
      return next;
    });
  };

  const handleStrumPositionChord = () => {
    const midis = boxData.chordOutlinePoints.map(
      (p) => OPEN_STRING_MIDI[p.stringIdx] + p.fret
    );
    if (midis.length > 0) {
      audioEngine.strumMidiList(midis, 26);
    }
  };

  const handleNoteClick = (note: ScaleNotePoint) => {
    audioEngine.playMidiNote(note.midi, { gain: 0.42, bright: note.stringIdx >= 3 });
    const k = `${note.stringIdx}:${note.fret}`;
    setClickedNoteKey(k);
    setActiveStep({
      note,
      pickDir: 'D',
      isFingerRoll: false,
      stepTag: '手动试音',
      stepTagKey: 'manualAudition',
    });
    window.setTimeout(() => {
      setClickedNoteKey((cur) => (cur === k ? null : cur));
    }, 360);
  };

  const handleRollBlindQuiz = () => {
    setIsDemoPlaying(false);
    const nextKey = SCALE_KEYS_12[Math.floor(Math.random() * SCALE_KEYS_12.length)];
    const nextShape = CAGED_SHAPE_ORDER[Math.floor(Math.random() * CAGED_SHAPE_ORDER.length)];
    setQuizTarget({
      majorRootPc: nextKey.majorRootPc,
      shapeId: nextShape,
      revealed: false,
    });
  };

  const handleRevealBlindQuiz = () => {
    if (!quizTarget) return;
    setQuizTarget({ ...quizTarget, revealed: true });
    onMajorRootPcChange(quizTarget.majorRootPc);
    onShapeIdChange(quizTarget.shapeId);
    const revealedBox = computeScaleBox(quizTarget.majorRootPc, quizTarget.shapeId, scaleType);
    const midis = revealedBox.chordOutlinePoints.map(
      (p) => OPEN_STRING_MIDI[p.stringIdx] + p.fret
    );
    if (midis.length > 0) audioEngine.strumMidiList(midis, 28);
  };

  const getScaleDotLabel = (note: ScaleNotePoint): string => {
    switch (annotationMode) {
      case 'note':
        return pcToNoteName(note.pc, keyInfo.preferFlats);
      case 'solfege':
        return pcToSolfege(note.pc, majorRootPc, keyInfo.preferFlats);
      case 'interval':
        return pcToInterval(note.pc, majorRootPc);
      case 'finger': {
        if (note.fret === 0) return '0';
        const baseFingerFret = Math.max(1, boxData.minFret);
        const rel = note.fret - baseFingerFret + 1;
        return String(Math.max(1, Math.min(4, rel)));
      }
    }
  };

  const getScaleDotColors = (note: ScaleNotePoint): { fill: string; stroke: string; text: string } => {
    if (note.isBlueNote) {
      return { fill: '#7c3aed', stroke: isDark ? '#ddd6fe' : '#ffffff', text: '#ffffff' };
    }
    if (note.degreeSemi === 0) {
      return { fill: '#e11d48', stroke: isDark ? '#fecdd3' : '#ffffff', text: '#ffffff' };
    }
    if (note.degreeSemi === 9) {
      return { fill: '#d97706', stroke: isDark ? '#fde68a' : '#ffffff', text: '#ffffff' };
    }
    if (note.degreeSemi === 4 || note.degreeSemi === 7) {
      return { fill: '#0284c7', stroke: isDark ? '#bae6fd' : '#ffffff', text: '#ffffff' };
    }
    return isDark
      ? { fill: '#3f3f46', stroke: '#a1a1aa', text: '#f4f4f5' }
      : { fill: '#475569', stroke: '#ffffff', text: '#ffffff' };
  };

  // Theme-matched SVG neck palette: Light Maple Neck vs Dark Rosewood Neck
  const pal = isDark
    ? {
        woodTop: '#211f24',
        woodMid: '#1a191e',
        woodBot: '#151418',
        woodStroke: '#2d2b33',
        inlay: '#d4d4d8',
        inlayOpacity: 0.18,
        nutFill: '#d4d4d8',
        nutStroke: '#71717a',
        fretWire: '#52525b',
        strLabel: '#a1a1aa',
        strLabelActive: '#34d399',
        strWound: '#b8936d',
        strPlain: '#a1a1aa',
        strActive: '#6ee7b7',
        fretNum: '#71717a',
        fretNumInlay: '#e4e4e7',
        outlineRing: '#fbbf24',
        boxStroke: '#10b981',
      }
    : {
        woodTop: '#faf6ef',
        woodMid: '#f3ebde',
        woodBot: '#ece2d0',
        woodStroke: '#ded4c2',
        inlay: '#9a8a73',
        inlayOpacity: 0.28,
        nutFill: '#ffffff',
        nutStroke: '#cbd5e1',
        fretWire: '#c3b8a6',
        strLabel: '#64748b',
        strLabelActive: '#059669',
        strWound: '#9e7c56',
        strPlain: '#64748b',
        strActive: '#059669',
        fretNum: '#64748b',
        fretNumInlay: '#334155',
        outlineRing: '#d97706',
        boxStroke: '#059669',
      };

  // Fretboard SVG layout
  const isFullView = viewMode === 'full';
  const startFret = isFullView ? 0 : Math.max(0, boxData.minFret - (boxData.minFret > 0 ? 1 : 0));
  const endFret = isFullView ? 15 : Math.min(15, Math.max(startFret + 5, boxData.maxFret + 1));
  const showOpenColumn = startFret === 0;
  const frettedStart = showOpenColumn ? 1 : startFret;
  const numFrettedCols = endFret - frettedStart + 1;

  const SVG_W = isFullView ? 960 : 800;
  const SVG_H = 264;
  const MARGIN_L = showOpenColumn ? 74 : 58;
  const MARGIN_R = 24;
  const MARGIN_T = 28;
  const MARGIN_B = 40;
  const BOARD_W = SVG_W - MARGIN_L - MARGIN_R;
  const BOARD_H = SVG_H - MARGIN_T - MARGIN_B;
  const colW = BOARD_W / Math.max(1, numFrettedCols);
  const sGap = BOARD_H / 5;

  const yOfS = (sIdx: number) => MARGIN_T + (5 - sIdx) * sGap;
  const xOfF = (fret: number) => {
    if (fret === 0) return MARGIN_L - 22;
    return MARGIN_L + (fret - frettedStart + 0.5) * colW;
  };

  const renderedNotes = isFullView ? fullNotes : boxData.notes;
  const boxNoteKeySet = new Set(boxData.notes.map((n) => `${n.stringIdx}:${n.fret}`));
  const activeNoteKey = activeStep ? `${activeStep.note.stringIdx}:${activeStep.note.fret}` : null;

  // Accurate per-phase & total timer metrics
  const currentPhase = PRACTICE_PHASES_15MIN[phaseIdx];
  const currentPhaseDurationSec = phaseDurationsSec[phaseIdx];
  const currentPhaseRemainingSec = phaseRemainingSecs[phaseIdx];
  const currentPhaseRatio =
    currentPhaseDurationSec > 0
      ? Math.min(1, Math.max(0, (currentPhaseDurationSec - currentPhaseRemainingSec) / currentPhaseDurationSec))
      : 1;
  const totalDurationSec = phaseDurationsSec.reduce((acc, s) => acc + s, 0);
  const totalRemainingSec = phaseRemainingSecs.reduce(
    (acc, rem, i) => acc + (phaseDurationsSec[i] > 0 ? rem : 0),
    0
  );
  const totalElapsedSec = Math.max(0, totalDurationSec - totalRemainingSec);
  const totalRatio = totalDurationSec > 0 ? Math.min(1, Math.max(0, totalElapsedSec / totalDurationSec)) : 0;
  const totalConfiguredMins = Math.round(totalDurationSec / 60);
  const allPhasesDone =
    totalDurationSec > 0 && phaseDurationsSec.every((d, i) => d === 0 || phaseRemainingSecs[i] === 0);
  const isCurrentPhaseMidway =
    !timerRunning &&
    !allPhasesDone &&
    currentPhaseDurationSec > 0 &&
    currentPhaseRemainingSec > 0 &&
    currentPhaseRemainingSec < currentPhaseDurationSec;
  const ringR = 46;
  const ringC = 2 * Math.PI * ringR;

  const quizKeyObj = quizTarget
    ? SCALE_KEYS_12.find((k) => k.majorRootPc === quizTarget.majorRootPc)
    : null;
  const quizShapeObj = quizTarget ? CAGED_SCALE_SHAPES[quizTarget.shapeId] : null;
  const quizShapeText = quizTarget ? getCagedShapeText(quizTarget.shapeId) : null;
  const activeKeyLabel = formatScaleKeyLabel(keyInfo.majorName, keyInfo.relativeMinorName);
  const shapeText = getCagedShapeText(shapeId);
  const currentPhaseText = getPracticePhaseText(currentPhase.id);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
      {/* Left 8-Column Main Lab */}
      <div className="flex flex-col space-y-4 lg:col-span-8">
        {/* Controls Header Card */}
        <section className="space-y-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                {t.scales.title(activeKeyLabel)}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Scale Type Switch (Unified Soft Segmented Control) */}
              <div className="inline-flex max-w-full items-center overflow-x-auto rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
                {(
                  [
                    { id: 'major', label: t.scales.scaleMajor },
                    { id: 'pentatonic', label: t.scales.scalePentatonic },
                    { id: 'blues', label: t.scales.scaleBlues },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onScaleTypeChange(st.id)}
                    className={`whitespace-nowrap rounded-lg px-2 py-1 text-[12px] font-medium transition-colors sm:px-2.5 sm:text-[13px] ${
                      scaleType === st.id
                        ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* View Mode Switch */}
              <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
                <button
                  type="button"
                  onClick={() => setViewMode('box')}
                  className={`rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                    viewMode === 'box'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.scales.viewBox}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('full')}
                  className={`rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                    viewMode === 'full'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.scales.viewFull}
                </button>
              </div>
            </div>
          </div>

          {/* 5 CAGED Shapes Selector */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {CAGED_SHAPE_ORDER.map((sid) => {
              const def = CAGED_SCALE_SHAPES[sid];
              const sText = getCagedShapeText(sid);
              const active = shapeId === sid;
              return (
                <button
                  key={sid}
                  type="button"
                  onClick={() => onShapeIdChange(sid)}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-emerald-400 bg-emerald-50/85 text-emerald-950 ring-1 ring-emerald-200/80 dark:border-emerald-500/70 dark:bg-emerald-950/50 dark:text-emerald-100 dark:ring-emerald-500/30'
                      : 'border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-emerald-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100 dark:hover:border-emerald-700/70 dark:hover:bg-zinc-800/80'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="text-[14px] font-bold">{sText.name}</span>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                        active
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/70 dark:text-emerald-200'
                          : 'bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {t.scales.cagedShapeTag(def.cagedLetter)}
                    </span>
                  </div>
                  <span
                    className={`mt-0.5 text-[11px] leading-snug ${
                      active
                        ? 'text-emerald-700/80 dark:text-emerald-300/80'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {sText.startDegreeLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 12 Major Keys Bar (with relative minor) */}
          <div className="space-y-1.5 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">
                {t.scales.keys12Hint}
              </span>
              <span className="font-semibold tabular-nums text-zinc-800 dark:text-zinc-200">
                {t.scales.fretCoverage(boxData.minFret, boxData.maxFret)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {SCALE_KEYS_12.map((k) => {
                const active = k.majorRootPc === majorRootPc;
                return (
                  <button
                    key={k.majorName}
                    type="button"
                    onClick={() => onMajorRootPcChange(k.majorRootPc)}
                    className={`rounded-lg border px-2 py-1.5 text-[13px] font-semibold transition-colors ${
                      active
                        ? 'border-emerald-400 bg-emerald-50/90 text-emerald-900 ring-1 ring-emerald-200/80 dark:border-emerald-500/70 dark:bg-emerald-950/55 dark:text-emerald-100 dark:ring-emerald-500/30'
                        : 'border-zinc-200 bg-white text-zinc-800 hover:border-emerald-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-emerald-700/70 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <span>{k.majorName}</span>
                    <span
                      className={`ml-1 text-[11px] font-normal ${
                        active
                          ? 'text-emerald-700/80 dark:text-emerald-300/80'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      /{k.relativeMinorName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive CAGED Fretboard SVG Card */}
        <section className="space-y-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
          {/* Overlay Switches & Strum Position Chord */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-[13px]">
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={showChordOutline}
                  onChange={(e) => setShowChordOutline(e.target.checked)}
                  className="h-4 w-4 rounded accent-emerald-600 dark:accent-emerald-400"
                />
                {t.scales.chordOutlineToggle}
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={highlightTriad}
                  onChange={(e) => setHighlightTriad(e.target.checked)}
                  className="h-4 w-4 rounded accent-emerald-600 dark:accent-emerald-400"
                />
                {t.scales.highlightTriadToggle}
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <AnnotationModeSwitch
                mode={annotationMode}
                onChange={onAnnotationChange}
              />
              <button
                type="button"
                onClick={handleStrumPositionChord}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-1.5 text-[13px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100/85 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
              >
                <Music className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                {t.scales.strumPositionChord}
              </button>
            </div>
          </div>

          {/* Theme-Matched Interactive Scale Fretboard (Light Maple / Dark Rosewood) */}
          {/* Live Backing Chord Changes HUD (Visible when Progression Backing is active) */}
          {backingPlaying && activeBackingChord && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/80 bg-amber-50/80 px-3.5 py-2 dark:border-amber-600/50 dark:bg-amber-950/35">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                  {tx.scalesExtras.nowPlayingChord}
                </span>
                <span className="text-[20px] font-extrabold text-zinc-900 dark:text-zinc-50">
                  <ChordSymbol name={activeBackingChord.name} />
                </span>
                <div className="flex items-center gap-1">
                  {[0, 1, 2, 3].map((b) => (
                    <span
                      key={b}
                      className={`h-2 w-2 rounded-full transition-transform ${
                        b === backingBeat
                          ? 'scale-125 bg-emerald-500'
                          : 'bg-amber-300/70 dark:bg-amber-700/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
              {nextBackingChord && (
                <div className="flex items-center gap-1.5 text-[12px] text-zinc-600 dark:text-zinc-400">
                  <span>{tx.scalesExtras.nextChord}:</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-200">
                    <ChordSymbol name={nextBackingChord.name} />
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="studio-scroll overflow-x-auto rounded-xl border border-[#e3d9c8] bg-[#f5efe6] p-2 shadow-inner dark:border-zinc-800 dark:bg-[#141317]">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="h-auto w-full min-w-[660px] select-none"
              role="img"
              aria-label={t.scales.svgAria(activeKeyLabel, shapeText.name)}
            >
              <defs>
                <linearGradient id="scaleWood" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={pal.woodTop} />
                  <stop offset="50%" stopColor={pal.woodMid} />
                  <stop offset="100%" stopColor={pal.woodBot} />
                </linearGradient>
              </defs>

              {/* Wood Backing + Luthier Micro-Grain */}
              <rect
                x={MARGIN_L}
                y={MARGIN_T - 8}
                width={BOARD_W}
                height={BOARD_H + 16}
                rx={6}
                fill="url(#scaleWood)"
                stroke={pal.woodStroke}
                strokeWidth={1.5}
              />
              <g opacity={isDark ? 0.06 : 0.07} pointerEvents="none">
                {[0.18, 0.42, 0.65, 0.85].map((ratio) => (
                  <line
                    key={`sc-grain-${ratio}`}
                    x1={MARGIN_L + 6}
                    y1={MARGIN_T - 6 + (BOARD_H + 12) * ratio}
                    x2={MARGIN_L + BOARD_W - 6}
                    y2={MARGIN_T - 6 + (BOARD_H + 12) * ratio}
                    stroke={isDark ? '#f4f4f5' : '#78350f'}
                    strokeWidth={1.1}
                    strokeDasharray="44 16 88 14"
                  />
                ))}
              </g>

              {/* Full View Highlight Box around active CAGED position */}
              {isFullView && (
                <rect
                  x={
                    boxData.minFret === 0
                      ? MARGIN_L - 36
                      : MARGIN_L + (boxData.minFret - frettedStart) * colW + 2
                  }
                  y={MARGIN_T - 13}
                  width={
                    boxData.minFret === 0
                      ? 36 + boxData.maxFret * colW - 2
                      : (boxData.maxFret - boxData.minFret + 1) * colW - 4
                  }
                  height={BOARD_H + 26}
                  rx={8}
                  fill={pal.boxStroke}
                  fillOpacity={0.09}
                  stroke={pal.boxStroke}
                  strokeWidth={1.8}
                  strokeDasharray="6 4"
                />
              )}

              {/* Position Inlays */}
              {Array.from({ length: numFrettedCols }, (_, i) => {
                const f = frettedStart + i;
                if (!INLAY_FRETS.has(f)) return null;
                const cx = xOfF(f);
                const midY = MARGIN_T + BOARD_H / 2;
                if (f === 12) {
                  return (
                    <g key={`sc-inlay-${f}`} opacity={pal.inlayOpacity}>
                      <circle cx={cx} cy={midY - sGap} r={5.5} fill={pal.inlay} />
                      <circle cx={cx} cy={midY + sGap} r={5.5} fill={pal.inlay} />
                    </g>
                  );
                }
                return (
                  <circle
                    key={`sc-inlay-${f}`}
                    cx={cx}
                    cy={midY}
                    r={6}
                    fill={pal.inlay}
                    opacity={pal.inlayOpacity}
                  />
                );
              })}

              {/* Fret Wires */}
              {Array.from({ length: numFrettedCols + 1 }, (_, i) => {
                const x = MARGIN_L + i * colW;
                if (i === 0 && showOpenColumn) {
                  return (
                    <rect
                      key="sc-nut"
                      x={x - 3}
                      y={MARGIN_T - 9}
                      width={6}
                      height={BOARD_H + 18}
                      rx={2}
                      fill={pal.nutFill}
                      stroke={pal.nutStroke}
                      strokeWidth={1}
                    />
                  );
                }
                return (
                  <line
                    key={`sc-fw-${i}`}
                    x1={x}
                    y1={MARGIN_T - 8}
                    x2={x}
                    y2={MARGIN_T + BOARD_H + 8}
                    stroke={pal.fretWire}
                    strokeWidth={1.6}
                  />
                );
              })}

              {/* 6 Strings */}
              {[0, 1, 2, 3, 4, 5].map((sIdx) => {
                const y = yOfS(sIdx);
                const isStrActive = activeStep?.note.stringIdx === sIdx;
                return (
                  <g key={`sc-str-${sIdx}`}>
                    <text
                      x={16}
                      y={y + 4}
                      textAnchor="middle"
                      fill={isStrActive ? pal.strLabelActive : pal.strLabel}
                      fontSize="12"
                      fontWeight="600"
                    >
                      {STRING_NAMES_STD[sIdx]}
                    </text>
                    <line
                      x1={MARGIN_L}
                      y1={y}
                      x2={MARGIN_L + BOARD_W}
                      y2={y}
                      stroke={isStrActive ? pal.strActive : sIdx <= 2 ? pal.strWound : pal.strPlain}
                      strokeWidth={3 - sIdx * 0.36}
                      opacity={0.86}
                    />
                  </g>
                );
              })}

              {/* Bottom Fret Numbers */}
              {showOpenColumn && (
                <text
                  x={xOfF(0)}
                  y={SVG_H - 12}
                  textAnchor="middle"
                  fill={pal.fretNum}
                  fontSize="11.5"
                  fontWeight="600"
                >
                  {t.scales.openString}
                </text>
              )}
              {Array.from({ length: numFrettedCols }, (_, i) => {
                const f = frettedStart + i;
                return (
                  <text
                    key={`sc-fn-${f}`}
                    x={xOfF(f)}
                    y={SVG_H - 12}
                    textAnchor="middle"
                    fill={INLAY_FRETS.has(f) ? pal.fretNumInlay : pal.fretNum}
                    fontSize="11.5"
                    fontWeight={INLAY_FRETS.has(f) ? '700' : '500'}
                  >
                    {t.scales.fretLabel(f)}
                  </text>
                );
              })}

              {/* Optional CAGED Chord Outline Dashed Rings */}
              {showChordOutline &&
                boxData.chordOutlinePoints.map((pt, idx) => {
                  if (pt.fret < startFret || pt.fret > endFret) return null;
                  const cx = xOfF(pt.fret);
                  const cy = yOfS(pt.stringIdx);
                  return (
                    <circle
                      key={`outline-${idx}`}
                      cx={cx}
                      cy={cy}
                      r={isFullView ? 14.5 : 19}
                      fill="none"
                      stroke={pal.outlineRing}
                      strokeWidth={2}
                      strokeDasharray="4 3"
                      opacity={0.9}
                    />
                  );
                })}

              {/* Interactive Scale Note Dots */}
              {renderedNotes.map((note) => {
                if (note.fret < startFret || note.fret > endFret) return null;
                const key = `${note.stringIdx}:${note.fret}`;
                const cx = xOfF(note.fret);
                const cy = yOfS(note.stringIdx);
                const colors = getScaleDotColors(note);
                const inBox = boxNoteKeySet.has(key);
                const isTriadTone =
                  note.degreeSemi === 0 || note.degreeSemi === 4 || note.degreeSemi === 7;
                const isActive = activeNoteKey === key || clickedNoteKey === key;
                const isRollHit = isActive && activeStep?.isFingerRoll;
                const isLiveChordTone = Boolean(
                  activeBackingChord && activeBackingChord.chordPcs.has(note.pc)
                );
                const isLiveChordRoot = Boolean(
                  activeBackingChord && activeBackingChord.rootPc === note.pc
                );

                let dotOpacity = 1;
                if (isFullView && !inBox) dotOpacity = 0.4;
                if (highlightTriad && !isTriadTone) dotOpacity = Math.min(dotOpacity, 0.24);
                if (activeBackingChord && !isLiveChordTone) dotOpacity = Math.min(dotOpacity, 0.34);
                if (isActive || isLiveChordTone) dotOpacity = 1;

                const r = isFullView ? (isActive ? 12.5 : 10.5) : isActive ? 15.5 : 13.5;
                const label = getScaleDotLabel(note);

                return (
                  <g
                    key={key}
                    onClick={() => handleNoteClick(note)}
                    className="cursor-pointer"
                    opacity={dotOpacity}
                  >
                    {isLiveChordTone && !isActive && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r + 4.5}
                        fill="none"
                        stroke={isLiveChordRoot ? '#f43f5e' : '#f59e0b'}
                        strokeWidth={2.4}
                        className="animate-anchor-ring"
                      />
                    )}
                    {isActive && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r + 6}
                        fill="none"
                        stroke={isRollHit ? '#f59e0b' : '#10b981'}
                        strokeWidth={2.8}
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={isActive ? (isRollHit ? '#f59e0b' : '#059669') : colors.fill}
                      stroke={isActive ? '#ffffff' : colors.stroke}
                      strokeWidth={isActive ? 2.2 : 1.5}
                    />
                    <text
                      x={cx}
                      y={cy + (isFullView ? 3.5 : 4.2)}
                      textAnchor="middle"
                      fill={colors.text}
                      fontSize={
                        isFullView
                          ? label.length >= 2
                            ? '9'
                            : '10.5'
                          : label.length >= 2
                            ? '11'
                            : '12.5'
                      }
                      fontWeight="700"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Color Legend + Click-to-play note hint */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-zinc-600 dark:text-zinc-400">
            <div className="flex flex-wrap items-center gap-3.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                {t.scales.legendRoot}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
                {t.scales.legendMinorRoot}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                {t.scales.legendChordTones}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-600" />
                {t.scales.legendBlueNote}
              </span>
              {backingPlaying && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300">
                  <span className="h-2.5 w-2.5 rounded-full ring-2 ring-amber-500" />
                  {tx.scalesExtras.activeChordToneLegend}
                </span>
              )}
            </div>
            <span className="text-zinc-400 dark:text-zinc-500">{t.scales.clickToPlayHint}</span>
          </div>
        </section>

        {/* 4 Structured Daily Practice Modules */}
        <section className="flex flex-1 flex-col gap-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
              {t.scales.modulesHeading}
            </h2>
            <div className="inline-flex flex-wrap items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
              {PRACTICE_PHASES_15MIN.map((ph, idx) => {
                const phMins = Math.round(phaseDurationsSec[idx] / 60);
                const phText = getPracticePhaseText(ph.id);
                return (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => handleSelectPhase(idx)}
                    className={`rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                      activeModule === ph.id
                        ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {phMins > 0 ? `${phMins}m ${phText.shortName}` : phText.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Module 1: Scale Run */}
          {activeModule === 'scale' && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900/70">
              <div className="max-w-xl space-y-1">
                <div className="text-[14px] font-bold text-zinc-900 dark:text-zinc-100">
                  {t.scales.mod1Title(Math.round(phaseDurationsSec[0] / 60))}
                </div>
                <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {t.scales.mod1Desc(practiceSequence.length)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggleMicListen()}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[12px] font-semibold transition-colors ${
                    micListenOn
                      ? 'border-amber-500 bg-amber-500 text-white'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                  }`}
                >
                  {micListenOn ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {micListenOn ? tx.scalesExtras.micListenStop : tx.scalesExtras.micListenStart}
                </button>
                <button
                  type="button"
                  onClick={() => setIsDemoPlaying((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-semibold text-white transition-colors ${
                    isDemoPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {isDemoPlaying ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      {t.scales.mod1Stop}
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {t.scales.mod1Start}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Module 2: Diatonic Thirds + Finger Rolling */}
          {activeModule === 'thirds' && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900/70">
              <div className="max-w-xl space-y-1">
                <div className="text-[14px] font-bold text-zinc-900 dark:text-zinc-100">
                  {t.scales.mod2Title(Math.round(phaseDurationsSec[1] / 60))}
                </div>
                <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {t.scales.mod2Desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDemoPlaying((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-semibold text-white transition-colors ${
                  isDemoPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isDemoPlaying ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    {t.scales.mod2Stop}
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {t.scales.mod2Start}
                  </>
                )}
              </button>
            </div>
          )}

          {/* Module 3: Blind Transposition Quiz */}
          {activeModule === 'blind' && (
            <div className="space-y-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900/70">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-bold text-zinc-900 dark:text-zinc-100">
                    {t.scales.mod3Title(Math.round(phaseDurationsSec[2] / 60))}
                  </div>
                  <p className="mt-0.5 text-[13px] text-zinc-600 dark:text-zinc-400">
                    {t.scales.mod3Desc}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRollBlindQuiz}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                  >
                    <Dices className="h-4 w-4" />
                    {t.scales.mod3Roll}
                  </button>
                  {quizTarget && !quizTarget.revealed && (
                    <button
                      type="button"
                      onClick={handleRevealBlindQuiz}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-amber-600"
                    >
                      <Eye className="h-4 w-4" />
                      {t.scales.mod3Reveal}
                    </button>
                  )}
                </div>
              </div>

              {quizTarget && quizKeyObj && quizShapeObj && quizShapeText && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-[#141417]">
                  <div>
                    <div className="text-[12px] text-zinc-500 dark:text-zinc-400">
                      {t.scales.mod3QuizLabel}
                    </div>
                    <div className="mt-0.5 text-[18px] font-extrabold text-zinc-900 dark:text-zinc-50">
                      {formatScaleKeyLabel(quizKeyObj.majorName, quizKeyObj.relativeMinorName)} ·{' '}
                      {quizShapeText.name} ({t.scales.cagedShapeTag(quizShapeObj.cagedLetter)})
                    </div>
                  </div>
                  <div className="text-[13px] font-medium">
                    {quizTarget.revealed ? (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        {t.scales.mod3Revealed(boxData.minFret, boxData.maxFret)}
                      </span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-400">
                        {t.scales.mod3Hint(quizShapeText.startDegreeLabel)}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Module 4: Ambient Drone Pad OR Live Harmony Backing Track × Chord-Tone Targeting */}
          {activeModule === 'improv' && (
            <div className="space-y-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-900/70">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-xl space-y-1">
                  <div className="text-[14px] font-bold text-zinc-900 dark:text-zinc-100">
                    {t.scales.mod4Title(Math.round(phaseDurationsSec[3] / 60))}
                  </div>
                  <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {t.scales.mod4Desc(keyInfo.majorName, keyInfo.relativeMinorName)}
                  </p>
                </div>

                {/* Backing Mode Switch: Drone Pad vs Live Chord Progression */}
                <div className="inline-flex items-center rounded-xl bg-zinc-200/75 p-0.5 text-[12px] dark:bg-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      setBackingMode('progression');
                      setDroneOn(false);
                    }}
                    className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                      backingMode === 'progression'
                        ? 'bg-white text-emerald-700 shadow-2xs dark:bg-zinc-900 dark:text-emerald-300'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {tx.scalesExtras.modeProgression}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBackingMode('drone');
                      setBackingPlaying(false);
                    }}
                    className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                      backingMode === 'drone'
                        ? 'bg-white text-violet-700 shadow-2xs dark:bg-zinc-900 dark:text-violet-300'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {tx.scalesExtras.modeDrone}
                  </button>
                </div>
              </div>

              {backingMode === 'progression' ? (
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
                  <select
                    value={backingSource}
                    onChange={(e) => {
                      setBackingSource(e.target.value as BackingSource);
                      setBackingChordIdx(0);
                    }}
                    className="min-w-[220px] flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-[12px] font-semibold text-zinc-800 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                  >
                    <option value="pop">{tx.scalesExtras.backingSourcePop}</option>
                    <option value="jazz">{tx.scalesExtras.backingSourceJazz}</option>
                    <option value="blues">{tx.scalesExtras.backingSourceBlues}</option>
                    <option value="minor">{tx.scalesExtras.backingSourceMinor}</option>
                    {progressionSlots.length > 0 && (
                      <option value="synced">★ {tx.scalesExtras.backingSourceSynced}</option>
                    )}
                  </select>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDroneOn(false);
                        setBackingPlaying((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-semibold text-white transition-colors ${
                        backingPlaying
                          ? 'bg-rose-600 hover:bg-rose-700'
                          : 'bg-amber-600 hover:bg-amber-700'
                      }`}
                    >
                      {backingPlaying ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" />
                          {tx.scalesExtras.stopBacking}
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
                          {tx.scalesExtras.startBacking}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsDemoPlaying((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-semibold text-white transition-colors ${
                        isDemoPlaying
                          ? 'bg-rose-600 hover:bg-rose-700'
                          : 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400'
                      }`}
                    >
                      {isDemoPlaying ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" />
                          {t.scales.mod4StopLick}
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                          {t.scales.mod4StartLick}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setDroneOn((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                      droneOn
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <Radio className="h-4 w-4" />
                    {droneOn ? t.scales.mod4StopDrone : t.scales.mod4StartDrone}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsDemoPlaying((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-semibold text-white transition-colors ${
                      isDemoPlaying
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400'
                    }`}
                  >
                    {isDemoPlaying ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        {t.scales.mod4StopLick}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                        {t.scales.mod4StartLick}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mic Wait-for-Note Live Status Pill */}
          {(micListenOn || micError) && (
            <div
              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-[12px] font-semibold ${
                micError
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                  : micMatchedFlash
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'border-amber-300 bg-amber-50/80 text-amber-800 dark:border-amber-600/60 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              <span>
                {micError
                  ? micError
                  : micMatchedFlash
                    ? `✓ ${tx.scalesExtras.micMatched}`
                    : waitTargetStep
                      ? tx.scalesExtras.micTargetPrompt(
                          `${pcToNoteName(waitTargetStep.note.pc, keyInfo.preferFlats)} (${stringIdxToNumber(waitTargetStep.note.stringIdx)}弦${waitTargetStep.note.fret}品)`
                        )
                      : tx.scalesExtras.micListenStart}
              </span>
              {micListenOn && (
                <button
                  type="button"
                  onClick={() => void handleToggleMicListen()}
                  className="rounded-lg bg-white/80 px-2 py-0.5 text-[11px] text-zinc-700 hover:bg-white dark:bg-zinc-900 dark:text-zinc-200"
                >
                  {tx.scalesExtras.micListenStop}
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Right 4-Column 15-Minute Practice Cockpit */}
      <aside className="flex flex-col space-y-4 lg:col-span-4">
        {/* Live Alternate Picking Monitor (Theme-Matched Light Slate / Dark Carbon) */}
        <section className="space-y-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
              {t.scales.pickingMonitorHeading}
            </h2>
            {droneOn && (
              <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 px-2 py-0.5 text-[12px] font-semibold text-violet-800 dark:bg-violet-950/70 dark:text-violet-300">
                <Radio className="h-3 w-3" />
                {t.scales.padActive}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50 px-4 py-4 text-slate-900 dark:border-zinc-800 dark:bg-[#19181f] dark:text-zinc-100">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-xl text-[26px] font-extrabold transition-colors ${
                  activeStep
                    ? activeStep.pickDir === 'D'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-sky-600 text-white'
                    : beatFlash
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-200/80 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                {activeStep ? (activeStep.pickDir === 'D' ? '↓' : '↑') : '↓↑'}
              </div>
              <div>
                <div className="text-[13px] text-slate-500 dark:text-zinc-400">
                  {activeStep
                    ? activeStep.pickDir === 'D'
                      ? t.scales.downstroke
                      : t.scales.upstroke
                    : t.scales.waitingHint}
                </div>
                <div className="mt-0.5 flex items-baseline gap-2 tabular-nums">
                  <span className="text-[22px] font-bold">
                    {activeStep
                      ? `${pcToSolfege(activeStep.note.pc, majorRootPc, keyInfo.preferFlats)} · ${pcToNoteName(
                          activeStep.note.pc,
                          keyInfo.preferFlats
                        )}`
                      : `${keyInfo.majorName} / ${keyInfo.relativeMinorName}`}
                  </span>
                </div>
                {activeStep && (
                  <div className="text-[12px] tabular-nums text-slate-500 dark:text-zinc-400">
                    {t.scales.stringFretTag(
                      stringIdxToNumber(activeStep.note.stringIdx),
                      activeStep.note.fret,
                      getStepTag(activeStep.stepTagKey)
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {activeStep?.isFingerRoll && (
            <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[13px] font-bold text-amber-900 ring-1 ring-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-700/60">
              <Zap className="h-4 w-4 shrink-0 fill-amber-500 text-amber-600 dark:text-amber-400" />
              {t.scales.fingerRollAlert}
            </div>
          )}

          {/* Speed, Subdivision & Metronome-only Controls */}
          <div className="space-y-3 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
                {t.scales.speed}
              </span>
              <input
                type="range"
                aria-label={t.scales.scaleBpmAria}
                min={45}
                max={150}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="h-2 min-w-0 flex-1 cursor-pointer accent-emerald-600 dark:accent-emerald-400"
              />
              <span className="min-w-[66px] text-right text-[14px] font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                {bpm} BPM
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
                <button
                  type="button"
                  onClick={() => setSubdivision('quarter')}
                  className={`rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                    subdivision === 'quarter'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.scales.quarterNote}
                </button>
                <button
                  type="button"
                  onClick={() => setSubdivision('eighth')}
                  className={`rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                    subdivision === 'eighth'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.scales.eighthNote}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMetronomeOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  metronomeOnly
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                {t.scales.metronomeOnly}
              </button>
            </div>
          </div>
        </section>

        {/* Customizable 4-Phase SVG Ring Practice Timer */}
        <section className="space-y-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
              {t.scales.timerHeading(totalConfiguredMins)}
            </h2>
            <span className="shrink-0 text-[12px] font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
              {t.scales.totalProgress(Math.round(totalRatio * 100))}
            </span>
          </div>

          {/* Total Duration Presets + Custom Toggle */}
          <div className="grid grid-cols-5 gap-1 rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
            {(['10m', '15m', '20m', '30m', 'custom'] as const).map((preset) => {
              const active = timerPreset === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 py-1 text-[12px] font-semibold tabular-nums transition-colors ${
                    active
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {preset === 'custom' ? (
                    <>
                      <SlidersHorizontal className="h-3 w-3 shrink-0" />
                      <span className="truncate">{t.scales.timerPresetCustom}</span>
                    </>
                  ) : (
                    preset
                  )}
                </button>
              );
            })}
          </div>

          {/* Collapsible Custom Per-Module Time Allocation Panel */}
          {customEditorOpen && (
            <div className="space-y-2.5 rounded-xl border border-zinc-200/90 bg-zinc-50/85 p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                {t.scales.timerCustomHint}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PRACTICE_PHASES_15MIN.map((ph, idx) => {
                  const phText = getPracticePhaseText(ph.id);
                  const val = customMins[idx];
                  return (
                    <div
                      key={ph.id}
                      className="flex items-center justify-between gap-1.5 rounded-lg border border-zinc-200/80 bg-white px-2.5 py-1.5 dark:border-zinc-800 dark:bg-[#141417]"
                    >
                      <span className="truncate text-[12px] font-medium text-zinc-700 dark:text-zinc-300">
                        {phText.shortName}
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleAdjustCustomMin(idx, -1)}
                          disabled={val <= 0}
                          aria-label={`-1m ${phText.shortName}`}
                          className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-100 text-zinc-700 transition-colors hover:bg-zinc-200 disabled:opacity-35 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span
                          className={`min-w-[30px] text-center text-[12px] font-bold tabular-nums ${
                            val === 0
                              ? 'text-zinc-400 dark:text-zinc-500'
                              : 'text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          {val === 0 ? t.scales.timerSkipped : `${val}m`}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustCustomMin(idx, 1)}
                          disabled={val >= 30}
                          aria-label={`+1m ${phText.shortName}`}
                          className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-100 text-zinc-700 transition-colors hover:bg-zinc-200 disabled:opacity-35 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] font-medium text-zinc-600 dark:text-zinc-400">
                <input
                  type="checkbox"
                  checked={autoAdvance}
                  onChange={(e) => setAutoAdvance(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-emerald-600 dark:accent-emerald-400"
                />
                {t.scales.timerAutoAdvance}
              </label>
            </div>
          )}

          {/* Main Countdown Ring (tracks current phase accurately) + Actions */}
          <div className="flex items-center gap-4">
            <div className="relative h-28 w-28 shrink-0">
              <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
                <circle
                  cx={56}
                  cy={56}
                  r={ringR}
                  fill="none"
                  className="stroke-zinc-100 dark:stroke-zinc-800"
                  strokeWidth={9}
                />
                <circle
                  cx={56}
                  cy={56}
                  r={ringR}
                  fill="none"
                  className={`transition-[stroke-dashoffset] duration-300 ${
                    allPhasesDone
                      ? 'stroke-emerald-500 dark:stroke-emerald-400'
                      : 'stroke-emerald-600 dark:stroke-emerald-400'
                  }`}
                  strokeWidth={9}
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringC * (1 - currentPhaseRatio)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[20px] font-extrabold tabular-nums text-zinc-900 dark:text-zinc-50">
                  {formatTimer(currentPhaseRemainingSec)}
                </span>
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {currentPhaseDurationSec > 0
                    ? `${Math.round(currentPhaseDurationSec / 60)}m ${currentPhaseText.shortName}`
                    : t.scales.timerSkipped}
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div>
                <div className="truncate text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                  {currentPhaseText.label}
                </div>
                <div className="mt-0.5 text-[12px] tabular-nums">
                  {allPhasesDone ? (
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      ✓ {t.scales.timerCompleted}
                    </span>
                  ) : (
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {t.scales.timerTotalRemaining(formatTimer(totalRemainingSec))}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleTimer}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-white transition-colors ${
                    timerRunning
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400'
                  }`}
                >
                  {timerRunning ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      {t.scales.pause}
                    </>
                  ) : allPhasesDone ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" />
                      {t.scales.restartTimer}
                    </>
                  ) : isCurrentPhaseMidway ? (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {t.scales.resumeTimer}
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {t.scales.startTimer}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAddOneMinute}
                  title={t.scales.addOneMinTitle}
                  className="inline-flex h-9 items-center justify-center rounded-xl border border-zinc-200 bg-white px-2.5 text-[12px] font-semibold tabular-nums text-zinc-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                >
                  +1m
                </button>
                <button
                  type="button"
                  onClick={handleResetTimer}
                  title={t.scales.resetTimerTitle}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 4-Phase Status Pills with Per-Phase Completion & Mini Progress Bar */}
          <div className="grid grid-cols-4 gap-1.5">
            {PRACTICE_PHASES_15MIN.map((ph, idx) => {
              const dur = phaseDurationsSec[idx];
              const rem = phaseRemainingSecs[idx];
              const isSkipped = dur === 0;
              const isDone = dur > 0 && rem === 0;
              const isActive = idx === phaseIdx;
              const phPct = dur > 0 ? Math.min(100, Math.round(((dur - rem) / dur) * 100)) : 0;
              const phText = getPracticePhaseText(ph.id);

              return (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => handleSelectPhase(idx)}
                  className={`relative overflow-hidden rounded-lg px-1.5 py-1.5 text-[12px] font-semibold transition-colors ${
                    isActive
                      ? 'border border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-600/70 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : isDone
                        ? 'bg-emerald-50/80 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/45 dark:text-emerald-300 dark:hover:bg-emerald-950'
                        : isSkipped
                          ? 'bg-zinc-100/60 text-zinc-400 line-through hover:bg-zinc-100 dark:bg-zinc-800/40 dark:text-zinc-500'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="inline-flex items-center justify-center gap-0.5 truncate">
                    {isDone && <Check className="h-3 w-3 shrink-0" />}
                    <span className="truncate">
                      {isSkipped
                        ? phText.shortName
                        : `${Math.round(dur / 60)}m ${phText.shortName}`}
                    </span>
                  </span>
                  {!isSkipped && phPct > 0 && (
                    <span
                      className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-emerald-500/80 transition-[width] duration-300 dark:bg-emerald-400/80"
                      style={{ width: `${phPct}%` }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Active CAGED Shape Memory Card (Bottom-aligned with left column; 3 tinted blocks evenly fill height with crisp fixed gaps) */}
        <section className="flex flex-1 flex-col space-y-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
              {t.scales.memoryCardTitle(shapeText.name)}
            </h2>
            <span className="shrink-0 text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
              {t.scales.memoryCardCaged(shapeDef.cagedLetter)}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-2.5 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
            <div className="flex flex-1 flex-col justify-center rounded-xl bg-rose-50/70 p-3 dark:bg-rose-950/35">
              <div>
                <span className="font-semibold text-rose-800 dark:text-rose-300">
                  {t.scales.rootAnchorsLabel}
                </span>
                {shapeText.memoryCard.rootAnchors}
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-center rounded-xl bg-amber-50/70 p-3 dark:bg-amber-950/35">
              <div>
                <span className="font-semibold text-amber-800 dark:text-amber-300">
                  {t.scales.minorCenterLabel}
                </span>
                {shapeText.memoryCard.minorCenter}
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-center rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900/70">
              <div>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.scales.handStrengthLabel}
                </span>
                {shapeText.memoryCard.handStrength}
              </div>
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
}

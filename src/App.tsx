import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AnnotationMode,
  CagedShapeId,
  HarmonicFunction,
  PickingRule,
  ProgressionSlot,
  SavedPlaylist,
  ScaleType,
  SpeedTrainerConfig,
  ThemePreference,
  VoicingStrategy,
  WorkspaceTab,
} from './types';
import { CHORD_DB } from './data/chords';
import {
  BUILT_IN_PLAYLISTS,
  inferChordDegreeInKey,
  KEY_MODE_DB,
  PROGRESSION_TEMPLATES,
  SAFE_MAX_PROGRESSION_SLOTS,
} from './data/keysAndModes';
import { shouldUseFlatsForConcertKey } from './data/musicTheory';
import { RHYTHM_PATTERNS } from './data/rhythms';
import { audioEngine } from './engine/audioEngine';
import { analyzeTransition, optimizeProgressionCircularDP } from './engine/kinematics';
import { loadAndRegisterCustomChords } from './engine/chordIdentifier';
import {
  buildHalfBarTimeline,
  computeSwungStepDuration,
  useWakeLock,
} from './engine/practiceHelpers';
import { decodeShareHash, encodeShareHash } from './engine/shareCodec';
import {
  getLocalDateKey,
  loadPracticeStats,
  recordPracticeTick,
  subscribePracticeStats,
} from './engine/practiceTracker';
import { HeaderBar } from './components/HeaderBar';
import { CapoPanel } from './components/CapoPanel';
import { ProgressionView } from './components/ProgressionView';
import { PairView } from './components/PairView';
import { DynamicFretboard } from './components/DynamicFretboard';
import { BreakdownPanel } from './components/BreakdownPanel';
import { RhythmTrainer } from './components/RhythmTrainer';
import { MobileNavDock } from './components/MobileNavDock';
import { PrintableSheet } from './components/PrintableSheet';
import { useI18n } from './i18n/context';

// Lazy-load heavy workspaces & studio modals to eliminate monolithic bundle warning
const RhythmLab = lazy(() =>
  import('./components/RhythmLab').then((m) => ({ default: m.RhythmLab }))
);
const SpiderTrainer = lazy(() =>
  import('./components/SpiderTrainer').then((m) => ({ default: m.SpiderTrainer }))
);
const ScalesStudio = lazy(() =>
  import('./components/ScalesStudio').then((m) => ({ default: m.ScalesStudio }))
);
const TunerModal = lazy(() =>
  import('./components/TunerModal').then((m) => ({ default: m.TunerModal }))
);
const CustomChordModal = lazy(() =>
  import('./components/CustomChordModal').then((m) => ({ default: m.CustomChordModal }))
);
const PracticeStatsModal = lazy(() =>
  import('./components/PracticeStatsModal').then((m) => ({ default: m.PracticeStatsModal }))
);
const ShortcutsModal = lazy(() =>
  import('./components/ShortcutsModal').then((m) => ({ default: m.ShortcutsModal }))
);

// Hydrate any user-saved custom chords into CHORD_DB before initial render
loadAndRegisterCustomChords();

const STORAGE_KEY_PLAYLISTS = 'guitar-studio:playlists:v1';
const STORAGE_KEY_THEME = 'guitar-studio:theme:v1';

const FAVICON_LIGHT =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect x='1' y='1' width='62' height='62' rx='14' fill='%23f6efe3' stroke='%23ded4c2' stroke-width='2'/%3E%3Cpath d='M16 20h32M16 32h32M16 44h32' stroke='%23b5a690' stroke-width='2.5' stroke-linecap='round'/%3E%3Ccircle cx='24' cy='20' r='5' fill='%23059669'/%3E%3Ccircle cx='40' cy='32' r='5' fill='%232563eb'/%3E%3Ccircle cx='32' cy='44' r='5' fill='%23d97706'/%3E%3C/svg%3E";

const FAVICON_DARK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2318181b'/%3E%3Cpath d='M16 20h32M16 32h32M16 44h32' stroke='%2352525b' stroke-width='2.5' stroke-linecap='round'/%3E%3Ccircle cx='24' cy='20' r='5' fill='%2310b981'/%3E%3Ccircle cx='40' cy='32' r='5' fill='%233b82f6'/%3E%3Ccircle cx='32' cy='44' r='5' fill='%23f59e0b'/%3E%3C/svg%3E";

function loadThemePreference(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_THEME);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // Ignore storage errors
  }
  return 'system';
}

function saveThemePreference(pref: ThemePreference): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_THEME, pref);
  } catch {
    // Ignore storage errors
  }
}

function loadUserPlaylists(): SavedPlaylist[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PLAYLISTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedPlaylist =>
        Boolean(item && typeof item.id === 'string' && Array.isArray(item.slots))
    );
  } catch {
    return [];
  }
}

function saveUserPlaylists(list: SavedPlaylist[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_PLAYLISTS, JSON.stringify(list));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function buildSlotsFromTemplate(keyId: string, templateId: string): ProgressionSlot[] {
  const keyDef = KEY_MODE_DB[keyId] ?? KEY_MODE_DB.C;
  const tpl =
    PROGRESSION_TEMPLATES.find((t) => t.id === templateId && t.mode === keyDef.mode) ??
    PROGRESSION_TEMPLATES.find((t) => t.mode === keyDef.mode)!;

  return tpl.build(keyDef.id).map((item, idx) => {
    const inferred = inferChordDegreeInKey(item.chordId, keyDef);
    return {
      uid: `slot-${keyDef.id}-${idx}-${item.chordId}-${Math.random().toString(36).slice(2, 6)}`,
      chordId: item.chordId,
      voicingIdx: 0,
      degree: item.degree || inferred.degree,
      func: inferred.func,
    };
  });
}

export function App() {
  const { t } = useI18n();
  // Theme Preference State (System / Light / Dark)
  const [themePreference, setThemePreference] = useState<ThemePreference>(() =>
    loadThemePreference()
  );
  const [resolvedDark, setResolvedDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const pref = loadThemePreference();
    return (
      pref === 'dark' ||
      (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    );
  });

  useEffect(() => {
    saveThemePreference(themePreference);
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark =
        themePreference === 'dark' ||
        (themePreference === 'system' && mq.matches);
      root.classList.toggle('dark', isDark);
      setResolvedDark(isDark);
      const fav = document.getElementById('app-favicon') as HTMLLinkElement | null;
      if (fav) {
        fav.href = isDark ? FAVICON_DARK : FAVICON_LIGHT;
      }
    };

    applyTheme();
    if (themePreference === 'system') {
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [themePreference]);

  // Global Navigation, Stage Mode & Studio Modal State
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('progression');
  const [annotationMode, setAnnotationMode] = useState<AnnotationMode>('finger');
  const [stageMode, setStageMode] = useState<boolean>(false);
  const [tunerOpen, setTunerOpen] = useState<boolean>(false);
  const [customChordOpen, setCustomChordOpen] = useState<boolean>(false);
  const [statsOpen, setStatsOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [voicingStrategy, setVoicingStrategy] = useState<VoicingStrategy>('smooth');

  // Active playback tracking from child workspaces (for Wake Lock & Practice Stats)
  const [childPlayback, setChildPlayback] = useState<{ active: boolean; bpm: number }>({
    active: false,
    bpm: 84,
  });
  const [todayPracticeMins, setTodayPracticeMins] = useState<number>(() => {
    const s = loadPracticeStats();
    return Math.round((s.byDate[getLocalDateKey()] ?? 0) / 60);
  });

  useEffect(() => {
    return subscribePracticeStats((s) => {
      setTodayPracticeMins(Math.round((s.byDate[getLocalDateKey()] ?? 0) / 60));
    });
  }, []);

  // Key & Capo State (shared between Progression & Pair workspaces)
  const [keyId, setKeyId] = useState<string>('C');
  const [capoFret, setCapoFret] = useState<number>(0);

  // Progression Workspace State
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('maj-15764');
  const [progressionOrigin, setProgressionOrigin] = useState<'template' | 'custom' | 'playlist'>('template');
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [slots, setSlots] = useState<ProgressionSlot[]>(() =>
    buildSlotsFromTemplate('C', 'maj-15764')
  );
  const [activeBridgeIdx, setActiveBridgeIdx] = useState<number>(0);
  const [userPlaylists, setUserPlaylists] = useState<SavedPlaylist[]>(() => loadUserPlaylists());

  // Pair Workspace State
  const [pairFromChordId, setPairFromChordId] = useState<string>('D');
  const [pairFromVoicingIdx, setPairFromVoicingIdx] = useState<number>(1);
  const [pairToChordId, setPairToChordId] = useState<string>('Dm');
  const [pairToVoicingIdx, setPairToVoicingIdx] = useState<number>(1);

  // Dynamic Fretboard Animation State
  const [progress, setProgress] = useState<number>(0);
  const [slowMotion, setSlowMotion] = useState<boolean>(false);
  const [isAnimatingOnce, setIsAnimatingOnce] = useState<boolean>(false);
  const [isPlayingSequence, setIsPlayingSequence] = useState<boolean>(false);
  const [activeStrings, setActiveStrings] = useState<number[]>([]);

  // Rhythm Trainer & Speed Trainer State
  const [patternId, setPatternId] = useState<string>('folk-universal');
  const [pickingRule, setPickingRule] = useState<PickingRule>('economy');
  const [rhythmLabInitCategory, setRhythmLabInitCategory] = useState<'strum' | 'pluck' | null>(null);
  const [rhythmLabInitPatternId, setRhythmLabInitPatternId] = useState<string | null>(null);
  const [rhythmLabInitChordSource, setRhythmLabInitChordSource] = useState<
    'template' | 'queue' | 'pair'
  >('template');
  const [rhythmLabInitQueueSelection, setRhythmLabInitQueueSelection] =
    useState<string>('__live_queue__');
  const [bpm, setBpm] = useState<number>(84);
  const [metronomeOn, setMetronomeOn] = useState<boolean>(true);
  const [countInEnabled, setCountInEnabled] = useState<boolean>(false);
  const [countInBeat, setCountInBeat] = useState<number | null>(null);
  const [swingRatio, setSwingRatio] = useState<number>(0.5);
  const [isLoopPlaying, setIsLoopPlaying] = useState<boolean>(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [playingSlotIdx, setPlayingSlotIdx] = useState<number | null>(null);
  const [prepWarning, setPrepWarning] = useState<boolean>(false);
  const [completedLoops, setCompletedLoops] = useState<number>(0);
  const [speedConfig, setSpeedConfig] = useState<SpeedTrainerConfig>({
    enabled: false,
    startBpm: 72,
    targetBpm: 112,
    everyLoops: 2,
    increment: 6,
  });

  // Preserved Scales Workspace selections (audio/timers stay strictly isolated inside ScalesStudio)
  const [scaleMajorRootPc, setScaleMajorRootPc] = useState<number>(0);
  const [scaleShapeId, setScaleShapeId] = useState<CagedShapeId>('mi');
  const [scaleType, setScaleType] = useState<ScaleType>('major');

  // Animation RAF & Timer Refs
  const animRafRef = useRef<number | null>(null);
  const singleAnimTimeoutRef = useRef<number | null>(null);
  const sequenceRunIdRef = useRef<number>(0);
  const stringGlowTimeoutRef = useRef<number | null>(null);

  const keyDef = KEY_MODE_DB[keyId] ?? KEY_MODE_DB.C;
  const preferFlatsConcert = shouldUseFlatsForConcertKey(
    keyDef.tonicPc + capoFret,
    keyDef.mode
  );

  // Circular DP optimization for the current progression (strategy-aware)
  const dpResult = useMemo(
    () => optimizeProgressionCircularDP(slots, voicingStrategy),
    [slots, voicingStrategy]
  );

  // Hydrate shared state from URL hash (#gs=...) on initial load
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash.startsWith('#gs=')) return;
    const shared = decodeShareHash(window.location.hash);
    if (!shared) return;
    const validKey = KEY_MODE_DB[shared.keyId] ? shared.keyId : 'C';
    const kd = KEY_MODE_DB[validKey];
    setKeyId(validKey);
    setCapoFret(Math.max(0, Math.min(9, shared.capo || 0)));
    setBpm(Math.max(45, Math.min(180, shared.bpm || 84)));
    if (RHYTHM_PATTERNS.some((p) => p.id === shared.pat)) {
      setPatternId(shared.pat);
    }
    const hydratedSlots: ProgressionSlot[] = shared.slots
      .filter(([cid]) => Boolean(CHORD_DB[cid]))
      .map(([cid, vIdx, dur], i) => {
        const inferred = inferChordDegreeInKey(cid, kd);
        return {
          uid: `shared-${i}-${cid}-${Date.now()}`,
          chordId: cid,
          voicingIdx: Math.max(0, vIdx || 0),
          degree: inferred.degree,
          func: inferred.func,
          durationBars: dur === 0.5 ? 0.5 : 1,
        };
      });
    if (hydratedSlots.length >= 2) {
      setSlots(hydratedSlots);
      setProgressionOrigin('custom');
    }
    if (shared.pair && CHORD_DB[shared.pair[0]] && CHORD_DB[shared.pair[2]]) {
      setPairFromChordId(shared.pair[0]);
      setPairFromVoicingIdx(shared.pair[1] || 0);
      setPairToChordId(shared.pair[2]);
      setPairToVoicingIdx(shared.pair[3] || 0);
    }
    if (shared.tab) {
      setActiveTab(shared.tab);
    }
  }, []);

  const anyPracticeActive = isLoopPlaying || isPlayingSequence || childPlayback.active;
  const wakeLockActive = useWakeLock(anyPracticeActive);

  // Passively record active practice time & peak BPM every 5s
  useEffect(() => {
    if (!anyPracticeActive) return;
    const id = window.setInterval(() => {
      const activeBpm =
        activeTab === 'progression' || activeTab === 'pair' ? bpm : childPlayback.bpm;
      recordPracticeTick(activeTab, 5, activeBpm);
    }, 5000);
    return () => window.clearInterval(id);
  }, [anyPracticeActive, activeTab, bpm, childPlayback.bpm]);

  // Determine active From/To chord & voicing displayed on DynamicFretboard + BreakdownPanel
  const safeBridgeIdx = slots.length > 0 ? Math.min(activeBridgeIdx, slots.length - 1) : 0;

  const activePair = useMemo(() => {
    if (activeTab === 'pair') {
      const fc = CHORD_DB[pairFromChordId] ?? CHORD_DB.D;
      const tc = CHORD_DB[pairToChordId] ?? CHORD_DB.Dm;
      const fv = fc.voicings[pairFromVoicingIdx] ?? fc.voicings[0];
      const tv = tc.voicings[pairToVoicingIdx] ?? tc.voicings[0];
      return { fromChord: fc, fromVoicing: fv, toChord: tc, toVoicing: tv };
    }

    const fromSlot = slots[safeBridgeIdx] ?? slots[0];
    const toSlot = slots[(safeBridgeIdx + 1) % slots.length] ?? fromSlot;
    const fc = CHORD_DB[fromSlot?.chordId] ?? CHORD_DB.C;
    const tc = CHORD_DB[toSlot?.chordId] ?? CHORD_DB.G;
    const fv = fc.voicings[fromSlot?.voicingIdx ?? 0] ?? fc.voicings[0];
    const tv = tc.voicings[toSlot?.voicingIdx ?? 0] ?? tc.voicings[0];
    return { fromChord: fc, fromVoicing: fv, toChord: tc, toVoicing: tv };
  }, [
    activeTab,
    pairFromChordId,
    pairFromVoicingIdx,
    pairToChordId,
    pairToVoicingIdx,
    slots,
    safeBridgeIdx,
  ]);

  const activeAnalysis = useMemo(
    () => analyzeTransition(activePair.fromVoicing, activePair.toVoicing),
    [activePair.fromVoicing, activePair.toVoicing]
  );

  const cancelRafOnly = useCallback(() => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  const cancelSingleAnim = useCallback(() => {
    cancelRafOnly();
    if (singleAnimTimeoutRef.current !== null) {
      window.clearTimeout(singleAnimTimeoutRef.current);
      singleAnimTimeoutRef.current = null;
    }
    sequenceRunIdRef.current += 1;
    setIsAnimatingOnce(false);
    setIsPlayingSequence(false);
  }, [cancelRafOnly]);

  const triggerSmoothTransition = useCallback(
    (fromVal: number, toVal: number, durationMs: number, onComplete?: () => void) => {
      cancelRafOnly();
      const startTime = performance.now();
      const stepFrame = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        setProgress(fromVal + (toVal - fromVal) * t);
        if (t < 1) {
          animRafRef.current = window.requestAnimationFrame(stepFrame);
        } else {
          animRafRef.current = null;
          onComplete?.();
        }
      };
      animRafRef.current = window.requestAnimationFrame(stepFrame);
    },
    [cancelRafOnly]
  );

  const flashStrings = useCallback((strings: number[]) => {
    if (stringGlowTimeoutRef.current !== null) {
      window.clearTimeout(stringGlowTimeoutRef.current);
    }
    setActiveStrings(strings);
    stringGlowTimeoutRef.current = window.setTimeout(() => {
      setActiveStrings([]);
    }, 220);
  }, []);

  // Stop all playback cleanly when switching Workspace Tab (Audio State Isolation)
  const stopLoopPlayback = useCallback(() => {
    setIsLoopPlaying(false);
    setCountInBeat(null);
    setPlayingSlotIdx(null);
    setPrepWarning(false);
    setCurrentStepIdx(0);
    setActiveStrings([]);
    cancelSingleAnim();
  }, [cancelSingleAnim]);

  const resolveRhythmLabChordInit = (fromTab: WorkspaceTab) => {
    if (fromTab === 'pair') {
      setRhythmLabInitChordSource('pair');
      return;
    }
    if (fromTab === 'progression') {
      if (progressionOrigin === 'playlist' && activePlaylistId) {
        setRhythmLabInitChordSource('queue');
        setRhythmLabInitQueueSelection(`pl:${activePlaylistId}`);
        return;
      }
      if (progressionOrigin === 'custom') {
        setRhythmLabInitChordSource('queue');
        setRhythmLabInitQueueSelection('__live_queue__');
        return;
      }
    }
    setRhythmLabInitChordSource('template');
  };

  const handleTabChange = (nextTab: WorkspaceTab) => {
    if (nextTab === activeTab) return;
    stopLoopPlayback();
    audioEngine.stopDronePad(true);
    setProgress(0);
    setRhythmLabInitCategory(null);
    setRhythmLabInitPatternId(null);
    if (nextTab === 'rhythm-lab') {
      resolveRhythmLabChordInit(activeTab);
    }
    setActiveTab(nextTab);
  };

  const handleOpenRhythmLabFromTrainer = (category?: 'strum' | 'pluck') => {
    stopLoopPlayback();
    audioEngine.stopDronePad(true);
    setProgress(0);
    setRhythmLabInitCategory(category ?? null);
    setRhythmLabInitPatternId(patternId);
    resolveRhythmLabChordInit(activeTab);
    setActiveTab('rhythm-lab');
  };

  // Single-shot transition demonstration (current chord pair)
  const handlePlayOnce = () => {
    stopLoopPlayback();
    const runId = ++sequenceRunIdRef.current;
    setIsAnimatingOnce(true);
    setProgress(0);
    const struckFrom = audioEngine.strumChord(activePair.fromVoicing, capoFret, {
      direction: 'D',
      accent: true,
    });
    flashStrings(struckFrom);
    const duration = slowMotion ? 1900 : 950;
    singleAnimTimeoutRef.current = window.setTimeout(() => {
      if (sequenceRunIdRef.current !== runId) return;
      triggerSmoothTransition(0, 1, duration, () => {
        if (sequenceRunIdRef.current !== runId) return;
        setIsAnimatingOnce(false);
        const struckTo = audioEngine.strumChord(activePair.toVoicing, capoFret, {
          direction: 'D',
          accent: true,
        });
        flashStrings(struckTo);
      });
    }, 280);
  };

  // Single-shot full progression sequence demonstration (plays slots[0] -> ... -> slots[n-1] once)
  const handlePlaySequenceOnce = () => {
    if (isPlayingSequence) {
      stopLoopPlayback();
      return;
    }
    if (slots.length < 2) {
      handlePlayOnce();
      return;
    }
    stopLoopPlayback();
    const runId = ++sequenceRunIdRef.current;
    const snapshot = slots.map((s) => {
      const ch = CHORD_DB[s.chordId] ?? CHORD_DB.C;
      return ch.voicings[s.voicingIdx] ?? ch.voicings[0];
    });
    const currentCapo = capoFret;
    setIsPlayingSequence(true);

    const runBridge = (bridgeIdx: number) => {
      if (sequenceRunIdRef.current !== runId) return;
      const fromVoicing = snapshot[bridgeIdx];
      const toVoicing = snapshot[bridgeIdx + 1];
      setActiveBridgeIdx(bridgeIdx);
      setProgress(0);

      const startTransition = () => {
        if (sequenceRunIdRef.current !== runId) return;
        const transMs = liveRefs.current.slowMotion ? 1700 : 900;
        triggerSmoothTransition(0, 1, transMs, () => {
          if (sequenceRunIdRef.current !== runId) return;
          const nextSlotIdx = bridgeIdx + 1;
          setPlayingSlotIdx(nextSlotIdx);
          const struckTo = audioEngine.strumChord(toVoicing, currentCapo, {
            direction: 'D',
            accent: true,
          });
          flashStrings(struckTo);

          if (nextSlotIdx < snapshot.length - 1) {
            const holdMs = liveRefs.current.slowMotion ? 560 : 340;
            singleAnimTimeoutRef.current = window.setTimeout(() => {
              runBridge(nextSlotIdx);
            }, holdMs);
          } else {
            const finishMs = liveRefs.current.slowMotion ? 680 : 480;
            singleAnimTimeoutRef.current = window.setTimeout(() => {
              if (sequenceRunIdRef.current !== runId) return;
              setIsPlayingSequence(false);
              setPlayingSlotIdx(null);
            }, finishMs);
          }
        });
      };

      if (bridgeIdx === 0) {
        setPlayingSlotIdx(0);
        const struckFrom = audioEngine.strumChord(fromVoicing, currentCapo, {
          direction: 'D',
          accent: true,
        });
        flashStrings(struckFrom);
        const initialHoldMs = liveRefs.current.slowMotion ? 520 : 320;
        singleAnimTimeoutRef.current = window.setTimeout(startTransition, initialHoldMs);
      } else {
        startTransition();
      }
    };

    runBridge(0);
  };

  // Refs for live rhythm loop lookahead scheduler
  const loopStateRef = useRef({
    halfBarCounter: 0,
    stepInBar: 0,
    loopsDone: 0,
  });

  const liveRefs = useRef({
    activeTab,
    slots,
    pairFromChordId,
    pairFromVoicingIdx,
    pairToChordId,
    pairToVoicingIdx,
    capoFret,
    pickingRule,
    metronomeOn,
    countInEnabled,
    swingRatio,
    speedConfig,
    bpm,
    slowMotion,
  });
  liveRefs.current = {
    activeTab,
    slots,
    pairFromChordId,
    pairFromVoicingIdx,
    pairToChordId,
    pairToVoicingIdx,
    capoFret,
    pickingRule,
    metronomeOn,
    countInEnabled,
    swingRatio,
    speedConfig,
    bpm,
    slowMotion,
  };

  // Drift-free Web Audio Lookahead Scheduler (with 4-beat Count-in, Swing %, and Half-Bar Split Chords)
  useEffect(() => {
    if (!isLoopPlaying || (activeTab !== 'progression' && activeTab !== 'pair')) return;

    const ctx = audioEngine.ensureReady();
    if (!ctx) return;

    const pattern = RHYTHM_PATTERNS.find((p) => p.id === patternId) ?? RHYTHM_PATTERNS[0];
    const isCompound = pattern.timeSignature === '6/8';
    const halfStepBoundary = Math.floor(pattern.steps.length / 2);
    const uiTimers = new Set<number>();

    let nextTime = ctx.currentTime + 0.05;

    // Optional 1-bar (4-beat) count-in before Bar 1 Beat 1
    if (liveRefs.current.countInEnabled && loopStateRef.current.loopsDone === 0 && loopStateRef.current.stepInBar === 0 && loopStateRef.current.halfBarCounter === 0) {
      const beatSec = 60 / liveRefs.current.bpm;
      for (let b = 0; b < 4; b++) {
        const beatTime = nextTime + b * beatSec;
        audioEngine.playClick(b === 0, beatTime);
        const tid = window.setTimeout(() => {
          uiTimers.delete(tid);
          setCountInBeat(b + 1);
        }, Math.max(0, (beatTime - ctx.currentTime) * 1000));
        uiTimers.add(tid);
      }
      const clearTid = window.setTimeout(() => {
        uiTimers.delete(clearTid);
        setCountInBeat(null);
      }, Math.max(0, (nextTime + 4 * beatSec - ctx.currentTime) * 1000));
      uiTimers.add(clearTid);
      nextTime += 4 * beatSec;
    }

    const scheduleLookahead = () => {
      const now = ctx.currentTime;
      while (nextTime < now + 0.11) {
        const ref = liveRefs.current;
        const isPairMode = ref.activeTab === 'pair';
        const timeline = isPairMode ? [0, 0, 1, 1] : buildHalfBarTimeline(ref.slots);
        const totalHalfBars = Math.max(1, timeline.length);

        const stepIdx = loopStateRef.current.stepInBar % pattern.steps.length;
        const halfOffset = stepIdx >= halfStepBoundary ? 1 : 0;
        const curHalfIdx = (loopStateRef.current.halfBarCounter + halfOffset) % totalHalfBars;
        const nextHalfIdx = (curHalfIdx + 1) % totalHalfBars;
        const chordIdx = timeline[curHalfIdx] ?? 0;
        const nextChordIdx = timeline[nextHalfIdx] ?? 0;
        const step = pattern.steps[stepIdx];

        const baseStepSec = 60 / ref.bpm / pattern.stepsPerBeat;
        const stepDurationSec = computeSwungStepDuration(
          stepIdx,
          baseStepSec,
          ref.swingRatio,
          isCompound
        );

        let curVoicing = CHORD_DB.C.voicings[0];
        if (isPairMode) {
          const cId = chordIdx === 0 ? ref.pairFromChordId : ref.pairToChordId;
          const vIdx = chordIdx === 0 ? ref.pairFromVoicingIdx : ref.pairToVoicingIdx;
          const cDef = CHORD_DB[cId] ?? CHORD_DB.D;
          curVoicing = cDef.voicings[vIdx] ?? cDef.voicings[0];
        } else {
          const slot = ref.slots[chordIdx] ?? ref.slots[0];
          const cDef = CHORD_DB[slot.chordId] ?? CHORD_DB.C;
          curVoicing = cDef.voicings[slot.voicingIdx] ?? cDef.voicings[0];
        }

        // Schedule exact Web Audio metronome click
        if (ref.metronomeOn && stepIdx % pattern.stepsPerBeat === 0) {
          audioEngine.playClick(stepIdx === 0, nextTime);
        }

        // Schedule exact Web Audio guitar strum/pluck/mute
        const pickDir = ref.pickingRule === 'economy' ? step.economyDir : step.alternateDir;
        let struckStrings: number[] = [];
        if (step.type === 'strum' && pickDir !== 'rest') {
          struckStrings = audioEngine.strumChord(curVoicing, ref.capoFret, {
            direction: pickDir,
            range: step.strumRange ?? 'full',
            accent: step.accent,
            spreadMs: 16,
            startAt: nextTime,
          });
        } else if (step.type === 'mute') {
          audioEngine.playMutedChunk(step.accent ?? true, nextTime);
          struckStrings = [0, 1, 2, 3, 4, 5].filter((s) => curVoicing.frets[s] !== null);
        } else if (step.type === 'pluck') {
          if (step.pluckTargets && step.pluckTargets.length > 0) {
            struckStrings = audioEngine.pluckVoicingStrings(
              curVoicing,
              ref.capoFret,
              step.pluckTargets,
              step.accent,
              nextTime
            );
          } else if (step.pluckTarget) {
            const pluckedStr = audioEngine.pluckVoicingString(
              curVoicing,
              ref.capoFret,
              step.pluckTarget,
              step.accent,
              nextTime
            );
            if (pluckedStr !== null) struckStrings = [pluckedStr];
          }
        }

        // Determine if this half-bar ends with a chord change
        const isChordChangingAtHalfEnd = nextChordIdx !== chordIdx;
        const halfEndStep = halfOffset === 0 ? halfStepBoundary : pattern.steps.length;
        const prepStartStep = Math.max(
          halfOffset === 0 ? 0 : halfStepBoundary,
          halfEndStep - pattern.stepsPerBeat
        );
        const isAtChordStart = stepIdx === 0 || (stepIdx === halfStepBoundary && chordIdx !== timeline[(curHalfIdx - 1 + totalHalfBars) % totalHalfBars]);

        // Schedule synchronized visual updates aligned to `nextTime`
        const delayMs = Math.max(0, (nextTime - now) * 1000);
        const capturedStruck = struckStrings;
        const capturedBaseStepMs = baseStepSec * 1000;
        const tid = window.setTimeout(() => {
          uiTimers.delete(tid);
          setCurrentStepIdx(stepIdx);
          if (capturedStruck.length > 0) flashStrings(capturedStruck);

          if (isPairMode) {
            if (isAtChordStart) setProgress(chordIdx === 0 ? 0 : 1);
          } else {
            setPlayingSlotIdx(chordIdx);
            if (isAtChordStart) {
              setActiveBridgeIdx(chordIdx);
              setProgress(0);
            }
          }

          if (isChordChangingAtHalfEnd && stepIdx >= prepStartStep && stepIdx < halfEndStep) {
            setPrepWarning(true);
            if (stepIdx === prepStartStep) {
              const animDuration = Math.max(180, capturedBaseStepMs * pattern.stepsPerBeat * 0.92);
              if (isPairMode) {
                triggerSmoothTransition(chordIdx === 0 ? 0 : 1, chordIdx === 0 ? 1 : 0, animDuration);
              } else {
                triggerSmoothTransition(0, 1, animDuration);
              }
            }
          } else {
            setPrepWarning(false);
          }
        }, delayMs);
        uiTimers.add(tid);

        // Advance step & half-bar counters
        const nextStep = stepIdx + 1;
        if (nextStep >= pattern.steps.length) {
          loopStateRef.current.stepInBar = 0;
          const nextHalfCounter = loopStateRef.current.halfBarCounter + 2;
          if (nextHalfCounter >= totalHalfBars) {
            loopStateRef.current.halfBarCounter = nextHalfCounter % totalHalfBars;
            loopStateRef.current.loopsDone += 1;
            const done = loopStateRef.current.loopsDone;
            const loopTid = window.setTimeout(() => {
              uiTimers.delete(loopTid);
              setCompletedLoops(done);
              if (
                ref.speedConfig.enabled &&
                done % ref.speedConfig.everyLoops === 0 &&
                ref.bpm < ref.speedConfig.targetBpm
              ) {
                setBpm((cur) => Math.min(ref.speedConfig.targetBpm, cur + ref.speedConfig.increment));
              }
            }, delayMs);
            uiTimers.add(loopTid);
          } else {
            loopStateRef.current.halfBarCounter = nextHalfCounter;
          }
        } else {
          loopStateRef.current.stepInBar = nextStep;
        }

        nextTime += stepDurationSec;
      }
    };

    scheduleLookahead();
    const intervalId = window.setInterval(scheduleLookahead, 25);
    return () => {
      window.clearInterval(intervalId);
      uiTimers.forEach((tid) => window.clearTimeout(tid));
      uiTimers.clear();
    };
  }, [isLoopPlaying, activeTab, patternId, bpm, flashStrings, triggerSmoothTransition]);

  const handleToggleLoop = useCallback(() => {
    if (isLoopPlaying) {
      stopLoopPlayback();
      return;
    }
    cancelSingleAnim();
    loopStateRef.current = { halfBarCounter: 0, stepInBar: 0, loopsDone: 0 };
    setCompletedLoops(0);
    if (speedConfig.enabled) {
      setBpm(speedConfig.startBpm);
    }
    setIsLoopPlaying(true);
  }, [isLoopPlaying, stopLoopPlayback, cancelSingleAnim, speedConfig.enabled, speedConfig.startBpm]);

  // Global Conflict-Free Keyboard Shortcuts (Space, Arrows, [/], M, C, F, T, ?, Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (tunerOpen || customChordOpen || statsOpen || shortcutsOpen) {
          setTunerOpen(false);
          setCustomChordOpen(false);
          setStatsOpen(false);
          setShortcutsOpen(false);
          return;
        }
        if (stageMode) {
          setStageMode(false);
        }
        return;
      }

      if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;
      const modalOpen = tunerOpen || customChordOpen || statsOpen || shortcutsOpen;

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setTunerOpen((v) => !v);
        return;
      }
      if (modalOpen) return;

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setStageMode((v) => !v);
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        if (activeTab === 'progression' || activeTab === 'pair') {
          e.preventDefault();
          setMetronomeOn((v) => !v);
        }
        return;
      }
      if (e.key === 'c' || e.key === 'C') {
        if (activeTab === 'progression' || activeTab === 'pair') {
          e.preventDefault();
          setCountInEnabled((v) => !v);
        }
        return;
      }
      if (e.key === '[') {
        if (activeTab === 'progression' || activeTab === 'pair') {
          e.preventDefault();
          setBpm((b) => Math.max(45, b - 5));
        }
        return;
      }
      if (e.key === ']') {
        if (activeTab === 'progression' || activeTab === 'pair') {
          e.preventDefault();
          setBpm((b) => Math.min(160, b + 5));
        }
        return;
      }
      // Space: only handle for progression & pair here (RhythmLab & SpiderTrainer manage their own Space!)
      if (e.code === 'Space' && (activeTab === 'progression' || activeTab === 'pair')) {
        e.preventDefault();
        handleToggleLoop();
        return;
      }
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && activeTab === 'progression' && slots.length > 1) {
        e.preventDefault();
        cancelSingleAnim();
        setPlayingSlotIdx(null);
        setProgress(0);
        setActiveBridgeIdx((cur) =>
          e.key === 'ArrowRight'
            ? (cur + 1) % slots.length
            : (cur - 1 + slots.length) % slots.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab,
    stageMode,
    tunerOpen,
    customChordOpen,
    statsOpen,
    shortcutsOpen,
    handleToggleLoop,
    slots.length,
    cancelSingleAnim,
  ]);

  // Progression Handlers
  const handleKeyChange = (nextKeyId: string) => {
    stopLoopPlayback();
    setKeyId(nextKeyId);
    const nextKey = KEY_MODE_DB[nextKeyId] ?? KEY_MODE_DB.C;
    const defaultTpl = nextKey.mode === 'major' ? 'maj-15764' : 'min-1637';
    setSelectedTemplateId(defaultTpl);
    setProgressionOrigin('template');
    setActivePlaylistId(null);
    setSlots(buildSlotsFromTemplate(nextKeyId, defaultTpl));
    setActiveBridgeIdx(0);
    setProgress(0);
  };

  const handleApplyCapoPlan = (nextFingeredKeyId: string, nextCapoFret: number) => {
    setCapoFret(nextCapoFret);
    if (nextFingeredKeyId !== keyId) {
      handleKeyChange(nextFingeredKeyId);
    }
  };

  const handleAddChordToQueue = (
    chordId: string,
    degree?: string,
    func?: HarmonicFunction
  ) => {
    if (slots.length >= SAFE_MAX_PROGRESSION_SLOTS) return;
    setProgressionOrigin('custom');
    setActivePlaylistId(null);
    setSlots((prev) => [
      ...prev,
      {
        uid: `slot-${Date.now()}-${chordId}-${Math.random().toString(36).slice(2, 6)}`,
        chordId,
        voicingIdx: 0,
        degree,
        func,
      },
    ]);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (slots.length <= 2) return;
    setProgressionOrigin('custom');
    setActivePlaylistId(null);
    setSlots((prev) => prev.filter((_, i) => i !== slotIdx));
    setActiveBridgeIdx((cur) => Math.max(0, Math.min(cur, slots.length - 2)));
  };

  const handleMoveSlot = (slotIdx: number, delta: -1 | 1) => {
    const targetIdx = slotIdx + delta;
    if (targetIdx < 0 || targetIdx >= slots.length) return;
    setProgressionOrigin('custom');
    setActivePlaylistId(null);
    setSlots((prev) => {
      const next = [...prev];
      const [item] = next.splice(slotIdx, 1);
      next.splice(targetIdx, 0, item);
      return next;
    });
  };

  const handleDuplicateSlot = (slotIdx: number) => {
    if (slots.length >= SAFE_MAX_PROGRESSION_SLOTS) return;
    const src = slots[slotIdx];
    if (!src) return;
    setProgressionOrigin('custom');
    setActivePlaylistId(null);
    setSlots((prev) => {
      const copy: ProgressionSlot = {
        ...src,
        uid: `dup-${Date.now()}-${src.chordId}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const next = [...prev];
      next.splice(slotIdx + 1, 0, copy);
      return next;
    });
  };

  const handleToggleSlotDuration = (slotIdx: number) => {
    setProgressionOrigin('custom');
    setActivePlaylistId(null);
    setSlots((prev) =>
      prev.map((s, i) =>
        i === slotIdx ? { ...s, durationBars: s.durationBars === 0.5 ? 1 : 0.5 } : s
      )
    );
  };

  const handleShareLink = () => {
    const hash = encodeShareHash({
      tab: activeTab,
      keyId,
      capoFret,
      bpm,
      patternId,
      slots,
      pair: [pairFromChordId, pairFromVoicingIdx, pairToChordId, pairToVoicingIdx],
    });
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    window.history.replaceState(null, '', hash);
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url);
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2200);
  };

  const handlePrintSheet = () => {
    window.print();
  };

  const handleChildPlaybackActivity = useCallback((active: boolean, childBpm: number) => {
    setChildPlayback({ active, bpm: childBpm });
  }, []);

  const handleChangeSlotVoicing = (slotIdx: number, voicingIdx: number) => {
    setProgressionOrigin('custom');
    setActivePlaylistId(null);
    setSlots((prev) =>
      prev.map((s, i) => (i === slotIdx ? { ...s, voicingIdx } : s))
    );
  };

  const handleApplyTemplate = (templateId: string) => {
    stopLoopPlayback();
    setSelectedTemplateId(templateId);
    setProgressionOrigin('template');
    setActivePlaylistId(null);
    setSlots(buildSlotsFromTemplate(keyId, templateId));
    setActiveBridgeIdx(0);
    setProgress(0);
  };

  const handleApplyAiOptimal = () => {
    setProgressionOrigin('custom');
    setActivePlaylistId(null);
    setSlots((prev) =>
      prev.map((s, idx) => ({
        ...s,
        voicingIdx: dpResult.optimalVoicings[idx] ?? s.voicingIdx,
      }))
    );
  };

  const handleResetStandardVoicings = () => {
    setSlots((prev) => prev.map((s) => ({ ...s, voicingIdx: 0 })));
  };

  const handlePasteProgression = (parsedSlots: ProgressionSlot[]) => {
    stopLoopPlayback();
    const opt = optimizeProgressionCircularDP(parsedSlots);
    const optimizedSlots = parsedSlots.map((s, i) => ({
      ...s,
      voicingIdx: opt.optimalVoicings[i] ?? 0,
    }));
    setProgressionOrigin('custom');
    setActivePlaylistId(null);
    setSlots(optimizedSlots);
    setActiveBridgeIdx(0);
    setProgress(0);
  };

  const allPlaylists = useMemo(
    () => [...BUILT_IN_PLAYLISTS, ...userPlaylists],
    [userPlaylists]
  );

  const handleSavePlaylist = (name: string) => {
    const entry: SavedPlaylist = {
      id: `user-${Date.now()}`,
      name,
      keyId,
      capoFret,
      bpm,
      slots: slots.map((s) => ({
        chordId: s.chordId,
        voicingIdx: s.voicingIdx,
        degree: s.degree,
        durationBars: s.durationBars,
      })),
      createdAt: Date.now(),
    };
    const next = [entry, ...userPlaylists];
    setUserPlaylists(next);
    saveUserPlaylists(next);
    setProgressionOrigin('playlist');
    setActivePlaylistId(entry.id);
  };

  const handleLoadPlaylist = (pl: SavedPlaylist) => {
    stopLoopPlayback();
    const loadedKey = KEY_MODE_DB[pl.keyId] ? pl.keyId : 'C';
    setKeyId(loadedKey);
    setCapoFret(pl.capoFret);
    setBpm(pl.bpm);
    const kd = KEY_MODE_DB[loadedKey];
    const nextSlots: ProgressionSlot[] = pl.slots
      .filter((s) => Boolean(CHORD_DB[s.chordId]))
      .map((s, idx) => {
        const inferred = inferChordDegreeInKey(s.chordId, kd);
        return {
          uid: `pl-${pl.id}-${idx}-${Date.now()}`,
          chordId: s.chordId,
          voicingIdx: s.voicingIdx,
          degree: s.degree || inferred.degree,
          func: inferred.func,
          durationBars: s.durationBars,
        };
      });
    if (nextSlots.length > 0) {
      setProgressionOrigin('playlist');
      setActivePlaylistId(pl.id);
      setSlots(nextSlots);
      setActiveBridgeIdx(0);
      setProgress(0);
    }
    if (pl.id === 'builtin-gravity') {
      setPatternId('blues-68-arp');
    }
  };

  const handleDeletePlaylist = (id: string) => {
    const next = userPlaylists.filter((p) => p.id !== id);
    setUserPlaylists(next);
    saveUserPlaylists(next);
    if (activePlaylistId === id) {
      setActivePlaylistId(null);
      setProgressionOrigin('custom');
    }
  };

  // Cleanup animation handles on unmount
  useEffect(() => {
    return () => {
      if (animRafRef.current !== null) window.cancelAnimationFrame(animRafRef.current);
      if (singleAnimTimeoutRef.current !== null) window.clearTimeout(singleAnimTimeoutRef.current);
      if (stringGlowTimeoutRef.current !== null) window.clearTimeout(stringGlowTimeoutRef.current);
      audioEngine.stopDronePad(true);
    };
  }, []);

  return (
    <>
    <div className="min-h-screen bg-[#f4f4f5] text-zinc-900 dark:bg-[#09090b] dark:text-zinc-100 flex flex-col pb-20 md:pb-0 transition-colors duration-200 print:hidden">
      <HeaderBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        capoFret={capoFret}
        themePreference={themePreference}
        isDark={resolvedDark}
        onThemeChange={setThemePreference}
        stageMode={stageMode}
        onToggleStageMode={() => setStageMode((v) => !v)}
        onOpenTuner={() => setTunerOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        todayPracticeMins={todayPracticeMins}
        wakeLockActive={wakeLockActive}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 space-y-5">
        {/* Progression & Pair Workspaces */}
        {(activeTab === 'progression' || activeTab === 'pair') && (
          <>
            {/* Smart Capo Transposer (Hidden in Focus Stage Mode) */}
            {!stageMode && (
              <CapoPanel
                fingeredKeyId={keyId}
                capoFret={capoFret}
                onApplyCapoPlan={handleApplyCapoPlan}
                onCapoFretChange={(next) => setCapoFret(next)}
              />
            )}

            {/* Top Module Switch: Progression vs Pair */}
            {activeTab === 'progression' ? (
              <ProgressionView
                keyId={keyId}
                onKeyChange={handleKeyChange}
                capoFret={capoFret}
                annotationMode={annotationMode}
                isDark={resolvedDark}
                stageMode={stageMode}
                slots={slots}
                activeBridgeIdx={safeBridgeIdx}
                playingSlotIdx={playingSlotIdx}
                dpResult={dpResult}
                voicingStrategy={voicingStrategy}
                onVoicingStrategyChange={setVoicingStrategy}
                playlists={allPlaylists}
                onSelectBridge={(idx) => {
                  cancelSingleAnim();
                  setPlayingSlotIdx(null);
                  setActiveBridgeIdx(idx);
                  setProgress(0);
                }}
                onAddChordToQueue={handleAddChordToQueue}
                onRemoveSlot={handleRemoveSlot}
                onMoveSlot={handleMoveSlot}
                onDuplicateSlot={handleDuplicateSlot}
                onToggleSlotDuration={handleToggleSlotDuration}
                onChangeSlotVoicing={handleChangeSlotVoicing}
                onApplyTemplate={handleApplyTemplate}
                onApplyAiOptimal={handleApplyAiOptimal}
                onResetStandardVoicings={handleResetStandardVoicings}
                onPasteProgression={handlePasteProgression}
                onSavePlaylist={handleSavePlaylist}
                onLoadPlaylist={handleLoadPlaylist}
                onDeletePlaylist={handleDeletePlaylist}
                onOpenCustomChord={() => setCustomChordOpen(true)}
                onShareLink={handleShareLink}
                shareCopied={shareCopied}
                onPrintSheet={handlePrintSheet}
              />
            ) : (
              <PairView
                fromChordId={pairFromChordId}
                fromVoicingIdx={pairFromVoicingIdx}
                toChordId={pairToChordId}
                toVoicingIdx={pairToVoicingIdx}
                capoFret={capoFret}
                preferFlats={preferFlatsConcert}
                onChangeFromChord={(cid) => {
                  setPairFromChordId(cid);
                  setPairFromVoicingIdx(0);
                  setProgress(0);
                }}
                onChangeFromVoicing={(v) => {
                  setPairFromVoicingIdx(v);
                  setProgress(0);
                }}
                onChangeToChord={(cid) => {
                  setPairToChordId(cid);
                  setPairToVoicingIdx(0);
                  setProgress(0);
                }}
                onChangeToVoicing={(v) => {
                  setPairToVoicingIdx(v);
                  setProgress(0);
                }}
                onSwap={() => {
                  setPairFromChordId(pairToChordId);
                  setPairFromVoicingIdx(pairToVoicingIdx);
                  setPairToChordId(pairFromChordId);
                  setPairToVoicingIdx(pairFromVoicingIdx);
                  setProgress(0);
                }}
                onApplyPreset={(fId, fV, tId, tV) => {
                  stopLoopPlayback();
                  setPairFromChordId(fId);
                  setPairFromVoicingIdx(fV);
                  setPairToChordId(tId);
                  setPairToVoicingIdx(tV);
                  setProgress(0);
                }}
                onOpenCustomChord={() => setCustomChordOpen(true)}
              />
            )}

            {/* Desktop 8:4 Split with Equal-Height Bottom Alignment */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col space-y-5 lg:col-span-8">
                <DynamicFretboard
                  fromChord={activePair.fromChord}
                  fromVoicing={activePair.fromVoicing}
                  toChord={activePair.toChord}
                  toVoicing={activePair.toVoicing}
                  analysis={activeAnalysis}
                  progress={progress}
                  onProgressChange={(v) => {
                    cancelSingleAnim();
                    setPlayingSlotIdx(null);
                    setProgress(v);
                  }}
                  slowMotion={slowMotion}
                  onToggleSlowMotion={() => setSlowMotion((v) => !v)}
                  onPlayOnce={handlePlayOnce}
                  isAnimatingOnce={isAnimatingOnce}
                  onPlaySequenceOnce={
                    activeTab === 'progression' && slots.length >= 2
                      ? handlePlaySequenceOnce
                      : undefined
                  }
                  isPlayingSequence={isPlayingSequence}
                  annotationMode={annotationMode}
                  onAnnotationChange={setAnnotationMode}
                  capoFret={capoFret}
                  majorRootPc={keyDef.majorRootPc}
                  preferFlats={preferFlatsConcert}
                  activeStrings={activeStrings}
                  prepChangeWarning={prepWarning}
                  isDark={resolvedDark}
                />

                <RhythmTrainer
                  modeLabel={
                    activeTab === 'progression'
                      ? t.rhythm.modeProgression
                      : t.rhythm.modePair
                  }
                  patternId={patternId}
                  onPatternChange={(id) => {
                    setPatternId(id);
                    loopStateRef.current.stepInBar = 0;
                    setCurrentStepIdx(0);
                  }}
                  pickingRule={pickingRule}
                  onPickingRuleChange={setPickingRule}
                  bpm={bpm}
                  onBpmChange={setBpm}
                  metronomeOn={metronomeOn}
                  onToggleMetronome={() => setMetronomeOn((v) => !v)}
                  countInEnabled={countInEnabled}
                  onToggleCountIn={() => setCountInEnabled((v) => !v)}
                  countInBeat={countInBeat}
                  swingRatio={swingRatio}
                  onSwingRatioChange={setSwingRatio}
                  stageMode={stageMode}
                  isPlaying={isLoopPlaying}
                  onTogglePlay={handleToggleLoop}
                  currentStepIdx={currentStepIdx}
                  prepWarning={prepWarning}
                  completedLoops={completedLoops}
                  speedConfig={speedConfig}
                  onSpeedConfigChange={setSpeedConfig}
                  onOpenRhythmLab={handleOpenRhythmLabFromTrainer}
                />
              </div>

              <div className="flex flex-col lg:col-span-4">
                <BreakdownPanel
                  fromChord={activePair.fromChord}
                  fromVoicing={activePair.fromVoicing}
                  toChord={activePair.toChord}
                  toVoicing={activePair.toVoicing}
                  analysis={activeAnalysis}
                  annotationMode={annotationMode}
                  capoFret={capoFret}
                  majorRootPc={keyDef.majorRootPc}
                  preferFlats={preferFlatsConcert}
                  isDark={resolvedDark}
                />
              </div>
            </div>
          </>
        )}

        {/* Lazy-loaded Heavy Workspaces */}
        <Suspense
          fallback={
            <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/80 dark:border-zinc-800 dark:bg-[#141417]">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
            </div>
          }
        >
          {activeTab === 'rhythm-lab' && (
            <RhythmLab
              keyId={keyId}
              onKeyChange={handleKeyChange}
              selectedTemplateId={selectedTemplateId}
              onApplyTemplate={handleApplyTemplate}
              progressionSlots={slots}
              playlists={allPlaylists}
              pairFromChordId={pairFromChordId}
              pairFromVoicingIdx={pairFromVoicingIdx}
              pairToChordId={pairToChordId}
              pairToVoicingIdx={pairToVoicingIdx}
              onChangePairFromChord={(cid) => {
                setPairFromChordId(cid);
                setPairFromVoicingIdx(0);
                setProgress(0);
              }}
              onChangePairToChord={(cid) => {
                setPairToChordId(cid);
                setPairToVoicingIdx(0);
                setProgress(0);
              }}
              onSwapPairChords={() => {
                setPairFromChordId(pairToChordId);
                setPairFromVoicingIdx(pairToVoicingIdx);
                setPairToChordId(pairFromChordId);
                setPairToVoicingIdx(pairFromVoicingIdx);
                setProgress(0);
              }}
              capoFret={capoFret}
              preferFlats={preferFlatsConcert}
              isDark={resolvedDark}
              stageMode={stageMode}
              onPlaybackActivityChange={handleChildPlaybackActivity}
              initialCategory={rhythmLabInitCategory}
              initialPatternId={rhythmLabInitPatternId}
              initialChordSource={rhythmLabInitChordSource}
              initialQueueSelection={rhythmLabInitQueueSelection}
            />
          )}

          {activeTab === 'spider' && (
            <SpiderTrainer
              isDark={resolvedDark}
              onPlaybackActivityChange={handleChildPlaybackActivity}
            />
          )}

          {activeTab === 'scales' && (
            <ScalesStudio
              annotationMode={annotationMode}
              onAnnotationChange={setAnnotationMode}
              majorRootPc={scaleMajorRootPc}
              onMajorRootPcChange={setScaleMajorRootPc}
              shapeId={scaleShapeId}
              onShapeIdChange={setScaleShapeId}
              scaleType={scaleType}
              onScaleTypeChange={setScaleType}
              isDark={resolvedDark}
              progressionSlots={slots}
              capoFret={capoFret}
              onPlaybackActivityChange={handleChildPlaybackActivity}
            />
          )}
        </Suspense>
      </main>

      {!stageMode && (
        <footer className="border-t border-zinc-200/80 bg-white/70 py-3.5 text-center text-[13px] text-zinc-500 dark:border-zinc-800/80 dark:bg-[#141417]/75 dark:text-zinc-400">
          {t.footer}
        </footer>
      )}

      {/* Mobile Bottom 5-Workspace Dock */}
      <MobileNavDock activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Studio Modals (Lazy-loaded on demand) */}
      <Suspense fallback={null}>
        {tunerOpen && <TunerModal onClose={() => setTunerOpen(false)} />}
        {customChordOpen && (
          <CustomChordModal
            capoFret={capoFret}
            preferFlats={preferFlatsConcert}
            onAddToProgression={(cid, vIdx) => {
              if (slots.length >= SAFE_MAX_PROGRESSION_SLOTS) return;
              const inferred = inferChordDegreeInKey(cid, keyDef);
              setProgressionOrigin('custom');
              setActivePlaylistId(null);
              setSlots((prev) => [
                ...prev,
                {
                  uid: `custom-${Date.now()}-${cid}`,
                  chordId: cid,
                  voicingIdx: vIdx,
                  degree: inferred.degree,
                  func: inferred.func,
                },
              ]);
            }}
            onSetPairTarget={(cid, vIdx) => {
              setPairToChordId(cid);
              setPairToVoicingIdx(vIdx);
              setProgress(0);
            }}
            onClose={() => setCustomChordOpen(false)}
          />
        )}
        {statsOpen && (
          <PracticeStatsModal
            onBackupRestored={() => {
              setUserPlaylists(loadUserPlaylists());
              loadAndRegisterCustomChords();
            }}
            onClose={() => setStatsOpen(false)}
          />
        )}
        {shortcutsOpen && <ShortcutsModal onClose={() => setShortcutsOpen(false)} />}
      </Suspense>
    </div>

    {/* Printable A4 Lead Sheet (Visible only in @media print) */}
    <PrintableSheet
      keyId={keyId}
      capoFret={capoFret}
      bpm={bpm}
      patternId={patternId}
      annotationMode={annotationMode}
      slots={slots}
    />
    </>
  );
}

export default App;

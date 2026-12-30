import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Copy,
  Eraser,
  GitCompareArrows,
  Hand,
  Headphones,
  ListMusic,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Timer,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  ChordVoicing,
  PluckTarget,
  ProgressionSlot,
  RhythmPattern,
  RhythmStep,
  SavedPlaylist,
} from '../types';
import { ALL_CHORD_IDS, CHORD_DB } from '../data/chords';
import {
  KEY_MODE_DB,
  MAJOR_KEY_IDS,
  MINOR_KEY_IDS,
  PROGRESSION_TEMPLATES,
} from '../data/keysAndModes';
import {
  getBassStringIdx,
  STRING_NAMES_STD,
  stringIdxToNumber,
  transposeChordName,
} from '../data/musicTheory';
import { formatStrumSubtitle, RHYTHM_PATTERNS } from '../data/rhythms';
import {
  alignPatternToGrid,
  buildMnemonicChips,
  computeDiffSteps,
  getAlignedGridLength,
  getBeatCountForGrid,
  getCompatibilityGroup,
  getGridStepLabels,
  getStepsPerBeatForGrid,
  RHYTHM_COMPARISON_PRESETS,
  type AlignedLabStep,
  type RhythmComparisonPreset,
  type RhythmLabCategory,
} from '../data/rhythmLabPresets';
import { audioEngine } from '../engine/audioEngine';
import {
  buildHalfBarTimeline,
  computeSwungStepDuration,
  useTapTempo,
} from '../engine/practiceHelpers';
import { useI18n } from '../i18n/context';
import { RhythmTabSvg } from './RhythmTabSvg';

interface RhythmLabProps {
  keyId: string;
  onKeyChange: (nextKeyId: string) => void;
  selectedTemplateId: string;
  onApplyTemplate: (templateId: string) => void;
  progressionSlots: ProgressionSlot[];
  playlists: SavedPlaylist[];
  pairFromChordId: string;
  pairFromVoicingIdx: number;
  pairToChordId: string;
  pairToVoicingIdx: number;
  onChangePairFromChord: (chordId: string) => void;
  onChangePairToChord: (chordId: string) => void;
  onSwapPairChords: () => void;
  capoFret: number;
  preferFlats: boolean;
  isDark: boolean;
  stageMode?: boolean;
  onPlaybackActivityChange?: (active: boolean, bpm: number) => void;
  initialCategory?: 'strum' | 'pluck' | null;
  initialPatternId?: string | null;
  initialChordSource?: 'template' | 'queue' | 'pair';
  initialQueueSelection?: string;
}

type LabMode = 'single' | 'compare';
type SinglePatternFilter = 'all' | 'strum' | 'pluck' | 'custom';
type ChordSourceMode = 'template' | 'queue' | 'pair' | 'single';
type PlayMode = 'A' | 'B' | 'AB';
type StringZoneMode = 'layered' | 'full';
type MeterGridKey = '4/4-16' | '4/4-8' | '3/4-6' | '6/8-6';

interface VisualQueueEvent {
  time: number;
  stepIdx: number;
  barIdx: number;
  chordSlotIdx: number;
  track: 'A' | 'B';
  chordId: string;
  concertName: string | null;
  voicing: ChordVoicing;
  aligned: AlignedLabStep;
  category: 'strum' | 'pluck';
  struckStrings: number[];
  stepDuration: number;
  isKeyGhost: boolean;
  calloutText: string | null;
}

interface ActiveVisualState {
  stepIdx: number;
  chordSlotIdx: number;
  track: 'A' | 'B';
  chordId: string;
  concertName: string | null;
  voicing: ChordVoicing;
  calloutText: string | null;
  isKeyGhost: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const STORAGE_KEY_CUSTOM_RHYTHMS = 'guitar-studio:custom-rhythms:v1';
const EMPTY_DIFF_STEPS = new Set<number>();
const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15]);
const SCHEDULE_AHEAD_TIME = 0.1;
const LOOKAHEAD_MS = 25;

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadCustomRhythms(): RhythmPattern[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CUSTOM_RHYTHMS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RhythmPattern =>
        Boolean(
          item &&
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            (item.category === 'strum' || item.category === 'pluck') &&
            Array.isArray(item.steps) &&
            item.steps.length > 0
        )
    );
  } catch {
    return [];
  }
}

function saveCustomRhythms(list: RhythmPattern[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_CUSTOM_RHYTHMS, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

function clonePattern(pat: RhythmPattern): RhythmPattern {
  return {
    ...pat,
    steps: pat.steps.map((s) => ({
      ...s,
      pluckTargets: s.pluckTargets ? [...s.pluckTargets] : undefined,
    })),
  };
}

function getMeterKey(pat: RhythmPattern): MeterGridKey {
  if (pat.timeSignature === '4/4') {
    return pat.steps.length >= 16 ? '4/4-16' : '4/4-8';
  }
  return pat.timeSignature === '6/8' ? '6/8-6' : '3/4-6';
}

function getDefaultLabelsForMeter(meter: MeterGridKey): string[] {
  if (meter === '4/4-16') {
    return ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];
  }
  if (meter === '4/4-8') {
    return ['1', '&', '2', '&', '3', '&', '4', '&'];
  }
  if (meter === '6/8-6') {
    return ['1', '2', '3', '4', '5', '6'];
  }
  return ['1', '&', '2', '&', '3', '&'];
}

function makeRestStep(label: string, idx: number): RhythmStep {
  return {
    label,
    type: 'rest',
    economyDir: 'rest',
    alternateDir: 'rest',
    ghostDir: idx % 2 === 0 ? 'D' : 'U',
  };
}

function buildPatternForMeter(
  base: RhythmPattern,
  targetMeter: MeterGridKey,
  targetCategory: 'strum' | 'pluck'
): RhythmPattern {
  const labels = getDefaultLabelsForMeter(targetMeter);
  const timeSignature: RhythmPattern['timeSignature'] =
    targetMeter === '3/4-6' ? '3/4' : targetMeter === '6/8-6' ? '6/8' : '4/4';
  const stepsPerBar = labels.length;
  const stepsPerBeat =
    targetMeter === '4/4-16' ? 4 : targetMeter === '6/8-6' ? 1 : 2;

  let steps: RhythmStep[];

  if (base.category === targetCategory) {
    // Preserve existing steps cleanly when switching between 4/4-8 and 4/4-16
    if (base.steps.length === 8 && stepsPerBar === 16) {
      steps = labels.map((lbl, i) => {
        if (i % 2 === 0) {
          const src = base.steps[i / 2];
          return {
            ...src,
            label: targetCategory === 'strum' ? lbl : src.label,
            pluckTargets: src.pluckTargets ? [...src.pluckTargets] : undefined,
          };
        }
        return makeRestStep(lbl, i);
      });
    } else if (base.steps.length === 16 && stepsPerBar === 8) {
      steps = labels.map((lbl, i) => {
        const src = base.steps[i * 2];
        return {
          ...src,
          label: targetCategory === 'strum' ? lbl : src.label,
          pluckTargets: src.pluckTargets ? [...src.pluckTargets] : undefined,
        };
      });
    } else if (base.steps.length === stepsPerBar) {
      steps = base.steps.map((s) => ({
        ...s,
        pluckTargets: s.pluckTargets ? [...s.pluckTargets] : undefined,
      }));
    } else {
      steps = labels.map((lbl, i) => {
        if (i < base.steps.length) {
          const src = base.steps[i];
          return {
            ...src,
            label: targetCategory === 'strum' ? lbl : src.label,
            pluckTargets: src.pluckTargets ? [...src.pluckTargets] : undefined,
          };
        }
        return makeRestStep(lbl, i);
      });
    }
  } else if (targetCategory === 'strum') {
    // Converting pluck -> strum: seed beat downbeats cleanly
    steps = labels.map((lbl, i) => {
      if (i % (targetMeter === '4/4-16' ? 4 : targetMeter === '6/8-6' ? 3 : 2) === 0) {
        return {
          label: lbl,
          type: 'strum',
          economyDir: 'D',
          alternateDir: 'D',
          accent: i === 0,
          strumRange: i === 0 ? 'full' : 'high',
        };
      }
      return makeRestStep(lbl, i);
    });
  } else {
    // Converting strum -> pluck: seed classic root-3-2-3 arpeggio skeleton
    const seedTargets: PluckTarget[] = ['bass', 3, 2, 3, 1, 3, 2, 3];
    steps = labels.map((lbl, i) => {
      if (targetMeter === '4/4-16' && i % 2 === 1) {
        return makeRestStep(lbl, i);
      }
      const tgt = seedTargets[(targetMeter === '4/4-16' ? i / 2 : i) % seedTargets.length];
      return {
        label: tgt === 'bass' ? '根' : `${tgt}弦`,
        type: 'pluck',
        pluckTarget: tgt,
        economyDir: i % 2 === 0 ? 'D' : 'U',
        alternateDir: i % 2 === 0 ? 'D' : 'U',
        accent: i === 0,
      };
    });
  }

  const next: RhythmPattern = {
    ...base,
    category: targetCategory,
    timeSignature,
    stepsPerBar,
    stepsPerBeat,
    steps,
  };
  next.subtitle = formatPatternSubtitle(next);
  return next;
}

function formatPatternSubtitle(pat: RhythmPattern): string {
  if (pat.category === 'strum') {
    return formatStrumSubtitle(pat);
  }
  return pat.steps
    .map((s) => {
      if (s.type !== 'pluck') return '·';
      if (s.pluckTargets && s.pluckTargets.length > 0) {
        return `(${s.pluckTargets.map((x) => (x === 'bass' ? '根' : String(x))).join('')})`;
      }
      return s.pluckTarget === 'bass' ? '根' : String(s.pluckTarget ?? '·');
    })
    .join('-');
}

function formatPluckStepLabel(targets: PluckTarget[]): string {
  if (targets.length === 0) return '·';
  if (targets.length === 1) {
    return targets[0] === 'bass' ? '根' : `${targets[0]}弦`;
  }
  const hasBass = targets.includes('bass');
  const nums = targets
    .filter((t): t is 1 | 2 | 3 | 4 | 5 | 6 => typeof t === 'number')
    .sort((a, b) => a - b);
  if (hasBass) {
    return `根+${nums.join('+')}`;
  }
  return `${nums.join('+')}弦`;
}

function getPluckFingerTag(stringIdx: number): string {
  if (stringIdx <= 2) return 'P';
  if (stringIdx === 3) return 'i';
  if (stringIdx === 4) return 'm';
  return 'a';
}

const PLUCK_CYCLE_PRESETS: { label: string; target?: PluckTarget; targets?: PluckTarget[] }[] = [
  { label: '根', target: 'bass' },
  { label: '3弦', target: 3 },
  { label: '2弦', target: 2 },
  { label: '1弦', target: 1 },
  { label: '4弦', target: 4 },
  { label: '1+2弦', targets: [2, 1] },
  { label: '根+1', targets: ['bass', 1] },
];

export function RhythmLab({
  keyId,
  onKeyChange,
  selectedTemplateId,
  onApplyTemplate,
  progressionSlots,
  playlists,
  pairFromChordId,
  pairFromVoicingIdx,
  pairToChordId,
  pairToVoicingIdx,
  onChangePairFromChord,
  onChangePairToChord,
  onSwapPairChords,
  capoFret,
  preferFlats,
  isDark,
  stageMode = false,
  onPlaybackActivityChange,
  initialCategory,
  initialPatternId,
  initialChordSource,
  initialQueueSelection,
}: RhythmLabProps) {
  const {
    locale,
    t,
    tx,
    getRhythmPatternText,
    getRhythmStepLabel,
    getTemplateText,
    getPlaylistText,
    getVoicingText,
    formatKeyName,
  } = useI18n();

  const defaultPreset = useMemo(() => {
    if (initialPatternId) {
      const matched = RHYTHM_COMPARISON_PRESETS.find((p) => p.patternAId === initialPatternId);
      if (matched) return matched;
    }
    if (initialCategory === 'pluck') {
      return (
        RHYTHM_COMPARISON_PRESETS.find((p) => p.category === 'pluck') ??
        RHYTHM_COMPARISON_PRESETS[0]
      );
    }
    return (
      RHYTHM_COMPARISON_PRESETS.find((p) => p.id === 'folk-vs-chuck') ??
      RHYTHM_COMPARISON_PRESETS[0]
    );
  }, [initialCategory, initialPatternId]);

  const initialSinglePattern = useMemo(() => {
    if (initialPatternId) {
      const found = RHYTHM_PATTERNS.find((p) => p.id === initialPatternId);
      if (found) return found;
    }
    return (
      RHYTHM_PATTERNS.find((p) => p.id === defaultPreset.patternAId) ??
      RHYTHM_PATTERNS[1] ??
      RHYTHM_PATTERNS[0]
    );
  }, [initialPatternId, defaultPreset.patternAId]);

  const [labMode, setLabMode] = useState<LabMode>('single');
  const isCompareMode = labMode === 'compare';

  const [customPatterns, setCustomPatterns] = useState<RhythmPattern[]>(() => loadCustomRhythms());
  const allPatterns = useMemo(
    () => [...RHYTHM_PATTERNS, ...customPatterns],
    [customPatterns]
  );

  const [singleCategoryFilter, setSingleCategoryFilter] = useState<SinglePatternFilter>(() =>
    initialCategory === 'pluck' ? 'pluck' : 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState<RhythmLabCategory>(() =>
    initialCategory === 'pluck' ? 'pluck' : 'all'
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(() =>
    initialSinglePattern.id === defaultPreset.patternAId ? defaultPreset.id : null
  );
  const [baseAId, setBaseAId] = useState<string>(initialSinglePattern.id);
  const [baseBId, setBaseBId] = useState<string>(defaultPreset.patternBId);
  const hasManualCompareBRef = useRef<boolean>(false);

  const [draftA, setDraftA] = useState<RhythmPattern>(() => clonePattern(initialSinglePattern));
  const [draftB, setDraftB] = useState<RhythmPattern>(() =>
    clonePattern(RHYTHM_PATTERNS.find((p) => p.id === defaultPreset.patternBId) ?? RHYTHM_PATTERNS[3])
  );
  const [isDirtyA, setIsDirtyA] = useState<boolean>(false);
  const [isDirtyB, setIsDirtyB] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [savingTrack, setSavingTrack] = useState<'A' | 'B' | null>(null);
  const [saveNameInput, setSaveNameInput] = useState<string>('');

  const [playMode, setPlayMode] = useState<PlayMode>('AB');
  const [beatLoopEnabled, setBeatLoopEnabled] = useState<boolean>(false);
  const [focusBeat, setFocusBeat] = useState<number>(defaultPreset.focusBeat);
  const [bpm, setBpm] = useState<number>(defaultPreset.defaultBpm);
  const [chordSource, setChordSource] = useState<ChordSourceMode>(
    () => initialChordSource ?? 'template'
  );
  /** '__live_queue__' = live progressionSlots from 调式和声; 'pl:<id>' = saved/built-in playlist */
  const [queueSelection, setQueueSelection] = useState<string>(
    () => initialQueueSelection || '__live_queue__'
  );
  /** When chordSource === 'single', holds the single chord chosen from the quick chord dropdown */
  const [singleChordId, setSingleChordId] = useState<string | null>(null);
  const [stringZoneMode, setStringZoneMode] = useState<StringZoneMode>(
    defaultPreset.defaultStringZone
  );
  const [applyCapo, setApplyCapo] = useState<boolean>(capoFret > 0);
  const [metronomeOn, setMetronomeOn] = useState<boolean>(true);
  const [subdivTickOn, setSubdivTickOn] = useState<boolean>(false);
  const [countInEnabled, setCountInEnabled] = useState<boolean>(false);
  const [countInBeat, setCountInBeat] = useState<number | null>(null);
  const [swingRatio, setSwingRatio] = useState<number>(0.5);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const countInTimeoutsRef = useRef<number[]>([]);

  const { tap: handleTapTempo, pulse: tapPulse } = useTapTempo(setBpm, 45, 150);

  useEffect(() => {
    onPlaybackActivityChange?.(isPlaying, bpm);
    return () => {
      onPlaybackActivityChange?.(false, bpm);
    };
  }, [isPlaying, bpm, onPlaybackActivityChange]);

  useEffect(() => {
    saveCustomRhythms(customPatterns);
    if (customPatterns.length === 0) {
      setSingleCategoryFilter((cur) => (cur === 'custom' ? 'all' : cur));
    }
  }, [customPatterns]);

  useEffect(() => {
    if (capoFret === 0) setApplyCapo(false);
  }, [capoFret]);

  const effectivePlayMode: PlayMode = isCompareMode ? playMode : 'A';

  const activePreset: RhythmComparisonPreset | null = useMemo(
    () =>
      isCompareMode && !isDirtyA && !isDirtyB
        ? RHYTHM_COMPARISON_PRESETS.find((p) => p.id === selectedPresetId) ?? null
        : null,
    [isCompareMode, selectedPresetId, isDirtyA, isDirtyB]
  );

  const gridLen = useMemo(
    () => (isCompareMode ? getAlignedGridLength(draftA, draftB) : draftA.steps.length),
    [isCompareMode, draftA, draftB]
  );
  const stepsPerBeat = useMemo(
    () => getStepsPerBeatForGrid(gridLen, draftA, isCompareMode ? draftB : draftA),
    [gridLen, draftA, draftB, isCompareMode]
  );
  const beatCount = useMemo(
    () => getBeatCountForGrid(gridLen, stepsPerBeat),
    [gridLen, stepsPerBeat]
  );
  const isCompound68 = isCompareMode
    ? draftA.timeSignature === '6/8' && draftB.timeSignature === '6/8'
    : draftA.timeSignature === '6/8';
  const stepLabels = useMemo(
    () => getGridStepLabels(gridLen, isCompound68),
    [gridLen, isCompound68]
  );

  const alignedA = useMemo(() => alignPatternToGrid(draftA, gridLen), [draftA, gridLen]);
  const alignedB = useMemo(() => alignPatternToGrid(draftB, gridLen), [draftB, gridLen]);
  const diffSteps = useMemo(
    () => (isCompareMode ? computeDiffSteps(alignedA, alignedB) : EMPTY_DIFF_STEPS),
    [isCompareMode, alignedA, alignedB]
  );

  const safeFocusBeat = Math.max(1, Math.min(beatCount, focusBeat));

  // Linked Diatonic Key & Classic Progression Templates (same source as 调式和声)
  const keyDef = KEY_MODE_DB[keyId] ?? KEY_MODE_DB.C;
  const matchingTemplates = useMemo(
    () => PROGRESSION_TEMPLATES.filter((tpl) => tpl.mode === keyDef.mode),
    [keyDef.mode]
  );
  const activeTemplate = useMemo(
    () =>
      matchingTemplates.find((tpl) => tpl.id === selectedTemplateId) ?? matchingTemplates[0],
    [matchingTemplates, selectedTemplateId]
  );

  // Build active chord sequence (single chord, synced live custom queue / saved playlist, synced PairView pair, or diatonic template)
  const effectiveCapo = applyCapo ? capoFret : 0;
  const pairFromName = CHORD_DB[pairFromChordId]?.name ?? pairFromChordId;
  const pairToName = CHORD_DB[pairToChordId]?.name ?? pairToChordId;

  const selectedPlaylist: SavedPlaylist | null = useMemo(() => {
    if (!queueSelection.startsWith('pl:')) return null;
    const plId = queueSelection.slice(3);
    return playlists.find((pl) => pl.id === plId) ?? null;
  }, [queueSelection, playlists]);

  const effectiveQueueSelection = selectedPlaylist ? queueSelection : '__live_queue__';

  const formatChainPreview = (chordIds: string[], maxItems = 6) => {
    const names = chordIds.map((cid) => CHORD_DB[cid]?.name ?? cid);
    if (names.length <= maxItems) return names.join(' → ');
    return `${names.slice(0, maxItems).join(' → ')} → …`;
  };

  const chordSequence = useMemo(() => {
    const makeEntry = (cid: string, voicingIdx = 0, durationBars: 1 | 0.5 = 1) => {
      const def = CHORD_DB[cid] ?? CHORD_DB.C;
      const voicing = def.voicings[voicingIdx] ?? def.voicings[0];
      const concertName =
        effectiveCapo > 0 ? transposeChordName(def, effectiveCapo, preferFlats) : null;
      return {
        chordId: def.id,
        name: def.name,
        concertName,
        voicing,
        durationBars,
        isCustomVoicing: voicingIdx > 0 && def.voicings.length > 1,
      };
    };

    if (chordSource === 'single' && singleChordId) {
      return [makeEntry(singleChordId)];
    }

    if (chordSource === 'queue') {
      const srcSlots = selectedPlaylist ? selectedPlaylist.slots : progressionSlots;
      const valid = srcSlots.filter((s) => Boolean(CHORD_DB[s.chordId]));
      if (valid.length === 0) return [makeEntry('C')];
      return valid.map((s) => makeEntry(s.chordId, s.voicingIdx, s.durationBars ?? 1));
    }

    if (chordSource === 'pair') {
      return [
        makeEntry(pairFromChordId, pairFromVoicingIdx),
        makeEntry(pairToChordId, pairToVoicingIdx),
      ];
    }

    const built = activeTemplate ? activeTemplate.build(keyDef.id) : [];
    if (built.length === 0) return [makeEntry('C')];
    return built.map((item) => makeEntry(item.chordId));
  }, [
    chordSource,
    singleChordId,
    selectedPlaylist,
    progressionSlots,
    pairFromChordId,
    pairFromVoicingIdx,
    pairToChordId,
    pairToVoicingIdx,
    activeTemplate,
    keyDef.id,
    effectiveCapo,
    preferFlats,
  ]);

  const defaultEntry = chordSequence[0] ?? {
    chordId: 'C',
    name: 'C',
    concertName: null,
    voicing: CHORD_DB.C.voicings[0],
  };

  const [visualState, setVisualState] = useState<ActiveVisualState>({
    stepIdx: -1,
    chordSlotIdx: 0,
    track: 'A',
    chordId: defaultEntry.chordId,
    concertName: defaultEntry.concertName,
    voicing: defaultEntry.voicing,
    calloutText: null,
    isKeyGhost: false,
  });

  useEffect(() => {
    if (!isPlaying) {
      setVisualState((prev) => ({
        ...prev,
        chordSlotIdx: 0,
        chordId: defaultEntry.chordId,
        concertName: defaultEntry.concertName,
        voicing: defaultEntry.voicing,
      }));
    }
  }, [defaultEntry.chordId, defaultEntry.concertName, defaultEntry.voicing, isPlaying]);

  const hasStrumTrack = isCompareMode
    ? draftA.category === 'strum' || draftB.category === 'strum'
    : draftA.category === 'strum';

  const mnemonicA = useMemo(
    () => buildMnemonicChips(alignedA, draftA.category, stepsPerBeat, diffSteps, locale),
    [alignedA, draftA.category, stepsPerBeat, diffSteps, locale]
  );
  const mnemonicB = useMemo(
    () => buildMnemonicChips(alignedB, draftB.category, stepsPerBeat, diffSteps, locale),
    [alignedB, draftB.category, stepsPerBeat, diffSteps, locale]
  );

  const visiblePresets = useMemo(() => {
    if (categoryFilter === 'all') return RHYTHM_COMPARISON_PRESETS;
    return RHYTHM_COMPARISON_PRESETS.filter((p) => p.category === categoryFilter);
  }, [categoryFilter]);

  const visibleSinglePatterns = useMemo(() => {
    if (singleCategoryFilter === 'custom') return customPatterns;
    if (singleCategoryFilter === 'strum') {
      return [
        ...customPatterns.filter((p) => p.category === 'strum'),
        ...RHYTHM_PATTERNS.filter((p) => p.category === 'strum'),
      ];
    }
    if (singleCategoryFilter === 'pluck') {
      return [
        ...customPatterns.filter((p) => p.category === 'pluck'),
        ...RHYTHM_PATTERNS.filter((p) => p.category === 'pluck'),
      ];
    }
    return [...customPatterns, ...RHYTHM_PATTERNS];
  }, [singleCategoryFilter, customPatterns]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const chordStripRef = useRef<HTMLDivElement | null>(null);
  const chordPillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const schedulerTimerRef = useRef<number | null>(null);
  const auditionTimeoutRef = useRef<number | null>(null);
  const visualQueueRef = useRef<VisualQueueEvent[]>([]);

  // Auto-scroll horizontal chord strip in Practice Console when playing long custom/playlist progressions
  useEffect(() => {
    const container = chordStripRef.current;
    const pill = chordPillRefs.current[visualState.chordSlotIdx];
    if (!container || !pill || container.scrollWidth <= container.clientWidth) return;
    const pillRect = pill.getBoundingClientRect();
    const contRect = container.getBoundingClientRect();
    const targetLeft =
      container.scrollLeft +
      (pillRect.left - contRect.left) -
      (contRect.width - pillRect.width) / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [visualState.chordSlotIdx, chordSequence.length]);

  const schedStateRef = useRef({
    isPlaying: false,
    currentStep: 0,
    barCount: 0,
    nextNoteTime: 0,
  });

  const animMotionRef = useRef({
    activeStepIdx: -1,
    activeTrack: 'A' as 'A' | 'B',
    activeCategory: 'strum' as 'strum' | 'pluck',
    activeDir: 'D' as 'D' | 'U',
    activeIsGhost: false,
    activeIsKeyGhost: false,
    activeIsMute: false,
    activePluckStrings: [] as number[],
    lastStepAudioTime: 0,
    stepDuration: 60 / 85 / 4,
    stringVib: [0, 0, 0, 0, 0, 0],
    stringPhase: [0, 0, 0, 0, 0, 0],
    stringColor: ['#9e7c56', '#9e7c56', '#9e7c56', '#64748b', '#64748b', '#64748b'],
    particles: [] as Particle[],
  });

  const liveRef = useRef({
    isDark,
    playMode: effectivePlayMode,
    beatLoopEnabled,
    safeFocusBeat,
    bpm,
    stringZoneMode,
    effectiveCapo,
    metronomeOn,
    subdivTickOn,
    patA: draftA,
    patB: draftB,
    alignedA,
    alignedB,
    diffSteps,
    gridLen,
    stepsPerBeat,
    swingRatio,
    isCompound68,
    chordSequence,
    halfBarTimeline: buildHalfBarTimeline(chordSequence),
    activeChordSlotIdx: visualState.chordSlotIdx,
    activePreset,
    activeVoicing: visualState.voicing,
    locale,
    ghostFallbackCallout: t.rhythmLab.ghostFallbackCallout,
    canvasDown: t.rhythmLab.canvasDown,
    canvasUp: t.rhythmLab.canvasUp,
    cellGhostDown: t.rhythmLab.cellGhostDown,
    cellGhostUp: t.rhythmLab.cellGhostUp,
    fretOnly: t.fretboard.fretOnly,
    fretWithConcert: t.fretboard.fretWithConcert,
    capoNutLabel: t.fretboard.capoNut,
  });
  liveRef.current = {
    isDark,
    playMode: effectivePlayMode,
    beatLoopEnabled,
    safeFocusBeat,
    bpm,
    stringZoneMode,
    effectiveCapo,
    metronomeOn,
    subdivTickOn,
    patA: draftA,
    patB: draftB,
    alignedA,
    alignedB,
    diffSteps,
    gridLen,
    stepsPerBeat,
    swingRatio,
    isCompound68,
    chordSequence,
    halfBarTimeline: buildHalfBarTimeline(chordSequence),
    activeChordSlotIdx: visualState.chordSlotIdx,
    activePreset,
    activeVoicing: visualState.voicing,
    locale,
    ghostFallbackCallout: t.rhythmLab.ghostFallbackCallout,
    canvasDown: t.rhythmLab.canvasDown,
    canvasUp: t.rhythmLab.canvasUp,
    cellGhostDown: t.rhythmLab.cellGhostDown,
    cellGhostUp: t.rhythmLab.cellGhostUp,
    fretOnly: t.fretboard.fretOnly,
    fretWithConcert: t.fretboard.fretWithConcert,
    capoNutLabel: t.fretboard.capoNut,
  };

  const triggerStringVibrations = useCallback(
    (struckIndices: number[], dir: 'D' | 'U', track: 'A' | 'B', isMute = false) => {
      const wrap = canvasWrapRef.current;
      if (!wrap) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      const topPad = 30;
      const botPad = 42;
      const spacing = (h - topPad - botPad) / 5;
      const marginLeft = 74;
      const marginRight = 22;
      const boardW = Math.max(120, w - marginLeft - marginRight);
      const pickX = marginLeft + boardW * 0.87;
      const dark = liveRef.current.isDark;
      const color = isMute
        ? dark
          ? '#fb7185'
          : '#e11d48'
        : track === 'A'
          ? dark
            ? '#f59e0b'
            : '#d97706'
          : dark
            ? '#14b8a6'
            : '#0d9488';
      const m = animMotionRef.current;

      struckIndices.forEach((strIdx) => {
        if (strIdx < 0 || strIdx > 5) return;
        m.stringVib[strIdx] = isMute ? 0.45 : 1.0;
        m.stringPhase[strIdx] = 0;
        m.stringColor[strIdx] = color;

        // Matches DynamicFretboard orientation: 1st string (5) on top, 6th string (0) on bottom
        const y = topPad + (5 - strIdx) * spacing;
        const count = isMute ? 2 : 4;
        for (let p = 0; p < count; p++) {
          m.particles.push({
            x: pickX + (Math.random() - 0.5) * 14,
            y,
            vx: (Math.random() - 0.5) * 2.2,
            // Down strum (6->1) sweeps upward visually; Up strum (1->6) sweeps downward
            vy: (dir === 'D' ? -1 : 1) * (Math.random() * 1.5 + 0.5),
            life: 1.0,
            color,
          });
        }
      });
    },
    []
  );

  const stopPlayback = useCallback(() => {
    schedStateRef.current.isPlaying = false;
    if (schedulerTimerRef.current !== null) {
      window.clearTimeout(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    countInTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    countInTimeoutsRef.current = [];
    setCountInBeat(null);
    visualQueueRef.current = [];
    animMotionRef.current.activeStepIdx = -1;
    setIsPlaying(false);
    setVisualState((prev) => ({
      ...prev,
      stepIdx: -1,
      calloutText: null,
      isKeyGhost: false,
    }));
  }, []);

  const resolveCallout = (
    track: 'A' | 'B',
    stepIdx: number,
    aligned: AlignedLabStep,
    category: 'strum' | 'pluck'
  ): { isKeyGhost: boolean; text: string | null } => {
    const lr = liveRef.current;
    if (
      lr.activePreset?.callout &&
      lr.activePreset.callout.track === track &&
      lr.activePreset.callout.stepIdx === stepIdx
    ) {
      return {
        isKeyGhost: aligned.step.type === 'rest',
        text: lr.activePreset.callout.text[lr.locale],
      };
    }
    if (
      category === 'strum' &&
      aligned.step.type === 'rest' &&
      !aligned.isFillerRest &&
      lr.diffSteps.has(stepIdx)
    ) {
      return {
        isKeyGhost: true,
        text: lr.ghostFallbackCallout,
      };
    }
    return { isKeyGhost: false, text: null };
  };

  const scheduleStep = useCallback((stepIdx: number, barIdx: number, time: number) => {
    const lr = liveRef.current;
    const track: 'A' | 'B' =
      lr.playMode === 'A' ? 'A' : lr.playMode === 'B' ? 'B' : barIdx % 2 === 0 ? 'A' : 'B';

    const pattern = track === 'A' ? lr.patA : lr.patB;
    const alignedList = track === 'A' ? lr.alignedA : lr.alignedB;
    const aligned = alignedList[stepIdx];
    if (!aligned) return;

    const halfIdx = barIdx * 2 + (stepIdx >= Math.floor(lr.gridLen / 2) ? 1 : 0);
    const chordSlotIdx =
      lr.halfBarTimeline.length > 0
        ? lr.halfBarTimeline[halfIdx % lr.halfBarTimeline.length]
        : barIdx % Math.max(1, lr.chordSequence.length);
    const chordEntry =
      lr.chordSequence[chordSlotIdx] ?? {
        chordId: 'C',
        name: 'C',
        concertName: null,
        voicing: CHORD_DB.C.voicings[0],
      };

    if (lr.metronomeOn && stepIdx % lr.stepsPerBeat === 0) {
      audioEngine.playClick(stepIdx === 0, time);
    } else if (lr.subdivTickOn && stepIdx % lr.stepsPerBeat !== 0) {
      audioEngine.playSubdivClick(time);
    }

    const step = aligned.step;
    let struckStrings: number[] = [];

    if (step.type === 'strum') {
      const dir = step.economyDir === 'U' ? 'U' : 'D';
      const range =
        dir === 'U'
          ? 'high'
          : lr.stringZoneMode === 'full'
            ? 'full'
            : step.strumRange ?? 'full';
      struckStrings = audioEngine.strumChord(chordEntry.voicing, lr.effectiveCapo, {
        direction: dir,
        range,
        accent: Boolean(step.accent),
        spreadMs: dir === 'U' ? 16 : 20,
        startAt: time,
      });
    } else if (step.type === 'mute') {
      audioEngine.playMutedChunk(step.accent ?? true, time);
      struckStrings = [0, 1, 2, 3, 4, 5].filter((s) => chordEntry.voicing.frets[s] !== null);
    } else if (step.type === 'pluck') {
      if (step.pluckTargets && step.pluckTargets.length > 0) {
        struckStrings = audioEngine.pluckVoicingStrings(
          chordEntry.voicing,
          lr.effectiveCapo,
          step.pluckTargets,
          Boolean(step.accent),
          time
        );
      } else if (step.pluckTarget) {
        const sIdx = audioEngine.pluckVoicingString(
          chordEntry.voicing,
          lr.effectiveCapo,
          step.pluckTarget,
          Boolean(step.accent),
          time
        );
        if (sIdx !== null) struckStrings = [sIdx];
      }
    }

    const { isKeyGhost, text: calloutText } = resolveCallout(
      track,
      stepIdx,
      aligned,
      pattern.category
    );

    const stepDuration = 60 / lr.bpm / lr.stepsPerBeat;

    visualQueueRef.current.push({
      time,
      stepIdx,
      barIdx,
      chordSlotIdx,
      track,
      chordId: chordEntry.chordId,
      concertName: chordEntry.concertName,
      voicing: chordEntry.voicing,
      aligned,
      category: pattern.category,
      struckStrings,
      stepDuration,
      isKeyGhost,
      calloutText,
    });
  }, []);

  const runScheduler = useCallback(() => {
    if (!schedStateRef.current.isPlaying) return;
    const now = audioEngine.getCurrentTime();

    while (schedStateRef.current.nextNoteTime < now + SCHEDULE_AHEAD_TIME) {
      const lr = liveRef.current;
      const beatStart = (lr.safeFocusBeat - 1) * lr.stepsPerBeat;
      const beatEnd = Math.min(lr.gridLen - 1, beatStart + lr.stepsPerBeat - 1);

      let stepIdx = schedStateRef.current.currentStep;
      if (lr.beatLoopEnabled) {
        if (stepIdx < beatStart || stepIdx > beatEnd) stepIdx = beatStart;
      } else if (stepIdx >= lr.gridLen) {
        stepIdx = 0;
      }

      scheduleStep(stepIdx, schedStateRef.current.barCount, schedStateRef.current.nextNoteTime);

      const baseStepSec = 60 / lr.bpm / lr.stepsPerBeat;
      const secondsPerStep = computeSwungStepDuration(
        stepIdx,
        baseStepSec,
        lr.swingRatio,
        lr.isCompound68
      );
      schedStateRef.current.nextNoteTime += secondsPerStep;
      let nextStep = stepIdx + 1;

      if (lr.beatLoopEnabled) {
        if (nextStep > beatEnd) {
          nextStep = beatStart;
          schedStateRef.current.barCount += 1;
        }
      } else if (nextStep >= lr.gridLen) {
        nextStep = 0;
        schedStateRef.current.barCount += 1;
      }
      schedStateRef.current.currentStep = nextStep;
    }

    schedulerTimerRef.current = window.setTimeout(runScheduler, LOOKAHEAD_MS);
  }, [scheduleStep]);

  const startPlayback = useCallback(() => {
    const ctx = audioEngine.ensureReady();
    if (!ctx) return;
    const lr = liveRef.current;
    const startStep = lr.beatLoopEnabled ? (lr.safeFocusBeat - 1) * lr.stepsPerBeat : 0;

    countInTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    countInTimeoutsRef.current = [];

    let firstNoteTime = ctx.currentTime + 0.05;
    if (countInEnabled) {
      const beatSec = 60 / lr.bpm;
      for (let b = 0; b < 4; b++) {
        const beatTime = firstNoteTime + b * beatSec;
        audioEngine.playClick(b === 0, beatTime);
        const delayMs = Math.max(0, (beatTime - ctx.currentTime) * 1000);
        const tid = window.setTimeout(() => {
          setCountInBeat(b + 1);
        }, delayMs);
        countInTimeoutsRef.current.push(tid);
      }
      const clearTid = window.setTimeout(() => {
        setCountInBeat(null);
      }, Math.max(0, (firstNoteTime + 4 * beatSec - ctx.currentTime) * 1000));
      countInTimeoutsRef.current.push(clearTid);
      firstNoteTime += 4 * beatSec;
    }

    schedStateRef.current = {
      isPlaying: true,
      currentStep: startStep,
      barCount: 0,
      nextNoteTime: firstNoteTime,
    };
    visualQueueRef.current = [];
    setIsPlaying(true);
    runScheduler();
  }, [runScheduler, countInEnabled]);

  const resetPlayback = useCallback(() => {
    const wasPlaying = schedStateRef.current.isPlaying;
    stopPlayback();
    if (wasPlaying) {
      startPlayback();
    }
  }, [startPlayback, stopPlayback]);

  // Audition a specific step (can accept an explicit step override for instant edit feedback)
  const auditionStep = useCallback(
    (
      track: 'A' | 'B',
      stepIdx: number,
      overrideStep?: RhythmStep,
      overrideCategory?: 'strum' | 'pluck'
    ) => {
      const ctx = audioEngine.ensureReady();
      if (!ctx) return;

      const lr = liveRef.current;
      const pattern = track === 'A' ? lr.patA : lr.patB;
      const category = overrideCategory ?? pattern.category;
      const fallbackAligned = (track === 'A' ? lr.alignedA : lr.alignedB)[stepIdx];
      const step = overrideStep ?? fallbackAligned?.step;
      if (!step) return;

      const swingDir: 'D' | 'U' =
        step.type === 'rest'
          ? step.ghostDir ?? (stepIdx % 2 === 0 ? 'D' : 'U')
          : step.economyDir === 'U'
            ? 'U'
            : 'D';

      const resolvedSlotIdx =
        lr.activeChordSlotIdx >= 0 && lr.activeChordSlotIdx < lr.chordSequence.length
          ? lr.activeChordSlotIdx
          : 0;
      const chordEntry = lr.chordSequence[resolvedSlotIdx] ?? {
        chordId: 'C',
        name: 'C',
        concertName: null,
        voicing: CHORD_DB.C.voicings[0],
      };

      let struckStrings: number[] = [];

      if (step.type === 'strum') {
        const dir = step.economyDir === 'U' ? 'U' : 'D';
        const range =
          dir === 'U'
            ? 'high'
            : lr.stringZoneMode === 'full'
              ? 'full'
              : step.strumRange ?? 'full';
        struckStrings = audioEngine.strumChord(chordEntry.voicing, lr.effectiveCapo, {
          direction: dir,
          range,
          accent: Boolean(step.accent),
          spreadMs: dir === 'U' ? 16 : 20,
        });
        triggerStringVibrations(struckStrings, dir, track);
      } else if (step.type === 'mute') {
        audioEngine.playMutedChunk(step.accent ?? true);
        struckStrings = [0, 1, 2, 3, 4, 5].filter((s) => chordEntry.voicing.frets[s] !== null);
        triggerStringVibrations(struckStrings, 'D', track, true);
      } else if (step.type === 'pluck') {
        if (step.pluckTargets && step.pluckTargets.length > 0) {
          struckStrings = audioEngine.pluckVoicingStrings(
            chordEntry.voicing,
            lr.effectiveCapo,
            step.pluckTargets,
            Boolean(step.accent)
          );
        } else if (step.pluckTarget) {
          const sIdx = audioEngine.pluckVoicingString(
            chordEntry.voicing,
            lr.effectiveCapo,
            step.pluckTarget,
            Boolean(step.accent)
          );
          if (sIdx !== null) struckStrings = [sIdx];
        }
        triggerStringVibrations(struckStrings, 'D', track);
      } else {
        audioEngine.playSubdivClick();
      }

      const alignedForCallout: AlignedLabStep = fallbackAligned ?? {
        stepIdx,
        step,
        swingDir,
        isFillerRest: false,
      };
      const { isKeyGhost, text: calloutText } = resolveCallout(
        track,
        stepIdx,
        { ...alignedForCallout, step },
        category
      );

      const m = animMotionRef.current;
      m.activeStepIdx = stepIdx;
      m.activeTrack = track;
      m.activeCategory = category;
      m.activeDir = swingDir;
      m.activeIsGhost = step.type === 'rest';
      m.activeIsKeyGhost = isKeyGhost;
      m.activeIsMute = step.type === 'mute';
      m.activePluckStrings = struckStrings;
      m.lastStepAudioTime = ctx.currentTime;
      m.stepDuration = 60 / lr.bpm / lr.stepsPerBeat;

      setVisualState({
        stepIdx,
        chordSlotIdx: resolvedSlotIdx,
        track,
        chordId: chordEntry.chordId,
        concertName: chordEntry.concertName,
        voicing: chordEntry.voicing,
        calloutText,
        isKeyGhost,
      });

      if (!schedStateRef.current.isPlaying) {
        if (auditionTimeoutRef.current !== null) {
          window.clearTimeout(auditionTimeoutRef.current);
        }
        auditionTimeoutRef.current = window.setTimeout(() => {
          if (!schedStateRef.current.isPlaying) {
            animMotionRef.current.activeStepIdx = -1;
            setVisualState((prev) => ({
              ...prev,
              stepIdx: -1,
              calloutText: null,
              isKeyGhost: false,
            }));
          }
        }, 440);
      }
    },
    [triggerStringVibrations]
  );

  // Spacebar shortcut for Play/Pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      e.preventDefault();
      if (schedStateRef.current.isPlaying) stopPlayback();
      else startPlayback();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [startPlayback, stopPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback();
      if (auditionTimeoutRef.current !== null) {
        window.clearTimeout(auditionTimeoutRef.current);
      }
    };
  }, [stopPlayback]);

  // 60fps Theme-Matched Canvas Render & Visual Sync Loop (Warm Spruce Light vs Rosewood Dark)
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = canvasWrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w <= 0 || h <= 0) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let rafId = 0;

    const drawFrame = () => {
      if (schedStateRef.current.isPlaying) {
        const now = audioEngine.getCurrentTime();
        let latestEv: VisualQueueEvent | null = null;
        while (visualQueueRef.current.length > 0 && visualQueueRef.current[0].time <= now) {
          latestEv = visualQueueRef.current.shift()!;
          if (latestEv.struckStrings.length > 0) {
            triggerStringVibrations(
              latestEv.struckStrings,
              latestEv.aligned.swingDir,
              latestEv.track,
              latestEv.aligned.step.type === 'mute'
            );
          }
        }
        if (latestEv) {
          const m = animMotionRef.current;
          m.activeStepIdx = latestEv.stepIdx;
          m.activeTrack = latestEv.track;
          m.activeCategory = latestEv.category;
          m.activeDir = latestEv.aligned.swingDir;
          m.activeIsGhost = latestEv.aligned.step.type === 'rest';
          m.activeIsKeyGhost = latestEv.isKeyGhost;
          m.activeIsMute = latestEv.aligned.step.type === 'mute';
          m.activePluckStrings = latestEv.struckStrings;
          m.lastStepAudioTime = latestEv.time;
          m.stepDuration = latestEv.stepDuration;

          setVisualState({
            stepIdx: latestEv.stepIdx,
            chordSlotIdx: latestEv.chordSlotIdx,
            track: latestEv.track,
            chordId: latestEv.chordId,
            concertName: latestEv.concertName,
            voicing: latestEv.voicing,
            calloutText: latestEv.calloutText,
            isKeyGhost: latestEv.isKeyGhost,
          });
        }
      }

      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w > 0 && h > 0) {
        const lr = liveRef.current;
        const dark = lr.isDark;
        const voicing = lr.activeVoicing;
        ctx.clearRect(0, 0, w, h);

        // Exact palette matching DynamicFretboard (Light Maple Neck vs Dark Rosewood Neck)
        const pal = dark
          ? {
              woodTop: '#211f24',
              woodMid: '#1a191e',
              woodBot: '#151418',
              woodStroke: '#2d2b33',
              inlay: '#d4d4d8',
              inlayOpacity: 0.18,
              nutFill: '#d4d4d8',
              nutStroke: '#71717a',
              capoText: '#fbbf24',
              fretWire: '#52525b',
              fretEdge: '#71717a',
              strLabel: '#a1a1aa',
              strWound: '#c49b72',
              strPlain: '#b4b4bd',
              strMuted: '#3f3f46',
              muteText: '#71717a',
              openFill: '#27272a',
              openStroke: '#a1a1aa',
              openText: '#f4f4f5',
              fretNum: '#a1a1aa',
              fretNumCapo: '#fcd34d',
              barreFill: '#475569',
              barreStroke: '#94a3b8',
              stdDotFill: '#e2e8f0',
              stdDotText: '#0f172a',
              stdDotStroke: '#18181b',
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
              capoText: '#b45309',
              fretWire: '#c3b8a6',
              fretEdge: '#9b907d',
              strLabel: '#64748b',
              strWound: '#9e7c56',
              strPlain: '#64748b',
              strMuted: '#d0c7b8',
              muteText: '#94a3b8',
              openFill: '#ffffff',
              openStroke: '#64748b',
              openText: '#334155',
              fretNum: '#64748b',
              fretNumCapo: '#b45309',
              barreFill: '#475569',
              barreStroke: '#cbd5e1',
              stdDotFill: '#334155',
              stdDotText: '#ffffff',
              stdDotStroke: '#f8fafc',
            };

        const marginLeft = 74;
        const marginRight = 22;
        const topPad = 30;
        const botPad = 42;
        const boardW = Math.max(120, w - marginLeft - marginRight);
        const boardH = Math.max(100, h - topPad - botPad);
        const stringGap = boardH / 5;
        const yOfString = (sIdx: number) => topPad + (5 - sIdx) * stringGap;

        // Compute fret window matching active chord voicing, leaving rightmost fret open for right-hand pick
        const posFrets = voicing.frets.filter((f): f is number => f !== null && f > 0);
        const maxPosFret = posFrets.length > 0 ? Math.max(...posFrets) : 3;
        const minPosFret = posFrets.length > 0 ? Math.min(...posFrets) : 1;
        const startFret = maxPosFret <= 4 ? 1 : Math.max(1, minPosFret - 1);
        const numFrets = maxPosFret <= 4 ? 5 : Math.max(5, maxPosFret - startFret + 2);
        const fretW = boardW / numFrets;
        const xOfFret = (fretNum: number) => marginLeft + (fretNum - startFret + 0.5) * fretW;

        // 1. Fretboard Wood Base (identical to DynamicFretboard)
        const woodGrad = ctx.createLinearGradient(0, topPad - 8, 0, topPad + boardH + 8);
        woodGrad.addColorStop(0, pal.woodTop);
        woodGrad.addColorStop(0.5, pal.woodMid);
        woodGrad.addColorStop(1, pal.woodBot);
        drawRoundedRectPath(ctx, marginLeft, topPad - 8, boardW, boardH + 16, 6);
        ctx.fillStyle = woodGrad;
        ctx.fill();
        ctx.strokeStyle = pal.woodStroke;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 2. Position Inlay Dots
        for (let i = 0; i < numFrets; i++) {
          const fretNum = startFret + i;
          if (!INLAY_FRETS.has(fretNum)) continue;
          const cx = xOfFret(fretNum);
          const midY = topPad + boardH / 2;
          ctx.save();
          ctx.globalAlpha = pal.inlayOpacity;
          ctx.fillStyle = pal.inlay;
          if (fretNum === 12) {
            ctx.beginPath();
            ctx.arc(cx, midY - stringGap, 6, 0, Math.PI * 2);
            ctx.arc(cx, midY + stringGap, 6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(cx, midY, 6.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 3. Vertical Fret Wires + Bone Nut / Capo Bar
        for (let i = 0; i <= numFrets; i++) {
          const x = marginLeft + i * fretW;
          const isLeftEdge = i === 0;
          if (isLeftEdge && startFret === 1) {
            if (lr.effectiveCapo > 0) {
              const capoGrad = ctx.createLinearGradient(x - 5, 0, x + 5, 0);
              capoGrad.addColorStop(0, '#d97706');
              capoGrad.addColorStop(0.5, '#fbbf24');
              capoGrad.addColorStop(1, '#b45309');
              drawRoundedRectPath(ctx, x - 5, topPad - 14, 10, boardH + 28, 4);
              ctx.fillStyle = capoGrad;
              ctx.fill();
              ctx.strokeStyle = '#fef3c7';
              ctx.lineWidth = 1;
              ctx.stroke();

              ctx.fillStyle = pal.capoText;
              ctx.font = '700 11px Inter, system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(lr.capoNutLabel(lr.effectiveCapo), x, 11);
            } else {
              drawRoundedRectPath(ctx, x - 3, topPad - 9, 6, boardH + 18, 2);
              ctx.fillStyle = pal.nutFill;
              ctx.fill();
              ctx.strokeStyle = pal.nutStroke;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          } else {
            ctx.beginPath();
            ctx.moveTo(x, topPad - 8);
            ctx.lineTo(x, topPad + boardH + 8);
            ctx.strokeStyle = isLeftEdge ? pal.fretEdge : pal.fretWire;
            ctx.lineWidth = isLeftEdge ? 2.5 : 1.75;
            ctx.stroke();
          }
        }

        // 4. 6 Horizontal Guitar Strings (TOP = 1st string e, BOTTOM = 6th string E)
        const m = animMotionRef.current;
        for (let sIdx = 0; sIdx < 6; sIdx++) {
          const y = yOfString(sIdx);
          const vib = m.stringVib[sIdx];
          const isMuted = voicing.frets[sIdx] === null;
          const thickness = 3.2 - sIdx * 0.4;

          // Left string name (e, B, G, D, A, E)
          ctx.fillStyle = vib > 0.14 ? m.stringColor[sIdx] : pal.strLabel;
          ctx.font = `${vib > 0.14 ? '700' : '600'} 12px Inter, system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(STRING_NAMES_STD[sIdx], 18, y);

          // Soft active glow halo (matches DynamicFretboard emerald glow)
          if (vib > 0.08) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(marginLeft, y);
            ctx.lineTo(marginLeft + boardW, y);
            ctx.strokeStyle = m.stringColor[sIdx];
            ctx.lineWidth = thickness + 5;
            ctx.globalAlpha = 0.24 * vib;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }

          // String line or real-time vibrating wave
          ctx.beginPath();
          ctx.moveTo(marginLeft, y);
          if (vib > 0.02) {
            const amp = vib * (5.8 - sIdx * 0.42);
            const segments = 28;
            for (let s = 1; s <= segments; s++) {
              const frac = s / segments;
              const x = marginLeft + boardW * frac;
              const env = Math.sin(Math.PI * frac);
              const offset = Math.sin(m.stringPhase[sIdx] + frac * Math.PI * 3) * amp * env;
              ctx.lineTo(x, y + offset);
            }
            ctx.strokeStyle = m.stringColor[sIdx];
            ctx.lineWidth = thickness + 0.8;
          } else {
            ctx.lineTo(marginLeft + boardW, y);
            ctx.strokeStyle = isMuted
              ? pal.strMuted
              : sIdx <= 2
                ? pal.strWound
                : pal.strPlain;
            ctx.lineWidth = thickness;
            ctx.globalAlpha = isMuted ? 0.5 : 0.92;
          }
          ctx.stroke();
          ctx.globalAlpha = 1;

          // Open (0) / Muted (×) indicator to the left of the nut
          if (isMuted) {
            ctx.fillStyle = pal.muteText;
            ctx.font = '700 14px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('×', marginLeft - 24, y);
          } else if (voicing.frets[sIdx] === 0) {
            const isOpenActive = vib > 0.14;
            ctx.beginPath();
            ctx.arc(marginLeft - 24, y, 10, 0, Math.PI * 2);
            ctx.fillStyle = isOpenActive ? m.stringColor[sIdx] : pal.openFill;
            ctx.fill();
            ctx.strokeStyle = isOpenActive ? m.stringColor[sIdx] : pal.openStroke;
            ctx.lineWidth = 1.6;
            ctx.stroke();

            ctx.fillStyle = isOpenActive ? (dark ? '#09090b' : '#ffffff') : pal.openText;
            ctx.font = '700 10.5px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('0', marginLeft - 24, y + 0.5);
          }

          m.stringVib[sIdx] *= 0.91;
          m.stringPhase[sIdx] += 0.65;
        }

        // 5. Bottom Fret Number Labels (matches DynamicFretboard)
        for (let i = 0; i < numFrets; i++) {
          const fretNum = startFret + i;
          const cx = xOfFret(fretNum);
          const concertFret = fretNum + lr.effectiveCapo;
          ctx.fillStyle = lr.effectiveCapo > 0 ? pal.fretNumCapo : pal.fretNum;
          ctx.font = '600 12px Inter, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            lr.effectiveCapo > 0
              ? lr.fretWithConcert(fretNum, concertFret)
              : lr.fretOnly(fretNum),
            cx,
            h - 14
          );
        }

        // 6. Active Chord Voicing Barres & Finger Dots (identical visual language to DynamicFretboard)
        const barreFingerSet = new Set<string>();
        if (voicing.barres && voicing.barres.length > 0) {
          voicing.barres.forEach((b) => {
            if (b.fret < startFret || b.fret >= startFret + numFrets) return;
            barreFingerSet.add(`${b.finger}:${b.fret}`);
            const bx = xOfFret(b.fret);
            const y1 = yOfString(b.fromString);
            const y2 = yOfString(b.toString);
            const topY = Math.min(y1, y2) - 12;
            const bHeight = Math.abs(y2 - y1) + 24;
            drawRoundedRectPath(ctx, bx - 12, topY, 24, bHeight, 12);
            ctx.fillStyle = pal.barreFill;
            ctx.fill();
            ctx.strokeStyle = pal.barreStroke;
            ctx.lineWidth = 1.8;
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = '700 11px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(b.finger), bx, topY + bHeight / 2);
          });
        }

        for (let sIdx = 0; sIdx < 6; sIdx++) {
          const fret = voicing.frets[sIdx];
          if (fret === null || fret <= 0) continue;
          if (fret < startFret || fret >= startFret + numFrets) continue;
          const finger = voicing.fingers[sIdx];
          if (finger !== null && barreFingerSet.has(`${finger}:${fret}`)) continue;

          const dx = xOfFret(fret);
          const dy = yOfString(sIdx);
          const isThumb = finger === 'T';
          const fillColor = isThumb ? '#e11d48' : pal.stdDotFill;
          const textColor = isThumb ? '#ffffff' : pal.stdDotText;
          const strokeColor = isThumb ? '#fda4af' : pal.stdDotStroke;

          ctx.beginPath();
          ctx.arc(dx, dy, 13.5, 0, Math.PI * 2);
          ctx.fillStyle = fillColor;
          ctx.fill();
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 1.8;
          ctx.stroke();

          if (finger !== null) {
            ctx.fillStyle = textColor;
            ctx.font = '700 11.5px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(finger), dx, dy + 0.5);
          }
        }

        // 7. Right-Hand Pick / Fingerstyle PIMA Track (clean rightmost zone, aligned with 1e top / 6E bottom)
        const pickX = marginLeft + boardW * 0.87;
        const accentColor =
          m.activeTrack === 'A'
            ? dark
              ? '#f59e0b'
              : '#d97706'
            : dark
              ? '#14b8a6'
              : '#0d9488';
        const onAccentText = dark ? '#09090b' : '#ffffff';

        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.moveTo(pickX, topPad - 12);
        ctx.lineTo(pickX, topPad + boardH + 12);
        ctx.strokeStyle = m.activeIsKeyGhost
          ? dark
            ? 'rgba(251, 113, 133, 0.6)'
            : 'rgba(225, 29, 72, 0.55)'
          : dark
            ? 'rgba(255, 255, 255, 0.16)'
            : 'rgba(138, 120, 96, 0.38)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();

        if (m.activeCategory === 'pluck' && m.activeStepIdx >= 0 && m.activePluckStrings.length > 0) {
          const sorted = [...m.activePluckStrings].sort((a, b) => a - b);
          if (sorted.length > 1) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(pickX, yOfString(sorted[0]));
            ctx.lineTo(pickX, yOfString(sorted[sorted.length - 1]));
            ctx.strokeStyle = accentColor;
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 3]);
            ctx.stroke();
            ctx.restore();
          }

          sorted.forEach((strIdx) => {
            const py = yOfString(strIdx);
            const tag = getPluckFingerTag(strIdx);
            ctx.save();
            ctx.translate(pickX, py);
            ctx.beginPath();
            ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
            ctx.fillStyle = accentColor;
            ctx.shadowColor = accentColor;
            ctx.shadowBlur = dark ? 14 : 7;
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.fillStyle = onAccentText;
            ctx.font = '800 11px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(tag, 0, 0.5);
            ctx.restore();
          });
        } else {
          // Strumming pick sweep aligned with standard TAB orientation:
          // Down strum (D, 6->1, TAB ↑) sweeps UPWARD from bottom (6th E) to top (1st e)
          // Up strum   (U, 1->6, TAB ↓) sweeps DOWNWARD from top (1st e) to bottom (6th E)
          const yTop = yOfString(5) - 10;
          const yBot = yOfString(0) + 10;
          let pickY = yBot - 2;
          const isGhost = m.activeIsGhost;
          const isKeyGhost = m.activeIsKeyGhost;
          const isMute = m.activeIsMute;
          const currentDir = m.activeDir;

          if (m.activeStepIdx >= 0) {
            const now = audioEngine.getCurrentTime();
            const elapsed = Math.max(0, now - m.lastStepAudioTime);
            const progress = Math.min(1, elapsed / Math.max(0.05, m.stepDuration));
            const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);

            pickY =
              currentDir === 'D'
                ? yBot - (yBot - yTop) * eased
                : yTop + (yBot - yTop) * eased;
          }

          const ghostOffsetX = isGhost ? 18 : 0;
          const px = pickX + ghostOffsetX;

          ctx.save();
          ctx.translate(px, pickY);

          if (isGhost) {
            ctx.beginPath();
            ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
            ctx.fillStyle = isKeyGhost
              ? dark
                ? 'rgba(251, 113, 133, 0.22)'
                : 'rgba(225, 29, 72, 0.14)'
              : dark
                ? 'rgba(148, 163, 184, 0.16)'
                : 'rgba(100, 116, 139, 0.14)';
            ctx.fill();
            ctx.setLineDash([4, 3]);
            ctx.strokeStyle = isKeyGhost
              ? dark
                ? '#fb7185'
                : '#e11d48'
              : dark
                ? '#a1a1aa'
                : '#64748b';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = isKeyGhost
              ? dark
                ? '#fda4af'
                : '#be123c'
              : dark
                ? '#d4d4d8'
                : '#334155';
            ctx.font = '700 9.5px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              currentDir === 'D' ? lr.cellGhostDown : lr.cellGhostUp,
              0,
              0
            );
          } else if (isMute) {
            const muteColor = dark ? '#fb7185' : '#e11d48';
            ctx.beginPath();
            ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
            ctx.fillStyle = muteColor;
            ctx.shadowColor = muteColor;
            ctx.shadowBlur = dark ? 14 : 7;
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.fillStyle = onAccentText;
            ctx.font = '800 12px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('×', 0, 0.5);
          } else {
            // Triangle points UP (▲) on Down-strum (6->1), DOWN (▼) on Up-strum (1->6)
            const tipY = currentDir === 'D' ? -14 : 14;
            const baseY = currentDir === 'D' ? 9 : -9;
            ctx.beginPath();
            ctx.moveTo(0, tipY);
            ctx.lineTo(-10.5, baseY);
            ctx.lineTo(10.5, baseY);
            ctx.closePath();
            ctx.fillStyle = accentColor;
            ctx.shadowColor = accentColor;
            ctx.shadowBlur = dark ? 14 : 7;
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.fillStyle = onAccentText;
            ctx.font = '800 10px Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              currentDir === 'D' ? lr.canvasDown : lr.canvasUp,
              0,
              currentDir === 'D' ? 2.5 : -2.5
            );
          }
          ctx.restore();
        }

        // Floating hit particles
        for (let i = m.particles.length - 1; i >= 0; i--) {
          const p = m.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.045;
          if (p.life <= 0) {
            m.particles.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.5 * p.life, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [triggerStringVibrations]);

  // Helper to update a track draft cleanly
  const updateTrackDraft = (
    track: 'A' | 'B',
    updater: (cur: RhythmPattern) => RhythmPattern,
    markDirty = true
  ) => {
    if (track === 'A') {
      setDraftA((cur) => updater(cur));
      if (markDirty) setIsDirtyA(true);
    } else {
      setDraftB((cur) => updater(cur));
      if (markDirty) setIsDirtyB(true);
    }
    if (markDirty) setSelectedPresetId(null);
  };

  // Manual Editor: promote 8-step 4/4 draft to 16-step automatically if editing an odd 16th slot
  const ensureEditableStepIndex = (
    pat: RhythmPattern,
    alignedIdx: number
  ): { working: RhythmPattern; rawIdx: number } => {
    if (pat.steps.length === gridLen) {
      return { working: clonePattern(pat), rawIdx: alignedIdx };
    }
    if (pat.steps.length === 8 && gridLen === 16) {
      return {
        working: buildPatternForMeter(pat, '4/4-16', pat.category),
        rawIdx: alignedIdx,
      };
    }
    return {
      working: clonePattern(pat),
      rawIdx: Math.min(alignedIdx, pat.steps.length - 1),
    };
  };

  // Edit Step Click (Strumming cycles smartly; Plucking cycles common strings; Shift toggles accent)
  const handleEditStepClick = (track: 'A' | 'B', alignedIdx: number, shiftKey: boolean) => {
    const curPat = track === 'A' ? draftA : draftB;
    const { working, rawIdx } = ensureEditableStepIndex(curPat, alignedIdx);
    const step = working.steps[rawIdx];
    if (!step) return;

    const labels = getDefaultLabelsForMeter(getMeterKey(working));
    const slotLabel = labels[rawIdx] ?? step.label;

    if (shiftKey && step.type !== 'rest') {
      const toggled: RhythmStep = { ...step, accent: !step.accent };
      working.steps[rawIdx] = toggled;
      working.subtitle = formatPatternSubtitle(working);
      updateTrackDraft(track, () => working);
      auditionStep(track, alignedIdx, toggled, working.category);
      return;
    }

    if (working.category === 'strum') {
      const isDownBeatPos = rawIdx % 2 === 0;
      let nextStep: RhythmStep;
      if (step.type === 'rest') {
        const dir: 'D' | 'U' = isDownBeatPos ? 'D' : 'U';
        nextStep = {
          label: slotLabel,
          type: 'strum',
          economyDir: dir,
          alternateDir: dir,
          accent: rawIdx === 0,
          strumRange: rawIdx === 0 ? 'full' : dir === 'U' ? 'high' : 'high',
        };
      } else if (step.type === 'strum') {
        if (isDownBeatPos && step.economyDir === 'D') {
          nextStep = {
            label: `${slotLabel}(切)`,
            type: 'mute',
            economyDir: 'D',
            alternateDir: 'D',
            accent: true,
          };
        } else if (!isDownBeatPos && step.economyDir === 'U') {
          nextStep = {
            label: slotLabel,
            type: 'strum',
            economyDir: 'D',
            alternateDir: 'D',
            accent: false,
            strumRange: 'high',
          };
        } else if (isDownBeatPos && step.economyDir === 'U') {
          nextStep = makeRestStep(slotLabel, rawIdx);
        } else {
          nextStep = {
            label: `${slotLabel}(切)`,
            type: 'mute',
            economyDir: 'D',
            alternateDir: 'D',
            accent: true,
          };
        }
      } else {
        // mute -> opposite direction or rest
        if (isDownBeatPos) {
          nextStep = {
            label: slotLabel,
            type: 'strum',
            economyDir: 'U',
            alternateDir: 'U',
            accent: false,
            strumRange: 'high',
          };
        } else {
          nextStep = makeRestStep(slotLabel, rawIdx);
        }
      }

      working.steps[rawIdx] = nextStep;
      working.subtitle = formatPatternSubtitle(working);
      updateTrackDraft(track, () => working);
      auditionStep(track, alignedIdx, nextStep, 'strum');
    } else {
      // Plucking cell click cycles through PLUCK_CYCLE_PRESETS -> rest
      const currentIdx = PLUCK_CYCLE_PRESETS.findIndex((preset) => {
        if (step.type !== 'pluck') return false;
        if (preset.targets) {
          const cur = (step.pluckTargets ?? []).map(String).sort().join(',');
          const tgt = preset.targets.map(String).sort().join(',');
          return cur === tgt;
        }
        return !step.pluckTargets?.length && step.pluckTarget === preset.target;
      });

      let nextStep: RhythmStep;
      if (step.type !== 'pluck') {
        const first = PLUCK_CYCLE_PRESETS[0];
        nextStep = {
          label: first.label,
          type: 'pluck',
          pluckTarget: first.target,
          economyDir: rawIdx % 2 === 0 ? 'D' : 'U',
          alternateDir: rawIdx % 2 === 0 ? 'D' : 'U',
          accent: rawIdx === 0,
        };
      } else if (currentIdx >= 0 && currentIdx < PLUCK_CYCLE_PRESETS.length - 1) {
        const nxt = PLUCK_CYCLE_PRESETS[currentIdx + 1];
        nextStep = {
          label: nxt.label,
          type: 'pluck',
          pluckTarget: nxt.target,
          pluckTargets: nxt.targets ? [...nxt.targets] : undefined,
          economyDir: rawIdx % 2 === 0 ? 'D' : 'U',
          alternateDir: rawIdx % 2 === 0 ? 'D' : 'U',
          accent: rawIdx === 0,
        };
      } else {
        nextStep = makeRestStep(slotLabel, rawIdx);
      }

      working.steps[rawIdx] = nextStep;
      working.subtitle = formatPatternSubtitle(working);
      updateTrackDraft(track, () => working);
      auditionStep(track, alignedIdx, nextStep, 'pluck');
    }
  };

  // Direct TAB String Toggle for Plucking Edit Mode (supports single notes & multi-string pinches!)
  const handlePluckStringToggle = (
    track: 'A' | 'B',
    alignedIdx: number,
    stringNum: 1 | 2 | 3 | 4 | 5 | 6
  ) => {
    const curPat = track === 'A' ? draftA : draftB;
    const { working, rawIdx } = ensureEditableStepIndex(curPat, alignedIdx);
    const step = working.steps[rawIdx];
    if (!step) return;

    const activeVoicing = visualState.voicing;
    const bassStrNum = stringIdxToNumber(getBassStringIdx(activeVoicing));

    // Resolve current targets into numeric string numbers (keeping 'bass' symbolic if toggling another string)
    let targets: PluckTarget[] = [];
    if (step.type === 'pluck') {
      if (step.pluckTargets && step.pluckTargets.length > 0) {
        targets = [...step.pluckTargets];
      } else if (step.pluckTarget) {
        targets = [step.pluckTarget];
      }
    }

    const existingIdx = targets.findIndex((tg) =>
      tg === 'bass' ? bassStrNum === stringNum : tg === stringNum
    );

    if (existingIdx >= 0) {
      targets.splice(existingIdx, 1);
    } else {
      const targetToAdd: PluckTarget = stringNum === bassStrNum && stringNum >= 4 ? 'bass' : stringNum;
      if (targets.length >= 4) targets.shift();
      targets.push(targetToAdd);
    }

    const labels = getDefaultLabelsForMeter(getMeterKey(working));
    let nextStep: RhythmStep;
    if (targets.length === 0) {
      nextStep = makeRestStep(labels[rawIdx] ?? '·', rawIdx);
    } else if (targets.length === 1) {
      nextStep = {
        label: formatPluckStepLabel(targets),
        type: 'pluck',
        pluckTarget: targets[0],
        economyDir: rawIdx % 2 === 0 ? 'D' : 'U',
        alternateDir: rawIdx % 2 === 0 ? 'D' : 'U',
        accent: rawIdx === 0,
      };
    } else {
      nextStep = {
        label: formatPluckStepLabel(targets),
        type: 'pluck',
        pluckTargets: targets,
        economyDir: rawIdx % 2 === 0 ? 'D' : 'U',
        alternateDir: rawIdx % 2 === 0 ? 'D' : 'U',
        accent: rawIdx === 0,
      };
    }

    working.steps[rawIdx] = nextStep;
    working.subtitle = formatPatternSubtitle(working);
    updateTrackDraft(track, () => working);
    auditionStep(track, alignedIdx, nextStep, 'pluck');
  };

  // Right-click clears a step to rest in Edit Mode
  const handleClearSingleStep = (track: 'A' | 'B', alignedIdx: number) => {
    if (!editMode) return;
    const curPat = track === 'A' ? draftA : draftB;
    const { working, rawIdx } = ensureEditableStepIndex(curPat, alignedIdx);
    const labels = getDefaultLabelsForMeter(getMeterKey(working));
    const cleared = makeRestStep(labels[rawIdx] ?? '·', rawIdx);
    working.steps[rawIdx] = cleared;
    working.subtitle = formatPatternSubtitle(working);
    updateTrackDraft(track, () => working);
    auditionStep(track, alignedIdx, cleared, working.category);
  };

  // Switch track category (strum <-> pluck) in Edit Mode
  const handleChangeTrackCategory = (track: 'A' | 'B', nextCat: 'strum' | 'pluck') => {
    const curPat = track === 'A' ? draftA : draftB;
    if (curPat.category === nextCat) return;
    const next = buildPatternForMeter(curPat, getMeterKey(curPat), nextCat);
    updateTrackDraft(track, () => next);
  };

  // Switch track meter/grid in Edit Mode (keeps Track A & B in compatible time group when comparing)
  const handleChangeTrackMeter = (track: 'A' | 'B', nextMeter: MeterGridKey) => {
    const curPat = track === 'A' ? draftA : draftB;
    const otherPat = track === 'A' ? draftB : draftA;
    const nextCur = buildPatternForMeter(curPat, nextMeter, curPat.category);
    updateTrackDraft(track, () => nextCur);

    if (isCompareMode && getCompatibilityGroup(nextCur) !== getCompatibilityGroup(otherPat)) {
      const otherTrack = track === 'A' ? 'B' : 'A';
      const nextOther = buildPatternForMeter(otherPat, nextMeter, otherPat.category);
      updateTrackDraft(otherTrack, () => nextOther);
    }
    schedStateRef.current.currentStep = 0;
  };

  // Copy Track A -> B or B -> A
  const handleCopyTrack = (from: 'A' | 'B') => {
    const source = clonePattern(from === 'A' ? draftA : draftB);
    if (from === 'A') {
      setDraftB(source);
      setBaseBId(baseAId);
      setIsDirtyB(true);
      hasManualCompareBRef.current = true;
    } else {
      setDraftA(source);
      setBaseAId(baseBId);
      setIsDirtyA(true);
    }
    setSelectedPresetId(null);
  };

  // Clear all steps on a track
  const handleClearTrack = (track: 'A' | 'B') => {
    updateTrackDraft(track, (cur) => {
      const copy = clonePattern(cur);
      const labels = getDefaultLabelsForMeter(getMeterKey(copy));
      copy.steps = labels.map((lbl, idx) => makeRestStep(lbl, idx));
      copy.subtitle = formatPatternSubtitle(copy);
      return copy;
    });
  };

  // Revert a dirty track back to its base pattern
  const handleRevertTrack = (track: 'A' | 'B') => {
    const targetId = track === 'A' ? baseAId : baseBId;
    const base = allPatterns.find((p) => p.id === targetId);
    if (!base) return;
    if (track === 'A') {
      setDraftA(clonePattern(base));
      setIsDirtyA(false);
    } else {
      setDraftB(clonePattern(base));
      setIsDirtyB(false);
    }
  };

  // Save current track draft into localStorage custom patterns
  const handleCommitSaveCustom = (track: 'A' | 'B') => {
    const trimmed = saveNameInput.trim();
    if (!trimmed) return;
    const source = clonePattern(track === 'A' ? draftA : draftB);
    const customId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const saved: RhythmPattern = {
      ...source,
      id: customId,
      name: trimmed,
      subtitle: formatPatternSubtitle(source),
    };
    setCustomPatterns((prev) => [...prev, saved]);
    if (track === 'A') {
      setBaseAId(customId);
      setDraftA(clonePattern(saved));
      setIsDirtyA(false);
    } else {
      setBaseBId(customId);
      setDraftB(clonePattern(saved));
      setIsDirtyB(false);
    }
    setSavingTrack(null);
    setSaveNameInput('');
  };

  const handleDeleteCustomPattern = (patternId: string, track: 'A' | 'B') => {
    setCustomPatterns((prev) => prev.filter((p) => p.id !== patternId));
    const fallback = RHYTHM_PATTERNS[6];
    if (baseAId === patternId || track === 'A') {
      if (baseAId === patternId) {
        setBaseAId(fallback.id);
        setDraftA(clonePattern(fallback));
        setIsDirtyA(false);
      }
    }
    if (baseBId === patternId || track === 'B') {
      if (baseBId === patternId) {
        setBaseBId(RHYTHM_PATTERNS[7].id);
        setDraftB(clonePattern(RHYTHM_PATTERNS[7]));
        setIsDirtyB(false);
      }
    }
  };

  const handleSelectPreset = (preset: RhythmComparisonPreset) => {
    const pA = allPatterns.find((p) => p.id === preset.patternAId) ?? RHYTHM_PATTERNS[6];
    const pB = allPatterns.find((p) => p.id === preset.patternBId) ?? RHYTHM_PATTERNS[7];
    hasManualCompareBRef.current = false;
    setSelectedPresetId(preset.id);
    setBaseAId(pA.id);
    setBaseBId(pB.id);
    setDraftA(clonePattern(pA));
    setDraftB(clonePattern(pB));
    setIsDirtyA(false);
    setIsDirtyB(false);
    setBpm(preset.defaultBpm);
    setFocusBeat(preset.focusBeat);
    setStringZoneMode(preset.defaultStringZone);
    schedStateRef.current.currentStep = 0;
  };

  const handleSelectSinglePattern = (pat: RhythmPattern) => {
    setSelectedPresetId(null);
    setBaseAId(pat.id);
    setDraftA(clonePattern(pat));
    setIsDirtyA(false);
    schedStateRef.current.currentStep = 0;
    if (!schedStateRef.current.isPlaying) {
      animMotionRef.current.activeTrack = 'A';
      setVisualState((prev) => ({ ...prev, track: 'A', calloutText: null, isKeyGhost: false }));
    }
  };

  const handleSwitchLabMode = (nextMode: LabMode) => {
    if (nextMode === labMode) return;
    if (nextMode === 'single') {
      setLabMode('single');
      setSavingTrack((cur) => (cur === 'B' ? null : cur));
      animMotionRef.current.activeTrack = 'A';
      setVisualState((prev) => ({
        ...prev,
        track: 'A',
        calloutText: null,
        isKeyGhost: false,
      }));
      schedStateRef.current.currentStep = 0;
      return;
    }

    // Switching Single -> Compare: keep active pattern on Track A and ensure Track B is compatible & helpful
    const needAutoPair =
      getCompatibilityGroup(draftA) !== getCompatibilityGroup(draftB) ||
      (draftA.id === draftB.id && !isDirtyA && !isDirtyB) ||
      (!hasManualCompareBRef.current && !isDirtyB && !selectedPresetId);

    if (needAutoPair) {
      const matchedAsA = !isDirtyA
        ? RHYTHM_COMPARISON_PRESETS.find((p) => p.patternAId === draftA.id)
        : undefined;
      const matchedAsB =
        !isDirtyA && !matchedAsA
          ? RHYTHM_COMPARISON_PRESETS.find((p) => p.patternBId === draftA.id)
          : undefined;

      if (matchedAsA) {
        const partner = allPatterns.find((p) => p.id === matchedAsA.patternBId);
        if (partner) {
          setBaseBId(partner.id);
          setDraftB(clonePattern(partner));
          setIsDirtyB(false);
          setSelectedPresetId(matchedAsA.id);
          setFocusBeat(matchedAsA.focusBeat);
        }
      } else if (matchedAsB) {
        const partner = allPatterns.find((p) => p.id === matchedAsB.patternAId);
        if (partner) {
          setBaseBId(partner.id);
          setDraftB(clonePattern(partner));
          setIsDirtyB(false);
          setSelectedPresetId(null);
          setFocusBeat(matchedAsB.focusBeat);
        }
      } else {
        const group = getCompatibilityGroup(draftA);
        const fallbackB =
          allPatterns.find((p) => p.id !== draftA.id && getCompatibilityGroup(p) === group) ??
          draftA;
        setBaseBId(fallbackB.id);
        setDraftB(clonePattern(fallbackB));
        setIsDirtyB(false);
        setSelectedPresetId(null);
      }
    }

    setLabMode('compare');
    const previewTrack: 'A' | 'B' = playMode === 'B' ? 'B' : 'A';
    animMotionRef.current.activeTrack = previewTrack;
    setVisualState((prev) => ({ ...prev, track: previewTrack }));
    schedStateRef.current.currentStep = 0;
  };

  // Quick Chord Select (locks single chord & auditions immediately when idle)
  const handleQuickSelectChord = (chordId: string) => {
    const def = CHORD_DB[chordId];
    if (!def) return;
    const voicing = def.voicings[0];
    const concertName =
      effectiveCapo > 0 ? transposeChordName(def, effectiveCapo, preferFlats) : null;
    setChordSource('single');
    setSingleChordId(def.id);
    schedStateRef.current.barCount = 0;
    setVisualState((prev) => ({
      ...prev,
      chordSlotIdx: 0,
      chordId: def.id,
      concertName,
      voicing,
    }));
    if (!schedStateRef.current.isPlaying) {
      const struck = audioEngine.strumChord(voicing, effectiveCapo, {
        direction: 'D',
        accent: true,
        spreadMs: 20,
      });
      triggerStringVibrations(struck, 'D', visualState.track);
    }
  };

  // Switch between Diatonic Progression Templates, Synced Custom Queue/Playlists, and Synced Pair
  const handleSwitchChordSource = (next: 'template' | 'queue' | 'pair') => {
    setChordSource(next);
    setSingleChordId(null);
    schedStateRef.current.barCount = 0;
  };

  // Select Diatonic Classic Progression Template (synced two-way with 调式和声)
  const handleSelectTemplate = (templateId: string) => {
    if (!templateId) return;
    setChordSource('template');
    setSingleChordId(null);
    schedStateRef.current.barCount = 0;
    onApplyTemplate(templateId);
  };

  // Audition & preview one chord pill from the active progression strip
  const handlePreviewProgressionChord = (slotIdx: number) => {
    const entry = chordSequence[slotIdx];
    if (!entry) return;
    if (!schedStateRef.current.isPlaying) {
      setVisualState((prev) => ({
        ...prev,
        chordSlotIdx: slotIdx,
        chordId: entry.chordId,
        concertName: entry.concertName,
        voicing: entry.voicing,
      }));
      const struck = audioEngine.strumChord(entry.voicing, effectiveCapo, {
        direction: 'D',
        accent: true,
        spreadMs: 20,
      });
      triggerStringVibrations(struck, 'D', visualState.track);
    }
  };

  const handleCustomPatternChange = (track: 'A' | 'B', nextId: string) => {
    const nextPat = allPatterns.find((p) => p.id === nextId);
    if (!nextPat) return;
    setSelectedPresetId(null);

    if (!isCompareMode) {
      setBaseAId(nextId);
      setDraftA(clonePattern(nextPat));
      setIsDirtyA(false);
      schedStateRef.current.currentStep = 0;
      return;
    }

    const nextGroup = getCompatibilityGroup(nextPat);
    if (track === 'A') {
      setBaseAId(nextId);
      setDraftA(clonePattern(nextPat));
      setIsDirtyA(false);
      if (getCompatibilityGroup(draftB) !== nextGroup) {
        const fallbackB =
          allPatterns.find((p) => p.id !== nextId && getCompatibilityGroup(p) === nextGroup) ??
          nextPat;
        setBaseBId(fallbackB.id);
        setDraftB(clonePattern(fallbackB));
        setIsDirtyB(false);
      }
    } else {
      hasManualCompareBRef.current = true;
      setBaseBId(nextId);
      setDraftB(clonePattern(nextPat));
      setIsDirtyB(false);
      if (getCompatibilityGroup(draftA) !== nextGroup) {
        const fallbackA =
          allPatterns.find((p) => p.id !== nextId && getCompatibilityGroup(p) === nextGroup) ??
          nextPat;
        setBaseAId(fallbackA.id);
        setDraftA(clonePattern(fallbackA));
        setIsDirtyA(false);
      }
    }
    schedStateRef.current.currentStep = 0;
  };

  const handleSwapTracks = () => {
    hasManualCompareBRef.current = true;
    setSelectedPresetId(null);
    setBaseAId(baseBId);
    setBaseBId(baseAId);
    setDraftA(draftB);
    setDraftB(draftA);
    setIsDirtyA(isDirtyB);
    setIsDirtyB(isDirtyA);
  };

  const getStepCellCaption = (item: AlignedLabStep, category: 'strum' | 'pluck') => {
    const s = item.step;
    if (category === 'strum') {
      if (s.type === 'mute') return `×${t.rhythmLab.cellMute}`;
      if (s.type === 'strum') {
        return s.economyDir === 'U' ? `↓${t.rhythmLab.cellUp}` : `↑${t.rhythmLab.cellDown}`;
      }
      return item.swingDir === 'D' ? t.rhythmLab.cellGhostDown : t.rhythmLab.cellGhostUp;
    }
    if (s.type === 'pluck') {
      return getRhythmStepLabel(s.label);
    }
    return '·';
  };

  const countSounding = (list: AlignedLabStep[]) =>
    list.filter((item) => item.step.type !== 'rest').length;

  const patAText = draftA.id.startsWith('custom-')
    ? { name: draftA.name, subtitle: draftA.subtitle }
    : getRhythmPatternText(draftA);
  const patBText = draftB.id.startsWith('custom-')
    ? { name: draftB.name, subtitle: draftB.subtitle }
    : getRhythmPatternText(draftB);

  const trackASummary =
    activePreset && activePreset.patternAId === draftA.id
      ? activePreset.trackABadge[locale]
      : t.rhythmLab.hitsPerBar(countSounding(alignedA), draftA.category === 'strum');
  const trackBSummary =
    activePreset && activePreset.patternBId === draftB.id
      ? activePreset.trackBBadge[locale]
      : t.rhythmLab.hitsPerBar(countSounding(alignedB), draftB.category === 'strum');

  const strumPatterns = useMemo(
    () => RHYTHM_PATTERNS.filter((p) => p.category === 'strum'),
    []
  );
  const pluckPatterns = useMemo(
    () => RHYTHM_PATTERNS.filter((p) => p.category === 'pluck'),
    []
  );

  const timeSubdivLabel =
    gridLen === 16
      ? t.rhythmLab.gridBadge16(draftA.timeSignature)
      : gridLen === 8
        ? t.rhythmLab.gridBadge8(draftA.timeSignature)
        : t.rhythmLab.gridBadgeCompound(draftA.timeSignature);

  const renderTrackCard = (
    track: 'A' | 'B',
    pattern: RhythmPattern,
    baseId: string,
    isDirty: boolean,
    aligned: AlignedLabStep[],
    summaryBadge: string
  ) => {
    const isA = track === 'A';
    const isDimmed = isPlaying && visualState.stepIdx >= 0 && visualState.track !== track;
    const patName = isA ? patAText.name : patBText.name;
    const isCustomSelected = baseId.startsWith('custom-');
    const meterKey = getMeterKey(pattern);

    return (
      <div
        className={`space-y-2.5 rounded-xl border p-3 transition-opacity duration-150 sm:p-4 ${
          isA
            ? 'border-amber-300/80 bg-amber-50/35 dark:border-amber-500/35 dark:bg-amber-950/15'
            : 'border-teal-300/80 bg-teal-50/35 dark:border-teal-500/35 dark:bg-teal-950/15'
        } ${isDimmed ? 'opacity-55' : 'opacity-100'}`}
      >
        {/* Track Header with Pattern Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                isA ? 'bg-amber-500' : 'bg-teal-500'
              }`}
            />
            <span
              className={`text-[13px] font-bold ${
                isA
                  ? 'text-amber-800 dark:text-amber-300'
                  : 'text-teal-800 dark:text-teal-300'
              }`}
            >
              {isCompareMode
                ? `${isA ? t.rhythmLab.trackALabel : t.rhythmLab.trackBLabel} · ${patName}`
                : patName}
            </span>
            {isDirty && (
              <span className="rounded-md border border-emerald-300/90 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300">
                {t.rhythmLab.editedBadge}
              </span>
            )}
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                isA
                  ? 'bg-amber-100/90 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200'
                  : 'bg-teal-100/90 text-teal-800 dark:bg-teal-500/15 dark:text-teal-200'
              }`}
            >
              {summaryBadge}
            </span>
          </div>

          <select
            aria-label={
              isCompareMode
                ? isA
                  ? t.rhythmLab.selectTrackAAria
                  : t.rhythmLab.selectTrackBAria
                : t.rhythmLab.selectPatternAria
            }
            value={baseId}
            onChange={(e) => handleCustomPatternChange(track, e.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[12px] font-medium text-zinc-800 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {customPatterns.length > 0 && (
              <optgroup label={t.rhythmLab.optgroupCustom}>
                {customPatterns.map((p) => (
                  <option key={p.id} value={p.id}>
                    ★ {p.name} ({p.timeSignature} · {p.steps.length})
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label={t.rhythmLab.optgroupStrum}>
              {strumPatterns.map((p) => (
                <option key={p.id} value={p.id}>
                  {getRhythmPatternText(p).name} ({p.timeSignature} · {p.steps.length})
                </option>
              ))}
            </optgroup>
            <optgroup label={t.rhythmLab.optgroupPluck}>
              {pluckPatterns.map((p) => (
                <option key={p.id} value={p.id}>
                  {getRhythmPatternText(p).name} ({p.timeSignature} · {p.steps.length})
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Manual Edit Toolbar (visible in Edit Mode) */}
        {editMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200/80 bg-white/85 px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/75">
            <div className="flex flex-wrap items-center gap-2">
              {/* Strum / Pluck Category Switch */}
              <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
                {(['strum', 'pluck'] as const).map((cat) => {
                  const active = pattern.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleChangeTrackCategory(track, cat)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {cat === 'strum' ? t.rhythmLab.catStrumShort : t.rhythmLab.catPluckShort}
                    </button>
                  );
                })}
              </div>

              {/* Meter & Subdivision Switch */}
              <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
                {(
                  [
                    { id: '4/4-16', label: '4/4 · 16' },
                    { id: '4/4-8', label: '4/4 · 8' },
                    { id: '3/4-6', label: '3/4 · 6' },
                    { id: '6/8-6', label: '6/8 · 6' },
                  ] as { id: MeterGridKey; label: string }[]
                ).map((m) => {
                  const active = meterKey === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleChangeTrackMeter(track, m.id)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors ${
                        active
                          ? 'bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Track Actions: Copy (Compare Only) / Clear / Revert / Save / Delete */}
            <div className="flex flex-wrap items-center gap-1.5">
              {isCompareMode && (
                <button
                  type="button"
                  onClick={() => handleCopyTrack(track)}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  <Copy className="h-3 w-3" />
                  {isA ? t.rhythmLab.copyAToB : t.rhythmLab.copyBToA}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleClearTrack(track)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                <Eraser className="h-3 w-3" />
                {t.rhythmLab.clearTrack}
              </button>
              {isDirty && (
                <button
                  type="button"
                  onClick={() => handleRevertTrack(track)}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  <Undo2 className="h-3 w-3" />
                  {t.rhythmLab.revertTrack}
                </button>
              )}

              {savingTrack === track ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCommitSaveCustom(track);
                  }}
                  className="inline-flex items-center gap-1"
                >
                  <input
                    type="text"
                    autoFocus
                    maxLength={24}
                    value={saveNameInput}
                    onChange={(e) => setSaveNameInput(e.target.value)}
                    placeholder={t.rhythmLab.saveNamePlaceholder}
                    className="w-32 rounded-md border border-emerald-400 bg-white px-2 py-0.5 text-[11px] text-zinc-900 focus:outline-none dark:border-emerald-500 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                  >
                    {t.rhythmLab.confirmSave}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSavingTrack(null);
                      setSaveNameInput('');
                    }}
                    className="rounded-md px-1.5 py-1 text-[11px] text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                  >
                    ×
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSavingTrack(track);
                    setSaveNameInput(
                      `${patName}${isDirty ? t.rhythmLab.customSuffix : ''}`.slice(0, 22)
                    );
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-950/80"
                >
                  <Save className="h-3 w-3" />
                  {t.rhythmLab.saveCustomBtn}
                </button>
              )}

              {isCustomSelected && (
                <button
                  type="button"
                  title={t.rhythmLab.deleteCustomTitle}
                  onClick={() => handleDeleteCustomPattern(baseId, track)}
                  className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Synchronized SVG TAB + Clickable Step Grid */}
        <div className="studio-scroll w-full overflow-x-auto pb-1">
          <div className={gridLen >= 16 ? 'min-w-[680px]' : 'min-w-[520px]'}>
            <RhythmTabSvg
              track={track}
              pattern={pattern}
              alignedSteps={aligned}
              stepsPerBeat={stepsPerBeat}
              diffSteps={diffSteps}
              focusBeat={safeFocusBeat}
              showFocusBeat={isCompareMode || beatLoopEnabled}
              activeStepIdx={visualState.track === track ? visualState.stepIdx : -1}
              stringZoneMode={stringZoneMode}
              voicing={visualState.voicing}
              isDark={isDark}
              editMode={editMode}
              ghostDownLabel={t.rhythmLab.cellGhostDown}
              ghostUpLabel={t.rhythmLab.cellGhostUp}
              onStepClick={(idx, shiftKey) => {
                if (editMode) handleEditStepClick(track, idx, shiftKey);
                else auditionStep(track, idx);
              }}
              onStepRightClick={(idx) => handleClearSingleStep(track, idx)}
              onPluckStringToggle={(idx, strNum) =>
                handlePluckStringToggle(track, idx, strNum)
              }
            />

            <div
              className="mt-1.5 grid gap-1"
              style={{ gridTemplateColumns: `repeat(${gridLen}, minmax(0, 1fr))` }}
            >
              {aligned.map((item, idx) => {
                const isBeatStart = idx % stepsPerBeat === 0;
                const isDiff = diffSteps.has(idx);
                const isRest = item.step.type === 'rest';
                const isMute = item.step.type === 'mute';
                const isKeyGhostCell =
                  pattern.category === 'strum' && isRest && !item.isFillerRest && isDiff;
                const isActiveCell =
                  visualState.stepIdx === idx && visualState.track === track;

                let cellClass = '';
                if (isActiveCell) {
                  if (isKeyGhostCell || isMute) {
                    cellClass =
                      'scale-[1.04] border-rose-500 bg-rose-500 text-white shadow-sm dark:border-rose-400 dark:bg-rose-500/90';
                  } else if (isA) {
                    cellClass =
                      'scale-[1.04] border-amber-500 bg-amber-500 text-zinc-950 shadow-sm dark:border-amber-400';
                  } else {
                    cellClass =
                      'scale-[1.04] border-teal-500 bg-teal-500 text-zinc-950 shadow-sm dark:border-teal-400';
                  }
                } else if (isKeyGhostCell) {
                  cellClass =
                    'border-dashed border-rose-400 bg-rose-50 text-rose-700 hover:bg-rose-100/80 dark:border-rose-400/80 dark:bg-rose-500/15 dark:text-rose-200';
                } else if (isMute) {
                  cellClass =
                    'border-rose-300 bg-rose-50/80 text-rose-700 hover:bg-rose-100 dark:border-rose-500/50 dark:bg-rose-500/15 dark:text-rose-300';
                } else if (!isRest) {
                  if (isA) {
                    cellClass = isDiff
                      ? 'border-rose-400 bg-amber-100/90 text-amber-950 hover:bg-amber-200/80 dark:border-rose-400/80 dark:bg-amber-500/20 dark:text-amber-100'
                      : 'border-amber-300/80 bg-white text-amber-950 hover:bg-amber-50 dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-200';
                  } else {
                    cellClass = isDiff
                      ? 'border-rose-400 bg-teal-100/90 text-teal-950 hover:bg-teal-200/80 dark:border-rose-400/80 dark:bg-teal-500/20 dark:text-teal-100'
                      : 'border-teal-300/80 bg-white text-teal-950 hover:bg-teal-50 dark:border-teal-500/35 dark:bg-teal-500/12 dark:text-teal-200';
                  }
                } else {
                  cellClass = editMode
                    ? 'border-dashed border-zinc-300 bg-white/75 text-zinc-400 hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-500 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300'
                    : 'border-zinc-200/80 bg-zinc-50/80 text-zinc-400 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-500';
                }

                return (
                  <button
                    key={`cell-${track}-${idx}`}
                    type="button"
                    onClick={(e) => {
                      if (editMode) handleEditStepClick(track, idx, e.shiftKey);
                      else auditionStep(track, idx);
                    }}
                    onContextMenu={(e) => {
                      if (!editMode) return;
                      e.preventDefault();
                      handleClearSingleStep(track, idx);
                    }}
                    className={`flex cursor-pointer select-none flex-col items-center justify-center gap-0.5 rounded-lg border px-0.5 py-1.5 transition-all duration-75 ${cellClass}`}
                  >
                    <span
                      className={`font-mono text-[10px] leading-none ${
                        isActiveCell
                          ? 'font-extrabold opacity-95'
                          : isBeatStart
                            ? 'font-extrabold text-zinc-800 dark:text-zinc-200'
                            : 'opacity-70'
                      }`}
                    >
                      {stepLabels[idx] ?? idx + 1}
                    </span>
                    <span className="truncate text-[11px] font-bold leading-none">
                      {getStepCellCaption(item, pattern.category)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const singleFilterTabs: { id: SinglePatternFilter; label: string }[] = [
    { id: 'all', label: t.rhythmLab.filterAll(allPatterns.length) },
    {
      id: 'strum',
      label: t.rhythmLab.filterStrum(
        allPatterns.filter((p) => p.category === 'strum').length
      ),
    },
    {
      id: 'pluck',
      label: t.rhythmLab.filterPluck(
        allPatterns.filter((p) => p.category === 'pluck').length
      ),
    },
    ...(customPatterns.length > 0
      ? [{ id: 'custom' as const, label: t.rhythmLab.filterCustom(customPatterns.length) }]
      : []),
  ];

  return (
    <div className="space-y-4">
      {/* Header Card: Clean Studio Toolbar + Single-Pattern Picker / A-B Compare */}
      <section className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
        {/* Top Row: Clean Title + Meter Badge | Lab Mode Switch + Beat Loop */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[16px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-[17px]">
              {t.rhythmLab.title}
            </h1>
            <span className="inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-600 dark:border-zinc-700/80 dark:bg-zinc-800/75 dark:text-zinc-300">
              {timeSubdivLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Primary Lab Mode Switch: Single Pattern vs A/B Compare */}
            <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/80">
              <button
                type="button"
                onClick={() => handleSwitchLabMode('single')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-all sm:px-3 sm:text-[13px] ${
                  !isCompareMode
                    ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <ListMusic className="h-3.5 w-3.5" />
                <span>{t.rhythmLab.labModeSingle}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLabMode('compare')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-all sm:px-3 sm:text-[13px] ${
                  isCompareMode
                    ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
                <span>{t.rhythmLab.labModeCompare}</span>
              </button>
            </div>

            {/* Compact Beat Slice Loop (Neutral when OFF, Rose when Active) */}
            <div
              className={`inline-flex items-center gap-1 rounded-xl border p-1 transition-colors ${
                beatLoopEnabled
                  ? 'border-rose-300/90 bg-rose-50/80 dark:border-rose-500/40 dark:bg-rose-500/15'
                  : 'border-zinc-200/90 bg-zinc-50/80 dark:border-zinc-700/80 dark:bg-zinc-800/60'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  const next = !beatLoopEnabled;
                  setBeatLoopEnabled(next);
                  if (next && schedStateRef.current.isPlaying) {
                    schedStateRef.current.currentStep = (safeFocusBeat - 1) * stepsPerBeat;
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-all ${
                  beatLoopEnabled
                    ? 'bg-rose-600 text-white shadow-xs dark:bg-rose-500'
                    : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-700/60'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    beatLoopEnabled ? 'bg-white' : 'bg-zinc-400 dark:bg-zinc-500'
                  }`}
                />
                {t.rhythmLab.loopFocusBeat(safeFocusBeat)}
              </button>
              <div className="inline-flex items-center gap-0.5 pl-0.5">
                {Array.from({ length: beatCount }, (_, idx) => {
                  const b = idx + 1;
                  const active = safeFocusBeat === b;
                  return (
                    <button
                      key={b}
                      type="button"
                      title={t.rhythmLab.focusBeatAria(b)}
                      onClick={() => {
                        setFocusBeat(b);
                        if (beatLoopEnabled && schedStateRef.current.isPlaying) {
                          schedStateRef.current.currentStep = (b - 1) * stepsPerBeat;
                        }
                      }}
                      className={`h-6 w-6 rounded-md text-[11px] font-bold tabular-nums transition-colors ${
                        active
                          ? beatLoopEnabled
                            ? 'bg-white text-rose-700 shadow-xs ring-1 ring-rose-300 dark:bg-zinc-900 dark:text-rose-300 dark:ring-rose-500/50'
                            : 'bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-200/90 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700'
                          : beatLoopEnabled
                            ? 'text-rose-600/70 hover:bg-rose-100/70 dark:text-rose-300/60 dark:hover:bg-rose-500/20'
                            : 'text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-700/60 dark:hover:text-zinc-200'
                      }`}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Mode Body: Manual Single Right-Hand Rhythm Picker vs A/B Compare Controls & Presets (Hidden in Stage Mode) */}
        {!stageMode && (
        !isCompareMode ? (
          <div className="mt-3.5 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/80">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-zinc-600 dark:text-zinc-300">
                <ListMusic className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{t.rhythmLab.singlePickerHeading}</span>
              </div>
              <div className="inline-flex rounded-lg bg-zinc-100/95 p-0.5 dark:bg-zinc-800/80">
                {singleFilterTabs.map((tab) => {
                  const active = singleCategoryFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSingleCategoryFilter(tab.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="studio-scroll flex gap-2 overflow-x-auto pb-1">
              {visibleSinglePatterns.map((pat) => {
                const isCustom = pat.id.startsWith('custom-');
                const patText = isCustom
                  ? { name: pat.name, subtitle: pat.subtitle }
                  : getRhythmPatternText(pat);
                const active = baseAId === pat.id && !isDirtyA;
                const isEditedBase = baseAId === pat.id && isDirtyA;
                return (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => handleSelectSinglePattern(pat)}
                    className={`flex shrink-0 flex-col items-start rounded-xl border px-3 py-2 text-left transition-all ${
                      active
                        ? 'border-emerald-400 bg-emerald-50/90 text-emerald-950 ring-1 ring-emerald-200/80 dark:border-emerald-500/70 dark:bg-emerald-950/45 dark:text-emerald-100 dark:ring-emerald-500/30'
                        : isEditedBase
                          ? 'border-dashed border-emerald-300/90 bg-emerald-50/35 text-zinc-900 dark:border-emerald-600/60 dark:bg-emerald-950/20 dark:text-zinc-100'
                          : 'border-zinc-200 bg-zinc-50/75 text-zinc-800 hover:border-emerald-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-emerald-700/70 dark:hover:bg-zinc-800/80'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2.5">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-bold leading-snug">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            pat.category === 'strum' ? 'bg-amber-500' : 'bg-teal-500'
                          }`}
                        />
                        {isCustom ? `★ ${patText.name}` : patText.name}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                          active
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200'
                            : 'bg-zinc-200/75 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {pat.timeSignature}
                      </span>
                    </div>
                    <span
                      className={`mt-1 font-mono text-[11px] leading-snug tracking-tight ${
                        active
                          ? 'text-emerald-700/90 dark:text-emerald-300/90'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {patText.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-3.5 space-y-3 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/80">
            {/* Compare Playback Channel Switch + Clean Active Pair & Core Diff Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/75 px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="inline-flex rounded-lg bg-zinc-200/70 p-0.5 dark:bg-zinc-800">
                {(['A', 'B', 'AB'] as PlayMode[]).map((m) => {
                  const active = playMode === m;
                  const label =
                    m === 'A'
                      ? t.rhythmLab.modeOnlyA
                      : m === 'B'
                        ? t.rhythmLab.modeOnlyB
                        : t.rhythmLab.modeAlternateAB;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setPlayMode(m);
                        if (!schedStateRef.current.isPlaying) {
                          const previewTrack: 'A' | 'B' = m === 'B' ? 'B' : 'A';
                          animMotionRef.current.activeTrack = previewTrack;
                          setVisualState((prev) => ({ ...prev, track: previewTrack }));
                        }
                      }}
                      className={`rounded-md px-2.5 py-1 text-[12px] font-semibold transition-all ${
                        active
                          ? m === 'A'
                            ? 'bg-amber-500 text-zinc-950 shadow-xs'
                            : m === 'B'
                              ? 'bg-teal-500 text-zinc-950 shadow-xs'
                              : 'bg-emerald-600 text-white shadow-xs dark:bg-emerald-500 dark:text-zinc-950'
                          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <div className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    {patAText.name}
                  </span>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500">vs</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400">
                    <span className="h-2 w-2 rounded-full bg-teal-500" />
                    {patBText.name}
                  </span>
                </div>
                <span className="inline-flex items-center rounded-md border border-rose-200/90 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300">
                  {activePreset
                    ? activePreset.diffBadge[locale]
                    : t.rhythmLab.customDiffBadge(diffSteps.size)}
                </span>
              </div>
            </div>

            {/* Built-in Comparison Presets */}
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-zinc-600 dark:text-zinc-300">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.rhythmLab.presetsHeading}</span>
                </div>
                <div className="inline-flex rounded-lg bg-zinc-100/95 p-0.5 dark:bg-zinc-800/80">
                  {(
                    [
                      { id: 'all', label: t.rhythmLab.filterAll(RHYTHM_COMPARISON_PRESETS.length) },
                      {
                        id: 'strum',
                        label: t.rhythmLab.filterStrum(
                          RHYTHM_COMPARISON_PRESETS.filter((p) => p.category === 'strum').length
                        ),
                      },
                      {
                        id: 'pluck',
                        label: t.rhythmLab.filterPluck(
                          RHYTHM_COMPARISON_PRESETS.filter((p) => p.category === 'pluck').length
                        ),
                      },
                      {
                        id: 'hybrid',
                        label: t.rhythmLab.filterHybrid(
                          RHYTHM_COMPARISON_PRESETS.filter((p) => p.category === 'hybrid').length
                        ),
                      },
                    ] as { id: RhythmLabCategory; label: string }[]
                  ).map((tab) => {
                    const active = categoryFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCategoryFilter(tab.id)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          active
                            ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="studio-scroll flex gap-2 overflow-x-auto pb-1">
                {visiblePresets.map((preset) => {
                  const active = selectedPresetId === preset.id && !isDirtyA && !isDirtyB;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`flex shrink-0 flex-col items-start rounded-xl border px-3 py-2 text-left transition-all ${
                        active
                          ? 'border-emerald-400 bg-emerald-50/90 text-emerald-950 ring-1 ring-emerald-200/80 dark:border-emerald-500/70 dark:bg-emerald-950/45 dark:text-emerald-100 dark:ring-emerald-500/30'
                          : 'border-zinc-200 bg-zinc-50/75 text-zinc-800 hover:border-emerald-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-emerald-700/70 dark:hover:bg-zinc-800/80'
                      }`}
                    >
                      <span className="text-[12px] font-bold leading-snug">{preset.title[locale]}</span>
                      <span
                        className={`mt-0.5 text-[11px] leading-snug ${
                          active
                            ? 'text-emerald-700/85 dark:text-emerald-300/85'
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {preset.diffBadge[locale]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Top Interactive Row: 6-String Dynamic Canvas (8 cols) + Practice Console (4 cols) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Real-time 6-String & Right-Hand Visualizer */}
        <section className="flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] xl:col-span-8">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-lg border px-2.5 py-1 text-[12px] font-bold ${
                  !isCompareMode || visualState.track === 'A'
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-300'
                }`}
              >
                {t.rhythmLab.livePlayingPrefix}
                {!isCompareMode
                  ? patAText.name
                  : visualState.track === 'A'
                    ? `${t.rhythmLab.trackALabel} (${patAText.name})`
                    : `${t.rhythmLab.trackBLabel} (${patBText.name})`}
              </span>
              {/* Quick Chord Dropdown Selector */}
              <label className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[12px] font-bold text-zinc-800 transition-colors focus-within:border-emerald-500 hover:border-emerald-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-600">
                <span className="text-zinc-500 dark:text-zinc-400">
                  {t.rhythmLab.liveChordPrefix}
                </span>
                <select
                  aria-label={t.rhythmLab.quickChordAria}
                  value={visualState.chordId}
                  onChange={(e) => handleQuickSelectChord(e.target.value)}
                  className="cursor-pointer bg-transparent py-0.5 pr-1 font-bold text-zinc-900 focus:outline-none dark:bg-zinc-900 dark:text-zinc-100"
                >
                  {ALL_CHORD_IDS.map((cid) => (
                    <option key={cid} value={cid}>
                      {CHORD_DB[cid].name}
                    </option>
                  ))}
                </select>
                {effectiveCapo > 0 && visualState.concertName && (
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    ({visualState.concertName})
                  </span>
                )}
              </label>
              <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[12px] font-semibold text-zinc-700 tabular-nums dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                {t.rhythmLab.liveStepPrefix}
                {visualState.stepIdx >= 0
                  ? `${Math.floor(visualState.stepIdx / stepsPerBeat) + 1}-${stepLabels[visualState.stepIdx] ?? ''}`
                  : '1'}
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                {t.rhythmLab.legendRealHit}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full border border-dashed border-rose-400" />
                {t.rhythmLab.legendGhostSwing}
              </span>
            </div>
          </div>

          <div className="mb-2 flex min-h-[36px] items-center justify-center">
            {visualState.calloutText ? (
              <div className="animate-prep-flash inline-flex items-center gap-1.5 rounded-full border border-rose-400/80 bg-rose-500/15 px-3.5 py-1 text-[12px] font-bold text-rose-700 dark:text-rose-200 sm:text-[13px]">
                <span>⚡</span>
                <span>{visualState.calloutText}</span>
              </div>
            ) : (
              <div className="text-center text-[12px] text-zinc-500 dark:text-zinc-400">
                {hasStrumTrack ? t.rhythmLab.idleHintStrum : t.rhythmLab.idleHintPluck}
              </div>
            )}
          </div>

          {/* Studio Fretboard + Right-Hand Stage (Unified with DynamicFretboard Light Maple / Dark Rosewood) */}
          <div className="rounded-xl border border-[#e3d9c8] bg-[#f5efe6] p-2 shadow-inner dark:border-zinc-800 dark:bg-[#141317]">
            <div ref={canvasWrapRef} className="relative h-60 w-full overflow-hidden sm:h-[264px]">
              <canvas ref={canvasRef} className="block h-full w-full" />
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-[12px]">
            <div>
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {t.rhythmLab.tabRuleLabel}
              </span>
              {t.rhythmLab.tabRuleDesc}
            </div>
            {hasStrumTrack && (
              <div>
                {t.rhythmLab.zoneStatusPrefix}
                <span className="font-medium text-zinc-700 dark:text-zinc-200">
                  {stringZoneMode === 'layered'
                    ? t.rhythmLab.zoneLayeredDesc
                    : t.rhythmLab.zoneFullDesc}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Right: Practice Control Console */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] xl:col-span-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                title={t.rhythmLab.subtitleHint}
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
                    <span>{t.rhythmLab.pauseBtn}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>{t.rhythmLab.playBtn}</span>
                  </>
                )}
                <kbd className="hidden rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold sm:inline">
                  Space
                </kbd>
              </button>
              <button
                type="button"
                onClick={resetPlayback}
                title={t.rhythmLab.resetTitle}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
              {countInBeat !== null && (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[12px] font-extrabold text-amber-800 dark:border-amber-600/60 dark:bg-amber-950/60 dark:text-amber-200">
                  <span>{tx.rhythmExtras.countInBanner(countInBeat)}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-300">
                  {t.rhythmLab.bpmLabel}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[17px] font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {bpm}{' '}
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      BPM
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleTapTempo}
                    title={tx.rhythmExtras.tapTempoTitle}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold transition-all ${
                      tapPulse
                        ? 'scale-95 border-emerald-500 bg-emerald-500 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                    }`}
                  >
                    <Hand className="h-3 w-3" />
                    {tx.rhythmExtras.tapTempo}
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={45}
                max={150}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-emerald-600 dark:accent-emerald-400"
              />
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { val: 60, label: t.rhythmLab.bpmSlow },
                  { val: 85, label: t.rhythmLab.bpmNormal },
                  { val: 110, label: t.rhythmLab.bpmFast },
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

              {/* Count-in & Swing Row */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-zinc-200/70 pt-2 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setCountInEnabled((v) => !v)}
                  title={tx.rhythmExtras.countInTitle}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    countInEnabled
                      ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-600/70 dark:bg-amber-950/50 dark:text-amber-300'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                  }`}
                >
                  <Timer className="h-3 w-3" />
                  {tx.rhythmExtras.countIn}
                </button>

                {!isCompound68 && (
                  <div className="inline-flex items-center rounded-lg bg-zinc-200/70 p-0.5 text-[10px] dark:bg-zinc-800">
                    {(
                      [
                        { val: 0.5, label: tx.rhythmExtras.swingStraight },
                        { val: 0.58, label: tx.rhythmExtras.swingLight },
                        { val: 0.66, label: tx.rhythmExtras.swingShuffle },
                      ] as const
                    ).map((sw) => {
                      const active = Math.abs(swingRatio - sw.val) < 0.02;
                      return (
                        <button
                          key={sw.val}
                          type="button"
                          onClick={() => setSwingRatio(sw.val)}
                          className={`rounded-md px-1.5 py-0.5 font-semibold transition-colors ${
                            active
                              ? 'bg-white text-emerald-700 shadow-2xs dark:bg-zinc-900 dark:text-emerald-300'
                              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
                          }`}
                        >
                          {sw.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
              {/* Full-Width 3-Way Chord Source Switch (Priority: Custom/Playlists -> Diatonic -> Pair) */}
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/80">
                <button
                  type="button"
                  onClick={() => handleSwitchChordSource('queue')}
                  className={`rounded-lg px-2 py-1.5 text-[12px] font-semibold transition-all ${
                    chordSource === 'queue'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.rhythmLab.chordSourceQueue}
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchChordSource('template')}
                  className={`rounded-lg px-2 py-1.5 text-[12px] font-semibold transition-all ${
                    chordSource === 'template'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.rhythmLab.chordSourceTemplate}
                </button>
                <button
                  type="button"
                  title={`${pairFromName} ⇄ ${pairToName}`}
                  onClick={() => handleSwitchChordSource('pair')}
                  className={`rounded-lg px-2 py-1.5 text-[12px] font-semibold transition-all ${
                    chordSource === 'pair'
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.rhythmLab.chordSourcePair}
                </button>
              </div>

              {chordSource === 'pair' ? (
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                  <select
                    aria-label={t.pair.selectFromChordAria}
                    value={pairFromChordId}
                    onChange={(e) => {
                      schedStateRef.current.barCount = 0;
                      onChangePairFromChord(e.target.value);
                    }}
                    className="h-[38px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-[13px] font-bold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    {ALL_CHORD_IDS.map((cid) => (
                      <option key={cid} value={cid}>
                        {CHORD_DB[cid].name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    title={t.rhythmLab.pairSwapBtn}
                    aria-label={t.rhythmLab.pairSwapBtn}
                    onClick={() => {
                      schedStateRef.current.barCount = 0;
                      onSwapPairChords();
                    }}
                    className="flex h-[38px] w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-700 active:scale-95 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>
                  <select
                    aria-label={t.pair.selectToChordAria}
                    value={pairToChordId}
                    onChange={(e) => {
                      schedStateRef.current.barCount = 0;
                      onChangePairToChord(e.target.value);
                    }}
                    className="h-[38px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-[13px] font-bold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    {ALL_CHORD_IDS.map((cid) => (
                      <option key={cid} value={cid}>
                        {CHORD_DB[cid].name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : chordSource === 'queue' ? (
                <select
                  aria-label={t.rhythmLab.queueSelectAria}
                  value={effectiveQueueSelection}
                  onChange={(e) => {
                    setQueueSelection(e.target.value);
                    schedStateRef.current.barCount = 0;
                  }}
                  className="h-[38px] w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-[12px] font-medium text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 sm:text-[13px]"
                >
                  <optgroup label={t.rhythmLab.queueOptgroupLive}>
                    <option value="__live_queue__">
                      {t.rhythmLab.queueLiveOption(
                        progressionSlots.length,
                        formatChainPreview(progressionSlots.map((s) => s.chordId))
                      )}
                    </option>
                  </optgroup>
                  {playlists.length > 0 && (
                    <optgroup label={t.rhythmLab.queueOptgroupPlaylists(playlists.length)}>
                      {playlists.map((pl) => {
                        const plText = getPlaylistText(pl);
                        const prefix = pl.builtIn ? '' : '★ ';
                        return (
                          <option key={pl.id} value={`pl:${pl.id}`}>
                            {prefix}
                            {t.rhythmLab.queuePlaylistOption(
                              plText.name,
                              pl.slots.length,
                              formatChainPreview(pl.slots.map((s) => s.chordId))
                            )}
                          </option>
                        );
                      })}
                    </optgroup>
                  )}
                </select>
              ) : (
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label={t.rhythmLab.keySelectAria}
                    value={keyDef.id}
                    onChange={(e) => {
                      setChordSource('template');
                      setSingleChordId(null);
                      schedStateRef.current.barCount = 0;
                      onKeyChange(e.target.value);
                    }}
                    className="h-[38px] shrink-0 rounded-xl border border-zinc-200 bg-white px-2.5 text-[12px] font-semibold text-emerald-700 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-emerald-300"
                  >
                    {MAJOR_KEY_IDS.map((k) => (
                      <option key={k} value={k}>
                        {formatKeyName(k, 'major')}
                      </option>
                    ))}
                    {MINOR_KEY_IDS.map((k) => (
                      <option key={k} value={k}>
                        {formatKeyName(k, 'minor')}
                      </option>
                    ))}
                  </select>
                  <select
                    id="rhythm-lab-chords"
                    aria-label={t.rhythmLab.chordProgLabel}
                    value={chordSource === 'single' ? '' : activeTemplate?.id ?? ''}
                    onChange={(e) => handleSelectTemplate(e.target.value)}
                    className="h-[38px] min-w-0 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-[12px] font-medium text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 sm:text-[13px]"
                  >
                    {chordSource === 'single' && singleChordId && (
                      <option value="">
                        {t.rhythmLab.singleChordHoldOption(
                          CHORD_DB[singleChordId]?.name ?? singleChordId
                        )}
                      </option>
                    )}
                    {matchingTemplates.map((tpl) => {
                      const tplText = getTemplateText(tpl.id, tpl.name, tpl.description);
                      const previewChain = tpl
                        .build(keyDef.id)
                        .map((item) => CHORD_DB[item.chordId]?.name ?? item.chordId)
                        .join(' → ');
                      return (
                        <option key={tpl.id} value={tpl.id}>
                          {tpl.numerals} · {tplText.name} ({previewChain})
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {/* Compact Live Progression / Synced Queue / Synced Pair Chord Chain Strip */}
              {chordSource !== 'single' && chordSequence.length > 1 && (
                <div className="space-y-1.5 pt-0.5">
                  <div
                    ref={chordStripRef}
                    className={
                      chordSequence.length > 6
                        ? 'studio-scroll flex items-center gap-1 overflow-x-auto pb-1'
                        : 'flex flex-wrap items-center gap-1'
                    }
                  >
                    {chordSequence.map((entry, idx) => {
                      const active = visualState.chordSlotIdx === idx;
                      const vText = getVoicingText(entry.voicing);
                      const showVoicingHint =
                        (chordSource === 'pair' &&
                          (entry.isCustomVoicing || pairFromChordId === pairToChordId)) ||
                        (chordSource === 'queue' &&
                          chordSequence.length <= 4 &&
                          entry.isCustomVoicing);
                      return (
                        <div
                          key={`${entry.chordId}-${idx}`}
                          ref={(el) => {
                            chordPillRefs.current[idx] = el;
                          }}
                          className="inline-flex shrink-0 items-center gap-1"
                        >
                          <button
                            type="button"
                            title={`${entry.name} · ${vText.label}`}
                            onClick={() => handlePreviewProgressionChord(idx)}
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold transition-colors ${
                              active
                                ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs dark:border-emerald-400 dark:bg-emerald-500 dark:text-zinc-950'
                                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-emerald-300 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-600'
                            }`}
                          >
                            {entry.name}
                            {showVoicingHint && (
                              <span className="ml-1 font-normal opacity-80">
                                ({vText.shortLabel ?? vText.label})
                              </span>
                            )}
                          </button>
                          {idx < chordSequence.length - 1 && (
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-600">
                              {chordSource === 'pair' ? '⇄' : '→'}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {(chordSource === 'pair' || chordSource === 'queue') && (
                    <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 dark:text-zinc-500">
                      <span>
                        {chordSource === 'pair'
                          ? t.rhythmLab.pairLinkedHint
                          : t.rhythmLab.queueLinkedHint(Boolean(selectedPlaylist))}
                      </span>
                      {chordSource === 'queue' && (
                        <span className="shrink-0 font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
                          {t.rhythmLab.queueCountBadge(chordSequence.length)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {capoFret > 0 && (
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2 text-[12px] font-semibold text-amber-900 dark:border-amber-500/35 dark:bg-amber-950/30 dark:text-amber-200">
                <span>{t.rhythmLab.capoSyncToggle(capoFret)}</span>
                <input
                  type="checkbox"
                  checked={applyCapo}
                  onChange={(e) => setApplyCapo(e.target.checked)}
                  className="h-4 w-4 rounded accent-amber-600"
                />
              </label>
            )}

            <div className={`space-y-1.5 ${hasStrumTrack ? '' : 'opacity-45'}`}>
              <span className="block text-[12px] font-semibold text-zinc-600 dark:text-zinc-300">
                {t.rhythmLab.stringZoneLabel}
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/80">
                <button
                  type="button"
                  disabled={!hasStrumTrack}
                  onClick={() => setStringZoneMode('layered')}
                  className={`rounded-lg px-2 py-1.5 text-[12px] font-semibold transition-all ${
                    stringZoneMode === 'layered'
                      ? 'bg-white text-amber-800 shadow-xs ring-1 ring-amber-300/80 dark:bg-zinc-900 dark:text-amber-300 dark:ring-amber-500/40'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.rhythmLab.zoneLayeredBtn}
                </button>
                <button
                  type="button"
                  disabled={!hasStrumTrack}
                  onClick={() => setStringZoneMode('full')}
                  className={`rounded-lg px-2 py-1.5 text-[12px] font-semibold transition-all ${
                    stringZoneMode === 'full'
                      ? 'bg-white text-teal-800 shadow-xs ring-1 ring-teal-300/80 dark:bg-zinc-900 dark:text-teal-300 dark:ring-teal-500/40'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {t.rhythmLab.zoneFullBtn}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMetronomeOn((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[12px] font-semibold transition-colors ${
                  metronomeOn
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                }`}
              >
                {metronomeOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{metronomeOn ? t.rhythmLab.metroOn : t.rhythmLab.metroOff}</span>
              </button>
              <button
                type="button"
                onClick={() => setSubdivTickOn((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[12px] font-semibold transition-colors ${
                  subdivTickOn
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    subdivTickOn ? 'bg-amber-500' : 'bg-zinc-400'
                  }`}
                />
                <span>{subdivTickOn ? t.rhythmLab.subdivOn : t.rhythmLab.subdivOff}</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Synchronized SVG TAB + Clickable/Editable Step Grid (Single or Dual-Track) */}
      <section className="space-y-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-bold text-zinc-900 dark:text-zinc-50">
              {isCompareMode
                ? t.rhythmLab.dualTrackTitle(gridLen)
                : t.rhythmLab.singleTrackTitle(gridLen)}
            </h2>
            <span className="text-[12px] text-zinc-500 dark:text-zinc-400">
              {editMode ? t.rhythmLab.editModeShortHint : t.rhythmLab.clickToAudition}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Audition vs Manual Edit Segmented Switch */}
            <div className="inline-flex rounded-xl bg-zinc-100/95 p-0.5 dark:bg-zinc-800/80">
              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setSavingTrack(null);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                  !editMode
                    ? 'bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Headphones className="h-3.5 w-3.5" />
                {t.rhythmLab.modeAuditionBtn}
              </button>
              <button
                type="button"
                onClick={() => setEditMode(true)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                  editMode
                    ? 'bg-emerald-600 text-white shadow-xs dark:bg-emerald-500 dark:text-zinc-950'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                {t.rhythmLab.modeEditBtn}
              </button>
            </div>

            {isCompareMode && (
              <>
                <span className="inline-flex items-center gap-1 rounded-lg border border-dashed border-rose-400/80 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                  ★ {t.rhythmLab.diffLegend(diffSteps.size)}
                </span>
                <button
                  type="button"
                  onClick={handleSwapTracks}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  {t.rhythmLab.swapTracks}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Concise Contextual Edit Guide Banner */}
        {editMode && (
          <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/60 px-3 py-2 text-[12px] text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200">
            {hasStrumTrack ? t.rhythmLab.editGuideStrum : t.rhythmLab.editGuidePluck}
          </div>
        )}

        {renderTrackCard('A', draftA, baseAId, isDirtyA, alignedA, trackASummary)}
        {isCompareMode && renderTrackCard('B', draftB, baseBId, isDirtyB, alignedB, trackBSummary)}
      </section>

      {/* Bottom: Right-Hand Rhythm Mnemonic Bar */}
      <section className="space-y-3 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[13px] font-bold text-zinc-900 dark:text-zinc-100 sm:text-[14px]">
            {isCompareMode ? t.rhythmLab.mnemonicTitle : t.rhythmLab.singleMnemonicTitle}
          </h2>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {hasStrumTrack ? t.rhythmLab.mnemonicLegendStrum : t.rhythmLab.mnemonicLegendPluck}
          </span>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${isCompareMode ? 'lg:grid-cols-2' : ''}`}>
          {(isCompareMode
            ? [
                {
                  track: 'A' as const,
                  chips: mnemonicA,
                  label: `${t.rhythmLab.trackALabel}${locale === 'en' || locale === 'ko' ? ': ' : '：'}`,
                },
                {
                  track: 'B' as const,
                  chips: mnemonicB,
                  label: `${t.rhythmLab.trackBLabel}${locale === 'en' || locale === 'ko' ? ': ' : '：'}`,
                },
              ]
            : [
                {
                  track: 'A' as const,
                  chips: mnemonicA,
                  label: null,
                },
              ]
          ).map(({ track, chips, label }) => {
            const isA = track === 'A';
            return (
              <div
                key={track}
                className={`flex flex-wrap items-center gap-1.5 rounded-xl border p-3 ${
                  isA
                    ? 'border-amber-200/90 bg-amber-50/40 dark:border-amber-500/25 dark:bg-amber-950/15'
                    : 'border-teal-200/90 bg-teal-50/40 dark:border-teal-500/25 dark:bg-teal-950/15'
                }`}
              >
                {label && (
                  <span
                    className={`mr-1 text-[12px] font-bold ${
                      isA
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-teal-700 dark:text-teal-400'
                    }`}
                  >
                    {label}
                  </span>
                )}
                {chips.map((chip, cIdx) => {
                  if (chip.sep) {
                    return (
                      <span
                        key={`sep-${cIdx}`}
                        className="px-0.5 text-[12px] font-normal text-zinc-400 dark:text-zinc-600"
                      >
                        |
                      </span>
                    );
                  }
                  const active =
                    visualState.stepIdx >= 0 &&
                    visualState.track === track &&
                    chip.steps.includes(visualState.stepIdx);

                  let chipClass = '';
                  if (active) {
                    chipClass = chip.isKeyGhost
                      ? 'scale-105 border-rose-500 bg-rose-500 font-extrabold text-white shadow-xs'
                      : isA
                        ? 'scale-105 border-amber-500 bg-amber-500 font-extrabold text-zinc-950 shadow-xs'
                        : 'scale-105 border-teal-500 bg-teal-500 font-extrabold text-zinc-950 shadow-xs';
                  } else if (chip.isKeyGhost) {
                    chipClass =
                      'border-dashed border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
                  } else if (chip.isDiff) {
                    chipClass = isA
                      ? 'border-rose-400/80 bg-amber-100/80 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200'
                      : 'border-rose-400/80 bg-teal-100/80 text-teal-900 dark:bg-teal-500/20 dark:text-teal-200';
                  } else {
                    chipClass =
                      'border-zinc-200 bg-white text-zinc-800 dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-200';
                  }

                  return (
                    <button
                      key={`chip-${cIdx}`}
                      type="button"
                      onClick={() => {
                        if (chip.steps.length > 0) auditionStep(track, chip.steps[0]);
                      }}
                      className={`rounded-md border px-2 py-0.5 text-[12px] font-semibold transition-all sm:text-[13px] ${chipClass}`}
                    >
                      {chip.text}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

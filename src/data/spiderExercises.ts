import type {
  SpiderDurationPresetId,
  SpiderFinger,
  SpiderPermutationId,
  SpiderScissorPairId,
  SpiderStageIdx,
} from '../types';
import { fretToMidi, pcToNoteName, stringNumberToIdx } from './musicTheory';

export interface SpiderStringInfo {
  /** Guitar string number: 1 (high E) to 6 (low E) */
  num: 1 | 2 | 3 | 4 | 5 | 6;
  label: string;
  thickness: number;
}

/** Top-to-bottom fretboard display order matching Guitar Studio STRING_NAMES_STD (e -> E) */
export const SPIDER_STRINGS: readonly SpiderStringInfo[] = [
  { num: 1, label: 'e', thickness: 1.4 },
  { num: 2, label: 'B', thickness: 1.8 },
  { num: 3, label: 'G', thickness: 2.3 },
  { num: 4, label: 'D', thickness: 2.9 },
  { num: 5, label: 'A', thickness: 3.5 },
  { num: 6, label: 'E', thickness: 4.2 },
] as const;

export const SPIDER_FINGERS: readonly SpiderFinger[] = [1, 2, 3, 4] as const;

export const SPIDER_FRET_POSITIONS = [1, 3, 5, 7, 9] as const;

export const SPIDER_PERMUTATIONS: Record<
  SpiderPermutationId,
  { id: SpiderPermutationId; label: string; order: readonly [SpiderFinger, SpiderFinger, SpiderFinger, SpiderFinger] }
> = {
  // Focus Finger 1 (Index)
  '1234': { id: '1234', label: '1-2-3-4', order: [1, 2, 3, 4] },
  '1324': { id: '1324', label: '1-3-2-4', order: [1, 3, 2, 4] },
  '1423': { id: '1423', label: '1-4-2-3', order: [1, 4, 2, 3] },
  '2341': { id: '2341', label: '2-3-4-1', order: [2, 3, 4, 1] },
  // Focus Finger 2 (Middle)
  '2314': { id: '2314', label: '2-3-1-4', order: [2, 3, 1, 4] },
  '2134': { id: '2134', label: '2-1-3-4', order: [2, 1, 3, 4] },
  '2413': { id: '2413', label: '2-4-1-3', order: [2, 4, 1, 3] },
  '1342': { id: '1342', label: '1-3-4-2', order: [1, 3, 4, 2] },
  // Focus Finger 3 (Ring)
  '3421': { id: '3421', label: '3-4-2-1', order: [3, 4, 2, 1] },
  '3241': { id: '3241', label: '3-2-4-1', order: [3, 2, 4, 1] },
  '3124': { id: '3124', label: '3-1-2-4', order: [3, 1, 2, 4] },
  '1243': { id: '1243', label: '1-2-4-3', order: [1, 2, 4, 3] },
  // Focus Finger 4 (Pinky)
  '4321': { id: '4321', label: '4-3-2-1', order: [4, 3, 2, 1] },
  '4231': { id: '4231', label: '4-2-3-1', order: [4, 2, 3, 1] },
  '4132': { id: '4132', label: '4-1-3-2', order: [4, 1, 3, 2] },
};

/**
 * Curated 4-permutation strengthening suite for each target finger:
 * - [0] Default: target finger leads every downward string crossing (6->1) directly
 * - [1] Coupled-tendon break: target finger leads downward while splitting adjacent fingers
 * - [2] Wide-span stretch: target finger leads downward with cross-hand interval jump
 * - [3] Return-lead: target finger closes descent and leads the entire upward return (2->5)
 */
export const SPIDER_FINGER_PERMUTATIONS: Record<
  SpiderFinger,
  readonly [SpiderPermutationId, SpiderPermutationId, SpiderPermutationId, SpiderPermutationId]
> = {
  1: ['1234', '1324', '1423', '2341'],
  2: ['2314', '2134', '2413', '1342'],
  3: ['3421', '3241', '3124', '1243'],
  4: ['4321', '4231', '4132', '1234'],
};

export function getDefaultPermutationForFinger(finger: SpiderFinger): SpiderPermutationId {
  return SPIDER_FINGER_PERMUTATIONS[finger][0];
}

export function isValidPermutationForFinger(
  finger: SpiderFinger,
  perm: unknown
): perm is SpiderPermutationId {
  return (
    typeof perm === 'string' &&
    (SPIDER_FINGER_PERMUTATIONS[finger] as readonly string[]).includes(perm)
  );
}

export const SPIDER_SCISSOR_PAIRS: Record<
  SpiderScissorPairId,
  {
    id: SpiderScissorPairId;
    pair: readonly [SpiderFinger, SpiderFinger];
    anchors: readonly [SpiderFinger, SpiderFinger];
  }
> = {
  '1-2': { id: '1-2', pair: [1, 2], anchors: [3, 4] },
  '2-3': { id: '2-3', pair: [2, 3], anchors: [1, 4] },
  '3-4': { id: '3-4', pair: [3, 4], anchors: [1, 2] },
};

export const SPIDER_SCISSOR_PAIR_ORDER: readonly SpiderScissorPairId[] = ['1-2', '2-3', '3-4'];

/** Default coupled scissor pair for any chosen target finger */
export function getDefaultScissorPairForFinger(finger: SpiderFinger): SpiderScissorPairId {
  if (finger === 1) return '1-2';
  if (finger === 2) return '2-3';
  return '3-4';
}

export type SpiderStageSecsTuple = [number, number, number];

export const SPIDER_DURATION_PRESETS: Record<
  Exclude<SpiderDurationPresetId, 'custom'>,
  { id: Exclude<SpiderDurationPresetId, 'custom'>; secs: SpiderStageSecsTuple }
> = {
  '1.5m': { id: '1.5m', secs: [30, 30, 30] },
  '3m': { id: '3m', secs: [60, 60, 60] },
  '5m': { id: '5m', secs: [60, 120, 120] },
  '6m': { id: '6m', secs: [120, 120, 120] },
};

export const SPIDER_DURATION_PRESET_ORDER: readonly Exclude<SpiderDurationPresetId, 'custom'>[] = [
  '1.5m',
  '3m',
  '5m',
  '6m',
];

export const SPIDER_FINGER_PALETTE: Record<
  'dark' | 'light',
  Record<SpiderFinger, { main: string; activeText: string; badgeBg: string; ring: string }>
> = {
  dark: {
    1: { main: '#38bdf8', activeText: '#09090b', badgeBg: 'rgba(56, 189, 248, 0.16)', ring: 'rgba(56, 189, 248, 0.5)' },
    2: { main: '#34d399', activeText: '#09090b', badgeBg: 'rgba(52, 211, 153, 0.16)', ring: 'rgba(52, 211, 153, 0.5)' },
    3: { main: '#fbbf24', activeText: '#09090b', badgeBg: 'rgba(251, 191, 36, 0.16)', ring: 'rgba(251, 191, 36, 0.5)' },
    4: { main: '#fb7185', activeText: '#09090b', badgeBg: 'rgba(251, 113, 133, 0.18)', ring: 'rgba(251, 113, 133, 0.55)' },
  },
  light: {
    1: { main: '#0284c7', activeText: '#ffffff', badgeBg: 'rgba(2, 132, 199, 0.12)', ring: 'rgba(2, 132, 199, 0.45)' },
    2: { main: '#059669', activeText: '#ffffff', badgeBg: 'rgba(5, 150, 105, 0.12)', ring: 'rgba(5, 150, 105, 0.45)' },
    3: { main: '#d97706', activeText: '#ffffff', badgeBg: 'rgba(217, 119, 6, 0.13)', ring: 'rgba(217, 119, 6, 0.45)' },
    4: { main: '#e11d48', activeText: '#ffffff', badgeBg: 'rgba(225, 29, 72, 0.12)', ring: 'rgba(225, 29, 72, 0.5)' },
  },
};

export interface SpiderStep {
  activeFinger: SpiderFinger;
  /** Target string number 1..6 */
  activeString: number;
  /** Previous string number of activeFinger before this step */
  prevString: number;
  /** Resting/active string number (1..6) of all 4 fingers at this step */
  positions: Record<SpiderFinger, number>;
  /** Suggested alternate picking direction */
  pickDir: 'D' | 'U';
}

/**
 * Stage 1: 4-Finger Light-Anchor Spider Walk (40-step perpetual seamless loop).
 * For any permutation of [1,2,3,4], descending 6->1 in `order` and returning 2->5
 * in `reverse(order)` guarantees strictly ONE finger moves by 1 string per step,
 * including across the wrap-around from step 39 back to step 0.
 */
export function buildStage1Steps(permutationId: SpiderPermutationId): SpiderStep[] {
  const order = SPIDER_PERMUTATIONS[permutationId].order;
  const reverseOrder = [...order].reverse() as SpiderFinger[];
  const steps: SpiderStep[] = [];
  let pos: Record<SpiderFinger, number> = { 1: 5, 2: 5, 3: 5, 4: 5 };

  for (let s = 6; s >= 1; s--) {
    for (const f of order) {
      const prevString = pos[f];
      pos = { ...pos, [f]: s };
      steps.push({
        activeFinger: f,
        activeString: s,
        prevString,
        positions: { ...pos },
        pickDir: steps.length % 2 === 0 ? 'D' : 'U',
      });
    }
  }

  for (let s = 2; s <= 5; s++) {
    for (const f of reverseOrder) {
      const prevString = pos[f];
      pos = { ...pos, [f]: s };
      steps.push({
        activeFinger: f,
        activeString: s,
        prevString,
        positions: { ...pos },
        pickDir: steps.length % 2 === 0 ? 'D' : 'U',
      });
    }
  }

  return steps;
}

/**
 * Stage 2: Coupled Pair Scissor Drill (8-step seamless loop).
 * The two non-moving anchor fingers stay lightly resting on string 3,
 * while pairA and pairB alternate across strings 1..5 in expanding/crossing scissor motions.
 */
export function buildStage2Steps(pairId: SpiderScissorPairId): SpiderStep[] {
  const { pair, anchors } = SPIDER_SCISSOR_PAIRS[pairId];
  const [pairA, pairB] = pair;
  const [anchorA, anchorB] = anchors;

  const moves: { f: SpiderFinger; s: number }[] = [
    { f: pairA, s: 2 },
    { f: pairB, s: 4 },
    { f: pairA, s: 4 },
    { f: pairB, s: 2 },
    { f: pairA, s: 1 },
    { f: pairB, s: 5 },
    { f: pairA, s: 5 },
    { f: pairB, s: 1 },
  ];

  let pos: Record<SpiderFinger, number> = {
    [anchorA]: 3,
    [anchorB]: 3,
    [pairA]: 5,
    [pairB]: 1,
  } as Record<SpiderFinger, number>;

  return moves.map((m, idx) => {
    const prevString = pos[m.f];
    pos = { ...pos, [m.f]: m.s };
    return {
      activeFinger: m.f,
      activeString: m.s,
      prevString,
      positions: { ...pos },
      pickDir: idx % 2 === 0 ? 'D' : 'U',
    };
  });
}

/**
 * Stage 3: Single-Finger Solo Crawl (10-step seamless loop).
 * The other 3 fingers stay lightly anchored on string 3 while ONLY `focusFinger`
 * crawls across all 6 strings: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 5 -> 4 -> 3 -> 2.
 */
export function buildStage3Steps(focusFinger: SpiderFinger): SpiderStep[] {
  const stringPath = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2];
  let prevString = 2;

  return stringPath.map((s, idx) => {
    const positions: Record<SpiderFinger, number> = { 1: 3, 2: 3, 3: 3, 4: 3 };
    positions[focusFinger] = s;
    const step: SpiderStep = {
      activeFinger: focusFinger,
      activeString: s,
      prevString,
      positions,
      pickDir: idx % 2 === 0 ? 'D' : 'U',
    };
    prevString = s;
    return step;
  });
}

export function buildAllSpiderStages(options: {
  focusFinger: SpiderFinger;
  permutationId: SpiderPermutationId;
  scissorPairId: SpiderScissorPairId;
}): Record<SpiderStageIdx, SpiderStep[]> {
  return {
    0: buildStage1Steps(options.permutationId),
    1: buildStage2Steps(options.scissorPairId),
    2: buildStage3Steps(options.focusFinger),
  };
}

/** Get the non-focus anchor fingers for Stage 3 */
export function getSoloAnchors(focusFinger: SpiderFinger): SpiderFinger[] {
  return SPIDER_FINGERS.filter((f) => f !== focusFinger);
}

/** Compute MIDI and concert note label (e.g. "A2") for a guitar string number (1..6) & fret */
export function getSpiderNoteInfo(stringNum: number, fret: number): {
  midi: number;
  noteName: string;
  octave: number;
  label: string;
} {
  const stringIdx = stringNumberToIdx(stringNum);
  const midi = fretToMidi(stringIdx, fret, 0);
  const noteName = pcToNoteName(midi, false);
  const octave = Math.floor(midi / 12) - 1;
  return {
    midi,
    noteName,
    octave,
    label: `${noteName}${octave}`,
  };
}

export function formatSpiderTime(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function getFirstEnabledSpiderStage(secs: SpiderStageSecsTuple): SpiderStageIdx {
  const idx = secs.findIndex((s) => s > 0);
  return (idx >= 0 ? idx : 0) as SpiderStageIdx;
}

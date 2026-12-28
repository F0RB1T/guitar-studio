import type { CagedShapeId, ScaleNotePoint, ScaleType } from '../types';
import { mod12, OPEN_STRING_MIDI } from './musicTheory';

export interface ScaleKeyOption {
  majorRootPc: number;
  majorName: string;
  relativeMinorName: string;
  label: string;
  preferFlats: boolean;
}

export const SCALE_KEYS_12: ScaleKeyOption[] = [
  { majorRootPc: 0, majorName: 'C', relativeMinorName: 'Am', label: 'C 大调 / Am 小调', preferFlats: false },
  { majorRootPc: 7, majorName: 'G', relativeMinorName: 'Em', label: 'G 大调 / Em 小调', preferFlats: false },
  { majorRootPc: 2, majorName: 'D', relativeMinorName: 'Bm', label: 'D 大调 / Bm 小调', preferFlats: false },
  { majorRootPc: 9, majorName: 'A', relativeMinorName: 'F#m', label: 'A 大调 / F#m 小调', preferFlats: false },
  { majorRootPc: 4, majorName: 'E', relativeMinorName: 'C#m', label: 'E 大调 / C#m 小调', preferFlats: false },
  { majorRootPc: 11, majorName: 'B', relativeMinorName: 'G#m', label: 'B 大调 / G#m 小调', preferFlats: false },
  { majorRootPc: 6, majorName: 'F#', relativeMinorName: 'D#m', label: 'F# 大调 / D#m 小调', preferFlats: false },
  { majorRootPc: 5, majorName: 'F', relativeMinorName: 'Dm', label: 'F 大调 / Dm 小调', preferFlats: true },
  { majorRootPc: 10, majorName: 'Bb', relativeMinorName: 'Gm', label: 'Bb 大调 / Gm 小调', preferFlats: true },
  { majorRootPc: 3, majorName: 'Eb', relativeMinorName: 'Cm', label: 'Eb 大调 / Cm 小调', preferFlats: true },
  { majorRootPc: 8, majorName: 'Ab', relativeMinorName: 'Fm', label: 'Ab 大调 / Fm 小调', preferFlats: true },
  { majorRootPc: 1, majorName: 'Db', relativeMinorName: 'Bbm', label: 'Db 大调 / Bbm 小调', preferFlats: true },
];

export interface CagedShapeDef {
  id: CagedShapeId;
  name: string;
  cagedLetter: 'C' | 'A' | 'G' | 'E' | 'D';
  startDegreeLabel: string;
  /** Offset in semitones from C major's anchor fret (0..11) */
  cMajorAnchor: number;
  /** Relative fret offsets per string [6弦..1弦] for full 7-note major scale */
  majorRelFrets: number[][];
  /** Relative fret offsets for the blues note (b3 of major / b5 of relative minor) */
  bluesRelFrets: number[][];
  /** CAGED major triad outline positions: [stringIdx, relFret, chordToneRole] */
  chordOutline: [number, number, 'root' | 'third' | 'fifth'][];
  memoryCard: {
    rootAnchors: string;
    minorCenter: string;
    handStrength: string;
  };
}

export const CAGED_SCALE_SHAPES: Record<CagedShapeId, CagedShapeDef> = {
  mi: {
    id: 'mi',
    name: 'Mi 指型',
    cagedLetter: 'C',
    startDegreeLabel: '六弦起始音 3',
    cMajorAnchor: 0,
    majorRelFrets: [
      [0, 1, 3], // 6弦: 3, 4, 5
      [0, 2, 3], // 5弦: 6, 7, 1
      [0, 2, 3], // 4弦: 2, 3, 4
      [0, 2],    // 3弦: 5, 6
      [0, 1, 3], // 2弦: 7, 1, 2
      [0, 1, 3], // 1弦: 3, 4, 5
    ],
    bluesRelFrets: [
      [],
      [],
      [1], // 4弦 b3 (Eb in C)
      [],
      [],
      [],
    ],
    chordOutline: [
      [1, 3, 'root'],
      [2, 2, 'third'],
      [3, 0, 'fifth'],
      [4, 1, 'root'],
      [5, 0, 'third'],
    ],
    memoryCard: {
      rootAnchors: '5 弦无名指/小指（+3品）与 2 弦食指/中指（+1品）直接锁定大调主音 1(Do)',
      minorCenter: '关系小主音 6(La) 落在 5 弦食指（0品位）与 3 弦无名指（+2品），适合抒情起句',
      handStrength: '整体严格收在 4 品跨度内，无需跨把伸展，和 C 和弦轮廓几乎重合，扫弦加花最直观',
    },
  },
  sol: {
    id: 'sol',
    name: 'Sol 指型',
    cagedLetter: 'A',
    startDegreeLabel: '六弦起始音 5',
    cMajorAnchor: 2,
    majorRelFrets: [
      [1, 3],    // 6弦: 5, 6
      [0, 1, 3], // 5弦: 7, 1, 2
      [0, 1, 3], // 4弦: 3, 4, 5
      [0, 2, 3], // 3弦: 6, 7, 1
      [1, 3, 4], // 2弦: 2, 3, 4
      [1, 3],    // 1弦: 5, 6
    ],
    bluesRelFrets: [
      [],
      [4], // 5弦 b3 (6品 in C)
      [],
      [],
      [2], // 2弦 b3 (4品 in C)
      [],
    ],
    chordOutline: [
      [1, 1, 'root'],
      [2, 3, 'fifth'],
      [3, 3, 'root'],
      [4, 3, 'third'],
      [5, 1, 'fifth'],
    ],
    memoryCard: {
      rootAnchors: '5 弦食指（+1品）与 3 弦无名指/小指（+3品）构成八度主音锚点，对应 A 型横按',
      minorCenter: '6/1 弦（+3品）与 3 弦（0品位）为 6(La)，衔接 La 指型五声音阶极顺手',
      handStrength: '2/3/4 弦同品三音（+3品）天然支持双音滑弦与滚指，流行/放克推弦极佳',
    },
  },
  la: {
    id: 'la',
    name: 'La 指型',
    cagedLetter: 'G',
    startDegreeLabel: '6弦起始 6 · 五声一把位',
    cMajorAnchor: 5,
    majorRelFrets: [
      [0, 2, 3],  // 6弦: 6, 7, 1
      [0, 2, 3],  // 5弦: 2, 3, 4
      [0, 2],     // 4弦: 5, 6
      [-1, 0, 2], // 3弦: 7, 1, 2 (when anchor===0, -1 remaps to 4th string +4)
      [0, 1, 3],  // 2弦: 3, 4, 5
      [0, 2, 3],  // 1弦: 6, 7, 1
    ],
    bluesRelFrets: [
      [],
      [1], // 5弦 b5 of minor / b3 of major (6品 in C)
      [],
      [3], // 3弦 b5 of minor / b3 of major (8品 in C)
      [],
      [],
    ],
    chordOutline: [
      [0, 3, 'root'],
      [1, 2, 'third'],
      [2, 0, 'fifth'],
      [3, 0, 'root'],
      [4, 0, 'third'],
      [5, 3, 'root'],
    ],
    memoryCard: {
      rootAnchors: '6/1 弦小指（+3品）与 3 弦食指（0品位）为大调主音 1(Do)，嵌套 G 型和弦轮廓',
      minorCenter: '6/1 弦食指与 4 弦无名指直接踩在 6(La) 上，即吉他手最熟知的小调五声第一把位',
      handStrength: '五声音阶每弦整齐两音（食指垂直一条线），蓝调推弦与即兴入门首选阵地',
    },
  },
  si: {
    id: 'si',
    name: 'Si/Do 指型',
    cagedLetter: 'E',
    startDegreeLabel: '六弦起始音 7/1',
    cMajorAnchor: 7,
    majorRelFrets: [
      [0, 1, 3], // 6弦: 7, 1, 2
      [0, 1, 3], // 5弦: 3, 4, 5
      [0, 2, 3], // 4弦: 6, 7, 1
      [0, 2, 3], // 3弦: 2, 3, 4
      [1, 3],    // 2弦: 5, 6
      [0, 1, 3], // 1弦: 7, 1, 2
    ],
    bluesRelFrets: [
      [4], // 6弦 b3
      [],
      [],
      [1], // 3弦 b3 (8品 in C)
      [],
      [4], // 1弦 b3
    ],
    chordOutline: [
      [0, 1, 'root'],
      [1, 3, 'fifth'],
      [2, 3, 'root'],
      [3, 2, 'third'],
      [4, 1, 'fifth'],
      [5, 1, 'root'],
    ],
    memoryCard: {
      rootAnchors: '6/1 弦中指（+1品）与 4 弦小指（+3品）锁定 1(Do)，完全套在 E 型大横按上',
      minorCenter: '4 弦食指（0品位）与 2 弦小指（+3品）为 6(La)，衔接 La 指型高音区',
      handStrength: '大调五声音阶最舒展的指型（BB King Box 所在区域），2 弦推弦与大调旋律感极强',
    },
  },
  re: {
    id: 're',
    name: 'Re 指型',
    cagedLetter: 'D',
    startDegreeLabel: '六弦起始音 2',
    cMajorAnchor: 10,
    majorRelFrets: [
      [0, 2, 3],  // 6弦: 2, 3, 4
      [0, 2],     // 5弦: 5, 6
      [-1, 0, 2], // 4弦: 7, 1, 2
      [-1, 0, 2], // 3弦: 3, 4, 5
      [0, 2, 3],  // 2弦: 6, 7, 1
      [0, 2, 3],  // 1弦: 2, 3, 4
    ],
    bluesRelFrets: [
      [1], // 6弦 b3
      [],
      [3], // 4弦 b3
      [],
      [],
      [1], // 1弦 b3
    ],
    chordOutline: [
      [2, 0, 'root'],
      [3, 2, 'fifth'],
      [4, 3, 'root'],
      [5, 2, 'third'],
    ],
    memoryCard: {
      rootAnchors: '4 弦食指（0品位）与 2 弦小指（+3品）锁定主音 1(Do)，对应经典 D 型和弦三角形',
      minorCenter: '5 弦无名指（+2品）与 2 弦食指（0品位）落于 6(La)',
      handStrength: '高音区 D 型三和弦扫拨、双音滑奏及大调模进极易出彩，完美闭环衔接 Mi 指型',
    },
  },
};

export const CAGED_SHAPE_ORDER: CagedShapeId[] = ['mi', 'sol', 'la', 'si', 're'];

const MAJOR_SEMITONES = new Set([0, 2, 4, 5, 7, 9, 11]);
const PENTATONIC_SEMITONES = new Set([0, 2, 4, 7, 9]);
const BLUES_SEMITONES = new Set([0, 2, 3, 4, 7, 9]);

export function getShapeAnchorFret(majorRootPc: number, shapeId: CagedShapeId): number {
  const def = CAGED_SCALE_SHAPES[shapeId];
  return mod12(majorRootPc + def.cMajorAnchor);
}

/** Compute the exact fret window and note points for the selected CAGED shape */
export function computeScaleBox(
  majorRootPc: number,
  shapeId: CagedShapeId,
  scaleType: ScaleType
): {
  notes: ScaleNotePoint[];
  chordOutlinePoints: { stringIdx: number; fret: number; role: 'root' | 'third' | 'fifth' }[];
  minFret: number;
  maxFret: number;
  anchorFret: number;
} {
  const def = CAGED_SCALE_SHAPES[shapeId];
  const anchor = getShapeAnchorFret(majorRootPc, shapeId);

  const chordOutlinePoints = def.chordOutline
    .map(([stringIdx, relFret, role]) => ({
      stringIdx,
      fret: anchor + relFret,
      role,
    }))
    .filter((p) => p.fret >= 0 && p.fret <= 15);

  const outlineMap = new Map<string, 'root' | 'third' | 'fifth'>();
  for (const pt of chordOutlinePoints) {
    outlineMap.set(`${pt.stringIdx}:${pt.fret}`, pt.role);
  }

  const allowedSet =
    scaleType === 'major'
      ? MAJOR_SEMITONES
      : scaleType === 'pentatonic'
        ? PENTATONIC_SEMITONES
        : BLUES_SEMITONES;

  const seen = new Set<string>();
  const notes: ScaleNotePoint[] = [];

  const pushNote = (stringIdx: number, fret: number, isBlue = false) => {
    if (fret < 0 || fret > 15) return;
    const key = `${stringIdx}:${fret}`;
    if (seen.has(key)) return;
    const midi = OPEN_STRING_MIDI[stringIdx] + fret;
    const pc = mod12(midi);
    const degreeSemi = mod12(pc - majorRootPc);
    if (!allowedSet.has(degreeSemi)) return;

    seen.add(key);
    const role = outlineMap.get(key);
    const chordToneRole: 'root' | 'third' | 'fifth' | undefined =
      degreeSemi === 0 ? 'root' : degreeSemi === 4 ? 'third' : degreeSemi === 7 ? 'fifth' : role;

    notes.push({
      stringIdx,
      fret,
      midi,
      pc,
      degreeSemi,
      isBlueNote: isBlue || degreeSemi === 3,
      isChordOutline: Boolean(role),
      chordToneRole,
    });
  };

  for (let s = 0; s < 6; s++) {
    for (const rel of def.majorRelFrets[s]) {
      let targetString = s;
      let targetFret = anchor + rel;
      // Handle open-position remap when anchor === 0 and rel === -1
      if (targetFret < 0 && s > 0) {
        const prevOpenGap = OPEN_STRING_MIDI[s] - OPEN_STRING_MIDI[s - 1];
        targetString = s - 1;
        targetFret = anchor + rel + prevOpenGap;
      }
      pushNote(targetString, targetFret, false);
    }
    if (scaleType === 'blues') {
      for (const rel of def.bluesRelFrets[s]) {
        const f = anchor + rel;
        if (f >= 0 && f <= 15) {
          pushNote(s, f, true);
        }
      }
    }
  }

  // Sort strictly ascending by MIDI pitch (then by stringIdx ascending)
  notes.sort((a, b) => a.midi - b.midi || a.stringIdx - b.stringIdx);

  const frets = notes.map((n) => n.fret);
  const minFret = frets.length ? Math.min(...frets) : anchor;
  const maxFret = frets.length ? Math.max(...frets) : anchor + 3;

  return { notes, chordOutlinePoints, minFret, maxFret, anchorFret: anchor };
}

/** Full 0..15 fretboard notes for panorama view */
export function computeFullFretboardScaleNotes(
  majorRootPc: number,
  scaleType: ScaleType,
  boxNotes: ScaleNotePoint[]
): ScaleNotePoint[] {
  const allowedSet =
    scaleType === 'major'
      ? MAJOR_SEMITONES
      : scaleType === 'pentatonic'
        ? PENTATONIC_SEMITONES
        : BLUES_SEMITONES;

  const outlineSet = new Set(boxNotes.filter((n) => n.isChordOutline).map((n) => `${n.stringIdx}:${n.fret}`));
  const result: ScaleNotePoint[] = [];

  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= 15; f++) {
      const midi = OPEN_STRING_MIDI[s] + f;
      const pc = mod12(midi);
      const degreeSemi = mod12(pc - majorRootPc);
      if (!allowedSet.has(degreeSemi)) continue;
      result.push({
        stringIdx: s,
        fret: f,
        midi,
        pc,
        degreeSemi,
        isBlueNote: degreeSemi === 3,
        isChordOutline: outlineSet.has(`${s}:${f}`),
        chordToneRole:
          degreeSemi === 0 ? 'root' : degreeSemi === 4 ? 'third' : degreeSemi === 7 ? 'fifth' : undefined,
      });
    }
  }
  return result;
}

export interface PracticeSequenceStep {
  note: ScaleNotePoint;
  pickDir: 'D' | 'U';
  isFingerRoll: boolean;
  stepTag?: string;
  stepTagKey: 'up' | 'down' | 'thirdsUp' | 'thirdsDown' | 'pentatonicDemo' | 'manualAudition';
}

/** Module 1: Ascending then descending scale sequence */
export function buildScaleRunSequence(notes: ScaleNotePoint[]): PracticeSequenceStep[] {
  if (notes.length === 0) return [];
  const up = [...notes];
  const down = [...notes].slice(0, -1).reverse();
  const combined = [...up, ...down];
  return combined.map((note, idx) => {
    const prev = idx > 0 ? combined[idx - 1] : null;
    const isFingerRoll = Boolean(
      prev &&
        prev.fret > 0 &&
        prev.fret === note.fret &&
        Math.abs(prev.stringIdx - note.stringIdx) === 1
    );
    return {
      note,
      pickDir: idx % 2 === 0 ? 'D' : 'U',
      isFingerRoll,
      stepTag: idx < up.length ? '上行' : '下行',
      stepTagKey: idx < up.length ? 'up' : 'down',
    };
  });
}

/** Module 2: Diatonic/Pentatonic Thirds sequence (1-3, 2-4, 3-5...) with Finger Rolling detection */
export function buildThirdsSequence(notes: ScaleNotePoint[]): PracticeSequenceStep[] {
  if (notes.length < 3) return buildScaleRunSequence(notes);
  const seq: { note: ScaleNotePoint; tag: string; tagKey: 'thirdsUp' | 'thirdsDown' }[] = [];

  // Ascending thirds: (0,2), (1,3), (2,4)...
  for (let i = 0; i <= notes.length - 3; i++) {
    seq.push({ note: notes[i], tag: '上行三度', tagKey: 'thirdsUp' });
    seq.push({ note: notes[i + 2], tag: '上行三度', tagKey: 'thirdsUp' });
  }
  // Descending thirds: (n-1, n-3), (n-2, n-4)...
  for (let i = notes.length - 1; i >= 2; i--) {
    seq.push({ note: notes[i], tag: '下行三度', tagKey: 'thirdsDown' });
    seq.push({ note: notes[i - 2], tag: '下行三度', tagKey: 'thirdsDown' });
  }

  return seq.map((item, idx) => {
    const prev = idx > 0 ? seq[idx - 1].note : null;
    const isFingerRoll = Boolean(
      prev &&
        prev.fret > 0 &&
        prev.fret === item.note.fret &&
        Math.abs(prev.stringIdx - item.note.stringIdx) === 1
    );
    return {
      note: item.note,
      pickDir: idx % 2 === 0 ? 'D' : 'U',
      isFingerRoll,
      stepTag: item.tag,
      stepTagKey: item.tagKey,
    };
  });
}

/** Module 4: Musical pentatonic demonstration phrase inside the active shape */
export function buildPentatonicLickSequence(notes: ScaleNotePoint[]): PracticeSequenceStep[] {
  const pentNotes = notes.filter((n) => PENTATONIC_SEMITONES.has(n.degreeSemi) || n.isBlueNote);
  if (pentNotes.length < 5) return buildScaleRunSequence(notes);

  // Pick mid-to-upper register for melodic phrasing (around index 4..end)
  const start = Math.max(0, Math.min(4, pentNotes.length - 6));
  const slice = pentNotes.slice(start, Math.min(pentNotes.length, start + 7));
  // Musical motif: climb 3, pivot back, climb to peak, resolve to root/minor root
  const patternIndices = [0, 1, 2, 1, 2, 3, 4, 3, 5, 4, 3, 2, 1, 2, 0, 0].map((i) =>
    Math.min(i, slice.length - 1)
  );

  return patternIndices.map((pi, idx) => {
    const note = slice[pi];
    const prev = idx > 0 ? slice[patternIndices[idx - 1]] : null;
    const isFingerRoll = Boolean(
      prev &&
        prev.fret > 0 &&
        prev.fret === note.fret &&
        Math.abs(prev.stringIdx - note.stringIdx) === 1
    );
    return {
      note,
      pickDir: idx % 2 === 0 ? 'D' : 'U',
      isFingerRoll,
      stepTag: '五声乐句示范',
      stepTagKey: 'pentatonicDemo',
    };
  });
}

export interface PracticePhase {
  id: 'scale' | 'thirds' | 'blind' | 'improv';
  label: string;
  shortLabel: string;
  durationSec: number;
}

export const PRACTICE_PHASES_15MIN: PracticePhase[] = [
  { id: 'scale', label: '模块 1 · 基础音阶上下行', shortLabel: '4m 音阶', durationSec: 240 },
  { id: 'thirds', label: '模块 2 · 三度模进滚指', shortLabel: '4m 模进', durationSec: 240 },
  { id: 'blind', label: '模块 3 · 移调盲找抽题', shortLabel: '4m 移调', durationSec: 240 },
  { id: 'improv', label: '模块 4 · 垫音即兴示范', shortLabel: '3m 即兴', durationSec: 180 },
];

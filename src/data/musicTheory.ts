import type { AnnotationMode, ChordDef, ChordVoicing, FingerId } from '../types';

/** Standard guitar tuning MIDI note numbers: [6弦E2, 5弦A2, 4弦D3, 3弦G3, 2弦B3, 1弦E4] */
export const OPEN_STRING_MIDI = [40, 45, 50, 55, 59, 64] as const;

export const STRING_NAMES_STD = ['E', 'A', 'D', 'G', 'B', 'e'] as const;

export const NOTE_NAMES_SHARP = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
] as const;

export const NOTE_NAMES_FLAT = [
  'C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb',
] as const;

export const SOLFEGE_SHARP = [
  '1', '#1', '2', '#2', '3', '4', '#4', '5', '#5', '6', '#6', '7',
] as const;

export const SOLFEGE_FLAT = [
  '1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7',
] as const;

export const INTERVAL_LABELS = [
  'R', 'b2', '2', 'b3', '3', '4', 'b5', '5', '#5', '6', 'b7', '7',
] as const;

export const FINGER_ORDER: FingerId[] = [1, 2, 3, 4, 'T'];

export const FINGER_DISPLAY_NAME: Record<FingerId, string> = {
  1: '食指 1',
  2: '中指 2',
  3: '无名指 3',
  4: '小指 4',
  T: '大拇指 T',
};

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

export function pcToNoteName(pc: number, preferFlats = false): string {
  const norm = mod12(pc);
  return preferFlats ? NOTE_NAMES_FLAT[norm] : NOTE_NAMES_SHARP[norm];
}

export function fretToMidi(stringIdx: number, fret: number, capoFret = 0): number {
  return OPEN_STRING_MIDI[stringIdx] + fret + capoFret;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Guitar string number (6 down to 1) from array index (0..5) */
export function stringIdxToNumber(stringIdx: number): number {
  return 6 - stringIdx;
}

/** Array index (0..5) from guitar string number (6..1) */
export function stringNumberToIdx(stringNumber: number): number {
  return 6 - stringNumber;
}

export function pcToSolfege(pc: number, majorRootPc: number, preferFlats = false): string {
  const semi = mod12(pc - majorRootPc);
  // In guitar blues/major context, semitone 3 is most naturally b3, 10 is b7
  if (semi === 3) return 'b3';
  if (semi === 10) return 'b7';
  if (semi === 6) return preferFlats ? 'b5' : '#4';
  return preferFlats ? SOLFEGE_FLAT[semi] : SOLFEGE_SHARP[semi];
}

export function pcToInterval(pc: number, refRootPc: number): string {
  return INTERVAL_LABELS[mod12(pc - refRootPc)];
}

/** Label shown inside a fretboard dot for chord views */
export function getChordDotLabel(params: {
  mode: AnnotationMode;
  finger: FingerId | null;
  stringIdx: number;
  fret: number;
  capoFret: number;
  chordRootPc: number;
  majorRootPc: number;
  preferFlats: boolean;
}): string {
  const { mode, finger, stringIdx, fret, capoFret, chordRootPc, majorRootPc, preferFlats } = params;
  const shapePc = mod12(OPEN_STRING_MIDI[stringIdx] + fret);
  const concertPc = mod12(shapePc + capoFret);

  switch (mode) {
    case 'finger':
      return finger === null ? '○' : String(finger);
    case 'note':
      return pcToNoteName(concertPc, preferFlats);
    case 'solfege':
      // Movable-Do solfege follows the shape's functional degree in the current fingered key
      return pcToSolfege(shapePc, majorRootPc, preferFlats);
    case 'interval':
      return pcToInterval(shapePc, chordRootPc);
  }
}

export function getBassStringIdx(voicing: ChordVoicing): number {
  if (typeof voicing.bassString === 'number' && voicing.frets[voicing.bassString] !== null) {
    return voicing.bassString;
  }
  for (let s = 0; s < 6; s++) {
    if (voicing.frets[s] !== null) return s;
  }
  return 0;
}

/** Compute audible MIDI notes of a chord voicing (low to high) */
export function getVoicingMidis(voicing: ChordVoicing, capoFret = 0): { stringIdx: number; midi: number }[] {
  const notes: { stringIdx: number; midi: number }[] = [];
  for (let s = 0; s < 6; s++) {
    const f = voicing.frets[s];
    if (f !== null) {
      notes.push({ stringIdx: s, midi: fretToMidi(s, f, capoFret) });
    }
  }
  return notes;
}

/** Compute optimal fret window [startFret, endFret] for displaying 1 or 2 voicings */
export function computeFretWindow(voicings: ChordVoicing[], minVisibleFrets = 5): {
  startFret: number;
  endFret: number;
  isHighPosition: boolean;
} {
  let minPositive = Infinity;
  let maxFret = 0;
  let hasOpen = false;

  for (const v of voicings) {
    for (const f of v.frets) {
      if (f === 0) hasOpen = true;
      if (f !== null && f > 0) {
        if (f < minPositive) minPositive = f;
        if (f > maxFret) maxFret = f;
      }
    }
  }

  if (maxFret <= 5 || (hasOpen && maxFret <= 5)) {
    return { startFret: 1, endFret: Math.max(minVisibleFrets, 5), isHighPosition: false };
  }

  if (hasOpen && maxFret <= 7) {
    return { startFret: 1, endFret: maxFret, isHighPosition: false };
  }

  const start = minPositive === Infinity ? 1 : Math.max(1, minPositive - (minPositive > 1 ? 1 : 0));
  const end = Math.max(start + minVisibleFrets - 1, maxFret + (maxFret < 15 ? 1 : 0));
  return {
    startFret: start,
    endFret: Math.min(16, end),
    isHighPosition: start > 1,
  };
}

/** Transpose a chord symbol by +semitones (e.g. G + 3 -> Bb, D/F# + 2 -> E/G#) */
export function transposeChordName(chord: ChordDef, semitones: number, preferFlats = false): string {
  const shift = mod12(semitones);
  if (shift === 0) return chord.name;

  const newRoot = pcToNoteName(chord.rootPc + shift, preferFlats);
  // Extract suffix between root and optional slash bass
  const slashIdx = chord.name.indexOf('/');
  const mainPart = slashIdx >= 0 ? chord.name.slice(0, slashIdx) : chord.name;
  const suffixMatch = mainPart.match(/^[A-G][#b]?(.*)$/);
  const suffix = suffixMatch ? suffixMatch[1] : '';

  if (slashIdx >= 0 && typeof chord.bassPc === 'number') {
    const newBass = pcToNoteName(chord.bassPc + shift, preferFlats);
    return `${newRoot}${suffix}/${newBass}`;
  }
  return `${newRoot}${suffix}`;
}

export function shouldUseFlatsForConcertKey(tonicPc: number, mode: 'major' | 'minor'): boolean {
  const majorPc = mode === 'major' ? mod12(tonicPc) : mod12(tonicPc + 3);
  // Flat major keys: F(5), Bb(10), Eb(3), Ab(8), Db(1), Gb(6)
  return majorPc === 5 || majorPc === 10 || majorPc === 3 || majorPc === 8 || majorPc === 1 || majorPc === 6;
}

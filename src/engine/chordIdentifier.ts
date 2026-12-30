import type { BarreDef, ChordDef, ChordQuality, ChordVoicing, FingerId } from '../types';
import { ALL_CHORD_IDS, CHORD_DB } from '../data/chords';
import { mod12, OPEN_STRING_MIDI, pcToNoteName } from '../data/musicTheory';

const STORAGE_KEY_CUSTOM_CHORDS = 'guitar-studio:custom-chords:v1';

interface ChordFormula {
  suffix: string;
  quality: ChordQuality;
  intervals: number[];
  optionalFifth?: boolean;
}

const CHORD_FORMULAS: ChordFormula[] = [
  { suffix: '', quality: 'maj', intervals: [0, 4, 7] },
  { suffix: 'm', quality: 'min', intervals: [0, 3, 7] },
  { suffix: '5', quality: 'maj', intervals: [0, 7] },
  { suffix: 'sus2', quality: 'sus2', intervals: [0, 2, 7] },
  { suffix: 'sus4', quality: 'sus4', intervals: [0, 5, 7] },
  { suffix: 'dim', quality: 'dim', intervals: [0, 3, 6] },
  { suffix: 'aug', quality: 'maj', intervals: [0, 4, 8] },
  { suffix: '7', quality: 'dom7', intervals: [0, 4, 7, 10], optionalFifth: true },
  { suffix: 'maj7', quality: 'maj7', intervals: [0, 4, 7, 11], optionalFifth: true },
  { suffix: 'm7', quality: 'min7', intervals: [0, 3, 7, 10], optionalFifth: true },
  { suffix: 'm7b5', quality: 'm7b5', intervals: [0, 3, 6, 10] },
  { suffix: 'dim7', quality: 'dim', intervals: [0, 3, 6, 9] },
  { suffix: '7sus4', quality: 'sus4', intervals: [0, 5, 7, 10], optionalFifth: true },
  { suffix: 'add9', quality: 'add9', intervals: [0, 2, 4, 7], optionalFifth: true },
  { suffix: 'm(add9)', quality: 'min', intervals: [0, 2, 3, 7], optionalFifth: true },
  { suffix: 'add4', quality: 'add4', intervals: [0, 4, 5, 7], optionalFifth: true },
  { suffix: '6', quality: 'maj', intervals: [0, 4, 7, 9], optionalFifth: true },
  { suffix: 'm6', quality: 'min', intervals: [0, 3, 7, 9], optionalFifth: true },
  { suffix: '9', quality: 'dom7', intervals: [0, 2, 4, 7, 10], optionalFifth: true },
  { suffix: 'maj9', quality: 'maj7', intervals: [0, 2, 4, 7, 11], optionalFifth: true },
  { suffix: 'm9', quality: 'min7', intervals: [0, 2, 3, 7, 10], optionalFifth: true },
];

export interface IdentifiedChordCandidate {
  name: string;
  rootPc: number;
  bassPc: number;
  quality: ChordQuality;
  score: number;
  notes: string[];
}

/** Auto-infer ergonomic left-hand fingering (1..4 + barre) for any arbitrary 6-string fret shape */
export function inferFingeringForFrets(frets: (number | null)[]): {
  fingers: (FingerId | null)[];
  barres?: BarreDef[];
  bassString: number;
} {
  const fingers: (FingerId | null)[] = [null, null, null, null, null, null];
  let bassString = 0;
  for (let s = 0; s < 6; s++) {
    if (frets[s] !== null) {
      bassString = s;
      break;
    }
  }

  const fretted: { s: number; f: number }[] = [];
  for (let s = 0; s < 6; s++) {
    const f = frets[s];
    if (f !== null && f > 0) {
      fretted.push({ s, f });
    }
  }

  if (fretted.length === 0) {
    return { fingers, bassString };
  }

  const minFret = Math.min(...fretted.map((p) => p.f));
  const atMin = fretted.filter((p) => p.f === minFret);
  let barres: BarreDef[] | undefined;

  let nextFinger: 1 | 2 | 3 | 4 = 1;
  // Detect index-finger barre if >=2 strings share minFret and no open string lies between them
  if (atMin.length >= 2) {
    const fromS = atMin[0].s;
    const toS = atMin[atMin.length - 1].s;
    let hasOpenBetween = false;
    for (let s = fromS; s <= toS; s++) {
      if (frets[s] === 0) {
        hasOpenBetween = true;
        break;
      }
    }
    if (!hasOpenBetween && (atMin.length >= 3 || fretted.length >= 4)) {
      barres = [{ finger: 1, fret: minFret, fromString: fromS, toString: toS }];
      for (const p of atMin) {
        fingers[p.s] = 1;
      }
      nextFinger = 2;
    }
  }

  const remaining = fretted
    .filter((p) => fingers[p.s] === null)
    .sort((a, b) => a.f - b.f || a.s - b.s);

  for (const p of remaining) {
    fingers[p.s] = nextFinger;
    if (nextFinger < 4) {
      nextFinger = (nextFinger + 1) as 1 | 2 | 3 | 4;
    }
  }

  return { fingers, barres, bassString };
}

/**
 * Reverse-identify Top 3 matching chord symbols from a 6-string fret array `[6th..1st]`.
 */
export function identifyChordFromFrets(
  frets: (number | null)[],
  capoFret = 0,
  preferFlats = false
): IdentifiedChordCandidate[] {
  const sounding: { s: number; midi: number; pc: number }[] = [];
  for (let s = 0; s < 6; s++) {
    const f = frets[s];
    if (f !== null && f >= 0) {
      const midi = OPEN_STRING_MIDI[s] + f + capoFret;
      sounding.push({ s, midi, pc: mod12(midi) });
    }
  }

  if (sounding.length < 2) return [];

  sounding.sort((a, b) => a.midi - b.midi);
  const bassPc = sounding[0].pc;
  const uniquePcs = Array.from(new Set(sounding.map((n) => n.pc)));
  if (uniquePcs.length < 2) return [];

  const noteNames = uniquePcs.map((pc) => pcToNoteName(pc, preferFlats));
  const candidates: IdentifiedChordCandidate[] = [];

  for (const rootPc of uniquePcs) {
    const relSet = new Set(uniquePcs.map((pc) => mod12(pc - rootPc)));
    for (const formula of CHORD_FORMULAS) {
      const tplSet = new Set(formula.intervals);

      // Every sounding pitch class must belong to the chord template
      let extraCount = 0;
      for (const iv of relSet) {
        if (!tplSet.has(iv)) extraCount++;
      }
      if (extraCount > 0) continue;

      // Check missing chord tones
      let missingCount = 0;
      let missingRequired = false;
      for (const iv of formula.intervals) {
        if (!relSet.has(iv)) {
          if (iv === 7 && formula.optionalFifth) {
            missingCount += 0.35;
          } else {
            missingRequired = true;
            break;
          }
        }
      }
      if (missingRequired) continue;

      let score = 100 - missingCount * 14;
      if (rootPc === bassPc) {
        score += 18;
      } else {
        score -= 6;
      }
      // Slight preference for simpler triads/7ths over overly complex labels when equal
      score -= formula.intervals.length * 1.2;

      const rootName = pcToNoteName(rootPc, preferFlats);
      const bassName = pcToNoteName(bassPc, preferFlats);
      const fullName =
        rootPc === bassPc
          ? `${rootName}${formula.suffix}`
          : `${rootName}${formula.suffix}/${bassName}`;

      candidates.push({
        name: fullName,
        rootPc,
        bassPc,
        quality: formula.quality,
        score,
        notes: noteNames,
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const deduped: IdentifiedChordCandidate[] = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    if (!seen.has(c.name)) {
      seen.add(c.name);
      deduped.push(c);
    }
    if (deduped.length >= 3) break;
  }
  return deduped;
}

export interface StoredCustomChord {
  id: string;
  name: string;
  rootPc: number;
  bassPc?: number;
  quality: ChordQuality;
  frets: (number | null)[];
  createdAt: number;
}

export function getSavedCustomChords(): StoredCustomChord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CUSTOM_CHORDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is StoredCustomChord =>
        Boolean(x && typeof x.id === 'string' && typeof x.name === 'string' && Array.isArray(x.frets) && x.frets.length === 6)
    );
  } catch {
    return [];
  }
}

function saveCustomChords(list: StoredCustomChord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_CUSTOM_CHORDS, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

/** Register a custom chord/voicing into runtime CHORD_DB and ALL_CHORD_IDS */
export function registerCustomChordInDb(entry: StoredCustomChord): {
  chordId: string;
  voicingIdx: number;
} {
  const { fingers, barres, bassString } = inferFingeringForFrets(entry.frets);
  const voicing: ChordVoicing = {
    id: `custom-${entry.id}`,
    label: `Custom (${entry.frets.map((f) => (f === null ? 'x' : f)).join('')})`,
    shortLabel: '★ Custom',
    frets: [...entry.frets],
    fingers,
    barres,
    bassString,
    tags: ['Custom'],
    tip: `Custom voicing: ${entry.frets.map((f) => (f === null ? 'x' : f)).join('-')}`,
  };

  const existing = CHORD_DB[entry.name];
  if (existing) {
    const dupIdx = existing.voicings.findIndex(
      (v) => v.id === voicing.id || v.frets.join(',') === voicing.frets.join(',')
    );
    if (dupIdx >= 0) {
      return { chordId: existing.id, voicingIdx: dupIdx };
    }
    existing.voicings.push(voicing);
    return { chordId: existing.id, voicingIdx: existing.voicings.length - 1 };
  }

  const newDef: ChordDef = {
    id: entry.name,
    name: entry.name,
    rootPc: entry.rootPc,
    bassPc: entry.bassPc,
    quality: entry.quality,
    voicings: [voicing],
  };
  CHORD_DB[newDef.id] = newDef;
  if (!ALL_CHORD_IDS.includes(newDef.id)) {
    ALL_CHORD_IDS.push(newDef.id);
  }
  return { chordId: newDef.id, voicingIdx: 0 };
}

export function registerAndPersistCustomChord(params: {
  name: string;
  rootPc: number;
  bassPc?: number;
  quality: ChordQuality;
  frets: (number | null)[];
}): { chordId: string; voicingIdx: number; saved: StoredCustomChord } {
  const trimmedName = params.name.trim() || 'Custom';
  const entry: StoredCustomChord = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmedName,
    rootPc: mod12(params.rootPc),
    bassPc: typeof params.bassPc === 'number' ? mod12(params.bassPc) : undefined,
    quality: params.quality,
    frets: [...params.frets],
    createdAt: Date.now(),
  };

  const res = registerCustomChordInDb(entry);
  const prev = getSavedCustomChords().filter(
    (c) => !(c.name === entry.name && c.frets.join(',') === entry.frets.join(','))
  );
  saveCustomChords([entry, ...prev]);
  return { ...res, saved: entry };
}

export function deleteSavedCustomChord(id: string): StoredCustomChord[] {
  const next = getSavedCustomChords().filter((c) => c.id !== id);
  saveCustomChords(next);
  return next;
}

export function loadAndRegisterCustomChords(): StoredCustomChord[] {
  const list = getSavedCustomChords();
  for (const item of list) {
    registerCustomChordInDb(item);
  }
  return list;
}

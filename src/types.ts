export type WorkspaceTab = 'progression' | 'pair' | 'rhythm-lab' | 'spider' | 'scales';

export type SpiderFinger = 1 | 2 | 3 | 4;
export type SpiderStageIdx = 0 | 1 | 2;
export type SpiderPermutationId =
  | '1234'
  | '1324'
  | '1423'
  | '2341'
  | '2314'
  | '2134'
  | '2413'
  | '1342'
  | '3421'
  | '3241'
  | '3124'
  | '1243'
  | '4321'
  | '4231'
  | '4132';
export type SpiderScissorPairId = '1-2' | '2-3' | '3-4';
export type SpiderDurationPresetId = '1.5m' | '3m' | '5m' | '6m' | 'custom';

export type AnnotationMode = 'finger' | 'note' | 'solfege' | 'interval';

export type ThemePreference = 'system' | 'light' | 'dark';

export type GuitarTone = 'steel' | 'nylon' | 'clean';
export type TuningOffset = 0 | -1 | -2;
export type VoicingStrategy = 'smooth' | 'beginner' | 'voiceLeading';

export interface AudioMixerPrefs {
  masterVolume: number;
  masterMuted: boolean;
  guitarVolume: number;
  clickVolume: number;
  padVolume: number;
  reverbEnabled: boolean;
  tone: GuitarTone;
  tuningOffset: TuningOffset;
}

export type Locale = 'zh-CN' | 'zh-TW' | 'en' | 'ja' | 'ko';

export type FingerId = 1 | 2 | 3 | 4 | 'T';

export type HarmonicFunction = 'tonic' | 'subdominant' | 'dominant' | 'borrowed';

export interface BarreDef {
  finger: FingerId;
  fret: number;
  /** 0 = 6th string (low E), 5 = 1st string (high E) */
  fromString: number;
  toString: number;
}

export interface ChordVoicing {
  id: string;
  label: string;
  shortLabel?: string;
  /** Length 6: [6弦, 5弦, 4弦, 3弦, 2弦, 1弦]; null = muted (x), 0 = open */
  frets: (number | null)[];
  /** Matching finger assignment for fretted notes */
  fingers: (FingerId | null)[];
  barres?: BarreDef[];
  /** Explicit lowest bass string index 0..5 */
  bassString?: number;
  tags?: string[];
  tip?: string;
}

export type ChordQuality =
  | 'maj'
  | 'min'
  | 'dom7'
  | 'maj7'
  | 'min7'
  | 'dim'
  | 'm7b5'
  | 'sus4'
  | 'sus2'
  | 'add9'
  | 'add4';

export interface ChordDef {
  id: string;
  name: string;
  rootPc: number;
  bassPc?: number;
  quality: ChordQuality;
  voicings: ChordVoicing[];
}

export interface DiatonicChordEntry {
  degree: string;
  chordId: string;
  func: HarmonicFunction;
  funcLabel: string;
  isBorrowed?: boolean;
}

export interface KeyModeDef {
  id: string;
  name: string;
  shortName: string;
  tonicPc: number;
  /** Relative major pitch class for movable-Do (首调简谱) */
  majorRootPc: number;
  mode: 'major' | 'minor';
  preferFlats: boolean;
  openPlayability: number;
  diatonic: DiatonicChordEntry[];
}

export interface ConcertKeyDef {
  id: string;
  name: string;
  shortName: string;
  tonicPc: number;
  mode: 'major' | 'minor';
  preferFlats: boolean;
  isHardKey?: boolean;
}

export interface ProgressionTemplate {
  id: string;
  name: string;
  numerals: string;
  description: string;
  mode: 'major' | 'minor';
  /** Resolver receives KeyModeDef and returns chord ids + degree labels */
  build: (keyId: string) => { chordId: string; degree: string }[];
}

export interface ProgressionSlot {
  uid: string;
  chordId: string;
  voicingIdx: number;
  degree?: string;
  func?: HarmonicFunction;
  /** 1 = full bar (default), 0.5 = half-bar split chord */
  durationBars?: 1 | 0.5;
}

export interface SavedPlaylist {
  id: string;
  name: string;
  description?: string;
  keyId: string;
  capoFret: number;
  bpm: number;
  slots: { chordId: string; voicingIdx: number; degree?: string; durationBars?: 1 | 0.5 }[];
  builtIn?: boolean;
  createdAt: number;
}

export type FingerActionType = 'anchor' | 'slide' | 'jump' | 'lift' | 'place';

export interface FingerPosition {
  stringIdx: number;
  fret: number;
  isBarre?: boolean;
  barreFromString?: number;
  barreToString?: number;
}

export type FingerActionKey =
  | 'anchorKeep'
  | 'anchorAdjust'
  | 'slide'
  | 'jump'
  | 'lift'
  | 'place'
  | 'cross';

export interface FingerTransitionDetail {
  finger: FingerId;
  action: FingerActionType;
  actionKey: FingerActionKey;
  actionLabel: string;
  fromPos: FingerPosition | null;
  toPos: FingerPosition | null;
  distance: number;
  isCrossed?: boolean;
}

export interface TransitionAnalysis {
  score: number;
  anchorCount: number;
  slideCount: number;
  jumpCount: number;
  totalDistance: number;
  hasCrossOver: boolean;
  isParallelSlide: boolean;
  barreChanges: number;
  coachTip: string;
  fingerDetails: FingerTransitionDetail[];
}

export type PickDirection = 'D' | 'U' | 'rest';
export type PickingRule = 'economy' | 'alternate';
export type PluckTarget = 'bass' | 1 | 2 | 3 | 4 | 5 | 6;

export interface RhythmStep {
  label: string;
  type: 'strum' | 'pluck' | 'mute' | 'rest';
  economyDir: PickDirection;
  alternateDir: PickDirection;
  /** Physical right-hand ghost swing direction for strumming rests */
  ghostDir?: 'D' | 'U';
  /** For single-string pluck steps: 'bass' or guitar string number 1..6 */
  pluckTarget?: PluckTarget;
  /** For simultaneous multi-string pinch/dyad pluck steps (e.g. strings 1 & 2 together) */
  pluckTargets?: PluckTarget[];
  accent?: boolean;
  strumRange?: 'full' | 'low' | 'high';
}

export interface RhythmPattern {
  id: string;
  category: 'strum' | 'pluck';
  name: string;
  subtitle: string;
  timeSignature: '4/4' | '3/4' | '6/8';
  stepsPerBar: number;
  stepsPerBeat: number;
  steps: RhythmStep[];
}

export interface SpeedTrainerConfig {
  enabled: boolean;
  startBpm: number;
  targetBpm: number;
  everyLoops: number;
  increment: number;
}

export type ScaleType = 'major' | 'pentatonic' | 'blues';
export type CagedShapeId = 'mi' | 'sol' | 'la' | 'si' | 're';
export type ScalePracticeModule = 'scale' | 'thirds' | 'blind' | 'improv';

export interface ScaleNotePoint {
  stringIdx: number; // 0..5 (6th..1st)
  fret: number;      // 0..15
  midi: number;
  pc: number;
  degreeSemi: number; // 0..11 relative to majorRootPc
  isBlueNote?: boolean;
  isChordOutline?: boolean;
  chordToneRole?: 'root' | 'third' | 'fifth';
}

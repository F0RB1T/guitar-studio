import type {
  ConcertKeyDef,
  DiatonicChordEntry,
  HarmonicFunction,
  KeyModeDef,
  ProgressionTemplate,
  SavedPlaylist,
} from '../types';

/** Anti-misoperation safety guards for custom progression length / accidental giant pastes */
export const SAFE_MAX_PROGRESSION_SLOTS = 128;
export const SAFE_MAX_PASTE_CHARS = 2400;

function mk(
  degree: string,
  chordId: string,
  func: HarmonicFunction,
  isBorrowed = false
): DiatonicChordEntry {
  const funcLabelMap: Record<HarmonicFunction, string> = {
    tonic: '主功能',
    subdominant: '下属功能',
    dominant: '属功能',
    borrowed: '色彩借用',
  };
  return { degree, chordId, func, funcLabel: funcLabelMap[func], isBorrowed };
}

/** 9 core fingered keys (6 major + 3 natural minor), each with 7 diatonic + 1 borrowed chord */
export const KEY_MODE_DB: Record<string, KeyModeDef> = {
  C: {
    id: 'C',
    name: 'C 大调',
    shortName: 'C',
    tonicPc: 0,
    majorRootPc: 0,
    mode: 'major',
    preferFlats: false,
    openPlayability: 98,
    diatonic: [
      mk('I', 'C', 'tonic'),
      mk('ii', 'Dm', 'subdominant'),
      mk('iii', 'Em', 'tonic'),
      mk('IV', 'F', 'subdominant'),
      mk('V', 'G', 'dominant'),
      mk('vi', 'Am', 'tonic'),
      mk('vii°', 'Bdim', 'dominant'),
      mk('iv', 'Fm', 'borrowed', true),
    ],
  },
  G: {
    id: 'G',
    name: 'G 大调',
    shortName: 'G',
    tonicPc: 7,
    majorRootPc: 7,
    mode: 'major',
    preferFlats: false,
    openPlayability: 100,
    diatonic: [
      mk('I', 'G', 'tonic'),
      mk('ii', 'Am', 'subdominant'),
      mk('iii', 'Bm', 'tonic'),
      mk('IV', 'C', 'subdominant'),
      mk('V', 'D', 'dominant'),
      mk('vi', 'Em', 'tonic'),
      mk('vii°', 'F#dim', 'dominant'),
      mk('iv', 'Cm', 'borrowed', true),
    ],
  },
  D: {
    id: 'D',
    name: 'D 大调',
    shortName: 'D',
    tonicPc: 2,
    majorRootPc: 2,
    mode: 'major',
    preferFlats: false,
    openPlayability: 92,
    diatonic: [
      mk('I', 'D', 'tonic'),
      mk('ii', 'Em', 'subdominant'),
      mk('iii', 'F#m', 'tonic'),
      mk('IV', 'G', 'subdominant'),
      mk('V', 'A', 'dominant'),
      mk('vi', 'Bm', 'tonic'),
      mk('vii°', 'C#dim', 'dominant'),
      mk('iv', 'Gm', 'borrowed', true),
    ],
  },
  A: {
    id: 'A',
    name: 'A 大调',
    shortName: 'A',
    tonicPc: 9,
    majorRootPc: 9,
    mode: 'major',
    preferFlats: false,
    openPlayability: 88,
    diatonic: [
      mk('I', 'A', 'tonic'),
      mk('ii', 'Bm', 'subdominant'),
      mk('iii', 'C#m', 'tonic'),
      mk('IV', 'D', 'subdominant'),
      mk('V', 'E', 'dominant'),
      mk('vi', 'F#m', 'tonic'),
      mk('vii°', 'G#dim', 'dominant'),
      mk('iv', 'Dm', 'borrowed', true),
    ],
  },
  E: {
    id: 'E',
    name: 'E 大调',
    shortName: 'E',
    tonicPc: 4,
    majorRootPc: 4,
    mode: 'major',
    preferFlats: false,
    openPlayability: 84,
    diatonic: [
      mk('I', 'E', 'tonic'),
      mk('ii', 'F#m', 'subdominant'),
      mk('iii', 'G#m', 'tonic'),
      mk('IV', 'A', 'subdominant'),
      mk('V', 'B', 'dominant'),
      mk('vi', 'C#m', 'tonic'),
      mk('vii°', 'D#dim', 'dominant'),
      mk('iv', 'Am', 'borrowed', true),
    ],
  },
  F: {
    id: 'F',
    name: 'F 大调',
    shortName: 'F',
    tonicPc: 5,
    majorRootPc: 5,
    mode: 'major',
    preferFlats: true,
    openPlayability: 76,
    diatonic: [
      mk('I', 'F', 'tonic'),
      mk('ii', 'Gm', 'subdominant'),
      mk('iii', 'Am', 'tonic'),
      mk('IV', 'Bb', 'subdominant'),
      mk('V', 'C', 'dominant'),
      mk('vi', 'Dm', 'tonic'),
      mk('vii°', 'Edim', 'dominant'),
      mk('iv', 'Bbm', 'borrowed', true),
    ],
  },
  Am: {
    id: 'Am',
    name: 'Am 自然小调',
    shortName: 'Am',
    tonicPc: 9,
    majorRootPc: 0, // relative major C
    mode: 'minor',
    preferFlats: false,
    openPlayability: 98,
    diatonic: [
      mk('i', 'Am', 'tonic'),
      mk('ii°', 'Bdim', 'subdominant'),
      mk('III', 'C', 'tonic'),
      mk('iv', 'Dm', 'subdominant'),
      mk('v', 'Em', 'dominant'),
      mk('VI', 'F', 'subdominant'),
      mk('VII', 'G', 'dominant'),
      mk('V7', 'E7', 'borrowed', true),
    ],
  },
  Em: {
    id: 'Em',
    name: 'Em 自然小调',
    shortName: 'Em',
    tonicPc: 4,
    majorRootPc: 7, // relative major G
    mode: 'minor',
    preferFlats: false,
    openPlayability: 100,
    diatonic: [
      mk('i', 'Em', 'tonic'),
      mk('ii°', 'F#dim', 'subdominant'),
      mk('III', 'G', 'tonic'),
      mk('iv', 'Am', 'subdominant'),
      mk('v', 'Bm', 'dominant'),
      mk('VI', 'C', 'subdominant'),
      mk('VII', 'D', 'dominant'),
      mk('V7', 'B7', 'borrowed', true),
    ],
  },
  Dm: {
    id: 'Dm',
    name: 'Dm 自然小调',
    shortName: 'Dm',
    tonicPc: 2,
    majorRootPc: 5, // relative major F
    mode: 'minor',
    preferFlats: true,
    openPlayability: 86,
    diatonic: [
      mk('i', 'Dm', 'tonic'),
      mk('ii°', 'Edim', 'subdominant'),
      mk('III', 'F', 'tonic'),
      mk('iv', 'Gm', 'subdominant'),
      mk('v', 'Am', 'dominant'),
      mk('VI', 'Bb', 'subdominant'),
      mk('VII', 'C', 'dominant'),
      mk('V7', 'A7', 'borrowed', true),
    ],
  },
};

export const MAJOR_KEY_IDS = ['C', 'G', 'D', 'A', 'E', 'F'] as const;
export const MINOR_KEY_IDS = ['Am', 'Em', 'Dm'] as const;
export const ALL_FINGERED_KEY_IDS = [...MAJOR_KEY_IDS, ...MINOR_KEY_IDS] as const;

/** All 24 concert keys (12 major + 12 natural minor) for Smart Capo Transposer */
export const CONCERT_KEYS_24: ConcertKeyDef[] = [
  // 12 Major
  { id: 'C', name: 'C 大调', shortName: 'C', tonicPc: 0, mode: 'major', preferFlats: false },
  { id: 'Db', name: 'Db 大调', shortName: 'Db', tonicPc: 1, mode: 'major', preferFlats: true },
  { id: 'D', name: 'D 大调', shortName: 'D', tonicPc: 2, mode: 'major', preferFlats: false },
  { id: 'Eb', name: 'Eb 大调', shortName: 'Eb', tonicPc: 3, mode: 'major', preferFlats: true, isHardKey: true },
  { id: 'E', name: 'E 大调', shortName: 'E', tonicPc: 4, mode: 'major', preferFlats: false },
  { id: 'F', name: 'F 大调', shortName: 'F', tonicPc: 5, mode: 'major', preferFlats: true },
  { id: 'F#', name: 'F#/Gb 大调', shortName: 'F#', tonicPc: 6, mode: 'major', preferFlats: false },
  { id: 'G', name: 'G 大调', shortName: 'G', tonicPc: 7, mode: 'major', preferFlats: false },
  { id: 'Ab', name: 'Ab 大调', shortName: 'Ab', tonicPc: 8, mode: 'major', preferFlats: true, isHardKey: true },
  { id: 'A', name: 'A 大调', shortName: 'A', tonicPc: 9, mode: 'major', preferFlats: false },
  { id: 'Bb', name: 'Bb 大调', shortName: 'Bb', tonicPc: 10, mode: 'major', preferFlats: true, isHardKey: true },
  { id: 'B', name: 'B 大调', shortName: 'B', tonicPc: 11, mode: 'major', preferFlats: false, isHardKey: true },
  // 12 Natural Minor
  { id: 'Am', name: 'Am 小调', shortName: 'Am', tonicPc: 9, mode: 'minor', preferFlats: false },
  { id: 'Bbm', name: 'Bbm 小调', shortName: 'Bbm', tonicPc: 10, mode: 'minor', preferFlats: true },
  { id: 'Bm', name: 'Bm 小调', shortName: 'Bm', tonicPc: 11, mode: 'minor', preferFlats: false },
  { id: 'Cm', name: 'Cm 小调', shortName: 'Cm', tonicPc: 0, mode: 'minor', preferFlats: true, isHardKey: true },
  { id: 'C#m', name: 'C#m 小调', shortName: 'C#m', tonicPc: 1, mode: 'minor', preferFlats: false },
  { id: 'Dm', name: 'Dm 小调', shortName: 'Dm', tonicPc: 2, mode: 'minor', preferFlats: true },
  { id: 'Ebm', name: 'Ebm 小调', shortName: 'Ebm', tonicPc: 3, mode: 'minor', preferFlats: true },
  { id: 'Em', name: 'Em 小调', shortName: 'Em', tonicPc: 4, mode: 'minor', preferFlats: false },
  { id: 'Fm', name: 'Fm 小调', shortName: 'Fm', tonicPc: 5, mode: 'minor', preferFlats: true, isHardKey: true },
  { id: 'F#m', name: 'F#m 小调', shortName: 'F#m', tonicPc: 6, mode: 'minor', preferFlats: false },
  { id: 'Gm', name: 'Gm 小调', shortName: 'Gm', tonicPc: 7, mode: 'minor', preferFlats: true, isHardKey: true },
  { id: 'G#m', name: 'G#m 小调', shortName: 'G#m', tonicPc: 8, mode: 'minor', preferFlats: false },
];

export const HARD_KEY_SHORTCUT_IDS = ['Bb', 'Eb', 'Ab', 'B', 'Cm', 'Fm', 'Gm'] as const;

const SLASH_FIVE_OVER_SEVEN: Record<string, string> = {
  C: 'G/B',
  G: 'D/F#',
  D: 'A/C#',
  A: 'E/G#',
  E: 'B/D#',
  F: 'C/E',
};

const SLASH_SIX_OVER_FIVE: Record<string, string> = {
  C: 'Am/G',
  G: 'Em/D',
  D: 'Bm/A',
  A: 'F#m/E',
  E: 'C#m/B',
  F: 'Dm/C',
};

function deg(keyId: string, idx: number): { chordId: string; degree: string } {
  const entry = KEY_MODE_DB[keyId].diatonic[idx];
  return { chordId: entry.chordId, degree: entry.degree };
}

/** 14 Major + 10 Minor classic progression templates mapped dynamically to the active key */
export const PROGRESSION_TEMPLATES: ProgressionTemplate[] = [
  // ---- Major Templates (14) ----
  {
    id: 'maj-1645',
    name: '流行黄金四和弦',
    numerals: '1 - 6 - 4 - 5',
    description: '最经典百搭流行循环',
    mode: 'major',
    build: (k) => [deg(k, 0), deg(k, 5), deg(k, 3), deg(k, 4)],
  },
  {
    id: 'maj-1564',
    name: '欧美爆款进行',
    numerals: '1 - 5 - 6 - 4',
    description: '现代流行副歌高频套路',
    mode: 'major',
    build: (k) => [deg(k, 0), deg(k, 4), deg(k, 5), deg(k, 3)],
  },
  {
    id: 'maj-4536',
    name: '华语/日系王道',
    numerals: '4 - 5 - 3 - 6',
    description: '抒情走心副歌黄金套路',
    mode: 'major',
    build: (k) => [deg(k, 3), deg(k, 4), deg(k, 2), deg(k, 5)],
  },
  {
    id: 'maj-6415',
    name: '史诗小起大落',
    numerals: '6 - 4 - 1 - 5',
    description: '现代流行与影视配乐高频',
    mode: 'major',
    build: (k) => [deg(k, 5), deg(k, 3), deg(k, 0), deg(k, 4)],
  },
  {
    id: 'maj-15764',
    name: '斜杠低音顺阶下行',
    numerals: '1 - 5/7 - 6 - 4',
    description: '根音半音/全音丝滑下行',
    mode: 'major',
    build: (k) => [
      deg(k, 0),
      { chordId: SLASH_FIVE_OVER_SEVEN[k] || deg(k, 4).chordId, degree: 'V/7' },
      deg(k, 5),
      deg(k, 3),
    ],
  },
  {
    id: 'maj-walkdown6',
    name: '完整低音阶梯下行',
    numerals: '1 - 5/7 - 6 - 6/5 - 4 - 5',
    description: '六小节连贯顺阶低音线',
    mode: 'major',
    build: (k) => [
      deg(k, 0),
      { chordId: SLASH_FIVE_OVER_SEVEN[k] || deg(k, 4).chordId, degree: 'V/7' },
      deg(k, 5),
      { chordId: SLASH_SIX_OVER_FIVE[k] || deg(k, 5).chordId, degree: 'vi/5' },
      deg(k, 3),
      deg(k, 4),
    ],
  },
  {
    id: 'maj-144m1',
    name: '大转小借用色彩',
    numerals: '1 - 4 - 4m - 1',
    description: '四级大转小浪漫收束',
    mode: 'major',
    build: (k) => [deg(k, 0), deg(k, 3), deg(k, 7), deg(k, 0)],
  },
  {
    id: 'maj-1344m',
    name: '复古催泪大转小',
    numerals: '1 - 3 - 4 - 4m',
    description: '经典抒情摇滚情感升华',
    mode: 'major',
    build: (k) => [deg(k, 0), deg(k, 2), deg(k, 3), deg(k, 7)],
  },
  {
    id: 'maj-4536251',
    name: '华语抒情大闭环',
    numerals: '4 - 5 - 3 - 6 - 2 - 5 - 1',
    description: '经典七和弦完整副歌收束',
    mode: 'major',
    build: (k) => [
      deg(k, 3),
      deg(k, 4),
      deg(k, 2),
      deg(k, 5),
      deg(k, 1),
      deg(k, 4),
      deg(k, 0),
    ],
  },
  {
    id: 'maj-2516',
    name: '五度圈顺畅循环',
    numerals: '2 - 5 - 1 - 6',
    description: '爵士与都会流行核心',
    mode: 'major',
    build: (k) => [deg(k, 1), deg(k, 4), deg(k, 0), deg(k, 5)],
  },
  {
    id: 'maj-1345',
    name: '清新叙事上行',
    numerals: '1 - 3 - 4 - 5',
    description: '温暖明朗民谣主歌推进',
    mode: 'major',
    build: (k) => [deg(k, 0), deg(k, 2), deg(k, 3), deg(k, 4)],
  },
  {
    id: 'maj-1245',
    name: '阳光轻快民谣',
    numerals: '1 - 2 - 4 - 5',
    description: '青春感校园民谣常用循环',
    mode: 'major',
    build: (k) => [deg(k, 0), deg(k, 1), deg(k, 3), deg(k, 4)],
  },
  {
    id: 'maj-canon',
    name: '8 小节完整卡农',
    numerals: '1 - 5 - 6 - 3 - 4 - 1 - 4 - 5',
    description: '跨时代经典八小节走向',
    mode: 'major',
    build: (k) => [
      deg(k, 0),
      deg(k, 4),
      deg(k, 5),
      deg(k, 2),
      deg(k, 3),
      deg(k, 0),
      deg(k, 3),
      deg(k, 4),
    ],
  },
  {
    id: 'maj-1451',
    name: '三和弦基石',
    numerals: '1 - 4 - 5 - 1',
    description: '民谣/摇滚根基进行',
    mode: 'major',
    build: (k) => [deg(k, 0), deg(k, 3), deg(k, 4), deg(k, 0)],
  },

  // ---- Minor Templates (10) ----
  {
    id: 'min-1637',
    name: '小调史诗进行',
    numerals: 'i - VI - III - VII',
    description: '现代摇滚与影视配乐高频',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 5), deg(k, 2), deg(k, 6)],
  },
  {
    id: 'min-andalusian',
    name: '安达卢西亚下行',
    numerals: 'i - VII - VI - V7',
    description: '西班牙弗拉门戈低音阶梯',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 6), deg(k, 5), deg(k, 7)],
  },
  {
    id: 'min-1451',
    name: '和声小调终止',
    numerals: 'i - iv - V7 - i',
    description: '浓烈属七导音解决感',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 3), deg(k, 7), deg(k, 0)],
  },
  {
    id: 'min-1767',
    name: '摇滚张力回环',
    numerals: 'i - VII - VI - VII',
    description: '经典硬摇滚与古风推进',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 6), deg(k, 5), deg(k, 6)],
  },
  {
    id: 'min-1473',
    name: '小调五度推进',
    numerals: 'i - iv - VII - III',
    description: '忧郁流畅的下五度连锁',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 3), deg(k, 6), deg(k, 2)],
  },
  {
    id: 'min-1645',
    name: '深情伤感主歌',
    numerals: 'i - VI - iv - V7',
    description: '极常见抒情小调核心循环',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 5), deg(k, 3), deg(k, 7)],
  },
  {
    id: 'min-1376',
    name: '英伦叙事民谣',
    numerals: 'i - III - VII - VI',
    description: '宽广深沉的英伦摇滚推进',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 2), deg(k, 6), deg(k, 5)],
  },
  {
    id: 'min-6715',
    name: '燃系推进进行',
    numerals: 'VI - VII - i - V7',
    description: '动漫与流行摇滚高燃副歌',
    mode: 'minor',
    build: (k) => [deg(k, 5), deg(k, 6), deg(k, 0), deg(k, 7)],
  },
  {
    id: 'min-1415',
    name: '小调蓝调基石',
    numerals: 'i - iv - i - V7',
    description: '简练有力的布鲁斯小调骨架',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 3), deg(k, 0), deg(k, 7)],
  },
  {
    id: 'min-251',
    name: '小调爵士 2-5-1',
    numerals: 'i - ii° - V7 - i',
    description: '半减七衔接属七浓厚张力',
    mode: 'minor',
    build: (k) => [deg(k, 0), deg(k, 1), deg(k, 7), deg(k, 0)],
  },
];

/** Built-in real-world playlists (PRD 3.4) */
export const BUILT_IN_PLAYLISTS: SavedPlaylist[] = [
  {
    id: 'builtin-gravity',
    name: 'Gravity 主歌 (G大调)',
    description: 'G → C → Am7 → D7 高把位拇指反扣实战',
    keyId: 'G',
    capoFret: 0,
    bpm: 64,
    slots: [
      { chordId: 'G', voicingIdx: 3, degree: 'I' },
      { chordId: 'C', voicingIdx: 3, degree: 'IV' },
      { chordId: 'Am7', voicingIdx: 1, degree: 'ii7' },
      { chordId: 'D7', voicingIdx: 2, degree: 'V7' },
    ],
    builtIn: true,
    createdAt: 1,
  },
  {
    id: 'builtin-bassline',
    name: '经典低音下行 (C大调)',
    description: 'C → G/B → Am → Am/G → F → G 顺阶低音',
    keyId: 'C',
    capoFret: 0,
    bpm: 78,
    slots: [
      { chordId: 'C', voicingIdx: 0, degree: 'I' },
      { chordId: 'G/B', voicingIdx: 0, degree: 'V/7' },
      { chordId: 'Am', voicingIdx: 0, degree: 'vi' },
      { chordId: 'Am/G', voicingIdx: 0, degree: 'vi/5' },
      { chordId: 'F', voicingIdx: 1, degree: 'IV' },
      { chordId: 'G', voicingIdx: 1, degree: 'V' },
    ],
    builtIn: true,
    createdAt: 2,
  },
];

export function inferChordDegreeInKey(
  chordId: string,
  keyDef: KeyModeDef
): { degree: string; func?: HarmonicFunction } {
  const found = keyDef.diatonic.find((d) => d.chordId === chordId);
  if (found) return { degree: found.degree, func: found.func };
  // Check base chord before slash or 7th extension
  const base = chordId.split('/')[0].replace(/(maj7|m7b5|m7|7|add9|add4|sus4|sus2)$/, (m) =>
    m.startsWith('m') && !m.startsWith('maj') ? 'm' : ''
  );
  const byBase = keyDef.diatonic.find((d) => d.chordId === base);
  if (byBase) {
    const isSlash = chordId.includes('/');
    return {
      degree: isSlash ? `${byBase.degree}/B` : byBase.degree,
      func: byBase.func,
    };
  }
  return { degree: '色', func: 'borrowed' };
}

const ROMAN_TO_ARABIC: [string, string][] = [
  ['vii', '7'],
  ['vi', '6'],
  ['iv', '4'],
  ['iii', '3'],
  ['ii', '2'],
  ['v', '5'],
  ['i', '1'],
];

const MAJOR_SEMI_TO_ARABIC = [
  '1',
  'b2',
  '2',
  'b3',
  '3',
  '4',
  '#4',
  '5',
  'b6',
  '6',
  'b7',
  '7',
];

const MINOR_SEMI_TO_ARABIC = [
  '1',
  'b2',
  '2',
  '3',
  '#3',
  '4',
  '#4',
  '5',
  '6',
  '#6',
  '7',
  '#7',
];

/** Convert a Roman numeral chord degree (e.g. 'I', 'vi', 'V/7', 'vii°', 'iv') to an Arabic scale degree ('1'..'7', or chromatic e.g. 'b7'). */
export function formatArabicScaleDegree(
  degree: string | undefined,
  chordRootPc?: number,
  keyTonicPc?: number,
  mode: 'major' | 'minor' = 'major'
): string {
  if (degree && degree !== '色') {
    const cleaned = degree.trim();
    const match = cleaned.match(/^([b#]?)(vii|vi|iv|iii|ii|v|i)/i);
    if (match) {
      const accidental = match[1] ?? '';
      const romanLower = match[2].toLowerCase();
      const found = ROMAN_TO_ARABIC.find(([r]) => r === romanLower);
      if (found) return `${accidental}${found[1]}`;
    }
  }
  if (typeof chordRootPc === 'number' && typeof keyTonicPc === 'number') {
    const semi = (((chordRootPc - keyTonicPc) % 12) + 12) % 12;
    return mode === 'minor' ? MINOR_SEMI_TO_ARABIC[semi] : MAJOR_SEMI_TO_ARABIC[semi];
  }
  return '?';
}

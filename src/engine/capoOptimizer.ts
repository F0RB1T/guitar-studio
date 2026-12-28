import type { ConcertKeyDef, KeyModeDef } from '../types';
import { CONCERT_KEYS_24, KEY_MODE_DB } from '../data/keysAndModes';
import { mod12 } from '../data/musicTheory';

export interface CapoRecommendation {
  fingeredKey: KeyModeDef;
  capoFret: number;
  score: number;
  badgeText: string;
  reason: string;
}

/**
 * Recommend top 4 Capo plans for a chosen concert key (all 24 major/minor keys).
 * Combines fingered key open playability + golden Capo fret weight (0-5 bonus, 6-8 slight penalty).
 */
export function recommendCapoPlans(concertKey: ConcertKeyDef): CapoRecommendation[] {
  const candidates = Object.values(KEY_MODE_DB).filter((k) => k.mode === concertKey.mode);

  const plans: CapoRecommendation[] = [];

  for (const fk of candidates) {
    const capoFret = mod12(concertKey.tonicPc - fk.tonicPc);
    if (capoFret > 9) continue;

    let fretWeight = 0;
    let badgeText = '';
    let reason = '';

    if (capoFret === 0) {
      fretWeight = 14;
      badgeText = '原把位零夹';
      reason = `直接使用 ${fk.shortName} 调开放指法，无需变调夹`;
    } else if (capoFret <= 5) {
      fretWeight = capoFret <= 4 ? 11 : 8;
      badgeText = '黄金把位 1-5品';
      reason = `变调夹夹 ${capoFret} 品，兼顾顺手开放指法与饱满琴体共鸣`;
    } else if (capoFret <= 8) {
      fretWeight = -4 - (capoFret - 6) * 3;
      badgeText = '高把位明亮';
      reason = `夹 ${capoFret} 品品距更窄、音色偏清脆，适合双吉他错位叠录`;
    } else {
      fretWeight = -18;
      badgeText = '超高把位';
      reason = `夹 ${capoFret} 品音区极高，仅适合特殊清脆铺底`;
    }

    const score = Math.max(40, Math.min(100, Math.round(fk.openPlayability * 0.88 + fretWeight)));

    plans.push({
      fingeredKey: fk,
      capoFret,
      score,
      badgeText,
      reason,
    });
  }

  plans.sort((a, b) => b.score - a.score || a.capoFret - b.capoFret);
  return plans.slice(0, 4);
}

/** Reverse-compute actual concert key from fingered key + capoFret (0..9) */
export function inferConcertKey(fingeredKeyId: string, capoFret: number): ConcertKeyDef {
  const fk = KEY_MODE_DB[fingeredKeyId] ?? KEY_MODE_DB.C;
  const concertPc = mod12(fk.tonicPc + capoFret);
  const found = CONCERT_KEYS_24.find(
    (ck) => ck.mode === fk.mode && ck.tonicPc === concertPc
  );
  return found ?? CONCERT_KEYS_24[0];
}

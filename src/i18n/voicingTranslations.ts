import type { ChordVoicing, Locale } from '../types';
import { VOICINGS_EN, VOICINGS_ZH_TW, type VoicingText } from './voicingsZhTwEn';
import { VOICINGS_JA, VOICINGS_KO } from './voicingsJaKo';

const MAPS: Record<Exclude<Locale, 'zh-CN'>, Record<string, VoicingText>> = {
  'zh-TW': VOICINGS_ZH_TW,
  en: VOICINGS_EN,
  ja: VOICINGS_JA,
  ko: VOICINGS_KO,
};

export function getVoicingTextI18n(voicing: ChordVoicing, locale: Locale): VoicingText {
  if (locale === 'zh-CN') {
    return {
      label: voicing.label,
      shortLabel: voicing.shortLabel || voicing.label,
      tip: voicing.tip || '',
    };
  }
  const found = MAPS[locale][voicing.id];
  if (found) return found;
  return {
    label: voicing.label,
    shortLabel: voicing.shortLabel || voicing.label,
    tip: voicing.tip || '',
  };
}

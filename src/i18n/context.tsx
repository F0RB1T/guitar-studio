import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  CagedShapeId,
  ChordVoicing,
  FingerActionKey,
  FingerId,
  HarmonicFunction,
  Locale,
  RhythmPattern,
  SavedPlaylist,
  ScalePracticeModule,
  TransitionAnalysis,
} from '../types';
import { LOCALE_OPTIONS, UI_MESSAGES, type UiMessages } from './uiTranslations';
import { STUDIO_EXTRA_MESSAGES, type StudioExtraMessages } from './studioExtras';
import {
  ACTION_LABELS_I18N,
  BORROWED_DEGREE_LABEL,
  BUILTIN_PLAYLIST_I18N,
  CAGED_SHAPE_I18N,
  FINGER_NAMES_I18N,
  formatCapoPlanI18n,
  formatCoachTipI18n,
  formatKeyNameI18n,
  formatScaleKeyLabelI18n,
  HARMONIC_FUNC_I18N,
  PAIR_PRESET_I18N,
  PRACTICE_PHASE_I18N,
  RHYTHM_PATTERN_I18N,
  STEP_TAG_I18N,
  TEMPLATE_I18N,
  translateRhythmStepLabel,
  type CagedShapeI18nEntry,
  type StepTagKey,
} from './musicDataTranslations';
import { getVoicingTextI18n } from './voicingTranslations';
import type { VoicingText } from './voicingsZhTwEn';

const STORAGE_KEY_LOCALE = 'guitar-studio:locale:v1';

function isValidLocale(val: string | null): val is Locale {
  return val === 'zh-CN' || val === 'zh-TW' || val === 'en' || val === 'ja' || val === 'ko';
}

function loadLocale(): Locale {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_LOCALE);
    if (isValidLocale(raw)) return raw;
  } catch {
    // Ignore storage errors
  }
  return 'zh-CN';
}

function saveLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_LOCALE, locale);
  } catch {
    // Ignore storage errors
  }
}

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: UiMessages;
  tx: StudioExtraMessages;
  getFingerName: (finger: FingerId) => string;
  getFuncLabel: (func: HarmonicFunction) => string;
  getActionLabel: (key: FingerActionKey) => string;
  getStepTag: (key: StepTagKey) => string;
  getBorrowedDegreeLabel: () => string;
  formatKeyName: (keyId: string, mode: 'major' | 'minor', naturalLabel?: boolean) => string;
  formatScaleKeyLabel: (majorName: string, relativeMinorName: string) => string;
  formatCapoPlan: (fingeredKeyShortName: string, capoFret: number) => { badgeText: string; reason: string };
  formatCoachTip: (analysis: TransitionAnalysis) => string;
  getTemplateText: (id: string, fallbackName: string, fallbackDesc: string) => { name: string; description: string };
  getPlaylistText: (pl: SavedPlaylist) => { name: string; description?: string };
  getPairPresetText: (id: string, fallbackTitle: string, fallbackSub: string) => { title: string; subtitle: string };
  getRhythmPatternText: (pat: RhythmPattern) => { name: string; subtitle: string };
  getRhythmStepLabel: (label: string) => string;
  getCagedShapeText: (shapeId: CagedShapeId) => CagedShapeI18nEntry;
  getPracticePhaseText: (phaseId: ScalePracticeModule) => { label: string; shortLabel: string; shortName: string };
  getVoicingText: (voicing: ChordVoicing) => VoicingText;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => loadLocale());

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    saveLocale(next);
  };

  useEffect(() => {
    const opt = LOCALE_OPTIONS.find((o) => o.id === locale) ?? LOCALE_OPTIONS[0];
    document.documentElement.lang = opt.htmlLang;
    document.title = UI_MESSAGES[locale].docTitle;
  }, [locale]);

  const value = useMemo<I18nContextValue>(() => {
    const t = UI_MESSAGES[locale];
    const tx = STUDIO_EXTRA_MESSAGES[locale];
    return {
      locale,
      setLocale,
      t,
      tx,
      getFingerName: (finger) => FINGER_NAMES_I18N[locale][finger],
      getFuncLabel: (func) => HARMONIC_FUNC_I18N[locale][func],
      getActionLabel: (key) => ACTION_LABELS_I18N[locale][key],
      getStepTag: (key) => STEP_TAG_I18N[locale][key],
      getBorrowedDegreeLabel: () => BORROWED_DEGREE_LABEL[locale],
      formatKeyName: (keyId, mode, naturalLabel = false) =>
        formatKeyNameI18n(locale, keyId, mode, naturalLabel),
      formatScaleKeyLabel: (majorName, relativeMinorName) =>
        formatScaleKeyLabelI18n(locale, majorName, relativeMinorName),
      formatCapoPlan: (fingeredKeyShortName, capoFret) =>
        formatCapoPlanI18n(locale, fingeredKeyShortName, capoFret),
      formatCoachTip: (analysis) => formatCoachTipI18n(analysis, locale),
      getTemplateText: (id, fallbackName, fallbackDesc) =>
        TEMPLATE_I18N[id]?.[locale] ?? { name: fallbackName, description: fallbackDesc },
      getPlaylistText: (pl) => {
        const builtin = BUILTIN_PLAYLIST_I18N[pl.id]?.[locale];
        if (builtin) return builtin;
        return { name: pl.name, description: pl.description };
      },
      getPairPresetText: (id, fallbackTitle, fallbackSub) =>
        PAIR_PRESET_I18N[id]?.[locale] ?? { title: fallbackTitle, subtitle: fallbackSub },
      getRhythmPatternText: (pat) => {
        const entry = RHYTHM_PATTERN_I18N[pat.id]?.[locale];
        return {
          name: entry?.name ?? pat.name,
          subtitle: entry?.subtitle ?? pat.subtitle,
        };
      },
      getRhythmStepLabel: (label) => translateRhythmStepLabel(label, locale),
      getCagedShapeText: (shapeId) => CAGED_SHAPE_I18N[shapeId][locale],
      getPracticePhaseText: (phaseId) => PRACTICE_PHASE_I18N[phaseId][locale],
      getVoicingText: (voicing) => getVoicingTextI18n(voicing, locale),
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  Copy,
  FolderHeart,
  Plus,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import type {
  AnnotationMode,
  HarmonicFunction,
  KeyModeDef,
  ProgressionSlot,
  SavedPlaylist,
  VoicingStrategy,
} from '../types';
import { CHORD_DB, resolveChordId } from '../data/chords';
import {
  formatArabicScaleDegree,
  inferChordDegreeInKey,
  KEY_MODE_DB,
  MAJOR_KEY_IDS,
  MINOR_KEY_IDS,
  PROGRESSION_TEMPLATES,
  SAFE_MAX_PASTE_CHARS,
  SAFE_MAX_PROGRESSION_SLOTS,
} from '../data/keysAndModes';
import { shouldUseFlatsForConcertKey, transposeChordName } from '../data/musicTheory';
import { audioEngine } from '../engine/audioEngine';
import type { CircularDPOptimizationResult } from '../engine/kinematics';
import { MiniChordSvg } from './MiniChordSvg';
import { ChordSymbol } from './ChordSymbol';
import { useI18n } from '../i18n/context';

interface ProgressionViewProps {
  keyId: string;
  onKeyChange: (nextKeyId: string) => void;
  capoFret: number;
  annotationMode: AnnotationMode;
  isDark: boolean;
  stageMode?: boolean;
  slots: ProgressionSlot[];
  activeBridgeIdx: number;
  playingSlotIdx: number | null;
  dpResult: CircularDPOptimizationResult;
  voicingStrategy: VoicingStrategy;
  onVoicingStrategyChange: (strategy: VoicingStrategy) => void;
  playlists: SavedPlaylist[];
  onSelectBridge: (bridgeIdx: number) => void;
  onAddChordToQueue: (chordId: string, degree?: string, func?: HarmonicFunction) => void;
  onRemoveSlot: (slotIdx: number) => void;
  onMoveSlot: (slotIdx: number, delta: -1 | 1) => void;
  onDuplicateSlot: (slotIdx: number) => void;
  onToggleSlotDuration: (slotIdx: number) => void;
  onChangeSlotVoicing: (slotIdx: number, voicingIdx: number) => void;
  onApplyTemplate: (templateId: string) => void;
  onApplyAiOptimal: () => void;
  onResetStandardVoicings: () => void;
  onPasteProgression: (slots: ProgressionSlot[]) => void;
  onSavePlaylist: (name: string) => void;
  onLoadPlaylist: (playlist: SavedPlaylist) => void;
  onDeletePlaylist: (id: string) => void;
  onOpenCustomChord: () => void;
  onShareLink: () => void;
  shareCopied: boolean;
  onPrintSheet: () => void;
}

const FUNC_STYLES: Record<
  HarmonicFunction,
  { border: string; bg: string; degreeText: string; dot: string }
> = {
  tonic: {
    border: 'border-emerald-200 hover:border-emerald-400 dark:border-emerald-800/70 dark:hover:border-emerald-600',
    bg: 'bg-emerald-50/55 dark:bg-emerald-950/30',
    degreeText: 'text-emerald-700 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  },
  subdominant: {
    border: 'border-sky-200 hover:border-sky-400 dark:border-sky-800/70 dark:hover:border-sky-600',
    bg: 'bg-sky-50/55 dark:bg-sky-950/30',
    degreeText: 'text-sky-700 dark:text-sky-400',
    dot: 'bg-sky-500',
  },
  dominant: {
    border: 'border-amber-200 hover:border-amber-400 dark:border-amber-800/70 dark:hover:border-amber-600',
    bg: 'bg-amber-50/55 dark:bg-amber-950/30',
    degreeText: 'text-amber-700 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  borrowed: {
    border: 'border-violet-200 hover:border-violet-400 dark:border-violet-800/70 dark:hover:border-violet-600',
    bg: 'bg-violet-50/55 dark:bg-violet-950/30',
    degreeText: 'text-violet-700 dark:text-violet-400',
    dot: 'bg-violet-500',
  },
};

export function ProgressionView({
  keyId,
  onKeyChange,
  capoFret,
  annotationMode,
  isDark,
  stageMode = false,
  slots,
  activeBridgeIdx,
  playingSlotIdx,
  dpResult,
  voicingStrategy,
  onVoicingStrategyChange,
  playlists,
  onSelectBridge,
  onAddChordToQueue,
  onRemoveSlot,
  onMoveSlot,
  onDuplicateSlot,
  onToggleSlotDuration,
  onChangeSlotVoicing,
  onApplyTemplate,
  onApplyAiOptimal,
  onResetStandardVoicings,
  onPasteProgression,
  onSavePlaylist,
  onLoadPlaylist,
  onDeletePlaylist,
  onOpenCustomChord,
  onShareLink,
  shareCopied,
  onPrintSheet,
}: ProgressionViewProps) {
  const {
    t,
    tx,
    formatKeyName,
    getFuncLabel,
    getTemplateText,
    getPlaylistText,
    getVoicingText,
    getBorrowedDegreeLabel,
  } = useI18n();

  const keyDef: KeyModeDef = KEY_MODE_DB[keyId] ?? KEY_MODE_DB.C;
  const preferFlatsConcert = shouldUseFlatsForConcertKey(
    keyDef.tonicPc + capoFret,
    keyDef.mode
  );

  const [pasteInput, setPasteInput] = useState('');
  const [pasteFeedback, setPasteFeedback] = useState<
    | { kind: 'empty' }
    | { kind: 'unrecognized'; list: string }
    | { kind: 'skipped'; count: number; list: string }
    | { kind: 'truncated'; count: number }
    | { kind: 'success'; count: number }
    | null
  >(null);
  const [playlistName, setPlaylistName] = useState('');
  const [showPlaylistDrawer, setShowPlaylistDrawer] = useState(false);

  const queueScrollRef = useRef<HTMLDivElement | null>(null);
  const slotCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevSlotCountRef = useRef<number>(slots.length);

  // Auto-scroll horizontally to keep the currently playing chord card centered (without disturbing vertical page scroll)
  useEffect(() => {
    if (playingSlotIdx === null) return;
    const container = queueScrollRef.current;
    const card = slotCardRefs.current[playingSlotIdx];
    if (!container || !card) return;
    const cardRect = card.getBoundingClientRect();
    const contRect = container.getBoundingClientRect();
    const targetLeft =
      container.scrollLeft +
      (cardRect.left - contRect.left) -
      (contRect.width - cardRect.width) / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [playingSlotIdx]);

  // Smoothly scroll to the right end when user appends a new chord via +
  useEffect(() => {
    if (slots.length > prevSlotCountRef.current && playingSlotIdx === null) {
      const container = queueScrollRef.current;
      if (container) {
        container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' });
      }
    }
    prevSlotCountRef.current = slots.length;
  }, [slots.length, playingSlotIdx]);

  const matchingTemplates = useMemo(
    () => PROGRESSION_TEMPLATES.filter((t) => t.mode === keyDef.mode),
    [keyDef.mode]
  );

  const handleAuditionChord = (chordId: string, voicingIdx = 0) => {
    const chord = CHORD_DB[chordId];
    if (!chord) return;
    const voicing = chord.voicings[voicingIdx] ?? chord.voicings[0];
    audioEngine.strumChord(voicing, capoFret, { direction: 'D', accent: true });
  };

  const handleParsePaste = () => {
    const rawTrimmed = pasteInput.trim();
    if (!rawTrimmed) {
      setPasteFeedback({ kind: 'empty' });
      return;
    }

    let truncatedByGuard = rawTrimmed.length > SAFE_MAX_PASTE_CHARS;
    const safeText = truncatedByGuard
      ? rawTrimmed.slice(0, SAFE_MAX_PASTE_CHARS)
      : rawTrimmed;

    const tokens = safeText
      .split(/[\s|→\->,，、]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (tokens.length === 0) {
      setPasteFeedback({ kind: 'empty' });
      return;
    }

    const matched: ProgressionSlot[] = [];
    const unmatched: string[] = [];

    for (const tk of tokens) {
      if (matched.length >= SAFE_MAX_PROGRESSION_SLOTS) {
        truncatedByGuard = true;
        break;
      }
      const cid = resolveChordId(tk);
      if (cid) {
        const inferred = inferChordDegreeInKey(cid, keyDef);
        matched.push({
          uid: `paste-${Date.now()}-${matched.length}-${cid}`,
          chordId: cid,
          voicingIdx: 0,
          degree: inferred.degree,
          func: inferred.func,
        });
      } else if (unmatched.length < 12) {
        unmatched.push(tk);
      }
    }

    if (matched.length === 0) {
      setPasteFeedback({ kind: 'unrecognized', list: unmatched.join(', ') });
      return;
    }

    onPasteProgression(matched);
    setPasteFeedback(
      truncatedByGuard
        ? { kind: 'truncated', count: matched.length }
        : unmatched.length > 0
          ? { kind: 'skipped', count: matched.length, list: unmatched.join(', ') }
          : { kind: 'success', count: matched.length }
    );
  };

  const pasteFeedbackText =
    pasteFeedback === null
      ? null
      : pasteFeedback.kind === 'empty'
        ? t.progression.pasteEmpty
        : pasteFeedback.kind === 'unrecognized'
          ? t.progression.pasteUnrecognized(pasteFeedback.list)
          : pasteFeedback.kind === 'truncated'
            ? t.progression.pasteSuccessTruncated(
                pasteFeedback.count,
                SAFE_MAX_PROGRESSION_SLOTS
              )
            : pasteFeedback.kind === 'skipped'
              ? t.progression.pasteSuccessSkipped(pasteFeedback.count, pasteFeedback.list)
              : t.progression.pasteSuccess(pasteFeedback.count);

  const handleSaveNewPlaylist = () => {
    const trimmed = playlistName.trim();
    if (!trimmed || slots.length === 0) return;
    onSavePlaylist(trimmed);
    setPlaylistName('');
    setShowPlaylistDrawer(true);
  };

  return (
    <div className="space-y-4">
      {/* 1. 9-Key Selector + 8-Chord Diatonic Matrix (Hidden in Focus Stage Mode) */}
      {!stageMode && (
      <section className="space-y-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
              {t.progression.diatonicMatrixTitle(formatKeyName(keyDef.id, keyDef.mode, true))}
            </h2>
          </div>

          {/* 6 Major + 3 Minor Unified Emerald Segmented Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
              {MAJOR_KEY_IDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onKeyChange(k)}
                  className={`rounded-lg px-2.5 py-1 text-[13px] font-semibold transition-colors ${
                    keyId === k
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75">
              {MINOR_KEY_IDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onKeyChange(k)}
                  className={`rounded-lg px-2.5 py-1 text-[13px] font-semibold transition-colors ${
                    keyId === k
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Harmonic Function Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-zinc-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            {getFuncLabel('tonic')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            {getFuncLabel('subdominant')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            {getFuncLabel('dominant')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
            {getFuncLabel('borrowed')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600 ring-2 ring-rose-300/80 dark:ring-rose-500/50" />
            {t.progression.chordRoot}
          </span>
          <span className="hidden text-zinc-400 dark:text-zinc-500 sm:inline">
            {t.progression.diatonicHint}
          </span>
        </div>

        {/* 8 Diatonic + Borrowed Chord Cards (Preserved harmonic bg colors + MiniChordSvg) */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {keyDef.diatonic.map((entry) => {
            const chord = CHORD_DB[entry.chordId];
            if (!chord) return null;
            const voicing = chord.voicings[0];
            const st = FUNC_STYLES[entry.func];
            const concertName =
              capoFret > 0
                ? transposeChordName(chord, capoFret, preferFlatsConcert)
                : null;
            const queueFull = slots.length >= SAFE_MAX_PROGRESSION_SLOTS;

            return (
              <div
                key={`${entry.degree}-${entry.chordId}`}
                className={`group relative flex flex-col justify-between rounded-xl border p-2 transition-colors sm:p-2.5 ${st.border} ${st.bg}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[12px] font-bold ${st.degreeText}`}>
                    {entry.degree}
                  </span>
                  <button
                    type="button"
                    disabled={queueFull}
                    onClick={() => onAddChordToQueue(entry.chordId, entry.degree, entry.func)}
                    title={
                      queueFull
                        ? t.progression.queueFullTitle(SAFE_MAX_PROGRESSION_SLOTS)
                        : t.progression.addChordTitle(chord.name)
                    }
                    className="flex h-6 w-6 items-center justify-center rounded-md bg-white/90 text-zinc-700 shadow-2xs ring-1 ring-zinc-200/80 transition-colors hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-900/90 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-emerald-500 dark:hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAuditionChord(entry.chordId, 0)}
                  className="mt-1 flex w-full flex-col items-center text-center focus:outline-none"
                >
                  <div className="flex items-baseline gap-1">
                    <span className="text-[16px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                      <ChordSymbol name={chord.name} />
                    </span>
                    {concertName && (
                      <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-400">
                        ({concertName})
                      </span>
                    )}
                    <Volume2 className="h-3 w-3 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {getFuncLabel(entry.func)}
                  </span>

                  <MiniChordSvg
                    chord={chord}
                    voicing={voicing}
                    annotationMode={annotationMode}
                    capoFret={capoFret}
                    majorRootPc={keyDef.majorRootPc}
                    preferFlats={preferFlatsConcert}
                    isDark={isDark}
                    className="mt-1 h-[138px] w-full max-w-[144px] select-none"
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Classic Templates Bar (Expanded 14 Major / 10 Minor) */}
        <div className="space-y-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/80">
          <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
            <span>{t.progression.templatesTitle}</span>
            <span className="text-[12px] tabular-nums text-zinc-400 dark:text-zinc-500">
              {t.progression.templatesCount(matchingTemplates.length)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {matchingTemplates.map((tpl) => {
              const tplText = getTemplateText(tpl.id, tpl.name, tpl.description);
              return (
                <button
                  key={tpl.id}
                  type="button"
                  title={tplText.description}
                  onClick={() => onApplyTemplate(tpl.id)}
                  className="group inline-flex items-center gap-2 rounded-xl border border-zinc-200/90 bg-zinc-50/75 px-3 py-1.5 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/60 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-emerald-700/70 dark:hover:bg-emerald-950/40"
                >
                  <span className="text-[13px] font-semibold tabular-nums text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-300">
                    {tpl.numerals}
                  </span>
                  <span className="text-[13px] text-zinc-500 group-hover:text-zinc-700 dark:text-zinc-400 dark:group-hover:text-zinc-200">
                    {tplText.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* 2. AI Circular DP Progression Chain (With Live Vertical MiniChordSvg) + Custom Paste & Saved Playlists */}
      <section className="space-y-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
        {/* AI Optimization Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3.5 dark:border-zinc-800/80">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
              {t.progression.chainTitle}
            </h2>
            <span className="inline-flex items-center rounded-lg border border-zinc-200/90 bg-zinc-50 px-2 py-0.5 text-[12px] font-semibold tabular-nums text-zinc-600 dark:border-zinc-700/80 dark:bg-zinc-800/75 dark:text-zinc-300">
              {t.progression.slotCountBadge(slots.length)}
            </span>
            <div className="flex items-center gap-2 rounded-lg bg-zinc-100/90 px-3 py-1 text-[13px] tabular-nums dark:bg-zinc-800/75">
              <span className="text-zinc-600 dark:text-zinc-400">{t.progression.currentAvg}</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100">
                {dpResult.currentAvgScore}
              </span>
              <span className="text-zinc-400 dark:text-zinc-600">/</span>
              <span className="text-zinc-600 dark:text-zinc-400">{t.progression.aiOptimal}</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                {dpResult.optimalAvgScore}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3-Mode Circular DP Strategy Switcher */}
            <div
              role="group"
              aria-label={tx.progressionExtras.strategyLabel}
              className="inline-flex items-center rounded-lg bg-zinc-100/95 p-0.5 dark:bg-zinc-800/80"
            >
              {(['smooth', 'beginner', 'voiceLeading'] as VoicingStrategy[]).map((st) => {
                const active = voicingStrategy === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onVoicingStrategyChange(st)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-white text-emerald-700 shadow-2xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {tx.progressionExtras.strategies[st]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onApplyAiOptimal}
              disabled={dpResult.alreadyOptimal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[13px] font-medium text-white shadow-2xs transition-colors hover:bg-emerald-700 disabled:bg-emerald-600/80 disabled:opacity-90 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:disabled:bg-emerald-600/80"
            >
              {dpResult.alreadyOptimal ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  {t.progression.alreadyOptimal}
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                  {t.progression.applyOptimal}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetStandardVoicings}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.progression.resetStandard}
            </button>

            <button
              type="button"
              onClick={onOpenCustomChord}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-zinc-700 transition-colors hover:border-emerald-300 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-600 dark:hover:text-emerald-300"
            >
              <Wand2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {tx.progressionExtras.customChordBtn}
            </button>

            <button
              type="button"
              onClick={onShareLink}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                shareCopied
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
              }`}
            >
              {shareCopied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              {shareCopied ? tx.progressionExtras.shareCopied : tx.progressionExtras.shareBtn}
            </button>

            <button
              type="button"
              onClick={onPrintSheet}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tx.progressionExtras.printBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPlaylistDrawer((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                showPlaylistDrawer
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
              }`}
            >
              <FolderHeart className="h-3.5 w-3.5" />
              {t.progression.playlistsBtn(playlists.length)}
            </button>
          </div>
        </div>

        {/* Horizontal Scrollable Chord Cards (With MiniChordSvg) + Soft Emerald Transition Bridges */}
        <div
          ref={queueScrollRef}
          className="studio-scroll flex items-stretch gap-2 overflow-x-auto pb-2"
        >
          {slots.map((slot, idx) => {
            const chord = CHORD_DB[slot.chordId];
            if (!chord) return null;
            const voicing = chord.voicings[slot.voicingIdx] ?? chord.voicings[0];
            const concertName =
              capoFret > 0
                ? transposeChordName(chord, capoFret, preferFlatsConcert)
                : null;
            const isPlaying = playingSlotIdx === idx;
            const isBridgeStart = activeBridgeIdx === idx;
            const isBridgeEnd = slots.length > 1 && (activeBridgeIdx + 1) % slots.length === idx;
            const transition = dpResult.currentTransitions[idx];
            const isWrapBridge = idx === slots.length - 1;
            const degreeLabel = slot.degree === '色' ? getBorrowedDegreeLabel() : slot.degree;
            const arabicDegree = formatArabicScaleDegree(
              slot.degree,
              chord.rootPc,
              keyDef.tonicPc,
              keyDef.mode
            );

            return (
              <div
                key={slot.uid}
                ref={(el) => {
                  slotCardRefs.current[idx] = el;
                }}
                className="flex shrink-0 items-stretch gap-2"
              >
                {/* Chord Card (Preserved clean bg + MiniChordSvg) */}
                <div
                  className={`flex w-[178px] flex-col justify-between rounded-xl border p-2.5 transition-colors ${
                    isPlaying
                      ? 'border-emerald-500 bg-emerald-50/75 ring-2 ring-emerald-500/30 dark:bg-emerald-950/40'
                      : isBridgeStart || isBridgeEnd
                        ? 'border-emerald-300 bg-emerald-50/30 dark:border-emerald-700/70 dark:bg-emerald-950/20'
                        : 'border-zinc-200 bg-zinc-50/55 dark:border-zinc-800 dark:bg-zinc-900/55'
                  }`}
                >
                  {/* Top row: Arabic Degree + Roman Degree + Audition/Remove */}
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 text-[12px]">
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-emerald-100 px-1 font-semibold tabular-nums text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                        {arabicDegree}
                      </span>
                      {degreeLabel && (
                        <span className="font-semibold text-zinc-500 dark:text-zinc-400">
                          {degreeLabel}
                        </span>
                      )}
                      {isBridgeStart && (
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {t.progression.slotStart}
                        </span>
                      )}
                      {isBridgeEnd && (
                        <span className="font-semibold text-teal-700 dark:text-teal-300">
                          {t.progression.slotEnd}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleAuditionChord(slot.chordId, slot.voicingIdx)}
                        title={t.progression.auditionVoicingTitle}
                        className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-emerald-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-emerald-300"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={slots.length <= 2}
                        onClick={() => onRemoveSlot(idx)}
                        title={
                          slots.length <= 2
                            ? t.progression.minTwoChordsTitle
                            : t.progression.removeSlotTitle
                        }
                        className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:text-zinc-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Clickable Chord Name + Live MiniChordSvg */}
                  <button
                    type="button"
                    onClick={() => handleAuditionChord(slot.chordId, slot.voicingIdx)}
                    className="my-1 flex w-full flex-col items-center text-center focus:outline-none"
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[17px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                        <ChordSymbol name={chord.name} />
                      </span>
                      {concertName && (
                        <span className="text-[12px] font-semibold text-amber-700 dark:text-amber-400">
                          {t.progression.concertShort(concertName)}
                        </span>
                      )}
                    </div>
                    <MiniChordSvg
                      chord={chord}
                      voicing={voicing}
                      annotationMode={annotationMode}
                      capoFret={capoFret}
                      majorRootPc={keyDef.majorRootPc}
                      preferFlats={preferFlatsConcert}
                      isDark={isDark}
                      className="mt-0.5 h-[146px] w-full max-w-[156px] select-none"
                    />
                  </button>

                  {/* Slot Micro-Actions: Duration (1 Bar / ½ Bar) + Reorder + Duplicate */}
                  <div className="mb-1.5 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleSlotDuration(idx)}
                      title={tx.progressionExtras.toggleDurationTitle}
                      className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                        slot.durationBars === 0.5
                          ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-600/70 dark:bg-amber-950/50 dark:text-amber-300'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-emerald-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      {slot.durationBars === 0.5
                        ? tx.progressionExtras.halfBar
                        : tx.progressionExtras.fullBar}
                    </button>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMoveSlot(idx, -1)}
                        title={tx.progressionExtras.moveLeftTitle}
                        className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-800 disabled:opacity-25 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === slots.length - 1}
                        onClick={() => onMoveSlot(idx, 1)}
                        title={tx.progressionExtras.moveRightTitle}
                        className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-800 disabled:opacity-25 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={slots.length >= SAFE_MAX_PROGRESSION_SLOTS}
                        onClick={() => onDuplicateSlot(idx)}
                        title={tx.progressionExtras.duplicateTitle}
                        className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-emerald-700 disabled:opacity-25 dark:hover:bg-zinc-800 dark:hover:text-emerald-300"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Voicing Variant Switcher */}
                  {chord.voicings.length > 1 ? (
                    <select
                      aria-label={t.progression.selectVoicingAria(chord.name)}
                      value={slot.voicingIdx}
                      onChange={(e) => onChangeSlotVoicing(idx, Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[12px] font-medium text-zinc-800 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-emerald-400"
                    >
                      {chord.voicings.map((v, vIdx) => (
                        <option key={v.id} value={vIdx}>
                          {getVoicingText(v).shortLabel}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="rounded-lg bg-zinc-100/80 px-2 py-1 text-center text-[12px] text-zinc-500 dark:bg-zinc-800/70 dark:text-zinc-400">
                      {t.progression.onlyStandardVoicing}
                    </div>
                  )}
                </div>

                {/* Clickable Transition Bridge (Soft Emerald Highlight) */}
                {slots.length > 1 && transition && (
                  <button
                    type="button"
                    onClick={() => onSelectBridge(idx)}
                    title={
                      isWrapBridge
                        ? t.progression.wrapBridgeTitle(chord.name, CHORD_DB[slots[0].chordId]?.name ?? '')
                        : t.progression.bridgeTitle(chord.name, CHORD_DB[slots[idx + 1].chordId]?.name ?? '')
                    }
                    className={`flex w-[86px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors ${
                      activeBridgeIdx === idx
                        ? 'border-emerald-400 bg-emerald-50/85 text-emerald-950 ring-1 ring-emerald-300/60 dark:border-emerald-500/80 dark:bg-emerald-950/55 dark:text-emerald-100 dark:ring-emerald-500/30'
                        : 'border-dashed border-zinc-300 bg-zinc-50/70 text-zinc-700 hover:border-emerald-300 hover:bg-emerald-50/35 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30'
                    }`}
                  >
                    <span className="text-[11px] font-medium opacity-75">
                      {isWrapBridge ? t.progression.wrapBridge : t.progression.transitionBridge}
                    </span>
                    <div className="my-1 flex items-center gap-0.5 text-[15px] font-bold tabular-nums">
                      <span
                        className={
                          transition.score >= 82
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : transition.score >= 65
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-rose-700 dark:text-rose-400'
                        }
                      >
                        {transition.score}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                    </div>
                    <span className="text-[11px] leading-tight opacity-80">
                      {transition.anchorCount > 0
                        ? t.progression.anchorBadge(transition.anchorCount)
                        : transition.slideCount > 0
                          ? t.progression.slideBadge(transition.slideCount)
                          : transition.hasCrossOver
                            ? t.progression.crossOverBadge
                            : t.progression.fullChangeBadge}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Custom Paste Bar */}
        <div className="flex flex-col gap-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/80 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <ClipboardPaste className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              value={pasteInput}
              onChange={(e) => setPasteInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleParsePaste();
              }}
              placeholder={t.progression.pastePlaceholder}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-3 text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:bg-zinc-950"
            />
          </div>
          <button
            type="button"
            onClick={handleParsePaste}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-[13px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100/85 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
          >
            {t.progression.pasteSubmit}
          </button>
        </div>
        {pasteFeedbackText && (
          <p className="text-[13px] text-zinc-600 dark:text-zinc-400">{pasteFeedbackText}</p>
        )}

        {/* Saved Playlists Drawer */}
        {showPlaylistDrawer && (
          <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                {t.progression.localPlaylistsTitle}
              </div>
              <div className="flex max-w-md flex-1 items-center gap-2">
                <input
                  type="text"
                  value={playlistName}
                  onChange={(e) => setPlaylistName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveNewPlaylist();
                  }}
                  placeholder={t.progression.playlistNamePlaceholder}
                  className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-[13px] text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={handleSaveNewPlaylist}
                  disabled={!playlistName.trim()}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-40 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  {t.progression.saveCurrentPlaylist}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {playlists.map((pl) => {
                const plText = getPlaylistText(pl);
                return (
                  <div
                    key={pl.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 dark:border-zinc-800 dark:bg-[#141417]"
                  >
                    <button
                      type="button"
                      onClick={() => onLoadPlaylist(pl)}
                      className="flex-1 text-left focus:outline-none"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                          {plText.name}
                        </span>
                        {pl.builtIn && (
                          <span className="text-[12px] text-zinc-500 dark:text-zinc-400">
                            {t.progression.builtInBadge}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
                        {plText.description ||
                          t.progression.playlistMeta(
                            pl.keyId,
                            pl.capoFret,
                            pl.bpm,
                            pl.slots.map((s) => s.chordId).join(' → ')
                          )}
                      </div>
                    </button>
                    {!pl.builtIn && (
                      <button
                        type="button"
                        onClick={() => onDeletePlaylist(pl.id)}
                        title={t.progression.deletePlaylistTitle}
                        className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

import { BookOpen, Lightbulb, Volume2 } from 'lucide-react';
import type {
  AnnotationMode,
  ChordDef,
  ChordVoicing,
  FingerActionType,
  TransitionAnalysis,
} from '../types';
import {
  mod12,
  OPEN_STRING_MIDI,
  pcToNoteName,
  stringIdxToNumber,
  transposeChordName,
} from '../data/musicTheory';
import { audioEngine } from '../engine/audioEngine';
import { MiniChordSvg } from './MiniChordSvg';
import { useI18n } from '../i18n/context';

interface BreakdownPanelProps {
  fromChord: ChordDef;
  fromVoicing: ChordVoicing;
  toChord: ChordDef;
  toVoicing: ChordVoicing;
  analysis: TransitionAnalysis;
  annotationMode: AnnotationMode;
  capoFret: number;
  majorRootPc: number;
  preferFlats: boolean;
  isDark?: boolean;
}

const ACTION_BADGE_STYLE: Record<FingerActionType, string> = {
  anchor: 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60',
  slide: 'text-blue-700 bg-blue-50 dark:text-sky-300 dark:bg-sky-950/60',
  jump: 'text-amber-800 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60',
  lift: 'text-zinc-600 bg-zinc-100 dark:text-zinc-300 dark:bg-zinc-800',
  place: 'text-teal-700 bg-teal-50 dark:text-teal-300 dark:bg-teal-950/60',
};

function getUniqueVoicingNotes(
  voicing: ChordVoicing,
  capoFret: number,
  preferFlats: boolean
): string[] {
  const seen = new Set<number>();
  const names: string[] = [];
  for (let s = 0; s < 6; s++) {
    const f = voicing.frets[s];
    if (f === null) continue;
    const pc = mod12(OPEN_STRING_MIDI[s] + f + capoFret);
    if (!seen.has(pc)) {
      seen.add(pc);
      names.push(pcToNoteName(pc, preferFlats));
    }
  }
  return names;
}

interface MiniChordCardProps {
  chord: ChordDef;
  voicing: ChordVoicing;
  roleLabel: string;
  annotationMode: AnnotationMode;
  capoFret: number;
  majorRootPc: number;
  preferFlats: boolean;
  isDark?: boolean;
}

function MiniChordCard({
  chord,
  voicing,
  roleLabel,
  annotationMode,
  capoFret,
  majorRootPc,
  preferFlats,
  isDark = false,
}: MiniChordCardProps) {
  const { getVoicingText } = useI18n();
  const voicingText = getVoicingText(voicing);
  const concertName =
    capoFret > 0 ? transposeChordName(chord, capoFret, preferFlats) : null;

  return (
    <button
      type="button"
      onClick={() => audioEngine.strumChord(voicing, capoFret, { direction: 'D', accent: true })}
      className="group flex flex-col items-center rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5 text-center transition-colors hover:border-emerald-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-emerald-700 dark:hover:bg-zinc-900"
    >
      <div className="flex w-full items-center justify-between text-[12px]">
        <span className="font-medium text-zinc-500 dark:text-zinc-400">{roleLabel}</span>
        <Volume2 className="h-3.5 w-3.5 text-zinc-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" />
      </div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="text-[15px] font-bold text-zinc-900 dark:text-zinc-100">{chord.name}</span>
        {concertName && (
          <span className="text-[12px] font-semibold text-amber-700 dark:text-amber-400">
            ({concertName})
          </span>
        )}
      </div>
      <div className="max-w-full truncate text-[11px] text-zinc-500 dark:text-zinc-400">
        {voicingText.shortLabel}
      </div>

      <MiniChordSvg
        chord={chord}
        voicing={voicing}
        annotationMode={annotationMode}
        capoFret={capoFret}
        majorRootPc={majorRootPc}
        preferFlats={preferFlats}
        isDark={isDark}
        className="mt-1.5 h-[182px] w-full max-w-[184px] select-none"
      />
    </button>
  );
}

export function BreakdownPanel({
  fromChord,
  fromVoicing,
  toChord,
  toVoicing,
  analysis,
  annotationMode,
  capoFret,
  majorRootPc,
  preferFlats,
  isDark = false,
}: BreakdownPanelProps) {
  const { t, getFingerName, getActionLabel, formatCoachTip, getVoicingText } = useI18n();
  const fromVoicingText = getVoicingText(fromVoicing);
  const toVoicingText = getVoicingText(toVoicing);

  const scoreColor =
    analysis.score >= 82
      ? 'text-emerald-700 dark:text-emerald-400'
      : analysis.score >= 65
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-rose-700 dark:text-rose-400';

  const barColor =
    analysis.score >= 82
      ? 'bg-emerald-500'
      : analysis.score >= 65
        ? 'bg-amber-500'
        : 'bg-rose-500';

  const formatPos = (pos: { stringIdx: number; fret: number; isBarre?: boolean } | null) => {
    if (!pos) return t.breakdown.posLift;
    const sNum = stringIdxToNumber(pos.stringIdx);
    return pos.isBarre
      ? t.breakdown.posBarre(pos.fret)
      : t.breakdown.posStringFret(sNum, pos.fret);
  };

  const fromNotes = getUniqueVoicingNotes(fromVoicing, capoFret, preferFlats);
  const toNotes = getUniqueVoicingNotes(toVoicing, capoFret, preferFlats);

  return (
    <aside className="flex h-full flex-col gap-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
      {/* Score Header */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
            {t.breakdown.title}
          </h2>
          <div className="flex items-baseline gap-1 tabular-nums">
            <span className={`text-[28px] font-extrabold leading-none ${scoreColor}`}>
              {analysis.score}
            </span>
            <span className="text-[13px] text-zinc-400 dark:text-zinc-500">/ 100</span>
          </div>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
            style={{ width: `${analysis.score}%` }}
          />
        </div>
      </div>

      {/* 3 Compact Metrics */}
      <div className="grid grid-cols-3 divide-x divide-zinc-200 rounded-xl bg-zinc-50 py-2.5 text-center tabular-nums dark:divide-zinc-800 dark:bg-zinc-900/70">
        <div>
          <div className="text-[12px] text-zinc-500 dark:text-zinc-400">
            {t.breakdown.metricAnchor}
          </div>
          <div className="mt-0.5 text-[16px] font-bold text-emerald-700 dark:text-emerald-400">
            {analysis.anchorCount}
          </div>
        </div>
        <div>
          <div className="text-[12px] text-zinc-500 dark:text-zinc-400">
            {t.breakdown.metricSlide}
          </div>
          <div className="mt-0.5 text-[16px] font-bold text-blue-700 dark:text-sky-400">
            {analysis.slideCount}
          </div>
        </div>
        <div>
          <div className="text-[12px] text-zinc-500 dark:text-zinc-400">
            {t.breakdown.metricDistance}
          </div>
          <div className="mt-0.5 text-[16px] font-bold text-zinc-900 dark:text-zinc-100">
            {analysis.totalDistance}
          </div>
        </div>
      </div>

      {/* Coach Tip */}
      <div
        className={`flex items-start gap-2.5 rounded-xl p-3 text-[13px] leading-relaxed ${
          analysis.hasCrossOver
            ? 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
            : 'bg-zinc-50 text-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300'
        }`}
      >
        <Lightbulb
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            analysis.hasCrossOver
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-amber-600 dark:text-amber-400'
          }`}
        />
        <p>{formatCoachTip(analysis)}</p>
      </div>

      {/* Per-Finger Movement Breakdown */}
      <div className="space-y-2">
        <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
          {t.breakdown.perFingerHeading}
        </div>
        <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200/80 dark:divide-zinc-800/80 dark:border-zinc-800">
          {analysis.fingerDetails.map((d) => {
            const actionStyle = d.isCrossed
              ? 'text-rose-700 bg-rose-50 dark:text-rose-300 dark:bg-rose-950/60'
              : ACTION_BADGE_STYLE[d.action];
            return (
              <div
                key={d.finger}
                className="flex items-center justify-between gap-2 px-3 py-2 text-[13px]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-bold ${
                      d.finger === 'T'
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-600 text-white dark:bg-slate-700 dark:text-slate-100'
                    }`}
                  >
                    {d.finger}
                  </span>
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">
                    {getFingerName(d.finger)}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[12px] tabular-nums">
                  <span className="text-zinc-600 dark:text-zinc-400">
                    {formatPos(d.fromPos)} → {formatPos(d.toPos)}
                  </span>
                  <span className={`rounded-md px-2 py-0.5 font-semibold ${actionStyle}`}>
                    {getActionLabel(d.actionKey)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Side-by-side Compact Vertical Mini Chord Diagrams with Root Highlight */}
      <div className="space-y-2 pt-0.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
            {t.breakdown.miniCompareHeading}
          </span>
          <div className="flex items-center gap-2.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600 ring-2 ring-rose-300/80 dark:ring-rose-500/50" />
              {t.breakdown.chordRoot}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-600 dark:bg-slate-300" />
              {t.breakdown.chordTone}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <MiniChordCard
            chord={fromChord}
            voicing={fromVoicing}
            roleLabel={t.breakdown.fromRole}
            annotationMode={annotationMode}
            capoFret={capoFret}
            majorRootPc={majorRootPc}
            preferFlats={preferFlats}
            isDark={isDark}
          />
          <MiniChordCard
            chord={toChord}
            voicing={toVoicing}
            roleLabel={t.breakdown.toRole}
            annotationMode={annotationMode}
            capoFret={capoFret}
            majorRootPc={majorRootPc}
            preferFlats={preferFlats}
            isDark={isDark}
          />
        </div>
      </div>

      {/* Chord Tones & Practical Voicing Tips */}
      <div className="mt-auto flex flex-1 flex-col gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/75 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/55">
        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
          <BookOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          {t.breakdown.tonesAndTipsHeading}
        </div>

        <div className="space-y-2.5 text-[12px] leading-relaxed">
          <div className="space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {t.breakdown.fromPrefix} · {fromChord.name} ({fromVoicingText.shortLabel})
              </span>
              <span className="font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
                {fromNotes.join(' · ')}
              </span>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400">
              {fromVoicingText.tip || t.breakdown.defaultFromTip}
            </p>
          </div>

          <div className="space-y-0.5 border-t border-zinc-200/70 pt-2 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                {t.breakdown.toPrefix} · {toChord.name} ({toVoicingText.shortLabel})
              </span>
              <span className="font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
                {toNotes.join(' · ')}
              </span>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400">
              {toVoicingText.tip || t.breakdown.defaultToTip}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

import { ArrowLeftRight, Sparkles, Volume2, Wand2 } from 'lucide-react';
import { ALL_CHORD_IDS, CHORD_DB, PAIR_PRESETS } from '../data/chords';
import { transposeChordName } from '../data/musicTheory';
import { audioEngine } from '../engine/audioEngine';
import { useI18n } from '../i18n/context';

interface PairViewProps {
  fromChordId: string;
  fromVoicingIdx: number;
  toChordId: string;
  toVoicingIdx: number;
  capoFret: number;
  preferFlats: boolean;
  onChangeFromChord: (chordId: string) => void;
  onChangeFromVoicing: (voicingIdx: number) => void;
  onChangeToChord: (chordId: string) => void;
  onChangeToVoicing: (voicingIdx: number) => void;
  onSwap: () => void;
  onApplyPreset: (
    fromChordId: string,
    fromVoicingIdx: number,
    toChordId: string,
    toVoicingIdx: number
  ) => void;
  onOpenCustomChord?: () => void;
}

export function PairView({
  fromChordId,
  fromVoicingIdx,
  toChordId,
  toVoicingIdx,
  capoFret,
  preferFlats,
  onChangeFromChord,
  onChangeFromVoicing,
  onChangeToChord,
  onChangeToVoicing,
  onSwap,
  onApplyPreset,
  onOpenCustomChord,
}: PairViewProps) {
  const { t, tx, getPairPresetText, getVoicingText } = useI18n();
  const fromChord = CHORD_DB[fromChordId] ?? CHORD_DB.D;
  const toChord = CHORD_DB[toChordId] ?? CHORD_DB.Dm;
  const fromVoicing = fromChord.voicings[fromVoicingIdx] ?? fromChord.voicings[0];
  const toVoicing = toChord.voicings[toVoicingIdx] ?? toChord.voicings[0];
  const fromVoicingText = getVoicingText(fromVoicing);
  const toVoicingText = getVoicingText(toVoicing);

  const fromConcert =
    capoFret > 0 ? transposeChordName(fromChord, capoFret, preferFlats) : null;
  const toConcert =
    capoFret > 0 ? transposeChordName(toChord, capoFret, preferFlats) : null;

  return (
    <section className="space-y-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
            {t.pair.title}
          </h2>
          <span className="text-[13px] text-zinc-500 dark:text-zinc-400">
            {t.pair.subtitle}
          </span>
        </div>
        {onOpenCustomChord && (
          <button
            type="button"
            onClick={onOpenCustomChord}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[12px] font-semibold text-zinc-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-600 dark:hover:text-emerald-300"
          >
            <Wand2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {tx.progressionExtras.customChordBtn}
          </button>
        )}
      </div>

      {/* Start / Swap / Target Controls */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-11 md:items-stretch">
        {/* From Chord Card */}
        <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60 md:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-emerald-700 dark:text-emerald-400">
              {t.pair.fromChord}
            </span>
            <button
              type="button"
              onClick={() => audioEngine.strumChord(fromVoicing, capoFret, { direction: 'D', accent: true })}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[12px] font-medium text-zinc-700 ring-1 ring-zinc-200 transition-colors hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {t.pair.audition}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label={t.pair.selectFromChordAria}
              value={fromChord.id}
              onChange={(e) => onChangeFromChord(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-[14px] font-bold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-400"
            >
              {ALL_CHORD_IDS.map((cid) => (
                <option key={cid} value={cid}>
                  {CHORD_DB[cid].name}
                </option>
              ))}
            </select>

            <select
              aria-label={t.pair.selectFromVoicingAria}
              value={fromVoicingIdx}
              onChange={(e) => onChangeFromVoicing(Number(e.target.value))}
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-[13px] font-medium text-zinc-800 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-emerald-400"
            >
              {fromChord.voicings.map((v, idx) => (
                <option key={v.id} value={idx}>
                  {getVoicingText(v).label}
                </option>
              ))}
            </select>
          </div>

          <div className="text-[12px] leading-snug text-zinc-600 dark:text-zinc-400">
            {fromConcert && (
              <span className="mr-1.5 font-semibold text-amber-700 dark:text-amber-400">
                {t.pair.concertInline(fromConcert)}
              </span>
            )}
            {fromVoicingText.tip || fromVoicingText.label}
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex items-center justify-center md:col-span-1">
          <button
            type="button"
            onClick={onSwap}
            title={t.pair.swapTitle}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-2xs transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        {/* To Chord Card */}
        <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60 md:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-emerald-700 dark:text-emerald-400">
              {t.pair.toChord}
            </span>
            <button
              type="button"
              onClick={() => audioEngine.strumChord(toVoicing, capoFret, { direction: 'D', accent: true })}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[12px] font-medium text-zinc-700 ring-1 ring-zinc-200 transition-colors hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {t.pair.audition}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label={t.pair.selectToChordAria}
              value={toChord.id}
              onChange={(e) => onChangeToChord(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-[14px] font-bold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-400"
            >
              {ALL_CHORD_IDS.map((cid) => (
                <option key={cid} value={cid}>
                  {CHORD_DB[cid].name}
                </option>
              ))}
            </select>

            <select
              aria-label={t.pair.selectToVoicingAria}
              value={toVoicingIdx}
              onChange={(e) => onChangeToVoicing(Number(e.target.value))}
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-[13px] font-medium text-zinc-800 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-emerald-400"
            >
              {toChord.voicings.map((v, idx) => (
                <option key={v.id} value={idx}>
                  {getVoicingText(v).label}
                </option>
              ))}
            </select>
          </div>

          <div className="text-[12px] leading-snug text-zinc-600 dark:text-zinc-400">
            {toConcert && (
              <span className="mr-1.5 font-semibold text-amber-700 dark:text-amber-400">
                {t.pair.concertInline(toConcert)}
              </span>
            )}
            {toVoicingText.tip || toVoicingText.label}
          </div>
        </div>
      </div>

      {/* Curated Pedagogical Comparison Presets */}
      <div className="space-y-2 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/80">
        <div className="flex items-center gap-1.5 text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
          <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          {t.pair.presetsHeading}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {PAIR_PRESETS.map((p) => {
            const presetText = getPairPresetText(p.id, p.title, p.subtitle);
            const isActive =
              p.fromChordId === fromChordId &&
              p.fromVoicingIdx === fromVoicingIdx &&
              p.toChordId === toChordId &&
              p.toVoicingIdx === toVoicingIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  onApplyPreset(p.fromChordId, p.fromVoicingIdx, p.toChordId, p.toVoicingIdx)
                }
                className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                  isActive
                    ? 'border-emerald-400 bg-emerald-50/85 text-emerald-950 ring-1 ring-emerald-200 dark:border-emerald-500/70 dark:bg-emerald-950/50 dark:text-emerald-100 dark:ring-emerald-500/30'
                    : 'border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-emerald-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100 dark:hover:border-emerald-700 dark:hover:bg-zinc-800/80'
                }`}
              >
                <div className="text-[13px] font-semibold">{presetText.title}</div>
                <div
                  className={`mt-0.5 text-[12px] ${
                    isActive
                      ? 'text-emerald-700/85 dark:text-emerald-300/85'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {presetText.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

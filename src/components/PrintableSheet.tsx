import type { AnnotationMode, ProgressionSlot } from '../types';
import { CHORD_DB } from '../data/chords';
import { KEY_MODE_DB } from '../data/keysAndModes';
import { RHYTHM_PATTERNS } from '../data/rhythms';
import { shouldUseFlatsForConcertKey, transposeChordName } from '../data/musicTheory';
import { inferConcertKey } from '../engine/capoOptimizer';
import { MiniChordSvg } from './MiniChordSvg';
import { ChordSymbol } from './ChordSymbol';
import { useI18n } from '../i18n/context';

interface PrintableSheetProps {
  keyId: string;
  capoFret: number;
  bpm: number;
  patternId: string;
  annotationMode: AnnotationMode;
  slots: ProgressionSlot[];
}

/**
 * Clean A4 printable guitar lead sheet (hidden on screen, rendered via `@media print`).
 */
export function PrintableSheet({
  keyId,
  capoFret,
  bpm,
  patternId,
  annotationMode,
  slots,
}: PrintableSheetProps) {
  const { tx, formatKeyName, getRhythmPatternText, getVoicingText } = useI18n();
  const keyDef = KEY_MODE_DB[keyId] ?? KEY_MODE_DB.C;
  const concertKey = inferConcertKey(keyId, capoFret);
  const preferFlats = shouldUseFlatsForConcertKey(keyDef.tonicPc + capoFret, keyDef.mode);
  const pattern = RHYTHM_PATTERNS.find((p) => p.id === patternId) ?? RHYTHM_PATTERNS[0];
  const patText = getRhythmPatternText(pattern);

  // Deduplicate unique (chordId, voicingIdx) diagrams
  const uniqueDiagrams: { key: string; chordId: string; voicingIdx: number }[] = [];
  const seen = new Set<string>();
  for (const s of slots) {
    const k = `${s.chordId}:${s.voicingIdx}`;
    if (!seen.has(k) && CHORD_DB[s.chordId]) {
      seen.add(k);
      uniqueDiagrams.push({ key: k, chordId: s.chordId, voicingIdx: s.voicingIdx });
    }
  }

  // Group slots into visual bars (combining consecutive 0.5-bar slots into one measure cell)
  const bars: ProgressionSlot[][] = [];
  let pendingHalf: ProgressionSlot | null = null;
  for (const slot of slots) {
    if (slot.durationBars === 0.5) {
      if (pendingHalf) {
        bars.push([pendingHalf, slot]);
        pendingHalf = null;
      } else {
        pendingHalf = slot;
      }
    } else {
      if (pendingHalf) {
        bars.push([pendingHalf]);
        pendingHalf = null;
      }
      bars.push([slot]);
    }
  }
  if (pendingHalf) bars.push([pendingHalf]);

  return (
    <div className="hidden print:block bg-white text-zinc-900 p-2 space-y-6">
      {/* Sheet Header */}
      <div className="flex items-end justify-between border-b-2 border-zinc-900 pb-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Guitar Studio</h1>
          <p className="text-sm text-zinc-600">{tx.printSheet.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-semibold tabular-nums">
          <div>
            <span className="text-zinc-500">{tx.printSheet.concertKey}: </span>
            {formatKeyName(concertKey.id, concertKey.mode)}
          </div>
          <div>
            <span className="text-zinc-500">{tx.printSheet.fingeredKey}: </span>
            {keyDef.shortName} ({capoFret > 0 ? tx.printSheet.capoFret(capoFret) : tx.printSheet.capoNone})
          </div>
          <div>
            <span className="text-zinc-500">{tx.printSheet.tempoLabel}: </span>
            {bpm} BPM · {pattern.timeSignature}
          </div>
        </div>
      </div>

      {/* Measure Grid */}
      <section className="print-avoid-break space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-600">
          {tx.printSheet.progressionSection}
        </h2>
        <div className="grid grid-cols-4 border-l-2 border-t-2 border-zinc-800">
          {bars.map((barSlots, barIdx) => (
            <div
              key={barIdx}
              className="flex min-h-[64px] items-center justify-around border-b-2 border-r-2 border-zinc-800 px-2 py-2"
            >
              {barSlots.map((slot) => {
                const chord = CHORD_DB[slot.chordId];
                if (!chord) return null;
                const concert =
                  capoFret > 0 ? transposeChordName(chord, capoFret, preferFlats) : null;
                return (
                  <div key={slot.uid} className="text-center">
                    <div className="text-lg font-extrabold">
                      <ChordSymbol name={chord.name} />
                    </div>
                    {concert && (
                      <div className="text-[10px] font-semibold text-zinc-500">({concert})</div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* Rhythm Pattern */}
      <section className="print-avoid-break space-y-1.5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-600">
          {tx.printSheet.rhythmSection}: {patText.name}
        </h2>
        <div className="flex flex-wrap gap-1.5 rounded-lg border border-zinc-300 p-2 font-mono text-sm">
          {pattern.steps.map((st, idx) => {
            const sym =
              st.type === 'mute'
                ? '×'
                : st.economyDir === 'D'
                  ? pattern.category === 'strum'
                    ? '↑'
                    : '↓'
                  : st.economyDir === 'U'
                    ? pattern.category === 'strum'
                      ? '↓'
                      : '↑'
                    : '·';
            return (
              <div
                key={idx}
                className="flex min-w-[34px] flex-col items-center rounded border border-zinc-200 px-1.5 py-1"
              >
                <span className="font-bold">{sym}</span>
                <span className="text-[10px] text-zinc-500">{st.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Unique Chord Voicing Diagrams */}
      <section className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-600">
          {tx.printSheet.chordsSection}
        </h2>
        <div className="grid grid-cols-4 gap-3">
          {uniqueDiagrams.map((item) => {
            const chord = CHORD_DB[item.chordId];
            if (!chord) return null;
            const voicing = chord.voicings[item.voicingIdx] ?? chord.voicings[0];
            return (
              <div
                key={item.key}
                className="print-avoid-break flex flex-col items-center rounded-xl border border-zinc-300 p-2"
              >
                <div className="text-base font-extrabold">
                  <ChordSymbol name={chord.name} />
                </div>
                <div className="text-[10px] text-zinc-500">{getVoicingText(voicing).shortLabel}</div>
                <MiniChordSvg
                  chord={chord}
                  voicing={voicing}
                  annotationMode={annotationMode}
                  capoFret={capoFret}
                  majorRootPc={keyDef.majorRootPc}
                  preferFlats={preferFlats}
                  isDark={false}
                  className="mt-1 h-[126px] w-full max-w-[136px]"
                />
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-zinc-300 pt-2 text-right text-[11px] text-zinc-500">
        {tx.printSheet.generatedBy}
      </footer>
    </div>
  );
}

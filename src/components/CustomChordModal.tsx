import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Trash2, Volume2, X } from 'lucide-react';
import {
  deleteSavedCustomChord,
  getSavedCustomChords,
  identifyChordFromFrets,
  inferFingeringForFrets,
  registerAndPersistCustomChord,
  registerCustomChordInDb,
  type StoredCustomChord,
} from '../engine/chordIdentifier';
import { audioEngine } from '../engine/audioEngine';
import { STRING_NAMES_STD } from '../data/musicTheory';
import { ChordSymbol } from './ChordSymbol';
import { useI18n } from '../i18n/context';

interface CustomChordModalProps {
  capoFret: number;
  preferFlats: boolean;
  onAddToProgression?: (chordId: string, voicingIdx: number) => void;
  onSetPairTarget?: (chordId: string, voicingIdx: number) => void;
  onClose: () => void;
}

const MAX_FRETS = 12;

export function CustomChordModal({
  capoFret,
  preferFlats,
  onAddToProgression,
  onSetPairTarget,
  onClose,
}: CustomChordModalProps) {
  const { tx } = useI18n();
  // [6th..1st] default Cadd9 starter shape for instant tactile understanding
  const [frets, setFrets] = useState<(number | null)[]>([null, 3, 2, 0, 3, 0]);
  const [customName, setCustomName] = useState<string>('');
  const [savedList, setSavedList] = useState<StoredCustomChord[]>(() => getSavedCustomChords());

  const candidates = useMemo(
    () => identifyChordFromFrets(frets, 0, preferFlats),
    [frets, preferFlats]
  );

  const topCandidate = candidates[0] ?? null;
  const effectiveName = customName.trim() || topCandidate?.name || '';

  const previewVoicing = useMemo(() => {
    const { fingers, barres, bassString } = inferFingeringForFrets(frets);
    return {
      id: 'preview-custom',
      label: effectiveName || 'Custom',
      frets,
      fingers,
      barres,
      bassString,
    };
  }, [frets, effectiveName]);

  const handleToggleFret = (stringIdx: number, fretNum: number) => {
    setFrets((prev) => {
      const next = [...prev];
      next[stringIdx] = next[stringIdx] === fretNum ? 0 : fretNum;
      return next;
    });
  };

  const handleCycleOpenMute = (stringIdx: number) => {
    setFrets((prev) => {
      const next = [...prev];
      next[stringIdx] = next[stringIdx] === null ? 0 : null;
      return next;
    });
  };

  const handleAudition = () => {
    audioEngine.strumChord(previewVoicing, capoFret, { direction: 'D', accent: true });
  };

  const commitSave = (): { chordId: string; voicingIdx: number } | null => {
    const soundingCount = frets.filter((f) => f !== null).length;
    if (soundingCount < 2) return null;
    const name = effectiveName || `Custom-${frets.map((f) => (f === null ? 'x' : f)).join('')}`;
    const res = registerAndPersistCustomChord({
      name,
      rootPc: topCandidate?.rootPc ?? 0,
      bassPc: topCandidate?.bassPc,
      quality: topCandidate?.quality ?? 'maj',
      frets,
    });
    setSavedList(getSavedCustomChords());
    return { chordId: res.chordId, voicingIdx: res.voicingIdx };
  };

  const handleAction = (mode: 'progression' | 'pair' | 'save') => {
    const res = commitSave();
    if (!res) return;
    if (mode === 'progression' && onAddToProgression) {
      onAddToProgression(res.chordId, res.voicingIdx);
      onClose();
    } else if (mode === 'pair' && onSetPairTarget) {
      onSetPairTarget(res.chordId, res.voicingIdx);
      onClose();
    }
  };

  const handleLoadSaved = (item: StoredCustomChord) => {
    setFrets([...item.frets]);
    setCustomName(item.name);
    const { fingers, barres, bassString } = inferFingeringForFrets(item.frets);
    audioEngine.strumChord(
      { id: item.id, label: item.name, frets: item.frets, fingers, barres, bassString },
      capoFret,
      { direction: 'D', accent: true }
    );
  };

  const handleDeleteSaved = (id: string) => {
    setSavedList(deleteSavedCustomChord(id));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tx.customChord.title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#141417]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-50">
              {tx.customChord.title}
            </h2>
            <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
              {tx.customChord.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx.customChord.close}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive 6x12 Fretboard Grid */}
        <div className="studio-scroll overflow-x-auto rounded-xl border border-zinc-200 bg-[#f6efe3] p-3 dark:border-zinc-800 dark:bg-[#18171c]">
          <div className="min-w-[620px] space-y-1">
            {[5, 4, 3, 2, 1, 0].map((sIdx) => {
              const curFret = frets[sIdx];
              return (
                <div key={sIdx} className="grid grid-cols-[52px_repeat(12,minmax(0,1fr))] items-center gap-0.5">
                  {/* Open/Mute Toggle */}
                  <button
                    type="button"
                    onClick={() => handleCycleOpenMute(sIdx)}
                    className={`flex h-7 items-center justify-between rounded-md border px-1.5 font-mono text-[11px] font-bold transition-colors ${
                      curFret === null
                        ? 'border-zinc-300 bg-zinc-200/70 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500'
                        : curFret === 0
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'border-zinc-300/80 bg-white/80 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                    }`}
                  >
                    <span>{STRING_NAMES_STD[sIdx]}</span>
                    <span>{curFret === null ? '×' : curFret === 0 ? '0' : curFret}</span>
                  </button>

                  {/* Frets 1..12 */}
                  {Array.from({ length: MAX_FRETS }, (_, i) => {
                    const fNum = i + 1;
                    const active = curFret === fNum;
                    const finger = previewVoicing.fingers[sIdx];
                    return (
                      <button
                        key={fNum}
                        type="button"
                        onClick={() => handleToggleFret(sIdx, fNum)}
                        className="group relative flex h-7 items-center justify-center border-r border-[#c8bca9] dark:border-zinc-700"
                      >
                        <span
                          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 bg-[#9e7c56]/70 dark:bg-zinc-500/70"
                          style={{ height: `${Math.max(1, 2.6 - sIdx * 0.3)}px` }}
                        />
                        {active ? (
                          <span className="relative z-10 flex h-5.5 w-5.5 items-center justify-center rounded-full bg-emerald-600 font-mono text-[11px] font-bold text-white shadow-xs dark:bg-emerald-500">
                            {finger ?? '●'}
                          </span>
                        ) : (
                          <span className="relative z-10 h-4 w-4 rounded-full bg-emerald-500/0 transition-colors group-hover:bg-emerald-500/25" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}

            {/* Fret Numbers */}
            <div className="grid grid-cols-[52px_repeat(12,minmax(0,1fr))] items-center gap-0.5 pt-1 text-center font-mono text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
              <span />
              {Array.from({ length: MAX_FRETS }, (_, i) => (
                <span key={i + 1} className={[3, 5, 7, 9, 12].includes(i + 1) ? 'font-bold text-amber-700 dark:text-amber-400' : ''}>
                  {i + 1}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Detected Candidates + Controls */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60 md:col-span-7">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-400">
                {tx.customChord.detectedHeading}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFrets([null, null, null, null, null, null]);
                    setCustomName('');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  <RotateCcw className="h-3 w-3" />
                  {tx.customChord.clearBtn}
                </button>
                <button
                  type="button"
                  onClick={handleAudition}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {tx.customChord.auditionBtn}
                </button>
              </div>
            </div>

            {candidates.length === 0 ? (
              <p className="py-2 text-[12px] text-zinc-500 dark:text-zinc-400">
                {tx.customChord.noChordDetected}
              </p>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {candidates.map((cand, idx) => (
                    <button
                      key={cand.name}
                      type="button"
                      onClick={() => setCustomName(cand.name)}
                      className={`rounded-xl border px-3 py-1.5 text-[15px] font-bold transition-colors ${
                        (customName || topCandidate?.name) === cand.name
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'border-zinc-200 bg-white text-zinc-800 hover:border-emerald-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                      }`}
                    >
                      <ChordSymbol name={cand.name} />
                      {idx === 0 && (
                        <span className="ml-1.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          ★
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="text-[12px] text-zinc-500 dark:text-zinc-400">
                  {tx.customChord.notesLabel}:{' '}
                  <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
                    {topCandidate?.notes.join(' · ')}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60 md:col-span-5">
            <div className="space-y-1">
              <label className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-400">
                {tx.customChord.customNameLabel}
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={topCandidate?.name || tx.customChord.customNamePlaceholder}
                className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] font-semibold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              {onAddToProgression && (
                <button
                  type="button"
                  disabled={frets.filter((f) => f !== null).length < 2}
                  onClick={() => handleAction('progression')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {tx.customChord.addToProgression}
                </button>
              )}
              {onSetPairTarget && (
                <button
                  type="button"
                  disabled={frets.filter((f) => f !== null).length < 2}
                  onClick={() => handleAction('pair')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-[12px] font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-40 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                >
                  {tx.customChord.setAsPairTarget}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Saved Custom Chords List */}
        {savedList.length > 0 && (
          <div className="space-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-400">
              {tx.customChord.savedListHeading(savedList.length)}
            </div>
            <div className="flex flex-wrap gap-2">
              {savedList.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[12px] dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <button
                    type="button"
                    onClick={() => handleLoadSaved(item)}
                    className="font-bold text-zinc-900 hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-300"
                  >
                    <ChordSymbol name={item.name} />
                  </button>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {item.frets.map((f) => (f === null ? 'x' : f)).join('')}
                  </span>
                  {onAddToProgression && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = registerCustomChordInDb(item);
                        onAddToProgression(res.chordId, res.voicingIdx);
                        onClose();
                      }}
                      title={tx.customChord.addToProgression}
                      className="rounded p-0.5 text-emerald-600 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-950"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(item.id)}
                    title={tx.customChord.deleteBtn}
                    className="rounded p-0.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

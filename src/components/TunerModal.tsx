import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { MicPitchMonitor, TUNING_PRESETS, type PitchReading } from '../engine/pitchDetector';
import { audioEngine } from '../engine/audioEngine';
import { useI18n } from '../i18n/context';

interface TunerModalProps {
  onClose: () => void;
}

export function TunerModal({ onClose }: TunerModalProps) {
  const { tx } = useI18n();
  const [presetId, setPresetId] = useState<string>('standard');
  const [a4Freq, setA4Freq] = useState<number>(440);
  const [micActive, setMicActive] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reading, setReading] = useState<PitchReading | null>(null);
  const [activeRefStr, setActiveRefStr] = useState<number | null>(null);

  const monitorRef = useRef<MicPitchMonitor | null>(null);

  const activePreset =
    TUNING_PRESETS.find((p) => p.id === presetId) ?? TUNING_PRESETS[0];

  useEffect(() => {
    const mon = new MicPitchMonitor();
    monitorRef.current = mon;
    return () => {
      mon.stop();
    };
  }, []);

  useEffect(() => {
    monitorRef.current?.setA4(a4Freq);
  }, [a4Freq]);

  const handleToggleMic = async () => {
    const mon = monitorRef.current;
    if (!mon) return;
    if (micActive) {
      mon.stop();
      setMicActive(false);
      setReading(null);
      return;
    }
    setErrorMsg(null);
    const status = await mon.start((r) => setReading(r));
    if (status === 'ok') {
      setMicActive(true);
    } else if (status === 'unsupported') {
      setErrorMsg(tx.tuner.micUnsupported);
    } else {
      setErrorMsg(tx.tuner.micDenied);
    }
  };

  const handlePlayReference = (stringNum: number, midi: number) => {
    const sIdx = 6 - stringNum;
    const freqShift = 12 * Math.log2(a4Freq / 440);
    audioEngine.playMidiNote(midi + freqShift, {
      stringIdx: sIdx,
      gain: 0.45,
      bright: sIdx >= 3,
      ignoreTuningOffset: true,
    });
    setActiveRefStr(stringNum);
    window.setTimeout(() => {
      setActiveRefStr((cur) => (cur === stringNum ? null : cur));
    }, 520);
  };

  const cents = reading ? Math.max(-50, Math.min(50, reading.cents)) : 0;
  const isInTune = Boolean(reading && Math.abs(reading.cents) <= 3);
  const needlePct = 50 + cents; // 0%..100%

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tx.tuner.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#141417]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-50">
              {tx.tuner.title}
            </h2>
            <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
              {tx.tuner.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx.tuner.close}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pitch Gauge Display */}
        <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/90 p-5 text-center dark:border-zinc-800 dark:bg-[#0e0e11]">
          <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            <span className="font-mono">-50¢</span>
            <span
              className={`rounded-full px-2.5 py-0.5 ${
                isInTune
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                  : reading
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                    : 'bg-zinc-200/80 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
              }`}
            >
              {!micActive
                ? tx.tuner.idleHint
                : !reading
                  ? tx.tuner.listening
                  : isInTune
                    ? tx.tuner.inTune
                    : reading.cents < 0
                      ? tx.tuner.tooFlat
                      : tx.tuner.tooSharp}
            </span>
            <span className="font-mono">+50¢</span>
          </div>

          {/* Big Note Readout */}
          <div className="my-4 flex items-baseline justify-center gap-2">
            <span
              className={`font-mono text-[54px] font-extrabold leading-none tracking-tight ${
                isInTune
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : reading
                    ? 'text-zinc-900 dark:text-zinc-50'
                    : 'text-zinc-300 dark:text-zinc-700'
              }`}
            >
              {reading ? `${reading.noteName.replace('#', '♯')}${reading.octave}` : '--'}
            </span>
          </div>

          <div className="mb-4 flex items-center justify-center gap-4 font-mono text-[12px] tabular-nums text-zinc-500 dark:text-zinc-400">
            <span>{reading ? `${reading.freq.toFixed(1)} Hz` : '---.- Hz'}</span>
            <span>·</span>
            <span>
              {reading
                ? `${reading.cents > 0 ? '+' : ''}${reading.cents} ${tx.tuner.centsUnit}`
                : `0 ${tx.tuner.centsUnit}`}
            </span>
          </div>

          {/* Cents Linear Needle Meter */}
          <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            {/* Sweet spot ±3 cents zone */}
            <div className="absolute inset-y-0 left-[47%] w-[6%] bg-emerald-400/40 dark:bg-emerald-500/35" />
            <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-emerald-600 dark:bg-emerald-400" />
            {reading && (
              <div
                className={`absolute top-0.5 bottom-0.5 w-2.5 -translate-x-1/2 rounded-full transition-[left] duration-75 ${
                  isInTune ? 'bg-emerald-500 shadow-sm' : 'bg-amber-500 shadow-sm'
                }`}
                style={{ left: `${needlePct}%` }}
              />
            )}
          </div>

          {/* Mic Toggle + A4 Calibration */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => void handleToggleMic()}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-semibold text-white transition-colors ${
                micActive
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400'
              }`}
            >
              {micActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {micActive ? tx.tuner.stopMic : tx.tuner.startMic}
            </button>

            <div className="flex items-center gap-2 text-[12px]">
              <span className="font-medium text-zinc-500 dark:text-zinc-400">
                {tx.tuner.a4Label}
              </span>
              <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setA4Freq((f) => Math.max(432, f - 1))}
                  className="px-2 py-0.5 font-mono font-bold text-zinc-600 hover:text-zinc-950 dark:text-zinc-300"
                >
                  −
                </button>
                <span className="min-w-[54px] text-center font-mono font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                  {a4Freq}Hz
                </span>
                <button
                  type="button"
                  onClick={() => setA4Freq((f) => Math.min(446, f + 1))}
                  className="px-2 py-0.5 font-mono font-bold text-zinc-600 hover:text-zinc-950 dark:text-zinc-300"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {errorMsg && (
            <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[12px] text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Tuning Preset + 6-String Reference Tones */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-zinc-700 dark:text-zinc-300">
              {tx.tuner.referenceHeading}
            </span>
            <select
              aria-label={tx.tuner.presetLabel}
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[12px] font-semibold text-zinc-800 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {TUNING_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {activePreset.strings.map((st) => {
              const isStruck = activeRefStr === st.stringNum;
              const isMatched =
                reading && Math.abs(reading.midi - st.midi) < 0.35 && isInTune;
              return (
                <button
                  key={st.stringNum}
                  type="button"
                  onClick={() => handlePlayReference(st.stringNum, st.midi)}
                  className={`flex flex-col items-center justify-center rounded-xl border py-2.5 transition-all ${
                    isMatched
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : isStruck
                        ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/50 dark:text-amber-200'
                        : 'border-zinc-200 bg-zinc-50/80 text-zinc-800 hover:border-emerald-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-emerald-700'
                  }`}
                >
                  <span className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500">
                    {st.stringNum}
                  </span>
                  <span className="mt-0.5 font-mono text-[14px] font-bold">
                    {st.label.replace('#', '♯').replace('b', '♭')}
                  </span>
                  <Volume2 className="mt-1 h-3 w-3 opacity-50" />
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            {tx.tuner.referenceHint}
          </p>
        </div>
      </div>
    </div>
  );
}

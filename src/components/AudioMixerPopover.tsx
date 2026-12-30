import { useEffect, useRef, useState } from 'react';
import { Sliders, Volume2, VolumeX } from 'lucide-react';
import type { AudioMixerPrefs, GuitarTone, TuningOffset } from '../types';
import { audioEngine } from '../engine/audioEngine';
import { useI18n } from '../i18n/context';

const TONE_ORDER: GuitarTone[] = ['steel', 'nylon', 'clean'];
const TUNING_ORDER: TuningOffset[] = [0, -1, -2];

export function AudioMixerPopover() {
  const { tx } = useI18n();
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<AudioMixerPrefs>(() => audioEngine.getPrefs());
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return audioEngine.subscribe(setPrefs);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const previewTone = (tone: GuitarTone) => {
    audioEngine.updatePrefs({ tone });
    audioEngine.strumMidiList([40, 47, 52, 56, 59, 64], 24);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={tx.mixer.buttonTitle}
        aria-label={tx.mixer.buttonTitle}
        aria-expanded={open}
        className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-zinc-100/95 px-2.5 text-[13px] font-medium transition-colors dark:bg-zinc-800/75 ${
          open
            ? 'text-emerald-700 ring-1 ring-emerald-300/80 dark:text-emerald-300 dark:ring-emerald-600/60'
            : prefs.masterMuted
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-50'
        }`}
      >
        {prefs.masterMuted ? (
          <VolumeX className="h-4 w-4 shrink-0" />
        ) : (
          <Sliders className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        )}
        <span className="hidden 2xl:inline text-[12px] font-semibold">
          {tx.mixer.tones[prefs.tone]}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 origin-top-right space-y-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xl ring-1 ring-black/5 dark:border-zinc-700/80 dark:bg-[#18181c] dark:ring-white/5">
          {/* Title + Quick Mute */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold text-zinc-900 dark:text-zinc-50">
              {tx.mixer.heading}
            </span>
            <button
              type="button"
              onClick={() => audioEngine.updatePrefs({ masterMuted: !prefs.masterMuted })}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                prefs.masterMuted
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
              }`}
            >
              {prefs.masterMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  {tx.mixer.unmute}
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  {tx.mixer.mute}
                </>
              )}
            </button>
          </div>

          {/* 3 Physical Modeling Tones */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              {tx.mixer.toneHeading}
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800/80">
              {TONE_ORDER.map((tone) => {
                const active = prefs.tone === tone;
                return (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => previewTone(tone)}
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {tx.mixer.tones[tone]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Global Down-Tuning Offset */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              {tx.mixer.tuningHeading}
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800/80">
              {TUNING_ORDER.map((offset) => {
                const active = prefs.tuningOffset === offset;
                return (
                  <button
                    key={offset}
                    type="button"
                    onClick={() => audioEngine.updatePrefs({ tuningOffset: offset })}
                    className={`rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'bg-white text-amber-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-amber-300 dark:ring-zinc-700'
                        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {tx.mixer.tunings[offset]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Channel Sliders */}
          <div className="space-y-2.5 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            {(
              [
                { key: 'masterVolume', label: tx.mixer.master, max: 1, val: prefs.masterVolume },
                { key: 'guitarVolume', label: tx.mixer.guitar, max: 1.2, val: prefs.guitarVolume },
                { key: 'clickVolume', label: tx.mixer.click, max: 1.2, val: prefs.clickVolume },
                { key: 'padVolume', label: tx.mixer.pad, max: 1.2, val: prefs.padVolume },
              ] as const
            ).map((ch) => (
              <div key={ch.key} className="flex items-center gap-2.5">
                <span className="w-16 shrink-0 text-[12px] font-medium text-zinc-600 dark:text-zinc-400">
                  {ch.label}
                </span>
                <input
                  type="range"
                  min={0}
                  max={Math.round(ch.max * 100)}
                  value={Math.round(ch.val * 100)}
                  onChange={(e) =>
                    audioEngine.updatePrefs({
                      [ch.key]: Number(e.target.value) / 100,
                      ...(ch.key === 'masterVolume' && prefs.masterMuted
                        ? { masterMuted: false }
                        : {}),
                    })
                  }
                  className="h-1.5 flex-1 cursor-pointer accent-emerald-600 dark:accent-emerald-400"
                />
                <span className="w-9 text-right font-mono text-[11px] font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
                  {Math.round(ch.val * 100)}%
                </span>
              </div>
            ))}
          </div>

          {/* Room Reverb Toggle */}
          <div className="flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <span className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">
              {tx.mixer.reverb}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.reverbEnabled}
              onClick={() => audioEngine.updatePrefs({ reverbEnabled: !prefs.reverbEnabled })}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                prefs.reverbEnabled
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                  prefs.reverbEnabled ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { ArrowUpRight, Gauge, Hand, Play, Square, Timer, Volume2, VolumeX, Zap } from 'lucide-react';
import type {
  PickingRule,
  RhythmPattern,
  SpeedTrainerConfig,
} from '../types';
import { formatStrumSubtitle, RHYTHM_PATTERNS } from '../data/rhythms';
import { useTapTempo } from '../engine/practiceHelpers';
import { useI18n } from '../i18n/context';

interface RhythmTrainerProps {
  modeLabel: string; // '全走向循环跟练' | '双和弦循环跟练'
  patternId: string;
  onPatternChange: (id: string) => void;
  pickingRule: PickingRule;
  onPickingRuleChange: (rule: PickingRule) => void;
  bpm: number;
  onBpmChange: (bpm: number) => void;
  metronomeOn: boolean;
  onToggleMetronome: () => void;
  countInEnabled: boolean;
  onToggleCountIn: () => void;
  countInBeat: number | null;
  swingRatio: number;
  onSwingRatioChange: (ratio: number) => void;
  stageMode?: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  currentStepIdx: number;
  prepWarning: boolean;
  completedLoops: number;
  speedConfig: SpeedTrainerConfig;
  onSpeedConfigChange: (next: SpeedTrainerConfig) => void;
  onOpenRhythmLab?: (category?: 'strum' | 'pluck') => void;
}

export function RhythmTrainer({
  modeLabel,
  patternId,
  onPatternChange,
  pickingRule,
  onPickingRuleChange,
  bpm,
  onBpmChange,
  metronomeOn,
  onToggleMetronome,
  countInEnabled,
  onToggleCountIn,
  countInBeat,
  swingRatio,
  onSwingRatioChange,
  stageMode = false,
  isPlaying,
  onTogglePlay,
  currentStepIdx,
  prepWarning,
  completedLoops,
  speedConfig,
  onSpeedConfigChange,
  onOpenRhythmLab,
}: RhythmTrainerProps) {
  const { t, tx, getRhythmPatternText, getRhythmStepLabel } = useI18n();
  const { tap: handleTapTempo, pulse: tapPulse } = useTapTempo(onBpmChange, 45, 160);
  const activePattern: RhythmPattern =
    RHYTHM_PATTERNS.find((p) => p.id === patternId) ?? RHYTHM_PATTERNS[0];

  const strumPatterns = RHYTHM_PATTERNS.filter((p) => p.category === 'strum');
  const pluckPatterns = RHYTHM_PATTERNS.filter((p) => p.category === 'pluck');
  const isSixteenthGrid = activePattern.steps.length >= 16;

  const renderPatternButton = (pat: RhythmPattern) => {
    const active = pat.id === activePattern.id;
    const patText = getRhythmPatternText(pat);
    const subtitle =
      pat.category === 'strum'
        ? formatStrumSubtitle(pat)
        : patText.subtitle;
    const badge =
      pat.timeSignature !== '4/4'
        ? pat.timeSignature
        : pat.stepsPerBeat === 4
          ? '16th'
          : null;

    return (
      <button
        key={pat.id}
        type="button"
        onClick={() => onPatternChange(pat.id)}
        className={`flex flex-col items-start justify-between rounded-xl border px-2.5 py-2 text-left transition-colors ${
          active
            ? 'border-emerald-400 bg-emerald-50/85 text-emerald-950 ring-1 ring-emerald-200/80 dark:border-emerald-500/70 dark:bg-emerald-950/50 dark:text-emerald-100 dark:ring-emerald-500/30'
            : 'border-zinc-200 bg-zinc-50/70 text-zinc-800 hover:border-emerald-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-emerald-700/70 dark:hover:bg-zinc-800/80'
        }`}
      >
        <div className="flex w-full items-center justify-between gap-1">
          <span className="truncate text-[13px] font-semibold leading-snug">{patText.name}</span>
          {badge && (
            <span
              className={`shrink-0 text-[10px] font-semibold tabular-nums ${
                active
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : badge === '16th'
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {badge}
            </span>
          )}
        </div>
        <span
          className={`mt-0.5 w-full truncate text-[11px] leading-snug tabular-nums ${
            active
              ? 'text-emerald-700/85 dark:text-emerald-300/85'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          {subtitle}
        </span>
      </button>
    );
  };

  return (
    <section className="flex flex-1 flex-col gap-4 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
      {/* Header Row: Title + Picking Rule + Play Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">
            {t.rhythm.title(modeLabel)}
          </h2>
          <span className="text-[13px] font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
            {t.rhythm.timeSignature(activePattern.timeSignature)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Picking Rule Segmented Control */}
          <div
            role="group"
            aria-label={t.rhythm.pickingRuleAria}
            className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75"
          >
            <button
              type="button"
              onClick={() => onPickingRuleChange('economy')}
              className={`rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                pickingRule === 'economy'
                  ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.rhythm.ruleEconomyShort}
            </button>
            <button
              type="button"
              onClick={() => onPickingRuleChange('alternate')}
              className={`rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                pickingRule === 'alternate'
                  ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.rhythm.ruleAlternateShort}
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleCountIn}
            title={tx.rhythmExtras.countInTitle}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
              countInEnabled
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-600/70 dark:bg-amber-950/50 dark:text-amber-300'
                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            {tx.rhythmExtras.countIn}
          </button>

          <button
            type="button"
            onClick={onToggleMetronome}
            title={t.rhythm.metronomeTitle}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[13px] font-medium transition-colors ${
              metronomeOn
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
          >
            {metronomeOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            {t.rhythm.metronome}
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-[13px] font-semibold text-white transition-colors ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                {t.rhythm.stopLoop}
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                {t.rhythm.startLoop}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live 4-Beat Count-In Banner */}
      {countInBeat !== null && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-amber-300 bg-amber-50/90 px-4 py-2 text-[14px] font-extrabold text-amber-800 dark:border-amber-600/60 dark:bg-amber-950/55 dark:text-amber-200">
          <span>{tx.rhythmExtras.countInBanner(countInBeat)}</span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((b) => (
              <span
                key={b}
                className={`h-2.5 w-2.5 rounded-full transition-transform ${
                  b === countInBeat
                    ? 'scale-125 bg-amber-500'
                    : b < countInBeat
                      ? 'bg-amber-400/60'
                      : 'bg-amber-200 dark:bg-amber-900'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Categorized 16 Built-in Rhythm Patterns (Compact selector in Stage Mode) */}
      {stageMode ? (
        <div className="flex items-center gap-2">
          <select
            value={activePattern.id}
            onChange={(e) => onPatternChange(e.target.value)}
            className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-[13px] font-semibold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            {RHYTHM_PATTERNS.map((pat) => (
              <option key={pat.id} value={pat.id}>
                {getRhythmPatternText(pat).name} ({pat.timeSignature})
              </option>
            ))}
          </select>
        </div>
      ) : (
      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
              {t.rhythm.strumGroup(strumPatterns.length)}
            </div>
            {onOpenRhythmLab && (
              <button
                type="button"
                onClick={() => onOpenRhythmLab(activePattern.category)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-200/90 bg-amber-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 transition-colors hover:border-amber-300 hover:bg-amber-100/80 dark:border-amber-500/35 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
              >
                <span>{t.rhythm.openLabShortcut}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {strumPatterns.map(renderPatternButton)}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
            {t.rhythm.pluckGroup(pluckPatterns.length)}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {pluckPatterns.map(renderPatternButton)}
          </div>
        </div>
      </div>
      )}

      {/* Live Beat Grid with Industry-Standard TAB Arrows (↑ Down / ↓ Up / × Mute) */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-zinc-500 dark:text-zinc-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              {t.rhythm.currentRulePrefix}
              {pickingRule === 'economy' ? t.rhythm.ruleEconomyFull : t.rhythm.ruleAlternateFull}
            </span>
            <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-medium text-zinc-600 ring-1 ring-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-300 dark:ring-zinc-700/70">
              {activePattern.category === 'strum'
                ? t.rhythm.strumLegendTab
                : t.rhythm.pluckLegend}
            </span>
          </div>
          {prepWarning ? (
            <span className="animate-prep-flash inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
              <Zap className="h-3.5 w-3.5 fill-current" />
              {t.rhythm.prepWarning}
            </span>
          ) : (
            <span className="tabular-nums">{t.rhythm.completedLoops(completedLoops)}</span>
          )}
        </div>

        <div className="studio-scroll overflow-x-auto pb-0.5">
          <div
            className={`grid ${isSixteenthGrid ? 'min-w-[540px] gap-1' : 'gap-1.5'}`}
            style={{
              gridTemplateColumns: `repeat(${activePattern.steps.length}, minmax(0, 1fr))`,
            }}
          >
            {activePattern.steps.map((step, idx) => {
              const dir =
                pickingRule === 'economy' ? step.economyDir : step.alternateDir;
              const isActive = isPlaying && currentStepIdx === idx;
              const isLastBeatZone = idx >= activePattern.steps.length - activePattern.stepsPerBeat;
              const isStrum = activePattern.category === 'strum';
              // Industry-standard TAB strumming: ↑ = Down strum (6->1), ↓ = Up strum (1->6)
              const dirSymbol =
                step.type === 'mute'
                  ? '×'
                  : dir === 'D'
                    ? isStrum
                      ? '↑'
                      : '↓'
                    : dir === 'U'
                      ? isStrum
                        ? '↓'
                        : '↑'
                      : '·';

              return (
                <div
                  key={`${activePattern.id}-${idx}`}
                  className={`flex flex-col items-center justify-center rounded-lg border transition-colors ${
                    isSixteenthGrid ? 'py-2' : 'py-2.5'
                  } ${
                    isActive
                      ? prepWarning && isLastBeatZone
                        ? 'border-amber-500 bg-amber-500 text-white shadow-xs'
                        : 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                      : step.type === 'rest'
                        ? 'border-zinc-200/70 bg-white/50 text-zinc-400 dark:border-zinc-800/70 dark:bg-zinc-900/40 dark:text-zinc-600'
                        : 'border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-[#141417] dark:text-zinc-100'
                  }`}
                >
                  <span
                    className={`${isSixteenthGrid ? 'text-[15px]' : 'text-[18px]'} font-bold leading-none ${
                      isActive
                        ? 'text-white'
                        : step.type === 'mute'
                          ? 'text-rose-600 dark:text-rose-400'
                          : dir === 'D'
                            ? 'text-zinc-800 dark:text-zinc-100'
                            : dir === 'U'
                              ? 'text-emerald-600 dark:text-sky-400'
                              : 'text-zinc-300 dark:text-zinc-600'
                    }`}
                  >
                    {dirSymbol}
                  </span>
                  <span
                    className={`mt-1 ${isSixteenthGrid ? 'text-[10px]' : 'text-[11px]'} font-medium tabular-nums ${
                      isActive ? 'text-white/90' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {getRhythmStepLabel(step.label)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BPM Control + Tap Tempo + Swing + Speed Trainer */}
      <div className="grid grid-cols-1 gap-3 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/80 lg:grid-cols-12 lg:items-center">
        {/* Manual BPM Slider + Tap Tempo + Swing */}
        <div className="space-y-2 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="shrink-0 text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
              {t.rhythm.tempo}
            </span>
            <input
              type="range"
              aria-label={t.rhythm.bpmAria}
              min={45}
              max={160}
              value={bpm}
              onChange={(e) => onBpmChange(Number(e.target.value))}
              className="h-2 min-w-0 flex-1 cursor-pointer accent-emerald-600 dark:accent-emerald-400"
            />
            <span className="min-w-[68px] text-right font-mono text-[14px] font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
              {bpm} BPM
            </span>
            <button
              type="button"
              onClick={handleTapTempo}
              title={tx.rhythmExtras.tapTempoTitle}
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition-all ${
                tapPulse
                  ? 'scale-95 border-emerald-500 bg-emerald-500 text-white'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-emerald-300 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              <Hand className="h-3 w-3" />
              {tx.rhythmExtras.tapTempo}
            </button>
          </div>
          {activePattern.timeSignature !== '6/8' && (
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-semibold text-zinc-500 dark:text-zinc-400">
                {tx.rhythmExtras.swingLabel}
              </span>
              <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800/80">
                {(
                  [
                    { val: 0.5, label: tx.rhythmExtras.swingStraight },
                    { val: 0.58, label: tx.rhythmExtras.swingLight },
                    { val: 0.66, label: tx.rhythmExtras.swingShuffle },
                  ] as const
                ).map((sw) => {
                  const active = Math.abs(swingRatio - sw.val) < 0.02;
                  return (
                    <button
                      key={sw.val}
                      type="button"
                      onClick={() => onSwingRatioChange(sw.val)}
                      className={`rounded-md px-2 py-0.5 font-semibold transition-colors ${
                        active
                          ? 'bg-white text-emerald-700 shadow-2xs dark:bg-zinc-900 dark:text-emerald-300'
                          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {sw.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Speed Trainer Configuration */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-zinc-50 px-3.5 py-2.5 dark:bg-zinc-900/70 lg:col-span-7">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
            <input
              type="checkbox"
              checked={speedConfig.enabled}
              onChange={(e) =>
                onSpeedConfigChange({ ...speedConfig, enabled: e.target.checked })
              }
              className="h-4 w-4 rounded accent-emerald-600 dark:accent-emerald-400"
            />
            <Gauge className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            {t.rhythm.speedTrainer}
          </label>

          <div
            className={`flex flex-wrap items-center gap-2 text-[12px] tabular-nums text-zinc-600 dark:text-zinc-400 ${
              speedConfig.enabled ? '' : 'opacity-50'
            }`}
          >
            <label className="inline-flex items-center gap-1">
              {t.rhythm.startBpm}
              <input
                type="number"
                min={45}
                max={150}
                value={speedConfig.startBpm}
                onChange={(e) =>
                  onSpeedConfigChange({
                    ...speedConfig,
                    startBpm: Math.max(45, Math.min(150, Number(e.target.value) || 60)),
                  })
                }
                className="w-14 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-center font-semibold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>
            <label className="inline-flex items-center gap-1">
              {t.rhythm.targetBpm}
              <input
                type="number"
                min={50}
                max={180}
                value={speedConfig.targetBpm}
                onChange={(e) =>
                  onSpeedConfigChange({
                    ...speedConfig,
                    targetBpm: Math.max(50, Math.min(180, Number(e.target.value) || 110)),
                  })
                }
                className="w-14 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-center font-semibold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>
            <label className="inline-flex items-center gap-1">
              {t.rhythm.everyPrefix}
              <input
                type="number"
                min={1}
                max={16}
                value={speedConfig.everyLoops}
                onChange={(e) =>
                  onSpeedConfigChange({
                    ...speedConfig,
                    everyLoops: Math.max(1, Math.min(16, Number(e.target.value) || 2)),
                  })
                }
                className="w-11 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-center font-semibold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              {t.rhythm.loopsUnit}
            </label>
            <label className="inline-flex items-center gap-1">
              {t.rhythm.incrementPrefix}
              <input
                type="number"
                min={1}
                max={20}
                value={speedConfig.increment}
                onChange={(e) =>
                  onSpeedConfigChange({
                    ...speedConfig,
                    increment: Math.max(1, Math.min(20, Number(e.target.value) || 5)),
                  })
                }
                className="w-11 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-center font-semibold text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              BPM
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { CONCERT_KEYS_24, HARD_KEY_SHORTCUT_IDS } from '../data/keysAndModes';
import { inferConcertKey, recommendCapoPlans } from '../engine/capoOptimizer';
import { useI18n } from '../i18n/context';

interface CapoPanelProps {
  fingeredKeyId: string;
  capoFret: number;
  onApplyCapoPlan: (fingeredKeyId: string, capoFret: number) => void;
  onCapoFretChange: (nextCapoFret: number) => void;
}

export function CapoPanel({
  fingeredKeyId,
  capoFret,
  onApplyCapoPlan,
  onCapoFretChange,
}: CapoPanelProps) {
  const { t, formatKeyName, formatCapoPlan } = useI18n();
  const [expanded, setExpanded] = useState(false);

  const currentConcertKey = useMemo(
    () => inferConcertKey(fingeredKeyId, capoFret),
    [fingeredKeyId, capoFret]
  );

  const [selectedConcertId, setSelectedConcertId] = useState<string>(currentConcertKey.id);

  useEffect(() => {
    setSelectedConcertId(currentConcertKey.id);
  }, [currentConcertKey.id]);

  const activeConcertKey = useMemo(() => {
    return (
      CONCERT_KEYS_24.find((k) => k.id === selectedConcertId) ??
      currentConcertKey
    );
  }, [selectedConcertId, currentConcertKey]);

  const recommendations = useMemo(
    () => recommendCapoPlans(activeConcertKey),
    [activeConcertKey]
  );

  const handleSelectConcertKey = (concertId: string) => {
    setSelectedConcertId(concertId);
    const target = CONCERT_KEYS_24.find((k) => k.id === concertId);
    if (!target) return;
    const plans = recommendCapoPlans(target);
    if (plans[0]) {
      onApplyCapoPlan(plans[0].fingeredKey.id, plans[0].capoFret);
    }
  };

  const handleManualCapoStep = (delta: number) => {
    const next = Math.max(0, Math.min(9, capoFret + delta));
    onCapoFretChange(next);
    const inferred = inferConcertKey(fingeredKeyId, next);
    setSelectedConcertId(inferred.id);
  };

  const majorConcertKeys = CONCERT_KEYS_24.filter((k) => k.mode === 'major');
  const minorConcertKeys = CONCERT_KEYS_24.filter((k) => k.mode === 'minor');

  return (
    <section className="rounded-2xl border border-zinc-200/90 bg-white shadow-xs dark:border-zinc-800 dark:bg-[#141417]">
      {/* Compact Always-Visible Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <h2 className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-50">
              {t.capo.title}
            </h2>
          </div>

          <div className="hidden h-4 w-px bg-zinc-200 dark:bg-zinc-800 sm:block" />

          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="text-zinc-500 dark:text-zinc-400">{t.capo.concertKey}</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {formatKeyName(currentConcertKey.id, currentConcertKey.mode)}
            </span>
            <span className="text-zinc-400 dark:text-zinc-600">→</span>
            <span className="text-zinc-500 dark:text-zinc-400">{t.capo.playAs}</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {t.capo.fingeredKeyShape(fingeredKeyId)}
            </span>
            <span className="text-zinc-400 dark:text-zinc-600">·</span>
            <span
              className={`font-semibold tabular-nums ${
                capoFret > 0
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {capoFret > 0 ? t.capo.capoAtFret(capoFret) : t.capo.noCapo}
            </span>
          </div>
        </div>

        {/* Manual Capo Stepper + Subtle Tinted Expand Toggle */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => handleManualCapoStep(-1)}
              disabled={capoFret <= 0}
              aria-label={t.capo.decreaseAria}
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-white disabled:opacity-35 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[68px] text-center text-[13px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              Capo {capoFret}
            </span>
            <button
              type="button"
              onClick={() => handleManualCapoStep(1)}
              disabled={capoFret >= 9}
              aria-label={t.capo.increaseAria}
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-700 transition-colors hover:bg-white disabled:opacity-35 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {capoFret > 0 && (
            <button
              type="button"
              onClick={() => handleManualCapoStep(-capoFret)}
              title={t.capo.resetTitle}
              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[13px] text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.capo.reset}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-3 text-[13px] font-medium transition-colors ${
              expanded
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-zinc-200 bg-zinc-50/90 text-zinc-700 hover:border-emerald-200 hover:bg-emerald-50/50 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-700/60 dark:hover:bg-emerald-950/35 dark:hover:text-emerald-300'
            }`}
          >
            <span>{expanded ? t.capo.collapse : t.capo.expand24}</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable 24-Key Transposer & Top 4 Recommendations */}
      {expanded && (
        <div className="space-y-4 border-t border-zinc-200 bg-zinc-50/70 px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900/50 sm:px-5">
          {/* Quick Hard Key Shortcuts + Full 24-Key Select */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                {t.capo.hardKeyShortcuts}
              </span>
              <div className="inline-flex flex-wrap items-center gap-1.5">
                {HARD_KEY_SHORTCUT_IDS.map((hk) => {
                  const active = activeConcertKey.id === hk;
                  return (
                    <button
                      key={hk}
                      type="button"
                      onClick={() => handleSelectConcertKey(hk)}
                      className={`rounded-lg px-2.5 py-1 text-[13px] font-semibold transition-colors ${
                        active
                          ? 'bg-amber-500 text-white shadow-xs dark:bg-amber-500/90'
                          : 'bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-amber-50 hover:text-amber-900 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-amber-500/20 dark:hover:text-amber-300'
                      }`}
                    >
                      {hk}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="concert-key-select" className="text-[13px] text-zinc-600 dark:text-zinc-400">
                {t.capo.all24Keys}
              </label>
              <select
                id="concert-key-select"
                value={activeConcertKey.id}
                onChange={(e) => handleSelectConcertKey(e.target.value)}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-[13px] font-medium text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-emerald-400"
              >
                <optgroup label={t.capo.majorGroup}>
                  {majorConcertKeys.map((k) => (
                    <option key={k.id} value={k.id}>
                      {formatKeyName(k.id, k.mode)}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t.capo.minorGroup}>
                  {minorConcertKeys.map((k) => (
                    <option key={k.id} value={k.id}>
                      {formatKeyName(k.id, k.mode)}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* Top 4 Recommended Plans */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.map((plan, idx) => {
              const isCurrent =
                plan.fingeredKey.id === fingeredKeyId && plan.capoFret === capoFret;
              const isFirst = idx === 0;
              const localizedPlan = formatCapoPlan(plan.fingeredKey.shortName, plan.capoFret);
              return (
                <button
                  key={`${plan.fingeredKey.id}-${plan.capoFret}`}
                  type="button"
                  onClick={() => onApplyCapoPlan(plan.fingeredKey.id, plan.capoFret)}
                  className={`flex flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    isCurrent
                      ? 'border-amber-400 bg-amber-50/75 ring-1 ring-amber-400/35 dark:border-amber-500/70 dark:bg-amber-950/35'
                      : isFirst
                        ? 'border-emerald-200 bg-white hover:border-emerald-400 dark:border-emerald-800/70 dark:bg-[#141417] dark:hover:border-emerald-500'
                        : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#141417] dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[14px] font-bold text-zinc-900 dark:text-zinc-100">
                      {t.capo.playKeyLabel(plan.fingeredKey.shortName)} ·{' '}
                      <span
                        className={
                          plan.capoFret > 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {plan.capoFret === 0 ? t.capo.noCapoShort : t.capo.capoFretShort(plan.capoFret)}
                      </span>
                    </span>
                    {isFirst && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[12px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-700/60">
                        <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-400" />
                        {t.capo.topPick}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-[13px] leading-snug text-zinc-600 dark:text-zinc-400">
                    {localizedPlan.reason}
                  </div>
                  <div className="mt-2.5 flex w-full items-center justify-between border-t border-zinc-100 pt-2 text-[12px] tabular-nums text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <span>{localizedPlan.badgeText}</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {t.capo.ergonomicScore(plan.score)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

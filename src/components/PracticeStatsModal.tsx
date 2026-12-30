import { useRef, useState } from 'react';
import { Download, Flame, Trophy, Upload, X } from 'lucide-react';
import type { WorkspaceTab } from '../types';
import {
  computeStreakDays,
  exportStudioBackupJson,
  getLocalDateKey,
  importStudioBackupJson,
  loadPracticeStats,
  type PracticeStatsData,
} from '../engine/practiceTracker';
import { useI18n } from '../i18n/context';

interface PracticeStatsModalProps {
  onBackupRestored?: () => void;
  onClose: () => void;
}

const WORKSPACE_LIST: WorkspaceTab[] = [
  'progression',
  'pair',
  'rhythm-lab',
  'spider',
  'scales',
];

export function PracticeStatsModal({ onBackupRestored, onClose }: PracticeStatsModalProps) {
  const { t, tx } = useI18n();
  const [stats, setStats] = useState<PracticeStatsData>(() => loadPracticeStats());
  const [importFeedback, setImportFeedback] = useState<'ok' | 'err' | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const todayKey = getLocalDateKey();
  const todayMins = Math.round((stats.byDate[todayKey] ?? 0) / 60);
  const totalMins = Math.round(
    Object.values(stats.byDate).reduce((acc, s) => acc + s, 0) / 60
  );
  const streak = computeStreakDays(stats.byDate);

  // Build last 84 days (12 weeks) heatmap cells
  const heatmapCells = (() => {
    const cells: { key: string; mins: number }[] = [];
    const now = new Date();
    for (let i = 83; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const k = getLocalDateKey(d);
      cells.push({ key: k, mins: Math.round((stats.byDate[k] ?? 0) / 60) });
    }
    return cells;
  })();

  const cellColor = (mins: number) => {
    if (mins <= 0) return 'bg-zinc-100 dark:bg-zinc-800/80';
    if (mins < 5) return 'bg-emerald-200 dark:bg-emerald-900/70';
    if (mins < 15) return 'bg-emerald-400 dark:bg-emerald-700';
    if (mins < 30) return 'bg-emerald-500 dark:bg-emerald-500';
    return 'bg-emerald-700 dark:bg-emerald-400';
  };

  const handleExport = () => {
    const json = exportStudioBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `guitar-studio-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const ok = importStudioBackupJson(text);
      if (ok) {
        setStats(loadPracticeStats());
        setImportFeedback('ok');
        onBackupRestored?.();
      } else {
        setImportFeedback('err');
      }
    } catch {
      setImportFeedback('err');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tx.stats.title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#141417]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-50">
              {tx.stats.title}
            </h2>
            <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
              {tx.stats.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx.stats.close}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Summary Metrics */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {tx.stats.todayLabel}
            </div>
            <div className="mt-1 font-mono text-[20px] font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
              {tx.stats.minutesUnit(todayMins)}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              {tx.stats.streakLabel}
            </div>
            <div className="mt-1 font-mono text-[20px] font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
              {tx.stats.streakDays(streak)}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {tx.stats.totalLabel}
            </div>
            <div className="mt-1 font-mono text-[20px] font-extrabold tabular-nums text-zinc-900 dark:text-zinc-100">
              {tx.stats.minutesUnit(totalMins)}
            </div>
          </div>
        </div>

        {/* 12-Week Activity Heatmap */}
        <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
              {tx.stats.heatmapHeading}
            </span>
            <div className="flex items-center gap-1 text-[10px] text-zinc-400">
              <span>{tx.stats.less}</span>
              <span className="h-2.5 w-2.5 rounded-xs bg-zinc-200 dark:bg-zinc-800" />
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-200 dark:bg-emerald-900/70" />
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-400 dark:bg-emerald-700" />
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-400" />
              <span>{tx.stats.more}</span>
            </div>
          </div>
          <div className="grid grid-cols-12 gap-1">
            {heatmapCells.map((cell) => (
              <div
                key={cell.key}
                title={`${cell.key}: ${tx.stats.minutesUnit(cell.mins)}`}
                className={`aspect-square rounded-xs transition-colors ${cellColor(cell.mins)}`}
              />
            ))}
          </div>
        </div>

        {/* Peak BPM by Workspace */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-zinc-700 dark:text-zinc-300">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            {tx.stats.bestBpmHeading}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {WORKSPACE_LIST.map((ws) => {
              const peak = stats.bestBpm[ws];
              return (
                <div
                  key={ws}
                  className="rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-center dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                  <div className="truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {t.header.tabs[ws].shortLabel}
                  </div>
                  <div className="mt-0.5 font-mono text-[14px] font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {peak ? `${peak}` : tx.stats.noBpmYet}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Local JSON Backup & Restore */}
        <div className="space-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <div className="text-[12px] font-semibold text-zinc-700 dark:text-zinc-300">
            {tx.stats.backupHeading}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-[12px] font-semibold text-zinc-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-600"
            >
              <Download className="h-3.5 w-3.5" />
              {tx.stats.exportJson}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-[12px] font-semibold text-zinc-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-600"
            >
              <Upload className="h-3.5 w-3.5" />
              {tx.stats.importJson}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImportFile(file);
                e.target.value = '';
              }}
            />
          </div>
          {importFeedback && (
            <p
              className={`text-[12px] font-medium ${
                importFeedback === 'ok'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {importFeedback === 'ok' ? tx.stats.importSuccess : tx.stats.importError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

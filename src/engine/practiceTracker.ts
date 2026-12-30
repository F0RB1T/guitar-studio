import type { WorkspaceTab } from '../types';

const STORAGE_KEY_STATS = 'guitar-studio:practice-stats:v1';

export interface PracticeStatsData {
  /** YYYY-MM-DD -> practiced seconds */
  byDate: Record<string, number>;
  /** WorkspaceTab -> total practiced seconds */
  byWorkspace: Partial<Record<WorkspaceTab, number>>;
  /** WorkspaceTab -> peak BPM achieved during active practice */
  bestBpm: Partial<Record<WorkspaceTab, number>>;
}

const EMPTY_STATS: PracticeStatsData = {
  byDate: {},
  byWorkspace: {},
  bestBpm: {},
};

export function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadPracticeStats(): PracticeStatsData {
  if (typeof window === 'undefined') return { byDate: {}, byWorkspace: {}, bestBpm: {} };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_STATS);
    if (!raw) return { byDate: {}, byWorkspace: {}, bestBpm: {} };
    const p = JSON.parse(raw) as Partial<PracticeStatsData>;
    return {
      byDate: p.byDate && typeof p.byDate === 'object' ? p.byDate : {},
      byWorkspace: p.byWorkspace && typeof p.byWorkspace === 'object' ? p.byWorkspace : {},
      bestBpm: p.bestBpm && typeof p.bestBpm === 'object' ? p.bestBpm : {},
    };
  } catch {
    return { ...EMPTY_STATS, byDate: {}, byWorkspace: {}, bestBpm: {} };
  }
}

export function savePracticeStats(stats: PracticeStatsData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

const statsListeners = new Set<(stats: PracticeStatsData) => void>();

export function subscribePracticeStats(fn: (stats: PracticeStatsData) => void): () => void {
  statsListeners.add(fn);
  return () => {
    statsListeners.delete(fn);
  };
}

export function recordPracticeTick(tab: WorkspaceTab, addSeconds: number, bpm?: number): PracticeStatsData {
  const stats = loadPracticeStats();
  const today = getLocalDateKey();
  stats.byDate[today] = (stats.byDate[today] ?? 0) + addSeconds;
  stats.byWorkspace[tab] = (stats.byWorkspace[tab] ?? 0) + addSeconds;
  if (typeof bpm === 'number' && bpm > 0) {
    stats.bestBpm[tab] = Math.max(stats.bestBpm[tab] ?? 0, Math.round(bpm));
  }
  savePracticeStats(stats);
  statsListeners.forEach((fn) => fn(stats));
  return stats;
}

export function computeStreakDays(byDate: Record<string, number>): number {
  let streak = 0;
  const cursor = new Date();
  // Allow streak to continue if user hasn't practiced yet today but practiced yesterday
  const todayKey = getLocalDateKey(cursor);
  if ((byDate[todayKey] ?? 0) < 10) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 365; i++) {
    const k = getLocalDateKey(cursor);
    if ((byDate[k] ?? 0) >= 10) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

const BACKUP_KEYS = [
  'guitar-studio:playlists:v1',
  'guitar-studio:rhythm-lab-custom:v1',
  'guitar-studio:custom-chords:v1',
  'guitar-studio:practice-stats:v1',
  'guitar-studio:audio-prefs:v1',
  'guitar-studio:scales-timer:v1',
  'guitar-studio:spider-prefs:v1',
] as const;

export function exportStudioBackupJson(): string {
  const data: Record<string, unknown> = {};
  if (typeof window !== 'undefined') {
    for (const k of BACKUP_KEYS) {
      const raw = window.localStorage.getItem(k);
      if (raw !== null) {
        try {
          data[k] = JSON.parse(raw);
        } catch {
          data[k] = raw;
        }
      }
    }
  }
  return JSON.stringify(
    {
      app: 'guitar-studio',
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
    },
    null,
    2
  );
}

export function importStudioBackupJson(rawText: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const parsed = JSON.parse(rawText) as { app?: string; data?: Record<string, unknown> };
    if (!parsed || parsed.app !== 'guitar-studio' || !parsed.data || typeof parsed.data !== 'object') {
      return false;
    }
    for (const k of BACKUP_KEYS) {
      if (Object.prototype.hasOwnProperty.call(parsed.data, k)) {
        const val = parsed.data[k];
        window.localStorage.setItem(k, typeof val === 'string' ? val : JSON.stringify(val));
      }
    }
    const nextStats = loadPracticeStats();
    statsListeners.forEach((fn) => fn(nextStats));
    return true;
  } catch {
    return false;
  }
}

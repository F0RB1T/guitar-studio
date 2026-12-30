import {
  AudioLines,
  Compass,
  Fingerprint,
  GitCompareArrows,
  Music2,
} from 'lucide-react';
import type { WorkspaceTab } from '../types';
import { useI18n } from '../i18n/context';

interface MobileNavDockProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
}

const DOCK_TABS: { id: WorkspaceTab; icon: typeof Music2 }[] = [
  { id: 'progression', icon: Music2 },
  { id: 'pair', icon: GitCompareArrows },
  { id: 'rhythm-lab', icon: AudioLines },
  { id: 'spider', icon: Fingerprint },
  { id: 'scales', icon: Compass },
];

export function MobileNavDock({ activeTab, onTabChange }: MobileNavDockProps) {
  const { t } = useI18n();

  return (
    <nav
      aria-label={t.header.navAria}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200/90 bg-white/95 px-1.5 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur-md dark:border-zinc-800/90 dark:bg-[#141417]/95 md:hidden"
    >
      <div className="grid grid-cols-5 gap-1">
        {DOCK_TABS.map(({ id, icon: Icon }) => {
          const active = activeTab === id;
          const copy = t.header.tabs[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate max-w-full">{copy.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

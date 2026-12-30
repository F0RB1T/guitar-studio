import { Keyboard, X } from 'lucide-react';
import { useI18n } from '../i18n/context';

interface ShortcutsModalProps {
  onClose: () => void;
}

export function ShortcutsModal({ onClose }: ShortcutsModalProps) {
  const { tx } = useI18n();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tx.shortcuts.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#141417]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h2 className="text-[15px] font-bold text-zinc-900 dark:text-zinc-50">
                {tx.shortcuts.title}
              </h2>
              <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
                {tx.shortcuts.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx.shortcuts.close}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200/80 bg-zinc-50/70 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/50">
          {tx.shortcuts.items.map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <span className="text-[13px] text-zinc-700 dark:text-zinc-300">{item.desc}</span>
              <kbd className="shrink-0 rounded-md border border-zinc-300 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-zinc-800 shadow-2xs dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

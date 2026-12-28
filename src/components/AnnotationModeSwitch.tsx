import { Hand } from 'lucide-react';
import type { AnnotationMode } from '../types';
import { useI18n } from '../i18n/context';

interface AnnotationModeSwitchProps {
  mode: AnnotationMode;
  onChange: (mode: AnnotationMode) => void;
}

function PitchIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <path
        d="M9.4 4.8A3.4 3.4 0 0 0 6.5 3.3C4.4 3.3 3 4.9 3 7.9c0 3 1.4 4.6 3.5 4.6 1.2 0 2.2-.5 2.9-1.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M11.6 3.2v5.4M13.8 2.8v5.4M10.6 5h4.2M10.6 7h4.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SolfegeIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <circle cx="4.5" cy="3" r="1" fill="currentColor" />
      <path
        d="M3.2 6.8 4.7 5.5v6.8M3.3 12.3h2.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.3 7.2a2 2 0 0 1 3.7 1c0 1.4-1.6 2.1-3.7 4.1h4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IntervalIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <circle cx="4" cy="11.5" r="2" fill="currentColor" />
      <circle cx="12" cy="5.5" r="2" fill="currentColor" />
      <path
        d="M4.2 8.2C5.2 4.3 8.5 2.7 11.4 3.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M6.3 11.5h5.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="1.8 2"
      />
    </svg>
  );
}

const MODE_ICONS: {
  id: AnnotationMode;
  renderIcon: () => React.ReactNode;
}[] = [
  { id: 'finger', renderIcon: () => <Hand className="h-3.5 w-3.5" /> },
  { id: 'note', renderIcon: () => <PitchIcon /> },
  { id: 'solfege', renderIcon: () => <SolfegeIcon /> },
  { id: 'interval', renderIcon: () => <IntervalIcon /> },
];

export function AnnotationModeSwitch({ mode, onChange }: AnnotationModeSwitchProps) {
  const { t } = useI18n();
  return (
    <div
      role="radiogroup"
      aria-label={t.annotation.aria}
      className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75"
    >
      {MODE_ICONS.map((item) => {
        const active = mode === item.id;
        const copy = t.annotation.modes[item.id];
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={copy.hint}
            title={copy.hint}
            onClick={() => onChange(item.id)}
            className={`group relative flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 ${
              active
                ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {item.renderIcon()}
            <span className="pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 dark:bg-zinc-700">
              {copy.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Check,
  ChevronDown,
  Compass,
  Fingerprint,
  Flame,
  Gauge,
  GitCompareArrows,
  Globe,
  Keyboard,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Music2,
  Sun,
} from 'lucide-react';
import type { ThemePreference, WorkspaceTab } from '../types';
import { useI18n } from '../i18n/context';
import { LOCALE_OPTIONS } from '../i18n/uiTranslations';
import { AudioMixerPopover } from './AudioMixerPopover';

interface HeaderBarProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  capoFret: number;
  themePreference: ThemePreference;
  isDark: boolean;
  onThemeChange: (pref: ThemePreference) => void;
  stageMode: boolean;
  onToggleStageMode: () => void;
  onOpenTuner: () => void;
  onOpenStats: () => void;
  onOpenShortcuts: () => void;
  todayPracticeMins: number;
  wakeLockActive: boolean;
}

const TAB_ICONS: { id: WorkspaceTab; icon: typeof Music2 }[] = [
  { id: 'progression', icon: Music2 },
  { id: 'pair', icon: GitCompareArrows },
  { id: 'rhythm-lab', icon: AudioLines },
  { id: 'spider', icon: Fingerprint },
  { id: 'scales', icon: Compass },
];

const THEME_ICONS: { id: ThemePreference; icon: typeof Sun }[] = [
  { id: 'system', icon: Monitor },
  { id: 'light', icon: Sun },
  { id: 'dark', icon: Moon },
];

/** Theme-matched Guitar Fretboard mark (Light Warm Maple vs Dark Rosewood) */
function GuitarFretboardLogo({ isDark }: { isDark: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-9 w-9" fill="none" aria-hidden="true">
      {isDark ? (
        <>
          <rect width="64" height="64" rx="14" fill="#18181b" />
          <path
            d="M16 20h32M16 32h32M16 44h32"
            stroke="#52525b"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="24" cy="20" r="5" fill="#10b981" />
          <circle cx="40" cy="32" r="5" fill="#3b82f6" />
          <circle cx="32" cy="44" r="5" fill="#f59e0b" />
        </>
      ) : (
        <>
          <defs>
            <linearGradient id="logo-maple-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#faf6ef" />
              <stop offset="100%" stopColor="#ece2d0" />
            </linearGradient>
          </defs>
          <rect
            width="64"
            height="64"
            fill="url(#logo-maple-bg)"
          />
          <path
            d="M16 20h32M16 32h32M16 44h32"
            stroke="#b5a690"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="24" cy="20" r="5" fill="#059669" />
          <circle cx="40" cy="32" r="5" fill="#2563eb" />
          <circle cx="32" cy="44" r="5" fill="#d97706" />
        </>
      )}
    </svg>
  );
}

export function HeaderBar({
  activeTab,
  onTabChange,
  capoFret,
  themePreference,
  isDark,
  onThemeChange,
  stageMode,
  onToggleStageMode,
  onOpenTuner,
  onOpenStats,
  onOpenShortcuts,
  todayPracticeMins,
  wakeLockActive,
}: HeaderBarProps) {
  const { locale, setLocale, t, tx } = useI18n();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const activeLocaleObj =
    LOCALE_OPTIONS.find((opt) => opt.id === locale) ?? LOCALE_OPTIONS[0];

  useEffect(() => {
    if (!langMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-white/95 backdrop-blur-md dark:border-zinc-800/90 dark:bg-[#141417]/92">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* Brand Identity */}
        <div className="flex items-center gap-3 lg:justify-self-start">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-xs ring-1 ring-[#ded4c2] dark:ring-zinc-700/80">
            <GuitarFretboardLogo isDark={isDark} />
          </div>
          <div className="leading-tight">
            <div className="text-[16px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Guitar Studio
            </div>
            <div className="hidden text-[13px] text-zinc-500 dark:text-zinc-400 sm:block">
              {t.header.brandSubtitle}
            </div>
          </div>
        </div>

        {/* Desktop Workspace Switcher (Mobile uses bottom MobileNavDock) */}
        <nav
          aria-label={t.header.navAria}
          className="hidden items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75 md:inline-flex lg:justify-self-center"
        >
          {TAB_ICONS.map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            const copy = t.header.tabs[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors duration-150 sm:px-2.5 xl:px-3 ${
                  active
                    ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700/80'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden md:inline">{copy.label}</span>
                <span className="md:hidden">{copy.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Group: Studio Tools + Capo Badge + Language + Theme */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:justify-self-end">
          {capoFret > 0 && activeTab !== 'scales' && activeTab !== 'spider' && (
            <span className="hidden items-center rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[12px] font-semibold tabular-nums text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-300 xl:inline-flex">
              {t.header.capoBadge(capoFret)}
            </span>
          )}

          {/* Practice Archive / Today Minutes Flame Badge */}
          <button
            type="button"
            onClick={onOpenStats}
            title={
              wakeLockActive
                ? `${tx.headerTools.statsTitle} · ${tx.headerTools.wakeLockActive}`
                : tx.headerTools.statsTitle
            }
            className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-zinc-100/95 px-2 text-[12px] font-semibold tabular-nums text-zinc-700 transition-colors hover:text-amber-700 dark:bg-zinc-800/75 dark:text-zinc-300 dark:hover:text-amber-300"
          >
            <Flame className={`h-3.5 w-3.5 ${todayPracticeMins > 0 ? 'text-amber-500' : 'text-zinc-400'}`} />
            <span>{tx.headerTools.todayMins(todayPracticeMins)}</span>
            {wakeLockActive && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title={tx.headerTools.wakeLockActive} />
            )}
          </button>

          {/* Built-in Chromatic Tuner Button */}
          <button
            type="button"
            onClick={onOpenTuner}
            title={tx.headerTools.tunerTitle}
            aria-label={tx.headerTools.tunerTitle}
            className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl bg-zinc-100/95 px-2.5 text-[12px] font-semibold text-zinc-700 transition-colors hover:text-emerald-700 dark:bg-zinc-800/75 dark:text-zinc-300 dark:hover:text-emerald-300"
          >
            <Gauge className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden 2xl:inline">{tx.headerTools.tunerBtn}</span>
          </button>

          {/* Audio Tone & Mixer Popover */}
          <AudioMixerPopover />

          {/* Focus Stage Mode Toggle */}
          <button
            type="button"
            onClick={onToggleStageMode}
            title={tx.headerTools.stageModeTitle}
            aria-label={tx.headerTools.stageModeTitle}
            className={`hidden h-9 items-center gap-1 rounded-xl px-2.5 text-[12px] font-semibold transition-colors sm:inline-flex ${
              stageMode
                ? 'bg-emerald-600 text-white shadow-xs dark:bg-emerald-500'
                : 'bg-zinc-100/95 text-zinc-700 hover:text-emerald-700 dark:bg-zinc-800/75 dark:text-zinc-300 dark:hover:text-emerald-300'
            }`}
          >
            {stageMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden 2xl:inline">
              {stageMode ? tx.headerTools.stageModeOn : tx.headerTools.stageModeOff}
            </span>
          </button>

          {/* Shortcuts Cheat Sheet */}
          <button
            type="button"
            onClick={onOpenShortcuts}
            title={tx.headerTools.shortcutsTitle}
            aria-label={tx.headerTools.shortcutsTitle}
            className="hidden h-9 w-9 items-center justify-center rounded-xl bg-zinc-100/95 text-zinc-600 transition-colors hover:text-zinc-950 dark:bg-zinc-800/75 dark:text-zinc-400 dark:hover:text-zinc-50 md:inline-flex"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </button>

          {/* Language Switcher (to the left of Theme Switcher) */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              aria-label={t.header.languageAria}
              title={t.header.languageTitle}
              aria-haspopup="listbox"
              aria-expanded={langMenuOpen}
              onClick={() => setLangMenuOpen((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-100/95 px-2.5 text-[13px] font-medium transition-colors duration-150 dark:bg-zinc-800/75 ${
                langMenuOpen
                  ? 'text-emerald-700 ring-1 ring-emerald-300/80 dark:text-emerald-300 dark:ring-emerald-600/60'
                  : 'text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-50'
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="leading-none">{activeLocaleObj.shortLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-150 dark:text-zinc-500 ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label={t.header.languageAria}
                className="absolute right-0 mt-1.5 w-40 origin-top-right rounded-xl border border-zinc-200/90 bg-white p-1 shadow-lg ring-1 ring-black/5 dark:border-zinc-700/80 dark:bg-[#18181c] dark:ring-white/5"
              >
                {LOCALE_OPTIONS.map((opt) => {
                  const selected = opt.id === locale;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setLocale(opt.id);
                        setLangMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                        selected
                          ? 'bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/80'
                      }`}
                    >
                      <span>{opt.nativeName}</span>
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Graphical Theme Switcher (System / Light / Dark) */}
          <div
            role="radiogroup"
            aria-label={t.header.themeAria}
            className="inline-flex items-center rounded-xl bg-zinc-100/95 p-1 dark:bg-zinc-800/75"
          >
            {THEME_ICONS.map(({ id, icon: Icon }) => {
              const active = themePreference === id;
              const label = t.header.themes[id];
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={label}
                  title={label}
                  onClick={() => onThemeChange(id)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 ${
                    active
                      ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-zinc-200/80 dark:bg-zinc-900 dark:text-amber-300 dark:ring-zinc-700/80'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}

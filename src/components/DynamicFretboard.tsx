import { ListMusic, Play, Rewind, Square, Volume2, Zap } from 'lucide-react';
import type {
  AnnotationMode,
  ChordDef,
  ChordVoicing,
  FingerId,
  FingerPosition,
  TransitionAnalysis,
} from '../types';
import {
  computeFretWindow,
  fretToMidi,
  getChordDotLabel,
  STRING_NAMES_STD,
  transposeChordName,
} from '../data/musicTheory';
import { audioEngine } from '../engine/audioEngine';
import { AnnotationModeSwitch } from './AnnotationModeSwitch';
import { ChordSymbol } from './ChordSymbol';
import { useI18n } from '../i18n/context';

interface DynamicFretboardProps {
  fromChord: ChordDef;
  fromVoicing: ChordVoicing;
  toChord: ChordDef;
  toVoicing: ChordVoicing;
  analysis: TransitionAnalysis;
  progress: number; // 0..1
  onProgressChange: (val: number) => void;
  slowMotion: boolean;
  onToggleSlowMotion: () => void;
  onPlayOnce: () => void;
  isAnimatingOnce: boolean;
  onPlaySequenceOnce?: () => void;
  isPlayingSequence?: boolean;
  annotationMode: AnnotationMode;
  onAnnotationChange: (mode: AnnotationMode) => void;
  capoFret: number;
  majorRootPc: number;
  preferFlats: boolean;
  activeStrings: number[]; // 0..5 strings currently plucked/strummed
  prepChangeWarning: boolean;
  isDark: boolean;
}

const SVG_W = 820;
const SVG_H = 266;
const MARGIN_LEFT = 76;
const MARGIN_RIGHT = 28;
const MARGIN_TOP = 32;
const MARGIN_BOTTOM = 44;
const BOARD_W = SVG_W - MARGIN_LEFT - MARGIN_RIGHT;
const BOARD_H = SVG_H - MARGIN_TOP - MARGIN_BOTTOM;

const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15]);

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function DynamicFretboard({
  fromChord,
  fromVoicing,
  toChord,
  toVoicing,
  analysis,
  progress,
  onProgressChange,
  slowMotion,
  onToggleSlowMotion,
  onPlayOnce,
  isAnimatingOnce,
  onPlaySequenceOnce,
  isPlayingSequence = false,
  annotationMode,
  onAnnotationChange,
  capoFret,
  majorRootPc,
  preferFlats,
  activeStrings,
  prepChangeWarning,
  isDark,
}: DynamicFretboardProps) {
  const { t, tx } = useI18n();
  const { startFret, endFret, isHighPosition } = computeFretWindow([fromVoicing, toVoicing], 5);
  const numFrets = Math.max(5, endFret - startFret + 1);
  const fretW = BOARD_W / numFrets;
  const stringGap = BOARD_H / 5;

  // Theme-matched SVG studio neck palette: Light Maple Neck vs Dark Rosewood Neck
  const pal = isDark
    ? {
        woodTop: '#211f24',
        woodMid: '#1a191e',
        woodBot: '#151418',
        woodStroke: '#2d2b33',
        inlay: '#d4d4d8',
        inlayOpacity: 0.18,
        nutFill: '#d4d4d8',
        nutStroke: '#71717a',
        capoText: '#fbbf24',
        fretWire: '#52525b',
        fretEdge: '#71717a',
        strLabel: '#a1a1aa',
        strLabelActive: '#34d399',
        strWound: '#c49b72',
        strPlain: '#b4b4bd',
        strMuted: '#3f3f46',
        strActive: '#6ee7b7',
        muteText: '#71717a',
        openFill: '#27272a',
        openStroke: '#a1a1aa',
        openText: '#f4f4f5',
        fretNum: '#a1a1aa',
        fretNumCapo: '#fcd34d',
        ghostStroke: '#94a3b8',
        barreFill: '#475569',
        barreStroke: '#94a3b8',
        stdDotFill: '#e2e8f0',
        stdDotText: '#0f172a',
        stdDotStroke: '#18181b',
      }
    : {
        woodTop: '#faf6ef',
        woodMid: '#f3ebde',
        woodBot: '#ece2d0',
        woodStroke: '#ded4c2',
        inlay: '#9a8a73',
        inlayOpacity: 0.28,
        nutFill: '#ffffff',
        nutStroke: '#cbd5e1',
        capoText: '#b45309',
        fretWire: '#c3b8a6',
        fretEdge: '#9b907d',
        strLabel: '#64748b',
        strLabelActive: '#059669',
        strWound: '#9e7c56',
        strPlain: '#64748b',
        strMuted: '#d0c7b8',
        strActive: '#059669',
        muteText: '#94a3b8',
        openFill: '#ffffff',
        openStroke: '#64748b',
        openText: '#334155',
        fretNum: '#64748b',
        fretNumCapo: '#b45309',
        ghostStroke: '#64748b',
        barreFill: '#475569',
        barreStroke: '#cbd5e1',
        stdDotFill: '#334155',
        stdDotText: '#ffffff',
        stdDotStroke: '#f8fafc',
      };

  const yOfString = (stringIdx: number) => MARGIN_TOP + (5 - stringIdx) * stringGap;

  const xOfFret = (fret: number) => {
    if (fret <= 0) return MARGIN_LEFT - 20;
    const rel = fret - startFret;
    return MARGIN_LEFT + (rel + 0.5) * fretW;
  };

  const eased = easeInOut(progress);
  const showTargetMeta = progress >= 0.5;
  const displayChord = showTargetMeta ? toChord : fromChord;
  const displayVoicing = showTargetMeta ? toVoicing : fromVoicing;

  const fromConcertName =
    capoFret > 0 ? transposeChordName(fromChord, capoFret, preferFlats) : null;
  const toConcertName =
    capoFret > 0 ? transposeChordName(toChord, capoFret, preferFlats) : null;

  const activeStringSet = new Set(activeStrings);

  // Collect barre interpolation elements (by finger)
  const barreElements: {
    finger: FingerId;
    x: number;
    yTop: number;
    yBottom: number;
    opacity: number;
    isAnchor: boolean;
  }[] = [];

  for (const detail of analysis.fingerDetails) {
    const fBarre = detail.fromPos?.isBarre ? detail.fromPos : null;
    const tBarre = detail.toPos?.isBarre ? detail.toPos : null;
    if (!fBarre && !tBarre) continue;

    if (fBarre && tBarre) {
      const fx = xOfFret(fBarre.fret);
      const tx = xOfFret(tBarre.fret);
      const fyTop = yOfString(fBarre.barreToString ?? fBarre.stringIdx);
      const fyBot = yOfString(fBarre.barreFromString ?? fBarre.stringIdx);
      const tyTop = yOfString(tBarre.barreToString ?? tBarre.stringIdx);
      const tyBot = yOfString(tBarre.barreFromString ?? tBarre.stringIdx);
      barreElements.push({
        finger: detail.finger,
        x: lerp(fx, tx, eased),
        yTop: lerp(fyTop, tyTop, eased),
        yBottom: lerp(fyBot, tyBot, eased),
        opacity: 0.92,
        isAnchor: detail.action === 'anchor',
      });
    } else if (fBarre && !tBarre) {
      const fadeOut = Math.max(0, 1 - eased * 1.35);
      if (fadeOut > 0.02) {
        barreElements.push({
          finger: detail.finger,
          x: xOfFret(fBarre.fret),
          yTop: yOfString(fBarre.barreToString ?? fBarre.stringIdx),
          yBottom: yOfString(fBarre.barreFromString ?? fBarre.stringIdx),
          opacity: fadeOut * 0.9,
          isAnchor: false,
        });
      }
    } else if (!fBarre && tBarre) {
      const fadeIn = Math.max(0, (eased - 0.25) / 0.75);
      if (fadeIn > 0.02) {
        barreElements.push({
          finger: detail.finger,
          x: xOfFret(tBarre.fret),
          yTop: yOfString(tBarre.barreToString ?? tBarre.stringIdx),
          yBottom: yOfString(tBarre.barreFromString ?? tBarre.stringIdx),
          opacity: fadeIn * 0.9,
          isAnchor: false,
        });
      }
    }
  }

  const jumpControlPoint = (from: FingerPosition, to: FingerPosition) => {
    const x1 = xOfFret(from.fret);
    const y1 = yOfString(from.stringIdx);
    const x2 = xOfFret(to.fret);
    const y2 = yOfString(to.stringIdx);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const bend = Math.min(34, Math.max(16, dist * 0.28));
    const nx = -dy / dist;
    const ny = dx / dist;
    return { cx: mx + nx * bend, cy: my + ny * bend };
  };

  return (
    <section className="space-y-3.5 rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-[#141417] sm:p-5">
      {/* Top Header: Chord Pair Title, Position Info, Prep Warning & Audition */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[16px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            <ChordSymbol name={fromChord.name} />
            {fromConcertName && (
              <span className="ml-1 text-[13px] font-semibold text-amber-700 dark:text-amber-400">
                (<ChordSymbol name={fromConcertName} />)
              </span>
            )}
            <span className="mx-2 text-zinc-400 dark:text-zinc-600">→</span>
            <ChordSymbol name={toChord.name} />
            {toConcertName && (
              <span className="ml-1 text-[13px] font-semibold text-amber-700 dark:text-amber-400">
                (<ChordSymbol name={toConcertName} />)
              </span>
            )}
          </h2>

          {isHighPosition && (
            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[12px] font-semibold tabular-nums text-emerald-700 dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-300">
              {t.fretboard.highPosition(startFret)}
            </span>
          )}

          {prepChangeWarning && (
            <span className="animate-prep-flash inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-0.5 text-[13px] font-bold text-white shadow-xs">
              <Zap className="h-3.5 w-3.5 fill-current" />
              {t.fretboard.prepChange}
            </span>
          )}
        </div>

        {/* Graphical Annotation Mode Switch + Audition buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <AnnotationModeSwitch
            mode={annotationMode}
            onChange={onAnnotationChange}
          />
          <button
            type="button"
            onClick={() => audioEngine.strumChord(fromVoicing, capoFret, { direction: 'D', accent: true })}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[13px] font-medium text-zinc-700 transition-colors hover:border-emerald-300 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-600 dark:hover:bg-zinc-800"
          >
            <Volume2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {t.fretboard.auditionChord(fromChord.name)}
          </button>
          <button
            type="button"
            onClick={() => audioEngine.strumChord(toVoicing, capoFret, { direction: 'D', accent: true })}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[13px] font-medium text-zinc-700 transition-colors hover:border-emerald-300 hover:bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-600 dark:hover:bg-zinc-800"
          >
            <Volume2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {t.fretboard.auditionChord(toChord.name)}
          </button>
        </div>
      </div>

      {/* Theme-Matched Studio SVG Fretboard (Light Maple / Dark Rosewood) */}
      <div className="studio-scroll overflow-x-auto rounded-xl border border-[#e3d9c8] bg-[#f5efe6] p-2 shadow-inner dark:border-zinc-800 dark:bg-[#141317]">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto w-full min-w-[640px] select-none"
          role="img"
          aria-label={t.fretboard.svgAria(fromChord.name, toChord.name)}
        >
          <defs>
            <linearGradient id="dynamicWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.woodTop} />
              <stop offset="50%" stopColor={pal.woodMid} />
              <stop offset="100%" stopColor={pal.woodBot} />
            </linearGradient>
            <linearGradient id="capoMetallic" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <marker
              id="arrowSlide"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2563eb" />
            </marker>
            <marker
              id="arrowJump"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#d97706" />
            </marker>
            <marker
              id="arrowCross"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>

          {/* Fretboard Wood Base + Luthier Micro-Grain Texture */}
          <rect
            x={MARGIN_LEFT}
            y={MARGIN_TOP - 8}
            width={BOARD_W}
            height={BOARD_H + 16}
            rx={6}
            fill="url(#dynamicWood)"
            stroke={pal.woodStroke}
            strokeWidth={1.5}
          />
          <g opacity={isDark ? 0.06 : 0.07} pointerEvents="none">
            {[0.14, 0.31, 0.48, 0.67, 0.84].map((ratio) => (
              <line
                key={`grain-${ratio}`}
                x1={MARGIN_LEFT + 6}
                y1={MARGIN_TOP - 6 + (BOARD_H + 12) * ratio}
                x2={MARGIN_LEFT + BOARD_W - 6}
                y2={MARGIN_TOP - 6 + (BOARD_H + 12) * ratio}
                stroke={isDark ? '#f4f4f5' : '#78350f'}
                strokeWidth={1.2}
                strokeDasharray="48 18 96 14"
              />
            ))}
          </g>

          {/* Position Inlay Dots */}
          {Array.from({ length: numFrets }, (_, i) => {
            const fretNum = startFret + i;
            if (!INLAY_FRETS.has(fretNum)) return null;
            const cx = xOfFret(fretNum);
            const midY = MARGIN_TOP + BOARD_H / 2;
            if (fretNum === 12) {
              return (
                <g key={`inlay-${fretNum}`} opacity={pal.inlayOpacity}>
                  <circle cx={cx} cy={midY - stringGap} r={6} fill={pal.inlay} />
                  <circle cx={cx} cy={midY + stringGap} r={6} fill={pal.inlay} />
                </g>
              );
            }
            return (
              <circle
                key={`inlay-${fretNum}`}
                cx={cx}
                cy={midY}
                r={6.5}
                fill={pal.inlay}
                opacity={pal.inlayOpacity}
              />
            );
          })}

          {/* Vertical Fret Wires */}
          {Array.from({ length: numFrets + 1 }, (_, i) => {
            const x = MARGIN_LEFT + i * fretW;
            const isLeftEdge = i === 0;

            if (isLeftEdge && startFret === 1) {
              if (capoFret > 0) {
                return (
                  <g key="capo-nut">
                    <rect
                      x={x - 5}
                      y={MARGIN_TOP - 15}
                      width={10}
                      height={BOARD_H + 30}
                      rx={4}
                      fill="url(#capoMetallic)"
                      stroke="#fef3c7"
                      strokeWidth={1}
                    />
                    <text
                      x={x}
                      y={13}
                      textAnchor="middle"
                      fill={pal.capoText}
                      fontSize="11"
                      fontWeight="700"
                    >
                      {t.fretboard.capoNut(capoFret)}
                    </text>
                  </g>
                );
              }
              return (
                <rect
                  key="bone-nut"
                  x={x - 3}
                  y={MARGIN_TOP - 9}
                  width={6}
                  height={BOARD_H + 18}
                  rx={2}
                  fill={pal.nutFill}
                  stroke={pal.nutStroke}
                  strokeWidth={1}
                />
              );
            }

            return (
              <g key={`fret-${i}`}>
                <line
                  x1={x}
                  y1={MARGIN_TOP - 8}
                  x2={x}
                  y2={MARGIN_TOP + BOARD_H + 8}
                  stroke={isLeftEdge ? pal.fretEdge : pal.fretWire}
                  strokeWidth={isLeftEdge ? 2.6 : 2.1}
                />
                <line
                  x1={x - 0.6}
                  y1={MARGIN_TOP - 7}
                  x2={x - 0.6}
                  y2={MARGIN_TOP + BOARD_H + 7}
                  stroke="#ffffff"
                  strokeWidth={0.7}
                  opacity={isDark ? 0.22 : 0.48}
                />
              </g>
            );
          })}

          {/* 6 Horizontal Guitar Strings (Click any string to pluck individually) */}
          {[0, 1, 2, 3, 4, 5].map((sIdx) => {
            const y = yOfString(sIdx);
            const isActive = activeStringSet.has(sIdx);
            const thickness = 3.2 - sIdx * 0.4;
            const fretVal = displayVoicing.frets[sIdx];
            const isMuted = fretVal === null;

            const handlePluckSingle = () => {
              if (fretVal === null) return;
              audioEngine.playMidiNote(fretToMidi(sIdx, fretVal, capoFret), {
                stringIdx: sIdx,
                gain: 0.42,
                bright: sIdx >= 3,
              });
            };

            return (
              <g
                key={`str-${sIdx}`}
                onClick={handlePluckSingle}
                className={isMuted ? undefined : 'cursor-pointer'}
              >
                {/* Invisible wider hit zone for easy string click-to-pluck */}
                {!isMuted && (
                  <rect
                    x={MARGIN_LEFT - 36}
                    y={y - 12}
                    width={BOARD_W + 36}
                    height={24}
                    fill="transparent"
                  />
                )}
                <text
                  x={18}
                  y={y + 4}
                  textAnchor="middle"
                  fill={isActive ? pal.strLabelActive : pal.strLabel}
                  fontSize="12"
                  fontWeight={isActive ? '700' : '600'}
                >
                  {STRING_NAMES_STD[sIdx]}
                </text>

                {isActive && (
                  <line
                    x1={MARGIN_LEFT}
                    y1={y}
                    x2={MARGIN_LEFT + BOARD_W}
                    y2={y}
                    stroke="#10b981"
                    strokeWidth={thickness + 6}
                    opacity={0.32}
                    strokeLinecap="round"
                  />
                )}

                <line
                  x1={MARGIN_LEFT}
                  y1={y}
                  x2={MARGIN_LEFT + BOARD_W}
                  y2={y}
                  stroke={
                    isActive
                      ? pal.strActive
                      : isMuted
                        ? pal.strMuted
                        : sIdx <= 2
                          ? pal.strWound
                          : pal.strPlain
                  }
                  strokeWidth={isActive ? thickness + 1 : thickness}
                  opacity={isMuted && !isActive ? 0.5 : 0.92}
                />

                {displayVoicing.frets[sIdx] === null ? (
                  <text
                    x={MARGIN_LEFT - 24}
                    y={y + 5}
                    textAnchor="middle"
                    fill={pal.muteText}
                    fontSize="14"
                    fontWeight="700"
                  >
                    ×
                  </text>
                ) : displayVoicing.frets[sIdx] === 0 ? (
                  <g>
                    <circle
                      cx={MARGIN_LEFT - 24}
                      cy={y}
                      r={10.5}
                      fill={isActive ? '#10b981' : pal.openFill}
                      stroke={isActive ? '#a7f3d0' : pal.openStroke}
                      strokeWidth={1.6}
                    />
                    <text
                      x={MARGIN_LEFT - 24}
                      y={y + 4}
                      textAnchor="middle"
                      fill={isActive ? '#ffffff' : pal.openText}
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      {annotationMode === 'finger'
                        ? '0'
                        : getChordDotLabel({
                            mode: annotationMode,
                            finger: null,
                            stringIdx: sIdx,
                            fret: 0,
                            capoFret,
                            chordRootPc: displayChord.rootPc,
                            majorRootPc,
                            preferFlats,
                          })}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* Bottom Fret Number Labels */}
          {Array.from({ length: numFrets }, (_, i) => {
            const fretNum = startFret + i;
            const cx = xOfFret(fretNum);
            const concertFret = fretNum + capoFret;
            return (
              <text
                key={`fnum-${fretNum}`}
                x={cx}
                y={SVG_H - 14}
                textAnchor="middle"
                fill={capoFret > 0 ? pal.fretNumCapo : pal.fretNum}
                fontSize="12"
                fontWeight="600"
              >
                {capoFret > 0
                  ? t.fretboard.fretWithConcert(fretNum, concertFret)
                  : t.fretboard.fretOnly(fretNum)}
              </text>
            );
          })}

          {/* Kinematic Trajectory Layer */}
          {analysis.fingerDetails.map((d) => {
            if (d.action === 'slide' && d.fromPos && d.toPos) {
              const x1 = xOfFret(d.fromPos.fret);
              const x2 = xOfFret(d.toPos.fret);
              const y = yOfString(d.fromPos.stringIdx);
              const dir = x2 > x1 ? 1 : -1;
              return (
                <line
                  key={`traj-slide-${d.finger}`}
                  x1={x1 + dir * 14}
                  y1={y}
                  x2={x2 - dir * 18}
                  y2={y}
                  stroke="#2563eb"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  markerEnd="url(#arrowSlide)"
                  opacity={0.92}
                />
              );
            }

            if (d.action === 'jump' && d.fromPos && d.toPos) {
              const x1 = xOfFret(d.fromPos.fret);
              const y1 = yOfString(d.fromPos.stringIdx);
              const x2 = xOfFret(d.toPos.fret);
              const y2 = yOfString(d.toPos.stringIdx);
              const { cx, cy } = jumpControlPoint(d.fromPos, d.toPos);
              return (
                <path
                  key={`traj-jump-${d.finger}`}
                  d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                  fill="none"
                  stroke={d.isCrossed ? '#e11d48' : '#d97706'}
                  strokeWidth={2.4}
                  strokeDasharray="6 5"
                  markerEnd={d.isCrossed ? 'url(#arrowCross)' : 'url(#arrowJump)'}
                  opacity={0.88}
                />
              );
            }

            return null;
          })}

          {/* Ghost Target Positions */}
          {progress < 0.92 &&
            analysis.fingerDetails.map((d) => {
              if (!d.toPos || d.action === 'anchor') return null;
              const tx = xOfFret(d.toPos.fret);
              const ty = yOfString(d.toPos.stringIdx);
              return (
                <circle
                  key={`ghost-${d.finger}`}
                  cx={tx}
                  cy={ty}
                  r={14}
                  fill="none"
                  stroke={d.finger === 'T' ? '#e11d48' : pal.ghostStroke}
                  strokeWidth={1.6}
                  strokeDasharray="3 3"
                  opacity={0.5}
                />
              );
            })}

          {/* Barre Capsules Layer */}
          {barreElements.map((b) => {
            const topY = Math.min(b.yTop, b.yBottom) - 13;
            const height = Math.abs(b.yBottom - b.yTop) + 26;
            return (
              <rect
                key={`barre-${b.finger}`}
                x={b.x - 13}
                y={topY}
                width={26}
                height={height}
                rx={13}
                fill={b.isAnchor ? '#059669' : pal.barreFill}
                stroke={b.isAnchor ? '#34d399' : pal.barreStroke}
                strokeWidth={2}
                opacity={b.opacity}
              />
            );
          })}

          {/* Interpolated Active Finger Dots */}
          {analysis.fingerDetails.map((d) => {
            let x = 0;
            let y = 0;
            let opacity = 1;
            let refPos: FingerPosition;

            if (d.action === 'anchor' && d.fromPos && d.toPos) {
              x = xOfFret(d.fromPos.fret);
              y = yOfString(d.fromPos.stringIdx);
              refPos = showTargetMeta ? d.toPos : d.fromPos;
            } else if (d.action === 'slide' && d.fromPos && d.toPos) {
              x = lerp(xOfFret(d.fromPos.fret), xOfFret(d.toPos.fret), eased);
              y = yOfString(d.fromPos.stringIdx);
              refPos = showTargetMeta ? d.toPos : d.fromPos;
            } else if (d.action === 'jump' && d.fromPos && d.toPos) {
              const x1 = xOfFret(d.fromPos.fret);
              const y1 = yOfString(d.fromPos.stringIdx);
              const x2 = xOfFret(d.toPos.fret);
              const y2 = yOfString(d.toPos.stringIdx);
              const { cx, cy } = jumpControlPoint(d.fromPos, d.toPos);
              const inv = 1 - eased;
              x = inv * inv * x1 + 2 * inv * eased * cx + eased * eased * x2;
              y = inv * inv * y1 + 2 * inv * eased * cy + eased * eased * y2;
              refPos = showTargetMeta ? d.toPos : d.fromPos;
            } else if (d.action === 'lift' && d.fromPos) {
              x = xOfFret(d.fromPos.fret);
              y = yOfString(d.fromPos.stringIdx) - eased * 12;
              opacity = Math.max(0, 1 - eased * 1.25);
              refPos = d.fromPos;
            } else if (d.action === 'place' && d.toPos) {
              x = xOfFret(d.toPos.fret);
              y = yOfString(d.toPos.stringIdx) - (1 - eased) * 12;
              opacity = Math.max(0, (eased - 0.15) / 0.85);
              refPos = d.toPos;
            } else {
              return null;
            }

            if (opacity <= 0.03) return null;

            const isThumb = d.finger === 'T';
            const isStd = !isThumb && d.action !== 'anchor' && d.action !== 'slide' && !d.isCrossed;
            const fillColor = isThumb
              ? '#e11d48'
              : d.action === 'anchor'
                ? '#059669'
                : d.action === 'slide'
                  ? '#2563eb'
                  : d.isCrossed
                    ? '#e11d48'
                    : pal.stdDotFill;
            const textColor = isStd ? pal.stdDotText : '#ffffff';
            const strokeColor = isThumb
              ? '#fda4af'
              : isStd
                ? pal.stdDotStroke
                : isDark
                  ? '#18181b'
                  : '#ffffff';

            const dotLabel = getChordDotLabel({
              mode: annotationMode,
              finger: d.finger,
              stringIdx: refPos.stringIdx,
              fret: refPos.fret,
              capoFret,
              chordRootPc: displayChord.rootPc,
              majorRootPc,
              preferFlats,
            });

            return (
              <g key={`dot-${d.finger}`} opacity={opacity}>
                {d.action === 'anchor' && (
                  <circle
                    cx={x}
                    cy={y}
                    r={20}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    className="animate-anchor-ring"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={14.5}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={2}
                />
                <text
                  x={x}
                  y={y + 4.5}
                  textAnchor="middle"
                  fill={textColor}
                  fontSize={dotLabel.length >= 3 ? '10' : '12.5'}
                  fontWeight="700"
                >
                  {dotLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Interactive Timeline Scrubber + Slow-Mo + Kinematic Legend */}
      <div className="flex flex-col gap-3 pt-1 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:gap-3 xl:w-auto xl:flex-1">
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPlayOnce}
              disabled={isAnimatingOnce || isPlayingSequence}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-[13px] font-medium text-white shadow-2xs transition-colors hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-500 dark:hover:bg-emerald-400"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {t.fretboard.playOnce}
            </button>

            {onPlaySequenceOnce && (
              <button
                type="button"
                onClick={onPlaySequenceOnce}
                disabled={isAnimatingOnce && !isPlayingSequence}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition-colors disabled:opacity-60 ${
                  isPlayingSequence
                    ? 'border-rose-500 bg-rose-600 text-white hover:bg-rose-700 dark:border-rose-500 dark:bg-rose-600 dark:hover:bg-rose-500'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
                }`}
              >
                {isPlayingSequence ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    {t.fretboard.stopSequence}
                  </>
                ) : (
                  <>
                    <ListMusic className="h-3.5 w-3.5" />
                    {t.fretboard.playSequenceOnce}
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSlowMotion}
              className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-3 py-2 text-[13px] font-medium transition-colors ${
                slowMotion
                  ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/70 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              <Rewind className="h-3.5 w-3.5" />
              {t.fretboard.slowMo}
            </button>
          </div>

          <div className="flex min-w-[180px] flex-1 items-center gap-2">
            <span className="shrink-0 text-[12px] font-semibold tabular-nums text-zinc-500 dark:text-zinc-400">
              {fromChord.name}
            </span>
            <input
              type="range"
              aria-label={t.fretboard.scrubberAria}
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(e) => onProgressChange(Number(e.target.value) / 100)}
              className="h-2 min-w-0 flex-1 cursor-pointer accent-emerald-600 dark:accent-emerald-400"
            />
            <span className="min-w-[38px] shrink-0 text-right text-[12px] font-bold tabular-nums text-zinc-800 dark:text-zinc-200">
              {Math.round(progress * 100)}%
            </span>
          </div>
        </div>

        {/* Clean Visual Legend */}
        <div className="flex shrink-0 flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[12px] text-zinc-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            {t.fretboard.legendAnchor}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            {t.fretboard.legendSlide}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            {t.fretboard.legendJump}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
            {t.fretboard.legendThumb}
          </span>
          <span className="hidden text-zinc-400 dark:text-zinc-500 sm:inline">
            · {tx.progressionExtras.clickStringHint}
          </span>
        </div>
      </div>
    </section>
  );
}

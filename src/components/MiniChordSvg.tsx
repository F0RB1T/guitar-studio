import type { AnnotationMode, ChordDef, ChordVoicing } from '../types';
import {
  computeFretWindow,
  getChordDotLabel,
  mod12,
  OPEN_STRING_MIDI,
} from '../data/musicTheory';

interface MiniChordSvgProps {
  chord: ChordDef;
  voicing: ChordVoicing;
  annotationMode: AnnotationMode;
  capoFret: number;
  majorRootPc: number;
  preferFlats: boolean;
  isDark?: boolean;
  className?: string;
}

/**
 * Reusable compact vertical mini chord chart SVG.
 * Syncs with 4-mode annotations (on both open & fretted notes) and highlights chord roots in Rose (#e11d48).
 */
export function MiniChordSvg({
  chord,
  voicing,
  annotationMode,
  capoFret,
  majorRootPc,
  preferFlats,
  isDark = false,
  className = 'mt-1.5 h-[182px] w-full max-w-[184px] select-none',
}: MiniChordSvgProps) {
  const { startFret, endFret } = computeFretWindow([voicing], 4);
  const fretsCount = Math.max(4, Math.min(5, endFret - startFret + 1));

  // Tight margins maximize fretboard & label clarity inside existing card bounds
  const hasPositionLabel = startFret > 1;
  const padL = hasPositionLabel ? 36 : 15;
  const padR = 15;
  const gridW = 120;
  const W = padL + gridW + padR;
  const padT = 30;
  const padB = 8;
  const gridH = 130;
  const H = padT + gridH + padB;
  const sGap = gridW / 5; // 24px between adjacent strings
  const fGap = gridH / fretsCount;

  const xOfS = (sIdx: number) => padL + sIdx * sGap;
  const yOfF = (f: number) => padT + (f - startFret + 0.5) * fGap;

  const stdDotFill = isDark ? '#e2e8f0' : '#334155';
  const stdDotText = isDark ? '#0f172a' : '#ffffff';
  const openFill = isDark ? '#27272a' : '#ffffff';
  const openStroke = isDark ? '#a1a1aa' : '#64748b';
  const openText = isDark ? '#f4f4f5' : '#334155';

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden="true">
      {/* Base Fret Label for High Positions */}
      {hasPositionLabel && (
        <text
          x={padL - 14}
          y={padT + fGap * 0.5}
          textAnchor="end"
          dominantBaseline="central"
          className="fill-zinc-600 dark:fill-zinc-400"
          fontSize="10.5"
          fontWeight="800"
        >
          {startFret}fr
        </text>
      )}

      {/* Nut or Capo Bar */}
      {startFret === 1 ? (
        <rect
          x={padL - 1.5}
          y={padT - 3.5}
          width={gridW + 3}
          height={5.5}
          rx={2}
          className={capoFret > 0 ? 'fill-amber-600' : 'fill-slate-600 dark:fill-zinc-400'}
        />
      ) : (
        <line
          x1={padL}
          y1={padT}
          x2={padL + gridW}
          y2={padT}
          className="stroke-zinc-400 dark:stroke-zinc-600"
          strokeWidth={1.6}
        />
      )}

      {/* Horizontal Fret Lines */}
      {Array.from({ length: fretsCount }, (_, i) => {
        const y = padT + (i + 1) * fGap;
        return (
          <line
            key={`mf-${i}`}
            x1={padL}
            y1={y}
            x2={padL + gridW}
            y2={y}
            className="stroke-zinc-300 dark:stroke-zinc-700"
            strokeWidth={1.3}
          />
        );
      })}

      {/* Vertical String Lines */}
      {[0, 1, 2, 3, 4, 5].map((s) => (
        <line
          key={`ms-${s}`}
          x1={xOfS(s)}
          y1={padT}
          x2={xOfS(s)}
          y2={padT + gridH}
          className="stroke-zinc-400 dark:stroke-zinc-600"
          strokeWidth={1.8 - s * 0.16}
        />
      ))}

      {/* Open / Muted Top Indicators (Root Highlighted & Annotation Synced) */}
      {[0, 1, 2, 3, 4, 5].map((s) => {
        const f = voicing.frets[s];
        const x = xOfS(s);
        const topCy = padT - 15;
        if (f === null) {
          return (
            <text
              key={`mo-${s}`}
              x={x}
              y={topCy}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-zinc-500 dark:fill-zinc-400"
              fontSize="14.5"
              fontWeight="800"
            >
              ×
            </text>
          );
        }
        if (f === 0) {
          const isOpenRoot = mod12(OPEN_STRING_MIDI[s]) === chord.rootPc;
          const openLabel =
            annotationMode === 'finger'
              ? '0'
              : getChordDotLabel({
                  mode: annotationMode,
                  finger: null,
                  stringIdx: s,
                  fret: 0,
                  capoFret,
                  chordRootPc: chord.rootPc,
                  majorRootPc,
                  preferFlats,
                });
          const openFontSize =
            openLabel.length >= 3 ? '8.2' : openLabel.length === 2 ? '9.2' : '10.8';
          return (
            <g key={`mo-${s}`}>
              {isOpenRoot && (
                <circle
                  cx={x}
                  cy={topCy}
                  r={10.8}
                  fill="none"
                  stroke="#fb7185"
                  strokeWidth={1.5}
                  opacity={0.85}
                />
              )}
              <circle
                cx={x}
                cy={topCy}
                r={8.8}
                fill={isOpenRoot ? '#e11d48' : openFill}
                stroke={isOpenRoot ? '#ffffff' : openStroke}
                strokeWidth={1.4}
              />
              <text
                x={x}
                y={topCy + 0.3}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isOpenRoot ? '#ffffff' : openText}
                fontSize={openFontSize}
                fontWeight="800"
              >
                {openLabel}
              </text>
            </g>
          );
        }
        return null;
      })}

      {/* Barre Capsules */}
      {voicing.barres?.map((b, idx) => {
        if (b.fret < startFret || b.fret >= startFret + fretsCount) return null;
        const x1 = xOfS(b.fromString);
        const x2 = xOfS(b.toString);
        const y = yOfF(b.fret);
        return (
          <rect
            key={`mb-${idx}`}
            x={x1 - 9.5}
            y={y - 9.5}
            width={x2 - x1 + 19}
            height={19}
            rx={9.5}
            className="fill-slate-600 dark:fill-slate-500"
            opacity={0.9}
          />
        );
      })}

      {/* Fretted Finger Dots (Root Highlighted in Rose #e11d48 with Halo Ring) */}
      {[0, 1, 2, 3, 4, 5].map((s) => {
        const f = voicing.frets[s];
        const finger = voicing.fingers[s];
        if (f === null || f <= 0) return null;
        if (f < startFret || f >= startFret + fretsCount) return null;
        const x = xOfS(s);
        const y = yOfF(f);
        const isRoot = mod12(OPEN_STRING_MIDI[s] + f) === chord.rootPc;
        const label = getChordDotLabel({
          mode: annotationMode,
          finger,
          stringIdx: s,
          fret: f,
          capoFret,
          chordRootPc: chord.rootPc,
          majorRootPc,
          preferFlats,
        });
        const dotFontSize =
          label.length >= 3 ? '9' : label.length === 2 ? '10.6' : '12.4';
        return (
          <g key={`md-${s}`}>
            {isRoot && (
              <circle
                cx={x}
                cy={y}
                r={11.8}
                fill="none"
                stroke="#fb7185"
                strokeWidth={1.6}
                opacity={0.9}
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={10.1}
              fill={isRoot ? '#e11d48' : stdDotFill}
              stroke={isRoot ? '#ffffff' : isDark ? '#18181b' : '#ffffff'}
              strokeWidth={1.4}
            />
            <text
              x={x}
              y={y + 0.4}
              textAnchor="middle"
              dominantBaseline="central"
              fill={isRoot ? '#ffffff' : stdDotText}
              fontSize={dotFontSize}
              fontWeight="800"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

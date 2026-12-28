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
  className = 'mt-1 h-[156px] w-full max-w-[152px] select-none',
}: MiniChordSvgProps) {
  const { startFret, endFret } = computeFretWindow([voicing], 4);
  const fretsCount = Math.max(4, Math.min(5, endFret - startFret + 1));

  const W = 156;
  const H = 178;
  const padL = 26;
  const padR = 16;
  const padT = 32;
  const padB = 14;
  const gridW = W - padL - padR;
  const gridH = H - padT - padB;
  const sGap = gridW / 5;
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
      {startFret > 1 && (
        <text
          x={10}
          y={padT + fGap * 0.65}
          textAnchor="middle"
          className="fill-zinc-600 dark:fill-zinc-400"
          fontSize="11"
          fontWeight="700"
        >
          {startFret}fr
        </text>
      )}

      {/* Nut or Capo Bar */}
      {startFret === 1 ? (
        <rect
          x={padL - 1}
          y={padT - 3}
          width={gridW + 2}
          height={5}
          rx={1.5}
          className={capoFret > 0 ? 'fill-amber-600' : 'fill-slate-600 dark:fill-zinc-400'}
        />
      ) : (
        <line
          x1={padL}
          y1={padT}
          x2={padL + gridW}
          y2={padT}
          className="stroke-zinc-400 dark:stroke-zinc-600"
          strokeWidth={1.5}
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
            strokeWidth={1.2}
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
          strokeWidth={1.6 - s * 0.14}
        />
      ))}

      {/* Open / Muted Top Indicators (Root Highlighted & Annotation Synced) */}
      {[0, 1, 2, 3, 4, 5].map((s) => {
        const f = voicing.frets[s];
        const x = xOfS(s);
        if (f === null) {
          return (
            <text
              key={`mo-${s}`}
              x={x}
              y={padT - 10}
              textAnchor="middle"
              className="fill-zinc-400 dark:fill-zinc-500"
              fontSize="11.5"
              fontWeight="700"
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
          return (
            <g key={`mo-${s}`}>
              {isOpenRoot && (
                <circle
                  cx={x}
                  cy={padT - 14}
                  r={9.4}
                  fill="none"
                  stroke="#fb7185"
                  strokeWidth={1.4}
                  opacity={0.85}
                />
              )}
              <circle
                cx={x}
                cy={padT - 14}
                r={7.1}
                fill={isOpenRoot ? '#e11d48' : openFill}
                stroke={isOpenRoot ? '#ffffff' : openStroke}
                strokeWidth={1.3}
              />
              <text
                x={x}
                y={padT - 11.2}
                textAnchor="middle"
                fill={isOpenRoot ? '#ffffff' : openText}
                fontSize={openLabel.length >= 2 ? '7.5' : '8.2'}
                fontWeight="700"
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
            x={x1 - 7}
            y={y - 7.5}
            width={x2 - x1 + 14}
            height={15}
            rx={7.5}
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
        return (
          <g key={`md-${s}`}>
            {isRoot && (
              <circle
                cx={x}
                cy={y}
                r={11}
                fill="none"
                stroke="#fb7185"
                strokeWidth={1.5}
                opacity={0.9}
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={8.5}
              fill={isRoot ? '#e11d48' : stdDotFill}
              stroke={isRoot ? '#ffffff' : isDark ? '#18181b' : '#ffffff'}
              strokeWidth={1.3}
            />
            <text
              x={x}
              y={y + 3.2}
              textAnchor="middle"
              fill={isRoot ? '#ffffff' : stdDotText}
              fontSize={label.length >= 3 ? '7.5' : '9'}
              fontWeight="700"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

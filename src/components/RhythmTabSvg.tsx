import type { ChordVoicing, PluckTarget, RhythmPattern } from '../types';
import type { AlignedLabStep } from '../data/rhythmLabPresets';
import { getBassStringIdx, stringNumberToIdx } from '../data/musicTheory';

interface RhythmTabSvgProps {
  track: 'A' | 'B';
  pattern: RhythmPattern;
  alignedSteps: AlignedLabStep[];
  stepsPerBeat: number;
  diffSteps: Set<number>;
  focusBeat: number; // 1-indexed
  showFocusBeat?: boolean;
  activeStepIdx: number; // -1 when inactive
  stringZoneMode: 'layered' | 'full';
  voicing: ChordVoicing;
  isDark: boolean;
  editMode?: boolean;
  ghostDownLabel: string;
  ghostUpLabel: string;
  onStepClick: (stepIdx: number, shiftKey: boolean) => void;
  onStepRightClick?: (stepIdx: number) => void;
  onPluckStringToggle?: (stepIdx: number, stringNumber: 1 | 2 | 3 | 4 | 5 | 6) => void;
}

/** Resolve target pluck string index (0 = 6th low E, 5 = 1st high e) and fret number for a voicing */
function resolvePluckNote(
  voicing: ChordVoicing,
  target: PluckTarget
): { stringIdx: number; fret: number; fingerTag: string } {
  let stringIdx = target === 'bass' ? getBassStringIdx(voicing) : stringNumberToIdx(target);
  let fret = voicing.frets[stringIdx];

  if (fret === null) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let s = 0; s < 6; s++) {
      if (voicing.frets[s] !== null) {
        const dist = Math.abs(s - stringIdx);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = s;
        }
      }
    }
    stringIdx = bestIdx;
    fret = voicing.frets[bestIdx] ?? 0;
  }

  const fingerTag =
    target === 'bass' || stringIdx <= 2
      ? 'P'
      : stringIdx === 3
        ? 'i'
        : stringIdx === 4
          ? 'm'
          : 'a';

  return { stringIdx, fret, fingerTag };
}

/** Convert stringIdx (0 = 6th low E, 5 = 1st high e) to TAB Y coordinate (top = 1st string, bottom = 6th string) */
function stringIdxToTabY(stringIdx: number): number {
  const rowFromTop = 5 - stringIdx; // 0 = 1st string (y=18), 5 = 6th string (y=68)
  return 18 + rowFromTop * 10;
}

export function RhythmTabSvg({
  track,
  pattern,
  alignedSteps,
  stepsPerBeat,
  diffSteps,
  focusBeat,
  showFocusBeat = true,
  activeStepIdx,
  stringZoneMode,
  voicing,
  isDark,
  editMode = false,
  ghostDownLabel,
  ghostUpLabel,
  onStepClick,
  onStepRightClick,
  onPluckStringToggle,
}: RhythmTabSvgProps) {
  const totalCols = alignedSteps.length;
  const svgW = 960;
  const colW = svgW / totalCols;
  const accent = track === 'A' ? (isDark ? '#f59e0b' : '#d97706') : isDark ? '#14b8a6' : '#0d9488';
  const playheadFill =
    track === 'A'
      ? isDark
        ? 'rgba(245, 158, 11, 0.2)'
        : 'rgba(245, 158, 11, 0.16)'
      : isDark
        ? 'rgba(20, 184, 166, 0.2)'
        : 'rgba(20, 184, 166, 0.16)';
  const stringLineStroke = isDark ? 'rgba(148, 163, 184, 0.34)' : 'rgba(154, 138, 115, 0.42)';
  const dividerStroke = isDark ? 'rgba(148, 163, 184, 0.45)' : 'rgba(154, 138, 115, 0.52)';
  const stemStroke = isDark ? '#cbd5e1' : '#52525b';
  const coral = isDark ? '#fb7185' : '#e11d48';
  const pillBg = isDark ? '#18181c' : '#ffffff';

  const beatCount = Math.max(1, Math.round(totalCols / stepsPerBeat));
  const clampedFocusBeat = Math.max(1, Math.min(beatCount, focusBeat));
  const focusStart = (clampedFocusBeat - 1) * stepsPerBeat;
  const xOf = (idx: number) => idx * colW + colW / 2;

  const isStrum = pattern.category === 'strum';

  return (
    <svg
      viewBox={`0 0 ${svgW} 118`}
      className="block h-auto w-full select-none"
      role="img"
      aria-label={`${pattern.name} TAB`}
    >
      {/* Focus Beat Dashed Highlight Box */}
      {showFocusBeat && (
        <rect
          x={focusStart * colW + 2}
          y={4}
          width={stepsPerBeat * colW - 4}
          height={110}
          rx={8}
          fill={isDark ? 'rgba(251, 113, 133, 0.07)' : 'rgba(225, 29, 72, 0.05)'}
          stroke={coral}
          strokeWidth={1.5}
          strokeDasharray="5 4"
        />
      )}

      {/* Individual Diff Step Subtle Column Highlights */}
      {Array.from(diffSteps).map((idx) => (
        <rect
          key={`diff-${idx}`}
          x={idx * colW + 4}
          y={8}
          width={Math.max(4, colW - 8)}
          height={102}
          rx={5}
          fill={isDark ? 'rgba(251, 113, 133, 0.12)' : 'rgba(225, 29, 72, 0.09)'}
        />
      ))}

      {/* Live Playhead Column Highlight */}
      {activeStepIdx >= 0 && activeStepIdx < totalCols && (
        <rect
          x={activeStepIdx * colW}
          y={4}
          width={colW}
          height={110}
          rx={6}
          fill={playheadFill}
        />
      )}

      {/* 6 Horizontal TAB Lines (Top = 1st string e, Bottom = 6th string E) */}
      {[0, 1, 2, 3, 4, 5].map((row) => {
        const y = 18 + row * 10;
        return (
          <line
            key={`str-${row}`}
            x1={8}
            y1={y}
            x2={svgW - 8}
            y2={y}
            stroke={stringLineStroke}
            strokeWidth={1}
          />
        );
      })}

      {/* Beat Barlines */}
      {Array.from({ length: beatCount + 1 }, (_, b) => {
        const x = b === 0 ? 8 : b === beatCount ? svgW - 8 : b * stepsPerBeat * colW;
        return (
          <line
            key={`div-${b}`}
            x1={x}
            y1={18}
            x2={x}
            y2={68}
            stroke={dividerStroke}
            strokeWidth={b === 0 || b === beatCount ? 2 : 1}
          />
        );
      })}

      {/* Subtle String Index Guides in Pluck Edit Mode */}
      {editMode && !isStrum && (
        <g opacity={0.7}>
          {[1, 2, 3, 4, 5, 6].map((strNum, row) => (
            <text
              key={`guide-${strNum}`}
              x={3}
              y={21 + row * 10}
              fill={isDark ? '#71717a' : '#78716c'}
              fontSize="8"
              fontWeight="700"
            >
              {strNum}
            </text>
          ))}
        </g>
      )}

      {/* Per-step TAB Symbols (Strumming Arrows / Chuck × / Ghost Dashed / Plucking Fret Numbers) */}
      {alignedSteps.map((item, idx) => {
        const cx = xOf(idx);
        const s = item.step;
        const isDiff = diffSteps.has(idx);

        if (isStrum) {
          if (s.type === 'strum') {
            // Industry-standard TAB arrows:
            // Bottom = 6th string, Top = 1st string
            // Down strum (D, 6->1) => arrow points UP (↑)
            // Up strum (U, 1->6)   => arrow points DOWN (↓)
            const isDown = s.economyDir !== 'U';
            const useHighZone =
              !isDown || (stringZoneMode === 'layered' && s.strumRange === 'high');
            const useLowZone =
              isDown && stringZoneMode === 'layered' && s.strumRange === 'low';

            const yTop = useLowZone ? 38 : 16;
            const yBottom = useHighZone ? 50 : 69;

            return (
              <g key={`step-${idx}`}>
                {s.accent && (
                  <text
                    x={cx}
                    y={12}
                    textAnchor="middle"
                    fill={accent}
                    fontSize="11"
                    fontWeight="800"
                  >
                    &gt;
                  </text>
                )}
                <line
                  x1={cx}
                  y1={isDown ? yBottom : yTop}
                  x2={cx}
                  y2={isDown ? yTop : yBottom}
                  stroke={accent}
                  strokeWidth={s.accent ? 2.7 : 2.2}
                  strokeLinecap="round"
                />
                {isDown ? (
                  <polyline
                    points={`${cx - 5},${yTop + 6} ${cx},${yTop} ${cx + 5},${yTop + 6}`}
                    fill="none"
                    stroke={accent}
                    strokeWidth={s.accent ? 2.7 : 2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <polyline
                    points={`${cx - 5},${yBottom - 6} ${cx},${yBottom} ${cx + 5},${yBottom - 6}`}
                    fill="none"
                    stroke={accent}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {/* Stem below TAB */}
                <line x1={cx} y1={76} x2={cx} y2={102} stroke={stemStroke} strokeWidth={1.8} />
              </g>
            );
          }

          if (s.type === 'mute') {
            return (
              <g key={`step-${idx}`}>
                <line x1={cx} y1={66} x2={cx} y2={18} stroke={coral} strokeWidth={2} strokeDasharray="3 2" />
                {[28, 43, 58].map((y) => (
                  <g key={y}>
                    <line x1={cx - 4.5} y1={y - 4.5} x2={cx + 4.5} y2={y + 4.5} stroke={coral} strokeWidth={2} strokeLinecap="round" />
                    <line x1={cx + 4.5} y1={y - 4.5} x2={cx - 4.5} y2={y + 4.5} stroke={coral} strokeWidth={2} strokeLinecap="round" />
                  </g>
                ))}
                <line x1={cx} y1={76} x2={cx} y2={102} stroke={stemStroke} strokeWidth={1.8} />
              </g>
            );
          }

          // Rest step: show dashed coral ghost indicator when it's a diff step
          if (isDiff && !item.isFillerRest) {
            const isGhostDown = item.swingDir === 'D';
            return (
              <g key={`step-${idx}`}>
                <line
                  x1={cx}
                  y1={50}
                  x2={cx}
                  y2={18}
                  stroke={coral}
                  strokeWidth={1.8}
                  strokeDasharray="3 3"
                  opacity={0.88}
                />
                <text
                  x={cx}
                  y={96}
                  textAnchor="middle"
                  fill={coral}
                  fontSize="10"
                  fontWeight="700"
                >
                  {isGhostDown ? ghostDownLabel : ghostUpLabel}
                </text>
              </g>
            );
          }

          return null;
        }

        // Plucking / Arpeggio TAB rendering: actual fret numbers on string lines + finger tag
        if (s.type === 'pluck') {
          const targets: PluckTarget[] =
            s.pluckTargets && s.pluckTargets.length > 0
              ? s.pluckTargets
              : [s.pluckTarget ?? 'bass'];

          const resolved = targets.map((tg) => resolvePluckNote(voicing, tg));
          const fingerSummary = resolved.map((r) => r.fingerTag).join('+');

          return (
            <g key={`step-${idx}`}>
              {resolved.length > 1 && (
                <line
                  x1={cx}
                  y1={Math.min(...resolved.map((r) => stringIdxToTabY(r.stringIdx)))}
                  x2={cx}
                  y2={Math.max(...resolved.map((r) => stringIdxToTabY(r.stringIdx)))}
                  stroke={accent}
                  strokeWidth={1.6}
                  opacity={0.75}
                />
              )}
              {resolved.map((r, rIdx) => {
                const y = stringIdxToTabY(r.stringIdx);
                return (
                  <g key={`note-${rIdx}`}>
                    <rect
                      x={cx - 9}
                      y={y - 6.5}
                      width={18}
                      height={13}
                      rx={3.5}
                      fill={pillBg}
                      stroke={isDiff ? coral : accent}
                      strokeWidth={1.4}
                    />
                    <text
                      x={cx}
                      y={y + 3.5}
                      textAnchor="middle"
                      fill={isDiff ? coral : accent}
                      fontSize="10.5"
                      fontWeight="800"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {r.fret}
                    </text>
                  </g>
                );
              })}
              <text
                x={cx}
                y={13}
                textAnchor="middle"
                fill={isDark ? '#94a3b8' : '#71717a'}
                fontSize="9"
                fontWeight="700"
              >
                {fingerSummary}
              </text>
              <line x1={cx} y1={76} x2={cx} y2={102} stroke={stemStroke} strokeWidth={1.8} />
            </g>
          );
        }

        return null;
      })}

      {/* Automatic Rhythm Beaming & Augmentation Dots Per Beat */}
      {Array.from({ length: beatCount }, (_, b) => {
        const start = b * stepsPerBeat;
        const activeOffsets: number[] = [];
        for (let off = 0; off < stepsPerBeat; off++) {
          const item = alignedSteps[start + off];
          if (item && item.step.type !== 'rest') {
            activeOffsets.push(off);
          }
        }
        if (activeOffsets.length === 0) return null;

        const y8 = 102;
        const y16 = 95;
        const firstX = xOf(start + activeOffsets[0]);
        const lastX = xOf(start + activeOffsets[activeOffsets.length - 1]);

        if (stepsPerBeat === 4) {
          if (activeOffsets.length === 1 && activeOffsets[0] === 0) return null;
          if (activeOffsets.length === 1) {
            const sx = firstX;
            return (
              <line
                key={`beam-${b}`}
                x1={sx}
                y1={y8}
                x2={sx + 10}
                y2={y8 - 4}
                stroke={stemStroke}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            );
          }

          const key = activeOffsets.join(',');
          if (key === '0,3') {
            return (
              <g key={`beam-${b}`}>
                <line x1={firstX} y1={y8} x2={lastX} y2={y8} stroke={stemStroke} strokeWidth={3.2} />
                <circle cx={firstX + 8} cy={y16 - 1} r={2.6} fill={coral} />
                <line x1={lastX - 14} y1={y16} x2={lastX} y2={y16} stroke={accent} strokeWidth={3} />
              </g>
            );
          }
          if (key === '0,2,3') {
            return (
              <g key={`beam-${b}`}>
                <line x1={firstX} y1={y8} x2={lastX} y2={y8} stroke={stemStroke} strokeWidth={3.2} />
                <line
                  x1={xOf(start + 2)}
                  y1={y16}
                  x2={lastX}
                  y2={y16}
                  stroke={diffSteps.has(start + 2) ? accent : stemStroke}
                  strokeWidth={3}
                />
              </g>
            );
          }
          if (key === '0,1,2') {
            return (
              <g key={`beam-${b}`}>
                <line x1={firstX} y1={y8} x2={lastX} y2={y8} stroke={stemStroke} strokeWidth={3.2} />
                <line x1={firstX} y1={y16} x2={xOf(start + 1)} y2={y16} stroke={stemStroke} strokeWidth={3} />
              </g>
            );
          }
          if (key === '0,1,2,3') {
            return (
              <g key={`beam-${b}`}>
                <line x1={firstX} y1={y8} x2={lastX} y2={y8} stroke={stemStroke} strokeWidth={3.2} />
                <line x1={firstX} y1={y16} x2={lastX} y2={y16} stroke={accent} strokeWidth={2.8} />
              </g>
            );
          }
          const sub16Beams: { x1: number; x2: number }[] = [];
          for (let k = 0; k < activeOffsets.length - 1; k++) {
            if (activeOffsets[k + 1] - activeOffsets[k] === 1) {
              sub16Beams.push({
                x1: xOf(start + activeOffsets[k]),
                x2: xOf(start + activeOffsets[k + 1]),
              });
            }
          }
          return (
            <g key={`beam-${b}`}>
              <line x1={firstX} y1={y8} x2={lastX} y2={y8} stroke={stemStroke} strokeWidth={3.2} />
              {sub16Beams.map((bm, bi) => (
                <line key={bi} x1={bm.x1} y1={y16} x2={bm.x2} y2={y16} stroke={stemStroke} strokeWidth={2.8} />
              ))}
            </g>
          );
        }

        if (activeOffsets.length === 1) {
          if (activeOffsets[0] > 0) {
            return (
              <line
                key={`beam-${b}`}
                x1={firstX}
                y1={y8}
                x2={firstX + 11}
                y2={y8 - 4}
                stroke={accent}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
            );
          }
          return null;
        }

        return (
          <line
            key={`beam-${b}`}
            x1={firstX}
            y1={y8}
            x2={lastX}
            y2={y8}
            stroke={stemStroke}
            strokeWidth={3.2}
          />
        );
      })}

      {/* Interactive Click Targets */}
      {editMode && !isStrum && onPluckStringToggle
        ? alignedSteps.map((_, idx) => (
            <g key={`edit-col-${idx}`}>
              {[1, 2, 3, 4, 5, 6].map((strNum, row) => {
                const y = 18 + row * 10;
                return (
                  <rect
                    key={`hit-str-${strNum}`}
                    x={idx * colW + 2}
                    y={y - 5}
                    width={Math.max(8, colW - 4)}
                    height={10}
                    rx={3}
                    fill="transparent"
                    className="cursor-pointer transition-colors hover:fill-emerald-500/15"
                    onClick={() => onPluckStringToggle(idx, strNum as 1 | 2 | 3 | 4 | 5 | 6)}
                    onContextMenu={(e) => {
                      if (!onStepRightClick) return;
                      e.preventDefault();
                      onStepRightClick(idx);
                    }}
                  />
                );
              })}
              {/* Lower stem area still clicks step cycle */}
              <rect
                x={idx * colW}
                y={74}
                width={colW}
                height={44}
                fill="transparent"
                className="cursor-pointer"
                onClick={(e) => onStepClick(idx, e.shiftKey)}
                onContextMenu={(e) => {
                  if (!onStepRightClick) return;
                  e.preventDefault();
                  onStepRightClick(idx);
                }}
              />
            </g>
          ))
        : alignedSteps.map((_, idx) => (
            <rect
              key={`hit-${idx}`}
              x={idx * colW}
              y={0}
              width={colW}
              height={118}
              fill="transparent"
              className="cursor-pointer"
              onClick={(e) => onStepClick(idx, e.shiftKey)}
              onContextMenu={(e) => {
                if (!onStepRightClick) return;
                e.preventDefault();
                onStepRightClick(idx);
              }}
            />
          ))}
    </svg>
  );
}

import type {
  ChordVoicing,
  FingerId,
  FingerPosition,
  FingerTransitionDetail,
  ProgressionSlot,
  TransitionAnalysis,
  VoicingStrategy,
} from '../types';
import { CHORD_DB } from '../data/chords';
import {
  FINGER_DISPLAY_NAME,
  FINGER_ORDER,
  getVoicingMidis,
  stringIdxToNumber,
} from '../data/musicTheory';

/** Extract canonical position per finger (handling barres cleanly) */
export function extractFingerPositions(voicing: ChordVoicing): Partial<Record<FingerId, FingerPosition>> {
  const positions: Partial<Record<FingerId, FingerPosition>> = {};

  // First record explicit barres
  if (voicing.barres) {
    for (const b of voicing.barres) {
      positions[b.finger] = {
        stringIdx: b.fromString,
        fret: b.fret,
        isBarre: true,
        barreFromString: b.fromString,
        barreToString: b.toString,
      };
    }
  }

  // Record individual fretted finger notes
  for (let s = 0; s < 6; s++) {
    const fret = voicing.frets[s];
    const finger = voicing.fingers[s];
    if (fret !== null && fret > 0 && finger !== null) {
      if (!positions[finger]) {
        positions[finger] = { stringIdx: s, fret };
      }
    }
  }

  return positions;
}

/** Detect X-shaped finger crossover (two fingers swapping string order while jumping) */
function detectCrossOvers(details: FingerTransitionDetail[]): Set<FingerId> {
  const crossed = new Set<FingerId>();
  const moving = details.filter(
    (d) =>
      d.action === 'jump' &&
      d.fromPos &&
      d.toPos &&
      d.finger !== 'T'
  );

  for (let i = 0; i < moving.length; i++) {
    for (let j = i + 1; j < moving.length; j++) {
      const a = moving[i];
      const b = moving[j];
      const aFromS = a.fromPos!.stringIdx;
      const aToS = a.toPos!.stringIdx;
      const bFromS = b.fromPos!.stringIdx;
      const bToS = b.toPos!.stringIdx;

      // Did strings invert order? e.g. finger 1 went 3->1 while finger 2 went 1->3
      const fromDiff = aFromS - bFromS;
      const toDiff = aToS - bToS;
      if (fromDiff !== 0 && toDiff !== 0 && fromDiff * toDiff < 0) {
        crossed.add(a.finger);
        crossed.add(b.finger);
      }
    }
  }
  return crossed;
}

/** Compute comprehensive biomechanical transition analysis & 0..100 ergonomic score */
export function analyzeTransition(
  fromVoicing: ChordVoicing,
  toVoicing: ChordVoicing
): TransitionAnalysis {
  const fromMap = extractFingerPositions(fromVoicing);
  const toMap = extractFingerPositions(toVoicing);

  const fingerDetails: FingerTransitionDetail[] = [];
  let anchorCount = 0;
  let slideCount = 0;
  let jumpCount = 0;
  let totalDistance = 0;
  let barreChanges = 0;

  for (const finger of FINGER_ORDER) {
    const fPos = fromMap[finger] ?? null;
    const tPos = toMap[finger] ?? null;
    if (!fPos && !tPos) continue;

    if (fPos && tPos) {
      const sameBarreSpan =
        Boolean(fPos.isBarre) === Boolean(tPos.isBarre) &&
        fPos.barreFromString === tPos.barreFromString &&
        fPos.barreToString === tPos.barreToString;

      if (Boolean(fPos.isBarre) !== Boolean(tPos.isBarre)) {
        barreChanges++;
      }

      if (fPos.stringIdx === tPos.stringIdx && fPos.fret === tPos.fret) {
        anchorCount++;
        fingerDetails.push({
          finger,
          action: 'anchor',
          actionKey: sameBarreSpan ? 'anchorKeep' : 'anchorAdjust',
          actionLabel: sameBarreSpan ? '锚点保留' : '锚点微调',
          fromPos: fPos,
          toPos: tPos,
          distance: sameBarreSpan ? 0 : 0.35,
        });
        totalDistance += sameBarreSpan ? 0 : 0.35;
      } else if (fPos.stringIdx === tPos.stringIdx) {
        slideCount++;
        const dFret = Math.abs(tPos.fret - fPos.fret);
        const dist = Number((dFret * 0.65).toFixed(2));
        totalDistance += dist;
        fingerDetails.push({
          finger,
          action: 'slide',
          actionKey: 'slide',
          actionLabel: '同弦滑移',
          fromPos: fPos,
          toPos: tPos,
          distance: dist,
        });
      } else {
        jumpCount++;
        const dFret = Math.abs(tPos.fret - fPos.fret);
        const dString = Math.abs(tPos.stringIdx - fPos.stringIdx);
        const dist = Number(Math.hypot(dFret, dString * 1.15).toFixed(2));
        totalDistance += dist;
        fingerDetails.push({
          finger,
          action: 'jump',
          actionKey: 'jump',
          actionLabel: '换弦落位',
          fromPos: fPos,
          toPos: tPos,
          distance: dist,
        });
      }
    } else if (fPos && !tPos) {
      if (fPos.isBarre) barreChanges++;
      totalDistance += 0.7;
      fingerDetails.push({
        finger,
        action: 'lift',
        actionKey: 'lift',
        actionLabel: '抬起放松',
        fromPos: fPos,
        toPos: null,
        distance: 0.7,
      });
    } else if (!fPos && tPos) {
      if (tPos.isBarre) barreChanges++;
      totalDistance += 0.9;
      fingerDetails.push({
        finger,
        action: 'place',
        actionKey: 'place',
        actionLabel: '落指按弦',
        fromPos: null,
        toPos: tPos,
        distance: 0.9,
      });
    }
  }

  const crossedSet = detectCrossOvers(fingerDetails);
  const hasCrossOver = crossedSet.size > 0;
  for (const d of fingerDetails) {
    if (crossedSet.has(d.finger)) {
      d.isCrossed = true;
      d.actionKey = 'cross';
      d.actionLabel = '交叉换弦';
    }
  }

  // Check if all active fingers perform a clean parallel slide (e.g. C#m7 -> Badd4 or G thumb -> C thumb)
  const isParallelSlide =
    slideCount >= 2 &&
    jumpCount === 0 &&
    !hasCrossOver &&
    fingerDetails
      .filter((d) => d.action === 'slide')
      .every((d, _, arr) => d.toPos!.fret - d.fromPos!.fret === arr[0].toPos!.fret - arr[0].fromPos!.fret);

  // Calibrated 0..100 ergonomic score
  let rawScore = 82;
  rawScore += anchorCount * 9;
  rawScore += isParallelSlide ? 14 : slideCount * 2;
  rawScore -= totalDistance * (isParallelSlide ? 1.8 : 4.6);
  rawScore -= jumpCount * 4.5;
  rawScore -= barreChanges * 5.5;
  if (hasCrossOver) rawScore -= 18;

  // Same voicing -> 100
  if (fromVoicing.id === toVoicing.id) {
    rawScore = 100;
  }

  const score = Math.max(15, Math.min(100, Math.round(rawScore)));
  const coachTip = buildCoachTip({
    anchorCount,
    slideCount,
    jumpCount,
    hasCrossOver,
    isParallelSlide,
    barreChanges,
    fingerDetails,
  });

  return {
    score,
    anchorCount,
    slideCount,
    jumpCount,
    totalDistance: Number(totalDistance.toFixed(1)),
    hasCrossOver,
    isParallelSlide,
    barreChanges,
    coachTip,
    fingerDetails,
  };
}

function buildCoachTip(params: {
  anchorCount: number;
  slideCount: number;
  jumpCount: number;
  hasCrossOver: boolean;
  isParallelSlide: boolean;
  barreChanges: number;
  fingerDetails: FingerTransitionDetail[];
}): string {
  const { anchorCount, slideCount, hasCrossOver, isParallelSlide, barreChanges, fingerDetails } =
    params;

  if (hasCrossOver) {
    const names = fingerDetails
      .filter((d) => d.isCrossed)
      .map((d) => FINGER_DISPLAY_NAME[d.finger])
      .join('与');
    return `注意：${names}发生换弦交叉，容易绊手拖拍！建议切换备用指法变体，或在换指前提前 1/8 拍松压预备。`;
  }

  if (isParallelSlide) {
    const delta =
      fingerDetails.find((d) => d.action === 'slide')!.toPos!.fret -
      fingerDetails.find((d) => d.action === 'slide')!.fromPos!.fret;
    const dir = delta > 0 ? `向高把位滑移 +${delta} 品` : `向低把位滑移 ${delta} 品`;
    return `极佳的平行滑移手型！保持整体指架不变，轻微卸力贴弦${dir}即可一步到位。`;
  }

  if (anchorCount >= 2) {
    const anchors = fingerDetails
      .filter((d) => d.action === 'anchor')
      .map((d) => FINGER_DISPLAY_NAME[d.finger])
      .join('、');
    return `拥有 ${anchorCount} 个黄金锚点（${anchors}）！全程死死贴弦做支点，其余手指就近轻落，零顿挫完成过渡。`;
  }

  if (anchorCount === 1) {
    const anchor = fingerDetails.find((d) => d.action === 'anchor')!;
    const sNum = stringIdxToNumber(anchor.toPos!.stringIdx);
    return `牢牢锁住 ${FINGER_DISPLAY_NAME[anchor.finger]}（${sNum}弦${anchor.toPos!.fret}品）作为旋转支点，以它为轴带动其余手指落位。`;
  }

  if (slideCount >= 1) {
    const slider = fingerDetails.find((d) => d.action === 'slide')!;
    const sNum = stringIdxToNumber(slider.toPos!.stringIdx);
    return `利用 ${FINGER_DISPLAY_NAME[slider.finger]} 沿 ${sNum} 弦从 ${slider.fromPos!.fret} 品滑至 ${slider.toPos!.fret} 品作为导轨，可大幅提高换把精准度。`;
  }

  if (barreChanges > 0) {
    return `此段涉及横按切换，先确定食指横按品格或拇指支点，让低音根音先落地再顺带压实高音弦。`;
  }

  return `无共享锚点，练习时将目标和弦想象成一个整体手型，在空中预先摆好指距后同时垂直落弦。`;
}

export interface CircularDPOptimizationResult {
  optimalVoicings: number[];
  currentAvgScore: number;
  optimalAvgScore: number;
  currentTransitions: TransitionAnalysis[];
  optimalTransitions: TransitionAnalysis[];
  alreadyOptimal: boolean;
}

/**
 * Circular Dynamic Programming (环形 DP) over a chord progression loop.
 * Optimizes sum of all adjacent transitions INCLUDING wrap-around (last -> first).
 * Supports 3 ergonomic/musical strategies: 'smooth' | 'beginner' (no-barre preference) | 'voiceLeading'.
 */
export function optimizeProgressionCircularDP(
  slots: ProgressionSlot[],
  strategy: VoicingStrategy = 'smooth'
): CircularDPOptimizationResult {
  const n = slots.length;
  if (n === 0) {
    return {
      optimalVoicings: [],
      currentAvgScore: 100,
      optimalAvgScore: 100,
      currentTransitions: [],
      optimalTransitions: [],
      alreadyOptimal: true,
    };
  }

  const voicingLists = slots.map((s) => CHORD_DB[s.chordId]?.voicings ?? []);

  if (n === 1) {
    const idx = Math.min(slots[0].voicingIdx, Math.max(0, voicingLists[0].length - 1));
    return {
      optimalVoicings: [idx],
      currentAvgScore: 100,
      optimalAvgScore: 100,
      currentTransitions: [],
      optimalTransitions: [],
      alreadyOptimal: true,
    };
  }

  // Evaluate current selection (including circular wrap last -> 0)
  const currentTransitions: TransitionAnalysis[] = [];
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const fromV = voicingLists[i][slots[i].voicingIdx] ?? voicingLists[i][0];
    const toV = voicingLists[next][slots[next].voicingIdx] ?? voicingLists[next][0];
    currentTransitions.push(analyzeTransition(fromV, toV));
  }
  const currentAvgScore = Math.round(
    currentTransitions.reduce((acc, t) => acc + t.score, 0) / currentTransitions.length
  );

  // Strategy-aware ergonomic & musical tie-breaker
  const voicingComfortBonus = (v: ChordVoicing): number => {
    let bonus = 0;
    const hasFullBarre = Boolean(v.barres && v.barres.some((b) => b.toString - b.fromString >= 4));
    const hasSmallBarre = Boolean(v.barres && v.barres.length > 0 && !hasFullBarre);
    const maxFret = Math.max(0, ...v.frets.filter((f): f is number => f !== null));
    const openCount = v.frets.filter((f) => f === 0).length;

    if (strategy === 'beginner') {
      if (hasFullBarre) bonus -= 24;
      else if (hasSmallBarre) bonus -= 4;
      else bonus += 8;
      bonus += openCount * 2.2;
      if (maxFret <= 4) bonus += 5;
      else if (maxFret >= 7) bonus -= 10;
      return bonus;
    }

    if (!hasFullBarre) bonus += 1.2;
    if (v.tags?.includes('顺滑')) bonus += 0.8;
    if (maxFret <= 5) bonus += 0.6;
    return bonus;
  };

  const getTopMidi = (v: ChordVoicing): number => {
    const midis = getVoicingMidis(v, 0);
    if (midis.length === 0) return 60;
    return Math.max(...midis.map((m) => m.midi));
  };

  // Precompute pairwise score matrices M[i][u][v] for edge i -> (i+1)%n
  const edgeScore: number[][][] = [];
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const mat: number[][] = [];
    for (let u = 0; u < voicingLists[i].length; u++) {
      const row: number[] = [];
      const topU = strategy === 'voiceLeading' ? getTopMidi(voicingLists[i][u]) : 0;
      for (let v = 0; v < voicingLists[next].length; v++) {
        const analysis = analyzeTransition(voicingLists[i][u], voicingLists[next][v]);
        const comfortWeight = strategy === 'beginner' ? 1.0 : 0.35;
        let voiceLeadAdjust = 0;
        if (strategy === 'voiceLeading') {
          const topV = getTopMidi(voicingLists[next][v]);
          const melodyLeap = Math.abs(topV - topU);
          // Reward stepwise top-note voice leading (0..2 semitones), penalize large jumps
          voiceLeadAdjust = melodyLeap <= 2 ? 12 - melodyLeap * 2 : -melodyLeap * 2.4;
        }
        row.push(
          analysis.score + voicingComfortBonus(voicingLists[next][v]) * comfortWeight + voiceLeadAdjust
        );
      }
      mat.push(row);
    }
    edgeScore.push(mat);
  }

  // Circular DP: fix start voicing v0 at slot 0, DP through 1..n-1, close loop (n-1) -> v0
  let bestTotal = -Infinity;
  let bestPath: number[] = slots.map((s) => s.voicingIdx);

  for (let v0 = 0; v0 < voicingLists[0].length; v0++) {
    const dp: number[][] = Array.from({ length: n }, (_, i) =>
      new Array<number>(voicingLists[i].length).fill(-Infinity)
    );
    const parent: number[][] = Array.from({ length: n }, (_, i) =>
      new Array<number>(voicingLists[i].length).fill(0)
    );

    dp[0][v0] = voicingComfortBonus(voicingLists[0][v0]) * 0.35;

    for (let i = 1; i < n; i++) {
      for (let cur = 0; cur < voicingLists[i].length; cur++) {
        let bestPrevScore = -Infinity;
        let bestPrev = 0;
        for (let prev = 0; prev < voicingLists[i - 1].length; prev++) {
          const cand = dp[i - 1][prev] + edgeScore[i - 1][prev][cur];
          if (cand > bestPrevScore) {
            bestPrevScore = cand;
            bestPrev = prev;
          }
        }
        dp[i][cur] = bestPrevScore;
        parent[i][cur] = bestPrev;
      }
    }

    // Close the cycle back to v0
    for (let last = 0; last < voicingLists[n - 1].length; last++) {
      const total = dp[n - 1][last] + edgeScore[n - 1][last][v0];
      if (total > bestTotal) {
        bestTotal = total;
        const path = new Array<number>(n);
        let cur = last;
        for (let i = n - 1; i >= 0; i--) {
          path[i] = cur;
          cur = parent[i][cur];
        }
        bestPath = path;
      }
    }
  }

  const optimalTransitions: TransitionAnalysis[] = [];
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const fromV = voicingLists[i][bestPath[i]] ?? voicingLists[i][0];
    const toV = voicingLists[next][bestPath[next]] ?? voicingLists[next][0];
    optimalTransitions.push(analyzeTransition(fromV, toV));
  }
  const optimalAvgScore = Math.round(
    optimalTransitions.reduce((acc, t) => acc + t.score, 0) / optimalTransitions.length
  );

  const alreadyOptimal =
    slots.every((s, idx) => s.voicingIdx === bestPath[idx]) ||
    (strategy === 'smooth' && currentAvgScore >= optimalAvgScore);

  return {
    optimalVoicings: bestPath,
    currentAvgScore,
    optimalAvgScore,
    currentTransitions,
    optimalTransitions,
    alreadyOptimal,
  };
}

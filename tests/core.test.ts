import test from 'node:test';
import assert from 'node:assert/strict';

import { computeCalibrationRatio } from '../src/engine/audioEngine.ts';
import { identifyChordFromFrets, registerCustomChordInDb } from '../src/engine/chordIdentifier.ts';
import { optimizeProgressionCircularDP } from '../src/engine/kinematics.ts';
import {
  buildHalfBarTimeline,
  computeSwungStepDuration,
} from '../src/engine/practiceHelpers.ts';
import { decodeShareHash, encodeShareHash } from '../src/engine/shareCodec.ts';
import { recommendCapoPlans } from '../src/engine/capoOptimizer.ts';
import { CONCERT_KEYS_24 } from '../src/data/keysAndModes.ts';
import { CHORD_DB } from '../src/data/chords.ts';

test('Karplus-Strong phase-delay pitch calibration stays within < 0.1 cents across full fretboard', () => {
  for (const sr of [44100, 48000]) {
    for (const midi of [40, 52, 64, 76, 84]) {
      const res = computeCalibrationRatio(midi, sr, 0.52);
      const actualFreq = res.naturalFreq * res.playbackRate;
      const centsError = Math.abs(1200 * Math.log2(actualFreq / res.targetFreq));
      assert.ok(
        centsError < 0.1,
        `Expected <0.1 cents error for MIDI ${midi} @ ${sr}Hz, got ${centsError}`
      );
    }
  }
});

test('identifyChordFromFrets accurately recognizes standard, 7th, add9, and slash chords', () => {
  // Open C: [x, 3, 2, 0, 1, 0]
  const cMatches = identifyChordFromFrets([null, 3, 2, 0, 1, 0]);
  assert.equal(cMatches[0]?.name, 'C');

  // Open Dm7: [x, x, 0, 2, 1, 1]
  const dm7Matches = identifyChordFromFrets([null, null, 0, 2, 1, 1]);
  assert.equal(dm7Matches[0]?.name, 'Dm7');

  // G/B: [x, 2, 0, 0, 3, 3]
  const gbMatches = identifyChordFromFrets([null, 2, 0, 0, 3, 3]);
  assert.equal(gbMatches[0]?.name, 'G/B');

  // Cadd9: [x, 3, 2, 0, 3, 0]
  const cadd9Matches = identifyChordFromFrets([null, 3, 2, 0, 3, 0]);
  assert.equal(cadd9Matches[0]?.name, 'Cadd9');
});

test('Circular DP beginner strategy avoids full-barre F when easy open/mini voicing exists', () => {
  const slots = [
    { uid: '1', chordId: 'C', voicingIdx: 0 },
    { uid: '2', chordId: 'G', voicingIdx: 0 },
    { uid: '3', chordId: 'Am', voicingIdx: 0 },
    { uid: '4', chordId: 'F', voicingIdx: 0 },
  ];

  const beginnerRes = optimizeProgressionCircularDP(slots, 'beginner');
  const fVoicing = CHORD_DB.F.voicings[beginnerRes.optimalVoicings[3]];
  const hasFullBarre = Boolean(
    fVoicing.barres && fVoicing.barres.some((b) => b.toString - b.fromString >= 4)
  );
  assert.equal(hasFullBarre, false, `Expected beginner strategy to avoid full-barre F, got ${fVoicing.id}`);

  const vlRes = optimizeProgressionCircularDP(slots, 'voiceLeading');
  assert.equal(vlRes.optimalVoicings.length, 4);
});

test('buildHalfBarTimeline correctly expands mixed full-bar and half-bar slots', () => {
  const tl = buildHalfBarTimeline([
    { durationBars: 1 },
    { durationBars: 0.5 },
    { durationBars: 0.5 },
    { durationBars: 1 },
  ]);
  assert.deepEqual(tl, [0, 0, 1, 2, 3, 3]);
});

test('computeSwungStepDuration strictly conserves total beat duration for all swing ratios', () => {
  const base = 0.25;
  for (const ratio of [0.5, 0.58, 0.66]) {
    const even = computeSwungStepDuration(0, base, ratio, false);
    const odd = computeSwungStepDuration(1, base, ratio, false);
    assert.ok(Math.abs(even + odd - base * 2) < 1e-9);
    if (ratio > 0.5) {
      assert.ok(even > odd);
    }
  }
  // Compound 6/8 stays straight
  assert.equal(computeSwungStepDuration(0, base, 0.66, true), base);
});

test('URL share codec round-trips progression, half-bar durations, and inline custom chords', () => {
  const reg = registerCustomChordInDb({
    id: 'test-add9',
    name: 'Em9-Test',
    rootPc: 4,
    quality: 'min7',
    frets: [0, 2, 0, 0, 0, 2],
    createdAt: 1,
  });

  const hash = encodeShareHash({
    tab: 'progression',
    keyId: 'G',
    capoFret: 2,
    bpm: 96,
    patternId: 'folk-universal',
    slots: [
      { uid: 'a', chordId: 'G', voicingIdx: 0, durationBars: 1 },
      { uid: 'b', chordId: reg.chordId, voicingIdx: reg.voicingIdx, durationBars: 0.5 },
      { uid: 'c', chordId: 'C', voicingIdx: 0, durationBars: 0.5 },
    ],
  });

  assert.ok(hash.startsWith('#gs='));
  const decoded = decodeShareHash(hash);
  assert.ok(decoded);
  assert.equal(decoded.keyId, 'G');
  assert.equal(decoded.capo, 2);
  assert.equal(decoded.bpm, 96);
  assert.equal(decoded.slots.length, 3);
  assert.equal(decoded.slots[1][2], 0.5);
  assert.ok(decoded.customChords && decoded.customChords.length === 1);
  assert.equal(decoded.customChords[0].name, 'Em9-Test');
});

test('recommendCapoPlans returns top 4 sorted recommendations for hard key Bb', () => {
  const bb = CONCERT_KEYS_24.find((k) => k.id === 'Bb');
  assert.ok(bb);
  const plans = recommendCapoPlans(bb);
  assert.equal(plans.length, 4);
  assert.ok(plans[0].score >= plans[1].score);
  assert.ok(plans[0].capoFret >= 1 && plans[0].capoFret <= 5);
});

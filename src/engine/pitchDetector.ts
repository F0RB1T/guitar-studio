import { NOTE_NAMES_SHARP } from '../data/musicTheory';

export interface PitchReading {
  freq: number;
  midi: number;
  nearestMidi: number;
  pc: number;
  noteName: string;
  octave: number;
  cents: number;
  clarity: number;
}

export interface TuningPreset {
  id: string;
  name: string;
  /** 6 strings from 6th (low) to 1st (high) */
  strings: { stringNum: number; label: string; midi: number }[];
}

export const TUNING_PRESETS: TuningPreset[] = [
  {
    id: 'standard',
    name: 'Standard (E A D G B E)',
    strings: [
      { stringNum: 6, label: 'E2', midi: 40 },
      { stringNum: 5, label: 'A2', midi: 45 },
      { stringNum: 4, label: 'D3', midi: 50 },
      { stringNum: 3, label: 'G3', midi: 55 },
      { stringNum: 2, label: 'B3', midi: 59 },
      { stringNum: 1, label: 'E4', midi: 64 },
    ],
  },
  {
    id: 'eb',
    name: 'Eb Standard (Half-Step Down)',
    strings: [
      { stringNum: 6, label: 'Eb2', midi: 39 },
      { stringNum: 5, label: 'Ab2', midi: 44 },
      { stringNum: 4, label: 'Db3', midi: 49 },
      { stringNum: 3, label: 'Gb3', midi: 54 },
      { stringNum: 2, label: 'Bb3', midi: 58 },
      { stringNum: 1, label: 'Eb4', midi: 63 },
    ],
  },
  {
    id: 'drop-d',
    name: 'Drop D (D A D G B E)',
    strings: [
      { stringNum: 6, label: 'D2', midi: 38 },
      { stringNum: 5, label: 'A2', midi: 45 },
      { stringNum: 4, label: 'D3', midi: 50 },
      { stringNum: 3, label: 'G3', midi: 55 },
      { stringNum: 2, label: 'B3', midi: 59 },
      { stringNum: 1, label: 'E4', midi: 64 },
    ],
  },
  {
    id: 'dadgad',
    name: 'DADGAD (Celtic)',
    strings: [
      { stringNum: 6, label: 'D2', midi: 38 },
      { stringNum: 5, label: 'A2', midi: 45 },
      { stringNum: 4, label: 'D3', midi: 50 },
      { stringNum: 3, label: 'G3', midi: 55 },
      { stringNum: 2, label: 'A3', midi: 57 },
      { stringNum: 1, label: 'D4', midi: 62 },
    ],
  },
  {
    id: 'open-g',
    name: 'Open G (D G D G B D)',
    strings: [
      { stringNum: 6, label: 'D2', midi: 38 },
      { stringNum: 5, label: 'G2', midi: 43 },
      { stringNum: 4, label: 'D3', midi: 50 },
      { stringNum: 3, label: 'G3', midi: 55 },
      { stringNum: 2, label: 'B3', midi: 59 },
      { stringNum: 1, label: 'D4', midi: 62 },
    ],
  },
  {
    id: 'open-d',
    name: 'Open D (D A D F# A D)',
    strings: [
      { stringNum: 6, label: 'D2', midi: 38 },
      { stringNum: 5, label: 'A2', midi: 45 },
      { stringNum: 4, label: 'D3', midi: 50 },
      { stringNum: 3, label: 'F#3', midi: 54 },
      { stringNum: 2, label: 'A3', midi: 57 },
      { stringNum: 1, label: 'D4', midi: 62 },
    ],
  },
];

/**
 * Pure-TS YIN fundamental frequency detector (CMNDF + parabolic interpolation).
 * Reliably detects guitar fundamentals from low C2 (~65 Hz) up to ~1100 Hz without octave errors.
 */
export function detectPitchYin(
  buffer: Float32Array,
  sampleRate: number,
  a4Freq = 440
): PitchReading | null {
  const n = buffer.length;
  let rms = 0;
  for (let i = 0; i < n; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / n);
  if (rms < 0.009) return null;

  const minFreq = 65;
  const maxFreq = 1100;
  const maxTau = Math.min(Math.floor(n / 2), Math.floor(sampleRate / minFreq));
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  if (maxTau <= minTau + 2) return null;

  const diff = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    const limit = n - maxTau;
    for (let i = 0; i < limit; i++) {
      const d = buffer[i] - buffer[i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
  }

  // Cumulative mean normalized difference function (CMNDF)
  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  const threshold = 0.14;
  let tauEstimate = -1;
  for (let tau = minTau; tau < maxTau; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 < maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      tauEstimate = tau;
      break;
    }
  }

  if (tauEstimate === -1) return null;

  // Parabolic interpolation around tauEstimate
  let betterTau = tauEstimate;
  if (tauEstimate > 1 && tauEstimate < maxTau) {
    const s0 = cmndf[tauEstimate - 1];
    const s1 = cmndf[tauEstimate];
    const s2 = cmndf[tauEstimate + 1];
    const denom = 2 * s1 - s2 - s0;
    if (Math.abs(denom) > 1e-6) {
      betterTau = tauEstimate + (s2 - s0) / (2 * denom);
    }
  }

  const freq = sampleRate / betterTau;
  if (!Number.isFinite(freq) || freq < minFreq || freq > maxFreq) return null;

  const midi = 69 + 12 * Math.log2(freq / a4Freq);
  const nearestMidi = Math.round(midi);
  const cents = Math.round((midi - nearestMidi) * 100);
  const pc = ((nearestMidi % 12) + 12) % 12;
  const noteName = NOTE_NAMES_SHARP[pc];
  const octave = Math.floor(nearestMidi / 12) - 1;
  const clarity = Math.max(0, Math.min(1, 1 - cmndf[tauEstimate]));

  return {
    freq,
    midi,
    nearestMidi,
    pc,
    noteName,
    octave,
    cents,
    clarity,
  };
}

/**
 * Reusable microphone pitch monitor with 3-frame median smoothing and clean track teardown.
 */
export class MicPitchMonitor {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private rafId: number | null = null;
  private buffer: Float32Array<ArrayBuffer> | null = null;
  private recentFreqs: number[] = [];
  private a4Freq = 440;
  private running = false;

  public setA4(freq: number): void {
    this.a4Freq = Math.max(430, Math.min(450, freq));
  }

  public async start(
    onReading: (reading: PitchReading | null) => void
  ): Promise<'ok' | 'unsupported' | 'denied'> {
    this.stop();
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      return 'unsupported';
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false,
        },
      });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0;
      source.connect(analyser);

      this.stream = stream;
      this.ctx = ctx;
      this.analyser = analyser;
      this.buffer = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      this.recentFreqs = [];
      this.running = true;

      let lastTick = 0;
      const poll = (ts: number) => {
        if (!this.running || !this.analyser || !this.buffer || !this.ctx) return;
        if (ts - lastTick >= 33) {
          lastTick = ts;
          this.analyser.getFloatTimeDomainData(this.buffer);
          const raw = detectPitchYin(this.buffer, this.ctx.sampleRate, this.a4Freq);
          if (!raw) {
            this.recentFreqs = [];
            onReading(null);
          } else {
            this.recentFreqs.push(raw.freq);
            if (this.recentFreqs.length > 3) this.recentFreqs.shift();
            const sorted = [...this.recentFreqs].sort((a, b) => a - b);
            const medFreq = sorted[Math.floor(sorted.length / 2)];
            const midi = 69 + 12 * Math.log2(medFreq / this.a4Freq);
            const nearestMidi = Math.round(midi);
            const cents = Math.round((midi - nearestMidi) * 100);
            const pc = ((nearestMidi % 12) + 12) % 12;
            onReading({
              freq: medFreq,
              midi,
              nearestMidi,
              pc,
              noteName: NOTE_NAMES_SHARP[pc],
              octave: Math.floor(nearestMidi / 12) - 1,
              cents,
              clarity: raw.clarity,
            });
          }
        }
        this.rafId = window.requestAnimationFrame(poll);
      };

      this.rafId = window.requestAnimationFrame(poll);
      return 'ok';
    } catch {
      this.stop();
      return 'denied';
    }
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((tr) => tr.stop());
      this.stream = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.analyser = null;
    this.buffer = null;
    this.recentFreqs = [];
  }
}

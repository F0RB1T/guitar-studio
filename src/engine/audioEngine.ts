import type { AudioMixerPrefs, ChordVoicing, GuitarTone } from '../types';
import {
  fretToMidi,
  getBassStringIdx,
  getVoicingMidis,
  midiToFreq,
  stringNumberToIdx,
} from '../data/musicTheory';

const STORAGE_KEY_AUDIO_PREFS = 'guitar-studio:audio-prefs:v1';

const DEFAULT_AUDIO_PREFS: AudioMixerPrefs = {
  masterVolume: 0.82,
  masterMuted: false,
  guitarVolume: 1.0,
  clickVolume: 0.88,
  padVolume: 0.82,
  reverbEnabled: true,
  tone: 'steel',
  tuningOffset: 0,
};

function loadAudioPrefs(): AudioMixerPrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_PREFS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_AUDIO_PREFS);
    if (!raw) return { ...DEFAULT_AUDIO_PREFS };
    const p = JSON.parse(raw) as Partial<AudioMixerPrefs>;
    return {
      masterVolume: typeof p.masterVolume === 'number' ? Math.max(0, Math.min(1, p.masterVolume)) : DEFAULT_AUDIO_PREFS.masterVolume,
      masterMuted: typeof p.masterMuted === 'boolean' ? p.masterMuted : DEFAULT_AUDIO_PREFS.masterMuted,
      guitarVolume: typeof p.guitarVolume === 'number' ? Math.max(0, Math.min(1.2, p.guitarVolume)) : DEFAULT_AUDIO_PREFS.guitarVolume,
      clickVolume: typeof p.clickVolume === 'number' ? Math.max(0, Math.min(1.2, p.clickVolume)) : DEFAULT_AUDIO_PREFS.clickVolume,
      padVolume: typeof p.padVolume === 'number' ? Math.max(0, Math.min(1.2, p.padVolume)) : DEFAULT_AUDIO_PREFS.padVolume,
      reverbEnabled: typeof p.reverbEnabled === 'boolean' ? p.reverbEnabled : DEFAULT_AUDIO_PREFS.reverbEnabled,
      tone: p.tone === 'steel' || p.tone === 'nylon' || p.tone === 'clean' ? p.tone : DEFAULT_AUDIO_PREFS.tone,
      tuningOffset: p.tuningOffset === 0 || p.tuningOffset === -1 || p.tuningOffset === -2 ? p.tuningOffset : DEFAULT_AUDIO_PREFS.tuningOffset,
    };
  } catch {
    return { ...DEFAULT_AUDIO_PREFS };
  }
}

function saveAudioPrefs(prefs: AudioMixerPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_AUDIO_PREFS, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

interface ToneProfileParams {
  exciteAlpha: number;
  blend: number;
  decayLow: number;
  decayMid: number;
  decayHigh: number;
  peakFreq: number;
  peakGainDb: number;
  peakQ: number;
  lpStart: number;
  lpEnd: number;
  hpFreq: number;
}

function getToneProfile(tone: GuitarTone, bright: boolean): ToneProfileParams {
  if (tone === 'nylon') {
    return {
      exciteAlpha: bright ? 0.36 : 0.24,
      blend: bright ? 0.40 : 0.32,
      decayLow: 0.9964,
      decayMid: 0.9950,
      decayHigh: 0.9930,
      peakFreq: 185,
      peakGainDb: 4.5,
      peakQ: 1.2,
      lpStart: bright ? 2800 : 2100,
      lpEnd: 780,
      hpFreq: 68,
    };
  }
  if (tone === 'clean') {
    return {
      exciteAlpha: bright ? 0.80 : 0.64,
      blend: bright ? 0.64 : 0.56,
      decayLow: 0.9975,
      decayMid: 0.9966,
      decayHigh: 0.9952,
      peakFreq: 2350,
      peakGainDb: 3.2,
      peakQ: 1.5,
      lpStart: bright ? 6200 : 4800,
      lpEnd: 2100,
      hpFreq: 90,
    };
  }
  // 'steel' acoustic default
  return {
    exciteAlpha: bright ? 0.68 : 0.48,
    blend: bright ? 0.56 : 0.49,
    decayLow: 0.9970,
    decayMid: 0.9958,
    decayHigh: 0.9942,
    peakFreq: 205,
    peakGainDb: 3.5,
    peakQ: 1.3,
    lpStart: bright ? 5000 : 3600,
    lpEnd: 1200,
    hpFreq: 72,
  };
}

/**
 * Pure calibration math helper (exported for unit test verification).
 * Compensates for integer period rounding AND the `(1 - blend)` sample phase delay of the KS lowpass filter.
 */
export function computeCalibrationRatio(
  midi: number,
  sampleRate: number,
  blend: number
): { period: number; naturalFreq: number; targetFreq: number; playbackRate: number } {
  const targetFreq = midiToFreq(midi);
  const phaseDelay = 1 - blend;
  const period = Math.max(2, Math.round(sampleRate / targetFreq - phaseDelay));
  const effectivePeriod = period + phaseDelay;
  const naturalFreq = sampleRate / effectivePeriod;
  const playbackRate = targetFreq / naturalFreq;
  return { period, naturalFreq, targetFreq, playbackRate };
}

interface CachedPluck {
  buffer: AudioBuffer;
  playbackRate: number;
}

interface ActiveVoiceEntry {
  gain: GainNode;
  stopAt: number;
}

/**
 * Pure Web Audio API Guitar & Practice Synthesizer (Zero external audio assets).
 * Features phase-calibrated Karplus-Strong physical modeling (Steel / Nylon / Clean Electric),
 * per-string voice stealing & palm choke, stereo string spread, algorithmic wooden room reverb,
 * studio metronome, and ambient drone pad.
 */
class GuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private guitarBus: GainNode | null = null;
  private clickBus: GainNode | null = null;
  private padBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private pluckBufferCache = new Map<string, CachedPluck>();
  private activeVoices = new Map<number, ActiveVoiceEntry[]>();

  private prefs: AudioMixerPrefs = loadAudioPrefs();
  private listeners = new Set<(prefs: AudioMixerPrefs) => void>();

  // Ambient Drone Pad nodes
  private droneNodes: {
    oscs: OscillatorNode[];
    lfo: OscillatorNode;
    padGain: GainNode;
    filter: BiquadFilterNode;
  } | null = null;
  private droneActive = false;

  public getPrefs(): AudioMixerPrefs {
    return { ...this.prefs };
  }

  public subscribe(listener: (prefs: AudioMixerPrefs) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public updatePrefs(partial: Partial<AudioMixerPrefs>): void {
    this.prefs = { ...this.prefs, ...partial };
    saveAudioPrefs(this.prefs);
    this.applyBusGains();
    const snap = this.getPrefs();
    this.listeners.forEach((fn) => fn(snap));
  }

  private applyBusGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.masterGain) {
      const target = this.prefs.masterMuted ? 0 : this.prefs.masterVolume * 0.9;
      this.masterGain.gain.setTargetAtTime(target, now, 0.015);
    }
    if (this.guitarBus) {
      this.guitarBus.gain.setTargetAtTime(this.prefs.guitarVolume, now, 0.015);
    }
    if (this.clickBus) {
      this.clickBus.gain.setTargetAtTime(this.prefs.clickVolume, now, 0.015);
    }
    if (this.padBus) {
      this.padBus.gain.setTargetAtTime(this.prefs.padVolume, now, 0.02);
    }
    if (this.reverbSend) {
      this.reverbSend.gain.setTargetAtTime(this.prefs.reverbEnabled ? 0.15 : 0, now, 0.02);
    }
  }

  private buildRoomImpulse(ctx: AudioContext): AudioBuffer {
    const duration = 0.55;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 2.8);
        const noise = (Math.random() * 2 - 1) * env;
        // Warm wooden room lowpass smoothing
        lp = lp + 0.24 * (noise - lp);
        data[i] = lp * (ch === 0 ? 0.85 : 0.82);
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -13;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 3.8;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.16;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.prefs.masterMuted ? 0 : this.prefs.masterVolume * 0.9;

      this.guitarBus = this.ctx.createGain();
      this.guitarBus.gain.value = this.prefs.guitarVolume;

      this.clickBus = this.ctx.createGain();
      this.clickBus.gain.value = this.prefs.clickVolume;

      this.padBus = this.ctx.createGain();
      this.padBus.gain.value = this.prefs.padVolume;

      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = this.prefs.reverbEnabled ? 0.15 : 0;

      const convolver = this.ctx.createConvolver();
      convolver.buffer = this.buildRoomImpulse(this.ctx);

      // Dry paths
      this.guitarBus.connect(this.compressor);
      this.padBus.connect(this.compressor);
      this.clickBus.connect(this.compressor);

      // Warm room reverb send (guitar + pad only; clicks stay dry and crisp)
      this.guitarBus.connect(this.reverbSend);
      this.padBus.connect(this.reverbSend);
      this.reverbSend.connect(convolver);
      convolver.connect(this.compressor);

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /** Ensure Web Audio context is initialized & resumed (for precision lookahead schedulers) */
  public ensureReady(): AudioContext | null {
    return this.ensureContext();
  }

  /** Current Web Audio clock timestamp in seconds */
  public getCurrentTime(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  /** Synthesize an authentic phase-calibrated Karplus-Strong plucked guitar string */
  private getPluckBuffer(
    ctx: AudioContext,
    midi: number,
    tone: GuitarTone,
    bright = false
  ): CachedPluck {
    const cacheKey = `${midi}:${tone}:${bright ? 'b' : 'w'}:${ctx.sampleRate}`;
    const existing = this.pluckBufferCache.get(cacheKey);
    if (existing) return existing;

    const sampleRate = ctx.sampleRate;
    const durationSec = midi < 50 ? 2.15 : 1.8;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const prof = getToneProfile(tone, bright);
    const { period, playbackRate } = computeCalibrationRatio(midi, sampleRate, prof.blend);

    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const data = buffer.getChannelData(0);

    // Filtered noise burst excitation (simulates pick/finger pluck)
    let lpState = 0;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      lpState = lpState + prof.exciteAlpha * (white - lpState);
      const shape = Math.sin((Math.PI * i) / period);
      const rawMix = tone === 'nylon' ? 0.08 : tone === 'clean' ? 0.30 : 0.20;
      data[i] = (lpState * (1 - rawMix) + white * rawMix) * (0.62 + 0.38 * shape);
    }

    // Damped delay-line Karplus-Strong feedback loop
    const decay = midi < 52 ? prof.decayLow : midi < 64 ? prof.decayMid : prof.decayHigh;
    const blend = prof.blend;
    for (let i = period; i < totalSamples; i++) {
      const prev1 = data[i - period];
      const prev2 = data[i - period - 1] ?? prev1;
      data[i] = decay * (blend * prev1 + (1 - blend) * prev2);
    }

    // Gentle fade-out at tail to prevent click
    const fadeSamples = Math.floor(sampleRate * 0.08);
    for (let i = 0; i < fadeSamples; i++) {
      const idx = totalSamples - fadeSamples + i;
      data[idx] *= 1 - i / fadeSamples;
    }

    if (this.pluckBufferCache.size > 220) {
      const firstKey = this.pluckBufferCache.keys().next().value;
      if (firstKey) this.pluckBufferCache.delete(firstKey);
    }
    const entry: CachedPluck = { buffer, playbackRate };
    this.pluckBufferCache.set(cacheKey, entry);
    return entry;
  }

  /** Smoothly choke any ringing voices on a specific string at `atTime` */
  private chokeString(stringIdx: number, atTime: number, releaseTc = 0.006): void {
    const list = this.activeVoices.get(stringIdx);
    if (!list || list.length === 0) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    const kept: ActiveVoiceEntry[] = [];
    for (const v of list) {
      if (v.stopAt <= now) continue;
      if (v.stopAt > atTime) {
        try {
          v.gain.gain.cancelScheduledValues(atTime);
          v.gain.gain.setTargetAtTime(0.0001, atTime, releaseTc);
          v.stopAt = atTime + releaseTc * 5;
        } catch {
          // Ignore already completed nodes
        }
      }
      if (v.stopAt > now) kept.push(v);
    }
    if (kept.length > 0) {
      this.activeVoices.set(stringIdx, kept);
    } else {
      this.activeVoices.delete(stringIdx);
    }
  }

  /** Immediately damp all ringing guitar strings (e.g., palm mute / percussive chuck ×) */
  public chokeAllStrings(startAt?: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = Math.max(ctx.currentTime, startAt ?? ctx.currentTime);
    for (const sIdx of Array.from(this.activeVoices.keys())) {
      this.chokeString(sIdx, t, 0.007);
    }
  }

  /** Play a single guitar note at a scheduled time offset or exact AudioContext timestamp */
  public playMidiNote(
    midi: number,
    options?: {
      delaySec?: number;
      startAt?: number;
      gain?: number;
      bright?: boolean;
      stringIdx?: number;
      ignoreTuningOffset?: boolean;
    }
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.guitarBus) return;

    const delaySec = options?.delaySec ?? 0;
    const gainVal = options?.gain ?? 0.36;
    const startAt = Math.max(ctx.currentTime, options?.startAt ?? ctx.currentTime) + delaySec;
    const effMidi = options?.ignoreTuningOffset ? midi : midi + this.prefs.tuningOffset;
    const tone = this.prefs.tone;
    const bright = options?.bright ?? false;
    const prof = getToneProfile(tone, bright);

    // Choke any existing note ringing on the same string
    if (typeof options?.stringIdx === 'number' && options.stringIdx >= 0 && options.stringIdx <= 5) {
      this.chokeString(options.stringIdx, startAt, 0.006);
    }

    const { buffer, playbackRate } = this.getPluckBuffer(ctx, effMidi, tone, bright);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(playbackRate, startAt);

    // Highpass to keep sub-rumble tight
    const hpFilter = ctx.createBiquadFilter();
    hpFilter.type = 'highpass';
    hpFilter.frequency.setValueAtTime(prof.hpFreq, startAt);

    // Acoustic body resonance / electric pickup presence peak
    const bodyPeak = ctx.createBiquadFilter();
    bodyPeak.type = 'peaking';
    bodyPeak.frequency.setValueAtTime(prof.peakFreq, startAt);
    bodyPeak.Q.setValueAtTime(prof.peakQ, startAt);
    bodyPeak.gain.setValueAtTime(prof.peakGainDb, startAt);

    // Dynamic lowpass decay
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.setValueAtTime(prof.lpStart, startAt);
    bodyFilter.frequency.exponentialRampToValueAtTime(prof.lpEnd, startAt + 1.45);

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0008, startAt);
    noteGain.gain.linearRampToValueAtTime(gainVal, startAt + 0.005);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, startAt + 1.75);

    source.connect(hpFilter);
    hpFilter.connect(bodyPeak);
    bodyPeak.connect(bodyFilter);
    bodyFilter.connect(noteGain);

    // Subtle natural stereo spread across the 6 strings
    if (typeof ctx.createStereoPanner === 'function' && typeof options?.stringIdx === 'number') {
      const panner = ctx.createStereoPanner();
      const pan = -0.22 + (Math.max(0, Math.min(5, options.stringIdx)) / 5) * 0.44;
      panner.pan.setValueAtTime(pan, startAt);
      noteGain.connect(panner);
      panner.connect(this.guitarBus);
    } else {
      noteGain.connect(this.guitarBus);
    }

    const stopAt = startAt + 1.88;
    source.start(startAt);
    source.stop(stopAt);

    if (typeof options?.stringIdx === 'number' && options.stringIdx >= 0 && options.stringIdx <= 5) {
      const list = this.activeVoices.get(options.stringIdx) ?? [];
      list.push({ gain: noteGain, stopAt });
      this.activeVoices.set(options.stringIdx, list);
    }
  }

  /** Strum a chord voicing with realistic downstroke/upstroke stagger */
  public strumChord(
    voicing: ChordVoicing,
    capoFret = 0,
    options?: {
      direction?: 'D' | 'U';
      range?: 'full' | 'low' | 'high';
      accent?: boolean;
      spreadMs?: number;
      startAt?: number;
    }
  ): number[] {
    const direction = options?.direction ?? 'D';
    const range = options?.range ?? 'full';
    const accent = options?.accent ?? false;
    const spreadSec = (options?.spreadMs ?? 20) / 1000;

    let notes = getVoicingMidis(voicing, capoFret);
    if (notes.length === 0) return [];

    if (range === 'low' && notes.length > 3) {
      notes = notes.slice(0, Math.min(3, notes.length));
    } else if (range === 'high' && notes.length > 3) {
      notes = notes.slice(-Math.min(4, notes.length));
    }

    const ordered = direction === 'D' ? notes : [...notes].reverse();
    const baseGain = (accent ? 0.32 : 0.25) * (6 / Math.max(3, ordered.length)) * 0.72;

    ordered.forEach((n, idx) => {
      this.playMidiNote(n.midi, {
        startAt: options?.startAt,
        delaySec: idx * spreadSec,
        gain: baseGain * (direction === 'U' ? 0.92 : 1),
        bright: direction === 'U' || accent,
        stringIdx: n.stringIdx,
      });
    });

    return ordered.map((n) => n.stringIdx);
  }

  /** Pluck a specific string of a chord voicing; returns the actual stringIdx played (0..5) */
  public pluckVoicingString(
    voicing: ChordVoicing,
    capoFret: number,
    target: 'bass' | 1 | 2 | 3 | 4 | 5 | 6,
    accent = false,
    startAt?: number
  ): number | null {
    let stringIdx = target === 'bass' ? getBassStringIdx(voicing) : stringNumberToIdx(target);
    let fret = voicing.frets[stringIdx];

    if (fret === null) {
      let bestIdx: number | null = null;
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
      if (bestIdx === null) return null;
      stringIdx = bestIdx;
      fret = voicing.frets[bestIdx]!;
    }

    const midi = fretToMidi(stringIdx, fret, capoFret);
    this.playMidiNote(midi, {
      startAt,
      gain: accent ? 0.42 : 0.34,
      bright: stringIdx >= 3,
      stringIdx,
    });
    return stringIdx;
  }

  /** Pluck multiple strings simultaneously (e.g. dyad/pinch 1+2 strings) */
  public pluckVoicingStrings(
    voicing: ChordVoicing,
    capoFret: number,
    targets: ('bass' | 1 | 2 | 3 | 4 | 5 | 6)[],
    accent = false,
    startAt?: number
  ): number[] {
    const played: number[] = [];
    const seen = new Set<number>();
    for (const target of targets) {
      let stringIdx = target === 'bass' ? getBassStringIdx(voicing) : stringNumberToIdx(target);
      let fret = voicing.frets[stringIdx];
      if (fret === null) {
        let bestIdx: number | null = null;
        let bestDist = Infinity;
        for (let s = 0; s < 6; s++) {
          if (voicing.frets[s] !== null && !seen.has(s)) {
            const dist = Math.abs(s - stringIdx);
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = s;
            }
          }
        }
        if (bestIdx === null) continue;
        stringIdx = bestIdx;
        fret = voicing.frets[bestIdx]!;
      }
      if (seen.has(stringIdx)) continue;
      seen.add(stringIdx);
      const midi = fretToMidi(stringIdx, fret, capoFret);
      this.playMidiNote(midi, {
        startAt,
        delaySec: played.length * 0.008,
        gain: (accent ? 0.36 : 0.3) * (targets.length > 1 ? 0.85 : 1),
        bright: stringIdx >= 3,
        stringIdx,
      });
      played.push(stringIdx);
    }
    return played;
  }

  /** Percussive muted guitar chuck (切音 ×) — chokes all ringing strings before the chuck */
  public playMutedChunk(accent = true, startAt?: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.guitarBus) return;

    const now = Math.max(ctx.currentTime, startAt ?? ctx.currentTime);
    this.chokeAllStrings(now);

    const len = Math.floor(ctx.sampleRate * 0.075);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.015));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1700, now);
    bp.Q.value = 1.45;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.44 : 0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.guitarBus);
    src.start(now);
    src.stop(now + 0.078);
  }

  /** Studio woodblock metronome click */
  public playClick(isAccent: boolean, startAt?: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.clickBus) return;

    const now = Math.max(ctx.currentTime, startAt ?? ctx.currentTime);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isAccent ? 1420 : 940, now);
    osc.frequency.exponentialRampToValueAtTime(isAccent ? 680 : 480, now + 0.035);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isAccent ? 0.28 : 0.16, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

    osc.connect(gain);
    gain.connect(this.clickBus);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Soft subdivision tick (8th/16th offbeat guidance) */
  public playSubdivClick(startAt?: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.clickBus) return;

    const now = Math.max(ctx.currentTime, startAt ?? ctx.currentTime);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1520, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.02);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc.connect(gain);
    gain.connect(this.clickBus);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  /** Start/update warm ambient drone pad for scale improvisation (Module 4) */
  public startDronePad(majorRootPc: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.padBus) return;

    if (this.droneNodes) {
      this.stopDronePad(true);
    }

    const now = ctx.currentTime;
    const rootMidi = 36 + (((majorRootPc + this.prefs.tuningOffset) % 12) + 12) % 12;
    const chordMidis = [rootMidi, rootMidi + 7, rootMidi + 12, rootMidi + 16];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.value = 1.1;

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(0.18, now + 0.75);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 190;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    const oscs: OscillatorNode[] = [];
    chordMidis.forEach((midi, idx) => {
      const freq = midiToFreq(midi);
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const voiceGain = ctx.createGain();

      oscA.type = idx === 0 ? 'sine' : 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq * 1.003, now);

      const level = idx === 0 ? 0.34 : idx === 1 ? 0.24 : idx === 2 ? 0.2 : 0.12;
      voiceGain.gain.value = level;

      oscA.connect(voiceGain);
      oscB.connect(voiceGain);
      voiceGain.connect(filter);

      oscA.start(now);
      oscB.start(now);
      oscs.push(oscA, oscB);
    });

    filter.connect(padGain);
    padGain.connect(this.padBus);

    this.droneNodes = { oscs, lfo, padGain, filter };
    this.droneActive = true;
  }

  public stopDronePad(immediate = false): void {
    if (!this.droneNodes || !this.ctx) {
      this.droneActive = false;
      return;
    }
    const { oscs, lfo, padGain } = this.droneNodes;
    const now = this.ctx.currentTime;
    const release = immediate ? 0.05 : 0.35;

    try {
      padGain.gain.cancelScheduledValues(now);
      padGain.gain.setValueAtTime(Math.max(0.0001, padGain.gain.value), now);
      padGain.gain.exponentialRampToValueAtTime(0.0001, now + release);
      oscs.forEach((o) => o.stop(now + release + 0.03));
      lfo.stop(now + release + 0.03);
    } catch {
      // Ignore already-stopped nodes
    }
    this.droneNodes = null;
    this.droneActive = false;
  }

  public isDronePlaying(): boolean {
    return this.droneActive;
  }

  /** Strum a list of MIDI notes (used in Scales workspace for strumming the CAGED position chord) */
  public strumMidiList(midis: number[], spreadMs = 24, startAt?: number): void {
    const sorted = [...midis].sort((a, b) => a - b);
    sorted.forEach((midi, idx) => {
      this.playMidiNote(midi, {
        startAt,
        delaySec: (idx * spreadMs) / 1000,
        gain: 0.26,
        bright: idx >= sorted.length - 2,
        stringIdx: Math.min(5, idx),
      });
    });
  }

  /** Gentle chime for practice timer phase transitions and session completion */
  public playPhaseChime(isSessionComplete = false): void {
    const notes = isSessionComplete ? [60, 64, 67, 72] : [64, 71];
    notes.forEach((midi, idx) => {
      this.playMidiNote(midi, {
        delaySec: idx * (isSessionComplete ? 0.09 : 0.11),
        gain: isSessionComplete ? 0.28 : 0.24,
        bright: true,
      });
    });
  }
}

export const audioEngine = new GuitarAudioEngine();

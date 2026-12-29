import type { ChordVoicing } from '../types';
import {
  fretToMidi,
  getBassStringIdx,
  getVoicingMidis,
  midiToFreq,
  stringNumberToIdx,
} from '../data/musicTheory';

/**
 * Pure Web Audio API Guitar & Practice Synthesizer (Zero external audio assets)
 * Uses Karplus-Strong plucked string buffers + studio metronome + ambient drone pad.
 */
class GuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private pluckBufferCache = new Map<string, AudioBuffer>();

  // Ambient Drone Pad nodes
  private droneNodes: {
    oscs: OscillatorNode[];
    lfo: OscillatorNode;
    padGain: GainNode;
    filter: BiquadFilterNode;
  } | null = null;
  private droneActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.18;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;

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

  /** Synthesize an authentic Karplus-Strong plucked guitar string into a cached AudioBuffer */
  private getPluckBuffer(ctx: AudioContext, midi: number, bright = false): AudioBuffer {
    const cacheKey = `${midi}:${bright ? 'b' : 'w'}`;
    const existing = this.pluckBufferCache.get(cacheKey);
    if (existing) return existing;

    const sampleRate = ctx.sampleRate;
    const durationSec = midi < 50 ? 2.1 : 1.75;
    const totalSamples = Math.floor(sampleRate * durationSec);
    const freq = midiToFreq(midi);
    const period = Math.max(2, Math.round(sampleRate / freq));

    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const data = buffer.getChannelData(0);

    // Filtered noise burst excitation (simulates pick/finger pluck)
    let lpState = 0;
    const exciteAlpha = bright ? 0.62 : 0.44;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      lpState = lpState + exciteAlpha * (white - lpState);
      // Slight triangular shaping for warm guitar body attack
      const shape = Math.sin((Math.PI * i) / period);
      data[i] = (lpState * 0.78 + white * 0.22) * (0.65 + 0.35 * shape);
    }

    // Damped delay-line Karplus-Strong feedback loop
    const decay = midi < 52 ? 0.9968 : midi < 64 ? 0.9955 : 0.9938;
    const blend = bright ? 0.54 : 0.48;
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

    if (this.pluckBufferCache.size > 160) {
      const firstKey = this.pluckBufferCache.keys().next().value;
      if (firstKey) this.pluckBufferCache.delete(firstKey);
    }
    this.pluckBufferCache.set(cacheKey, buffer);
    return buffer;
  }

  /** Play a single guitar note at a scheduled time offset or exact AudioContext timestamp */
  public playMidiNote(
    midi: number,
    options?: { delaySec?: number; startAt?: number; gain?: number; bright?: boolean }
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

    const delaySec = options?.delaySec ?? 0;
    const gainVal = options?.gain ?? 0.36;
    const startAt = Math.max(ctx.currentTime, options?.startAt ?? ctx.currentTime) + delaySec;

    const source = ctx.createBufferSource();
    source.buffer = this.getPluckBuffer(ctx, midi, options?.bright ?? false);

    // Subtle acoustic body resonance filter
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.setValueAtTime(options?.bright ? 4800 : 3400, startAt);
    bodyFilter.frequency.exponentialRampToValueAtTime(1150, startAt + 1.4);

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.001, startAt);
    noteGain.gain.linearRampToValueAtTime(gainVal, startAt + 0.005);
    noteGain.gain.exponentialRampToValueAtTime(0.001, startAt + 1.7);

    source.connect(bodyFilter);
    bodyFilter.connect(noteGain);
    noteGain.connect(this.compressor);

    source.start(startAt);
    source.stop(startAt + 1.85);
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

    // If requested string is muted in this voicing, gracefully fall back to nearest active string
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
      });
      played.push(stringIdx);
    }
    return played;
  }

  /** Percussive muted guitar chuck (切音 ×) */
  public playMutedChunk(accent = true, startAt?: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

    const now = Math.max(ctx.currentTime, startAt ?? ctx.currentTime);
    const len = Math.floor(ctx.sampleRate * 0.075);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.016));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, now);
    bp.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.42 : 0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.072);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.compressor);
    src.start(now);
    src.stop(now + 0.08);
  }

  /** Studio woodblock metronome click */
  public playClick(isAccent: boolean, startAt?: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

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
    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Soft subdivision tick (8th/16th offbeat guidance) */
  public playSubdivClick(startAt?: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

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
    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  /** Start/update warm ambient drone pad for scale improvisation (Module 4) */
  public startDronePad(majorRootPc: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

    if (this.droneNodes) {
      this.stopDronePad(true);
    }

    const now = ctx.currentTime;
    // Root around C2..B2 (MIDI 36..47), plus 5th (+7), octave (+12), and gentle 9th/3rd (+16)
    const rootMidi = 36 + ((majorRootPc % 12) + 12) % 12;
    const chordMidis = [rootMidi, rootMidi + 7, rootMidi + 12, rootMidi + 16];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.Q.value = 1.1;

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, now);
    padGain.gain.linearRampToValueAtTime(0.18, now + 0.75);

    // Slow breathing LFO on filter cutoff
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
      oscB.frequency.setValueAtTime(freq * 1.003, now); // lush gentle chorus detune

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
    padGain.connect(this.compressor);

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
  public strumMidiList(midis: number[], spreadMs = 24): void {
    const sorted = [...midis].sort((a, b) => a - b);
    sorted.forEach((midi, idx) => {
      this.playMidiNote(midi, {
        delaySec: (idx * spreadMs) / 1000,
        gain: 0.26,
        bright: idx >= sorted.length - 2,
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

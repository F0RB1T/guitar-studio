import type { ChordQuality, ProgressionSlot, WorkspaceTab } from '../types';
import { CHORD_DB } from '../data/chords';
import { registerCustomChordInDb } from './chordIdentifier';

export interface SharePayloadV1 {
  v: 1;
  tab: WorkspaceTab;
  keyId: string;
  capo: number;
  bpm: number;
  pat: string;
  slots: [string, number, 1 | 0.5][];
  pair?: [string, number, string, number];
  customChords?: {
    name: string;
    rootPc: number;
    bassPc?: number;
    quality: ChordQuality;
    frets: (number | null)[];
  }[];
}

function toBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  if (typeof atob === 'function') {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function encodeShareHash(params: {
  tab: WorkspaceTab;
  keyId: string;
  capoFret: number;
  bpm: number;
  patternId: string;
  slots: ProgressionSlot[];
  pair?: [string, number, string, number];
}): string {
  const customChords: NonNullable<SharePayloadV1['customChords']> = [];
  const seenCustom = new Set<string>();

  const collectIfCustom = (chordId: string, voicingIdx: number) => {
    const def = CHORD_DB[chordId];
    if (!def) return;
    const voicing = def.voicings[voicingIdx] ?? def.voicings[0];
    if (voicing && voicing.id.startsWith('custom-')) {
      const k = `${def.name}:${voicing.frets.join(',')}`;
      if (!seenCustom.has(k)) {
        seenCustom.add(k);
        customChords.push({
          name: def.name,
          rootPc: def.rootPc,
          bassPc: def.bassPc,
          quality: def.quality,
          frets: [...voicing.frets],
        });
      }
    }
  };

  params.slots.forEach((s) => collectIfCustom(s.chordId, s.voicingIdx));
  if (params.pair) {
    collectIfCustom(params.pair[0], params.pair[1]);
    collectIfCustom(params.pair[2], params.pair[3]);
  }

  const payload: SharePayloadV1 = {
    v: 1,
    tab: params.tab,
    keyId: params.keyId,
    capo: params.capoFret,
    bpm: params.bpm,
    pat: params.patternId,
    slots: params.slots.map((s) => [s.chordId, s.voicingIdx, s.durationBars ?? 1]),
    pair: params.pair,
    ...(customChords.length > 0 ? { customChords } : {}),
  };

  return `#gs=${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeShareHash(hash: string): SharePayloadV1 | null {
  if (!hash || !hash.startsWith('#gs=')) return null;
  try {
    const raw = fromBase64Url(hash.slice(4));
    const parsed = JSON.parse(raw) as SharePayloadV1;
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.slots)) return null;

    // Auto-hydrate any inline custom chords into runtime CHORD_DB
    if (Array.isArray(parsed.customChords)) {
      for (const cc of parsed.customChords) {
        if (cc && typeof cc.name === 'string' && Array.isArray(cc.frets) && cc.frets.length === 6) {
          registerCustomChordInDb({
            id: `shared-${cc.name}-${cc.frets.join('')}`,
            name: cc.name,
            rootPc: cc.rootPc ?? 0,
            bassPc: cc.bassPc,
            quality: cc.quality ?? 'maj',
            frets: cc.frets,
            createdAt: Date.now(),
          });
        }
      }
    }

    return parsed;
  } catch {
    return null;
  }
}

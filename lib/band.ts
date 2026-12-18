/**
 * Every caroler carries a little instrument, handed out by their place in the line,
 * the way a Filipino caroling group shares a tambourine, a tin-can drum and some
 * bottle-cap shakers. Each one also plays along in the synth.
 */
export const INSTRUMENTS = ["tambourine", "drum", "maracas", "bells"] as const;

export type Instrument = (typeof INSTRUMENTS)[number];

export const INSTRUMENT_NAMES: Record<Instrument, string> = {
  tambourine: "tambourine",
  drum: "tin-can drum",
  maracas: "maracas",
  bells: "jingle bells",
};

/** The instrument for the caroler at `slot` (0-based) in the line. */
export function instrumentAt(slot: number): Instrument {
  return INSTRUMENTS[slot % INSTRUMENTS.length];
}

/** The band for a choir of `size` singers. */
export function bandFor(size: number): Instrument[] {
  return Array.from({ length: size }, (_, i) => instrumentAt(i));
}

/** One sound the band plays, and how loud. */
export type BandHit = { sound: "thump" | "jingle" | "shaker" | "bells"; gain: number };

/**
 * What the band plays on one half-beat `step` (0 = the first beat of the carol):
 * the tin-can drum on the downbeat (and softly mid-bar in 4/4), the tambourine on
 * the other beats, maracas on every half beat, and jingle bells on the beat.
 * `pickup` beats before the first bar line keep the drum on the real downbeats.
 */
export function bandHits(
  step: number,
  { meter, pickup }: { meter: number; pickup: number },
  band: ReadonlySet<Instrument>,
): BandHit[] {
  const beat = step / 2;
  const onBeat = step % 2 === 0;
  const inBar = (((beat - pickup) % meter) + meter) % meter;
  const downbeat = onBeat && inBar < 1e-6;
  const middle = onBeat && meter === 4 && Math.abs(inBar - 2) < 1e-6;
  const hits: BandHit[] = [];
  if (band.has("drum") && (downbeat || middle)) hits.push({ sound: "thump", gain: downbeat ? 0.26 : 0.14 });
  if (band.has("tambourine") && onBeat && !downbeat) hits.push({ sound: "jingle", gain: 0.05 });
  if (band.has("maracas")) hits.push({ sound: "shaker", gain: onBeat ? 0.016 : 0.026 });
  if (band.has("bells") && onBeat) hits.push({ sound: "bells", gain: downbeat ? 0.06 : 0.035 });
  return hits;
}

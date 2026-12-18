/**
 * Tiny note notation used by lib/carols.ts.
 *
 *   "G4:.75 A4:.25 G4:.5 E4:1.5 R:.5"
 *
 * Each token is PITCH[:BEATS]. A beat is a quarter note. A token without
 * ":BEATS" reuses the previous duration (like LilyPond). "R" is a rest.
 */

export type Note = {
  /** MIDI note number, or null for a rest. */
  midi: number | null;
  beats: number;
};

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C4" → 60, "F#4" → 66, "Bb3" → 58. Throws on anything else. */
export function pitchToMidi(pitch: string): number {
  const match = /^([A-G])(#|b)?(\d)$/.exec(pitch);
  if (!match) throw new Error(`Bad pitch "${pitch}"`);
  const [, letter, accidental, octave] = match;
  const shift = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return (Number(octave) + 1) * 12 + STEPS[letter] + shift;
}

export function parseNotes(source: string): Note[] {
  let beats = 1;
  return source
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [pitch, duration] = token.split(":");
      if (duration !== undefined) {
        beats = Number(duration);
        if (!(beats > 0)) throw new Error(`Bad duration in "${token}"`);
      }
      return { midi: pitch === "R" ? null : pitchToMidi(pitch), beats };
    });
}

export function totalBeats(notes: Note[]): number {
  return notes.reduce((sum, n) => sum + n.beats, 0);
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/**
 * Turns a carol into absolute beat positions: every melody note, every lyric
 * line, and a simple bass line. The synth schedules from this and the lyrics
 * follow it, so sound and words can't drift apart.
 */
import type { Carol } from "./carols.ts";
import { parseNotes } from "./music.ts";

export type TimedNote = { start: number; beats: number; midi: number; line: number };
export type TimedLine = { text: string; start: number; end: number };

export type Timeline = {
  notes: TimedNote[];
  /** One note per bar: the melody note on the downbeat, two octaves down. */
  bass: TimedNote[];
  lines: TimedLine[];
  total: number;
  bpm: number;
  meter: number;
  /** Beats before the first downbeat. */
  pickup: number;
};

const EPS = 1e-6;

export function buildTimeline(carol: Carol): Timeline {
  const notes: TimedNote[] = [];
  const lines: TimedLine[] = [];
  let beat = 0;

  carol.lines.forEach((line, index) => {
    const start = beat;
    for (const n of parseNotes(line.notes)) {
      if (n.midi !== null) notes.push({ start: beat, beats: n.beats, midi: n.midi, line: index });
      beat += n.beats;
    }
    lines.push({ text: line.text, start, end: beat });
  });

  const total = beat;
  const bass: TimedNote[] = [];
  for (let bar = carol.pickup ?? 0; bar < total - EPS; bar += carol.meter) {
    // The note sounding on the downbeat, or the next one if it's a rest.
    const n =
      notes.find((x) => x.start <= bar + EPS && bar < x.start + x.beats - EPS) ??
      notes.find((x) => x.start >= bar - EPS);
    if (!n) continue;
    let midi = n.midi - 24;
    if (midi < 40) midi += 12;
    bass.push({ start: bar, beats: Math.min(carol.meter, total - bar), midi, line: n.line });
  }

  return { notes, bass, lines, total, bpm: carol.bpm, meter: carol.meter, pickup: carol.pickup ?? 0 };
}

/** Index of the line being sung at `beat`: -1 before the song, lines.length after it. */
export function lineAt(timeline: Timeline, beat: number): number {
  if (beat < 0) return -1;
  const i = timeline.lines.findIndex((l) => beat >= l.start - EPS && beat < l.end - EPS);
  return i === -1 ? timeline.lines.length : i;
}

/** Beat where the first `count` lines end, for short previews. */
export function beatAfterLines(timeline: Timeline, count: number): number {
  const line = timeline.lines[Math.min(count, timeline.lines.length) - 1];
  return line ? line.end : 0;
}

/**
 * Sanity checks for lib/carols.ts. Run with `npm run check:carols`.
 *
 * - every note token parses and sits in a singable range
 * - each carol is a whole number of bars
 * - syllables vs notes per line (a line may have more notes than syllables
 *   because of slurs, but never fewer)
 */
import { CAROLS } from "../lib/carols.ts";
import { parseNotes, pitchToMidi, totalBeats } from "../lib/music.ts";

const LOW = pitchToMidi("A3");
const HIGH = pitchToMidi("A5");

/** Words the vowel-group heuristic gets wrong. */
const SYLLABLE_OVERRIDES: Record<string, number> = { yule: 1, yuletide: 2, while: 1, branches: 2 };

/** Rough English syllable count, good enough to catch a missing note. */
function syllables(text: string): number {
  return text
    .toLowerCase()
    .replace(/[^a-z' ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .reduce((sum, word) => {
      if (word in SYLLABLE_OVERRIDES) return sum + SYLLABLE_OVERRIDES[word];
      const w = word.replace(/'/g, "").replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
      return sum + Math.max(1, (w.match(/[aeiouy]{1,2}/g) ?? []).length);
    }, 0);
}

let problems = 0;
const fail = (msg: string) => {
  problems++;
  console.error(`  ✗ ${msg}`);
};

for (const carol of CAROLS) {
  let beats = 0;
  console.log(`\n${carol.title}`);
  for (const [i, line] of carol.lines.entries()) {
    const notes = parseNotes(line.notes);
    for (const n of notes) {
      if (n.midi !== null && (n.midi < LOW || n.midi > HIGH)) {
        fail(`line ${i + 1}: note ${n.midi} outside A3–A5`);
      }
    }
    const sung = notes.filter((n) => n.midi !== null).length;
    const syl = syllables(line.text);
    const mark = sung < syl ? "✗" : sung === syl ? " " : "~";
    if (sung < syl) problems++;
    console.log(`  ${mark} ${String(sung).padStart(2)} notes / ${String(syl).padStart(2)} syl  ${line.text}`);
    beats += totalBeats(notes);
  }
  const bars = beats / carol.meter;
  const seconds = (beats / carol.bpm) * 60;
  if (!Number.isInteger(bars)) fail(`${beats} beats is not a whole number of ${carol.meter}/4 bars`);
  console.log(`  = ${beats} beats, ${bars} bars, ${seconds.toFixed(0)}s at ${carol.bpm} bpm`);
}

console.log(problems ? `\n${problems} problem(s) found.` : "\nAll carols look good.");
process.exit(problems ? 1 : 0);

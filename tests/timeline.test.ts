import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CAROLS } from "../lib/carols.ts";
import { beatAfterLines, buildTimeline, lineAt } from "../lib/timeline.ts";

describe("buildTimeline", () => {
  for (const carol of CAROLS) {
    describe(carol.title, () => {
      const t = buildTimeline(carol);

      it("lines are back to back and cover the song", () => {
        assert.equal(t.lines[0].start, 0);
        for (let i = 1; i < t.lines.length; i++) assert.equal(t.lines[i].start, t.lines[i - 1].end);
        assert.equal(t.lines.at(-1)?.end, t.total);
      });

      it("notes are in order and inside their line", () => {
        for (let i = 1; i < t.notes.length; i++) assert.ok(t.notes[i].start >= t.notes[i - 1].start);
        for (const n of t.notes) {
          const line = t.lines[n.line];
          assert.ok(n.start >= line.start && n.start + n.beats <= line.end + 1e-9);
        }
      });

      it("has one bass note per bar, on the downbeat, in bass range", () => {
        const bars = Math.ceil((t.total - (carol.pickup ?? 0)) / carol.meter - 1e-9);
        assert.equal(t.bass.length, bars);
        for (const b of t.bass) {
          assert.equal(((b.start - (carol.pickup ?? 0)) / carol.meter) % 1, 0);
          assert.ok(b.midi >= 40 && b.midi < 60, `bass note ${b.midi}`);
        }
      });
    });
  }
});

describe("lineAt", () => {
  const t = buildTimeline(CAROLS[0]);
  it("is -1 before the song and lines.length after it", () => {
    assert.equal(lineAt(t, -0.5), -1);
    assert.equal(lineAt(t, t.total), t.lines.length);
  });
  it("finds the line at its first beat", () => {
    assert.equal(lineAt(t, 0), 0);
    assert.equal(lineAt(t, t.lines[3].start), 3);
  });
  it("beatAfterLines ends previews on a line boundary", () => {
    assert.equal(beatAfterLines(t, 2), t.lines[1].end);
  });
});

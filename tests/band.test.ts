import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { INSTRUMENTS, bandFor, bandHits, instrumentAt } from "../lib/band.ts";

const everyone = new Set(INSTRUMENTS);
const sounds = (step: number, timing = { meter: 4, pickup: 0 }, band = everyone) =>
  bandHits(step, timing, band).map((h) => h.sound);

describe("the band", () => {
  it("hands out instruments by place in line, in turn", () => {
    assert.deepEqual(bandFor(4), ["tambourine", "drum", "maracas", "bells"]);
    assert.equal(instrumentAt(5), "drum");
    assert.deepEqual(bandFor(0), []);
  });

  it("thumps the drum on the downbeat, and softly mid-bar in 4/4", () => {
    const downbeat = bandHits(0, { meter: 4, pickup: 0 }, everyone).find((h) => h.sound === "thump");
    const middle = bandHits(4, { meter: 4, pickup: 0 }, everyone).find((h) => h.sound === "thump");
    assert.ok(downbeat && middle && downbeat.gain > middle.gain);
    assert.ok(!sounds(2).includes("thump"));
  });

  it("puts the tambourine on the beats between downbeats", () => {
    assert.ok(!sounds(0).includes("jingle"));
    assert.ok(sounds(2).includes("jingle"));
    assert.ok(!sounds(1).includes("jingle"), "off the beat");
  });

  it("shakes the maracas on every half beat, and rings bells on the beat", () => {
    for (let step = 0; step < 8; step++) assert.ok(sounds(step).includes("shaker"));
    assert.ok(sounds(2).includes("bells"));
    assert.ok(!sounds(3).includes("bells"));
  });

  it("keeps the drum on the real downbeat after a pickup", () => {
    // 3/4 with one pickup beat: bar lines fall on beats 1, 4, 7…
    const timing = { meter: 3, pickup: 1 };
    assert.ok(!sounds(0, timing).includes("thump"));
    assert.ok(sounds(2, timing).includes("thump"));
    assert.ok(sounds(8, timing).includes("thump"));
    assert.ok(!sounds(4, timing).includes("thump"), "no mid-bar thump in 3/4");
  });

  it("only plays the instruments the choir carries", () => {
    assert.deepEqual(sounds(0, { meter: 4, pickup: 0 }, new Set(["maracas"] as const)), ["shaker"]);
    assert.deepEqual(sounds(0, { meter: 4, pickup: 0 }, new Set()), []);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fanCarolersOn } from "../lib/site.ts";

describe("fan-art carolers", () => {
  it("are on by default while the site has no ads", () => {
    assert.equal(fanCarolersOn(undefined, undefined), true);
    assert.equal(fanCarolersOn(undefined, ""), true);
    assert.equal(fanCarolersOn(undefined, "on"), true);
  });

  it("can be switched off", () => {
    assert.equal(fanCarolersOn(undefined, "off"), false);
    assert.equal(fanCarolersOn(undefined, " OFF "), false);
  });

  it("are always off once AdSense is set, whatever the switch says", () => {
    assert.equal(fanCarolersOn("ca-pub-1234567890123456", undefined), false);
    assert.equal(fanCarolersOn("ca-pub-1234567890123456", "on"), false);
  });
});

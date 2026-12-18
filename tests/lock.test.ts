import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  dateKey,
  formatOpenDate,
  isOpenDate,
  msUntilOpen,
  nextOccurrence,
  opensAt,
  splitDuration,
} from "../lib/lock.ts";

describe("open dates", () => {
  it("accepts real calendar dates", () => {
    assert.ok(isOpenDate("2026-12-24"));
    assert.ok(isOpenDate("2028-02-29"));
  });

  for (const bad of ["2026-02-30", "2026-13-01", "2026-12-24T00:00", "24/12/2026", "", "1999-12-24", 20261224, null]) {
    it(`rejects ${JSON.stringify(bad)}`, () => assert.equal(isOpenDate(bad), false));
  }

  it("opens at local midnight", () => {
    const at = opensAt("2026-12-24");
    assert.deepEqual([at.getFullYear(), at.getMonth(), at.getDate(), at.getHours(), at.getMinutes()], [2026, 11, 24, 0, 0]);
  });

  it("counts down to the open date, then stays at zero", () => {
    const evening = new Date(2026, 11, 23, 22, 30, 0);
    assert.equal(msUntilOpen("2026-12-24", evening), 90 * 60 * 1000);
    assert.equal(msUntilOpen("2026-12-24", new Date(2026, 11, 24, 0, 0, 1)), 0);
  });

  it("splits a duration for the countdown", () => {
    assert.deepEqual(splitDuration(((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000), {
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
    });
    assert.deepEqual(splitDuration(-5), { days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it("finds the next Christmas Eve", () => {
    assert.equal(nextOccurrence(12, 24, new Date(2026, 11, 13)), "2026-12-24");
    assert.equal(nextOccurrence(12, 24, new Date(2026, 11, 24, 18)), "2026-12-24");
    assert.equal(nextOccurrence(12, 24, new Date(2026, 11, 26)), "2027-12-24");
  });

  it("writes local dates as YYYY-MM-DD", () => {
    assert.equal(dateKey(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
  });

  it("names the day without shifting it across time zones", () => {
    assert.equal(formatOpenDate("2026-12-24", "en-US", { weekday: false }), "December 24");
    assert.match(formatOpenDate("2026-12-24", "en-US"), /Thursday/);
  });
});

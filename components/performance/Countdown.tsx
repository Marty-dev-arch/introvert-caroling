"use client";

import { formatOpenDate, msUntilOpen, splitDuration } from "@/lib/lock";
import type { StageCopy } from "@/lib/stage-copy";

type Props = {
  /** The "open on" date, YYYY-MM-DD. */
  od: string;
  /** Now, in seconds. */
  now: number;
  copy: StageCopy;
  /** In the sender's preview, a way past the lock. */
  onOpenAnyway?: () => void;
};

/** "Opens on Wednesday, December 24", with days, hours, minutes and seconds to go. */
export function Countdown({ od, now, copy, onOpenAnyway }: Props) {
  const left = splitDuration(msUntilOpen(od, new Date(now * 1000)));
  const date = formatOpenDate(od, copy.locale);
  const tiles = [left.days, left.hours, left.minutes, left.seconds];

  return (
    <div className="countdown">
      <p className="countdown-title">
        <span aria-hidden="true">🎁 </span>
        {copy.opensOn(date)}
      </p>
      <div className="countdown-tiles" aria-hidden="true">
        {tiles.map((n, i) => (
          <span key={copy.units[i]} className="countdown-tile">
            <span className="countdown-number">{String(n).padStart(2, "0")}</span>
            <span className="countdown-unit">{copy.units[i]}</span>
          </span>
        ))}
      </div>
      <p className="sr-only">{tiles.map((n, i) => `${n} ${copy.units[i]}`).join(", ")}</p>
      <p className="mt-3 text-sm text-ink-soft">
        {copy.lockedHint(formatOpenDate(od, copy.locale, { weekday: false }))}
      </p>
      {onOpenAnyway ? (
        <button type="button" onClick={onOpenAnyway} className="stage-skip mt-2">
          {copy.previewOpen} <span aria-hidden="true">→</span>
        </button>
      ) : null}
    </div>
  );
}

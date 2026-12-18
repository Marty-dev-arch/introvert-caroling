"use client";

import type { Ref } from "react";
import type { TimedLine } from "@/lib/timeline";

type Props = {
  lines: TimedLine[];
  /** Line being sung; -1 before the first line. */
  index: number;
  /** The current line's span; the performance sets its --p (0–100%) every frame. */
  sweepRef: Ref<HTMLSpanElement>;
};

/** Previous, current and next line, karaoke style. */
export function Lyrics({ lines, index, sweepRef }: Props) {
  const previous = lines[index - 1]?.text;
  const current = lines[index]?.text;
  const next = lines[index + 1]?.text;

  return (
    <div
      aria-hidden="true"
      className="lyrics mx-auto grid min-h-36 w-full max-w-xl content-center gap-2 text-center"
    >
      <p className="min-h-6 text-base text-ink-soft">{previous}</p>
      <p key={index} className="lyric-current text-2xl leading-snug font-black sm:text-3xl">
        {current ? (
          <span ref={sweepRef} className="lyric-sweep">
            {current}
          </span>
        ) : (
          <span className="text-ink-soft">♪ ♪ ♪</span>
        )}
      </p>
      <p className="min-h-6 text-base text-ink-soft">{next}</p>
    </div>
  );
}

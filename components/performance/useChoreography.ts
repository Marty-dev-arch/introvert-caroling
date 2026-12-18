"use client";

import { useEffect, useRef, type RefObject } from "react";
import { dance, type Move } from "./dance";

/** Solo moves, taken in turn. */
const SOLO_MOVES: Move[] = ["flip", "cartwheel", "spin", "tumble"];

type Options = {
  stage: "door" | "greeting" | "singing" | "done";
  /** The lyric line being sung. */
  line: number;
  lineCount: number;
  /** How many carolers. */
  size: number;
  /** The box holding the choir. */
  choir: RefObject<HTMLElement | null>;
  /** Set once the halfway surprise has happened (or the visitor did a trick themselves). */
  halfwayDone: RefObject<boolean>;
  /** The halfway surprise: a magic trick. */
  onHalfway: () => void;
};

/**
 * The choir's routine: a move on every new lyric line (a jumping wave, a solo,
 * a shimmy, a pair of spins), a magic trick halfway through the first song, and
 * a happy tumble when the song ends.
 */
export function useChoreography({ stage, line, lineCount, size, choir, halfwayDone, onHalfway }: Options) {
  // The latest callback, without re-running the routine when it changes.
  const halfway = useRef(onHalfway);
  useEffect(() => {
    halfway.current = onHalfway;
  });

  useEffect(() => {
    if (stage !== "singing" || line < 0 || line >= lineCount) return;
    const box = choir.current;
    if (!halfwayDone.current && line === Math.floor(lineCount / 2)) {
      halfway.current();
      return;
    }
    switch (line % 4) {
      case 0:
        dance(box, "jump", { stagger: 120 });
        break;
      case 1:
        dance(box, SOLO_MOVES[Math.floor(line / 4) % SOLO_MOVES.length], { who: [line % size] });
        break;
      case 2:
        dance(box, "shimmy", { stagger: 60 });
        break;
      default:
        dance(box, "spin", { who: [line % size, (line + 2) % size], stagger: 150 });
    }
  }, [stage, line, lineCount, size, choir, halfwayDone]);

  useEffect(() => {
    if (stage !== "done") return;
    const box = choir.current;
    const id = window.setTimeout(() => dance(box, "tumble", { stagger: 140 }), 250);
    return () => window.clearTimeout(id);
  }, [stage, choir]);
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** A speech bubble over the choir that clears itself after a moment. */
export function useBubble(ms = 2200) {
  const [bubble, setBubble] = useState<{ text: string; id: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const count = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const say = useCallback(
    (text: string) => {
      count.current += 1;
      setBubble({ text, id: count.current });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setBubble(null), ms);
    },
    [ms],
  );

  return { bubble, say };
}

"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * The time in whole seconds, ticking while `active`. Null on the server and
 * during hydration, so date-dependent UI (the "open on" countdown) never
 * disagrees with the server's clock or time zone.
 */
export function useNowSeconds(active: boolean): number | null {
  const subscribe = useCallback(
    (onTick: () => void) => {
      if (!active) return () => {};
      const timer = window.setInterval(onTick, 1000);
      return () => window.clearInterval(timer);
    },
    [active],
  );
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
}

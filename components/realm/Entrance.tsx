"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { CloudArt } from "@/components/realm/Clouds";
import { Flourish } from "@/components/realm/Scenery";
import { ENTRANCE_KEY } from "@/lib/entrance";

/**
 * The show opens: clouds part to show a velvet stage curtain, then the
 * curtain draws open on the page. Pure CSS (create.css, "Entrance"), so it
 * is in the first paint and the page never flashes underneath. A tap or Esc
 * skips it; it is left out entirely when the device asks for less motion.
 * With `once`, it plays only once per visit (lib/entrance.ts); otherwise every time.
 * Place it first inside the page's <main>, before the hero, so the hero's
 * own entrance waits for the curtain.
 */
export function Entrance({
  eyebrow,
  title,
  once = false,
}: {
  eyebrow: string;
  title: string;
  once?: boolean;
}) {
  const [skipped, setSkipped] = useState(false);
  // Read once, before anything is written, so React's double-run of effects in development can't
  // mistake this first showing for a repeat. Only used in effects, so server and client render the same.
  const [seen] = useState(() => {
    try {
      return typeof window !== "undefined" && sessionStorage.getItem(ENTRANCE_KEY) !== null;
    } catch {
      return false;
    }
  });

  // Already played this visit: hide it before the first paint (the <head> script covers page loads;
  // this covers moving here from another page). Otherwise, remember that it has now played.
  useLayoutEffect(() => {
    if (!once) return;
    try {
      if (seen) document.documentElement.setAttribute("data-entrance-seen", "");
      else sessionStorage.setItem(ENTRANCE_KEY, "1");
    } catch {
      // Storage blocked: it simply plays every time.
    }
  }, [once, seen]);

  useEffect(() => {
    if (skipped) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSkipped(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [skipped]);

  return (
    <div
      aria-hidden="true"
      className="entrance"
      data-skip={skipped || undefined}
      data-once={once || undefined}
      onClick={() => setSkipped(true)}
    >
      <div className="entrance-curtain entrance-curtain-left" />
      <div className="entrance-curtain entrance-curtain-right" />
      <div className="entrance-valance" />

      <div className="entrance-title">
        <p className="info-eyebrow">{eyebrow}</p>
        <p className="realm-title mt-3 text-[clamp(2.2rem,7vw,4.5rem)]">{title}</p>
        <Flourish className="mx-auto mt-3 w-48" />
      </div>

      <div className="entrance-cloud entrance-cloud-left">
        <CloudArt mirrored={false} idPrefix="entrance-left" />
      </div>
      <div className="entrance-cloud entrance-cloud-right">
        <CloudArt mirrored idPrefix="entrance-right" />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT, ADSENSE_SLOT } from "@/lib/site";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

function AdUnit({ client, slot }: { client: string; slot: string }) {
  const pushed = useRef(false);

  useEffect(() => {
    // One request per mounted slot (guards against React's dev double-mount).
    if (pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers or an unfilled slot: the frame simply stays empty.
    }
  }, []);

  return (
    <ins
      className="adsbygoogle block min-h-[250px] w-full"
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}

/**
 * A labelled, height-reserved ad frame. Renders nothing until AdSense is set
 * up (NEXT_PUBLIC_ADSENSE_CLIENT + NEXT_PUBLIC_ADSENSE_SLOT), so the site
 * stays clean before approval and in development.
 *
 * Placement rules (PLAN.md §10): never during the door or the song, never
 * between form fields, at most two per page.
 */
export function AdSlot({ className = "" }: { className?: string }) {
  if (!ADSENSE_CLIENT || !ADSENSE_SLOT) return null;
  return (
    <aside aria-label="Advertisement" className={`w-full ${className}`}>
      <p className="mb-1.5 text-center text-xs text-ink-soft">Advertisement</p>
      <div className="overflow-hidden rounded-3xl bg-surface p-2 ring-1 ring-[color-mix(in_oklab,var(--ink),transparent_88%)]">
        <AdUnit client={ADSENSE_CLIENT} slot={ADSENSE_SLOT} />
      </div>
    </aside>
  );
}

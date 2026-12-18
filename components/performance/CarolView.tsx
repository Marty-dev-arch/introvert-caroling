"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect } from "react";
import { decodeCarol } from "@/lib/payload";
import { DEFAULT_THEME, THEME_STORAGE_KEY, isThemeId } from "@/lib/themes";
import { CarolPerformance } from "./CarolPerformance";

function savedTheme() {
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeId(t) ? t : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/** Reads the carol from the link and shows it, or a friendly "lost" page. */
export function CarolView() {
  const params = useSearchParams();
  const encoded = params.get("d");
  const carol = decodeCarol(encoded);
  const themeId = carol?.t;

  // Wear the sender's colours (the inline script in <head> already did this
  // before first paint), and give the visitor their own theme back on the way out.
  useLayoutEffect(() => {
    if (!themeId) return;
    document.documentElement.dataset.theme = themeId;
    return () => {
      document.documentElement.dataset.theme = savedTheme();
    };
  }, [themeId]);

  if (!carol) {
    return (
      <div className="flex flex-col items-center pt-10 text-center">
        <p className="info-eyebrow">Oh no</p>
        <h1 className="realm-title mt-3 text-[clamp(2rem,7vw,3.6rem)] text-balance">
          This carol got lost in the snow
        </h1>
        <p className="mt-5 max-w-md text-lg text-ink-soft">
          The link looks incomplete. Ask the sender to copy it again, or make your own carol. ☃️
        </p>
        <Link href="/create" className="realm-cta mt-10">
          Make a carol
        </Link>
      </div>
    );
  }

  // A new link means a new performance, starting at the door.
  return <CarolPerformance key={encoded} carol={carol} />;
}

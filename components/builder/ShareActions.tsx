"use client";

import { useRef, useState } from "react";

/** Something to fix before the link can be shared, and the step (0-based) where it's fixed. */
export type Missing = { text: string; step: number };

type Props = {
  /** Path like /c?d=…, or null while the carol is not ready. */
  path: string | null;
  /** What still needs doing before the link can be shared. */
  missing: Missing[];
  from: string;
  /** Jump to the step where something is fixed. */
  onFix?: (step: number) => void;
};

export function ShareActions({ path, missing, from, onFix }: Props) {
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const url = path ? `${window.location.origin}${path}` : "";
  const canNativeShare = typeof navigator.share === "function";

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard blocked: select the text so a long-press / Ctrl+C works.
      inputRef.current?.select();
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  }

  async function share() {
    if (!url) return;
    try {
      await navigator.share({
        title: `${from} is caroling you! 🎄`,
        text: "Open this link for a little Christmas carol 🎶",
        url,
      });
    } catch {
      // The person closed the share sheet; nothing to do.
    }
  }

  if (!path) {
    return (
      <div className="rounded-3xl bg-surface p-5">
        <p className="font-extrabold">Almost there</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
          {missing.map((m) => (
            <li key={m.text}>
              {m.text}{" "}
              {onFix ? (
                <button
                  type="button"
                  onClick={() => onFix(m.step)}
                  className="font-extrabold text-ink underline decoration-primary decoration-2 underline-offset-2"
                >
                  Go to step {m.step + 1}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <label htmlFor="carol-link" className="font-extrabold">
        Your carol link
      </label>
      <input
        ref={inputRef}
        id="carol-link"
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        className="w-full truncate rounded-2xl bg-surface px-4 py-3 text-sm text-ink-soft ring-1 ring-[color-mix(in_oklab,var(--ink),transparent_80%)] focus:ring-3 focus:ring-primary focus:outline-none"
      />
      <button type="button" onClick={copy} className="btn-candy w-full">
        {copied ? "Copied!" : "Copy link"}
      </button>
      <p aria-live="polite" className="sr-only">
        {copied ? "Link copied" : ""}
      </p>
      <div className="flex gap-2">
        {canNativeShare ? (
          <button type="button" onClick={share} className="btn-soft flex-1">
            Share
          </button>
        ) : null}
        <a href={path} target="_blank" rel="noopener" className="btn-soft flex-1">
          Open it
        </a>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { CarolPerformance } from "@/components/performance/CarolPerformance";
import { StageBackdrop } from "@/components/performance/StageBackdrop";
import type { CarolPayload } from "@/lib/payload";

type Props = {
  /** The carol as it would go into the link. */
  carol: CarolPayload;
  open: boolean;
  onClose: () => void;
};

/**
 * Plays the carol exactly as the recipient will see it (door, song, note and
 * pamasko), full screen, without leaving the builder. The performance is only
 * mounted while open, so every preview starts at the door and closing it stops
 * the music.
 */
export function PreviewDialog({ carol, open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const to = carol.to || "your friend";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="preview-title"
      className="preview-dialog"
    >
      <div className="preview-bar">
        <p id="preview-title" className="min-w-0 truncate text-sm">
          <span className="preview-badge">Preview</span>
          <span className="text-ink-soft">
            This is what <span className="font-extrabold text-ink">{to}</span> will see
          </span>
        </p>
        <button type="button" onClick={onClose} className="btn-soft shrink-0 px-4 py-2 text-sm">
          <span aria-hidden="true">←</span> Back to editing
        </button>
      </div>

      {open ? (
        <div className="relative">
          <StageBackdrop />
          <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pt-10 pb-16 sm:px-8">
            <CarolPerformance carol={{ ...carol, f: carol.f || "Someone" }} preview />
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

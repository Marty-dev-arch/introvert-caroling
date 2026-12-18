"use client";

import { useEffect, useRef, useState } from "react";
import { bandFor } from "@/lib/band";
import { CAROLS, type Carol } from "@/lib/carols";
import type { VoicePart } from "@/lib/characters";
import { parseNotes, totalBeats } from "@/lib/music";
import { CarolPlayer } from "@/lib/synth";
import { beatAfterLines, buildTimeline } from "@/lib/timeline";

function length(carol: Carol) {
  const beats = carol.lines.reduce((sum, line) => sum + totalBeats(parseNotes(line.notes)), 0);
  const seconds = Math.round((beats / carol.bpm) * 60);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

const LENGTHS = new Map(CAROLS.map((c) => [c.id, length(c)]));
/** Previews play the first two lines. */
const PREVIEW_END = new Map(CAROLS.map((c) => [c.id, beatAfterLines(buildTimeline(c), 2)]));

type Props = {
  value: string;
  onChange: (next: string) => void;
  /** The choir's voices, so the preview sounds like the real thing. */
  parts: readonly VoicePart[];
  /** Whether the carolers play their instruments in the preview. */
  band?: boolean;
};

export function CarolPicker({ value, onChange, parts, band = true }: Props) {
  const [playing, setPlaying] = useState<string | null>(null);
  const player = useRef<CarolPlayer | null>(null);

  useEffect(() => () => player.current?.stop(), []);

  function preview(carol: Carol) {
    player.current?.stop();
    player.current = null;
    if (playing === carol.id) {
      setPlaying(null);
      return;
    }
    const p = new CarolPlayer(carol, {
      parts,
      band: band ? bandFor(parts.length) : [],
      toBeat: PREVIEW_END.get(carol.id),
      delay: 0.05,
      onEnd: () => setPlaying((current) => (current === carol.id ? null : current)),
    });
    p.start();
    player.current = p;
    setPlaying(carol.id);
    onChange(carol.id);
  }

  return (
    <fieldset>
      <legend className="sr-only">Carol</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {CAROLS.map((c) => {
          const isPlaying = playing === c.id;
          return (
            <div
              key={c.id}
              className="flex items-center gap-3 rounded-3xl py-2 pr-4 pl-2 transition hover:bg-surface has-checked:bg-surface has-checked:ring-3 has-checked:ring-primary has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-ink"
            >
              <button
                type="button"
                onClick={() => preview(c)}
                aria-label={isPlaying ? `Stop the ${c.title} preview` : `Play a preview of ${c.title}`}
                className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-base transition ${
                  isPlaying
                    ? "bg-primary text-on-primary"
                    : "bg-[color-mix(in_oklab,var(--primary),transparent_80%)] hover:bg-[color-mix(in_oklab,var(--primary),transparent_60%)]"
                }`}
              >
                <span aria-hidden="true">{isPlaying ? "■" : "▶"}</span>
              </button>
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1">
                <input
                  type="radio"
                  name="builder-carol"
                  value={c.id}
                  checked={value === c.id}
                  onChange={() => onChange(c.id)}
                  className="sr-only"
                />
                <span className="min-w-0 flex-1">
                  <span className="block leading-tight font-extrabold">{c.title}</span>
                  <span className="block text-sm text-ink-soft">{c.blurb}</span>
                </span>
                <span className="text-sm text-ink-soft tabular-nums">{LENGTHS.get(c.id)}</span>
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

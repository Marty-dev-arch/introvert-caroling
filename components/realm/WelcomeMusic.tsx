"use client";

import { useEffect, useRef, useState } from "react";
import { getCarol } from "@/lib/carols";
import type { VoicePart } from "@/lib/characters";
import { CarolPlayer, getAudioContext } from "@/lib/synth";

/** Played in turn, from a random starting point. */
const PLAYLIST = [
  "jingle-bells",
  "silent-night",
  "deck-the-halls",
  "o-christmas-tree",
  "we-wish-you",
  "joy-to-the-world",
];
/** A light music-box arrangement, softer than a full carol. */
const PARTS: VoicePart[] = ["soprano", "alto", "bass"];
const VOLUME = 0.4;
const GAP_MS = 1800;
/** Remembers a visitor who turned the music off. */
const STORAGE_KEY = "welcome-music";
/** Fallback when the browser requires user interaction before sound. */
const GESTURES = ["pointerdown", "pointerup", "keydown", "touchend"] as const;

class Playlist {
  private player: CarolPlayer | null = null;
  private timer: number | undefined;
  private index = Math.floor(Math.random() * PLAYLIST.length);
  playing = false;

  constructor(private readonly onTitle: (title: string | null) => void) {}

  play() {
    this.stopCurrent();
    this.playing = true;
    const carol = getCarol(PLAYLIST[this.index % PLAYLIST.length]);
    if (!carol) return;
    this.player = new CarolPlayer(carol, {
      parts: PARTS,
      volume: VOLUME,
      delay: 0.4,
      onEnd: () => {
        this.index++;
        this.timer = window.setTimeout(() => this.play(), GAP_MS);
      },
    });
    this.player.start();
    this.player.setMuted(document.hidden);
    this.onTitle(carol.title);
  }

  setMuted(muted: boolean) {
    this.player?.setMuted(muted);
  }

  stop() {
    this.stopCurrent();
    this.playing = false;
    this.onTitle(null);
  }

  private stopCurrent() {
    window.clearTimeout(this.timer);
    this.player?.stop();
    this.player = null;
  }
}

/** Try autoplay on arrival, respecting the visitor's last choice. */
export function WelcomeMusic() {
  const [title, setTitle] = useState<string | null>(null);
  const playlist = useRef<Playlist | null>(null);
  const autoplay = useRef<AbortController | null>(null);

  useEffect(() => {
    const list = new Playlist(setTitle);
    playlist.current = list;

    const controller = new AbortController();
    autoplay.current = controller;
    const { signal } = controller;

    async function tryStart(event?: Event) {
      if (event?.target instanceof Element && event.target.closest("[data-music-toggle]")) return;
      try {
        const ctx = getAudioContext();
        await ctx.resume();
        // A blocked resume can resolve after navigation or a manual toggle.
        if (signal.aborted || ctx.state !== "running") return;
      } catch {
        return; // Leave the gesture listeners available for another attempt.
      }
      controller.abort();
      list.play();
    }

    let turnedOff = false;
    try {
      turnedOff = localStorage.getItem(STORAGE_KEY) === "off";
    } catch {
      // storage blocked: treat as a first visit
    }
    if (!turnedOff) {
      for (const type of GESTURES)
        window.addEventListener(type, tryStart, { capture: true, signal });
      void tryStart();
    }

    const onVisibility = () => list.setMuted(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", onVisibility);
      list.stop();
    };
  }, []);

  const playing = title !== null;

  const toggle = () => {
    const list = playlist.current;
    if (!list) return;
    autoplay.current?.abort();
    const next = !list.playing;
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      // storage blocked: the choice lasts for this visit only
    }
    if (next) list.play();
    else list.stop();
  };

  return (
    <button
      type="button"
      data-music-toggle
      aria-pressed={playing}
      aria-label={
        playing ? `Turn music off. Now playing ${title}` : "Play music"
      }
      onClick={toggle}
      className="music-toggle"
    >
      <span aria-hidden="true" className="music-bars" data-on={playing}>
        <span />
        <span />
        <span />
        <span />
      </span>
      <span aria-hidden="true" className="music-label">
        {playing ? title : "Play music"}
      </span>
    </button>
  );
}

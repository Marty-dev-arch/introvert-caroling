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
/** Events that count as a user gesture, which browsers require before sound. */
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

/**
 * Background carols for the welcome page, with an on/off button.
 * Browsers only allow sound after the visitor interacts, so the music starts on
 * their first tap, click or key press (unless they turned it off before).
 */
export function WelcomeMusic() {
  const [title, setTitle] = useState<string | null>(null);
  const playlist = useRef<Playlist | null>(null);
  /** Stops waiting for a first gesture (once the visitor has chosen with the button). */
  const stopListeningRef = useRef<() => void>(() => {});

  useEffect(() => {
    const list = new Playlist(setTitle);
    playlist.current = list;

    const stopListening = () => {
      for (const type of GESTURES)
        window.removeEventListener(type, onGesture, true);
    };
    stopListeningRef.current = stopListening;

    function onGesture(event: Event) {
      // The music button handles its own clicks.
      if (
        event.target instanceof Element &&
        event.target.closest("[data-music-toggle]")
      )
        return;
      const ctx = getAudioContext();
      void ctx.resume().then(() => {
        if (ctx.state !== "running" || list.playing) return;
        stopListening();
        list.play();
      });
    }

    let turnedOff = false;
    try {
      turnedOff = localStorage.getItem(STORAGE_KEY) === "off";
    } catch {
      // storage blocked: treat as a first visit
    }
    if (!turnedOff) {
      for (const type of GESTURES)
        window.addEventListener(type, onGesture, true);
    }

    const onVisibility = () => list.setMuted(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopListening();
      document.removeEventListener("visibilitychange", onVisibility);
      list.stop();
    };
  }, []);

  const playing = title !== null;

  const toggle = () => {
    const list = playlist.current;
    if (!list) return;
    stopListeningRef.current();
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

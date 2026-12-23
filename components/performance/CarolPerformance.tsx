"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Choir } from "@/components/Choir";
import { Entrance } from "@/components/realm/Entrance";
import { Flourish } from "@/components/realm/Scenery";
import { bandFor } from "@/lib/band";
import { CAROLS, getCarol, type Carol } from "@/lib/carols";
import { getCharacter, type VoicePart } from "@/lib/characters";
import { formatOpenDate, msUntilOpen } from "@/lib/lock";
import { doorName, type CarolPayload } from "@/lib/payload";
import { nextScene, type SceneId } from "@/lib/scenes";
import { CarolPlayer } from "@/lib/synth";
import { buildTimeline, lineAt } from "@/lib/timeline";
import { useLanguage } from "@/lib/use-language";
import { Countdown } from "./Countdown";
import { MOVES, dance } from "./dance";
import { Door } from "./Door";
import { Finale } from "./Finale";
import { FxLayer, type FxHandle } from "./FxLayer";
import { LanguageToggle } from "./LanguageToggle";
import { Lyrics } from "./Lyrics";
import { Reactions } from "./Reactions";
import { useBubble } from "./useBubble";
import { useChoreography } from "./useChoreography";
import { useNowSeconds } from "./useNow";

type Stage = "door" | "greeting" | "singing" | "done";

/** Seconds between opening the door and the first note (the greeting). */
const GREETING = 1.9;
const AGAIN = 0.7;

/** How long the magic flash takes to cover the stage, before the scene changes. */
const MAGIC_SWAP = 320;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Everyone hops, one after another. Skipped when the device asks for less motion. */
function hop(container: HTMLElement | null) {
  if (!container || calm()) return;
  container.querySelectorAll<HTMLElement>(".character").forEach((el, i) => {
    el.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-22%)" }, { transform: "translateY(0)" }],
      { duration: 460, delay: i * 80, easing: "cubic-bezier(.3,1.5,.5,1)" },
    );
  });
}

/** The locked door rattles. */
function rattle(stage: HTMLElement | null) {
  const door = stage?.querySelector<HTMLElement>(".door");
  if (!door || calm()) return;
  door.animate(
    [
      { translate: "0 0" },
      { translate: "-6px 0" },
      { translate: "6px 0" },
      { translate: "-4px 0" },
      { translate: "4px 0" },
      { translate: "0 0" },
    ],
    { duration: 420, easing: "ease-in-out" },
  );
}

type Props = {
  carol: CarolPayload;
  /** Shown to the sender from the builder: no ads or "carol back", and the lock can be skipped. */
  preview?: boolean;
  gift?: string;
  onDoorOpen?: () => void;
};

export function CarolPerformance({ carol, preview = false, gift, onDoorOpen }: Props) {
  const { language, copy, setLanguage } = useLanguage(carol.lg);
  const from = doorName(carol, language);

  // The sender's carol first; after it, the visitor can request another.
  const [songId, setSongId] = useState(carol.s);
  const song = getCarol(songId) ?? CAROLS[0];
  const timeline = useMemo(() => buildTimeline(song), [song]);
  const parts = useMemo(
    () => carol.ch.map((id) => getCharacter(id)?.part).filter((p): p is VoicePart => p !== undefined),
    [carol.ch],
  );
  // The carolers' instruments, unless the sender asked for voices only.
  const band = useMemo(() => (carol.nb ? [] : bandFor(carol.ch.length)), [carol.nb, carol.ch.length]);

  const [stage, setStage] = useState<Stage>("door");
  const [line, setLine] = useState(-1);
  const [muted, setMuted] = useState(false);
  const [round, setRound] = useState(0);
  /** What the choir calls out as the door opens, when it isn't the usual greeting. */
  const [greeting, setGreeting] = useState<string | null>(null);
  const [candies, setCandies] = useState(0);
  const [scene, setScene] = useState<SceneId>(carol.sc ?? "porch");
  const [magicCount, setMagicCount] = useState(0);
  /** Read aloud by screen readers: scene changes and song requests. */
  const [announcement, setAnnouncement] = useState("");
  const { bubble, say } = useBubble();

  const player = useRef<CarolPlayer | null>(null);
  const sweep = useRef<HTMLSpanElement>(null);
  const endCard = useRef<HTMLDivElement>(null);
  const choirBox = useRef<HTMLDivElement>(null);
  const stageBox = useRef<HTMLDivElement>(null);
  const fx = useRef<FxHandle>(null);
  const magicTimer = useRef<number | undefined>(undefined);
  const halfwayDone = useRef(false);
  const dances = useRef(0);

  // "Open on" lock: checked against the visitor's own clock, once the page is in the browser.
  const now = useNowSeconds(Boolean(carol.od));
  const [openedAnyway, setOpenedAnyway] = useState(false);
  const locked =
    Boolean(carol.od) && now !== null && !openedAnyway && msUntilOpen(carol.od!, new Date(now * 1000)) > 0;
  const wasLocked = useRef(false);

  // The lock lifts while the page is open: a little celebration.
  useEffect(() => {
    if (wasLocked.current && !locked && stage === "door") {
      fx.current?.confetti();
      say(copy.ready);
    }
    wasLocked.current = locked;
  }, [locked, stage, say, copy.ready]);

  // Follow the audio clock: which line is sung, and how far through it.
  useEffect(() => {
    if (stage !== "greeting" && stage !== "singing") return;
    let frame = 0;
    const tick = () => {
      const p = player.current;
      if (p) {
        const beat = p.beatNow();
        const index = lineAt(timeline, beat);
        setLine((prev) => (prev === index ? prev : index));
        if (beat >= 0) setStage((s) => (s === "greeting" ? "singing" : s));
        const current = timeline.lines[index];
        if (current && sweep.current) {
          const pct = Math.min(
            100,
            Math.max(0, ((beat - current.start) / (current.end - current.start)) * 100),
          );
          sweep.current.style.setProperty("--p", `${pct.toFixed(1)}%`);
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [stage, timeline]);

  // Move focus to the message when the song ends, for keyboard and screen reader users.
  const privateShow = !!onDoorOpen;
  useEffect(() => {
    if (stage === "done") {
      endCard.current?.focus();
      if (privateShow) endCard.current?.scrollIntoView({ block: "start" });
    }
  }, [stage, privateShow]);

  // Stop the music (and a pending magic trick) if the visitor leaves the page.
  useEffect(
    () => () => {
      player.current?.stop();
      window.clearTimeout(magicTimer.current);
    },
    [],
  );

  /** Poof! A flash, a burst of stars, a twirl, and the carolers are somewhere new. */
  function magic() {
    halfwayDone.current = true;
    const next = nextScene(scene);
    setMagicCount((n) => n + 1);
    const rect = stageBox.current?.getBoundingClientRect();
    if (rect) fx.current?.sparkles(rect);
    dance(choirBox.current, "spin", { stagger: 60 });
    window.clearTimeout(magicTimer.current);
    magicTimer.current = window.setTimeout(() => {
      setScene(next);
      setAnnouncement(copy.nowAt(next));
      say(next === "porch" ? copy.backHome : copy.arrived(next));
    }, MAGIC_SWAP);
  }

  useChoreography({
    stage,
    line,
    lineCount: timeline.lines.length,
    size: carol.ch.length,
    choir: choirBox,
    halfwayDone,
    onHalfway: magic,
  });

  function giveCandy(button: HTMLElement) {
    const target = choirBox.current?.getBoundingClientRect();
    if (target) fx.current?.candy(button.getBoundingClientRect(), target);
    setCandies((n) => n + 1);
    window.setTimeout(() => {
      hop(choirBox.current);
      say(copy.candyThanks);
    }, 650);
  }

  function thank() {
    say(copy.thanks[Math.floor(Math.random() * copy.thanks.length)]);
    hop(choirBox.current);
    const target = choirBox.current?.getBoundingClientRect();
    if (target) fx.current?.hearts(target);
  }

  function celebrate() {
    fx.current?.confetti();
    hop(choirBox.current);
    say(copy.yehey);
  }

  /** Everyone dances, each with their own move. */
  function party() {
    const turn = dances.current++;
    dance(choirBox.current, "jump", { stagger: 130, each: (i) => MOVES[(i + turn) % MOVES.length] });
    const target = choirBox.current?.getBoundingClientRect();
    if (target) window.setTimeout(() => fx.current?.hearts(target), 500);
    say(copy.danceCalls[turn % copy.danceCalls.length]);
  }

  function sing(delay: number, carolToSing: Carol = song) {
    player.current?.stop();
    const p = new CarolPlayer(carolToSing, { parts, band, delay, onEnd: () => setStage("done") });
    p.setMuted(muted);
    p.start(); // inside the tap handler, so the browser allows sound
    // The first time the door swings open, a burst of light comes out.
    if (stage === "door") {
      window.setTimeout(() => {
        const rect = stageBox.current?.getBoundingClientRect();
        if (rect) fx.current?.sparkles(rect);
      }, 380);
    }
    player.current = p;
    setLine(-1);
    setRound((r) => r + 1);
    setStage("greeting");
  }

  function openDoor() {
    onDoorOpen?.();
    if (locked && carol.od) {
      rattle(stageBox.current);
      say(copy.lockedBubble(formatOpenDate(carol.od, copy.locale, { weekday: false })));
      return;
    }
    sing(GREETING);
  }

  /** An encore: the choir sings the carol the visitor asked for. */
  function request(id: string) {
    const next = getCarol(id);
    if (!next) return;
    setSongId(id);
    setGreeting(copy.requested(next.title));
    setAnnouncement(copy.nowSinging(next.title));
    sing(AGAIN, next);
  }

  function skip() {
    player.current?.stop();
    setStage("done");
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    player.current?.setMuted(next);
  }

  const performing = stage === "greeting" || stage === "singing";
  const openDate = carol.od ? formatOpenDate(carol.od, copy.locale, { weekday: false }) : "";
  const cheers = (
    <Reactions
      onCandy={giveCandy}
      onThanks={thank}
      onConfetti={celebrate}
      onMagic={magic}
      onDance={party}
      candies={candies}
      copy={copy}
    />
  );

  return (
    <div className="stage relative flex flex-col items-center text-center" lang={copy.locale}>
      {/* The show opens: clouds part, the curtain draws back, then the knock. */}
      <Entrance eyebrow={copy.presents(from)} title={copy.carolFor(carol.to)} />
      <FxLayer ref={fx} />
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="stage-intro mb-6 [--d:2.6s]">
        <LanguageToggle value={language} onChange={setLanguage} />
      </div>

      <p className="info-eyebrow stage-eyebrow stage-intro [--d:2s]">
        {locked ? copy.notYet : stage === "door" ? copy.knock : `♪ ${song.title} ♪`}
      </p>
      <h1 className="realm-title stage-title mt-2 text-[clamp(1.6rem,5vw,2.6rem)] text-balance">
        {copy.isCaroling(from)}
      </h1>
      <Flourish className="stage-intro mt-2 w-40 [--d:2.3s]" />

      <div
        ref={stageBox}
        className="stage-door stage-intro relative mt-10 [--d:2.35s]"
        data-open={stage !== "door"}
        data-locked={locked || undefined}
      >
        <span aria-hidden="true" className="stage-rays" />
        <Door
          open={stage !== "door"}
          onOpen={openDoor}
          from={from}
          sign={locked ? `🔒 ${openDate}` : copy.doorSign}
          label={locked ? copy.lockedDoor(openDate) : copy.doorLabel(from)}
          scene={scene}
          magic={magicCount}
        >
          {stage === "greeting" ? (
            <p className="greet-bubble">{greeting ?? (round > 1 ? copy.oneMore : copy.greeting)}</p>
          ) : bubble ? (
            <p key={bubble.id} className="greet-bubble">
              {bubble.text}
            </p>
          ) : null}
          <div ref={choirBox} className="absolute inset-x-[5%] bottom-[13%]">
            <Choir
              ids={carol.ch}
              state={stage === "singing" ? "sing" : "idle"}
              beatSeconds={60 / song.bpm}
              floor={false}
              size="w-1/4"
              eager
              band={!carol.nb}
            />
          </div>
        </Door>

        {/* Behind a locked door the choir can't be seen, so its reply shows on the door. */}
        {locked && bubble ? (
          <p key={bubble.id} className="greet-bubble locked-bubble">
            {bubble.text}
          </p>
        ) : null}

        {stage !== "door" ? (
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            className="btn-soft absolute -top-5 -right-5 z-30 size-12 p-0 text-xl"
          >
            <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
            <span className="sr-only">{copy.mute}</span>
          </button>
        ) : null}
      </div>

      {stage === "door" && locked && carol.od && now !== null ? (
        <div className="stage-intro mt-10 w-full max-w-md [--d:2.7s]">
          <Countdown
            od={carol.od}
            now={now}
            copy={copy}
            onOpenAnyway={preview ? () => setOpenedAnyway(true) : undefined}
          />
        </div>
      ) : stage === "door" ? (
        <p className="stage-hint stage-intro mt-12 max-w-sm text-lg text-balance [--d:2.7s]">
          <span aria-hidden="true">👆 </span>
          {copy.tapDoor} <span aria-hidden="true">🔊</span>
        </p>
      ) : null}

      {performing ? (
        <>
          <div className="mt-10 w-full">
            <Lyrics lines={timeline.lines} index={line} sweepRef={sweep} />
          </div>
          <div className="mt-1">{cheers}</div>
          <button type="button" onClick={skip} className="stage-skip mt-3">
            {copy.skip} <span aria-hidden="true">→</span>
          </button>
        </>
      ) : null}

      {stage === "done" ? (
        <Finale
          gift={gift}
          ref={endCard}
          carol={carol}
          song={song}
          copy={copy}
          preview={preview}
          cheers={cheers}
          onSingAgain={() => {
            setGreeting(null);
            sing(AGAIN);
          }}
          onRequest={request}
        />
      ) : null}

      {stage !== "door" ? (
        <details className="stage-lyrics mt-12 w-full max-w-md p-5 text-left">
          <summary className="cursor-pointer">{copy.allLyrics}</summary>
          <div className="mt-3 space-y-1 text-ink-soft">
            {timeline.lines.map((l, i) => (
              <p key={i}>{l.text}</p>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}

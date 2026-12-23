"use client";

import { use, useEffect, useRef, useState } from "react";
import { browser } from "react-dom";
import { useSearchParams } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Choir } from "@/components/Choir";
import { PanelCorners } from "@/components/realm/InfoPage";
import { SceneBackdrop } from "@/components/performance/Scene";
import { Flourish } from "@/components/realm/Scenery";
import { LetterCard } from "@/components/LetterCard";
import { CAROLS, DEFAULT_CAROL, getCarol } from "@/lib/carols";
import { namesFromLink } from "@/lib/links";
import { formatOpenDate, isOpenDate } from "@/lib/lock";
import { DEFAULT_SCENE, SCENE_TITLES, isSceneId, type SceneId } from "@/lib/scenes";
import { isLanguage, type Language } from "@/lib/stage-copy";
import { getTheme } from "@/lib/themes";
import {
  DEFAULT_CHOIR,
  getCharacter,
  isCharacterId,
  MAX_CHOIR,
  type CharacterId,
  type VoicePart,
} from "@/lib/characters";
import {
  LIMITS,
  carolPath,
  cleanMessage,
  cleanName,
  cleanMobile,
  cleanPamaskoLink,
  cleanQrPh,
  doorName,
  normalizeCarol,
} from "@/lib/payload";
import { useTheme } from "@/lib/use-theme";
import { CarolPicker } from "./CarolPicker";
import { CharacterPicker } from "./CharacterPicker";
import { MessageForm, type MessageFields } from "./MessageForm";
import { BandSwitch, LanguageChoice } from "./ExtrasFields";
import { OpenDateField } from "./OpenDateField";
import { PamaskoFields, isPamaskoMode, type PamaskoValue } from "./PamaskoFields";
import { PreviewDialog } from "./PreviewDialog";
import { ShareActions, type Missing } from "./ShareActions";
import { ScenePicker } from "./ScenePicker";
import { ThemePicker } from "./ThemePicker";

const DRAFT_KEY = "carol-draft";

/** What the person is typing. Kept raw (not trimmed) so typing feels normal. */
/** What the person is typing. `od` is the optional "open on" date (YYYY-MM-DD, or "" for any time). */
type Draft = MessageFields &
  PamaskoValue & {
    ch: CharacterId[];
    s: string;
    sc: SceneId;
    od: string;
    /** Language of the friend's carol page. */
    lg: Language;
    /** True when the carolers sing without instruments. */
    nb: boolean;
  };

const EMPTY_DRAFT: Draft = {
  identity: "surprise",
  ch: [...DEFAULT_CHOIR],
  s: DEFAULT_CAROL,
  sc: DEFAULT_SCENE,
  od: "",
  lg: "en",
  nb: false,
  f: "",
  to: "",
  m: "",
  pm: "none",
  pn: "",
  pq: "",
  p: "",
};

function loadDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Partial<Draft> | null;
    if (!saved || typeof saved !== "object") return EMPTY_DRAFT;
    const text = (v: unknown) => (typeof v === "string" ? v : "");
    const ch = Array.isArray(saved.ch)
      ? [...new Set(saved.ch.filter(isCharacterId))].slice(0, MAX_CHOIR)
      : EMPTY_DRAFT.ch;
    return {
      ch,
      identity: saved.identity === "open" || saved.identity === "anonymous" ? saved.identity : "surprise",
      s: typeof saved.s === "string" && CAROLS.some((c) => c.id === saved.s) ? saved.s : DEFAULT_CAROL,
      sc: isSceneId(saved.sc) ? saved.sc : DEFAULT_SCENE,
      od: isOpenDate(saved.od) ? saved.od : "",
      lg: isLanguage(saved.lg) ? saved.lg : "en",
      nb: saved.nb === true,
      f: text(saved.f).slice(0, LIMITS.name),
      to: text(saved.to).slice(0, LIMITS.name),
      m: text(saved.m).slice(0, LIMITS.message * 2),
      p: text(saved.p).slice(0, LIMITS.link),
      pn: text(saved.pn).slice(0, 20),
      pq: cleanQrPh(saved.pq) ?? "",
      // Drafts from before the GCash/Maya option only had a link.
      pm: isPamaskoMode(saved.pm) ? saved.pm : text(saved.p).trim() ? "link" : "none",
    };
  } catch {
    return EMPTY_DRAFT;
  }
}

/**
 * "Carol back" links from a carol (/create?to=…&from=…) fill in the names, swapped from the carol
 * they came from. Read once when the builder opens; the rest of the draft is kept.
 */
function withLinkNames(draft: Draft, params: URLSearchParams): Draft {
  return { ...draft, ...namesFromLink(params, LIMITS.name) };
}

const STEPS = [
  {
    id: "choir",
    label: "Choir",
    title: "Pick your choir",
    hint: "Up to four. They line up in the order you pick them.",
  },
  {
    id: "colour",
    label: "Colour",
    title: "Choose a colour",
    hint: "Your friend’s front door and the glow of their sky wear this colour.",
  },
  {
    id: "scene",
    label: "Scene",
    title: "Choose a scene",
    hint: "Where your carolers start. A magic trick takes them on to the next one.",
  },
  { id: "carol", label: "Carol", title: "Choose a carol", hint: "Tap ▶ to hear how your choir sounds." },
  {
    id: "message",
    label: "Message",
    title: "Write your message",
    hint: "Who it’s for, who it’s from, and a little note.",
  },
  { id: "send", label: "Send", title: "Preview and send", hint: "Watch it once, then copy the link." },
] as const;

const LAST = STEPS.length - 1;
const CHOIR_STEP = STEPS.findIndex((s) => s.id === "choir");
const MESSAGE_STEP = STEPS.findIndex((s) => s.id === "message");

/** What still needs fixing, and the step (0-based) where each thing is fixed. */
function checkDraft(draft: Draft) {
  const named = draft.identity !== "anonymous";
  const usesWallet = named && (draft.pm === "gcash" || draft.pm === "maya");
  const wallet = draft.pm === "maya" ? "Maya" : "GCash";
  // A wallet needs a valid number, a QR, or both; a half-typed number is an error even with a QR.
  const numberError = usesWallet && (draft.pn.trim() ? !cleanMobile(draft.pn) : !draft.pq);
  const linkError = named && draft.pm === "link" && draft.p.trim() !== "" && !cleanPamaskoLink(draft.p);
  const tooLong = Array.from(draft.m).length > LIMITS.message;
  const missing: Missing[] = [
    draft.ch.length === 0 && { text: "Pick at least one caroler.", step: CHOIR_STEP },
    named && !cleanName(draft.f) && {
      text: "Add your name in the From box.",
      step: MESSAGE_STEP,
    },
    tooLong && {
      text: `Shorten your message to ${LIMITS.message} characters.`,
      step: MESSAGE_STEP,
    },
    numberError && {
      text: draft.pn.trim()
        ? `Fix your ${wallet} number, or clear it.`
        : `Add your ${wallet} number or QR, or choose No pamasko.`,
      step: MESSAGE_STEP,
    },
    linkError && {
      text: "Fix the pamasko link, or choose No pamasko.",
      step: MESSAGE_STEP,
    },
  ].filter((m): m is Missing => typeof m === "object" && m !== null);
  return { usesWallet, numberError, linkError, missing };
}

type StepState = "current" | "done" | "open" | "locked";

/** The progress bar along the top: a numbered stop per step, joined by a line. */
function Stepper({
  current,
  states,
  onGo,
}: {
  current: number;
  states: StepState[];
  onGo: (step: number) => void;
}) {
  return (
    <nav aria-label="Steps">
      <ol
        className="stepper"
        style={{ "--progress": current / LAST, "--count": STEPS.length } as React.CSSProperties}
      >
        {STEPS.map((step, i) => {
          const state = states[i];
          return (
            <li key={step.label} data-state={state}>
              <button
                type="button"
                onClick={() => onGo(i)}
                disabled={state === "locked"}
                aria-current={state === "current" ? "step" : undefined}
                className="stepper-stop"
              >
                <span aria-hidden="true" className="stepper-dot">
                  <span>{state === "done" ? "✓" : i + 1}</span>
                </span>
                <span className="stepper-label">
                  <span className="sr-only">
                    Step {i + 1}
                    {state === "done" ? ", done" : ""}:{" "}
                  </span>
                  {step.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function CarolBuilder() {
  use(browser("The draft is saved in localStorage."));

  // From Next.js, not window.location: when arriving from another page, the address bar
  // still shows the old page while this first renders.
  const linkParams = useSearchParams();
  const [draft, setDraft] = useState<Draft>(() =>
    withLinkNames(loadDraft(), new URLSearchParams(linkParams)),
  );
  const [theme, setTheme] = useTheme();
  const [previewing, setPreviewing] = useState(false);
  const [step, setStep] = useState(0);
  // The furthest step reached. A finished draft from an earlier visit opens every step.
  const [furthest, setFurthest] = useState(() => (checkDraft(draft).missing.length === 0 ? LAST : 0));
  const [blocked, setBlocked] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Storage full or blocked; the builder still works, it just won't remember.
    }
  }, [draft]);

  // Names from a "Carol back" link are now in the draft; drop them from the address so a refresh
  // doesn't overwrite anything typed since.
  const hasLinkNames = linkParams.has("to") || linkParams.has("from");
  useEffect(() => {
    if (!hasLinkNames) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("to");
    url.searchParams.delete("from");
    window.history.replaceState(window.history.state, "", url);
  }, [hasLinkNames]);

  // After moving between steps, bring the step's top into view and put focus on its title.
  useEffect(() => {
    if (!moved.current) return;
    const box = top.current;
    if (box && box.getBoundingClientRect().top < 0) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      box.scrollIntoView({
        block: "start",
        behavior: smooth ? "smooth" : "auto",
      });
    }
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const { usesWallet, numberError, linkError, missing } = checkDraft(draft);

  // Only the chosen pamasko method goes into the link.
  const carol = normalizeCarol({
    ...draft,
    t: theme,
    w: usesWallet ? draft.pm : undefined,
    n: usesWallet ? draft.pn : undefined,
    q: usesWallet ? draft.pq : undefined,
    p: draft.pm === "link" ? draft.p : undefined,
  });
  const song = getCarol(carol.s);
  const path = missing.length === 0 ? carolPath(carol) : null;

  /** Problems that stop you leaving a step. */
  const stoppers = missing.filter((m) => m.step === step);
  const finished = (i: number) => i !== LAST && !missing.some((m) => m.step === i);
  const states: StepState[] = STEPS.map((_, i) =>
    i === step ? "current" : i > furthest ? "locked" : finished(i) ? "done" : "open",
  );

  function go(next: number) {
    moved.current = true;
    setBlocked(false);
    setStep(next);
    setFurthest((f) => Math.max(f, next));
  }

  function next() {
    if (stoppers.length) {
      setBlocked(true);
      return;
    }
    go(step + 1);
  }

  const current = STEPS[step];

  return (
    <>
      <div className="builder grid gap-12 pt-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div ref={top} className="min-w-0 scroll-mt-4">
          <Stepper current={step} states={states} onGo={go} />

          <section key={step} aria-labelledby="step-title" className="step-panel quest-panel mt-6">
            <PanelCorners />
            <div className="mb-5 flex items-center gap-5">
              <span aria-hidden="true" className="quest-marker">
                <span>{step + 1}</span>
              </span>
              <div>
                <h2 id="step-title" ref={heading} tabIndex={-1} className="step-title outline-none">
                  {current.title}
                </h2>
                <p className="mt-1 text-ink-soft">{current.hint}</p>
              </div>
            </div>

            {current.id === "choir" ? (
              <CharacterPicker
                value={draft.ch}
                onChange={(fn) => setDraft((d) => ({ ...d, ch: fn(d.ch) }))}
              />
            ) : current.id === "colour" ? (
              <>
                <ThemePicker value={theme} onChange={setTheme} />
                <p className="mt-5 text-sm text-ink-soft">
                  Your friend will see {getTheme(theme).name}. Watch the full preview to see it on the door,
                  or look for its glow on the horizon above.
                </p>
              </>
            ) : current.id === "scene" ? (
              <>
                <ScenePicker value={draft.sc} onChange={(sc) => update({ sc })} />
                <p className="mt-5 text-sm text-ink-soft">
                  Starting at <span className="font-bold text-ink">{SCENE_TITLES[draft.sc]}</span>. Halfway
                  through the song the carolers do a magic trick and move on, and your friend can tap ✨ Magic
                  trick to keep going.
                </p>
              </>
            ) : current.id === "carol" ? (
              <>
                <CarolPicker
                  value={draft.s}
                  onChange={(s) => update({ s })}
                  parts={draft.ch
                    .map((id) => getCharacter(id)?.part)
                    .filter((p): p is VoicePart => p !== undefined)}
                  band={!draft.nb}
                />
                <div className="mt-8">
                  <BandSwitch on={!draft.nb} size={draft.ch.length} onChange={(on) => update({ nb: !on })} />
                </div>
              </>
            ) : current.id === "message" ? (
              <>
                <MessageForm value={draft} onChange={update} />
                <div className="mt-8">
                  <LanguageChoice value={draft.lg} onChange={(lg) => update({ lg })} />
                </div>
                <div className="mt-8">
                  {draft.identity === "anonymous" ? <p>Anonymous carols leave out pamasko details.</p> : <PamaskoFields
                    value={draft}
                    onChange={update}
                    numberError={numberError}
                    linkError={linkError}
                  />}
                </div>
                <div className="mt-8">
                  <OpenDateField value={draft.od} onChange={(od) => update({ od })} />
                </div>
              </>
            ) : (
              <div className="grid gap-8">
                <div className="send-card">
                  <p className="porch-card-title">Watch it first</p>
                  <p className="mt-1 text-ink-soft">
                    The knock, the door, your choir singing {song?.title}, then your note, just as{" "}
                    {carol.to || "your friend"} will see it.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPreviewing(true)}
                    disabled={draft.ch.length === 0}
                    className="btn-soft mt-4 w-full sm:w-auto"
                  >
                    <span aria-hidden="true">▶</span> Watch the full preview
                  </button>
                </div>

                <div>
                  <ShareActions path={path} missing={missing} from={doorName(carol)} onFix={go} />
                  <p className="mt-4 text-sm text-ink-soft">Your draft is saved on this device.</p>
                </div>
              </div>
            )}
          </section>

          {/* Back and Next stay in reach at the bottom of the screen, with anything blocking Next above them. */}
          <div className="stepper-dock mt-10">
            {blocked && stoppers.length ? (
              <div role="alert" className="step-blocked mb-3">
                <p className="font-extrabold">Before you go on:</p>
                <ul className="mt-1 list-disc pl-5">
                  {stoppers.map((m) => (
                    <li key={m.text}>{m.text}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="stepper-nav">
              <button
                type="button"
                onClick={() => go(step - 1)}
                disabled={step === 0}
                className="btn-soft px-5"
              >
                <span aria-hidden="true">←</span> Back
              </button>
              <p aria-hidden="true" className="stepper-count hidden flex-1 text-center text-sm sm:block">
                Step {step + 1} of {STEPS.length}
              </p>
              {step < LAST ? (
                <button type="button" onClick={next} className="btn-candy flex-1 px-5 text-base sm:flex-none">
                  Next: {STEPS[step + 1].label} <span aria-hidden="true">→</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <aside aria-label="Live preview" className="lg:sticky lg:top-6 lg:self-start">
          <div className="porch-card">
            <div className="porch-card-frame">
              <div className="porch-card-inner">
                <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
                  <p className="porch-card-title flex items-center gap-2.5">
                    <span aria-hidden="true" className="live-dot" />
                    Live preview
                  </p>
                  <p className="truncate text-sm text-ink-soft">
                    <span aria-hidden="true">♪ </span>
                    {song?.title}
                  </p>
                </div>

                {/* A peek behind the door: the choir in the scene they start in */}
                <div className="mini-porch">
                  <SceneBackdrop scene={draft.sc} />
                  {draft.ch.length ? (
                    <Choir
                      ids={draft.ch}
                      floor={false}
                      size="w-1/4 max-w-24"
                      className="mini-porch-choir"
                      eager
                      band={!draft.nb}
                    />
                  ) : (
                    <p className="relative z-10 grid h-full place-items-center px-6 text-center text-sm text-white/80">
                      Nobody&rsquo;s here yet. Pick a caroler in step 1.
                    </p>
                  )}
                  {draft.sc === "porch" ? (
                    <span aria-hidden="true" className="mini-porch-mat">
                      Maligayang Pasko
                    </span>
                  ) : null}
                </div>

                <Flourish className="mx-auto mt-5 w-40" />

                <LetterCard
                  from={carol.identity === "anonymous" ? doorName(carol) : carol.f}
                  to={carol.to}
                  message={cleanMessage(draft.m)}
                  className="px-6 pt-3 pb-5"
                />
                {draft.od ? (
                  <p className="-mt-2 px-6 pb-4 text-sm text-ink-soft">
                    <span aria-hidden="true">🔒 </span>
                    Opens on {formatOpenDate(draft.od, "en-PH")}
                  </p>
                ) : null}

                <div className="px-5 pb-6">
                  <button
                    type="button"
                    onClick={() => setPreviewing(true)}
                    disabled={draft.ch.length === 0}
                    className="btn-soft w-full"
                  >
                    <span aria-hidden="true">▶</span> Watch the full preview
                  </button>
                </div>
              </div>
            </div>
          </div>

          <AdSlot className="mt-10" />
        </aside>
      </div>

      <PreviewDialog carol={carol} open={previewing} onClose={() => setPreviewing(false)} />
    </>
  );
}

/**
 * Dance moves for the carolers. Each move animates a `.singer` box (see Choir),
 * so it plays on top of the caroler's own bounce. Nothing moves when the
 * device asks for less motion.
 */

export const MOVES = ["jump", "flip", "cartwheel", "spin", "shimmy", "tumble"] as const;
export type Move = (typeof MOVES)[number];

const STEPS: Record<Move, { frames: Keyframe[]; duration: number; easing: string }> = {
  // a big happy jump with a squash on take-off and landing
  jump: {
    frames: [
      { transform: "none" },
      { transform: "translateY(4%) scale(1.1, 0.9)", offset: 0.15 },
      { transform: "translateY(-55%) scale(0.95, 1.05)", offset: 0.5 },
      { transform: "translateY(0) scale(1.08, 0.92)", offset: 0.85 },
      { transform: "none" },
    ],
    duration: 760,
    easing: "ease-in-out",
  },
  // a backflip
  flip: {
    frames: [
      { transform: "none" },
      { transform: "translateY(5%) scale(1.08, 0.92)", offset: 0.12 },
      { transform: "translateY(-62%) rotate(-180deg)", offset: 0.5 },
      { transform: "translateY(0) rotate(-360deg) scale(1.06, 0.94)", offset: 0.88 },
      { transform: "rotate(-360deg)" },
    ],
    duration: 860,
    easing: "cubic-bezier(.3,.7,.4,1)",
  },
  // over to the side and back up again
  cartwheel: {
    frames: [
      { transform: "none" },
      { transform: "translate(40%, -28%) rotate(180deg)", offset: 0.45 },
      { transform: "translate(8%, 0) rotate(340deg)", offset: 0.8 },
      { transform: "rotate(360deg)" },
    ],
    duration: 920,
    easing: "ease-in-out",
  },
  // a twirl on the spot
  spin: {
    frames: [
      { transform: "none" },
      { transform: "translateY(-16%) rotateY(360deg)", offset: 0.5 },
      { transform: "rotateY(720deg)" },
    ],
    duration: 820,
    easing: "ease-in-out",
  },
  // a quick wiggle
  shimmy: {
    frames: [
      { transform: "none" },
      { transform: "rotate(-12deg) translateX(-6%)", offset: 0.2 },
      { transform: "rotate(12deg) translateX(6%)", offset: 0.4 },
      { transform: "rotate(-12deg) translateX(-6%)", offset: 0.6 },
      { transform: "rotate(12deg) translateX(6%)", offset: 0.8 },
      { transform: "none" },
    ],
    duration: 700,
    easing: "ease-in-out",
  },
  // a forward roll that lands with a bounce
  tumble: {
    frames: [
      { transform: "none" },
      { transform: "translateY(-32%) rotate(200deg) scale(0.9)", offset: 0.5 },
      { transform: "translateY(4%) rotate(360deg) scale(1.1, 0.9)", offset: 0.85 },
      { transform: "rotate(360deg)" },
    ],
    duration: 900,
    easing: "ease-in-out",
  },
};

type Options = {
  /** Which singers (by place in line) dance. Default: everyone. */
  who?: number[];
  /** Milliseconds between one singer starting and the next. */
  stagger?: number;
  /** One move per singer instead of the same move for all. */
  each?: (index: number) => Move;
};

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays a move on the carolers inside `container`. */
export function dance(container: HTMLElement | null, move: Move, { who, stagger = 110, each }: Options = {}) {
  if (!container || calm()) return;
  const singers = [...container.querySelectorAll<HTMLElement>(".singer")];
  const chosen = who ? who.filter((i) => i < singers.length) : singers.map((_, i) => i);
  chosen.forEach((index, order) => {
    const step = STEPS[each ? each(index) : move];
    singers[index].animate(step.frames, {
      duration: step.duration,
      delay: order * stagger,
      easing: step.easing,
    });
  });
}

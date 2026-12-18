"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

export type FxHandle = {
  /** Paper confetti falling from the top, in the theme's colours. */
  confetti(): void;
  /** Candies thrown in an arc from one element to another; hearts pop where they land. */
  candy(from: DOMRect, to: DOMRect): void;
  /** A little puff of hearts. */
  hearts(at: DOMRect): void;
  /** A magic burst of gold stars from the middle of an element. */
  sparkles(at: DOMRect): void;
};

type Particle = {
  kind: "paper" | "candy" | "heart" | "star";
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  rot: number;
  spin: number;
  size: number;
  age: number;
  life: number;
  color?: string;
  /** Runs once when the particle reaches the end of its life. */
  onDone?: () => void;
};

const CANDY_FLIGHT = 38; // frames from hand to choir

const random = (min: number, max: number) => min + Math.random() * (max - min);
const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

function themeColours() {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string) => css.getPropertyValue(name).trim();
  return [read("--primary"), read("--accent"), read("--bulb"), read("--snow"), "#ffffff"].filter(Boolean);
}

/** One full-screen canvas for every celebration effect. Nothing runs while it's idle. */
export function FxLayer({ ref }: { ref: Ref<FxHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const frame = useRef(0);
  const candyImage = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = "/props/candy.png";
    candyImage.current = img;
    return () => cancelAnimationFrame(frame.current);
  }, []);

  useImperativeHandle(ref, () => {
    const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const alive: Particle[] = [];
      for (const p of particles.current) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.spin;
        p.age++;
        if (p.age >= p.life) {
          p.onDone?.();
          continue;
        }
        alive.push(p);

        const fade = p.age > p.life * 0.75 ? 1 - (p.age - p.life * 0.75) / (p.life * 0.25) : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, fade);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.kind === "paper") {
          ctx.fillStyle = p.color ?? "#fff";
          // width wobbles like a flipping piece of paper
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size * Math.abs(Math.cos(p.age * 0.12)), p.size * 0.6);
        } else if (p.kind === "candy" && candyImage.current?.complete) {
          ctx.drawImage(candyImage.current, -p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.kind === "star") {
          // a four-point twinkle with a soft glow
          const r = p.size / 2;
          ctx.fillStyle = p.color ?? "#ffe39a";
          ctx.shadowColor = p.color ?? "#ffe39a";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (Math.PI / 4) * i;
            const d = i % 2 === 0 ? r : r * 0.28;
            ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
          }
          ctx.closePath();
          ctx.fill();
        } else if (p.kind === "heart") {
          ctx.font = `${p.size}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("💖", 0, 0);
        }
        ctx.restore();
      }
      particles.current = alive;
      frame.current = alive.length ? requestAnimationFrame(draw) : 0;
      if (!alive.length) ctx.clearRect(0, 0, w, h);
    };

    const add = (list: Particle[]) => {
      particles.current.push(...list);
      if (!frame.current) frame.current = requestAnimationFrame(draw);
    };

    const hearts = (at: DOMRect) => {
      if (reduceMotion()) return;
      const { x, y } = centre(at);
      add(
        Array.from({ length: 9 }, () => ({
          kind: "heart" as const,
          x: x + random(-at.width / 3, at.width / 3),
          y: y + random(-10, 20),
          vx: random(-1.6, 1.6),
          vy: random(-4.5, -2),
          gravity: 0.03,
          drag: 0.99,
          rot: random(-0.3, 0.3),
          spin: random(-0.01, 0.01),
          size: random(18, 30),
          age: 0,
          life: random(60, 85),
        })),
      );
    };

    const sparkles = (at: DOMRect) => {
      if (reduceMotion()) return;
      const { x, y } = centre(at);
      const colours = ["#fff1c9", "#ffe39a", "#ffd36b", "#ffffff", "#bfe9ff"];
      add(
        Array.from({ length: 42 }, () => {
          const angle = random(0, Math.PI * 2);
          const speed = random(2.5, 8);
          return {
            kind: "star" as const,
            x: x + random(-12, 12),
            y: y + random(-12, 12),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5,
            gravity: 0.05,
            drag: 0.95,
            rot: random(0, Math.PI),
            spin: random(-0.12, 0.12),
            size: random(10, 22),
            age: 0,
            life: random(45, 75),
            color: colours[Math.floor(Math.random() * colours.length)],
          };
        }),
      );
    };

    return {
      hearts,
      sparkles,

      confetti() {
        if (reduceMotion()) return;
        const colours = themeColours();
        const w = window.innerWidth;
        add(
          Array.from({ length: Math.min(160, Math.round(w / 6)) }, () => ({
            kind: "paper" as const,
            x: random(0, w),
            y: random(-60, -10),
            vx: random(-2, 2),
            vy: random(2, 5),
            gravity: 0.06,
            drag: 0.992,
            rot: random(0, Math.PI),
            spin: random(-0.15, 0.15),
            size: random(8, 14),
            age: 0,
            life: random(150, 220),
            color: colours[Math.floor(Math.random() * colours.length)],
          })),
        );
      },

      candy(from, to) {
        if (reduceMotion()) return;
        const start = centre(from);
        const end = centre(to);
        const g = 0.5;
        add(
          Array.from({ length: 5 }, (_, i) => {
            const tx = end.x + random(-to.width / 3, to.width / 3);
            const ty = end.y + random(-to.height / 4, to.height / 6);
            const t = CANDY_FLIGHT + i * 3;
            return {
              kind: "candy" as const,
              x: start.x,
              y: start.y,
              vx: (tx - start.x) / t,
              // exact for this step-by-step integration: y(t) = y0 + t·vy + g·t(t+1)/2
              vy: (ty - start.y) / t - (g * (t + 1)) / 2,
              gravity: g,
              drag: 1,
              rot: random(0, Math.PI),
              spin: random(-0.25, 0.25),
              size: random(28, 40),
              age: 0,
              life: t,
              onDone: i === 0 ? () => hearts(to) : undefined,
            };
          }),
        );
      },
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}

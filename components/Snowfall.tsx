"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; vy: number; phase: number; sway: number };

/** Read from <body>, so a page can retint the snow (the landing page makes it white). */
function readSnowColor() {
  return getComputedStyle(document.body).getPropertyValue("--snow").trim() || "#fff";
}

/** Soft snow behind the page. Tinted per theme so it shows on light backgrounds too. */
export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  /** Re-reads the colour; set by the drawing effect below. */
  const refreshRef = useRef<() => void>(() => {});

  // A new page may tint the snow differently.
  useEffect(() => {
    refreshRef.current();
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let color = readSnowColor();
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;

    const makeFlake = (y = Math.random() * height): Flake => ({
      x: Math.random() * width,
      y,
      r: 1.2 + Math.random() * 2.6,
      vy: 0.25 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      sway: 0.2 + Math.random() * 0.5,
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      for (const f of flakes) {
        ctx.globalAlpha = 0.45 + f.r / 7;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const widthChanged = window.innerWidth !== width;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Phones fire resize when the address bar hides; only reseed on a real width change.
      if (widthChanged) {
        const count = Math.min(90, Math.round(width / 14));
        flakes = Array.from({ length: count }, () => makeFlake());
      }
      if (reduceMotion) draw();
    };

    const tick = () => {
      for (const f of flakes) {
        f.phase += 0.01;
        f.y += f.vy;
        f.x += Math.sin(f.phase) * f.sway;
        if (f.y - f.r > height) Object.assign(f, makeFlake(-f.r * 2));
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    // Re-read the snow colour whenever the theme changes.
    const refresh = () => {
      color = readSnowColor();
      if (reduceMotion) draw();
    };
    refreshRef.current = refresh;
    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    resize();
    window.addEventListener("resize", resize);
    if (!reduceMotion) frame = requestAnimationFrame(tick);

    return () => {
      refreshRef.current = () => {};
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}

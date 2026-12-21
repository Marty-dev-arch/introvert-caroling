"use client";

import { useEffect } from "react";

export function ClickFireworks() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fuse = document.createElement("span");
    fuse.className = "rocket-fuse";
    fuse.setAttribute("aria-hidden", "true");

    function follow(event: PointerEvent) {
      if (event.pointerType !== "mouse" || reduced.matches) return;
      if (!fuse.isConnected) {
        const target = event.target;
        if (!(target instanceof Element) || !getComputedStyle(target).cursor.includes("rocket.svg")) return;
        (target.closest("dialog[open]") ?? document.body).append(fuse);
      }
      // The fuse sits 24px down and right of the rocket's nose.
      fuse.style.transform = `translate(${event.clientX + 24}px, ${event.clientY + 24}px)`;
    }

    const hideFuse = () => fuse.remove();

    function burst(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary || reduced.matches) return;

      // Modal dialogs paint above the rest of the document.
      const layer = document.querySelector("dialog:modal") ?? document.body;
      for (let i = 0; i < 8; i++) {
        const spark = document.createElement("span");
        const star = i % 2 === 0;
        spark.className = star ? "click-spark click-star" : "click-spark";
        spark.setAttribute("aria-hidden", "true");
        spark.style.left = `${event.clientX}px`;
        spark.style.top = `${event.clientY}px`;
        spark.style.rotate = `${i * 45 + 15}deg`;
        layer.append(spark);

        spark.animate(
          [
            { transform: "translateY(-5px) scale(0.35)" },
            { transform: "translateY(-25px)", opacity: 1, offset: 0.45 },
            { transform: `translateY(-${star ? 34 : 42}px) scale(0.4)`, opacity: 0 },
          ],
          { duration: 390, easing: "ease-out" },
        ).onfinish = () => spark.remove();
      }
    }

    document.addEventListener("pointermove", follow);
    document.addEventListener("pointerout", hideFuse);
    window.addEventListener("blur", hideFuse);
    // A label forwards a second click to its control, but only one pointer is released.
    document.addEventListener("pointerup", burst, true);
    return () => {
      hideFuse();
      document.removeEventListener("pointermove", follow);
      document.removeEventListener("pointerout", hideFuse);
      window.removeEventListener("blur", hideFuse);
      document.removeEventListener("pointerup", burst, true);
    };
  }, []);

  return null;
}

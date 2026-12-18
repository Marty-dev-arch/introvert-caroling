import type { CSSProperties } from "react";

/**
 * A floppy Santa hat (viewBox 100×90). Plain SVG with no hooks, so it renders
 * both in the page and inside the OG image (Satori).
 */
export function SantaHat({ style, className }: { style?: CSSProperties; className?: string }) {
  return (
    <svg viewBox="0 0 100 90" aria-hidden="true" className={className} style={style}>
      <path
        d="M12 70 C 16 34, 40 10, 66 12 C 82 13, 92 22, 94 34 L 86 37 C 80 31, 73 31, 70 39 C 72 51, 80 61, 88 70 Z"
        fill="#e23a4b"
      />
      <path d="M66 12 C 82 13, 92 22, 94 34 L 86 37 C 82 30, 76 26, 66 22 Z" fill="#b51f33" />
      <circle cx="91" cy="37" r="9" fill="#fff" />
      <circle cx="88" cy="34" r="3" fill="#fff" opacity="0.9" />
      <rect x="2" y="62" width="96" height="22" rx="11" fill="#fff" />
      <rect x="2" y="74" width="96" height="10" rx="5" fill="#e9e3ef" />
    </svg>
  );
}

import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

const C = 24;
const round = (n: number) => Math.round(n * 100) / 100;

/** A five-point star, as the points of a path. */
function star(outer: number, inner: number) {
  return (
    Array.from({ length: 10 }, (_, i) => {
      const a = ((-90 + i * 36) * Math.PI) / 180;
      const r = i % 2 ? inner : outer;
      return `${i ? "L" : "M"}${round(C + r * Math.cos(a))} ${round(C + 1 + r * Math.sin(a))}`;
    }).join(" ") + "Z"
  );
}

/** The emblem: a parol star in a carolling ring, with a note riding the ring. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={`logo-mark ${className}`}
      aria-hidden="true"
    >
      <circle
        cx={C}
        cy={C}
        r="21"
        fill="none"
        stroke="var(--logo-ring)"
        strokeWidth="2.2"
      />
      <circle
        cx={C}
        cy={C}
        r="17"
        fill="none"
        stroke="var(--logo-ring)"
        strokeOpacity="0.55"
        strokeDasharray="1.2 3.2"
      />
      {/* tassels */}
      <path
        d="M21 33 q-2 5 0 9 M27 33 q2 5 0 9"
        fill="none"
        stroke="var(--logo-ring)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d={star(14, 6)}
        fill="var(--primary)"
        stroke="var(--primary-deep)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d={star(6.2, 2.6)} fill="#fff6dc" />
      {/* a note perched on the ring */}
      <g transform="translate(38 6)">
        <circle cx="0" cy="0" r="6.5" fill="var(--logo-bg)" />
        <ellipse
          cx="-1.4"
          cy="2.6"
          rx="2.4"
          ry="1.8"
          transform="rotate(-20 -1.4 2.6)"
          fill="var(--logo-ring)"
        />
        <path
          d="M0.8 2.2 V-4.2 q3 1 3.4 3.6"
          fill="none"
          stroke="var(--logo-ring)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** The E-Caroling logo: emblem and wordmark, linking home. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE_NAME} home`}
      className={`logo ${className}`}
    >
      <LogoMark className="size-10 sm:size-11" />
      <span aria-hidden="true" className="logo-word">
        E<span className="logo-dash" />
        Caroling
      </span>
    </Link>
  );
}

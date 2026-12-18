/** Hand-set notes and stars around the lantern. */
export function CarolSigil({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 620 286" className={className} aria-hidden="true" fill="var(--ink)">
      <g className="sigil-band">
        <g transform="translate(71 95) rotate(-15)">
          <path d="M0 0v47h6V16l42-2v34h6V-5Z" />
          <ellipse cx="-7" cy="47" rx="14" ry="10" />
          <ellipse cx="41" cy="48" rx="14" ry="10" />
        </g>
        <g transform="translate(511 77) rotate(16)">
          <path d="M0 0v55h7V20q26 6 17 28C49 18 14 13 7 0Z" />
          <ellipse cx="-8" cy="55" rx="16" ry="11" />
        </g>
        <path d="M143 186v28a10 7 -20 1 1-5-6v-27l22 5v10Z" />
        <path d="M466 182l9 30a10 7 -15 1 1-6-5l-8-24 30-15 10 30a10 7 -15 1 1-6-4l-6-16Z" />
      </g>
      <g stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round" fill="#ffcb39">
        <path d="M164 32q2 23 21 25-19 2-21 24-3-22-22-24 19-2 22-25Z" />
        <path d="M550 157q2 25 22 27-20 2-22 27-3-25-23-27 20-2 23-27Z" />
      </g>
      <path d="m65 186 5 14 14 5-14 4-5 15-4-15-15-4 15-5Zm389-150 4 14 14 4-14 4-4 14-4-14-14-4 14-4Z" />
      <path d="m183 123-20-4m26 16-14 5m260-19 21-8m-17 20 14 3" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

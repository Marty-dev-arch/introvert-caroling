/** A paper parol with folded points and two ribbon tails. */
export function Parol({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 286"
      className={`parol ${className}`}
      role="img"
      aria-label="A singing parol, the Filipino Christmas star lantern"
      stroke="#191914" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"
    >
      <g fill="var(--primary)">
        <path d="M64 181C61 217 28 227 20 264l20-10 8 21c4-37 41-49 39-85Z" />
        <path d="M197 181c2 36 35 46 43 83l-20-10-8 21c-4-37-41-49-39-85Z" />
      </g>
      <path d="M74 196c-6 29-30 36-34 51m146-51c6 29 30 36 34 51" stroke="#fff7e4" strokeWidth="5" fill="none" />
      <circle cx="130" cy="126" r="104" fill="#191914" strokeWidth="6" />
      <circle cx="130" cy="126" r="97" fill="#fff8df" stroke="var(--accent)" strokeWidth="10" />
      <circle cx="130" cy="126" r="92" fill="#fff8df" strokeWidth="3" />
      <path d="M130 12l32 78 84 5-64 55 20 83-72-45-72 45 20-83-64-55 84-5Z" fill="var(--primary)" strokeWidth="5" />
      <path d="M130 12v108L98 90Zm116 83-116 25 52 30Zm-44 138-72-113v68ZM58 233l72-113-52 30ZM14 95l116 25-32-30Z" fill="#fff6db" strokeWidth="2.5" />
      <path d="M130 50l23 52 57 5-44 37 14 56-50-30-50 30 14-56-44-37 57-5Z" fill="#ffcb39" />
      <g fill="#191914" stroke="none">
        <ellipse cx="111" cy="122" rx="4.6" ry="9" />
        <ellipse cx="149" cy="122" rx="4.6" ry="9" />
        <path d="M116 139q14 5 28 0c-2 25-26 25-28 0Z" />
        <path d="M123 152q7-8 14 0-7 7-14 0" fill="#ff7258" />
        <ellipse cx="101" cy="136" rx="8" ry="4" fill="#ff764e" />
        <ellipse cx="159" cy="136" rx="8" ry="4" fill="#ff764e" />
      </g>
    </svg>
  );
}

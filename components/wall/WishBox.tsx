import { getTheme, type ThemeId } from "@/lib/themes";

/** The same wrapping appears on the branch, in the picker and on the letter. */
export function WishBox({ colour, opening = false }: { colour: ThemeId; opening?: boolean }) {
  const ribbon = colour === "parol" ? "#bd2541" : colour === "strawberry" ? "#fff0e1" : "#ffdb82";
  return (
    <svg className="wish-box" aria-hidden="true" viewBox="0 0 48 48" fill={getTheme(colour).swatch}
      stroke="#201832" strokeWidth="1.8" strokeLinejoin="round">
      {opening && <g className="box-note" strokeWidth="1.2">
        <rect x="9" y="23" width="30" height="19" rx="1.5" fill="var(--surface)" stroke="var(--ink)" />
        <path d="M10 24l14 10 14-10M10 41l10-10m8 0 10 10" fill="none" stroke="var(--gold)" />
        <circle cx="24" cy="33" r="3" fill="#b52139" stroke="#852130" />
      </g>}
      <rect x="6" y="20" width="36" height="25" rx="3" />
      <path d="M7 25h34v4H7zm29 4h5v13q0 2-2 2H9l4-4h23Z" stroke="none" fill="#180e34" opacity=".23" />
      <path d="M11 28v10" stroke="#fff9e8" strokeLinecap="round" opacity=".6" />
      <path d="M20 24h8v21h-8z" fill={ribbon} strokeWidth="1.2" />
      <g className="box-lid">
        <path d="M24 16C9 17 3 7 11 4Q18 1 24 16Q30 1 37 4C45 7 39 17 24 16Z" fill={ribbon} />
        <path d="M13 9q4 0 8 6m14-6q-4 0-8 6" fill="none" strokeLinecap="round" />
        <rect x="19.5" y="10" width="9" height="8" rx="3" fill={ribbon} />
        <rect x="3" y="15" width="42" height="10" rx="2" />
        <path d="M6 18h36" stroke="#fff9e8" opacity=".55" />
        <path d="M19 15h10v10H19z" fill={ribbon} strokeWidth="1.2" />
      </g>
    </svg>
  );
}

export function Unwrap({ colour }: { colour: ThemeId }) {
  return (
    <div className="wish-opening" aria-hidden="true">
      <WishBox colour={colour} opening />
      {Array.from({ length: 10 }, (_, i) =>
        <i key={i} className={i % 2 ? "click-spark" : "click-spark click-star"} style={{ rotate: i * 36 + "deg" }} />
      )}
    </div>
  );
}

import type { VoicePart } from "@/lib/characters";

export type ElementId = "starlight" | "frost" | "ember" | "pine";

/** Each voice part glows with its own "element" on the landing page. */
export const VOICE_ELEMENTS: Record<VoicePart, { id: ElementId; name: string; color: string }> = {
  soprano: { id: "starlight", name: "Starlight", color: "#ffd36b" },
  alto: { id: "frost", name: "Frost", color: "#8ad7ff" },
  tenor: { id: "ember", name: "Ember", color: "#ff9670" },
  bass: { id: "pine", name: "Pine", color: "#7fd8a2" },
};

/** A small emblem for an element, drawn in currentColor. */
export function ElementSigil({ element, className = "" }: { element: ElementId; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {element === "starlight" && (
        <path d="M12 1.5 L14.1 9.9 L22.5 12 L14.1 14.1 L12 22.5 L9.9 14.1 L1.5 12 L9.9 9.9Z" fill="currentColor" />
      )}
      {element === "frost" && (
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M12 2.5 V21.5 M3.8 7.25 L20.2 16.75 M3.8 16.75 L20.2 7.25" />
          <path d="M9.5 4.5 L12 7 L14.5 4.5 M9.5 19.5 L12 17 L14.5 19.5" />
        </g>
      )}
      {element === "ember" && (
        <path
          d="M12 1.8 C14.5 6.5 19.2 8.8 19.2 14.6 A7.2 7.2 0 0 1 4.8 14.6 C4.8 11.2 7 9.4 8.2 6.9 C9.6 9.3 10.2 10.6 10.8 12.2 C12.6 9.2 12.9 5.6 12 1.8Z"
          fill="currentColor"
        />
      )}
      {element === "pine" && (
        <path
          d="M12 1.8 L17.2 9 H14.6 L19.2 15.2 H15.6 L20.4 21 H13.3 V23 H10.7 V21 H3.6 L8.4 15.2 H4.8 L9.4 9 H6.8Z"
          fill="currentColor"
        />
      )}
    </svg>
  );
}

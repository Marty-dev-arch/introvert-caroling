import { ElementSigil, VOICE_ELEMENTS, type ElementId } from "@/components/realm/ElementSigil";
import { Flourish, Horizon, Motes, Starfield } from "@/components/realm/Scenery";
import { Moon } from "@/components/realm/Sleigh";

/*
 * Building blocks for the info pages (About, Privacy, Contact), so they share the
 * landing page's winter scene. Pages using these need realm.css and info.css,
 * and a <main className="realm ..."> around them.
 */

export function elementColor(element: ElementId) {
  return Object.values(VOICE_ELEMENTS).find((e) => e.id === element)?.color;
}

/** A shorter version of the landing page's sky, with a title and a lead line. */
export function PageHero({
  eyebrow,
  title,
  children,
  footnote,
  compact = false,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  footnote?: React.ReactNode;
  /** A shorter sky, for a page whose work starts right under it. */
  compact?: boolean;
}) {
  // Compact: a slimmer sky, for a page whose work starts right under it.
  const size = compact
    ? {
        box: "pt-3",
        title: "mt-1 text-[clamp(2rem,5vw,3rem)]",
        flourish: "mt-1 w-44",
        lead: "mt-1 text-base sm:text-lg",
        horizon: "mt-1 h-12",
      }
    : {
        box: "pt-10 sm:pt-12",
        title: "mt-4 text-[clamp(2.4rem,8vw,5rem)]",
        flourish: "mt-4 w-60",
        lead: "mt-6 text-lg sm:text-xl",
        horizon: "mt-4 h-20 sm:h-32",
      };

  return (
    <section
      className="realm-sky info-hero relative overflow-hidden"
      data-compact={compact || undefined}
    >
      <Starfield className="realm-stars absolute inset-0 size-full" />
      <Moon />
      <Motes />

      <div
        className={`relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 text-center ${size.box}`}
      >
        <p className="info-eyebrow">{eyebrow}</p>
        <h1 className={`realm-title ${size.title}`}>{title}</h1>
        <Flourish className={size.flourish} />
        <p className={`max-w-[46ch] text-balance leading-relaxed text-ink-soft ${size.lead}`}>
          {children}
        </p>
        {footnote ? <p className="info-footnote mt-4 text-balance">{footnote}</p> : null}
      </div>

      <Horizon compact className={`relative z-[1] block w-full ${size.horizon}`} />
    </section>
  );
}

/** Section title with the flourish under it, revealed on scroll. */
export function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center">
      <h2 id={id} className="realm-heading reveal-heading text-[clamp(1.9rem,4.6vw,2.6rem)]">
        {children}
      </h2>
      <Flourish className="reveal-flourish mt-3 w-52" />
    </div>
  );
}

/** The four diamond corners of a quest panel. */
export function PanelCorners() {
  return (
    <>
      <span aria-hidden="true" className="quest-corner left-0 top-0" />
      <span aria-hidden="true" className="quest-corner right-0 top-0" />
      <span aria-hidden="true" className="quest-corner bottom-0 left-0" />
      <span aria-hidden="true" className="quest-corner right-0 bottom-0" />
    </>
  );
}

/** A framed panel of text, like the landing page's "How it works". */
export function Panel({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`quest-panel info-prose ${className}`}>
      <PanelCorners />
      {children}
    </div>
  );
}

/** A printed card tinted by voice part. */
export function GildedCard({
  element,
  title,
  children,
  as: Tag = "li",
}: {
  element: ElementId;
  title: React.ReactNode;
  children: React.ReactNode;
  as?: "li" | "div";
}) {
  return (
    <Tag className="gilded-card" style={{ "--el": elementColor(element) } as React.CSSProperties}>
      <div className="gilded-card-frame">
        <div className="gilded-card-inner info-prose">
          <ElementSigil element={element} className="gilded-card-sigil" />
          <h3 className="realm-step-title mt-4">{title}</h3>
          <div className="mt-2 text-ink-soft">{children}</div>
        </div>
      </div>
    </Tag>
  );
}

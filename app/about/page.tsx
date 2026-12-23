import type { Metadata } from "next";
import Link from "next/link";
import { Character } from "@/components/Character";
import type { ElementId } from "@/components/realm/ElementSigil";
import { GildedCard, Panel, PageHero, PanelCorners, SectionHeading } from "@/components/realm/InfoPage";
import { Flourish } from "@/components/realm/Scenery";
import { CAROLS } from "@/lib/carols";
import { CHARACTERS } from "@/lib/characters";
import { pageMetadata } from "@/lib/seo";
import "../realm.css";
import "../info.css";
import "./about.css";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Why E-Caroling exists, how it works without accounts, and where its carols and characters come from.",
  path: "/about",
});

const STEPS = [
  {
    title: "Gather your choir",
    body: `Pick up to four carolers from ${CHARACTERS.length} characters, a colour theme and one of ${CAROLS.length} carols, then write a short note.`,
  },
  {
    title: "Send the link",
    body: "You get a link. Send it in any chat app.",
  },
  {
    title: "They open the door",
    body: "Your friend taps the door and the choir sings with the words on screen. They can toss the carolers candy, say salamat, and read your note.",
  },
  {
    title: "A pamasko, if they like",
    body: "If you add your GCash or Maya number or QR (or a payment link), they can send you a pamasko. The money goes straight through that service; this site never touches it.",
  },
];

const PROMISES: { element: ElementId; title: string; body: React.ReactNode }[] = [
  {
    element: "starlight",
    title: "No accounts",
    body: "There's nothing to sign up for. Make a carol and send it right away.",
  },
  {
    element: "frost",
    title: "A wish for a stranger",
    body: <>Personal carols live in their links. The <Link href="/wish-wall">Wish Wall</Link> saves public wishes and private carols so you can come back to hear them.</>,
  },
  {
    element: "ember",
    title: "Share it like a card",
    body: (
      <>
        Anyone who has the link can open the carol. The <Link href="/privacy">privacy page</Link> has the
        details.
      </>
    ),
  },
];

export default function AboutPage() {
  return (
    <main className="realm flex flex-1 flex-col">
      <PageHero eyebrow="Our story" title="About E-Caroling">
        A little way to go caroling for someone when you can&rsquo;t stand at their gate.
      </PageHero>

      {/* Why it exists */}
      <section aria-labelledby="filipino" className="mx-auto w-full max-w-3xl px-5 pt-14 sm:px-8">
        <SectionHeading id="filipino">Carolling, Filipino style</SectionHeading>

        <Panel className="mt-12">
          <p>
            In the Philippines, Christmas starts early and carolling is part of it. Groups of kids and friends
            walk from house to house, sing at the gate, and call out:
          </p>
          <p className="about-callout">&ldquo;Namamasko po!&rdquo;</p>
          <p>
            The family inside answers with a small <em>pamasko</em>, a Christmas gift of coins, candy or a
            treat, and everyone wishes each other a Maligayang Pasko.
          </p>
          <p>
            Lots of us now live far from the people we&rsquo;d sing for: titas abroad, lolas in the province,
            friends in other cities. E-Caroling brings the knock on the door to them.
          </p>
        </Panel>
      </section>

      {/* How it works, as a quest log */}
      <section aria-labelledby="how" className="mx-auto w-full max-w-3xl px-5 pt-24 sm:px-8">
        <SectionHeading id="how">How it works</SectionHeading>

        <div className="quest-panel mt-12">
          <PanelCorners />
          <ol className="flex flex-col gap-9">
            {STEPS.map((step, i) => (
              <li key={step.title} className="quest-step flex gap-5">
                <span aria-hidden="true" className="quest-marker">
                  <span>{i + 1}</span>
                </span>
                <div>
                  <h3 className="realm-step-title">{step.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Personal links and guest wishes */}
      <section aria-labelledby="promises" className="mx-auto w-full max-w-5xl px-5 pt-24 sm:px-8">
        <SectionHeading id="promises">Nothing to sign up for</SectionHeading>

        <ul className="mt-12 grid gap-5 sm:grid-cols-3">
          {PROMISES.map((p) => (
            <GildedCard key={p.title} element={p.element} title={p.title}>
              <p>{p.body}</p>
            </GildedCard>
          ))}
        </ul>
      </section>

      {/* The music and the characters */}
      <section aria-labelledby="music" className="mx-auto w-full max-w-4xl px-5 pt-24 sm:px-8">
        <SectionHeading id="music">The music and the choir</SectionHeading>

        <p className="mx-auto mt-6 max-w-[56ch] text-center leading-relaxed text-ink-soft">
          Every carol is in the public domain, and the music is played by your browser note by note. There are
          no recordings. The characters are Microsoft&rsquo;s open-source Fluent Emoji (MIT licence). Some wear
          a Santa hat drawn for this site.
        </p>

        <ul aria-label="The carolers" className="about-choir mt-10">
          {CHARACTERS.map((c, i) => (
            <li key={c.id} title={c.name}>
              <Character character={c} state="idle" delay={i * 140} className="w-full" />
            </li>
          ))}
        </ul>

        <h3 className="realm-step-title mt-14 text-center">Carols you can send right now</h3>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {CAROLS.map((c) => (
            <li key={c.id} className="about-songbook">
              <span aria-hidden="true" className="about-note">
                <span>♪</span>
              </span>
              <div>
                <p className="realm-step-title text-[1.15rem]">{c.title}</p>
                <p className="mt-0.5 text-sm text-ink-soft">{c.credit}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Say hello */}
      <section aria-labelledby="hello" className="mx-auto w-full max-w-3xl px-5 pt-24 pb-14 sm:px-8">
        <div className="quest-panel info-prose text-center">
          <PanelCorners />
          <h2 id="hello" className="realm-heading text-[clamp(1.8rem,4vw,2.3rem)]">
            Say hello
          </h2>
          <Flourish className="mx-auto mt-3 w-44" />
          <p className="mx-auto mt-5 max-w-[44ch] text-ink-soft">
            Found a note that sounds off, or want a carol added? <Link href="/contact">Get in touch</Link>.
            Or go ahead and make a carol.
          </p>
          <div className="mt-9 flex justify-center">
            <Link href="/create" className="realm-cta">
              Start a carol
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

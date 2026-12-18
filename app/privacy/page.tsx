import type { Metadata } from "next";
import Link from "next/link";
import { ElementSigil, type ElementId } from "@/components/realm/ElementSigil";
import { GildedCard, PageHero, Panel, SectionHeading, elementColor } from "@/components/realm/InfoPage";
import { pageMetadata } from "@/lib/seo";
import "../realm.css";
import "../info.css";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description:
    "What E-Caroling stores (almost nothing), how carol links work, and how ads and cookies are used.",
  path: "/privacy",
});

const UPDATED = "December 12, 2026";

const SECTIONS = [
  { id: "link", label: "The link" },
  { id: "device", label: "Your device" },
  { id: "pamasko", label: "Pamasko" },
  { id: "ads", label: "Ads & cookies" },
  { id: "rights", label: "Your rights" },
];

/** A panel whose heading carries its element's emblem. */
function PolicyPanel({
  id,
  element,
  title,
  children,
}: {
  id: string;
  element: ElementId;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="info-rise">
      <Panel>
        <h2 id={id} className="info-panel-title" style={{ "--el": elementColor(element) } as React.CSSProperties}>
          <ElementSigil element={element} />
          {title}
        </h2>
        {children}
      </Panel>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="realm flex flex-1 flex-col">
      <PageHero eyebrow="The fine print" title="Privacy" footnote={<>Last updated {UPDATED}</>}>
        Short version: we don&rsquo;t keep your carols, and there are no accounts.
      </PageHero>

      {/* The short version, at a glance */}
      <section aria-labelledby="glance" className="mx-auto w-full max-w-5xl px-5 pt-14 sm:px-8">
        <SectionHeading id="glance">At a glance</SectionHeading>

        <ul className="mt-12 grid gap-5 sm:grid-cols-3">
          <GildedCard element="frost" title="No database">
            <p>Your carol lives inside the link you share. We don&rsquo;t save carols anywhere.</p>
          </GildedCard>
          <GildedCard element="starlight" title="Stays on your device">
            <p>Your colour theme and unfinished carol are kept in your browser, never sent to us.</p>
          </GildedCard>
          <GildedCard element="ember" title="We never touch money">
            <p>Pamasko goes straight through GCash, Maya or the sender&rsquo;s payment service.</p>
          </GildedCard>
        </ul>

        <nav aria-label="On this page" className="info-toc mt-12">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.label}
            </a>
          ))}
        </nav>
      </section>

      {/* The full policy, one panel per topic */}
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-14 px-5 pt-16 pb-14 sm:px-8">
        <PolicyPanel id="link" element="frost" title="Your carols live in the link">
          <p>
            When you make a carol, everything in it (your name, the recipient&rsquo;s name, your note, the
            singers, the song, the theme and any pamasko GCash or Maya number, QR or payment link) is packed
            into the link you share. We don&rsquo;t have a database and don&rsquo;t save carols.
          </p>
          <ul>
            <li>
              <strong>Anyone with the link can open the carol.</strong> Share it only with people you want to
              read it, and don&rsquo;t put anything in your note you wouldn&rsquo;t write on a Christmas card.
            </li>
            <li>
              When a link is opened, it is sent to our hosting provider (Vercel) like any web address. Hosting
              providers may keep short-lived technical logs (such as IP address and the page requested) for
              security and reliability.
            </li>
            <li>
              Chat apps that show link previews read the carol&rsquo;s title (&ldquo;Jan is caroling
              you!&rdquo;) and preview picture. Your note and any pamasko number or QR are left out of the
              preview.
            </li>
          </ul>
        </PolicyPanel>

        <PolicyPanel id="device" element="starlight" title="What’s saved on your device">
          <ul>
            <li>Your colour theme choice.</li>
            <li>Your unfinished carol in the builder, so a refresh doesn&rsquo;t lose it.</li>
          </ul>
          <p>
            Both stay in your browser&rsquo;s local storage and are never sent to us. Clearing your browser data
            removes them.
          </p>
        </PolicyPanel>

        <PolicyPanel id="pamasko" element="ember" title="Pamasko numbers, QR codes and links">
          <p>
            A sender can add their own GCash or Maya mobile number and QR code, or a payment link (for example
            PayPal), so friends can send pamasko. Anyone who has the carol link can see that number, QR or link,
            so senders should share the carol only with people they know.
          </p>
          <p>
            When you upload a QR picture, it is read in your browser and never sent to us. Only the code&rsquo;s
            text goes into the carol link, and the picture itself isn&rsquo;t kept.
          </p>
          <p>
            Sending money happens entirely in the GCash, Maya or payment app, whose privacy policy applies.
            E-Caroling never sees, processes or stores payments. Only send money to people you know, and check
            the name your app shows before you send.
          </p>
        </PolicyPanel>

        <PolicyPanel id="ads" element="pine" title="Ads and cookies">
          <p>
            To keep the site free, we may show ads from Google AdSense. Ads never appear while the carolers are
            singing.
          </p>
          <ul>
            <li>
              Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this
              website or other websites.
            </li>
            <li>
              Google&rsquo;s use of advertising cookies enables it and its partners to serve ads to you based on
              your visits to this site and/or other sites on the Internet.
            </li>
            <li>
              You can opt out of personalised advertising in{" "}
              <a href="https://myadcenter.google.com/" target="_blank" rel="noopener noreferrer">
                Google&rsquo;s My Ad Center
              </a>
              , or opt out of some third-party vendors&rsquo; use of cookies at{" "}
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
                aboutads.info
              </a>
              .
            </li>
            <li>
              Learn more in{" "}
              <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
                how Google uses cookies in advertising
              </a>
              .
            </li>
          </ul>
          <p>
            Visitors in the European Economic Area, the UK and Switzerland are asked for consent before
            personalised ads are shown.
          </p>
        </PolicyPanel>

        <PolicyPanel id="children" element="starlight" title="Children">
          <p>
            E-Caroling is family-friendly, but it isn&rsquo;t directed at children under 13, and we don&rsquo;t
            knowingly collect personal information from them.
          </p>
        </PolicyPanel>

        <PolicyPanel id="rights" element="frost" title="Your rights">
          <p>
            Because we don&rsquo;t store carols or accounts, there&rsquo;s usually nothing about you for us to
            look up, correct or delete. If you have a question under the Philippine Data Privacy Act of 2012 or
            any other privacy law, <Link href="/contact">contact us</Link>.
          </p>
        </PolicyPanel>

        <PolicyPanel id="changes" element="pine" title="Changes">
          <p>If this policy changes, we&rsquo;ll update this page and the date at the top.</p>
        </PolicyPanel>
      </div>
    </main>
  );
}

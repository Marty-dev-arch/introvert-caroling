import type { Metadata } from "next";
import Link from "next/link";
import { ElementSigil } from "@/components/realm/ElementSigil";
import { GildedCard, PageHero, Panel, SectionHeading, elementColor } from "@/components/realm/InfoPage";
import { pageMetadata } from "@/lib/seo";
import { CONTACT_EMAIL, CONTACT_NAME, CONTACT_PHONE, telHref } from "@/lib/site";
import "../realm.css";
import "../info.css";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Questions, carol requests or something not working? Here's how to reach E-Caroling.",
  path: "/contact",
});

export default function ContactPage() {
  const hasContact = Boolean(CONTACT_EMAIL || CONTACT_PHONE);

  return (
    <main className="realm flex flex-1 flex-col">
      <PageHero
        eyebrow="Say hello"
        title="Contact"
        footnote={CONTACT_NAME ? <>E-Caroling is made by {CONTACT_NAME}</> : undefined}
      >
        Questions, carol requests or a note that sounds off? We&rsquo;d love to hear it.
      </PageHero>

      {/* How to reach us */}
      <section aria-labelledby="reach" className="mx-auto w-full max-w-4xl px-5 pt-14 sm:px-8">
        <SectionHeading id="reach">Send us a note</SectionHeading>

        {hasContact ? (
          <>
            <ul className="mx-auto mt-12 grid max-w-3xl gap-5 sm:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
              {CONTACT_EMAIL ? (
                <GildedCard element="frost" title="Email">
                  <a href={`mailto:${CONTACT_EMAIL}`} className="info-contact-link">
                    {CONTACT_EMAIL}
                  </a>
                </GildedCard>
              ) : null}
              {CONTACT_PHONE ? (
                <GildedCard element="ember" title="Phone">
                  <a href={telHref(CONTACT_PHONE)} className="info-contact-link">
                    {CONTACT_PHONE}
                  </a>
                </GildedCard>
              ) : null}
            </ul>
            <p className="mt-8 text-center text-ink-soft">
              We usually reply within a few days, a little slower around Christmas Eve. 🎄
            </p>
          </>
        ) : (
          <Panel className="mx-auto mt-12 max-w-2xl text-center">
            <p className="text-ink-soft">Our contact details are being set up. Please check back soon.</p>
          </Panel>
        )}
      </section>

      {/* What to put in the message */}
      <section aria-labelledby="helpful" className="mx-auto w-full max-w-5xl px-5 pt-24 sm:px-8">
        <SectionHeading id="helpful">Helpful things to include</SectionHeading>

        <ul className="mt-12 grid gap-5 sm:grid-cols-3">
          <GildedCard element="starlight" title="A sound problem">
            <p>Which carol, and roughly which line.</p>
          </GildedCard>
          <GildedCard element="frost" title="A broken carol link">
            <p>What the page showed. Please don&rsquo;t send the link if your note is private.</p>
          </GildedCard>
          <GildedCard element="pine" title="A carol request">
            <p>
              Its name. It needs to be in the public domain, so most modern songs can&rsquo;t be added.
            </p>
          </GildedCard>
        </ul>
      </section>

      {/* Payments */}
      <section aria-labelledby="payments" className="mx-auto w-full max-w-3xl px-5 pt-24 pb-14 sm:px-8">
        <Panel className="info-rise">
          <h2
            id="payments"
            className="info-panel-title"
            style={{ "--el": elementColor("ember") } as React.CSSProperties}
          >
            <ElementSigil element="ember" />
            About payments
          </h2>
          <p>
            Pamasko links go to the carol sender&rsquo;s own payment service. We can&rsquo;t see or refund
            payments, so for money questions please contact the sender or that service. More on the{" "}
            <Link href="/privacy">privacy page</Link>.
          </p>
        </Panel>
      </section>
    </main>
  );
}

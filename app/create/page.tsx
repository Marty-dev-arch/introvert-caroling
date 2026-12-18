import type { Metadata } from "next";
import { Suspense } from "react";
import { CarolBuilder } from "@/components/builder/CarolBuilder";
import { Entrance } from "@/components/realm/Entrance";
import { PageHero } from "@/components/realm/InfoPage";
import { pageMetadata } from "@/lib/seo";
import "../realm.css";
import "../info.css";
import "../stage.css";
import "./create.css";

export const metadata: Metadata = pageMetadata({
  title: "Make a carol",
  description:
    "Pick your carolers, a colour and a Christmas song, then send the link. Free, no app and no sign-up.",
  path: "/create",
});

export default function CreatePage() {
  return (
    <main className="realm flex flex-1 flex-col">
      <Entrance eyebrow="E-Caroling presents" title="Your little choir" once />
      <PageHero eyebrow="Gather your choir" title="Make a carol" compact>
        A few quick steps, then send the link to someone you love.
      </PageHero>

      <div className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
        {/* The builder restores your saved draft, so it renders in the browser only. */}
        <Suspense
          fallback={<p className="mt-12 min-h-[60vh] text-center text-ink-soft">Warming up the choir…</p>}
        >
          <CarolBuilder />
        </Suspense>
      </div>
    </main>
  );
}

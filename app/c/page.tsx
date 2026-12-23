import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CarolView } from "@/components/performance/CarolView";
import { StageBackdrop } from "@/components/performance/StageBackdrop";
import { getCarol } from "@/lib/carols";
import { decodeCarol, doorName, encodeCarol } from "@/lib/payload";
import { SITE_NAME } from "@/lib/site";
import { STAGE_COPY } from "@/lib/stage-copy";
import "../realm.css";
import "../info.css";
import "../stage.css";

/**
 * Link previews (Messenger, Viber, WhatsApp…) read these tags. They come from
 * the carol in the link, so they are made per request. The message itself is
 * left out of the preview to keep it a surprise.
 */
export async function generateMetadata({ searchParams }: PageProps<"/c">): Promise<Metadata> {
  const { d } = await searchParams;
  const carol = decodeCarol(typeof d === "string" ? d : null);
  if (!carol) {
    return { title: "A carol for you", robots: { index: false, follow: false } };
  }

  const song = getCarol(carol.s);
  // In the language the sender chose for the carol page.
  const copy = STAGE_COPY[carol.lg ?? "en"];
  const from = doorName(carol);
  const title = `${copy.isCaroling(from)} 🎄`;
  const description = copy.shareDescription(song?.title ?? "a Christmas carol");
  const image = {
    url: `/api/og?d=${encodeCarol({ v: 1, ch: carol.ch, t: carol.t, s: carol.s, lg: carol.lg, f: from, to: "", m: "" })}`,
    width: 1200,
    height: 630,
    alt: `${from}'s carolers at your door`,
  };

  return {
    // The sender's name reads better on its own in the tab than with the site name after it.
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: { type: "website", siteName: SITE_NAME, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/**
 * A carol page is rendered per request (its metadata comes from the link), and `next build`
 * prerenders its static shell fine (◐ Partial Prerender). Next.js 16.5's dev-time shell
 * validation still reports "did not produce a static shell… unable to determine a reason"
 * for it, so the route opts out of that dev check. Production behaviour is unchanged.
 */
export const instant = false;

/** Renders nothing; tells Next.js this page is meant to be rendered per request (for its metadata). */
async function RequestTime() {
  await connection();
  return null;
}

export default function CarolPage() {
  return (
    <main className="realm stage-page relative flex flex-1 flex-col">
      <StageBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pt-8 pb-14 sm:px-8">
        <Suspense fallback={<p className="info-eyebrow mt-24 text-center">Knock knock…</p>}>
          <CarolView />
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <RequestTime />
      </Suspense>
    </main>
  );
}

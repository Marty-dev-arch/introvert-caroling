import type { Metadata } from "next";
import Link from "next/link";
import { Choir } from "@/components/Choir";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 py-20 text-center">
      <Choir ids={["snowman", "penguin"]} state="idle" size="w-28" className="w-72" eager />
      <h1 className="mt-8 font-display text-4xl text-balance sm:text-5xl">This page wandered off in the snow</h1>
      <p className="mt-4 text-lg text-ink-soft">
        The address may be mistyped. If someone sent you a carol, ask them to copy the link again.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-soft">
          Go home
        </Link>
        <Link href="/create" className="btn-candy">
          Make a carol
        </Link>
      </div>
    </main>
  );
}

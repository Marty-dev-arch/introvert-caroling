"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/realm/InfoPage";
import { Character } from "@/components/Character";
import { CHARACTERS, getCharacter } from "@/lib/characters";
import { WishBox } from "./WishBox";
import type { Page, Wish } from "@/lib/wall";
import { useUpdates, wall } from "./client";
import "./cards.css";

type WishCardProps = {
  wish: Wish;
  reveal?: boolean;
  onOpen?: (wish: Wish) => void;
  found?: boolean;
};

export function WishCard({ wish, reveal, onOpen, found }: WishCardProps) {
  const gift = <WishBox colour={wish.ornament} />;
  const label = `Open gift from ${wish.nickname || "Anonymous"}, ${wish.category}`;
  return (
    <article className="wish-card">
      <header>
        <Character character={getCharacter(wish.avatar) ?? CHARACTERS[0]} className="w-12 shrink-0" />
        <div><b>{wish.nickname || "Anonymous"}</b><p>{wish.category}</p></div>
        {reveal ? gift : onOpen ? (
          <button type="button" aria-label={label} aria-haspopup="dialog" id={found ? "found-wish" : undefined}
            onClick={() => onOpen(wish)}>{gift}</button>
        ) : (
          <Link href={"/wish-wall?wish=" + wish.id} aria-label={label}>{gift}</Link>
        )}
      </header>
      {reveal && <p>{wish.body}</p>}
    </article>
  );
}

export function WallPreview() {
  const [page, setPage] = useState<Page | null>(null);
  const [error, setError] = useState("");
  const [newer, setNewer] = useState(false);
  function refresh() {
    wall<Page>("?size=6").then(data => {
      setPage(data);
      setNewer(false);
      setError("");
    }).catch(e => setError(e.message));
  }
  useEffect(refresh, []);
  useUpdates(page, page?.items.map(w => w.id) ?? [], (removed, summary) => {
    if (page) setPage({ ...page, revision: summary.revision, items: page.items.filter(w => !removed.has(w.id)) });
    setNewer(true);
  });
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pt-16 text-center sm:px-8" aria-labelledby="wall">
      <SectionHeading id="wall">Christmas wishes</SectionHeading>
      <p className="mt-4 text-ink-soft">{error || (!page ? "Looking for wishes…" : page.items.length
        ? "Read a wish from the tree or hang one of your own." : newer ? "The tree has changed." : "There’s room for the first wish on this year’s tree.")}</p>
      {(newer || error) && <button className="wall-action" onClick={refresh}>Refresh wishes</button>}
      <ul className="wish-cards mt-8">
        {page?.items.map(wish => <li key={wish.id}>
          <WishCard wish={wish} />
        </li>)}
      </ul>
      <Link className="btn-soft mt-7 px-6" href="/wish-wall">Visit the Wish Wall</Link>
    </section>
  );
}

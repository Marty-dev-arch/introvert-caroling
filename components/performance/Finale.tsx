"use client";

import Link from "next/link";
import type { Ref } from "react";
import { AdSlot } from "@/components/AdSlot";
import { LetterCard } from "@/components/LetterCard";
import { CAROLS, type Carol } from "@/lib/carols";
import { replyHref } from "@/lib/links";
import type { CarolPayload } from "@/lib/payload";
import type { StageCopy } from "@/lib/stage-copy";
import { PamaskoSheet, type Pamasko } from "./PamaskoSheet";

/** Only the method the sender chose: a wallet (number and/or QR) or a link. */
export function pamaskoOf(carol: CarolPayload): Pamasko | null {
  if (carol.w && (carol.n || carol.q))
    return { kind: "wallet", wallet: carol.w, number: carol.n, qr: carol.q };
  if (carol.p) return { kind: "link", link: carol.p };
  return null;
}

type Props = {
  carol: CarolPayload;
  gift?: string;
  song: Carol;
  copy: StageCopy;
  /** The sender's own preview: no ads or "carol back". */
  preview: boolean;
  /** The cheer bar, shared with the singing part of the show. */
  cheers: React.ReactNode;
  onSingAgain: () => void;
  onRequest: (carolId: string) => void;
  /** Focus lands here when the song ends. */
  ref?: Ref<HTMLDivElement>;
};

/** After the song: the letter, the pamasko, an encore, and a way to carol back. */
export function Finale({ carol, song, copy, preview, gift, cheers, onSingAgain, onRequest, ref }: Props) {
  const pamasko = pamaskoOf(carol);

  return (
    <div ref={ref} tabIndex={-1} className="mt-14 w-full max-w-md outline-none">
      {/* The note, as a little letter with a wax seal */}
      <div className="stage-letter">
        <span aria-hidden="true" className="stage-seal">
          ★
        </span>
        <LetterCard
          from={carol.identity === "anonymous" ? copy.friend : carol.f}
          to={carol.to}
          message={carol.m}
          className="stage-letter-body"
          labels={copy}
        />
        {gift && <p className="mt-3 text-xl">{gift}</p>}
      </div>

      {pamasko ? (
        <div className="mt-10">
          <PamaskoSheet pamasko={pamasko} from={carol.f} />
        </div>
      ) : null}

      <div className="mt-10">{cheers}</div>

      <div className="mt-10 flex justify-center">
        <button type="button" onClick={onSingAgain} className="realm-cta">
          {copy.singAgain}
        </button>
      </div>

      {/* Encore: any other carol, by request */}
      <div className="encore mt-10">
        <p className="encore-title">
          <span aria-hidden="true">🎶 </span>
          {copy.requestTitle}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {CAROLS.filter((c) => c.id !== song.id).map((c) => (
            <button key={c.id} type="button" onClick={() => onRequest(c.id)} className="encore-chip">
              {c.title}
            </button>
          ))}
        </div>
      </div>

      {preview ? null : (
        <>
          {carol.identity !== "anonymous" && <div className="carol-back mt-10">
            <p className="text-ink-soft">{copy.carolBackLead}</p>
            <Link href={replyHref(carol)} className="btn-candy mt-3">
              <span aria-hidden="true">💌</span> {copy.carolBack(carol.f)}
            </Link>
          </div>}
          {/* The only ad on this page, and only after the song. */}
          <AdSlot className="mt-10" />
        </>
      )}
    </div>
  );
}

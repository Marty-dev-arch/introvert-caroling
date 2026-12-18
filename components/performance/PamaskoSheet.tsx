"use client";

import { useId, useRef, useState } from "react";
import { QrImage, qrToPng, useQr, type Qr } from "@/components/QrCode";
import { WALLETS, formatMobile, type WalletKind } from "@/lib/payload";

/** Small brand-coloured dot next to the wallet name. */
const WALLET_DOT: Record<WalletKind, string> = { gcash: "#007dfe", maya: "#00b464" };

export type Pamasko =
  /** Already validated https link (see cleanPamaskoLink). */
  | { kind: "link"; link: string }
  /** Already validated 09XXXXXXXXX number (cleanMobile) and/or QR Ph text (cleanQrPh); at least one is set. */
  | { kind: "wallet"; wallet: WalletKind; number?: string; qr?: string };

function useCopy() {
  const [copied, setCopied] = useState(false);
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked; the text is on screen to copy by hand.
    }
  }
  return [copied, copy] as const;
}

function QrBox({ qr, failed, label }: { qr: Qr | null; failed: boolean; label: string }) {
  return (
    <div className="mx-auto mt-5 grid size-52 place-items-center rounded-3xl bg-white p-3 shadow-[0_10px_30px_-12px_var(--glow)]">
      {qr ? (
        <QrImage qr={qr} label={label} className="size-full" />
      ) : (
        <p className="text-sm text-[#5b5b70]">{failed ? "QR code unavailable" : "Making the QR code…"}</p>
      )}
    </div>
  );
}

/** Saves the QR as a PNG: the share sheet on phones (so it can go to Photos), a download elsewhere. */
async function saveQr(qr: Qr, fileName: string) {
  const blob = await qrToPng(qr);
  if (!blob) return;
  const file = new File([blob], fileName, { type: "image/png" });
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return; // they closed the sheet
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function WalletDetails({
  wallet,
  number,
  hasQr,
  qr,
  failed,
  from,
}: {
  wallet: WalletKind;
  number?: string;
  hasQr: boolean;
  qr: Qr | null;
  failed: boolean;
  from: string;
}) {
  const [copied, copy] = useCopy();
  const [saved, setSaved] = useState(false);
  const name = WALLETS[wallet];

  async function save() {
    if (!qr) return;
    await saveQr(qr, `pamasko-${from.replace(/[^\w-]+/g, "-").toLowerCase() || "qr"}-${wallet}.png`);
    setSaved(true);
  }

  return (
    <>
      <p className="mt-1 text-ink-soft">
        {hasQr
          ? `Scan it with ${name}, or any bank app that scans QR Ph. ${from} shared this QR.`
          : `Send it with ${name}. ${from} shared this number.`}
      </p>

      {hasQr ? (
        <>
          <QrBox qr={qr} failed={failed} label={`${name} QR code for sending pamasko to ${from}`} />
          <div className="mt-5 grid gap-2">
            <button type="button" onClick={save} disabled={!qr} className="btn-candy">
              {saved ? "Saved ✓" : "Save QR to your phone"}
            </button>
          </div>
        </>
      ) : null}

      {number ? (
        <>
          <div className="mx-auto mt-5 rounded-3xl bg-surface px-5 py-5 ring-1 ring-[color-mix(in_oklab,var(--ink),transparent_85%)]">
            <p className="flex items-center justify-center gap-2 font-extrabold">
              <span
                aria-hidden="true"
                className="size-3 rounded-full"
                style={{ background: WALLET_DOT[wallet] }}
              />
              {name} number
            </p>
            <p className="mt-2 font-display text-3xl tracking-wide tabular-nums sm:text-4xl">
              {formatMobile(number)}
            </p>
          </div>
          <div className="mt-5 grid gap-2">
            <button type="button" onClick={() => copy(number)} className={hasQr ? "btn-soft" : "btn-candy"}>
              {copied ? "Copied!" : "Copy number"}
            </button>
          </div>
        </>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {copied ? "Number copied" : saved ? "QR saved" : ""}
      </p>

      <ol className="mx-auto mt-5 max-w-xs list-decimal space-y-1 pl-5 text-left text-sm text-ink-soft">
        {hasQr ? (
          <>
            <li>Save the QR, or take a screenshot. (On a computer? Just scan the screen with your phone.)</li>
            <li>In {name}, open Scan QR and choose the saved image from your photos.</li>
          </>
        ) : (
          <>
            <li>Open your {name} app.</li>
            <li>Choose to send money, then paste the number.</li>
          </>
        )}
        <li>
          Before you send, check that the name {name} shows is {from}&rsquo;s.
        </li>
      </ol>
    </>
  );
}

function LinkDetails({ link, qr, failed }: { link: string; qr: Qr | null; failed: boolean }) {
  const [copied, copy] = useCopy();
  const host = new URL(link).hostname;
  return (
    <>
      <p className="mt-1 text-ink-soft">Scan with your phone&rsquo;s camera, or open the link.</p>

      <QrBox qr={qr} failed={failed} label={`QR code for the pamasko link on ${host}`} />

      <p className="mt-3 text-sm break-all text-ink-soft">{link}</p>

      <div className="mt-5 grid gap-2">
        <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="btn-candy">
          Open {host}
        </a>
        <button type="button" onClick={() => copy(link)} className="btn-soft">
          {copied ? "Copied!" : "Copy link"}
        </button>
      </div>
    </>
  );
}

/** "Give pamasko" button + a sheet with the sender's GCash/Maya QR and/or number, or payment link. */
export function PamaskoSheet({ pamasko, from }: { pamasko: Pamasko; from: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const titleId = useId();
  const qrText = pamasko.kind === "link" ? pamasko.link : pamasko.qr;
  // The QR library loads only once someone opens the sheet.
  const { qr, failed } = useQr(opened ? qrText : undefined);

  function open() {
    dialog.current?.showModal();
    setOpened(true);
  }

  return (
    <>
      <button type="button" onClick={open} className="btn-candy">
        Give pamasko 🎁
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="sheet"
        // Tapping the dimmed backdrop closes the sheet.
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <form method="dialog" className="flex justify-end">
          <button type="submit" className="btn-soft size-10 p-0" aria-label="Close">
            ✕
          </button>
        </form>

        <div className="-mt-4 text-center">
          <h2 id={titleId} className="font-display text-2xl text-balance">
            Give pamasko to {from}
          </h2>

          {pamasko.kind === "wallet" ? (
            <WalletDetails
              wallet={pamasko.wallet}
              number={pamasko.number}
              hasQr={Boolean(pamasko.qr)}
              qr={qr}
              failed={failed}
              from={from}
            />
          ) : (
            <LinkDetails link={pamasko.link} qr={qr} failed={failed} />
          )}

          <p className="mt-5 text-sm text-ink-soft">
            Only send money to people you know. E-Caroling never sees or handles payments.
          </p>
        </div>
      </dialog>
    </>
  );
}

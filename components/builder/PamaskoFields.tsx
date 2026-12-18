"use client";

import { useId, useRef, useState } from "react";
import { QrImage, useQr } from "@/components/QrCode";
import { LIMITS, WALLETS, cleanMobile, cleanQrPh, formatMobile, qrPhName, type WalletKind } from "@/lib/payload";
import { readQrFromImage } from "@/lib/read-qr";
import { inputClass } from "./MessageForm";

export type PamaskoMode = "none" | "gcash" | "maya" | "link";
/** pn: number as typed; pq: QR Ph text read from an uploaded image (already validated); p: link as typed. */
export type PamaskoValue = { pm: PamaskoMode; pn: string; pq: string; p: string };

export const PAMASKO_MODES: { id: PamaskoMode; label: string }[] = [
  { id: "none", label: "No pamasko" },
  { id: "gcash", label: "GCash" },
  { id: "maya", label: "Maya" },
  { id: "link", label: "Payment link" },
];

export function isPamaskoMode(value: unknown): value is PamaskoMode {
  return PAMASKO_MODES.some((m) => m.id === value);
}

type Props = {
  value: PamaskoValue;
  onChange: (patch: Partial<PamaskoValue>) => void;
  numberError: boolean;
  linkError: boolean;
};

/** Upload the sender's own GCash/Maya QR; we read it here in the browser and keep only its text. */
function QrUpload({ wallet, value, onChange }: { wallet: WalletKind; value: string; onChange: (pq: string) => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const { qr } = useQr(value || undefined);
  const name = WALLETS[wallet];
  const owner = value ? qrPhName(value) : "";

  async function pick(file: File | undefined) {
    if (!file) return;
    setReading(true);
    setError("");
    try {
      const result = await readQrFromImage(file);
      if (!result.ok) {
        setError(
          result.reason === "no-image"
            ? "⚠️ We couldn't open that image. Try a PNG or JPG screenshot."
            : "⚠️ We couldn't find a QR code in that image. Try a clearer screenshot with the whole QR showing.",
        );
        return;
      }
      const code = cleanQrPh(result.text);
      if (!code) {
        setError(`⚠️ That QR isn't a ${name} payment QR. Upload the QR ${name} shows for receiving money.`);
        return;
      }
      onChange(code);
    } catch {
      setError("⚠️ Something went wrong reading that image. Please try again.");
    } finally {
      setReading(false);
      if (input.current) input.current.value = ""; // so picking the same file again still works
    }
  }

  return (
    <div className="mt-4">
      <p id={`${id}-label`} className="mb-1.5 font-extrabold">
        Your {name} QR
      </p>
      <input
        ref={input}
        id={`${id}-file`}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => pick(e.target.files?.[0])}
      />

      {value ? (
        <div className="flex items-center gap-4 rounded-3xl bg-surface p-3 ring-1 ring-[color-mix(in_oklab,var(--ink),transparent_85%)]">
          <div className="grid size-24 shrink-0 place-items-center rounded-2xl bg-white p-1.5">
            {qr ? <QrImage qr={qr} label={`Your ${name} QR`} className="size-full" /> : null}
          </div>
          <div className="min-w-0 text-sm">
            <p className="font-extrabold">✓ QR added</p>
            {owner ? (
              <p className="text-ink-soft">
                Name on this QR: <span className="font-bold text-ink">{owner}</span>
              </p>
            ) : null}
            <p className="text-ink-soft">Your friend can scan it or save it to their phone.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="btn-soft px-3 py-1.5 text-sm" onClick={() => input.current?.click()}>
                Replace
              </button>
              <button type="button" className="btn-soft px-3 py-1.5 text-sm" onClick={() => onChange("")}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn-soft"
          aria-describedby={`${id}-help`}
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          {reading ? "Reading the QR…" : "Upload QR image"}
        </button>
      )}

      <p id={`${id}-help`} aria-live="polite" className={`mt-1.5 text-sm ${error ? "font-bold text-ink" : "text-ink-soft"}`}>
        {error ||
          (value
            ? "Make sure this is your own QR: money sent to it goes to that account."
            : `In ${name}, open your QR for receiving money, then save it or take a screenshot and upload it here. It's read on this device and never uploaded.`)}
      </p>
    </div>
  );
}

/** Choose how a friend can send pamasko back: a GCash/Maya number and/or QR, a payment link, or nothing. */
export function PamaskoFields({ value, onChange, numberError, linkError }: Props) {
  const id = useId();
  const wallet = value.pm === "gcash" || value.pm === "maya" ? WALLETS[value.pm] : null;
  const number = cleanMobile(value.pn);
  // Don't nag mid-typing: show the error after leaving the field or once enough digits are in.
  const [touched, setTouched] = useState(false);
  const typed = value.pn.trim() !== "";
  const showNumberError = numberError && (touched || value.pn.replace(/\D/g, "").length >= 11);

  return (
    <fieldset className="grid gap-3">
      <legend className="font-extrabold">
        Pamasko <span className="font-normal text-ink-soft">(optional)</span>
      </legend>
      <p className="-mt-1 text-sm text-ink-soft">Let your friend send you a little something back. 🎁</p>

      <div className="flex flex-wrap gap-2">
        {PAMASKO_MODES.map((mode) => (
          <label
            key={mode.id}
            className="builder-choice"
          >
            <input
              type="radio"
              name={`${id}-mode`}
              value={mode.id}
              checked={value.pm === mode.id}
              onChange={() => onChange({ pm: mode.id })}
              className="sr-only"
            />
            {mode.label}
          </label>
        ))}
      </div>

      {wallet ? (
        <div className="mt-1">
          <label htmlFor={`${id}-number`} className="mb-1.5 block font-extrabold">
            Your {wallet} number
          </label>
          <input
            id={`${id}-number`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={inputClass}
            value={value.pn}
            maxLength={20}
            placeholder="0917 123 4567"
            aria-invalid={showNumberError}
            aria-describedby={`${id}-number-help`}
            onBlur={() => setTouched(true)}
            onChange={(e) => onChange({ pn: e.target.value })}
          />
          <p
            id={`${id}-number-help`}
            className={`mt-1.5 text-sm ${showNumberError ? "font-bold text-ink" : "text-ink-soft"}`}
          >
            {showNumberError
              ? typed
                ? "⚠️ Enter an 11-digit mobile number starting with 09, like 0917 123 4567."
                : "⚠️ Add your number, or upload your QR below."
              : number
                ? `✓ Your friend will see ${formatMobile(number)} with a Copy button.`
                : value.pq
                  ? "Optional with a QR. Adding it gives your friend a Copy button too."
                  : `Your friend will see this number with a Copy button so they can send pamasko in ${wallet}.`}
          </p>
          <QrUpload wallet={value.pm as WalletKind} value={value.pq} onChange={(pq) => onChange({ pq })} />
          <p className="mt-3 text-sm text-ink-soft">
            Anyone who has the carol link can see your number and QR, so share it only with people you know.
          </p>
        </div>
      ) : null}

      {value.pm === "link" ? (
        <div className="mt-1">
          <label htmlFor={`${id}-link`} className="mb-1.5 block font-extrabold">
            Payment link
          </label>
          <input
            id={`${id}-link`}
            type="url"
            inputMode="url"
            className={inputClass}
            value={value.p}
            maxLength={LIMITS.link}
            placeholder="https://…"
            autoComplete="off"
            aria-invalid={linkError}
            aria-describedby={`${id}-link-help`}
            onChange={(e) => onChange({ p: e.target.value })}
          />
          <p
            id={`${id}-link-help`}
            className={`mt-1.5 text-sm ${linkError ? "font-bold text-ink" : "text-ink-soft"}`}
          >
            {linkError
              ? "⚠️ Use a full link that starts with https://"
              : "A PayPal.me, Ko-fi or other https payment link. Your friend gets a button and a QR code."}
          </p>
        </div>
      ) : null}
    </fieldset>
  );
}

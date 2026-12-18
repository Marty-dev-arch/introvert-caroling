type Props = {
  from: string;
  to: string;
  message: string;
  className?: string;
  /** Words for "Dear", "friend" and "From" (the carol stage can show them in Tagalog). */
  labels?: { dear: string; friend: string; from: string };
};

const ENGLISH = { dear: "Dear", friend: "friend", from: "From" };

/** The little note that comes with a carol. Text is rendered as plain text only. */
export function LetterCard({ from, to, message, className = "", labels = ENGLISH }: Props) {
  return (
    <div className={`text-left ${className}`}>
      <p className="font-extrabold">
        {labels.dear} {to || labels.friend},
      </p>
      {message ? <p className="mt-2 leading-relaxed break-words whitespace-pre-line">{message}</p> : null}
      <p className="mt-3 text-ink-soft">
        {labels.from} <span className="font-extrabold text-ink">{from || "you"}</span>
      </p>
    </div>
  );
}

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { Character } from "@/components/Character";
import { CharacterPicker } from "@/components/builder/CharacterPicker";
import { CHARACTERS, DEFAULT_CHOIR } from "@/lib/characters";
import { CAROLS, DEFAULT_CAROL } from "@/lib/carols";
import { DEFAULT_THEME, THEMES, type ThemeId } from "@/lib/themes";
import { categories, gifts, presets, reasons, type Wish } from "@/lib/wall";
import { WishCard } from "./WallPreview";
import { WishBox } from "./WishBox";
import { wall } from "./client";

type Challenge = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

function Check({ action }: { action: string }) {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const api = (window as Window & { turnstile?: Challenge }).turnstile;
    if (!ready || !api || !ref.current || !key) return;
    const id = api.render(ref.current, { sitekey: key, action, theme: "dark", size: "flexible",
      "error-callback": () => setFailed(true), callback: () => setFailed(false) });
    return () => api.remove(id);
  }, [ready, key, action]);
  return <>
    {key && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      onReady={() => setReady(true)} onError={() => setFailed(true)} />}
    <div ref={ref} />
    {(!key || failed) && <p role="alert">The security check is unavailable. Please try again later.</p>}
  </>;
}

type ComposeProps = {
  year: number; local: boolean; wish?: Wish; report?: { id: string; type: "delivery" | "wish" };
  done: (id?: string) => void;
};

export function Compose({ year, local, wish, report, done }: ComposeProps) {
  const [body, setBody] = useState("");
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState(CHARACTERS[0].id);
  const [category, setCategory] = useState("Anything");
  const [theme, setTheme] = useState<ThemeId>(wish?.ornament ?? DEFAULT_THEME);
  const [choir, setChoir] = useState(DEFAULT_CHOIR);
  const [message, setMessage] = useState(presets[0]);
  const [accepts, setAccepts] = useState(false);
  const [preview, setPreview] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const request = useRef("");
  const draft = { year, category, nickname: nickname.trim(), body: body.trim(), avatar, ornament: theme, accepts };
  const action = report ? "report" : wish ? "send" : "post";
  const posting = action === "post";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (posting && !preview) { setPreview(true); return; }
    const form = new FormData(e.currentTarget);
    const challenge = form.get("cf-turnstile-response");
    setPending(true);
    setError("");
    try {
      request.current ||= crypto.randomUUID();
      const common = { request: request.current, challenge };
      if (report) {
        await wall("/reports", "POST", { ...report, reason: form.get("reason"), challenge });
        done();
      } else if (wish) {
        await wall("/wishes/" + wish.id + "/carols", "POST", {
          ...common, choir, theme, song: form.get("song"), message, gift: form.get("gift") || null,
        });
        done();
      } else {
        const { id } = await wall<{ id: string }>("/wishes", "POST", { ...draft, ...common });
        done(id);
      }
    } catch (e) {
      setError((e as Error).message);
      setAttempt(a => a + 1);
    } finally { setPending(false); }
  }

  return (
    <form className="wish-compose" onSubmit={submit}>
      {report ? <>
        <p>Reports are private. A reported carol leaves your inbox immediately.</p>
        <label>Reason<select name="reason">{reasons.map(r => <option key={r}>{r}</option>)}</select></label>
      </> : wish ? <>
        <p className="wall-quote">{wish.body}</p>
        <label>Song<select name="song" defaultValue={DEFAULT_CAROL}>
          {CAROLS.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select></label>
        <details><summary>Choose singers ({choir.length} of 4)</summary>
          <CharacterPicker value={choir} onChange={setChoir} />
        </details>
        <label>Start with a greeting<select value={presets.includes(message) ? message : ""}
          onChange={e => setMessage(e.target.value)}>
          {presets.map(m => <option key={m}>{m}</option>)}<option value="">Write my own</option>
        </select></label>
        <label>Private note · {message.length}/150
          <textarea required rows={3} maxLength={150} value={message} onChange={e => setMessage(e.target.value)} />
        </label>
        <label>Free gift<select name="gift"><option value="">No gift</option>
          {Object.entries(gifts).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <p>Your choir wears the wish’s colours. Leave names, links and contact details out of your note.</p>
      </> : preview ? <>
        <p>Everyone can read this wish, including your nickname if you chose one.</p>
        <WishCard wish={{ ...draft, id: "", reactions: {} }} reveal />
        <p>{accepts ? "People can send you private carols. Each stays in your inbox for 90 days." : "Private carols are off."}
          {" "}The tree becomes read-only on January 7 in Manila. Your wish stays public until you delete it or it’s hidden.</p>
        <p>Save a private recovery link after posting. If you lose both the link and this browser’s cookie, you lose access.</p>
        <button type="button" className="wall-action" onClick={() => setPreview(false)}>Edit wish</button>
      </> : <>
        <label>Your Christmas wish · {body.length}/200
          <textarea className="wish-body" required rows={4} maxLength={200} value={body} onChange={e => setBody(e.target.value)} />
        </label>
        <p>Keep it public-friendly. Leave out contact details, links and payment requests.</p>
        <label>Category<select value={category} onChange={e => setCategory(e.target.value)}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select></label>
        <label>Nickname (optional)<input maxLength={24} value={nickname} onChange={e => setNickname(e.target.value)} placeholder="Anonymous" /></label>
        <fieldset><legend>Gift box colour</legend><div className="flex flex-wrap gap-2 pt-1">
          {THEMES.map(t => <label key={t.id} className="box-choice" title={t.name}>
            <input type="radio" className="sr-only" name="colour" checked={theme === t.id} onChange={() => setTheme(t.id)} />
            <WishBox colour={t.id} /><span className="sr-only">{t.name}</span>
          </label>)}
        </div></fieldset>
        <details><summary>Avatar · {CHARACTERS.find(c => c.id === avatar)?.name}</summary>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {CHARACTERS.map(c => <button key={c.id} type="button" aria-label={c.name} title={c.name}
              aria-pressed={avatar === c.id} onClick={() => setAvatar(c.id)} className="avatar-option">
              <Character character={c} className="mx-auto w-12" />
            </button>)}
          </div>
        </details>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={accepts} onChange={e => setAccepts(e.target.checked)} />
          Let people send me a carol
        </label>
      </>}
      {!local && (!posting || preview) && <Check key={attempt} action={action} />}
      {error && <p role="alert">{error}</p>}
      <button className="btn-candy w-full p-3" disabled={pending || (posting && !body.trim()) || (!!wish && (!choir.length || !message.trim()))}>
        {pending ? "Sending…" : report ? "Report" : wish ? "Send a carol" : preview ? "Publish wish" : "Preview wish"}
      </button>
    </form>
  );
}

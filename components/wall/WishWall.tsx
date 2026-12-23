"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getCarol } from "@/lib/carols";
import { cleanChoir } from "@/lib/payload";
import { categories, gifts, type Delivery, type Mine, type Page, type Scene, type Wish } from "@/lib/wall";
import { CarolPerformance } from "@/components/performance/CarolPerformance";
import { StageBackdrop } from "@/components/performance/StageBackdrop";
import { Compose } from "./Compose";
import { WishCard } from "./WallPreview";
import { WishTree } from "./WishTree";
import { WishReactions } from "./WishReactions";
import { Unwrap } from "./WishBox";
import { useUpdates, wall } from "./client";

type Panel = { kind: "Hang a wish" | "Save your inbox" }
  | { kind: "Christmas wish" | "Send a carol" | "Delete wish?"; wish: Wish }
  | { kind: "Report"; type: "wish" | "delivery"; id: string }
  | { kind: "Private carol"; mail: Delivery };
type Tab = "Browse" | "My wishes" | "Inbox";
type Query = { year?: number; category?: string; seed?: number; pin?: string };

function Recovery() {
  const [link, setLink] = useState("");
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      let url = link;
      if (!url) {
        const { recovery } = await wall<{ recovery: string }>("/recovery", "POST");
        url = location.origin + "/wish-wall/recover#" + recovery;
        setLink(url);
      }
      try { await navigator.clipboard.writeText(url); setStatus("Private link copied."); }
      catch { setStatus("Select the link below and copy it."); }
    } catch (e) { setStatus((e as Error).message); }
  }
  return <div className="space-y-4">
    <p>Anyone with this link can open your whole inbox and manage your wishes. Keep it somewhere private.</p>
    <p>It works once for 30 days. Creating a link replaces the previous one. If you lose both the link and your browser cookie, you lose access.</p>
    <button className="btn-candy px-4" onClick={copy}>{link ? "Copy again" : "Copy private recovery link"}</button>
    <p role="status">{status}</p>
    {link && <input aria-label="Private link" readOnly value={link} onFocus={e => e.target.select()} />}
  </div>;
}

function Dialog({ title, colour, close, pending, children }: {
  title: string; colour?: Wish["ornament"]; close: () => void; pending: boolean; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const trigger = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, []);
  const content = <>
    <header className="flex items-center justify-between gap-3">
      <h2 id="dialog-title">{title}</h2>
      <button type="button" className="btn-soft wall-close" aria-label="Close" disabled={pending} onClick={close}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
          <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
    </header>
    {children}
  </>;
  return <dialog className="wall-dialog" aria-labelledby="dialog-title" ref={ref}
    onCancel={e => pending ? e.preventDefault() : close()}>
    {colour ? <>
      <Unwrap colour={colour} />
      <div className="wish-letter">{content}</div>
    </> : content}
  </dialog>;
}

export function WishWall() {
  const [page, setPage] = useState<Page | null>(null);
  const [scene, setScene] = useState<Scene | null>(null);
  const [tab, setTab] = useState<Tab>("Browse");
  const [query, setQuery] = useState<Query>({});
  const [panel, setPanel] = useState<Panel | null>(null);
  const [mine, setMine] = useState<Mine | null>(null);
  const [inbox, setInbox] = useState<Delivery[] | null>(null);
  const [fresh, setFresh] = useState("");
  const [newer, setNewer] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const sequence = useRef(0);
  const archived = page && page.year !== page.current;
  const chosen = panel && "wish" in panel ? panel.wish : null;
  const own = mine?.wishes.some(w => w.id === chosen?.id);
  const selected = scene?.ornaments.find(w => w.id === query.pin);
  const ids = [...new Set([...(page?.items ?? []), ...(scene?.ornaments ?? [])].map(w => w.id))];

  useUpdates(page, ids, (removed, summary) => {
    setNewer(true);
    setPage(old => old && old.year === summary.year
      ? { ...old, revision: summary.revision, count: summary.count, items: old.items.filter(w => !removed.has(w.id)) }
      : old);
    if (!removed.size) return;
    const visible = (w: Wish) => !removed.has(w.id);
    setScene(old => old && ({ ...old, ornaments: old.ornaments.filter(visible) }));
    if (chosen && removed.has(chosen.id)) {
      setPanel(null);
      setStatus("This wish is no longer public.");
    }
    void loadMine();
  });

  async function loadMine(mail = false) {
    try {
      const data = await wall<Mine>("/me");
      setMine(data);
      if (mail) setInbox((await wall<{ items: Delivery[] }>("/inbox")).items);
    } catch (e) { setError((e as Error).message); }
  }

  async function browse(next: Query, cursor?: string, action?: "open" | "publish") {
    const seq = ++sequence.current;
    setBusy(true);
    setError("");
    const params = new URLSearchParams();
    if (next.year) params.set("year",String(next.year));
    const sample = new URLSearchParams(params);
    if (next.pin) sample.set("id",next.pin);
    if (next.seed) params.set("seed",String(next.seed));
    if (next.category) params.set("category",next.category);
    if (cursor) params.set("cursor",cursor);
    try {
      const [data, sky] = await Promise.all([
        wall<Page>("?" + params), cursor ? null : wall<Scene>("/scene?" + sample),
      ]);
      if (sequence.current !== seq) return;
      setPage(prev => cursor && prev ? { ...prev, next: data.next, items: [...prev.items,...data.items] } : data);
      setQuery(next);
      if (sky) {
        setFresh(action === "publish" ? next.pin ?? "" : "");
        setScene(sky);
        setNewer(sky.revision !== data.revision);
        if (next.pin) {
          const found = sky.ornaments.find(w => w.id === next.pin);
          if (!found) setStatus("This wish is no longer public.");
          else if (action === "open") setPanel({ kind: "Christmas wish", wish: found });
          else if (action === "publish") {
            requestAnimationFrame(() => document.querySelector(".wish-pine")?.scrollIntoView({block:"center"}));
          }
          else {
            setStatus("Your gift box is at the top of the tree. Its wish is first below.");
            requestAnimationFrame(() => document.getElementById("found-wish")?.focus());
          }
        }
      }
    } catch (e) { setError((e as Error).message); }
    finally { if (sequence.current === seq) setBusy(false); }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const pin = new URLSearchParams(location.search).get("wish") || undefined;
      void browse({ pin }, undefined, "open");
      void loadMine();
      if (location.hash === "#recovered") {
        history.replaceState(null,"",location.pathname);
        setPanel({ kind: "Save your inbox" });
        setStatus("Inbox recovered. Save a new link.");
      }
    });
    function returned() { if (!document.hidden) void loadMine(true); }
    document.addEventListener("visibilitychange",returned);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange",returned);
    };
  }, []);

  async function change(path: string, method: string, message: string, data?: object) {
    setError("");
    const removeWish = method === "DELETE" && path.startsWith("/wishes/");
    if (removeWish) setDeleting(true);
    try {
      await wall(path,method,data);
      if (removeWish) {
        if (path === "/wishes/" + fresh) setFresh("");
        setPanel(null);
      }
      setStatus(message);
      await loadMine(tab === "Inbox");
      if (path.startsWith("/wishes")) await browse({ year: page?.year });
    } catch (e) { setError((e as Error).message); }
    finally { if (removeWish) setDeleting(false); }
  }

  function switchTab(value: Tab) {
    setStatus("");
    setError("");
    setTab(value);
    if (value !== "Browse") void loadMine(value === "Inbox");
  }

  async function react(wish: Wish, key: string) {
    const kind = mine?.selected[wish.id] === key ? null : key;
    setError("");
    try {
      const data = await wall<Pick<Wish,"reactions">>("/wishes/" + wish.id + "/reaction","PUT",{kind});
      const update = (w: Wish) => w.id === wish.id ? { ...w, reactions: data.reactions } : w;
      setPage(prev => prev && ({ ...prev, items: prev.items.map(update) }));
      setScene(prev => prev && ({ ...prev, ornaments: prev.ornaments.map(update) }));
      setPanel(prev => prev?.kind === "Christmas wish" ? { ...prev, wish: update(prev.wish) } : prev);
      await loadMine();
      return kind !== null;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }

  function done(id?: string) {
    if (id) {
      setTab("Browse");
      setPanel(null);
      void browse({pin:id}, undefined, "publish");
    } else {
      setPanel(null);
      setStatus(panel?.kind === "Report" ? "Report received." : "Your carol was sent.");
      if (panel?.kind === "Report" && panel.type === "wish") void browse(query);
    }
    void loadMine(tab === "Inbox");
  }

  function read(wish: Wish) { setPanel({kind:"Christmas wish",wish}); }
  const cards = page?.items.filter(w => w.id !== selected?.id) ?? [];
  if (selected) cards.unshift(selected);
  const fault = error && <p role="alert">{error}</p>;

  return (
    <main className="realm wall flex-1">
      <a href="#wish-list" className="sr-only focus:not-sr-only">Skip the tree and browse wishes</a>
      <section className="realm-sky relative overflow-hidden text-center">
        <div className="wish-heading">
          <h1 className="realm-title">Christmas Wish Wall</h1>
          <p>{archived ? "This tree is archived. You can still read its wishes." : scene?.ornaments.length
            ? "Open a gift on the tree to read a wish and send a carol."
            : "Hang a wish on the tree for someone to find."}</p>
          {error && !page ? <><p role="alert">{error}</p><Link className="realm-cta" href="/create">Start a carol</Link></>
            : !archived && <button className="realm-cta" disabled={!page} onClick={() => setPanel({kind:"Hang a wish"})}>Hang a wish</button>}
        </div>
        <WishTree scene={scene} open={read} selected={query.pin} fresh={fresh} />
      </section>
      {fresh && fresh === selected?.id && <div className="mx-auto max-w-xl px-5 text-center" role="status">
        <p>Your wish is on the tree. Save a link so you can come back on another device.</p>
        <button className="wall-action" onClick={() => setPanel({kind:"Save your inbox"})}>Save a recovery link</button>
      </div>}

      <section id="wish-list" className="wall-library mx-auto w-full max-w-6xl px-5 sm:px-8" aria-label="Wishes">
        <div className="wall-tools">
          {page && <label>Christmas <select aria-label="Christmas year" value={page.year} onChange={e => {
            switchTab("Browse"); void browse({year:Number(e.target.value)});
          }}>{page.years.map(year => <option key={year}>{year}</option>)}</select></label>}
          <nav aria-label="Wish Wall">
            {(["Browse","My wishes","Inbox"] as const).map(name => <button key={name} aria-pressed={tab === name}
              onClick={() => switchTab(name)}>{name}{name === "Inbox" && !!mine?.unread && " (" + mine.unread + ")"}</button>)}
          </nav>
        </div>
        <div role="status">{status}</div>
        {error && !panel && <div>{fault}<button className="wall-action" onClick={() => {void browse(query); void loadMine(tab === "Inbox");}}>Try again</button>
          <Link href="/create" className="wall-action">Start a personal carol</Link></div>}
        {newer && <button className="wall-action" onClick={() => browse({ ...query, pin:undefined })}>Wishes changed · Refresh</button>}
        {tab === "Browse" && page && <>
          <div className="wall-filters">
            <h2>{page.count} {page.count === 1 ? "wish" : "wishes"}</h2>
            <label>Show <select value={query.category ?? ""} onChange={e => browse({...query,pin:undefined,category:e.target.value})}>
              <option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}
            </select></label>
            <nav aria-label="Order">
              <button aria-pressed={!query.seed} onClick={() => browse({...query,seed:undefined,pin:undefined})}>Recent</button>
              <button aria-pressed={!!query.seed} onClick={() => browse({...query,pin:undefined,seed:Date.now()%1000000000+1})}>Random</button>
            </nav>
          </div>
          {!page.count ? <p>No wishes on this tree yet.</p> : !cards.length && !newer && <p>No wishes in this category yet. Try another one.</p>}
          <ul className="wish-cards">
            {cards.map(w => <li key={w.id}>
              <WishCard wish={w} onOpen={read} found={w === selected} />
            </li>)}
          </ul>
          {page.next && <button className="btn-soft mt-6 px-5" disabled={busy} onClick={() => browse(query,page.next!)}>Load more</button>}
        </>}
        {busy && <p role="status">Looking for wishes…</p>}
        {tab === "My wishes" && <>
          <h2>My wishes</h2>
          {mine?.active && <button className="wall-action" onClick={() => setPanel({kind:"Save your inbox"})}>Save a recovery link</button>}
          {mine && !mine.wishes.length && <p>No wishes saved in this browser.</p>}
          <ul className="wish-cards mt-5">
            {mine?.wishes.map(w => <li key={w.id}>
              <WishCard wish={w} onOpen={read} />
              <p className="wish-meta">{w.year} – {w.state === "hidden" ? "Hidden after reports" : "Published"}</p>
              <p className="wish-meta">{Object.values(w.reactions).reduce((a,b) => a+b,0)} reactions</p>
              {w.state === "published" && <>
                <button className="wall-action" onClick={() => { switchTab("Browse"); void browse({year:w.year,pin:w.id}); }}>Find my gift</button>
                {page?.current === w.year && <button className="wall-action" onClick={() => change("/wishes/"+w.id,"PATCH",
                  w.accepts ? "Incoming carols stopped." : "Carols allowed.",{accepts:!w.accepts})}>
                  {w.accepts ? "Stop receiving carols" : "Allow carols"}
                </button>}
              </>}
              <button className="wall-action" aria-haspopup="dialog"
                onClick={() => { setError(""); setPanel({ kind: "Delete wish?", wish: w }); }}>Delete wish</button>
            </li>)}
          </ul>
        </>}
        {tab === "Inbox" && <>
          <h2>Inbox</h2>
          <p>Private carols stay here for 90 days. Open the door to hear your choir.</p>
          {!inbox && !error && <p>Checking for carols…</p>}
          {inbox?.length === 0 && <p>No carols in this browser yet.</p>}
          {inbox?.map(mail => <article key={mail.id} className="wall-mail">
            <h3>{!mail.opened && "Unread · "}{getCarol(mail.song)?.title}</h3>
            <p>{mail.body || "Deleted wish"}</p>
            <button className="btn-soft px-4" onClick={() => setPanel({kind:"Private carol",mail})}>Visit the door</button>
            <button className="wall-action" disabled={mail.blocked} onClick={() => change("/blocks","POST","Sender blocked.",{id:mail.id})}>
              {mail.blocked ? "Blocked" : "Block sender"}
            </button>
            <button className="wall-action" onClick={() => setPanel({kind:"Report",id:mail.id,type:"delivery"})}>Report</button>
            <button className="wall-action" onClick={() => {
              if (confirm("Delete this carol from your inbox?")) void change("/inbox/"+mail.id,"DELETE","Carol deleted.");
            }}>Delete</button>
          </article>)}
        </>}
      </section>

      {panel && <Dialog key={panel.kind} title={panel.kind} pending={deleting}
        colour={panel.kind === "Christmas wish" ? panel.wish.ornament : undefined}
        close={() => { setPanel(null); setError(""); }}>
        {fault}
        {panel.kind === "Delete wish?" && <>
          <blockquote className="wall-quote">{panel.wish.body}</blockquote>
          <p>This permanently removes your wish and stops new carols. Carols already in your inbox stay until they expire or you delete them.</p>
          <div className="delete-actions">
            <button className="btn-soft" disabled={deleting}
              onClick={() => { setPanel(null); setError(""); }}>Keep wish</button>
            <button className="btn-candy" disabled={deleting}
              onClick={() => change("/wishes/"+panel.wish.id,"DELETE","Wish deleted.")}>
              {deleting ? "Deleting…" : "Delete wish"}
            </button>
          </div>
        </>}
        {panel.kind === "Christmas wish" && <>
          <WishCard wish={panel.wish} reveal />
          <WishReactions counts={panel.wish.reactions} selected={mine?.selected[panel.wish.id]}
            archived={panel.wish.year !== page?.current || ("state" in panel.wish && panel.wish.state === "hidden")}
            onReact={key => react(panel.wish, key)} />
          {!archived && !own && panel.wish.accepts && <button className="btn-candy mt-6 w-full p-3"
            onClick={() => setPanel({kind:"Send a carol",wish:panel.wish})}>Send a carol</button>}
          {!own && <button className="wall-action mt-3" onClick={() => setPanel({kind:"Report",id:panel.wish.id,type:"wish"})}>Report wish</button>}
        </>}
        {panel.kind === "Save your inbox" && <Recovery />}
        {page && (panel.kind === "Hang a wish" || panel.kind === "Send a carol" || panel.kind === "Report") &&
          <Compose year={page.year} local={page.local} done={done}
            wish={panel.kind === "Send a carol" ? panel.wish : undefined}
            report={panel.kind === "Report" ? {id:panel.id,type:panel.type} : undefined} />}
        {panel.kind === "Private carol" && <div className="relative overflow-hidden" data-theme={panel.mail.theme}>
          <StageBackdrop />
          <div className="relative px-5 py-10">
            <CarolPerformance preview carol={{v:1,t:panel.mail.theme,s:panel.mail.song,ch:cleanChoir(panel.mail.choir),
              m:panel.mail.message,to:"",f:"Someone"}}
              gift={panel.mail.gift ? gifts[panel.mail.gift] : undefined}
              onDoorOpen={() => { if (!panel.mail.opened) void change("/inbox/"+panel.mail.id,"PATCH",""); }} />
          </div>
        </div>}
      </Dialog>}
    </main>
  );
}

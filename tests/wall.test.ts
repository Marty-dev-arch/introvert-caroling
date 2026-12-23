import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { localWall } from "../scripts/wall-db.ts";
import { parseWall, screen } from "../lib/wall-input.ts";
import type { Mine, Delivery, Page, Scene } from "../lib/wall.ts";

const wish = { request: randomUUID(), category: "Family", body: "Sana kumpleto kami ngayong Pasko.",
  avatar: "santa", accepts: true, ornament: "mint" };
const carol = { request: randomUUID(), choir: ["cat"], theme: "mint",
  song: "jingle-bells", message: "Maligayang Pasko!", gift: "star" };

test("Wall carols accept only choir fields, and screen all public text", () => {
  const send = (more = {}) => parseWall("POST", "wishes/" + randomUUID() + "/carols", { ...carol, ...more });
  assert.equal(send().op, "send");
  for (const field of ["owner","sender","recipient","inbox","name","n","w","q","f","url","qr","payment"])
    assert.throws(() => send({ [field]: "unexpected" }));
  for (const input of [{ choir: ["cat","cat"] }, { song: "invalid" }, { choir: [] },
    { gift: "money" }, { message: "x".repeat(151) }, { theme: "bad" }]) assert.throws(() => send(input));
  for (const text of ["www.example.com","hello@example.com","call ０９５３ 111 1234","pa GCash",
    "pakyu","kill yourself","pahingi ng pera","t.me/contact","\u200b","x".repeat(201)])
    assert.throws(() => screen(text, 200));
  assert.throws(() => parseWall("POST","wishes",{ ...wish, year: 2026, nickname: "putang ina" }));
  assert.equal(screen(" Joy.  Peace! ", 200), "Joy. Peace!");
  assert.throws(() => parseWall("PUT","wishes/:id/reaction",{kind:"love"}));
});

test("PostgreSQL policies, publication, private mail and recovery", async t => {
  const { db, call } = await localWall();
  t.after(() => db.close());
  const run = (op: string, p = {}, session = "one", candidate = session) =>
    call({ op, p, session_key: session, candidate, signal: session });
  const list = async (params = {}) => await run("list",params) as Page;
  const me = async (key = "one") => await run("me",{},key) as Mine;
  const inbox = async (key = "one") => (await run("inbox",{},key)).items as Delivery[];
  const { year } = await list();
  await db.exec("set role anon");
  await db.query("select * from public.wall_updates");
  await assert.rejects(db.query("select * from wall.wishes"), /permission denied/);
  await assert.rejects(run("me"), /permission denied/);
  await assert.rejects(db.exec("delete from public.wall_updates"), /permission denied/);
  await db.exec("reset role; set role service_role");
  const [first, retry] = await Promise.all([run("post", { ...wish, year }),run("post", { ...wish, year })]);
  const id = first.id as string;
  assert.ok(id);
  assert.equal(retry.id,id);
  const page = await list();
  assert.equal(page.count,1);
  assert.equal(page.revision,1);
  assert.deepEqual((await run("summary",{year,ids:[id,randomUUID()]})).visible,[id]);
  assert.equal("owner" in page.items[0],false);
  assert.equal("request" in page.items[0],false);
  assert.equal((await run("remove",{id},"two")).status,404);
  assert.equal((await run("consent",{id,accepts:false},"two")).status,404);
  await run("react",{id,kind:"love"},"two");
  await run("react",{id,kind:"hugs"},"two");
  assert.deepEqual((await me()).wishes[0].reactions,{hugs:1});
  await run("react",{id,kind:null},"two");
  assert.deepEqual((await me()).wishes[0].reactions,{});
  await run("consent",{id,accepts:false});
  assert.equal((await run("send",{id,...carol},"two")).status,404);
  await run("consent",{id,accepts:true});
  await run("send",{id,...carol},"two");
  await run("send",{id,...carol},"two");
  assert.equal((await me()).unread,1);
  const [mail] = await inbox();
  assert.equal(mail.gift,"star");
  assert.equal("sender" in mail,false);
  assert.deepEqual(await inbox("two"),[]);
  for (const op of ["read","discard","block","report"])
    assert.equal((await run(op,{id:mail.id,type:"delivery",reason:"Spam"},"two")).status,404);
  await run("read",{id:mail.id});
  assert.equal((await me()).unread,0);
  await run("block",{id:mail.id});
  await run("send",{id,...carol,request:randomUUID()},"two");
  assert.equal((await inbox()).length,1);
  await run("report",{id:mail.id,type:"delivery",reason:"Abuse"});
  assert.deepEqual(await inbox(),[]);
  await run("recover",{link:"old"});
  await run("recover",{link:"new"});
  assert.equal((await run("redeem",{link:"old"},"other")).status,410);
  assert.ok((await run("redeem",{link:"new"},"two","replacement")).session);
  assert.equal((await me("two")).active,false);
  assert.equal((await me("replacement")).wishes[0].id,id);
  assert.equal((await run("redeem",{link:"new"},"other")).status,410);
  await run("recover",{link:"expired"});
  await db.exec("reset role; update wall.recovery_links set expires=now()-interval '1 hour'");
  assert.equal((await run("redeem",{link:"expired"},"other")).status,410);
  for (const key of ["a","a","b","c"]) await run("report",{id,type:"wish",reason:"Spam"},key);
  assert.equal((await list()).count,0);
  assert.deepEqual((await run("summary",{year,ids:[id]})).visible,[]);
  assert.equal((await me()).wishes[0].state,"hidden");
  assert.deepEqual((await run("scene",{id})).ornaments,[]);
  await run("remove",{id});
  assert.deepEqual((await me()).wishes,[]);
  for (let n=0;n<3;n++) await run("post",{...wish,year,request:randomUUID()});
  assert.equal((await run("post",{...wish,year,request:randomUUID()})).status,429);
  await db.exec(`
    insert into wall.seasons values (${year-1},now()-interval '1 year',now()-interval '1 day');
    insert into public.wall_updates(year) values (${year-1});
    update wall.wishes set year=${year-1};
  `);
  const archive = await list({year:year-1});
  assert.equal(archive.count,3);
  assert.equal((await run("react",{id:archive.items[0].id,kind:"love"})).status,409);
  await run("remove",{id:archive.items[0].id});
  assert.equal((await list({year:year-1})).count,2);
  await db.exec(`
    insert into wall.wishes(owner,request,year,body,avatar,category,ornament)
      select owner,gen_random_uuid(),${year},'Test wish','santa','Love','mint'
      from wall.wishes cross join generate_series(1,27);
    select wall.cleanup();
  `);
  const scene = await run("scene") as Scene;
  assert.equal(scene.ornaments.length,20);
  assert.equal("stars" in scene,false);
  assert.equal(new Set(scene.ornaments.map(x=>x.id)).size,20);
  const last = (await db.query<{ id: string }>("select id from wall.wishes where year=$1 order by created,id limit 1",[year])).rows[0];
  const pinned = await run("scene",{ id:last.id }) as Scene;
  assert.equal(pinned.ornaments[0].id,last.id);
  assert.equal(pinned.ornaments.length,20);
  for (const params of [{},{seed:45}]) {
    const ids = new Set<string>();
    let batch = await list(params);
    while (true) {
      batch.items.forEach(item => ids.add(item.id));
      if (!batch.next) break;
      batch = await list({...params,cursor:batch.next});
    }
    assert.equal(ids.size,54);
  }
  assert.equal((await list({size:6})).items.length,6);
  assert.deepEqual((await list({category:"Family"})).items,[]);
  await db.exec("update wall.sessions set expires=now()-interval '1 day'; update wall.deliveries set received=now()-interval '91 days'; select wall.cleanup()");
  assert.equal((await me()).active,false);
  assert.equal((await db.query("select id from wall.deliveries")).rows.length,0);
});

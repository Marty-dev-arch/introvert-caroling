import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_CAROL } from "../lib/carols.ts";
import { DEFAULT_CHOIR } from "../lib/characters.ts";
import { DEFAULT_THEME } from "../lib/themes.ts";
import {
  LIMITS,
  carolPath,
  cleanMessage,
  cleanMobile,
  cleanName,
  cleanPamaskoLink,
  cleanQrPh,
  crc16,
  decodeCarol,
  doorName,
  encodeCarol,
  formatMobile,
  normalizeCarol,
  qrPhName,
  type CarolPayload,
} from "../lib/payload.ts";

const sample: CarolPayload = {
  v: 1,
  t: "parol",
  ch: ["santa", "penguin", "cat"],
  s: "silent-night",
  f: "Jan",
  to: "Lola Nena",
  m: "Maligayang Pasko po! 🎄\nSee you at Noche Buena.",
  p: "https://example.com/pay/jan",
};

/** One EMV field: 2-digit id, 2-digit length, value. */
const field = (id: string, value: string) => id + String(value.length).padStart(2, "0") + value;

/** A made-up but well-formed QR Ph code; `length` pads it to an exact size. */
function qrPh(length?: number, { country = "PH", name = "JUAN D." } = {}): string {
  const build = (n: string, extra = "") => {
    const body =
      field("00", "01") +
      field("01", "11") +
      field("26", field("00", "com.p2pqrpay") + field("01", "TESTPHM1XXX") + field("03", "ABC123")) +
      field("52", "6016") +
      field("53", "608") +
      field("58", country) +
      field("59", n) +
      field("60", "Manila") +
      extra +
      "6304";
    return body + crc16(body);
  };
  if (!length) return build(name);
  // Pad with the name, then with unreserved template fields (80–99) of at most 99 characters each.
  let rest = length - build("").length;
  let padName = Math.min(25, rest);
  if (rest - padName < 5) padName = rest;
  rest -= padName;
  let extra = "";
  for (let id = 80; rest > 0; id++) {
    const size = rest - 4 <= 99 ? rest - 4 : rest - 103 >= 5 ? 99 : 90;
    extra += field(String(id), "Y".repeat(size));
    rest -= size + 4;
  }
  return build("X".repeat(padName), extra);
}

/** Encodes raw JSON the way a hand-edited link would. */
const rawLink = (data: unknown) =>
  Buffer.from(JSON.stringify(data)).toString("base64url");

describe("encode / decode", () => {
  it("keeps legacy senders open and surprise names out of the door", () => {
    assert.equal(doorName(decodeCarol(encodeCarol(sample))!), "Jan");
    const surprise = decodeCarol(encodeCarol({ ...sample, identity: "surprise" }))!;
    assert.equal(doorName(surprise), "Someone");
    assert.equal(surprise.f, "Jan");
  });

  it("omits names and payment data from anonymous links in both directions", () => {
    const input = { ...sample, identity: "anonymous", w: "gcash", n: "09171234567", q: qrPh() } as const;
    const encoded = encodeCarol(input);
    const raw = JSON.parse(Buffer.from(encoded, "base64url").toString());
    for (const key of ["f","to","p","w","n","q"]) assert.equal(key in raw, false);
    const anonymous = decodeCarol(encoded)!;
    assert.equal(anonymous.identity, "anonymous");
    assert.equal(anonymous.f, "");
    assert.deepEqual(decodeCarol(rawLink(input)), anonymous);
  });

  it("round-trips a full carol", () => {
    assert.deepEqual(decodeCarol(encodeCarol(sample)), sample);
  });

  it("keeps emoji and Filipino text intact", () => {
    const carol = { ...sample, f: "Niña ✨", m: "Salamat sa lahat! 💖🎁" };
    assert.deepEqual(decodeCarol(encodeCarol(carol)), carol);
  });

  it("produces URL-safe output", () => {
    const encoded = encodeCarol(sample);
    assert.match(encoded, /^[A-Za-z0-9_-]+$/);
    assert.ok(carolPath(sample).startsWith("/c?d="));
  });

  it("leaves out empty optional fields", () => {
    const carol = normalizeCarol({ ...sample, to: "", m: "", p: undefined });
    const json = JSON.parse(Buffer.from(encodeCarol(carol), "base64url").toString());
    assert.deepEqual(Object.keys(json).sort(), ["ch", "f", "s", "t", "v"]);
  });

  it("keeps a full-length carol link short enough to share", () => {
    const long: CarolPayload = {
      ...sample,
      f: "😀".repeat(LIMITS.name),
      to: "😀".repeat(LIMITS.name),
      m: "😀".repeat(LIMITS.message),
      p: "https://example.com/" + "a".repeat(250),
    };
    assert.ok(encodeCarol(long).length < LIMITS.encoded);
    const withQr = { ...long, p: undefined, w: "gcash" as const, n: "09171234567", q: qrPh(LIMITS.qr) };
    assert.equal(withQr.q.length, LIMITS.qr);
    assert.ok(encodeCarol(withQr).length < LIMITS.encoded);
  });
});

describe("decode rejects broken links", () => {
  for (const [label, value] of [
    ["missing", null],
    ["empty", ""],
    ["not base64", "%%%"],
    ["not JSON", Buffer.from("hello").toString("base64url")],
    ["a JSON string", rawLink("hi")],
    ["unknown version", rawLink({ ...sample, v: 2 })],
    ["no sender name", rawLink({ ...sample, f: "   " })],
    ["too long", "a".repeat(LIMITS.encoded + 1)],
  ] as const) {
    it(label, () => assert.equal(decodeCarol(value), null));
  }
});

describe("decode cleans what it accepts", () => {
  it("falls back to defaults for unknown ids", () => {
    const carol = decodeCarol(rawLink({ v: 1, f: "Jan", t: "neon", s: "rickroll", ch: ["godzilla"] }));
    assert.ok(carol);
    assert.equal(carol.t, DEFAULT_THEME);
    assert.equal(carol.s, DEFAULT_CAROL);
    assert.deepEqual(carol.ch, DEFAULT_CHOIR);
  });

  it("drops duplicate and extra characters", () => {
    const carol = decodeCarol(
      rawLink({ ...sample, ch: ["cat", "cat", "elf", "santa", "angel", "star", "nope"] }),
    );
    assert.deepEqual(carol?.ch, ["cat", "elf", "santa", "angel"]);
  });

  it("caps text by characters", () => {
    const carol = decodeCarol(rawLink({ ...sample, f: "x".repeat(99), m: "🎄".repeat(500) }));
    assert.equal(carol?.f.length, LIMITS.name);
    assert.equal(Array.from(carol?.m ?? "").length, LIMITS.message);
  });

  it("drops an unsafe pamasko link but keeps the carol", () => {
    const carol = decodeCarol(rawLink({ ...sample, p: "javascript:alert(1)" }));
    assert.ok(carol);
    assert.equal(carol.p, undefined);
  });
});

describe("language and instruments", () => {
  it("round-trips a Tagalog carol sung without instruments", () => {
    const carol: CarolPayload = { ...sample, lg: "tl", nb: 1 };
    assert.deepEqual(decodeCarol(encodeCarol(carol)), carol);
  });

  it("leaves English and the band out of the link", () => {
    const json = JSON.parse(Buffer.from(encodeCarol(sample), "base64url").toString());
    assert.equal(json.lg, undefined);
    assert.equal(json.nb, undefined);
  });

  it("ignores languages and band values it doesn't know", () => {
    const carol = decodeCarol(rawLink({ ...sample, lg: "fr", nb: "no" }));
    assert.ok(carol);
    assert.equal(carol.lg, undefined);
    assert.equal(carol.nb, undefined);
  });
});

describe("open on a date", () => {
  it("round-trips an open date", () => {
    const carol: CarolPayload = { ...sample, od: "2026-12-24" };
    assert.deepEqual(decodeCarol(encodeCarol(carol)), carol);
  });

  it("drops a date that isn't real, and opens any time", () => {
    for (const od of ["2026-02-30", "soon", 20261224]) {
      const carol = decodeCarol(rawLink({ ...sample, od }));
      assert.ok(carol);
      assert.equal(carol.od, undefined);
    }
  });

  it("leaves it out of links that don't have one", () => {
    const json = JSON.parse(Buffer.from(encodeCarol(sample), "base64url").toString());
    assert.equal(json.od, undefined);
  });
});

describe("starting scene", () => {
  it("round-trips a chosen scene", () => {
    const carol: CarolPayload = { ...sample, sc: "disco" };
    assert.deepEqual(decodeCarol(encodeCarol(carol)), carol);
  });

  it("leaves the front porch out of the link", () => {
    const json = JSON.parse(Buffer.from(encodeCarol({ ...sample, sc: "porch" }), "base64url").toString());
    assert.equal(json.sc, undefined);
    assert.equal(decodeCarol(encodeCarol({ ...sample, sc: "porch" }))?.sc, undefined);
  });

  it("starts an old link or an unknown scene on the porch", () => {
    assert.equal(decodeCarol(rawLink(sample))?.sc, undefined);
    const carol = decodeCarol(rawLink({ ...sample, sc: "moon-base" }));
    assert.ok(carol);
    assert.equal(carol.sc, undefined);
  });
});

describe("pamasko by GCash / Maya number", () => {
  const withWallet = { ...sample, p: undefined, w: "gcash" as const, n: "09171234567" };

  it("round-trips a GCash number", () => {
    const expected: CarolPayload = { ...withWallet };
    delete expected.p;
    assert.deepEqual(decodeCarol(encodeCarol(withWallet)), expected);
  });

  it("round-trips a Maya number", () => {
    assert.equal(decodeCarol(encodeCarol({ ...withWallet, w: "maya" }))?.w, "maya");
  });

  it("uses the number instead of a link when both are present", () => {
    const carol = decodeCarol(rawLink({ ...sample, w: "maya", n: "0917 123 4567" }));
    assert.equal(carol?.n, "09171234567");
    assert.equal(carol?.p, undefined);
  });

  it("drops an unknown wallet or a bad number but keeps the carol and its link", () => {
    for (const bad of [{ w: "paypal", n: "09171234567" }, { w: "gcash", n: "12345" }, { w: "gcash" }]) {
      const carol = decodeCarol(rawLink({ ...sample, ...bad }));
      assert.ok(carol);
      assert.equal(carol.w, undefined);
      assert.equal(carol.n, undefined);
      assert.equal(carol.p, sample.p);
    }
  });

  for (const [input, expected] of [
    ["09171234567", "09171234567"],
    ["0917 123 4567", "09171234567"],
    ["0917-123-4567", "09171234567"],
    ["+63 917 123 4567", "09171234567"],
    ["639171234567", "09171234567"],
    ["9171234567", "09171234567"],
    ["(0917) 123-4567", "09171234567"],
  ] as const) {
    it(`reads ${JSON.stringify(input)}`, () => assert.equal(cleanMobile(input), expected));
  }

  for (const bad of ["0817 123 4567", "0917 123 456", "0917 123 45678", "+1 917 123 4567", "gcash", "", 9171234567]) {
    it(`rejects ${JSON.stringify(bad)}`, () => assert.equal(cleanMobile(bad), undefined));
  }

  it("formats for display", () => {
    assert.equal(formatMobile("09171234567"), "0917 123 4567");
  });
});

describe("pamasko by QR Ph code", () => {
  const code = qrPh();
  const withQr = { ...sample, p: undefined, w: "gcash" as const, q: code };

  it("checksums like CRC-16/CCITT-FALSE", () => {
    assert.equal(crc16("123456789"), "29B1");
  });

  it("accepts a well-formed QR Ph code, with or without a lowercase checksum", () => {
    assert.equal(cleanQrPh(code), code);
    assert.equal(cleanQrPh(` ${code}\n`), code);
    assert.equal(cleanQrPh(code.slice(0, -4) + code.slice(-4).toLowerCase()), code.slice(0, -4) + code.slice(-4).toLowerCase());
  });

  it("reads the name on the code", () => {
    assert.equal(qrPhName(code), "JUAN D.");
    assert.equal(qrPhName(qrPh(undefined, { name: "" })), "");
  });

  for (const [label, bad] of [
    ["an edited code (checksum no longer matches)", code.replace("JUAN", "JUAN".split("").reverse().join(""))],
    ["a wrong checksum", code.slice(0, -4) + (code.endsWith("0000") ? "1111" : "0000")],
    ["a code from another country", qrPh(undefined, { country: "SG" })],
    ["a plain URL", "https://example.com/pay"],
    ["a cut-off code", code.slice(0, 40)],
    ["a code with a control character", code.slice(0, 10) + "\u0007" + code.slice(10)],
    ["a code that is too long", qrPh(LIMITS.qr + 1)],
    ["no checksum", code.slice(0, -8)],
    ["not a string", 42],
  ] as const) {
    it(`rejects ${label}`, () => assert.equal(cleanQrPh(bad), undefined));
  }

  it("round-trips a QR on its own", () => {
    const expected: CarolPayload = { ...withQr };
    delete expected.p;
    assert.deepEqual(decodeCarol(encodeCarol(withQr)), expected);
  });

  it("round-trips a QR together with a number", () => {
    const carol = decodeCarol(encodeCarol({ ...withQr, w: "maya", n: "0917 123 4567" }));
    assert.equal(carol?.q, code);
    assert.equal(carol?.n, "09171234567");
    assert.equal(carol?.w, "maya");
  });

  it("drops a bad QR but keeps a good number", () => {
    const carol = decodeCarol(rawLink({ ...withQr, q: "000201nope", n: "09171234567" }));
    assert.equal(carol?.q, undefined);
    assert.equal(carol?.n, "09171234567");
  });

  it("drops the wallet when its only QR is bad, falling back to the link", () => {
    const carol = decodeCarol(rawLink({ ...sample, w: "gcash", q: "000201nope" }));
    assert.equal(carol?.w, undefined);
    assert.equal(carol?.p, sample.p);
  });

  it("ignores a QR without a wallet", () => {
    assert.equal(decodeCarol(rawLink({ ...sample, q: code }))?.q, undefined);
  });
});

describe("cleanPamaskoLink", () => {
  it("accepts https links", () => {
    assert.equal(cleanPamaskoLink(" https://paypal.me/jan "), "https://paypal.me/jan");
  });
  for (const bad of [
    "http://example.com",
    "javascript:alert(1)",
    "data:text/html,hi",
    "https://user:pass@example.com",
    "https://localhost/pay",
    "example.com/pay",
    "",
    42,
  ]) {
    it(`rejects ${JSON.stringify(bad)}`, () => assert.equal(cleanPamaskoLink(bad), undefined));
  }
});

describe("text cleaning", () => {
  it("collapses whitespace in names", () => {
    assert.equal(cleanName("  Tita \n\t Baby  "), "Tita Baby");
  });

  it("strips control and bidi-override characters", () => {
    assert.equal(cleanName("Jan‮evil\u0007"), "Janevil");
  });

  it("keeps single line breaks in messages but squeezes long gaps", () => {
    assert.equal(cleanMessage("Hi!\r\n\n\n\nMerry   Christmas "), "Hi!\n\nMerry Christmas");
  });

  it("ignores non-strings", () => {
    assert.equal(cleanName({}), "");
    assert.equal(cleanMessage(null), "");
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { namesFromLink, replyHref } from "../lib/links.ts";

describe("carol back", () => {
  it("swaps the names: the visitor carols the sender", () => {
    const url = new URL(replyHref({ f: "John Michael", to: "Lola Nena" }), "https://example.com");
    assert.equal(url.pathname, "/create");
    assert.equal(url.searchParams.get("to"), "John Michael");
    assert.equal(url.searchParams.get("from"), "Lola Nena");
  });

  it("leaves out an empty To", () => {
    const url = new URL(replyHref({ f: "Jan", to: "" }), "https://example.com");
    assert.equal(url.searchParams.has("from"), false);
  });

  it("round-trips names through the link, capped", () => {
    const params = new URL(replyHref({ f: "Niña ✨", to: "x".repeat(50) }), "https://example.com").searchParams;
    assert.deepEqual(namesFromLink(params, 30), { to: "Niña ✨", f: "x".repeat(30) });
  });

  it("brings nothing when the link has no names", () => {
    assert.deepEqual(namesFromLink(new URLSearchParams("a=1"), 30), {});
  });
});

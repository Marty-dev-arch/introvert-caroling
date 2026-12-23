import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { THEME_INIT_SCRIPT, serializeInlineScriptJson } from "../lib/themes.ts";

test("theme initializer safely serializes inline values", () => {
  assert.equal(
    serializeInlineScriptJson("</script>&\u2028\u2029"),
    '"\\u003c/script\\u003e\\u0026\\u2028\\u2029"',
  );
});

test("theme initializer applies a saved or received theme only when known", () => {
  const run = (pathname: string, search: string, saved: string | null) => {
    let theme: string | undefined;
    vm.runInNewContext(THEME_INIT_SCRIPT, {
      URLSearchParams,
      atob,
      localStorage: { getItem: () => saved },
      location: { pathname, search },
      document: {
        documentElement: {
          setAttribute: (name: string, value: string) => {
            if (name === "data-theme") theme = value;
          },
        },
      },
    });
    return theme;
  };

  assert.equal(run("/", "", "mint"), "mint");
  assert.equal(run("/", "", "unknown"), undefined);

  const payload = Buffer.from(JSON.stringify({ t: "parol" })).toString("base64url");
  assert.equal(run("/c", `?d=${payload}`, "mint"), "parol");
  assert.equal(run("/c", "?d=not-base64", "mint"), "mint");
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SCENES, isSceneId, nextScene, type SceneId } from "../lib/scenes.ts";
import { LANGUAGES, STAGE_COPY, isLanguage } from "../lib/stage-copy.ts";

describe("scenes", () => {
  it("visits every scene once before coming back to the porch", () => {
    const seen: SceneId[] = [];
    let scene: SceneId = SCENES[0];
    for (let i = 0; i < SCENES.length; i++) {
      seen.push(scene);
      scene = nextScene(scene);
    }
    assert.deepEqual(seen, [...SCENES]);
    assert.equal(scene, "porch");
  });

  it("knows its own ids", () => {
    assert.ok(isSceneId("disco"));
    assert.equal(isSceneId("moon-base"), false);
  });
});

describe("stage words", () => {
  it("has both languages", () => {
    assert.deepEqual([...LANGUAGES], ["en", "tl"]);
    assert.ok(isLanguage("tl"));
    assert.equal(isLanguage("fr"), false);
  });

  for (const language of LANGUAGES) {
    it(`fills every line in ${language}`, () => {
      const copy = STAGE_COPY[language];
      for (const [key, value] of Object.entries(copy)) {
        if (typeof value === "string") assert.ok(value.trim(), `${language}.${key} is empty`);
        if (typeof value === "function") {
          const call = value as (arg: unknown) => string;
          const out = key === "arrived" || key === "nowAt" ? call("party") : call(key === "candiesGiven" ? 3 : "Jan");
          assert.ok(String(out).trim(), `${language}.${key}() is empty`);
        }
      }
      assert.equal(copy.units.length, 4);
      assert.ok(copy.thanks.length > 0 && copy.danceCalls.length > 0);
      for (const cheer of Object.values(copy.cheers)) assert.ok(cheer.label && cheer.title);
    });
  }

  it("names the sender and the recipient", () => {
    assert.equal(STAGE_COPY.en.isCaroling("Jan"), "Jan is caroling you!");
    assert.equal(STAGE_COPY.tl.isCaroling("Jan"), "Nangangaroling si Jan!");
    assert.equal(STAGE_COPY.tl.carolFor(""), "Isang awit para sa iyo");
    assert.equal(STAGE_COPY.tl.carolFor("Lola"), "Isang awit para kay Lola");
  });
});

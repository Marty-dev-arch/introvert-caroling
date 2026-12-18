/**
 * Where the carolers stand behind the door. The sender picks the starting
 * scene; a magic trick moves them on to the next one. The art is in
 * components/performance/Scene.tsx.
 *
 * Imports use .ts extensions so `node --test` can load this file directly.
 */
export const SCENES = ["porch", "party", "plaza", "aurora", "disco"] as const;

export type SceneId = (typeof SCENES)[number];

export const DEFAULT_SCENE: SceneId = "porch";

export function isSceneId(value: unknown): value is SceneId {
  return typeof value === "string" && (SCENES as readonly string[]).includes(value);
}

/** Short names for pickers. */
export const SCENE_TITLES: Record<SceneId, string> = {
  porch: "Front porch",
  party: "Christmas party",
  plaza: "Simbang Gabi",
  aurora: "Snowy north",
  disco: "Noche Buena disco",
};

/** For sentences: "Ta-da! To …". */
export const SCENE_NAMES: Record<SceneId, string> = {
  porch: "the front porch",
  party: "a Christmas party",
  plaza: "the Simbang Gabi plaza",
  aurora: "the snowy north",
  disco: "the Noche Buena disco",
};

export const SCENE_BLURBS: Record<SceneId, string> = {
  porch: "Under the porch lights, by the poinsettias",
  party: "A sala with a tree, presents and balloons",
  plaza: "Parols swinging outside the church",
  aurora: "Falling snow under the northern lights",
  disco: "A mirror ball and a light-up dance floor",
};

/** The scene a magic trick moves to from `scene`. */
export function nextScene(scene: SceneId): SceneId {
  return SCENES[(SCENES.indexOf(scene) + 1) % SCENES.length];
}

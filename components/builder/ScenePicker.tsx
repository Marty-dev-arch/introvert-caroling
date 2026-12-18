"use client";

import { SceneBackdrop } from "@/components/performance/Scene";
import { SCENES, SCENE_BLURBS, SCENE_TITLES, type SceneId } from "@/lib/scenes";

type Props = {
  value: SceneId;
  onChange: (next: SceneId) => void;
};

/** A card per scene, each with a little live view of it. */
export function ScenePicker({ value, onChange }: Props) {
  return (
    <fieldset>
      <legend className="sr-only">Starting scene</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {SCENES.map((id) => (
          <label key={id} className="scene-card">
            <input
              type="radio"
              name="builder-scene"
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
              className="sr-only"
            />
            <span aria-hidden="true" className="scene-card-view">
              <SceneBackdrop scene={id} />
            </span>
            <span className="scene-card-title">{SCENE_TITLES[id]}</span>
            <span className="scene-card-blurb">{SCENE_BLURBS[id]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

import { CloudBank } from "@/components/realm/Clouds";
import { Horizon, Motes, Starfield } from "@/components/realm/Scenery";
import { Moon, SantaSleigh } from "@/components/realm/Sleigh";

/**
 * The night behind a carol: the landing page's sky, moon, drifting lights,
 * Santa's sleigh, the mountains, and the cloud banks with carolers riding
 * them, with the sender's colour glowing at the horizon (realm-sky). Sits
 * behind the page's content.
 */
export function StageBackdrop({ underHeader = false }: { underHeader?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`stage-sky realm-sky pointer-events-none absolute inset-x-0 overflow-hidden ${
        underHeader ? "-top-20 h-[calc(100svh+5rem)]" : "top-0 h-svh"
      }`}
    >
      <Starfield className="absolute inset-0 size-full" />
      <Moon />
      <div className="sleigh-flight">
        <SantaSleigh className="block w-full" />
      </div>
      <Motes />
      <CloudBank side="left" />
      <CloudBank side="right" />
      <Horizon className="absolute inset-x-0 bottom-0 block h-32 w-full sm:h-48" />
    </div>
  );
}

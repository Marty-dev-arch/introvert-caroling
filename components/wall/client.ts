import { useEffect, useEffectEvent } from "react";
import type { Summary } from "@/lib/wall";

export async function wall<T = void>(path: string, method = "GET", body?: object): Promise<T> {
  const response = await fetch("/api/wall" + path, {
    method, cache: "no-store", signal: AbortSignal.timeout(19000),
    ...(method !== "GET" && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) }),
  }).catch(() => null);
  const data = await response?.json().catch(() => null);
  if (!data || !response?.ok) throw Error(data?.error || "Check your connection and try again.");
  return data;
}

// Recheck visibility immediately, but leave new wishes waiting until the reader refreshes.
export function useUpdates(page: Summary | null, visibleIds: string[], onChange: (removed: Set<string>, summary: Summary) => void) {
  const year = page?.year;
  const local = page?.local;
  const check = useEffectEvent(async () => {
    if (!page || document.hidden) return;
    const path = "/summary?year=" + page.year;
    const summary = await wall<Summary>(path);
    if (summary.revision === page.revision && summary.current === page.current) return;
    const removed = new Set<string>();
    for (let i = 0; i < visibleIds.length; i += 80) {
      const ids = visibleIds.slice(i, i + 80);
      const data = await wall<{ visible: string[] }>(path + "&ids=" + ids.join(","));
      ids.filter(id => !data.visible.includes(id)).forEach(id => removed.add(id));
    }
    onChange(removed, summary);
  });
  useEffect(() => {
    if (!year) return;
    let closed = false;
    let disconnect: (() => void) | undefined;
    const refresh = () => { if (!closed) void check().catch(() => { /* retry at next interval */ }); };
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, local ? 5000 : 60000);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!local && url && apikey) {
      void import("@supabase/realtime-js").then(({ RealtimeClient }) => {
        if (closed) return;
        const client = new RealtimeClient(url.replace(/^https:/, "wss:") + "/realtime/v1", { params: { apikey } });
        client.channel("season-" + year)
          .on("postgres_changes", { event: "UPDATE", schema: "public", table: "wall_updates", filter: "year=eq." + year }, refresh)
          .subscribe();
        disconnect = () => { void client.removeAllChannels(); client.disconnect(); };
      }).catch(() => { /* polling remains available */ });
    }
    return () => {
      closed = true;
      disconnect?.();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [year, local]);
}

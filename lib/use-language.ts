"use client";

import { useCallback, useSyncExternalStore } from "react";
import { STAGE_COPY, isLanguage, type Language } from "./stage-copy";

const KEY = "carol-lang";
const EVENT = "carol-lang-change";

/** Used when storage is blocked, so the switch still works for this visit. */
let memory: Language | null = null;

/** The visitor's own choice, then the sender's, then the device language. */
function read(senderChoice: Language | undefined): Language {
  if (memory) return memory;
  try {
    const saved = localStorage.getItem(KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // Storage blocked: fall through.
  }
  if (senderChoice) return senderChoice;
  const device = (navigator.language || "").toLowerCase();
  return device.startsWith("fil") || device.startsWith("tl") ? "tl" : "en";
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/**
 * The carol stage's language. The server renders the sender's choice (or English);
 * the visitor's own saved choice, if any, takes over right after, while the
 * curtain is still closed.
 */
export function useLanguage(senderChoice?: Language) {
  const getSnapshot = useCallback(() => read(senderChoice), [senderChoice]);
  const language = useSyncExternalStore(subscribe, getSnapshot, () => senderChoice ?? "en");
  const setLanguage = useCallback((next: Language) => {
    memory = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Blocked: `memory` keeps it for this visit.
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return { language, copy: STAGE_COPY[language], setLanguage };
}

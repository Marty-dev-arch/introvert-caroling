import type { ThemeId } from "./themes.ts";

export const categories = ["Love", "Family", "Dreams", "Healing", "Gratitude", "Anything"];
export const reactions = { love: "Sending love", hugs: "Sending hugs", hope: "Hoping with you", wish: "May your wish come true" };
export const gifts = { candle: "🕯️ Candle", star: "⭐ Star", present: "🎁 Present", teddy: "🧸 Teddy bear", rose: "🌹 Rose", candy: "🍬 Candy" };
export const reasons = ["Spam", "Contact or payment", "Abuse", "Other"];
export const presets = ["May your wish come true this Christmas.", "Maligayang Pasko! Sana matupad ang hiling mo.", "Sending you a little music tonight."];
export type Wish = {
  id: string; body: string; nickname: string | null; avatar: string; category: string;
  ornament: ThemeId; accepts: boolean; reactions: Record<string, number>; year: number;
};
export type Delivery = {
  id: string; body: string | null; song: string; choir: string[]; theme: ThemeId;
  message: string; gift: keyof typeof gifts | null; opened: string | null; received: string; blocked: boolean;
};
export type Mine = {
  active: boolean; wishes: (Wish & { state: "published" | "hidden" })[];
  unread: number; selected: Record<string, string>;
};
export type Summary = { count: number; year: number; current: number; revision: number; local: boolean };
export type Page = Summary & { items: Wish[]; next: string | null; years: number[] };
export type Scene = Summary & { ornaments: Wish[] };

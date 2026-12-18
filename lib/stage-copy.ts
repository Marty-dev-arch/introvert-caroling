/**
 * Every word on the carol stage (/c and the builder's preview), in English and
 * Tagalog. The visitor picks with the switch at the top of the stage; Tagalog is
 * the default when their device is set to Filipino. Carol titles and lyrics stay
 * as they are sung.
 *
 * Imports use .ts extensions so `node --test` can load this file directly.
 */
import { SCENE_NAMES as SCENES_EN, type SceneId } from "./scenes.ts";

export const LANGUAGES = ["en", "tl"] as const;
export type Language = (typeof LANGUAGES)[number];

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}

/** Days, hours, minutes and seconds, in the order the countdown shows them. */
type Units = [string, string, string, string];

export type StageCopy = {
  /** For <html lang> and date formatting. */
  locale: string;
  languageName: string;
  presents: (from: string) => string;
  carolFor: (to: string) => string;
  knock: string;
  isCaroling: (from: string) => string;
  tapDoor: string;
  doorSign: string;
  doorLabel: (from: string) => string;
  greeting: string;
  oneMore: string;
  requested: (title: string) => string;
  mute: string;
  skip: string;
  cheerHeading: string;
  cheerGroup: string;
  cheers: Record<"candy" | "thanks" | "confetti" | "dance" | "magic", { label: string; title: string }>;
  candiesGiven: (n: number) => string;
  candyThanks: string;
  thanks: string[];
  yehey: string;
  danceCalls: string[];
  backHome: string;
  arrived: (scene: SceneId) => string;
  dear: string;
  friend: string;
  from: string;
  singAgain: string;
  requestTitle: string;
  carolBackLead: string;
  carolBack: (from: string) => string;
  allLyrics: string;
  notYet: string;
  opensOn: (date: string) => string;
  lockedHint: (date: string) => string;
  lockedDoor: (date: string) => string;
  lockedBubble: (date: string) => string;
  ready: string;
  units: Units;
  previewOpen: string;
  nowAt: (scene: SceneId) => string;
  nowSinging: (title: string) => string;
  /** Link previews (chat apps) and the browser tab. */
  shareDescription: (song: string) => string;
  previewLine: (song: string) => string;
};

const SCENES_TL: Record<SceneId, string> = {
  porch: "harap ng bahay",
  party: "Christmas party",
  plaza: "plaza ng Simbang Gabi",
  aurora: "malamig na hilaga",
  disco: "disco ng Noche Buena",
};

export const STAGE_COPY: Record<Language, StageCopy> = {
  en: {
    locale: "en-PH",
    languageName: "English",
    presents: (from) => `${from} presents`,
    carolFor: (to) => `A carol for ${to || "you"}`,
    knock: "Knock knock!",
    isCaroling: (from) => `${from} is caroling you!`,
    tapDoor: "Tap the door to let them in. Turn your sound on!",
    doorSign: "Tap to open",
    doorLabel: (from) => `Tap to open the door for ${from} and the carolers`,
    greeting: "Namamasko po! 🎶",
    oneMore: "One more time! 🎶",
    requested: (title) => `${title}? Sige! 🎶`,
    mute: "Mute",
    skip: "Skip to the message",
    cheerHeading: "Cheer them on",
    cheerGroup: "Cheer the carolers on",
    cheers: {
      candy: { label: "Candy", title: "Give the carolers candy" },
      thanks: { label: "Salamat", title: "Say salamat" },
      confetti: { label: "Confetti", title: "Throw confetti" },
      dance: { label: "Dance", title: "Ask them to dance" },
      magic: { label: "Magic", title: "Magic trick: a new scene" },
    },
    candiesGiven: (n) => `The carolers got ${n} ${n === 1 ? "candy" : "candies"}! 🍬`,
    candyThanks: "Salamat sa candy! 🍬",
    thanks: [
      "Salamat po! 💖",
      "Maligayang Pasko! 🎄",
      "Thank you! 🥰",
      "Ang bait mo! ✨",
      "Merry Christmas! 🎁",
    ],
    yehey: "Yehey! 🎉",
    danceCalls: ["Sayaw tayo! 💃", "Party! 🎶", "Woohoo! 🕺", "Isa pa! 💫"],
    backHome: "Back home! 🏠",
    arrived: (scene) => `Ta-da! ✨ To ${SCENES_EN[scene]}!`,
    dear: "Dear",
    friend: "friend",
    from: "From",
    singAgain: "Sing it again",
    requestTitle: "Request another carol",
    carolBackLead: "Made you smile? Send one right back.",
    carolBack: (from) => `Carol back to ${from}`,
    allLyrics: "All the lyrics",
    notYet: "Not yet!",
    opensOn: (date) => `Opens on ${date}`,
    lockedHint: (date) => `This carol is a surprise for ${date}. Come back then!`,
    lockedDoor: (date) => `The door opens on ${date}`,
    lockedBubble: (date) => `Not yet! Come back on ${date} 🎁`,
    ready: "It's time! Tap the door 🎁",
    units: ["days", "hrs", "min", "sec"],
    previewOpen: "Open it anyway (preview only)",
    nowAt: (scene) => `The carolers are now at ${SCENES_EN[scene]}.`,
    nowSinging: (title) => `Now singing ${title}.`,
    shareDescription: (song) => `Open the door and hear them sing ${song}. 🎶`,
    previewLine: (song) => `Open the door to hear ${song} 🎶`,
  },
  tl: {
    locale: "fil-PH",
    languageName: "Tagalog",
    presents: (from) => `Handog ni ${from}`,
    carolFor: (to) => (to ? `Isang awit para kay ${to}` : "Isang awit para sa iyo"),
    knock: "Tao po!",
    isCaroling: (from) => `Nangangaroling si ${from}!`,
    tapDoor: "I-tap ang pinto para papasukin sila. Lakasan ang tunog!",
    doorSign: "Buksan",
    doorLabel: (from) => `I-tap para buksan ang pinto para kay ${from} at sa mga nangangaroling`,
    greeting: "Namamasko po! 🎶",
    oneMore: "Isa pa! 🎶",
    requested: (title) => `${title}? Sige! 🎶`,
    mute: "I-mute",
    skip: "Laktawan, basahin ang mensahe",
    cheerHeading: "Palakpakan sila",
    cheerGroup: "Palakpakan ang mga nangangaroling",
    cheers: {
      candy: { label: "Kendi", title: "Bigyan sila ng kendi" },
      thanks: { label: "Salamat", title: "Magpasalamat" },
      confetti: { label: "Konpeti", title: "Maghagis ng konpeti" },
      dance: { label: "Sayaw", title: "Pasayawin sila" },
      magic: { label: "Mahika", title: "Mahika: lipat sa ibang lugar" },
    },
    candiesGiven: (n) => `${n} kendi na ang natanggap nila! 🍬`,
    candyThanks: "Salamat sa kendi! 🍬",
    thanks: [
      "Salamat po! 💖",
      "Maligayang Pasko! 🎄",
      "Maraming salamat! 🥰",
      "Ang bait mo! ✨",
      "Masayang Pasko! 🎁",
    ],
    yehey: "Yehey! 🎉",
    danceCalls: ["Sayaw tayo! 💃", "Indak pa! 🎶", "Woohoo! 🕺", "Isa pa! 💫"],
    backHome: "Balik sa bahay! 🏠",
    arrived: (scene) => `Ta-da! ✨ Nasa ${SCENES_TL[scene]} na tayo!`,
    dear: "Mahal kong",
    friend: "kaibigan",
    from: "Mula kay",
    singAgain: "Kantahin ulit",
    requestTitle: "Mag-request ng ibang awit",
    carolBackLead: "Napangiti ka ba? Gantihan mo ng awit.",
    carolBack: (from) => `Mangaroling pabalik kay ${from}`,
    allLyrics: "Buong liriko",
    notYet: "Hindi pa!",
    opensOn: (date) => `Mabubuksan sa ${date}`,
    lockedHint: (date) => `Sorpresa ang awit na ito para sa ${date}. Balikan mo!`,
    lockedDoor: (date) => `Mabubuksan ang pinto sa ${date}`,
    lockedBubble: (date) => `Hindi pa! Balik ka sa ${date} 🎁`,
    ready: "Oras na! I-tap ang pinto 🎁",
    units: ["araw", "oras", "min", "seg"],
    previewOpen: "Buksan na (preview lang)",
    nowAt: (scene) => `Nasa ${SCENES_TL[scene]} na ang mga nangangaroling.`,
    nowSinging: (title) => `Kinakanta na ang ${title}.`,
    shareDescription: (song) => `Buksan ang pinto at pakinggan silang kumanta ng ${song}. 🎶`,
    previewLine: (song) => `Buksan ang pinto para marinig ang ${song} 🎶`,
  },
};

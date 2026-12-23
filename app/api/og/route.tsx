/**
 * Link-preview image: GET /api/og?d=<carol>  (1200×630 PNG)
 *
 * Shows "{from} is caroling you!" with the sender's choir on the site's night
 * stage: stars, moon, string lights, gold-rimmed clouds and the mountains, with
 * the sender's colour glowing at the horizon.
 * Without a valid `d` it shows a general card for the site. The picture only
 * depends on the URL, so CDNs can cache it for a long time.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SantaHat } from "@/components/SantaHat";
import { getCarol } from "@/lib/carols";
import { getCharacter, type Character } from "@/lib/characters";
import { decodeCarol, doorName } from "@/lib/payload";
import { STAGE_COPY } from "@/lib/stage-copy";
import { getTheme } from "@/lib/themes";

const WIDTH = 1200;
const HEIGHT = 630;
const SINGER = 170;
const SITE_CHOIR = ["santa", "penguin", "cat", "polarbear"];

/** Same stars on every render, so the PNG (and its cache) stays the same for a link. */
const STARS = Array.from({ length: 46 }, (_, i) => {
  const r = (n: number) => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
  return { x: Math.round(r(1) * WIDTH), y: Math.round(r(2) * 330), size: 2 + Math.round(r(3) * 3) };
});

/** A cloud bank of puffs with gold rims, for one bottom corner. */
const PUFFS: [x: number, y: number, size: number][] = [
  [-60, 470, 230],
  [70, 520, 190],
  [-40, 380, 170],
  [150, 560, 150],
  [40, 430, 130],
];

// Read once per server instance. Files are bundled via outputFileTracingIncludes.
const font = readFile(join(process.cwd(), "assets/fonts/BagelFatOne-Latin.ttf"));
const sprites = new Map<string, Promise<string>>();

function sprite(src: string) {
  let data = sprites.get(src);
  if (!data) {
    data = readFile(join(process.cwd(), "public", src)).then(
      (buf) => `data:image/${src.endsWith(".svg") ? "svg+xml" : "png"};base64,${buf.toString("base64")}`,
    );
    sprites.set(src, data);
  }
  return data;
}

function Singer({ character, src }: { character: Character; src: string }) {
  const hat = character.hat;
  const hatWidth = hat ? (SINGER * hat.width) / 100 : 0;
  return (
    <div style={{ display: "flex", position: "relative", width: SINGER, height: SINGER }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> */}
      <img src={src} width={SINGER} height={SINGER} alt="" />
      {hat ? (
        <SantaHat
          style={{
            position: "absolute",
            width: hatWidth,
            height: hatWidth * 0.9,
            left: (SINGER * hat.x) / 100 - hatWidth / 2,
            top: (SINGER * hat.y) / 100,
            transform: `rotate(${hat.rotate}deg)`,
          }}
        />
      ) : null}
    </div>
  );
}

export async function GET(request: Request) {
  const carol = decodeCarol(new URL(request.url).searchParams.get("d"));
  const theme = getTheme(carol?.t ?? "candy");
  const song = carol ? getCarol(carol.s) : undefined;
  const singers = (carol?.ch ?? SITE_CHOIR).map(getCharacter).filter((c): c is Character => c !== undefined);

  // In the language the sender chose for the carol page.
  const copy = STAGE_COPY[carol?.lg ?? "en"];
  const kicker = carol ? copy.knock : "E-Caroling";
  const title = carol ? copy.isCaroling(doorName(carol)) : "Send a singing Christmas carol";
  const subtitle = carol
    ? copy.previewLine(song?.title ?? "a carol")
    : "Pick cute carolers and a song, then share the link 🎶";
  const titleSize = title.length > 34 ? 62 : title.length > 26 ? 72 : 82;
  const bulbs = [theme.swatch, "#f2b632", "#5fe0a6", "#7cc8ff"];

  try {
    const [fontData, images] = await Promise.all([font, Promise.all(singers.map((c) => sprite(c.src)))]);

    return new ImageResponse(
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          fontFamily: "Bagel",
          color: "#f3eee3",
          // the landing page's night, with the sender's colour glowing at the horizon
          backgroundImage: "linear-gradient(180deg, #0f1433 0%, #1a1b4b 45%, #2c2563 80%, #3a2d6e 100%)",
        }}
      >
        {/* stars */}
        {STARS.map((star, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              position: "absolute",
              left: star.x,
              top: star.y,
              width: star.size,
              height: star.size,
              borderRadius: 999,
              background: "#ffffff",
              opacity: 0.45 + (star.size - 2) * 0.15,
            }}
          />
        ))}

        {/* moon */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 46,
            right: 40,
            width: 84,
            height: 84,
            borderRadius: 999,
            background: "#fbefc4",
            boxShadow: "0 0 70px 24px rgba(255, 236, 180, 0.35)",
          }}
        />

        {/* string lights on a gold wire */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 14,
            left: 0,
            width: WIDTH,
            height: 2,
            background: "#a87b34",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            left: 0,
            width: WIDTH,
            justifyContent: "space-around",
            paddingTop: 10,
          }}
        >
          {Array.from({ length: 15 }, (_, i) => (
            <div
              key={i}
              style={{
                width: 18,
                height: 26,
                borderRadius: 999,
                marginTop: i % 2 ? 2 : 12,
                background: bulbs[i % bulbs.length],
                boxShadow: `0 0 16px 4px ${bulbs[i % bulbs.length]}66`,
              }}
            />
          ))}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 26,
            marginTop: 78,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: "#e9c983",
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: titleSize,
            lineHeight: 1.05,
            marginTop: 10,
            maxWidth: 1060,
            textAlign: "center",
            justifyContent: "center",
            color: "#f6dfa0",
            textShadow: "0 4px 0 #0f1433, 0 0 30px rgba(233, 201, 131, 0.45)",
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 16, color: "#c9cbe8" }}>{subtitle}</div>

        {/* mountains */}
        <svg
          width={WIDTH}
          height={170}
          viewBox="0 0 1200 170"
          style={{ position: "absolute", left: 0, bottom: 0 }}
        >
          <path
            d="M0 110 L100 50 L160 80 L250 20 L320 70 L400 40 L470 90 L570 10 L660 80 L740 45 L820 95 L920 25 L1000 80 L1085 45 L1200 90 V170 H0Z"
            fill="#3b3a7c"
          />
          <path
            d="M250 20 L228 38 L240 35 L250 42 L260 36 L274 40Z M570 10 L548 30 L560 27 L570 34 L582 28 L594 31Z M920 25 L898 44 L910 41 L920 48 L931 42 L944 45Z"
            fill="#d9dcff"
          />
          <path
            d="M0 140 C150 105 250 122 380 100 S600 132 760 110 S990 90 1200 120 V170 H0Z"
            fill="#211f55"
          />
          <path d="M0 162 C300 146 600 160 900 152 S1100 150 1200 160 V170 H0Z" fill="#0f1433" />
        </svg>

        {/* cloud banks with gold rims, bottom corners */}
        {[false, true].map((mirror) =>
          PUFFS.map(([x, y, size], i) => (
            <div
              key={`${mirror}-${i}`}
              style={{
                display: "flex",
                position: "absolute",
                top: y,
                ...(mirror ? { right: x } : { left: x }),
                width: size * 1.3,
                height: size * 0.85,
                borderRadius: 999,
                background: i % 2 ? "#eeebff" : "#cfc9f5",
                border: "4px solid #e9c983",
              }}
            />
          )),
        )}

        {/* the sender's colour glowing at the horizon, then warm light on the choir (flat shapes keep the PNG small) */}

        <div
          style={{
            display: "flex",

            position: "absolute",

            left: (WIDTH - 1300) / 2,

            bottom: -300,

            width: 1300,

            height: 520,

            borderRadius: "50%",

            background: `${theme.swatch}30`,
          }}
        />

        <div
          style={{
            display: "flex",

            position: "absolute",

            left: (WIDTH - 900) / 2,

            bottom: -240,

            width: 900,

            height: 400,

            borderRadius: "50%",

            background: "rgba(255, 226, 160, 0.16)",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            bottom: 10,
            width: 800,
            height: 38,
            borderRadius: 999,
            background: "#171c45",
            border: "3px solid #e9c983",
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            bottom: 26,
            alignItems: "flex-end",
            gap: 22,
          }}
        >
          {singers.map((c, i) => (
            <Singer key={c.id} character={c} src={images[i]} />
          ))}
        </div>
      </div>,
      {
        width: WIDTH,
        height: HEIGHT,
        emoji: "twemoji",
        fonts: [{ name: "Bagel", data: fontData, weight: 400, style: "normal" }],
        headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
      },
    );
  } catch (error) {
    console.error("OG image failed", error);
    return new Response("Could not make the preview image", { status: 500 });
  }
}

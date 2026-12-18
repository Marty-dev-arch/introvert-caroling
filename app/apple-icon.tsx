/**
 * Home-screen icon for iPhone/iPad. iOS fills transparent areas with black,
 * so the parol star sits on the Candy Cane background. Built once at build time.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const star = readFile(join(process.cwd(), "public/characters/star.png")).then(
  (buf) => `data:image/png;base64,${buf.toString("base64")}`,
);

export default async function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 45%, #ffd9d9, #fff4f1 70%)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> */}
        <img src={await star} width={140} height={140} alt="" />
      </div>
    ),
    size,
  );
}

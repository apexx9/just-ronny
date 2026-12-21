import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { TONES, type Tone } from "@/components/site/share-card";
import { MARK_PATH } from "@/components/site/mark";
import { host } from "@/lib/site-url";

/* Share cards: a flat field of colour, the A mark cropped off the corner,
   the title and the address. Chat apps shrink them a lot, so nothing is
   smaller than 30px. */

export const ogSize = { width: 1200, height: 630 };

// next/og reads ttf, otf and woff (not woff2), so these live in /assets/fonts.
const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));
const [light, regular] = await Promise.all([font("dm-sans-300.woff"), font("dm-sans-400.woff")]);

export function shareImage({ title, foot, tone }: { title: string; foot: string; tone: Tone }) {
  const t = TONES[tone];
  // Cut long titles at a word, never mid-word.
  const text =
    title.length > 96 ? `${title.slice(0, 96).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}…` : title;
  const size = text.length > 64 ? 52 : text.length > 36 ? 62 : 76;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: t.bg,
        color: t.ink,
        fontFamily: "DM Sans",
        overflow: "hidden",
      }}
    >
      <svg
        width="640"
        height="640"
        viewBox="0 0 100 100"
        style={{ position: "absolute", right: -70, bottom: -170 }}
      >
        <path fill={t.mark} fillRule="evenodd" d={MARK_PATH} />
      </svg>
      <svg width="46" height="46" viewBox="0 0 100 100" style={{ position: "absolute", left: 72, top: 70 }}>
        <path fill={t.ink} fillRule="evenodd" d={MARK_PATH} />
      </svg>
      {t.acc !== "transparent" && (
        <div style={{ position: "absolute", right: 72, top: 78, width: 28, height: 28, background: t.acc }} />
      )}
      <div
        style={{
          position: "absolute",
          left: 72,
          bottom: 150,
          // Stops short of the big A in the corner.
          width: 600,
          display: "flex",
          fontSize: size,
          fontWeight: 300,
          lineHeight: 1.06,
          letterSpacing: size * -0.035,
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: "absolute",
          left: 72,
          bottom: 72,
          display: "flex",
          gap: 36,
          fontSize: 30,
          opacity: 0.72,
        }}
      >
        <span>{foot}</span>
        <span>{host}</span>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "DM Sans", data: light, weight: 300 },
        { name: "DM Sans", data: regular, weight: 400 },
      ],
    },
  );
}

/* Kept for anything still importing the old helpers. */
export const homeCard = () =>
  shareImage({ title: "Mechatronics engineer & hardware builder", foot: "Aaron Nartey", tone: "light" });
export const postCard = (title: string) => shareImage({ title, foot: "Writing", tone: "ink" });

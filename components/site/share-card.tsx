import { host } from "@/lib/site-url";
import { MARK_PATH } from "./mark";

/* The same design as the generated share images (lib/og.tsx), drawn in
   HTML so a post can open with its own card. */
export const TONES = {
  light: { bg: "#ececec", ink: "#1c1c1c", mark: "#dcdcdc", acc: "transparent" },
  yellow: { bg: "#f2cd47", ink: "#1c1c1c", mark: "#1c1c1c", acc: "transparent" },
  ink: { bg: "#1c1c1c", ink: "#efefef", mark: "#262626", acc: "#e8532f" },
  red: { bg: "#e8532f", ink: "#1c1c1c", mark: "#1c1c1c", acc: "transparent" },
  sky: { bg: "#a9d4ea", ink: "#1c1c1c", mark: "#97c6df", acc: "#1c1c1c" },
  green: { bg: "#3a9a61", ink: "#f4f4f4", mark: "#348a57", acc: "#f2cd47" },
  blue: { bg: "#2d6db4", ink: "#f4f4f4", mark: "#2a64a6", acc: "#f2cd47" },
} as const;
export type Tone = keyof typeof TONES;

const BY_COLOR: Record<string, Tone> = {
  "#f2cd47": "yellow",
  "#3a9a61": "green",
  "#e8532f": "red",
  "#a9d4ea": "sky",
  "#2d6db4": "blue",
  "#45a2de": "sky",
  "#1c1c1c": "ink",
  "#2a2a2a": "ink",
  "#e6e6e6": "light",
  "#ffffff": "light",
};
export const toneFor = (color: string): Tone => BY_COLOR[color] ?? "ink";

export function ShareCard({ title, foot, tone }: { title: string; foot: string; tone: Tone }) {
  const t = TONES[tone];
  return (
    <div
      className="og"
      style={{ "--c-bg": t.bg, "--c-ink": t.ink, "--c-mark": t.mark, "--c-acc": t.acc } as React.CSSProperties}
    >
      <span className="og-sq" />
      <svg className="og-m" viewBox="0 0 100 100" aria-hidden="true">
        <path fill="currentColor" fillRule="evenodd" d={MARK_PATH} />
      </svg>
      <span className="og-t">{title}</span>
      <span className="og-f">
        <span>{foot}</span>
        <span>{host}</span>
      </span>
    </div>
  );
}

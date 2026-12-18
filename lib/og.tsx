import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { site } from "@/lib/content";

/* Share cards. Chat apps shrink them to a few centimetres, so nothing here
   is smaller than 30px. */

export const ogSize = { width: 1200, height: 630 };

// next/og cannot read woff2, so these two live in /assets/fonts as ttf.
const font = (file: string) =>
  readFile(join(process.cwd(), "assets/fonts", file));
const [aspekta, darlington] = await Promise.all([
  font("aspekta-500.ttf"),
  font("darlington-regular.ttf"),
]);

const host = (process.env.NEXT_PUBLIC_SITE_URL || "https://aaronirl.tech")
  .replace(/^https?:\/\//i, "")
  .replace(/\/.*$/, "");

function card(background: string, top: ReactNode, bottom: ReactNode) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "60px 72px",
        background,
        color: "#ffffff",
        fontFamily: "Aspekta",
      }}
    >
      {top}
      {bottom}
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Aspekta", data: aspekta, weight: 500 },
        { name: "Darlington", data: darlington, weight: 400 },
      ],
    },
  );
}

export function homeCard() {
  return card(
    "#111110",
    <div
      style={{
        display: "flex",
        fontFamily: "Darlington",
        fontSize: 260,
        marginTop: -14,
        lineHeight: 1,
      }}
    >
      {site.name}
    </div>,
    <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
      <div
        style={{
          display: "flex",
          maxWidth: 980,
          fontSize: 58,
          lineHeight: 1.14,
          letterSpacing: -1.6,
        }}
      >
        {site.heroTagline}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 30,
          color: "#a9adac",
        }}
      >
        <span>{site.role}</span>
        <span>{host}</span>
      </div>
    </div>,
  );
}

export function postCard(title: string) {
  const fontSize = title.length > 90 ? 68 : title.length > 50 ? 84 : 112;
  return card(
    "#b8481f",
    <div
      style={{
        display: "flex",
        fontSize,
        lineHeight: 1.06,
        letterSpacing: fontSize * -0.03,
      }}
    >
      {title.length > 140 ? `${title.slice(0, 139).trimEnd()}…` : title}
    </div>,
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        fontSize: 32,
      }}
    >
      <span
        style={{
          fontFamily: "Darlington",
          fontSize: 132,
          lineHeight: 1,
          marginBottom: -34,
        }}
      >
        {site.name}
      </span>
      <span>{host}</span>
    </div>,
  );
}

import type { ReactNode } from "react";

/* Dock-style app tiles. Each project, writing topic and social link gets a
   square tile with one glyph, in the site's small palette. */

const C = {
  yellow: "#f2cd47",
  green: "#3a9a61",
  red: "#e8532f",
  sky: "#a9d4ea",
  blue: "#2d6db4",
  tele: "#45a2de",
  ink: "#1c1c1c",
  paper: "#ffffff",
  grey: "#e6e6e6",
};

type Tile = { bg: string; glyph: ReactNode };

const stroke = (color: string, w = 1.8) => ({
  fill: "none",
  stroke: color,
  strokeWidth: w,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

const TILES: Record<string, Tile> = {
  rustforge: {
    bg: C.yellow,
    glyph: (
      <g {...stroke(C.ink)}>
        <rect x="10" y="12" width="20" height="16" rx="2.5" />
        <path d="M14 18l3 2.5-3 2.5M19 24h5" />
      </g>
    ),
  },
  /* AgriTel's own mark, traced from agritel-ghana/public/assets/agl.png. */
  agritel: {
    bg: "#117c6c",
    glyph: (
      <path
        transform="translate(10 10) scale(0.833)"
        fill="#fff"
        fillRule="evenodd"
        d="M2.98 23.54C2.71 23.19 0.24 19.18 0.24 19.10C0.24 19.04 5.14 9.19 8.57 2.38L9.62 0.29L12.00 0.29L14.38 0.29L14.86 1.24C16.74 4.95 23.76 19.04 23.76 19.10C23.76 19.17 23.43 19.72 21.63 22.62C21.24 23.24 20.90 23.73 20.87 23.72C20.84 23.71 20.67 23.43 20.50 23.10C19.73 21.62 18.46 20.25 17.04 19.37C14.63 17.87 11.56 17.52 8.91 18.44C6.55 19.27 4.60 20.96 3.47 23.15C3.31 23.47 3.16 23.74 3.15 23.74C3.13 23.74 3.06 23.65 2.98 23.54ZM16.00 14.29C16.00 14.11 12.09 6.33 12.00 6.33C11.89 6.33 7.97 14.17 8.02 14.30C8.07 14.43 16.00 14.42 16.00 14.29Z"
      />
    ),
  },
  /* Voltar AI's mark, traced from voltarai/public/assets/logo. */
  "voltar-ai": {
    bg: "#111111",
    glyph: (
      <path
        transform="translate(10.5 10.5) scale(0.79)"
        fill="#fff"
        fillRule="evenodd"
        d="M12.30 23.38C12.31 23.19 12.50 19.22 12.71 14.56C12.99 8.58 13.12 6.08 13.17 6.05C19.32 2.33 22.59 0.37 22.60 0.40C22.62 0.44 12.45 23.42 12.33 23.63C12.28 23.71 12.28 23.64 12.30 23.38ZM6.66 12.29C3.89 6.03 1.56 0.76 1.47 0.57C1.39 0.38 1.34 0.24 1.37 0.25C1.39 0.27 3.53 1.56 6.12 3.12C8.71 4.68 10.85 5.98 10.88 6.00C10.93 6.05 11.75 23.05 11.72 23.47C11.71 23.63 10.70 21.39 6.66 12.29Z"
      />
    ),
  },
  /* A9 Labs has a wordmark only; set in its orange. */
  "a9-labs": {
    bg: "#ff5500",
    glyph: (
      <text x="20" y="25.5" textAnchor="middle" fontFamily="var(--font-sans), Arial" fontWeight="600" fontSize="14" letterSpacing="-0.5" fill="#fff">
        A9
      </text>
    ),
  },
  writing: {
    bg: C.ink,
    glyph: <path d="M24.5 11.5l4 4L17 27l-5 1 1-5z" fill="#fff" />,
  },
  skyscout: {
    bg: C.red,
    glyph: (
      <>
        <g {...stroke("#fff")}>
          <path d="M14 14l12 12M26 14L14 26" />
          <circle cx="13" cy="13" r="3.2" />
          <circle cx="27" cy="13" r="3.2" />
          <circle cx="13" cy="27" r="3.2" />
          <circle cx="27" cy="27" r="3.2" />
        </g>
        <rect x="17.5" y="17.5" width="5" height="5" rx="1" fill="#fff" />
      </>
    ),
  },
  "vein-finder": {
    bg: C.sky,
    glyph: (
      <path
        d="M11 26c4-1 5-7 9-7s5 5 9 3M16 30c1-4 3-5 4-11M24 10c-1 4 0 7-4 9"
        {...stroke("#1d4f78")}
      />
    ),
  },
  agricar: {
    bg: C.ink,
    glyph: (
      <>
        <rect x="9" y="15" width="22" height="10" rx="3" fill={C.yellow} />
        <circle cx="14" cy="27" r="3" fill={C.yellow} stroke={C.ink} strokeWidth="1.5" />
        <circle cx="26" cy="27" r="3" fill={C.yellow} stroke={C.ink} strokeWidth="1.5" />
        <circle cx="25" cy="18.5" r="1.8" fill={C.ink} />
      </>
    ),
  },
  "pla-analysis": {
    bg: C.grey,
    glyph: (
      <g fill={C.red}>
        <rect x="11" y="22" width="4" height="7" rx="1" />
        <rect x="18" y="16" width="4" height="13" rx="1" />
        <rect x="25" y="11" width="4" height="18" rx="1" />
      </g>
    ),
  },
  "urban-ev": {
    bg: C.paper,
    glyph: (
      <>
        <path d="M9 25V15h13v10M22 18h5l4 4v3" {...stroke(C.ink)} />
        <circle cx="14" cy="26" r="2.4" fill={C.ink} />
        <circle cx="27" cy="26" r="2.4" fill={C.ink} />
        <path d="M15 17.5l-2 3.5h3l-2 3.5" {...stroke(C.green, 1.5)} />
      </>
    ),
  },
  hardware: {
    bg: C.ink,
    glyph: (
      <g {...stroke("#fff", 1.6)}>
        <rect x="13" y="13" width="14" height="14" rx="2" />
        <rect x="17.5" y="17.5" width="5" height="5" />
        <path d="M17 9.5v3.5M23 9.5v3.5M17 27v3.5M23 27v3.5M9.5 17h3.5M9.5 23h3.5M27 17h3.5M27 23h3.5" />
      </g>
    ),
  },
  life: {
    bg: C.sky,
    glyph: (
      <g {...stroke("#1d4f78")}>
        <path d="M9 28l8-11 5 6 3-4 6 9z" />
        <circle cx="27" cy="12.5" r="2.5" />
      </g>
    ),
  },
  /* Brand marks (24-unit artwork) centred on the tile, as on a phone. */
  linkedin: {
    bg: C.blue,
    glyph: (
      <path
        transform="translate(10.5 10.5) scale(0.79)"
        fill="#fff"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.948 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v13.452z"
      />
    ),
  },
  github: {
    bg: "#24292f",
    glyph: (
      <path
        transform="translate(9 9) scale(0.917)"
        fill="#fff"
        d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
      />
    ),
  },
  x: {
    bg: C.ink,
    glyph: (
      <path
        transform="translate(11 11) scale(0.75)"
        fill="#fff"
        d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
      />
    ),
  },
  instagram: {
    bg: C.red,
    glyph: (
      <g {...stroke("#fff", 1.8)}>
        <rect x="11" y="11" width="18" height="18" rx="5.5" />
        <circle cx="20" cy="20" r="4.3" />
        <circle cx="25.3" cy="14.7" r="0.4" fill="#fff" />
      </g>
    ),
  },
  mail: {
    bg: C.tele,
    glyph: (
      <>
        <rect x="10" y="13" width="20" height="14" rx="2.5" fill="#fff" />
        <path d="M10.8 14l9.2 7 9.2-7" {...stroke(C.tele, 1.6)} />
      </>
    ),
  },
};

/* Tags from Notion → tiles. Anything unknown gets the pen. */
const TAG_TILES: Record<string, string> = {
  rust: "rustforge",
  code: "rustforge",
  software: "rustforge",
  iot: "agritel",
  farming: "agritel",
  agriculture: "agritel",
  drones: "skyscout",
  drone: "skyscout",
  uav: "skyscout",
  robotics: "agricar",
  hardware: "hardware",
  electronics: "hardware",
  embedded: "hardware",
  materials: "pla-analysis",
  data: "pla-analysis",
  vehicles: "urban-ev",
  cars: "urban-ev",
  health: "vein-finder",
  life: "life",
  running: "life",
  travel: "life",
};

const PALETTE = [C.yellow, C.green, C.red, C.sky, C.blue, C.ink];

function letterTile(name: string): Tile {
  const n = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const bg = PALETTE[n % PALETTE.length];
  const dark = bg === C.yellow || bg === C.sky;
  return {
    bg,
    glyph: (
      <text x="20" y="26.5" textAnchor="middle" fontFamily="var(--font-sans), Arial" fontWeight="500" fontSize="17" fill={dark ? C.ink : "#fff"}>
        {name.trim().charAt(0).toUpperCase() || "·"}
      </text>
    ),
  };
}

/** Find the tile for a project slug (Notion slugs may be longer, e.g. "agritel-farming-solutions"). */
export function projectTileKey(slug: string): string | null {
  if (TILES[slug]) return slug;
  return Object.keys(TILES).find((k) => slug.includes(k)) ?? null;
}

export function tagTileKey(tags: string[]): string {
  for (const t of tags) {
    const k = TAG_TILES[t.toLowerCase()];
    if (k) return k;
  }
  return "writing";
}

export function AppIcon({
  name,
  tile,
  className,
}: {
  /** Used for the letter fallback and the accessible label. */
  name: string;
  /** A key from the tile set; unknown keys fall back to a letter tile. */
  tile?: string | null;
  className?: string;
}) {
  const t = (tile && TILES[tile]) || letterTile(name);
  return (
    <span className={`app-icon ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 40 40">
        <rect width="40" height="40" fill={t.bg} />
        {t.glyph}
      </svg>
    </span>
  );
}

export const tileColor = (tile?: string | null) =>
  (tile && TILES[tile]?.bg) || C.ink;

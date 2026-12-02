import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

/* Share cards, 1200x630. One design for every page, so the site reads as one
   thing in a feed: the headline on the left in the hero's type, and on the
   right a sheet of paper lying on the dark desk, with a handwritten, circled
   note. The note is the part that changes per page ("published", "new post"). */

const ACCENT = '#f5c451';
const ACCENT_INK = '#cf9500';
const BG = '#161616';
const PAPER = '#f3f3f0';

let fonts: Promise<[Buffer, Buffer, Buffer]> | undefined;
function loadFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), 'assets/fonts/geist-latin-700-normal.woff')),
    readFile(join(process.cwd(), 'assets/fonts/geist-latin-400-normal.woff')),
    readFile(join(process.cwd(), 'assets/fonts/caveat-latin-700-normal.woff')),
  ]);
  return fonts;
}

export type OgCardOptions = {
  /** Main line. Keep it under ~90 characters. */
  title: string;
  /** Top of the sheet, left and right. E.g. ['Journal of Applied Mechatronics', '2026']. */
  sheetTop?: [string, string?];
  /** Handwritten, circled, bottom of the sheet. Keep it under ~18 characters. */
  note?: string;
  /** Small line under the title. E.g. "Paper · Aaron Nartey, Kofi Boateng". */
  meta?: string;
  /** Word to mark. Defaults to the last word with four or more letters. */
  highlight?: string;
};

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

function fontSizeFor(n: number) {
  if (n <= 22) return 100;
  if (n <= 40) return 84;
  if (n <= 60) return 68;
  return 56;
}

/* Grey bars standing in for lines of text. Widths are fixed, so a card never
   changes between renders. */
const BARS = [100, 94, 98, 71, 0, 96, 100, 88, 54, 0, 92, 97, 63];

export async function renderOgImage({
  title,
  sheetTop = ['Aaron Nartey'],
  note,
  meta,
  highlight,
}: OgCardOptions) {
  const clean = title.trim().replace(/\s+/g, ' ');
  let words = clean.split(' ');

  // Long titles are cut on a word boundary, never mid-word.
  const truncated = clean.length > 84;
  if (truncated) {
    const kept: string[] = [];
    let used = 0;
    for (const w of words) {
      if (used + w.length + 1 > 84) break;
      kept.push(w);
      used += w.length + 1;
    }
    words = kept;
  }

  let hi = words.length - 1;
  const named = highlight ? words.findIndex((w) => w.toLowerCase().replace(/[^a-z0-9-]/g, '') === highlight.toLowerCase()) : -1;
  if (named >= 0) hi = named;
  else
    for (let i = words.length - 1; i >= 0; i--) {
      if (words[i].length >= 4) {
        hi = i;
        break;
      }
    }

  const before = words.slice(0, hi);
  const marked = words[hi] ?? '';
  const after = words.slice(hi + 1);

  const fs = fontSizeFor(words.join(' ').length);
  const gap = Math.round(fs * 0.22);
  const pad = Math.round(fs * 0.1);

  // The note is sized to fit the sheet: Satori cannot measure text, so the
  // circle is drawn from an estimate of the handwriting's width.
  const noteText = note ? cut(note, 18) : '';
  const noteSize = noteText.length > 11 ? 38 : 46;
  const noteW = Math.round(noteText.length * noteSize * 0.4 + 28);

  const [bold, regular, hand] = await loadFonts();

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          background: BG,
          color: '#ffffff',
          fontFamily: 'Geist',
          overflow: 'hidden',
        }}
      >
        {/* Left: wordmark, headline, meta */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: 730,
            height: '100%',
            padding: '64px 0 64px 72px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: 28,
              fontWeight: 700,
              lineHeight: 0.92,
              textTransform: 'uppercase',
            }}
          >
            <div style={{ display: 'flex' }}>Aaron</div>
            <div style={{ display: 'flex' }}>Nartey</div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              paddingBottom: 8,
              fontSize: fs,
              fontWeight: 700,
              lineHeight: 1.03,
              letterSpacing: '-0.065em',
            }}
          >
            {before.map((w, i) => (
              <div key={`b${i}`} style={{ display: 'flex', marginRight: gap }}>
                {w}
              </div>
            ))}
            <div
              style={{
                display: 'flex',
                position: 'relative',
                padding: `0 ${pad}px`,
                marginLeft: -pad,
                marginRight: after.length || truncated ? gap : 0,
                background: 'rgba(245, 196, 81, 0.18)',
                borderRadius: Math.round(fs * 0.08),
              }}
            >
              {marked}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: -Math.round(fs * 0.1),
                  height: Math.max(6, Math.round(fs * 0.065)),
                  borderRadius: 999,
                  background: ACCENT,
                  transform: 'rotate(-0.7deg)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: Math.round(fs * 0.08),
                  right: Math.round(fs * 0.02),
                  bottom: -Math.round(fs * 0.19),
                  height: Math.max(4, Math.round(fs * 0.04)),
                  borderRadius: 999,
                  background: ACCENT,
                  transform: 'rotate(0.5deg)',
                }}
              />
            </div>
            {after.map((w, i) => (
              <div
                key={`a${i}`}
                style={{ display: 'flex', marginRight: i < after.length - 1 ? gap : 0 }}
              >
                {w}
              </div>
            ))}
            {truncated ? <div style={{ display: 'flex' }}>…</div> : null}
          </div>

          <div
            style={{
              display: 'flex',
              minHeight: 34,
              fontSize: 28,
              color: '#b5b5b5',
              fontWeight: 400,
            }}
          >
            {meta ? cut(meta, 56) : ''}
          </div>
        </div>

        {/* Right: the sheet, tilted, running off the bottom edge */}
        <div
          style={{
            position: 'absolute',
            left: 800,
            top: 58,
            width: 340,
            height: 640,
            display: 'flex',
            flexDirection: 'column',
            padding: '34px 30px',
            background: PAPER,
            color: '#161616',
            transform: 'rotate(4deg)',
            boxShadow: '0 30px 60px rgba(0,0,0,0.55)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 18,
              color: '#6b6b6b',
              marginBottom: 26,
            }}
          >
            <div style={{ display: 'flex' }}>{cut(sheetTop[0], 24)}</div>
            <div style={{ display: 'flex' }}>{sheetTop[1] ?? ''}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', width: '86%', height: 18, background: '#161616', borderRadius: 3, marginBottom: 10 }} />
            <div style={{ display: 'flex', width: '58%', height: 18, background: '#161616', borderRadius: 3, marginBottom: 30 }} />
            {BARS.map((w, i) =>
              w === 0 ? (
                <div key={i} style={{ display: 'flex', height: 18 }} />
              ) : (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    width: `${w}%`,
                    height: 9,
                    marginBottom: 15,
                    borderRadius: 3,
                    background: i === 6 || i === 7 ? 'rgba(245,196,81,0.75)' : '#cfcec8',
                  }}
                />
              ),
            )}
          </div>

          {note ? (
            <div
              style={{
                position: 'absolute',
                right: 34,
                bottom: 120,
                display: 'flex',
                transform: 'rotate(-5deg)',
              }}
            >
              <svg
                width={noteW + 30}
                height={noteSize + 40}
                viewBox="0 0 360 100"
                preserveAspectRatio="none"
                style={{ position: 'absolute', left: -14, top: -16 }}
              >
                <path
                  d="M52 24C110 6 240 2 308 20C350 32 352 66 312 82C262 98 120 98 54 86C14 78 4 52 24 34C42 18 90 10 140 8"
                  fill="none"
                  stroke={ACCENT_INK}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
              <div
                style={{
                  display: 'flex',
                  padding: '4px 14px',
                  fontFamily: 'Caveat',
                  fontSize: noteSize,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: '#161616',
                }}
              >
                {noteText}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Geist', data: bold, weight: 700, style: 'normal' },
        { name: 'Geist', data: regular, weight: 400, style: 'normal' },
        { name: 'Caveat', data: hand, weight: 700, style: 'normal' },
      ],
    },
  );
}

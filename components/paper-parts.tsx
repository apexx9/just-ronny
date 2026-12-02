import type { CSSProperties } from 'react';
import { statusLabel, type Paper } from '@/lib/content';

const at = (i: number) => ({ '--i': i }) as CSSProperties;

/* The abstract, word by word, so each word can ink in from grey to dark.
   The `mark` phrase is wrapped in <mark> and gets the marker wash. */
export function Ink({ text, mark }: { text: string; mark?: string }) {
  const at0 = mark ? text.indexOf(mark) : -1;
  const parts =
    at0 < 0
      ? [{ t: text, m: false }]
      : [
          { t: text.slice(0, at0), m: false },
          { t: mark as string, m: true },
          { t: text.slice(at0 + (mark as string).length), m: false },
        ];

  let n = 0;
  return (
    <>
      {parts.map((part, k) => {
        const words = part.t.split(/(\s+)/).filter(Boolean);
        const spans = words.map((w, j) =>
          /^\s+$/.test(w) ? (
            w
          ) : (
            <span className="ink" style={at(n++)} key={`${k}-${j}`}>
              {w}
            </span>
          ),
        );
        return part.m ? (
          <mark className="paper-mark" key={k}>
            {spans}
          </mark>
        ) : (
          <span key={k}>{spans}</span>
        );
      })}
    </>
  );
}

/* The RiottersHero double underline, on a phrase inside a title. */
export function TitleMark({ title, highlight }: { title: string; highlight?: string }) {
  const i = highlight ? title.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  if (!highlight || i < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, i)}
      <span className="paper-hl">
        {title.slice(i, i + highlight.length)}
        <svg viewBox="0 0 390 10" fill="none" aria-hidden="true" focusable="false">
          <path pathLength={1} d="M3 6.5C70 2.5 150 5.5 200 4C250 2.8 330 6.5 387 2.5" />
          <path pathLength={1} d="M12 9C90 6 170 8.8 215 7.2C260 6 330 9 378 6" />
        </svg>
      </span>
      {title.slice(i + highlight.length)}
    </>
  );
}

/* A handwritten status, circled, like a note on the first page. */
export function Stamp({ status }: { status: Paper['status'] }) {
  const word = status === 'under-review' ? 'in review' : statusLabel[status].toLowerCase();
  return (
    <span className="paper-stamp" data-status={status}>
      <svg viewBox="0 0 360 100" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">
        <path
          pathLength={1}
          d="M52 24C110 6 240 2 308 20C350 32 352 66 312 82C262 98 120 98 54 86C14 78 4 52 24 34C42 18 90 10 140 8"
        />
      </svg>
      <span className="paper-stamp-text">{word}</span>
    </span>
  );
}

export function Authors({ authors, self }: { authors: string[]; self: string }) {
  return (
    <>
      {authors.map((a, i) => (
        <span key={a}>
          {a === self ? <strong>{a}</strong> : a}
          {i < authors.length - 1 ? ', ' : ''}
        </span>
      ))}
    </>
  );
}

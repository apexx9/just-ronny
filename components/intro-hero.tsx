import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { LocalTime } from './local-time';

type IntroHeroProps = {
  /** Two plain sentences under the headline. Words fade from grey to white. */
  description?: string;
  /** Availability pill. Pass an empty string to hide it. */
  status?: string;
  location?: string;
  /** IANA zone for the live clock next to the location. */
  timeZone?: string;
  links?: { label: string; href: string }[];
  /** Optional photos for the two inline chips. Without them, drawn glyphs are used. */
  softwareChipSrc?: string;
  machineChipSrc?: string;
};

const at = (i: number) => ({ '--i': i }) as CSSProperties;

/* One word of the headline. The mask clips the rise; annotations sit outside it,
   so a circle can overshoot the word without being cut off. */
function Word({
  i,
  children,
  className = '',
  extras,
}: {
  i: number;
  children: ReactNode;
  className?: string;
  extras?: ReactNode;
}) {
  return (
    <span className={`intro-w ${className}`} style={at(i)}>
      <span className="intro-w-mask">
        <span className="intro-w-text">{children}</span>
      </span>
      {extras}
    </span>
  );
}

function Chip({
  src,
  tilt,
  i,
  children,
}: {
  src?: string;
  tilt: number;
  i: number;
  children: ReactNode;
}) {
  return (
    <span
      className="intro-chip"
      style={{ ...at(i), '--tilt': `${tilt}deg` } as CSSProperties}
      aria-hidden="true"
    >
      <span className="intro-chip-inner">
        {src ? <Image src={src} alt="" fill sizes="14rem" /> : children}
      </span>
    </span>
  );
}

/* Drawn with pathLength=1 so one dash animation fits any path. */
function Underline() {
  return (
    <svg
      className="intro-underline"
      viewBox="0 0 390 10"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path pathLength={1} d="M3 6.5C70 2.5 150 5.5 200 4C250 2.8 330 6.5 387 2.5" />
      <path pathLength={1} d="M12 9C90 6 170 8.8 215 7.2C260 6 330 9 378 6" />
    </svg>
  );
}

/* A loose loop that overshoots where it started, the way a marker does. */
function Circle() {
  return (
    <svg
      className="intro-circle"
      viewBox="0 0 360 100"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        pathLength={1}
        d="M52 24C110 6 240 2 308 20C350 32 352 66 312 82C262 98 120 98 54 86C14 78 4 52 24 34C42 18 90 10 140 8"
      />
    </svg>
  );
}

function Note() {
  return (
    <span className="intro-note" aria-hidden="true">
      <svg
        className="intro-note-arrow"
        viewBox="0 0 64 44"
        fill="none"
        focusable="false"
      >
        <path pathLength={1} d="M62 6C40 0 14 10 6 36" />
        <path pathLength={1} d="M6 36L5 22M6 36L18 30" />
      </svg>
      <span className="intro-note-text">yes, with motors</span>
    </span>
  );
}

/* The scripted cursor: arrow plus a name tag, like a collaborator in a design file. */
function Cursor() {
  return (
    <span className="intro-cursor" aria-hidden="true">
      <span className="intro-cursor-y">
        <svg viewBox="0 0 20 24" focusable="false">
          <path d="M2 2 2 19.5 6.6 15.2 9.8 22 13 20.6 9.9 14 16.4 13.6Z" />
        </svg>
        <span className="intro-cursor-tag">aaron</span>
      </span>
    </span>
  );
}

function CodeGlyph() {
  return (
    <svg viewBox="0 0 136 68" aria-hidden="true" focusable="false">
      <rect width="136" height="68" fill="#f2f1ec" />
      <g stroke="#161616" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 22 34 34 20 46" />
        <path d="M46 20h30" opacity=".28" />
        <path d="M46 34h44" opacity=".28" />
        <path d="M46 48h22" opacity=".28" />
      </g>
      <rect className="intro-caret" x="100" y="26" width="9" height="20" rx="2" fill="#f5c451" />
    </svg>
  );
}

function ArmGlyph() {
  return (
    <svg viewBox="0 0 136 68" aria-hidden="true" focusable="false">
      <rect width="136" height="68" fill="#f5c451" />
      <g className="intro-arm" stroke="#161616" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M18 56 18 56" strokeWidth="14" />
        <path d="M18 56 52 26" strokeWidth="7" />
        <path d="M52 26 94 40" strokeWidth="6" />
        <circle cx="52" cy="26" r="5" fill="#f5c451" strokeWidth="3" />
        <circle cx="94" cy="40" r="3.5" fill="#161616" strokeWidth="0" />
      </g>
      <path d="M94 40v14M86 54h16" stroke="#161616" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const IntroHero = ({
  description = 'I’m Aaron, a software and mechatronics engineer in Tema, Ghana. I write firmware, embedded systems and web software, and I like it best when the two meet on a bench.',
  status = 'Available for new projects',
  location = 'Tema, Ghana',
  timeZone = 'Africa/Accra',
  links = [
    { label: 'Selected work', href: '#projects' },
    { label: 'About', href: '#about' },
    { label: 'Papers', href: '#papers' },
  ],
  softwareChipSrc,
  machineChipSrc,
}: IntroHeroProps) => {
  const words = description.split(' ');

  return (
    <section className="intro" aria-labelledby="intro-heading">
      <div className="intro-inner">
        <h1 className="intro-title" id="intro-heading">
          <span className="intro-line">
            <Word i={0}>I</Word> <Word i={1}>build</Word>{' '}
            <Word i={2} className="intro-w--under" extras={<Underline />}>
              software
            </Word>{' '}
            <Chip src={softwareChipSrc} tilt={-3} i={0}>
              <CodeGlyph />
            </Chip>
          </span>
          <span className="intro-line">
            <Word i={4}>and</Word> <Word i={5}>the</Word>{' '}
            <Chip src={machineChipSrc} tilt={2.5} i={1}>
              <ArmGlyph />
            </Chip>{' '}
            <Word
              i={6}
              className="intro-w--circled"
              extras={
                <>
                  <Circle />
                  <Note />
                  <Cursor />
                </>
              }
            >
              machines
            </Word>
          </span>
          <span className="intro-line">
            <Word i={7}>that</Word> <Word i={8}>run</Word> <Word i={9}>it.</Word>
          </span>
        </h1>

        <div className="intro-meta">
          <div className="intro-status">
            {status ? (
              <p className="intro-pill">
                <span className="intro-pill-dot" aria-hidden="true" />
                {status}
              </p>
            ) : null}
            <p className="intro-place">
              {location} <span aria-hidden="true">·</span> <LocalTime timeZone={timeZone} />
            </p>
          </div>

          <p className="intro-description">
            {words.map((word, i) => (
              <span className="intro-d" style={at(i)} key={i}>
                {word}{' '}
              </span>
            ))}
          </p>

          <nav className="intro-links" aria-label="On this page">
            {links.map((link) => (
              <Link href={link.href} key={link.href} className="intro-link">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
};

export default IntroHero;

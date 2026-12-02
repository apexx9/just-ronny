import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';

type HeroProps = {
  /** One or two plain sentences under the headline. */
  description?: string;
  /** Small availability note. Pass an empty string to hide it. */
  status?: string;
  ctaLabel?: string;
  /** Needs id="projects" on your Projects section, or point this at /projects. */
  ctaHref?: string;
  /** Optional photos for the two inline chips. Without them, drawn glyphs are used. */
  softwareChipSrc?: string;
  hardwareChipSrc?: string;
};

const line = (i: number) => ({ '--i': i }) as CSSProperties;

/* The hand-drawn double stroke from RiottersHero, ported to pure CSS.
   pathLength={1} lets one dash animation work for any path. */
function Underline() {
  return (
    <svg
      className="hero-underline"
      viewBox="0 0 200 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path pathLength={1} d="M2 8C40 4 80 6 100 5C120 4 160 8 198 4" />
      <path pathLength={1} d="M5 10C45 6 85 9 105 8C125 7 165 10 195 7" />
    </svg>
  );
}

function Chip({
  src,
  tilt,
  children,
}: {
  src?: string;
  tilt: number;
  children: ReactNode;
}) {
  return (
    <span
      className="hero-chip"
      style={{ '--tilt': `${tilt}deg` } as CSSProperties}
      aria-hidden="true"
    >
      {src ? <Image src={src} alt="" fill sizes="12rem" /> : children}
    </span>
  );
}

const Hero = ({
  description = 'I’m Aaron Nartey, a software and mechatronics engineer in Tema, Ghana. I connect code, electronics and moving parts into systems that run reliably.',
  status = 'Open to new projects',
  ctaLabel = 'View my projects',
  ctaHref = '#projects',
  softwareChipSrc,
  hardwareChipSrc,
}: HeroProps) => {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <h1 className="hero-title" id="hero-heading">
        <span className="hero-line" style={line(0)}>
          I engineer software{' '}
          <Chip src={softwareChipSrc} tilt={-3}>
            <svg viewBox="0 0 124 62" aria-hidden="true" focusable="false">
              <rect width="124" height="62" fill="#f2f1ec" />
              <g
                stroke="#161616"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <polyline points="44,20 32,31 44,42" />
                <polyline points="80,20 92,31 80,42" />
                <line x1="67" y1="15" x2="57" y2="47" />
              </g>
            </svg>
          </Chip>
        </span>
        <span className="hero-line" style={line(1)}>
          and hardware{' '}
          <Chip src={hardwareChipSrc} tilt={4}>
            <svg viewBox="0 0 124 62" aria-hidden="true" focusable="false">
              <rect width="124" height="62" fill="var(--hero-accent)" />
              <g
                stroke="#161616"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              >
                <line x1="28" y1="23" x2="43" y2="23" />
                <line x1="28" y1="31" x2="43" y2="31" />
                <line x1="28" y1="39" x2="43" y2="39" />
                <line x1="81" y1="23" x2="96" y2="23" />
                <line x1="81" y1="31" x2="96" y2="31" />
                <line x1="81" y1="39" x2="96" y2="39" />
                <line x1="53" y1="7" x2="53" y2="15" />
                <line x1="62" y1="7" x2="62" y2="15" />
                <line x1="71" y1="7" x2="71" y2="15" />
                <line x1="53" y1="47" x2="53" y2="55" />
                <line x1="62" y1="47" x2="62" y2="55" />
                <line x1="71" y1="47" x2="71" y2="55" />
              </g>
              <rect x="42" y="14" width="40" height="34" rx="5" fill="#161616" />
              <circle cx="49" cy="21" r="2.2" fill="var(--hero-accent)" />
              <rect
                x="54"
                y="26"
                width="16"
                height="10"
                rx="2"
                fill="none"
                stroke="var(--hero-accent)"
                strokeWidth="2"
              />
            </svg>
          </Chip>{' '}
          that
        </span>
        <span className="hero-line" style={line(2)}>
          work{' '}
          <span className="hero-mark">
            together
            <Underline />
          </span>
        </span>
      </h1>

      <div className="hero-meta">
        {status ? <p className="hero-status">{status}</p> : <span />}
        <p className="hero-description">{description}</p>
        <Link className="hero-cta" href={ctaHref}>
          <span>{ctaLabel}</span>
          <ArrowDown aria-hidden="true" size={20} />
        </Link>
      </div>
    </section>
  );
};

export default Hero;
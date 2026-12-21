import Link from "next/link";
import { site } from "@/lib/content";
import { Clock, Year } from "./clock";
import { Mark } from "./mark";
import { Signature } from "./signature";
import { ThemeSwitch } from "./theme-switch";

type FooterProject = { slug: string; name: string };

export function Footer({ projects }: { projects: FooterProject[] }) {
  return (
    <div className="ft-wrap" style={{ viewTransitionName: "site-footer" }}>
      <footer className="ft">
        <div className="ft-lead">
          <h2>{site.heroTagline}</h2>
          <Signature className="ft-sig" />
        </div>

        <div className="ft-cols">
          <div>
            <p>Work</p>
            {projects.slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/work/${p.slug}`}>
                {p.name}
              </Link>
            ))}
            <Link href="/work">All projects</Link>
          </div>
          <div>
            <p>Site</p>
            <Link href="/blog">Writing</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div>
            <p>Elsewhere</p>
            {site.socials.map((s) => (
              <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <div className="ft-base">
          <Link href="/" aria-label="Home" className="ft-mark">
            <Mark />
          </Link>
          <Clock />
          <ThemeSwitch />
          <span className="ft-copy">© <Year /> {site.name}</span>
        </div>
      </footer>
    </div>
  );
}

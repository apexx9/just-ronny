import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/site/page";
import { Signature } from "@/components/site/signature";
import { site } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "About",
  description:
    "Aaron Nartey is a mechatronics engineer in Accra, Ghana, building sensors, robots and drones: electronics, power and firmware.",
  path: "/about",
});

const Arrow = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3 9l6-6M4 3h5v5" />
  </svg>
);

export default function AboutPage() {
  return (
    <Page className="prose-page">
      <article className="col about">
        <h1 className="sr-only">About Aaron Nartey</h1>
        <p>Hi there 👋</p>
        <p>
          I’m Aaron, a mechatronics engineer in {site.location}. I build the hardware
          side of things: electronics, power and firmware.
        </p>
        <p>
          I’m on the founding team of <Link href="/work/agritel">AgriTel</Link>, building{" "}
          A9 Labs, and still working on a{" "}
          <Link href="/work/vein-finder">near-infrared vein finder</Link> that projects
          veins back onto the skin. These days I’m also learning Rust by building{" "}
          <Link href="/work/skyscout">SkyScout</Link>, a crop-scouting drone.
        </p>
        <p>
          Away from the bench I’m a big motorsport fan, F1 most of all. I{" "}
          <Link href="/blog">write</Link> about what I build, and about plenty I haven’t.
        </p>
        <p>Let’s connect</p>
        <div className="links">
          {site.socials.map((s) => (
            <a key={s.id} href={s.href} target="_blank" rel="noopener noreferrer">
              <Arrow />
              {s.label}
            </a>
          ))}
          <Link href="/contact">
            <Arrow />
            Email
          </Link>
        </div>
        <Signature className="about-sig" delay={0.2} />
      </article>
    </Page>
  );
}

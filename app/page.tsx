import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { AppIcon, projectTileKey } from "@/components/site/app-icon";
import { Dock, type DockItem } from "@/components/site/dock";
import { PostRow, ProjectRow, SectionHead } from "@/components/site/lists";
import { Page } from "@/components/site/page";
import { experience, site } from "@/lib/content";
import { allPosts, allProjects } from "@/lib/data";
import { homeGraph, JsonLd, pageMeta } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = pageMeta({
  description:
    "Aaron Nartey, a mechatronics engineer in Accra, Ghana. Sensors, robots and things that fly: electronics, power, firmware and the software around them.",
  path: "/",
});


/* A chip, drawn in once, sitting between the two words of the role. */
function Chip() {
  return (
    <svg className="chip" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" pathLength={1} />
      <rect x="10" y="10" width="4" height="4" pathLength={1} />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" pathLength={1} />
    </svg>
  );
}

/* Splits a line into words that rise into place one after another. */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>
      <span className="w" style={{ "--i": from + i } as React.CSSProperties}>
        <span>{w}</span>
      </span>{" "}
    </Fragment>
  ));
}

export default async function HomePage() {
  const [projects, posts] = await Promise.all([allProjects(), allPosts()]);
  const [first, second] = site.headline;
  const [firstWord, ...rest] = first.split(" ");
  const now = projects.find((p) => /progress/i.test(p.status)) ?? projects[0];

  const apps: DockItem[] = projects.map((p) => ({
    href: `/work/${p.slug}`,
    label: p.name,
    tile: projectTileKey(p.slug),
  }));
  // Socials, then Writing on its own at the end.
  const links: DockItem[] = site.socials.map((s) => ({
    href: s.href,
    label: s.label,
    tile: s.id,
    external: true,
  }));
  const writing: DockItem[] = [{ href: "/blog", label: "Writing", tile: "writing" }];

  return (
    <Page className="home">
      <JsonLd data={homeGraph()} />
      <section className="hero">
        <Image
          className="avatar"
          // Other versions in /images/avatar: avatar-paper.svg, avatar-ember.svg.
          src="/images/avatar/avatar-sun.svg"
          width={144}
          height={144}
          alt="Illustration of Aaron Nartey"
          unoptimized
          priority
        />
        <p className="hero-name">{site.name}</p>
        <h1 className="h1">
          <span className="line">
            <Words text={firstWord} />
            <span className="w chip-w" style={{ "--i": 1 } as React.CSSProperties}>
              <Chip />
            </span>{" "}
            <Words text={rest.join(" ")} from={2} />
          </span>
          <span className="line grey">
            <Words text={second} from={3} />
          </span>
        </h1>

        <Dock groups={[apps, links, writing]} />

        {now && (
          <Link href={`/work/${now.slug}`} className="now-card" transitionTypes={["nav-forward"]}>
            <span className="now-card-top">
              <span>Now building</span>
              <AppIcon name={now.name} tile={projectTileKey(now.slug)} className="now-card-ico" />
            </span>
            <b>{now.name}</b>
            <span className="now-card-rule" />
            <span className="now-card-row">
              <span>
                Status<strong>{now.status}</strong>
              </span>
              <span>
                Built with<strong>{now.techStack?.[0] ?? now.role}</strong>
              </span>
            </span>
          </Link>
        )}
      </section>

      <div className="home-lists">
        <section className="sec home-about">
          <SectionHead title="About" href="/about" linkLabel="More about me" />
          <p>Hi there 👋</p>
          <p>
            I’m Aaron, a mechatronics engineer in {site.location}. I build the hardware
            side of things: electronics, power and firmware, and the software that makes
            the hardware useful.
          </p>
        </section>

        <section className="sec">
          <SectionHead title="Experience" />
          <ul className="list">
            {experience.map((x) => {
              const inner = (
                <>
                  <AppIcon name={x.company} tile={x.id} className="it-ico" />
                  <span className="it-text">
                    <b>
                      {x.company}
                      <span className="it-role">{x.role}</span>
                    </b>
                    <small>{x.summary}</small>
                  </span>
                  <span className="it-meta">{x.period}</span>
                </>
              );
              return (
                <li key={x.id}>
                  {x.href ? (
                    <a className="it" href={x.href} target="_blank" rel="noopener noreferrer">
                      {inner}
                    </a>
                  ) : (
                    <div className="it">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="sec">
          <SectionHead title="Projects" href="/work" linkLabel={`All ${projects.length}`} />
          <ul className="list">
            {projects.slice(0, 4).map((p) => (
              <li key={p.slug}>
                <ProjectRow p={p} />
              </li>
            ))}
          </ul>
        </section>

        {posts.length > 0 && (
          <section className="sec">
            <SectionHead title="Writing" href="/blog" linkLabel="All notes" />
            <ul className="list">
              {posts.slice(0, 3).map((post) => (
                <li key={post.slug}>
                  <PostRow post={post} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Page>
  );
}


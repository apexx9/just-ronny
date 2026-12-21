import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AppIcon, projectTileKey } from "@/components/site/app-icon";
import { Morph } from "@/components/site/lists";
import { Page } from "@/components/site/page";
import { Signature } from "@/components/site/signature";
import { allProjects, projectBySlug } from "@/lib/data";
import { abs, breadcrumbs, JsonLd, pageMeta, personRef } from "@/lib/seo";
import { siteUrl } from "@/lib/site-url";

/* Every slug is prerendered via generateStaticParams; `params` is still
   awaited (required in Next 16), which the dev-time instant-navigation
   validator flags, so this segment opts out, like /blog/[slug]. */
export const instant = false;

export async function generateStaticParams() {
  return (await allProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const found = await projectBySlug((await params).slug);
  if (!found) return {};
  const { project: p } = found;
  return pageMeta({
    title: p.title && p.title !== p.name ? `${p.name}: ${p.title.replace(/\.$/, "")}` : p.name,
    description: p.overview || p.summary,
    path: `/work/${p.slug}`,
    image: `/work/${p.slug}/opengraph-image`,
  });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = await projectBySlug(slug);
  if (!found) notFound();
  const { project: p, prev, next } = found;
  if (slug !== p.slug) permanentRedirect(`/work/${p.slug}`);

  // Notion projects may only have overview / challenge / approach; local
  // ones have the fuller write-up. Show whichever exists.
  const intro = p.overview || p.description || p.summary;
  const problem = p.problem || p.challenge;
  const part = p.part || p.approach;
  const facts = [
    ["Role", p.role],
    ["Built with", p.techStack?.join(", ") || p.discipline],
    ["Status", p.status],
    ["When", p.period],
  ].filter(([, v]) => v);
  const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const links = [
    p.liveUrl && { href: p.liveUrl, label: "Visit the site", sub: host(p.liveUrl), kind: "live" },
    p.githubUrl && { href: p.githubUrl, label: "Read the code", sub: host(p.githubUrl).replace(/^github\.com\//, "GitHub / "), kind: "code" },
  ].filter(Boolean) as { href: string; label: string; sub: string; kind: string }[];
  const [lead, ...rest] = p.gallery ?? [];

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": p.githubUrl && !p.liveUrl ? "SoftwareSourceCode" : "CreativeWork",
        "@id": abs(`/work/${p.slug}#project`),
        name: p.name,
        headline: p.title || p.name,
        description: intro,
        url: abs(`/work/${p.slug}`),
        creator: personRef,
        ...(p.techStack?.length ? { keywords: p.techStack.join(", ") } : {}),
        ...(p.githubUrl ? { codeRepository: p.githubUrl } : {}),
        ...(p.liveUrl ? { sameAs: p.liveUrl } : {}),
        ...(p.updated ? { dateModified: p.updated } : {}),
        image: abs(`/work/${p.slug}/opengraph-image`),
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
      breadcrumbs([
        { name: "Home", path: "/" },
        { name: "Work", path: "/work" },
        { name: p.name, path: `/work/${p.slug}` },
      ]),
    ],
  };

  return (
    <Page className="paper-page">
      <JsonLd data={ld} />
      <article className="paper">
        <div className="paper-top">
          <Morph name={`icon-${p.slug}`}>
            <AppIcon name={p.name} tile={projectTileKey(p.slug)} className="paper-ico" />
          </Morph>
          <p className="paper-date">
            {p.status}
            <br />
            {p.period}
          </p>
        </div>

        <aside className="paper-side">
          <h2>{p.name}</h2>
          <dl>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {links.length > 0 && (
            <div className="paper-links">
              {links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" data-kind={l.kind}>
                  <span>{l.label}</span>
                  <small>{l.sub}</small>
                </a>
              ))}
            </div>
          )}
        </aside>

        <div className="paper-body">
          <h1>{p.title !== p.name ? p.title : p.summary}</h1>
          {intro && <p className="paper-lead">{intro}</p>}

          {p.bodyHtml ? (
            // Written in Notion: the page body, rendered in lib/notion.ts.
            <div className="project-body" dangerouslySetInnerHTML={{ __html: p.bodyHtml }} />
          ) : (
            <>
              {lead && <Shot {...lead} priority />}

              {problem && (
                <section>
                  <h3>The problem</h3>
                  <p>{problem}</p>
                </section>
              )}

              {p.how && p.how.length > 0 && (
                <section>
                  <h3>How it works</h3>
                  <ol className="steps">
                    {p.how.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </section>
              )}

              {p.results && p.results.length > 0 && (
                <section>
                  <h3>Results</h3>
                  <dl className="figures">
                    {p.results.map((r) => (
                      <div key={r.label}>
                        <dt>{r.value}</dt>
                        <dd>{r.label}</dd>
                      </div>
                    ))}
                  </dl>
                  {p.note && <p className="paper-note">{p.note}</p>}
                </section>
              )}

              {rest.map((g) => (
                <Shot key={g.src} {...g} />
              ))}

              {part && (
                <section>
                  <h3>My part</h3>
                  <p>{part}</p>
                </section>
              )}
            </>
          )}

          <div className="paper-sign">
            <Signature className="paper-sig" />
            <span>
              Aaron Nartey
              <br />
              <span className="muted">{p.role}</span>
            </span>
          </div>
        </div>
      </article>

      <nav className="pager" aria-label="More projects">
        <Link href={`/work/${prev.slug}`} transitionTypes={["nav-back"]}>
          {prev.name}
        </Link>
        <Link href="/work" transitionTypes={["nav-back"]}>
          All work
        </Link>
        <Link href={`/work/${next.slug}`} transitionTypes={["nav-forward"]}>
          {next.name}
        </Link>
      </nav>
    </Page>
  );
}

function Shot({
  src,
  width,
  height,
  alt,
  caption,
  priority,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  priority?: boolean;
}) {
  return (
    <figure className={`shot ${height > width ? "shot-tall" : ""}`}>
      <Image
        src={src}
        width={width}
        height={height}
        alt={alt}
        sizes="(max-width: 720px) 100vw, 600px"
        priority={priority}
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

import type { CSSProperties, ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Authors, Ink, Stamp, TitleMark } from "@/components/paper-parts";
import { CiteBlock } from "@/components/cite-block";
import {
  SELF,
  formatLongDate,
  paperYear,
  statusLabel,
  typeLabel,
} from "@/lib/content";
import { getPaper, getPaperNeighbours } from "@/lib/notion";
import { toAPA, toBibTeX, toIEEE } from "@/utils/bibtex";
import { pageMetadata, siteName, siteUrl } from "@/utils/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const paper = await getPaper(slug);
  if (!paper) notFound();

  const abs = (url: string) =>
    url.startsWith("http") ? url : `${siteUrl}${url}`;

  const scholar: Record<string, string | string[]> =
    paper.status === "under-review"
      ? {}
      : {
          citation_title: paper.title,
          citation_author: paper.authors,
          citation_publication_date: paper.date.replaceAll("-", "/"),
          ...(paper.venueType === "journal"
            ? { citation_journal_title: paper.venue }
            : {}),
          ...(paper.venueType === "conference"
            ? { citation_conference_title: paper.venue }
            : {}),
          ...(paper.volume ? { citation_volume: paper.volume } : {}),
          ...(paper.issue ? { citation_issue: paper.issue } : {}),
          ...(paper.pages
            ? { citation_firstpage: paper.pages.split(/[–-]/)[0] }
            : {}),
          ...(paper.pages && /[–-]/.test(paper.pages)
            ? { citation_lastpage: paper.pages.split(/[–-]/)[1] }
            : {}),
          ...(paper.doi ? { citation_doi: paper.doi } : {}),
          ...(paper.pdf ? { citation_pdf_url: abs(paper.pdf) } : {}),
          ...(paper.keywords?.length
            ? { citation_keywords: paper.keywords.join("; ") }
            : {}),
        };

  return pageMetadata({
    title: paper.title,
    description:
      paper.abstract.length > 200
        ? `${paper.abstract.slice(0, 197).trimEnd()}...`
        : paper.abstract,
    path: `/papers/${paper.slug}`,
    type: "article",
    publishedTime: paper.date,
    image: null,
    other: scholar,
  });
}

export default function PaperPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<main className="paper-page" />}>
      <Paper params={params} />
    </Suspense>
  );
}

async function Paper({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const paper = await getPaper(slug);
  if (!paper) notFound();

  const { newer, older } = await getPaperNeighbours(slug);
  const n = (i: number) => ({ "--n": i }) as CSSProperties;

  const facts: [string, ReactNode][] = [
    ["Status", statusLabel[paper.status]],
    ["Venue", paper.venue],
    ["Date", formatLongDate(paper.date)],
    ...(paper.volume
      ? [
          [
            "Volume",
            paper.issue
              ? `${paper.volume}, issue ${paper.issue}`
              : paper.volume,
          ] as [string, string],
        ]
      : []),
    ...(paper.pages ? [["Pages", paper.pages] as [string, string]] : []),
    ...(paper.doi
      ? [
          [
            "DOI",
            <a key="doi" href={`https://doi.org/${paper.doi}`}>
              {paper.doi}
            </a>,
          ] as [string, ReactNode],
        ]
      : []),
    ...(paper.arxiv
      ? [
          [
            "arXiv",
            <a key="ax" href={`https://arxiv.org/abs/${paper.arxiv}`}>
              {paper.arxiv}
            </a>,
          ] as [string, ReactNode],
        ]
      : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: paper.title,
    abstract: paper.abstract,
    datePublished: paper.date,
    url: `${siteUrl}/papers/${paper.slug}`,
    author: paper.authors.map((name) => ({ "@type": "Person", name })),
    ...(paper.keywords ? { keywords: paper.keywords.join(", ") } : {}),
    ...(paper.doi ? { sameAs: `https://doi.org/${paper.doi}` } : {}),
    ...(paper.status === "published" && paper.venueType !== "preprint"
      ? {
          isPartOf: {
            "@type":
              paper.venueType === "journal" ? "Periodical" : "Event",
            name: paper.venue,
          },
        }
      : {}),
    publisher: { "@type": "Person", name: siteName },
  };

  return (
    <main className="paper-page">
      <div className="paper-container">
        <div className="paper-topline">
          <Link href="/papers" className="paper-back">
            All papers
          </Link>
          <time dateTime={paper.date}>{formatLongDate(paper.date)}</time>
        </div>

        <header className="paper-header">
          <p className="paper-kicker" style={n(0)}>
            {typeLabel[paper.venueType]} / {paper.venue} / {paperYear(paper)}
          </p>
          <h1 className="paper-title" style={n(1)}>
            <TitleMark title={paper.title} highlight={paper.highlight} />
          </h1>
          <p className="paper-authors" style={n(2)}>
            <Authors authors={paper.authors} self={SELF} />
          </p>
          <div className="paper-actions" style={n(3)}>
            {paper.pdf ? (
              <a className="paper-btn paper-btn--primary" href={paper.pdf}>
                Read the PDF
              </a>
            ) : null}
            {paper.doi ? (
              <a className="paper-btn" href={`https://doi.org/${paper.doi}`}>
                DOI
              </a>
            ) : null}
            {paper.arxiv ? (
              <a
                className="paper-btn"
                href={`https://arxiv.org/abs/${paper.arxiv}`}
              >
                arXiv
              </a>
            ) : null}
            {paper.code ? (
              <a className="paper-btn" href={paper.code}>
                Code
              </a>
            ) : null}
            <a className="paper-btn" href="#cite">
              Cite
            </a>
          </div>
        </header>

        <div className="paper-body">
          <aside className="paper-rail" aria-label="Paper details">
            <dl className="paper-facts">
              {facts.map(([key, value], i) => (
                <div className="paper-fact" style={n(i)} key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <div className="paper-sheetwrap">
            <div className="paper-sheetpage">
              <div className="paper-sheet-stamp">
                <Stamp status={paper.status} />
              </div>

              <section className="paper-section" aria-labelledby="abstract">
                <h2 id="abstract">Abstract</h2>
                <p className="paper-abstract">
                  <Ink text={paper.abstract} mark={paper.mark} />
                </p>
              </section>

              {paper.contributions?.length ? (
                <section
                  className="paper-section"
                  aria-labelledby="contributions"
                >
                  <h2 id="contributions">Contributions</h2>
                  <ol className="paper-contributions">
                    {paper.contributions.map((contribution) => (
                      <li key={contribution}>{contribution}</li>
                    ))}
                  </ol>
                </section>
              ) : null}

              {paper.figure ? (
                <section className="paper-section">
                  <figure className="paper-figure">
                    {/* Notion figure URLs can be signed and remote. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="paper-figure-img"
                      src={paper.figure.src}
                      alt={paper.figure.alt}
                      loading="lazy"
                      decoding="async"
                    />
                    {paper.figure.caption ? (
                      <figcaption>{paper.figure.caption}</figcaption>
                    ) : null}
                  </figure>
                </section>
              ) : null}

              {paper.keywords?.length ? (
                <section className="paper-section">
                  <p className="paper-keywords">
                    <strong>Keywords: </strong>
                    {paper.keywords.join(", ")}
                  </p>
                </section>
              ) : null}

              <section
                className="paper-section"
                id="cite"
                aria-labelledby="cite-heading"
              >
                <h2 id="cite-heading">Cite this paper</h2>
                <CiteBlock
                  formats={[
                    { id: "bibtex", label: "BibTeX", text: toBibTeX(paper) },
                    { id: "apa", label: "APA", text: toAPA(paper) },
                    { id: "ieee", label: "IEEE", text: toIEEE(paper) },
                  ]}
                />
              </section>
            </div>
          </div>
        </div>

        {newer || older ? (
          <nav className="paper-neighbours" aria-label="More papers">
            {newer ? (
              <Link
                href={`/papers/${newer.slug}`}
                className="paper-next"
                data-side="newer"
              >
                <small>Newer</small>
                <span>{newer.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {older ? (
              <Link
                href={`/papers/${older.slug}`}
                className="paper-next"
                data-side="older"
              >
                <small>Older</small>
                <span>{older.title}</span>
              </Link>
            ) : null}
          </nav>
        ) : null}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}

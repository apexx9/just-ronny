import { PapersList } from "@/components/papers-list";
import { getPapers } from "@/lib/notion";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Papers",
  description:
    "Journal articles, conference papers and preprints on embedded systems, robotics and control.",
  path: "/papers",
  image: null,
});

export default async function PapersPage() {
  const papers = await getPapers();

  return (
    <main className="papers-page">
      <div className="papers-container">
        <div className="papers-intro">
          <p className="papers-eyebrow">Research</p>
          <h1>Papers</h1>
          {papers.length ? (
            <a href="/papers.bib" className="papers-view-all" download>
              All as .bib
            </a>
          ) : (
            <span />
          )}
        </div>
        {papers.length ? (
          <PapersList papers={papers} filterable />
        ) : (
          <p className="papers-empty">
            Research papers and preprints will appear here as they are published.
          </p>
        )}
      </div>
    </main>
  );
}

import Link from "next/link";
import { getPapers } from "@/lib/notion";
import { PapersList } from "./papers-list";

/* Home page section. Dark, so it sits between the white sections the way a
   desk sits between two pages. Needs id="papers" for the hero link. */
export default async function PapersSection({ limit = 4 }: { limit?: number }) {
  const all = await getPapers();
  const shown = all.slice(0, limit);

  return (
    <section className="papers-section" id="papers" aria-labelledby="papers-heading">
      <div className="papers-container">
        <div className="papers-intro">
          <p className="papers-eyebrow">Research</p>
          <h2 id="papers-heading">Papers</h2>
          {all.length ? (
            <Link href="/papers" className="papers-view-all">
              View all
            </Link>
          ) : (
            <span />
          )}
        </div>
        {shown.length ? (
          <PapersList papers={shown} />
        ) : (
          <p className="papers-empty">
            Research papers and preprints will appear here as they are published.
          </p>
        )}
      </div>
    </section>
  );
}

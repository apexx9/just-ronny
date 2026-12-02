import { getPapers } from "@/lib/notion";
import { toBibFile } from "@/utils/bibtex";

/* /papers.bib: every paper in one file, for reference managers. */
export async function GET() {
  const papers = await getPapers();

  return new Response(toBibFile(papers), {
    headers: { "Content-Type": "application/x-bibtex; charset=utf-8" },
  });
}

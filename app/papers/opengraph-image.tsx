import { getPapers } from "@/lib/notion";
import { renderOgImage } from "@/utils/og";

export const alt = "Papers by Aaron Nartey";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const papers = await getPapers();
  const count = papers.length;

  return renderOgImage({
    title: "Research papers",
    sheetTop: ["Aaron Nartey", "Research"],
    note: count ? `${count} so far` : "in progress",
    meta: count
      ? "Journals, conferences and preprints"
      : "Research papers in preparation",
  });
}

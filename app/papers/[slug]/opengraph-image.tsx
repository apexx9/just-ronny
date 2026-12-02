import { notFound } from "next/navigation";
import { SELF, paperYear, statusLabel } from "@/lib/content";
import { getPaper } from "@/lib/notion";
import { renderOgImage } from "@/utils/og";

export const alt = "Paper by Aaron Nartey";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const paper = await getPaper(slug);
  if (!paper) notFound();

  const others = paper.authors.filter((author) => author !== SELF);
  const authors = others.length
    ? `${SELF} and ${others.length} other${others.length > 1 ? "s" : ""}`
    : SELF;

  return renderOgImage({
    title: paper.title,
    highlight: paper.highlight?.split(" ").pop(),
    sheetTop: [paper.venue, paperYear(paper)],
    note: statusLabel[paper.status].toLowerCase(),
    meta: authors,
  });
}

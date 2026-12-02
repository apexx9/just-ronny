import { notFound } from "next/navigation";
import { getBlogPost } from "@/lib/notion";
import { formatDate } from "@/lib/content";
import { renderOgImage } from "@/utils/og";

export const alt = "Aaron Nartey, writing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  return renderOgImage({
    title: post.title,
    sheetTop: ["Writing", post.tags[0] || formatDate(post.date)],
    note: "new post",
    meta: `Aaron Nartey | ${post.readingTime}`,
  });
}

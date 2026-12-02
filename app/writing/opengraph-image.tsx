import { getBlogPosts } from "@/lib/notion";
import { renderOgImage } from "@/utils/og";

export const alt = "Writing by Aaron Nartey";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const posts = await getBlogPosts();

  return renderOgImage({
    title: "Field notes",
    sheetTop: ["Aaron Nartey", "Writing"],
    note: posts.length ? `${posts.length} posts` : "new notes soon",
    meta: "Software, electronics and the spaces between",
  });
}

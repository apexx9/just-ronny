import { tagTileKey, tileColor } from "@/components/site/app-icon";
import { toneFor } from "@/components/site/share-card";
import { postBySlug } from "@/lib/data";
import { ogSize, shareImage } from "@/lib/og";

export const alt = "A note by Aaron Nartey";
export const size = ogSize;
export const contentType = "image/png";

export default async function PostImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await postBySlug((await params).slug);
  if (!post) return shareImage({ title: "Notes on what I build", foot: "Writing", tone: "yellow" });
  return shareImage({
    title: post.title,
    foot: post.tags[0] ?? "Writing",
    tone: toneFor(tileColor(tagTileKey(post.tags))),
  });
}

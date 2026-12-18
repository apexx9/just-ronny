import { getBlogPostBySlug } from "@/lib/notion";
import { homeCard, ogSize, postCard } from "@/lib/og";
import { posts as fallbackPosts } from "@/lib/posts";

export const alt = "Blog post by Aaron Nartey";
export const size = ogSize;
export const contentType = "image/png";

export default async function PostImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post =
    (await getBlogPostBySlug(slug)) ??
    fallbackPosts.find((p) => p.slug === slug);
  return post ? postCard(post.title) : homeCard();
}

import { site } from "@/lib/content";
import { allPosts } from "@/lib/data";
import { abs, RSS_PATH } from "@/lib/seo";

/* /blog/rss.xml: the writing as a feed, for feed readers and for search
   engines that read feeds to find new posts. */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const posts = await allPosts();
  const items = posts
    .map((p) => {
      const url = abs(`/blog/${p.slug}`);
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      ${p.date ? `<pubDate>${new Date(p.date).toUTCString()}</pubDate>` : ""}
      ${p.summary ? `<description>${esc(p.summary)}</description>` : ""}
      ${p.tags.map((t) => `<category>${esc(t)}</category>`).join("")}
    </item>`;
    })
    .join("\n");
  const newest = posts[0]?.updated || posts[0]?.date;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)}: writing</title>
    <link>${abs("/blog")}</link>
    <atom:link href="${abs(RSS_PATH)}" rel="self" type="application/rss+xml" />
    <description>Notes by ${esc(site.name)} on what he builds, and plenty he hasn’t.</description>
    <language>en</language>
    ${newest ? `<lastBuildDate>${new Date(newest).toUTCString()}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>`;
  return new Response(xml, {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
}

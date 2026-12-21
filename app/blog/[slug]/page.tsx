import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { tagTileKey, tileColor } from "@/components/site/app-icon";
import { CopyLink } from "@/components/site/copy-link";
import { Morph } from "@/components/site/lists";
import { Toc } from "@/components/site/toc";
import { withToc } from "@/lib/toc";
import { Page } from "@/components/site/page";
import { ShareCard, toneFor } from "@/components/site/share-card";
import { site } from "@/lib/content";
import { siteUrl } from "@/lib/site-url";
import { allPosts, formatMonth, minutes, postBySlug } from "@/lib/data";
import { abs, breadcrumbs, JsonLd, pageMeta, personRef } from "@/lib/seo";

/* The post body is `use cache` and every slug is prerendered via
   generateStaticParams, so navigations serve static HTML immediately.
   `params` is still awaited (required in Next 16), which the dev-time
   instant-navigation validator flags — opt this segment out. */
export const instant = false;

export async function generateStaticParams() {
  const posts = await allPosts();
  // At least one param is needed for the route to prerender.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__none" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await postBySlug(slug);
  if (!post) return {};
  return pageMeta({
    title: post.title,
    description: post.summary || `${post.title}, a note by ${site.name}.`,
    path: `/blog/${post.slug}`,
    image: `/blog/${post.slug}/opengraph-image`,
    type: "article",
    extra: {
      publishedTime: post.date || undefined,
      modifiedTime: post.updated || post.date || undefined,
      authors: [siteUrl],
      tags: post.tags,
    },
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await postBySlug(slug);
  if (!post) notFound();
  // Reached by the Notion id or an old link: send people to the real URL.
  if (slug !== post.slug) permanentRedirect(`/blog/${post.slug}`);

  const posts = await allPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  const newer = i > 0 ? posts[i - 1] : null;
  const older = i >= 0 && i < posts.length - 1 ? posts[i + 1] : null;
  const topic = post.tags[0];
  const { html, toc } = withToc(post.content);
  const tone = toneFor(tileColor(tagTileKey(post.tags)));

  return (
    <Page className="post-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              "@id": abs(`/blog/${post.slug}#post`),
              headline: post.title,
              description: post.summary || undefined,
              url: abs(`/blog/${post.slug}`),
              mainEntityOfPage: abs(`/blog/${post.slug}`),
              datePublished: post.date || undefined,
              dateModified: post.updated || post.date || undefined,
              author: { ...personRef, name: site.name, url: siteUrl },
              publisher: personRef,
              keywords: post.tags.join(", ") || undefined,
              wordCount: post.content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length,
              image: abs(`/blog/${post.slug}/opengraph-image`),
              inLanguage: "en",
              isPartOf: { "@id": `${siteUrl}/#website` },
            },
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Writing", path: "/blog" },
              { name: post.title, path: `/blog/${post.slug}` },
            ]),
          ],
        }}
      />
      <div className="progress" aria-hidden="true" />
      <article className="art">
        <header>
          {topic && <span className="tag">{topic}</span>}
          <Morph name={`post-${post.slug}`}>
            <h1>{post.title}</h1>
          </Morph>
          {post.summary && <p className="dek">{post.summary}</p>}
          <dl className="meta">
            <div>
              <dt>Date</dt>
              <dd>
                <time dateTime={post.date}>{formatMonth(post.date)}</time>
              </dd>
            </div>
            {topic && (
              <div>
                <dt>Topic</dt>
                <dd>{topic}</dd>
              </div>
            )}
            <div>
              <dt>Read</dt>
              <dd>{minutes(post.readingTime)}</dd>
            </div>
          </dl>
        </header>

        <div className="hero-card">
          {post.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.coverImage} alt="" decoding="async" />
          ) : (
            <ShareCard title={post.title} foot={topic ?? "Writing"} tone={tone} />
          )}
        </div>

        <div className="art-body">
          {toc.length > 1 && <Toc items={toc} />}
          <div className="blog-article" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="share" aria-label="Share this post">
            <span>Share</span>
            <CopyLink />
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                `${siteUrl}/blog/${post.slug}`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on LinkedIn"
            >
              in
            </a>
          </div>
        </div>

        <nav className="pager art-pager" aria-label="More writing">
          {older ? (
            <Link href={`/blog/${older.slug}`} transitionTypes={["nav-forward"]}>
              <small>Older</small>
              {older.title}
            </Link>
          ) : (
            <span />
          )}
          <Link href="/blog" transitionTypes={["nav-back"]}>
            All notes
          </Link>
          {newer ? (
            <Link href={`/blog/${newer.slug}`} transitionTypes={["nav-back"]}>
              <small>Newer</small>
              {newer.title}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
    </Page>
  );
}

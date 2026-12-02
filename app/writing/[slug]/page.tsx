import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBlogPost } from "@/lib/notion";
import { formatDate } from "@/lib/content";
import { pageMetadata } from "@/utils/seo";

interface WritingArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: WritingArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  return pageMetadata({
    title: post.title,
    description: post.summary || post.title,
    path: `/writing/${post.slug}`,
    type: "article",
    publishedTime: post.date || undefined,
    image: null,
  });
}

async function WritingArticle({ params }: WritingArticlePageProps) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="writing-article">
      <header className="writing-article-header">
        <div className="writing-article-topline">
          <p className="projects-eyebrow">
            {post.tags[0] || "Field notes"}
          </p>
          <Link className="projects-view-all" href="/writing">
            Back to writing
          </Link>
        </div>
        <h1>{post.title}</h1>
        {post.summary ? (
          <p className="writing-article-excerpt">{post.summary}</p>
        ) : null}
        <div className="writing-article-meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true">/</span>
          <span>{post.readingTime}</span>
        </div>
        {post.tags.length ? (
          <ul className="writing-article-tags" aria-label="Article tags">
            {post.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        ) : null}
      </header>

      {post.coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="writing-article-cover"
          src={post.coverImage}
          alt=""
          loading="eager"
          decoding="async"
        />
      ) : null}

      <div
        className="writing-article-content"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      <footer className="writing-article-footer">
        <Link className="projects-view-all" href="/writing">
          All writing
        </Link>
      </footer>
    </article>
  );
}

const WritingArticlePage = (props: WritingArticlePageProps) => {
  return (
    <main className="writing-page">
      <section className="projects-section writing-section">
        <div className="projects-container">
          <Suspense
            fallback={<p className="writing-loading">Loading article...</p>}
          >
            <WritingArticle {...props} />
          </Suspense>
        </div>
      </section>
    </main>
  );
};

export default WritingArticlePage;

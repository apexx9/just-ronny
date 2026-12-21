import type { Metadata } from "next";
import Link from "next/link";
import { Greeting } from "@/components/site/greeting";
import { Page } from "@/components/site/page";
import { PostIndex } from "@/components/site/post-index";
import { allPosts, formatMonth, summaries, usingSamplePosts } from "@/lib/data";
import { pageMeta } from "@/lib/seo";


export const metadata: Metadata = pageMeta({
  title: "Writing",
  description: "Notes by Aaron Nartey on what he builds, and plenty he hasn’t.",
  path: "/blog",
  image: "/blog/opengraph-image",
});

const andList = (xs: string[]) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default async function BlogPage() {
  const [posts, samples] = await Promise.all([allPosts(), usingSamplePosts()]);
  const total = posts.reduce((n, p) => n + (parseInt(p.readingTime, 10) || 1), 0);
  const topics = [...new Set(posts.flatMap((p) => p.tags))].slice(0, 3);

  return (
    <Page className="prose-page">
      <section className="col about">
        <h1 className="sr-only">Writing by Aaron Nartey</h1>
        <p>
          <Greeting />
        </p>
        <p>
          This is where I write: about what I <Link href="/work">build</Link>, and about
          plenty I haven’t.
          {topics.length > 0 && ` Lately that means ${andList(topics)}.`}
        </p>

        {posts.length > 0 ? (
          <>
            <div className="stats">
              <span>
                <Icon d="M2 2h6l2 2v6H2z" />
                {posts.length} {posts.length === 1 ? "note" : "notes"}
              </span>
              <span>
                <Icon d="M6 1.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM6 3.5V6l1.5 1" />
                {total} min of reading
              </span>
              <span>
                <Icon d="M1.5 9l3-3 2 2 4-4.5" />
                Updated {formatMonth(posts[0].date)}
              </span>
            </div>
            <PostIndex posts={summaries(posts)} />
            {samples && <p className="note">Sample notes, shown in development only. Add posts in Notion to replace them.</p>}
          </>
        ) : (
          <p className="empty">
            The first notes are on their way. Until then, the <Link href="/work">projects</Link>{" "}
            say most of it.
          </p>
        )}
      </section>
    </Page>
  );
}

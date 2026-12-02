import Link from "next/link";
import WritingCard from "@/components/writing-card";
import { getBlogPosts } from "@/lib/notion";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Writing",
  description:
    "Notes on software, embedded systems, mechatronics, and building things that work.",
  path: "/writing",
});

const WritingPage = async () => {
  const posts = await getBlogPosts();

  return (
    <main className="writing-page">
      <section
        className="projects-section writing-section"
        aria-labelledby="writing-page-title"
      >
        <div className="projects-container">
          <div className="projects-intro writing-intro">
            <p className="projects-eyebrow">Journal</p>
            <h1 id="writing-page-title">All writing</h1>
            <Link className="projects-view-all" href="/#writing">
              Back home
            </Link>
          </div>
          {posts.length ? (
            <div className="projects-grid">
              {posts.map((post) => (
                <WritingCard key={post.slug} post={post} />
              ))}
            </div>
          ) : (
            <p className="projects-empty">
              New notes will appear here as they are published.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

export default WritingPage;

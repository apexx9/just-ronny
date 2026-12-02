import Link from "next/link";
import WritingCard from "@/components/writing-card";
import { getBlogPosts } from "@/lib/notion";

const Writing = async () => {
  const posts = (await getBlogPosts()).slice(0, 3);

  return (
    <section
      className="projects-section writing-section"
      id="writing"
      aria-labelledby="writing-heading"
    >
      <div className="projects-container">
        <div className="projects-intro writing-intro">
          <p className="projects-eyebrow">Writing</p>
          <h2 id="writing-heading">Notes from the bench</h2>
          {posts.length ? (
            <Link className="projects-view-all" href="/writing">
              View all
            </Link>
          ) : (
            <span />
          )}
        </div>
        {posts.length ? (
          <div className="projects-grid">
            {posts.map((post) => (
              <WritingCard key={post.slug} post={post} headingLevel="h3" />
            ))}
          </div>
        ) : (
          <p className="projects-empty">
            New notes on software, electronics and building things will appear
            here.
          </p>
        )}
      </div>
    </section>
  );
};

export default Writing;

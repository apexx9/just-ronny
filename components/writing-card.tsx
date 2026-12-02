import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatDate, type BlogPost } from "@/lib/content";

interface WritingCardProps {
  post: BlogPost;
  headingLevel?: "h2" | "h3";
}

const WritingCard = ({ post, headingLevel = "h2" }: WritingCardProps) => {
  const Heading = headingLevel;
  const meta = [formatDate(post.date), post.readingTime, ...post.tags.slice(0, 2)]
    .filter(Boolean);

  return (
    <article className="project-card writing-card">
      <div className="project-card-content">
        <div>
          <Heading className="project-card-title writing-card-title">
            <Link href={`/writing/${post.slug}`}>{post.title}</Link>
          </Heading>
          <ul className="project-card-tags" aria-label="Article details">
            {meta.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {post.summary ? (
            <p className="writing-card-excerpt">{post.summary}</p>
          ) : null}
        </div>
        <Link
          className="project-card-link"
          href={`/writing/${post.slug}`}
          aria-label={`Read ${post.title}`}
        >
          <span>Read article</span>
          <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
    </article>
  );
};

export default WritingCard;

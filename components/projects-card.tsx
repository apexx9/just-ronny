import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/lib/content";

type ProjectCardProps = {
  project: Project;
  headingLevel?: "h2" | "h3";
};

const ProjectCard = ({ project, headingLevel = "h2" }: ProjectCardProps) => {
  const Heading = headingLevel;
  const href = `/projects/${project.slug}`;
  const tags = [...project.techStack, project.period].filter(Boolean).slice(0, 4);

  return (
    <article className="project-card">
      <Link
        href={href}
        className="project-card-preview"
        aria-label={`View ${project.title}`}
      >
        {project.image.src ? (
          // Notion covers are remote, signed URLs. A plain img avoids domain config.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image.src}
            alt={project.image.alt}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="project-card-placeholder" aria-hidden="true">
            <span>{project.title.slice(0, 1)}</span>
          </span>
        )}
      </Link>
      <div className="project-card-content">
        <div>
          <p className="project-card-kicker">{project.discipline}</p>
          <Heading className="project-card-title">
            <Link href={href}>{project.title}</Link>
          </Heading>
          {project.summary ? (
            <p className="project-card-excerpt">{project.summary}</p>
          ) : null}
          {tags.length ? (
            <ul className="project-card-tags" aria-label="Project tags">
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          ) : null}
        </div>
        <Link
          href={href}
          className="project-card-link"
          aria-label={`View ${project.title}`}
        >
          <span>View project</span>
          <ArrowRight aria-hidden="true" size={20} />
        </Link>
      </div>
    </article>
  );
};

export default ProjectCard;

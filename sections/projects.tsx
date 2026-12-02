import Link from "next/link";
import ProjectCard from "@/components/projects-card";
import { getProjects } from "@/lib/notion";

const Projects = async () => {
  const projects = (await getProjects()).slice(0, 3);

  return (
    <section
      className="projects-section"
      id="projects"
      aria-labelledby="projects-heading"
    >
      <div className="projects-container">
        <div className="projects-intro">
          <p className="projects-eyebrow">Selected work</p>
          <h2 id="projects-heading">Things I have built</h2>
          <Link className="projects-view-all" href="/projects">
            View all
          </Link>
        </div>
        {projects.length ? (
          <div className="projects-grid">
            {projects.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                headingLevel="h3"
              />
            ))}
          </div>
        ) : (
          <p className="projects-empty">
            Selected projects will appear here as they are published.
          </p>
        )}
      </div>
    </section>
  );
};

export default Projects;

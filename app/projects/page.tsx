import Link from "next/link";
import ProjectCard from "@/components/projects-card";
import { getProjects } from "@/lib/notion";
import { pageMetadata } from "@/utils/seo";

export const metadata = pageMetadata({
  title: "Work",
  description:
    "Selected software and mechatronics projects by Aaron Nartey, from web products to connected hardware.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <main className="projects-page">
      <section
        className="projects-section"
        aria-labelledby="projects-page-title"
      >
        <div className="projects-container">
          <div className="projects-intro">
            <p className="projects-eyebrow">Portfolio</p>
            <h1 id="projects-page-title">Selected work</h1>
            <Link className="projects-view-all" href="/#projects">
              Back home
            </Link>
          </div>
          {projects.length ? (
            <div className="projects-grid">
              {projects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          ) : (
            <p className="projects-empty">
              Selected projects will appear here as they are published.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

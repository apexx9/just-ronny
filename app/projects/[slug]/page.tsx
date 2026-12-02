import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProject } from "@/lib/notion";
import { pageMetadata } from "@/utils/seo";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  return pageMetadata({
    title: project.title,
    description: project.summary || project.description || project.title,
    path: `/projects/${project.slug}`,
    image: null,
  });
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: string | undefined;
}) {
  if (!children) return null;

  return (
    <section className="project-detail-section">
      <h2>{title}</h2>
      <p>{children}</p>
    </section>
  );
}

async function ProjectDetail({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  const links = [
    project.liveUrl
      ? { label: "Live site", href: project.liveUrl, external: true }
      : null,
    project.githubUrl
      ? { label: "GitHub", href: project.githubUrl, external: true }
      : null,
  ].filter(Boolean) as { label: string; href: string; external: boolean }[];

  const facts: [string, string][] = [
    ...(project.client
      ? [["Client", project.client] as [string, string]]
      : []),
    ...(project.role ? [["Role", project.role] as [string, string]] : []),
    ...(project.period ? [["Year", project.period] as [string, string]] : []),
    ...(project.discipline
      ? [["Field", project.discipline] as [string, string]]
      : []),
  ];

  return (
    <article className="project-detail">
      <div className="projects-container">
        <div className="project-detail-topline">
          <Link className="project-detail-back" href="/projects">
            <ArrowLeft aria-hidden="true" size={16} />
            <span>All work</span>
          </Link>
          <span>{project.discipline}</span>
        </div>

        <header className="project-detail-header">
          <h1>{project.title}</h1>
          {project.summary ? (
            <p className="project-detail-excerpt">{project.summary}</p>
          ) : null}
        </header>

        {project.image.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="project-detail-cover"
            src={project.image.src}
            alt={project.image.alt}
            loading="eager"
            decoding="async"
          />
        ) : (
          <div className="project-detail-cover project-detail-cover--empty">
            <span aria-hidden="true">{project.title.slice(0, 1)}</span>
          </div>
        )}

        <div className="project-detail-body">
          <aside className="project-detail-rail" aria-label="Project details">
            {facts.length ? (
              <dl className="project-detail-facts">
                {facts.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {project.techStack.length ? (
              <div className="project-detail-stack">
                <h2>Stack</h2>
                <ul>
                  {project.techStack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {links.length ? (
              <div className="project-detail-links">
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ArrowUpRight aria-hidden="true" size={16} />
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            ) : null}
          </aside>

          <div className="project-detail-content">
            <DetailSection title="Overview">{project.overview}</DetailSection>
            <DetailSection title="The challenge">{project.challenge}</DetailSection>
            <DetailSection title="The approach">{project.approach}</DetailSection>

            {!project.overview && !project.challenge && !project.approach ? (
              <section className="project-detail-section">
                <h2>Overview</h2>
                <p>{project.description}</p>
              </section>
            ) : null}

            {project.features.length ? (
              <section className="project-detail-section">
                <h2>What it does</h2>
                <ul className="project-detail-features">
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>

        <div className="project-detail-footer">
          <Link className="project-detail-return" href="/projects">
            <ArrowLeft aria-hidden="true" size={16} />
            <span>Back to all work</span>
          </Link>
          <Link className="project-detail-contact" href="/#contact">
            <span>Build something similar</span>
            <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ProjectPage(props: ProjectPageProps) {
  return (
    <main className="project-page">
      <Suspense fallback={<div className="project-detail project-loading" />}>
        <ProjectDetail {...props} />
      </Suspense>
    </main>
  );
}

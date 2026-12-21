import type { Metadata } from "next";
import { ProjectRow, SectionHead } from "@/components/site/lists";
import { Page } from "@/components/site/page";
import { allProjects } from "@/lib/data";
import { pageMeta } from "@/lib/seo";


export const metadata: Metadata = pageMeta({
  title: "Work",
  description:
    "Projects by Aaron Nartey: farm sensors that text farmers, a near-infrared vein finder, an electric truck simulation, drones and robots.",
  path: "/work",
});

export default async function WorkPage() {
  const projects = await allProjects();
  return (
    <Page className="prose-page">
      <section className="col about">
        <h1 className="sr-only">Projects by Aaron Nartey</h1>
        <p>
          Things I’ve built, and the one I’m building now. Most of them are hardware
          first, with the software written so the hardware can be used.
        </p>
        <div className="sec">
          <SectionHead title="Projects" count={projects.length} />
          <ul className="list">
            {projects.map((p) => (
              <li key={p.slug}>
                <ProjectRow p={p} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Page>
  );
}

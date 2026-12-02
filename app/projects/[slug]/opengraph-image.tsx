import { notFound } from "next/navigation";
import { getProject } from "@/lib/notion";
import { renderOgImage } from "@/utils/og";

export const alt = "Project by Aaron Nartey";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  return renderOgImage({
    title: project.title,
    sheetTop: [project.discipline, project.period || "Project"],
    note: "case study",
    meta: project.techStack.slice(0, 3).join(" / ") || "Aaron Nartey",
  });
}

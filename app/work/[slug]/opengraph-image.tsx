import { projectTileKey, tileColor } from "@/components/site/app-icon";
import { toneFor } from "@/components/site/share-card";
import { projectBySlug } from "@/lib/data";
import { ogSize, shareImage } from "@/lib/og";

export const alt = "A project by Aaron Nartey";
export const size = ogSize;
export const contentType = "image/png";

export default async function ProjectImage({ params }: { params: Promise<{ slug: string }> }) {
  const found = await projectBySlug((await params).slug);
  if (!found) return shareImage({ title: "Work", foot: "Aaron Nartey", tone: "light" });
  const p = found.project;
  // The headline as the title, and the project's name underneath.
  const title = p.title && p.title !== p.name ? p.title : p.summary;
  return shareImage({ title, foot: p.name, tone: toneFor(tileColor(projectTileKey(p.slug))) });
}

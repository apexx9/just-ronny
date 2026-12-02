import { getProjects } from "@/lib/notion";
import { renderOgImage } from "@/utils/og";

export const alt = "Work by Aaron Nartey";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const projects = await getProjects();

  return renderOgImage({
    title: "Selected work",
    sheetTop: ["Aaron Nartey", "Portfolio"],
    note: projects.length ? `${projects.length} projects` : "in progress",
    meta: "Software and mechatronics",
  });
}

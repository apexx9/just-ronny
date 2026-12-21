import { projects as localProjects, type Project } from "@/lib/content";
import { getBlogPostBySlug, getBlogPosts, getProjectBody, getProjects, type BlogPost } from "@/lib/notion";
import { posts as samplePosts } from "@/lib/posts";

/* One place that decides where content comes from: Notion first, then the
   local fallbacks in lib/content.ts (projects) and lib/posts.ts (dev only). */

const isDev = process.env.NODE_ENV === "development";

export type WorkItem = Project & { slug: string; status: string };

const withSlug = (p: Project): WorkItem => ({
  ...p,
  slug: p.slug || p.id,
  status: p.status || p.period || "",
});

/* Projects come from the Notion Projects database (cached, refreshed about
   a minute after a change; see lib/notion.ts). The list in lib/content.ts
   is only a fallback for when Notion has nothing or can't be reached.
   Notion entries with no description yet are treated as drafts. */
export async function allProjects(): Promise<WorkItem[]> {
  const fromNotion = (await getProjects())
    .map(withSlug)
    .filter((p) => p.summary || p.overview);
  return fromNotion.length ? fromNotion : localProjects.map(withSlug);
}

/* Looks a project up by its slug, or by its Notion page id so older links
   that used the id still land on the right page (the page then redirects
   to the slug). */
export async function projectBySlug(slugOrId: string) {
  const list = await allProjects();
  const key = slugOrId.replace(/-/g, "").toLowerCase();
  let i = list.findIndex((p) => p.slug === slugOrId);
  if (i < 0) i = list.findIndex((p) => p.id.replace(/-/g, "").toLowerCase() === key);
  if (i < 0) return null;
  // Notion projects have their write-up in the page body; the local
  // fallback projects carry theirs as fields.
  const fromNotion = !localProjects.some((p) => p.id === list[i].id);
  const bodyHtml = fromNotion ? await getProjectBody(list[i].id) : undefined;
  return {
    project: { ...list[i], bodyHtml },
    prev: list[(i - 1 + list.length) % list.length],
    next: list[(i + 1) % list.length],
  };
}

const paragraphs = (text: string) =>
  text
    .split("\n\n")
    .map((p) =>
      `<p>${p.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</p>`,
    )
    .join("");

const fromSample = (p: (typeof samplePosts)[number]): BlogPost => ({
  id: p.slug,
  slug: p.slug,
  title: p.title,
  date: p.date,
  tags: p.tags,
  summary: p.summary,
  readingTime: p.readingTime,
  coverImage: null,
  content: paragraphs(p.content),
  updated: p.date,
});

export async function allPosts(): Promise<BlogPost[]> {
  const fromNotion = await getBlogPosts();
  if (fromNotion.length) return fromNotion;
  return isDev ? samplePosts.map(fromSample) : [];
}

/* Everything a list needs, without the post bodies (they can be long, and
   lists are sent to the browser). */
export const summaries = (posts: BlogPost[]): BlogPost[] =>
  posts.map((p) => ({ ...p, content: "" }));

export async function postBySlug(slug: string): Promise<BlogPost | null> {
  const fromNotion = await getBlogPostBySlug(slug);
  if (fromNotion) return fromNotion;
  if (!isDev) return null;
  const sample = samplePosts.find((p) => p.slug === slug);
  return sample ? fromSample(sample) : null;
}

export const usingSamplePosts = async () =>
  isDev && (await getBlogPosts()).length === 0;

export { formatMonth, minutes } from "@/lib/format";

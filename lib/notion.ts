import { cacheLife, cacheTag } from "next/cache";
import type { Project } from "@/lib/content";

// Notion API payloads are deeply nested and not fully typed.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type NotionAny = any;

const NOTION_VERSION = "2022-06-28";

export const PROJECTS_DATABASE_ID = process.env.NOTION_PROJECTS_DATABASE_ID || "";
export const BLOG_DATABASE_ID = process.env.NOTION_BLOG_DATABASE_ID || "";
export const EXPERIENCE_DATABASE_ID =
  process.env.NOTION_EXPERIENCE_DATABASE_ID || "";

// Changes in Notion reach the site about a minute after the next visit.
// Visitors never wait: they get the saved copy while a new one is made.
const CONTENT_CACHE = { stale: 60, revalidate: 60, expire: 86400 };

const apiKey = () => process.env.NOTION_API_KEY || "";

// ─── Text helpers ─────────────────────────────────────

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Only allow links that are safe to render in HTML attributes.
function safeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("mailto:") || trimmed.startsWith("tel:")) return trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  return "";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

const readingTimeOf = (html: string) =>
  estimateReadingTime(html.replace(/<[^>]+>/g, " "));

// Prefer the explicit Slug property; fall back to slugifying the Title so a
// page without a slug never produces a broken link.
function resolveSlug(page: NotionAny): string {
  const properties = page.properties || {};
  const raw = properties.Slug?.rich_text?.[0]?.plain_text || "";
  const title = properties.Title?.title?.[0]?.plain_text || "";
  const candidate = (raw || title).trim();
  if (candidate) return slugify(candidate);
  return String(page.id || "").replace(/-/g, "").slice(0, 12);
}

// ─── Types (raw Notion shape) ─────────────────────────

export interface NotionProject {
  id: string;
  title: string;
  slug: string;
  category: string;
  year: string;
  client: string;
  role: string;
  duration: string;
  description: string;
  overview: string;
  challenge: string;
  approach: string;
  features: string[];
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  order: number;
  coverImage: string | null;
}

export interface NotionBlogPost {
  id: string;
  title: string;
  slug: string;
  description: string;
  publishedDate: string;
  tags: string[];
  coverImage: string | null;
  content: string;
}

export interface NotionExperience {
  id: string;
  company: string;
  role: string;
  duration: string;
  description: string;
  order: number;
  logo: string | null;
}

// ─── Display models (what the UI consumes) ───────────

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  summary: string;
  readingTime: string;
  coverImage: string | null;
  content: string; // rendered HTML
}

// ─── Parsers ──────────────────────────────────────────

function parseProjectPage(page: NotionAny): NotionProject {
  const p = page.properties || {};
  const yearDate = p.Year?.date?.start || "";
  const year = yearDate ? String(new Date(yearDate).getFullYear()) : "";

  return {
    id: page.id,
    title: p.Title?.title?.[0]?.plain_text || "Untitled",
    slug: resolveSlug(page),
    category: p.Category?.select?.name || "",
    year,
    client: p.Client?.rich_text?.[0]?.plain_text || "",
    role: p.Role?.rich_text?.[0]?.plain_text || "",
    duration: p.Duration?.rich_text?.[0]?.plain_text || "",
    description: p.Description?.rich_text?.[0]?.plain_text || "",
    overview: p.Overview?.rich_text?.[0]?.plain_text || "",
    challenge: p.Challenge?.rich_text?.[0]?.plain_text || "",
    approach: p.Approach?.rich_text?.[0]?.plain_text || "",
    features: p.Features?.multi_select?.map((f: NotionAny) => f.name) || [],
    techStack:
      p["Tech Stack"]?.multi_select?.map((t: NotionAny) => t.name) || [],
    liveUrl: p["Live URL"]?.url || "",
    githubUrl: p["Github URL"]?.url || "",
    featured: p.Featured?.checkbox || false,
    order: p.Order?.number || 0,
    coverImage: page.cover?.external?.url || page.cover?.file?.url || null,
  };
}

function parseBlogPage(page: NotionAny): NotionBlogPost {
  const p = page.properties || {};
  return {
    id: page.id,
    title: p.Title?.title?.[0]?.plain_text || "Untitled",
    slug: resolveSlug(page),
    description: p.Description?.rich_text?.[0]?.plain_text || "",
    publishedDate: p.Published?.date?.start || "",
    tags: p.Tags?.multi_select?.map((t: NotionAny) => t.name) || [],
    coverImage: page.cover?.external?.url || page.cover?.file?.url || null,
    content: "",
  };
}

function parseExperiencePage(page: NotionAny): NotionExperience {
  const p = page.properties || {};
  let logo: string | null = null;
  const logoFile = p.Logo?.files?.[0];
  if (logoFile) {
    logo = logoFile.external?.url || logoFile.file?.url || null;
  } else if (page.icon) {
    if (page.icon.type === "external") logo = page.icon.external.url;
    else if (page.icon.type === "file") logo = page.icon.file.url;
  }
  return {
    id: page.id,
    company: p.Company?.title?.[0]?.plain_text || "Unknown Company",
    role: p.Role?.rich_text?.map((t: NotionAny) => t.plain_text).join("") || "",
    duration:
      p.Duration?.rich_text?.map((t: NotionAny) => t.plain_text).join("") || "",
    description:
      p.Description?.rich_text?.map((t: NotionAny) => t.plain_text).join("") ||
      "",
    order: p.Order?.number || 0,
    logo,
  };
}

// ─── Notion → UI project adapter ─────────────────────

const projectCoverFallbacks = [
  "/images/work/project-one.png",
  "/images/work/project-two.png",
  "/images/work/project-three.png",
  "/images/work/project-four.png",
];

export function toProject(p: NotionProject, index = 0): Project {
  const fallbackIndex = index % projectCoverFallbacks.length;
  return {
    id: p.id,
    name: p.title,
    title: p.title,
    discipline: p.category || p.role || "",
    summary: p.description || p.overview || "",
    role: p.role,
    period: p.year || p.duration,
    href: p.liveUrl || p.githubUrl || "#",
    image: {
      src: p.coverImage || projectCoverFallbacks[fallbackIndex],
      fallbackSrc:
        projectCoverFallbacks[
          (fallbackIndex + 1) % projectCoverFallbacks.length
        ],
      width: 1600,
      height: 1000,
      alt: `${p.title} cover`,
    },
    company: p.client
      ? { label: p.client, href: p.liveUrl || p.githubUrl || "#" }
      : undefined,
    // rich case-study fields (optional — dialog renders them when present)
    description: p.description,
    overview: p.overview,
    challenge: p.challenge,
    approach: p.approach,
    features: p.features,
    techStack: p.techStack,
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
  };
}

function toBlogPost(p: NotionBlogPost, content = ""): BlogPost {
  const body = content || `<p>${escapeHtml(p.description)}</p>`;
  return {
    slug: p.slug,
    title: p.title,
    date: p.publishedDate,
    tags: p.tags,
    summary: p.description,
    readingTime: estimateReadingTime(
      p.description + " " + body.replace(/<[^>]+>/g, " ")
    ),
    coverImage: p.coverImage,
    content: body,
  };
}

// ─── Low-level Notion fetch ───────────────────────────

async function queryDatabase(
  databaseId: string,
  body: Record<string, unknown>
): Promise<NotionAny[]> {
  if (!databaseId || !apiKey()) return [];
  const res = await fetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
      "Notion-Version": NOTION_VERSION,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Notion API error:", data);
    return [];
  }
  return data.results || [];
}

// ─── Projects ─────────────────────────────────────────

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife(CONTENT_CACHE);
  cacheTag("notion-projects");
  try {
    const results = await queryDatabase(PROJECTS_DATABASE_ID, {
      sorts: [{ property: "Order", direction: "ascending" }],
      page_size: 24,
    });
    return results
      .map(parseProjectPage)
      .map((project, index) => toProject(project, index));
  } catch (error) {
    console.error("Error fetching projects:", error);
    return [];
  }
}

// ─── Blog ─────────────────────────────────────────────

// A post without a Published date is a draft. Drafts show up in `pnpm dev`
// so you can check them, and never on the live site.
const PUBLISHED_ONLY =
  process.env.NODE_ENV === "development"
    ? undefined
    : { property: "Published", date: { is_not_empty: true } };

export async function getBlogPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheLife(CONTENT_CACHE);
  cacheTag("notion-blog");
  try {
    const results = await queryDatabase(BLOG_DATABASE_ID, {
      sorts: [{ property: "Published", direction: "descending" }],
      filter: PUBLISHED_ONLY,
      page_size: 50,
    });
    const posts: BlogPost[] = [];
    // One after the other, because Notion limits requests per second.
    for (const page of results) {
      const post = toBlogPost(parseBlogPage(page));
      const body = await fetchBlogContent(page.id);
      if (body) post.readingTime = readingTimeOf(body);
      posts.push(post);
    }
    return posts;
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    return [];
  }
}

async function fetchBlogContent(pageId: string): Promise<string> {
  "use cache";
  cacheLife(CONTENT_CACHE);
  cacheTag("notion-blog");
  try {
    return await renderBlocksToHTML(await fetchBlockChildren(pageId));
  } catch (error) {
    console.error("Error fetching blog content:", error);
    return "";
  }
}

// Notion hands out blocks 100 at a time, so follow the cursor to the end.
async function fetchBlockChildren(blockId: string): Promise<NotionAny[]> {
  const blocks: NotionAny[] = [];
  let cursor = "";
  do {
    const query = `page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`;
    const res = await fetch(
      `https://api.notion.com/v1/blocks/${blockId}/children?${query}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey()}`,
          "Notion-Version": NOTION_VERSION,
        },
      }
    );
    if (!res.ok) {
      console.error("Notion blocks error:", res.status, blockId);
      break;
    }
    const data = await res.json();
    blocks.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : "";
  } while (cursor);
  return blocks;
}

export async function getBlogPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  "use cache";
  cacheLife(CONTENT_CACHE);
  cacheTag("notion-blog");
  const posts = await getBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;
  const raw = await fetchBlogContentBySlug(slug);
  if (!raw) return post;
  return { ...post, readingTime: readingTimeOf(raw), content: raw };
}

// fetchBlogContent needs the Notion page id, which only the raw query has —
// resolve slug → id via a lightweight uncached lookup.
async function fetchBlogContentBySlug(slug: string): Promise<string> {
  const results = await queryDatabase(BLOG_DATABASE_ID, {
    filter: PUBLISHED_ONLY,
    page_size: 50,
  });
  const match = results.find((r) => resolveSlug(r) === slug);
  if (!match) return "";
  return fetchBlogContent(match.id);
}

// ─── Experience ───────────────────────────────────────

export async function getExperiences(): Promise<NotionExperience[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("notion-experience");
  try {
    const results = await queryDatabase(EXPERIENCE_DATABASE_ID, {
      sorts: [{ property: "Order", direction: "ascending" }],
    });
    return results.map(parseExperiencePage);
  } catch (error) {
    console.error("Error fetching experiences:", error);
    return [];
  }
}

// ─── Block renderers (Notion blocks → HTML) ───────────
//
// What to write in Notion, and what it becomes on the site:
//   First paragraph (100+ letters) → big first letter
//   Callout (gray, the default)    → note in the margin
//   Callout in any other colour    → indented story; a Heading 1 inside is huge
//   Quote (short)                  → pull quote
//   Text with a background colour  → highlighter
//   Toggle                         → answer to tap open
//   Numbered list, a line indented
//     under every item             → choices with a reply
//   Bullets that all end in 🔥     → danger bars, one to five
//   To-do list                     → path; the first open item is "I am here"
//   Image caption "Text | alt"     → caption, and a description for screen readers

const PULL_QUOTE_LIMIT = 140;
const LEAD_MINIMUM = 100;
const FIRE = /\s*((?:🔥)+)\s*((?:<\/\w+>)*)$/u;

type ListItem = { text: string; children: string };

const plainText = (richText: NotionAny[] = []): string =>
  richText.map((t: NotionAny) => t.plain_text || "").join("");

async function renderChildren(block: NotionAny): Promise<string> {
  if (!block.has_children) return "";
  return renderBlocksToHTML(await fetchBlockChildren(block.id), false);
}

async function renderItem(block: NotionAny): Promise<ListItem> {
  return {
    text: await renderRichText(block[block.type]?.rich_text || []),
    children: await renderChildren(block),
  };
}

function renderChoices(items: ListItem[], group: string): string {
  // Sharing one `name` means only one reply is open at a time.
  const name = `choice-${escapeHtml(group)}`;
  const options = items
    .map(
      ({ text, children }) =>
        `<details name="${name}"><summary>${text}</summary>${children}</details>`
    )
    .join("");
  return `<div class="blog-choices">${options}</div>`;
}

function renderMeter({ text, children }: ListItem): string {
  const level = Math.min(5, [...(text.match(FIRE)?.[1] || "")].length);
  const label = text.replace(FIRE, "$2");
  const bars = Array.from(
    { length: 5 },
    (_, i) => `<i${i < level ? ' class="on"' : ""}></i>`
  ).join("");
  const [, title, detail] =
    label.match(/^<strong>(.*?):?\s*<\/strong>:?\s*(.*)$/) || [];
  const body = title
    ? `<strong>${title}</strong><span>${detail}</span>`
    : `<span>${label}</span>`;
  return `<li><div>${body}${children}</div><div class="blog-bars" role="img" aria-label="Danger ${level} of 5">${bars}</div></li>`;
}

function renderList(type: string, items: ListItem[], id: string): string {
  if (type === "numbered_list_item") {
    if (items.length > 1 && items.every((i) => i.children)) {
      return renderChoices(items, id);
    }
  } else if (items.every((i) => FIRE.test(i.text))) {
    return `<ul class="blog-meter">${items.map(renderMeter).join("")}</ul>`;
  }
  const tag = type === "bulleted_list_item" ? "ul" : "ol";
  const body = items.map((i) => `<li>${i.text}${i.children}</li>`).join("");
  return `<${tag}>${body}</${tag}>`;
}

async function renderPath(blocks: NotionAny[]): Promise<string> {
  const now = blocks.findIndex((b) => !b.to_do?.checked);
  const steps = await Promise.all(
    blocks.map(async (block, i) => {
      const { text, children } = await renderItem(block);
      const state = block.to_do?.checked ? "done" : i === now ? "now" : "";
      const label =
        state === "now"
          ? "<small>I am here</small>"
          : state === "done"
            ? "<small>Done</small>"
            : "";
      return `<li${state ? ` class="${state}"` : ""}>${label}${text}${children}</li>`;
    })
  );
  return `<ol class="blog-path">${steps.join("")}</ol>`;
}

function renderImage(block: NotionAny): string {
  const url = block.image?.external?.url || block.image?.file?.url;
  if (!url || !/^https?:\/\//i.test(url)) return "";
  const [caption, alt = caption] = plainText(block.image?.caption)
    .split(/\\?\|/)
    .map((part) => part.trim());
  const figcaption = caption
    ? `<figcaption>${escapeHtml(caption)}</figcaption>`
    : "";
  return `<figure class="blog-figure"><img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async" />${figcaption}</figure>`;
}

async function renderBlock(block: NotionAny, isLead: boolean): Promise<string> {
  const richText: NotionAny[] = block[block.type]?.rich_text || [];

  switch (block.type) {
    case "paragraph": {
      const text = await renderRichText(richText);
      const children = await renderChildren(block);
      if (!text) return children;
      const lead = isLead && plainText(richText).length >= LEAD_MINIMUM;
      return `<p${lead ? ' class="blog-lead"' : ""}>${text}</p>${children}`;
    }
    case "heading_1":
    case "heading_2":
    case "heading_3": {
      const tag = `h${block.type.slice(-1)}`;
      const text = await renderRichText(richText);
      return `<${tag}>${text}</${tag}>${await renderChildren(block)}`;
    }
    case "code":
      return `<pre><code>${escapeHtml(plainText(richText))}</code></pre>`;
    case "image":
      return renderImage(block);
    case "divider":
      return "<hr />";
    case "quote": {
      const { text, children } = await renderItem(block);
      const pull = !children && plainText(richText).length <= PULL_QUOTE_LIMIT;
      return `<blockquote${pull ? ' class="blog-pull"' : ""}>${text}${children}</blockquote>`;
    }
    case "callout": {
      const { text, children } = await renderItem(block);
      const body = `${text ? `<p>${text}</p>` : ""}${children}`;
      const color = block.callout?.color || "default";
      return color === "default" || color.startsWith("gray")
        ? `<aside class="blog-note">${body}</aside>`
        : `<div class="blog-story">${body}</div>`;
    }
    case "toggle": {
      const { text, children } = await renderItem(block);
      return `<details class="blog-reveal"><summary>${text}</summary>${children}</details>`;
    }
    default:
      return "";
  }
}

const GROUPED = ["bulleted_list_item", "numbered_list_item", "to_do"];

async function renderBlocksToHTML(
  blocks: NotionAny[],
  isArticle = true
): Promise<string> {
  const parts: string[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];

    // List items arrive one by one, so collect the whole run first.
    if (GROUPED.includes(block.type)) {
      let end = i + 1;
      while (blocks[end]?.type === block.type) end++;
      const run = blocks.slice(i, end);
      parts.push(
        block.type === "to_do"
          ? await renderPath(run)
          : renderList(
              block.type,
              await Promise.all(run.map(renderItem)),
              block.id
            )
      );
      i = end - 1;
      continue;
    }

    const html = await renderBlock(block, isArticle && i === 0);
    if (!html) continue;

    // A margin note belongs to the paragraph before it.
    const previous = parts[parts.length - 1];
    if (html.startsWith("<aside") && /^<p[ >]/.test(previous || "")) {
      parts[parts.length - 1] =
        `<div class="blog-with-note">${previous}${html}</div>`;
    } else {
      parts.push(html);
    }
  }

  return parts.join("");
}

async function renderRichText(richTextArr: NotionAny[]): Promise<string> {
  if (!richTextArr) return "";
  return richTextArr
    .filter((t: NotionAny) => t.type === "text")
    .map((t: NotionAny) => {
      let text = escapeHtml(t.text?.content || "");
      if (t.annotations?.bold) text = `<strong>${text}</strong>`;
      if (t.annotations?.italic) text = `<em>${text}</em>`;
      if (t.annotations?.code) text = `<code>${text}</code>`;
      if (t.href) {
        const href = safeUrl(t.href);
        if (href) {
          text = `<a href="${escapeHtml(
            href
          )}" target="_blank" rel="noopener noreferrer">${text}</a>`;
        }
      }
      if (t.annotations?.color?.endsWith("_background")) {
        text = `<mark>${text}</mark>`;
      }
      return text;
    })
    .join("");
}

import { cacheLife, cacheTag } from "next/cache";
import type {
  BlogPost,
  Experience,
  Paper,
  PaperStatus,
  Project,
  VenueType,
} from "@/lib/content";
import { SELF, readingTime } from "@/lib/content";

// Notion payloads are deeply nested and not fully typed.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type NotionAny = any;

const NOTION_VERSION = "2022-06-28";

export const PROJECTS_DATABASE_ID =
  process.env.NOTION_PROJECTS_DATABASE_ID || "";
export const BLOG_DATABASE_ID = process.env.NOTION_BLOG_DATABASE_ID || "";
export const EXPERIENCE_DATABASE_ID =
  process.env.NOTION_EXPERIENCE_DATABASE_ID || "";
export const PAPERS_DATABASE_ID = process.env.NOTION_PAPERS_DATABASE_ID || "";

const notionCacheLife = { stale: 300, revalidate: 300, expire: 1800 };

const apiKey = () => process.env.NOTION_API_KEY || "";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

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

function richText(value: NotionAny): string {
  if (!Array.isArray(value)) return "";
  return value.map((item) => item?.plain_text || "").join("");
}

function propertyText(properties: NotionAny, name: string): string {
  const property = properties?.[name];
  if (!property) return "";
  switch (property.type) {
    case "title":
      return richText(property.title);
    case "rich_text":
      return richText(property.rich_text);
    case "select":
      return property.select?.name || "";
    case "status":
      return property.status?.name || "";
    case "formula":
      return property.formula?.string || "";
    default:
      return "";
  }
}

function propertyUrl(properties: NotionAny, name: string): string {
  return properties?.[name]?.url || "";
}

function propertyDate(properties: NotionAny, name: string): string {
  return properties?.[name]?.date?.start || "";
}

function propertyNumber(properties: NotionAny, name: string): number {
  const value = properties?.[name]?.number;
  return typeof value === "number" ? value : 0;
}

function propertyCheckbox(properties: NotionAny, name: string): boolean {
  return Boolean(properties?.[name]?.checkbox);
}

function propertyMultiSelect(properties: NotionAny, name: string): string[] {
  const values = properties?.[name]?.multi_select;
  return Array.isArray(values) ? values.map((value) => value.name) : [];
}

function propertyFiles(properties: NotionAny, name: string): string[] {
  const files = properties?.[name]?.files;
  if (!Array.isArray(files)) return [];
  return files
    .map((file) => file?.external?.url || file?.file?.url || "")
    .filter(Boolean);
}

function pageCover(page: NotionAny): string | null {
  return (
    page?.cover?.external?.url ||
    page?.cover?.file?.url ||
    page?.icon?.external?.url ||
    page?.icon?.file?.url ||
    null
  );
}

function titleOf(properties: NotionAny): string {
  for (const property of Object.values(properties || {}) as NotionAny[]) {
    if (property?.type === "title") {
      const text = richText(property.title);
      if (text.trim()) return text;
    }
  }
  return "Untitled";
}

function resolveSlug(page: NotionAny, title: string): string {
  const properties = page?.properties || {};
  const explicit = propertyText(properties, "Slug").trim();
  const candidate = explicit || title;
  if (candidate.trim()) return slugify(candidate);
  return String(page.id || "").replace(/-/g, "").slice(0, 12);
}

function splitList(value: string): string[] {
  return value
    .split(/\r?\n|;/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function splitAuthors(value: string): string[] {
  const lines = splitList(value);
  if (lines.length > 1) return lines;
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseStatus(value: string): PaperStatus {
  const status = value.trim().toLowerCase();
  if (status.includes("review") || status.includes("submitted")) {
    return "under-review";
  }
  if (status.includes("preprint") || status.includes("draft")) return "preprint";
  return "published";
}

function parseVenueType(value: string): VenueType {
  const type = value.trim().toLowerCase();
  if (type.includes("journal")) return "journal";
  if (type.includes("conference") || type.includes("workshop")) {
    return "conference";
  }
  return "preprint";
}

function parseProject(page: NotionAny): Project {
  const properties = page.properties || {};
  const title = titleOf(properties);
  const slug = resolveSlug(page, title);
  const yearDate = propertyDate(properties, "Year");
  const year = yearDate
    ? String(new Date(yearDate).getFullYear())
    : "";

  return {
    id: page.id,
    slug,
    name: title,
    title,
    discipline:
      propertyText(properties, "Category") ||
      propertyText(properties, "Role") ||
      "",
    summary:
      propertyText(properties, "Description") ||
      propertyText(properties, "Overview") ||
      "",
    role: propertyText(properties, "Role"),
    client: propertyText(properties, "Client"),
    period: year || propertyText(properties, "Duration"),
    href: propertyUrl(properties, "Live URL") || propertyUrl(properties, "Github URL"),
    image: {
      src: pageCover(page) || "",
      width: 1600,
      height: 1000,
      alt: `${title} cover`,
    },
    company: propertyText(properties, "Client")
      ? {
          label: propertyText(properties, "Client"),
          href:
            propertyUrl(properties, "Live URL") ||
            propertyUrl(properties, "Github URL") ||
            "#",
        }
      : undefined,
    description: propertyText(properties, "Description"),
    overview: propertyText(properties, "Overview"),
    challenge: propertyText(properties, "Challenge"),
    approach: propertyText(properties, "Approach"),
    features: propertyMultiSelect(properties, "Features"),
    techStack: propertyMultiSelect(properties, "Tech Stack"),
    liveUrl: propertyUrl(properties, "Live URL"),
    githubUrl: propertyUrl(properties, "Github URL"),
    featured: propertyCheckbox(properties, "Featured"),
    order: propertyNumber(properties, "Order"),
  };
}

function parseBlogPost(page: NotionAny): BlogPost {
  const properties = page.properties || {};
  const title = titleOf(properties);
  const content = "";
  return {
    id: page.id,
    slug: resolveSlug(page, title),
    title,
    date: propertyDate(properties, "Published"),
    tags: propertyMultiSelect(properties, "Tags"),
    summary: propertyText(properties, "Description"),
    readingTime: readingTime(propertyText(properties, "Description")),
    coverImage: pageCover(page),
    content,
    featured: propertyCheckbox(properties, "Featured"),
  };
}

function parseExperience(page: NotionAny): Experience {
  const properties = page.properties || {};
  const logo =
    propertyFiles(properties, "Logo")[0] || pageCover(page) || null;

  return {
    id: page.id,
    company: titleOf(properties),
    role: propertyText(properties, "Role"),
    period: propertyText(properties, "Duration"),
    location: propertyText(properties, "Location"),
    description: propertyText(properties, "Description"),
    order: propertyNumber(properties, "Order"),
    logo,
  };
}

function parsePaper(page: NotionAny): Paper {
  const properties = page.properties || {};
  const title = titleOf(properties);
  const figureUrl = propertyFiles(properties, "Figure")[0] || "";
  const authors = splitAuthors(propertyText(properties, "Authors"));

  return {
    slug: resolveSlug(page, title),
    title,
    authors: authors.length ? authors : [SELF],
    venue: propertyText(properties, "Venue"),
    venueType: parseVenueType(propertyText(properties, "Venue Type")),
    date: propertyDate(properties, "Date"),
    status: parseStatus(propertyText(properties, "Status")),
    abstract: propertyText(properties, "Abstract"),
    highlight: propertyText(properties, "Highlight") || undefined,
    mark: propertyText(properties, "Mark") || undefined,
    contributions: splitList(propertyText(properties, "Contributions")),
    keywords: propertyMultiSelect(properties, "Keywords"),
    doi: propertyText(properties, "DOI") || undefined,
    arxiv: propertyText(properties, "arXiv") || undefined,
    pdf: propertyUrl(properties, "PDF") || undefined,
    code: propertyUrl(properties, "Code") || undefined,
    volume: propertyText(properties, "Volume") || undefined,
    issue: propertyText(properties, "Issue") || undefined,
    pages: propertyText(properties, "Pages") || undefined,
    figure: figureUrl
      ? {
          src: figureUrl,
          alt: title,
          caption: propertyText(properties, "Figure Caption"),
        }
      : undefined,
  };
}

async function notionRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T | null> {
  if (!apiKey()) return null;

  const response = await fetch(`https://api.notion.com/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });

  const data = (await response.json().catch(() => null)) as
    | (T & { message?: string })
    | null;

  if (!response.ok) {
    console.error(
      "Notion API error:",
      response.status,
      data?.message || "Unknown error",
    );
    return null;
  }

  return data as T;
}

async function queryDatabase(
  databaseId: string,
  body: Record<string, unknown>,
): Promise<NotionAny[]> {
  if (!databaseId || !apiKey()) return [];
  const data = await notionRequest<{ results?: NotionAny[] }>(
    `/databases/${databaseId}/query`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
  return data?.results || [];
}

async function getBlockChildren(pageId: string): Promise<NotionAny[]> {
  const data = await notionRequest<{ results?: NotionAny[] }>(
    `/blocks/${pageId}/children?page_size=100`,
  );
  return data?.results || [];
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife(notionCacheLife);
  cacheTag("notion-projects");

  try {
    const results = await queryDatabase(PROJECTS_DATABASE_ID, {
      sorts: [{ property: "Order", direction: "ascending" }],
      page_size: 100,
    });
    return results.map(parseProject).sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch (error) {
    console.error("Error fetching projects:", error);
    return [];
  }
}

export async function getProject(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) || null;
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheLife(notionCacheLife);
  cacheTag("notion-blog");

  try {
    const results = await queryDatabase(BLOG_DATABASE_ID, {
      sorts: [{ property: "Published", direction: "descending" }],
      filter: { property: "Published", date: { is_not_empty: true } },
      page_size: 100,
    });
    return results.map(parseBlogPost);
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    return [];
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  "use cache";
  cacheLife(notionCacheLife);
  cacheTag("notion-blog");

  const posts = await getBlogPosts();
  const post = posts.find((item) => item.slug === slug);
  if (!post) return null;

  try {
    const blocks = await getBlockChildren(post.id);
    const html = blocks.length
      ? renderBlocksToHTML(blocks)
      : `<p>${escapeHtml(post.summary)}</p>`;
    return {
      ...post,
      content: html,
      readingTime: readingTime(`${post.summary} ${html}`),
    };
  } catch (error) {
    console.error("Error fetching blog content:", error);
    return {
      ...post,
      content: `<p>${escapeHtml(post.summary)}</p>`,
    };
  }
}

export async function getExperiences(): Promise<Experience[]> {
  "use cache";
  cacheLife(notionCacheLife);
  cacheTag("notion-experience");

  try {
    const results = await queryDatabase(EXPERIENCE_DATABASE_ID, {
      sorts: [{ property: "Order", direction: "ascending" }],
      page_size: 100,
    });
    return results.map(parseExperience);
  } catch (error) {
    console.error("Error fetching experiences:", error);
    return [];
  }
}

export async function getPapers(): Promise<Paper[]> {
  "use cache";
  cacheLife(notionCacheLife);
  cacheTag("notion-papers");

  try {
    const results = await queryDatabase(PAPERS_DATABASE_ID, {
      sorts: [{ property: "Date", direction: "descending" }],
      page_size: 100,
    });
    return results
      .map(parsePaper)
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    console.error("Error fetching papers:", error);
    return [];
  }
}

export async function getPaper(slug: string): Promise<Paper | null> {
  const papers = await getPapers();
  return papers.find((paper) => paper.slug === slug) || null;
}

export async function getPaperNeighbours(
  slug: string,
): Promise<{ newer?: Paper; older?: Paper }> {
  const papers = await getPapers();
  const index = papers.findIndex((paper) => paper.slug === slug);
  return {
    newer: index > 0 ? papers[index - 1] : undefined,
    older: index + 1 < papers.length ? papers[index + 1] : undefined,
  };
}

function renderBlocksToHTML(blocks: NotionAny[]): string {
  let html = "";
  let listBuffer: { type: "ul" | "ol"; items: string[] } | null = null;

  const flushList = () => {
    if (listBuffer) {
      html += `<${listBuffer.type}>${listBuffer.items.join("")}</${listBuffer.type}>`;
      listBuffer = null;
    }
  };

  for (const block of blocks) {
    const type = block?.type;
    if (type === "bulleted_list_item" || type === "numbered_list_item") {
      const listType = type === "bulleted_list_item" ? "ul" : "ol";
      if (!listBuffer || listBuffer.type !== listType) {
        flushList();
        listBuffer = { type: listType, items: [] };
      }
      listBuffer.items.push(
        `<li>${renderRichText(block[type]?.rich_text || [])}</li>`,
      );
      continue;
    }

    flushList();

    switch (type) {
      case "paragraph":
        html += `<p>${renderRichText(block.paragraph?.rich_text || [])}</p>`;
        break;
      case "heading_1":
        html += `<h2>${renderRichText(block.heading_1?.rich_text || [])}</h2>`;
        break;
      case "heading_2":
        html += `<h2>${renderRichText(block.heading_2?.rich_text || [])}</h2>`;
        break;
      case "heading_3":
        html += `<h3>${renderRichText(block.heading_3?.rich_text || [])}</h3>`;
        break;
      case "code":
        html += `<pre><code>${escapeHtml(
          (block.code?.rich_text || [])
            .map((item: NotionAny) => item.plain_text || "")
            .join(""),
        )}</code></pre>`;
        break;
      case "image": {
        const url = block.image?.external?.url || block.image?.file?.url;
        const alt = richText(block.image?.caption);
        if (url && /^https?:\/\//i.test(url)) {
          html += `<img src="${escapeHtml(url)}" alt="${escapeHtml(
            alt,
          )}" loading="lazy" decoding="async" />`;
        }
        break;
      }
      case "divider":
        html += "<hr />";
        break;
      case "quote":
      case "callout":
        html += `<blockquote>${renderRichText(
          block[type]?.rich_text || [],
        )}</blockquote>`;
        break;
      case "to_do":
        html += `<p class="notion-todo" data-checked="${Boolean(
          block.to_do?.checked,
        )}">${renderRichText(block.to_do?.rich_text || [])}</p>`;
        break;
      case "bookmark": {
        const url = safeUrl(block.bookmark?.url || "");
        if (url) {
          html += `<p><a href="${escapeHtml(
            url,
          )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            url,
          )}</a></p>`;
        }
        break;
      }
      default:
        break;
    }
  }

  flushList();
  return html;
}

function renderRichText(blocks: NotionAny[]): string {
  return blocks
    .map((item) => {
      let text = escapeHtml(item?.plain_text || "");
      if (!text) return "";
      if (item.href) {
        const href = safeUrl(item.href);
        if (href) {
          text = `<a href="${escapeHtml(
            href,
          )}" target="_blank" rel="noopener noreferrer">${text}</a>`;
        }
      }
      if (item.annotations?.bold) text = `<strong>${text}</strong>`;
      if (item.annotations?.italic) text = `<em>${text}</em>`;
      if (item.annotations?.underline) text = `<u>${text}</u>`;
      if (item.annotations?.strikethrough) text = `<s>${text}</s>`;
      if (item.annotations?.code) text = `<code>${text}</code>`;
      return text;
    })
    .join("");
}

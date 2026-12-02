export type Project = {
  id: string;
  slug: string;
  name: string;
  title: string;
  discipline: string;
  summary: string;
  role: string;
  period: string;
  href: string;
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
    fallbackSrc?: string;
  };
  client?: string;
  company?: { label: string; href: string };
  description?: string;
  overview?: string;
  challenge?: string;
  approach?: string;
  features: string[];
  techStack: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  order?: number;
};

export type Experience = {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  description: string;
  order: number;
  logo: string | null;
};

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  date: string;
  tags: string[];
  summary: string;
  readingTime: string;
  coverImage: string | null;
  content: string;
  featured: boolean;
};

export type PaperStatus = "published" | "preprint" | "under-review";
export type VenueType = "journal" | "conference" | "preprint";

export type Paper = {
  slug: string;
  title: string;
  highlight?: string;
  authors: string[];
  venue: string;
  venueType: VenueType;
  date: string;
  status: PaperStatus;
  abstract: string;
  mark?: string;
  contributions?: string[];
  keywords?: string[];
  doi?: string;
  arxiv?: string;
  pdf?: string;
  code?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  figure?: { src: string; alt: string; caption: string };
};

export const SELF = "Aaron Nartey";

export const statusLabel: Record<PaperStatus, string> = {
  published: "Published",
  preprint: "Preprint",
  "under-review": "Under review",
};

export const typeLabel: Record<VenueType, string> = {
  journal: "Journal",
  conference: "Conference",
  preprint: "Preprint",
};

export function paperYear(paper: Paper): string {
  return paper.date.slice(0, 4);
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  });
}

export function formatLongDate(date: string | null | undefined): string {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function readingTime(html: string): string {
  const words = html
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

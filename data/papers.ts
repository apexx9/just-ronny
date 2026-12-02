export type PaperStatus = 'published' | 'preprint' | 'under-review';
export type VenueType = 'journal' | 'conference' | 'preprint';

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
  figure?: { src: string; alt: string; caption: string; width: number; height: number };
};

export const SELF = 'Aaron Nartey';

export const papers: Paper[] = [];

export const statusLabel: Record<PaperStatus, string> = {
  published: 'Published',
  preprint: 'Preprint',
  'under-review': 'Under review',
};

export const typeLabel: Record<VenueType, string> = {
  journal: 'Journal',
  conference: 'Conference',
  preprint: 'Preprint',
};

export function getPapers(): Paper[] {
  return [...papers].sort((a, b) => b.date.localeCompare(a.date));
}

export function getPaper(slug: string): Paper | undefined {
  return papers.find((p) => p.slug === slug);
}

export function getNeighbours(slug: string): { newer?: Paper; older?: Paper } {
  const list = getPapers();
  const i = list.findIndex((p) => p.slug === slug);
  return { newer: i > 0 ? list[i - 1] : undefined, older: i + 1 < list.length ? list[i + 1] : undefined };
}

export function paperYear(paper: Paper) {
  return paper.date.slice(0, 4);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

import type { Paper } from '@/lib/content';

/* Citation formats generated from the same data that renders the page, so the
   BibTeX a reader copies can never drift from what the page says. */

const surname = (name: string) => name.trim().split(/\s+/).pop() ?? name;
const given = (name: string) => name.trim().split(/\s+/).slice(0, -1).join(' ');
const initials = (name: string) =>
  given(name)
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => `${n[0].toUpperCase()}.`)
    .join(' ');

const year = (p: Paper) => p.date.slice(0, 4);

/** nartey2026closed: surname, year, first word of the title that is not a stop word. */
export function citeKey(p: Paper) {
  const stop = new Set(['a', 'an', 'the', 'on', 'of', 'for', 'and', 'in', 'to']);
  const word =
    p.title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .find((w) => w && !stop.has(w)) ?? 'paper';
  return `${surname(p.authors[0] ?? "").toLowerCase().replace(/[^a-z]/g, '')}${year(p)}${word}`;
}

/** Escape LaTeX specials. */
const tex = (s: string) =>
  s.replace(/\\/g, '\\textbackslash{}').replace(/([&%$#_{}])/g, '\\$1').replace(/~/g, '\\textasciitilde{}').replace(/\^/g, '\\textasciicircum{}');

/** Brace words with capitals after the first letter (ROS, GNSS, Kalman) so
    BibTeX styles do not lowercase them. */
function protectCaps(title: string) {
  return tex(title)
    .split(' ')
    .map((w, i) => (/[A-Z]/.test(w.slice(1)) || (i > 0 && /^[A-Z]/.test(w)) ? `{${w}}` : w))
    .join(' ');
}

const bibAuthors = (p: Paper) => p.authors.map((a) => `${surname(a)}, ${given(a)}`.replace(/, $/, '')).join(' and ');

export function toBibTeX(p: Paper) {
  const rows: [string, string | undefined][] = [
    ['author', bibAuthors(p)],
    ['title', protectCaps(p.title)],
  ];

  let type = 'article';
  if (p.status === 'under-review') {
    type = 'unpublished';
    rows.push(['note', 'Manuscript under review']);
  } else if (p.venueType === 'journal') {
    rows.push(['journal', tex(p.venue)]);
  } else if (p.venueType === 'conference') {
    type = 'inproceedings';
    rows.push(['booktitle', tex(p.venue)]);
  } else {
    type = 'misc';
    if (p.arxiv) {
      rows.push(['eprint', p.arxiv], ['archivePrefix', 'arXiv']);
    } else {
      rows.push(['howpublished', 'Preprint']);
    }
  }

  rows.push(
    ['year', year(p)],
    ['volume', p.volume],
    ['number', p.issue],
    ['pages', p.pages?.replace(/[–—-]/, '--')],
    ['doi', p.doi],
  );

  const body = rows
    .filter((r): r is [string, string] => Boolean(r[1]))
    .map(([k, v]) => `  ${k.padEnd(13)}= {${v}}`)
    .join(',\n');
  return `@${type}{${citeKey(p)},\n${body}\n}`;
}

export function toAPA(p: Paper) {
  const names = p.authors.map((a) => `${surname(a)}, ${initials(a)}`.replace(/, $/, ''));
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]}`;
  const where =
    p.status === 'under-review'
      ? 'Manuscript under review.'
      : p.venueType === 'journal'
      ? `${p.venue}${p.volume ? `, ${p.volume}` : ''}${p.issue ? `(${p.issue})` : ''}${p.pages ? `, ${p.pages}` : ''}.`
      : p.venueType === 'conference'
        ? `In ${p.venue}${p.pages ? ` (pp. ${p.pages})` : ''}.`
        : p.arxiv
          ? `arXiv:${p.arxiv}.`
          : 'Preprint.';
  const link = p.doi ? ` https://doi.org/${p.doi}` : '';
  return `${list} (${year(p)}). ${p.title}. ${where}${link}`;
}

export function toIEEE(p: Paper) {
  const names = p.authors.map((a) => `${initials(a)} ${surname(a)}`.trim());
  const list =
    names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  const where =
    p.status === 'under-review'
      ? `unpublished manuscript, ${year(p)}`
      : p.venueType === 'journal'
      ? `${p.venue}${p.volume ? `, vol. ${p.volume}` : ''}${p.issue ? `, no. ${p.issue}` : ''}${p.pages ? `, pp. ${p.pages}` : ''}, ${year(p)}`
      : p.venueType === 'conference'
        ? `in ${p.venue}, ${year(p)}${p.pages ? `, pp. ${p.pages}` : ''}`
        : `${p.arxiv ? `arXiv:${p.arxiv}` : 'preprint'}, ${year(p)}`;
  return `${list}, “${p.title},” ${where}${p.doi ? `, doi: ${p.doi}` : ''}.`;
}

/** Every paper in one .bib file, for app/papers.bib/route.ts. */
export function toBibFile(list: Paper[]) {
  if (!list.length) return '% No papers have been published yet.\n';
  return list.map(toBibTeX).join('\n\n') + '\n';
}

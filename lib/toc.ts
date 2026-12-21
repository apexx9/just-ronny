/* Finds the h2/h3 headings in a post's HTML, makes sure each has an id,
   and returns the list for the section menu beside the post. */
export type TocItem = { id: string; text: string; level: 2 | 3 };

const slug = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&[a-z#0-9]+;/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();

export function withToc(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  // Only top-level headings: ones inside callouts and toggles are part of
  // their block, not sections of the post.
  const out = html.replace(
    /<h([23])((?:\s+[a-z-]+="[^"]*")*)>([\s\S]*?)<\/h\1>/g,
    (m, lvl: string, attrs: string, inner: string, offset: number) => {
      const before = html.slice(0, offset);
      const open = (before.match(/<(div|details|aside)\b/g) || []).length;
      const close = (before.match(/<\/(div|details|aside)>/g) || []).length;
      if (open > close) return m;
      const label = text(inner);
      if (!label) return m;
      let id = attrs.match(/\bid="([^"]+)"/)?.[1] || slug(label) || `section-${toc.length + 1}`;
      while (used.has(id)) id = `${id}-${toc.length + 1}`;
      used.add(id);
      toc.push({ id, text: label, level: Number(lvl) as 2 | 3 });
      const rest = attrs.replace(/\s+id="[^"]*"/, "");
      return `<h${lvl} id="${id}"${rest}>${inner}</h${lvl}>`;
    },
  );
  return { html: out, toc };
}

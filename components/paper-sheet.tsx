import { SELF, paperYear, type Paper } from '@/lib/content';
import { Authors, Ink, Stamp, TitleMark } from './paper-parts';

/* The first page of a paper, shown on the dark desk while a row is hovered.
   Decorative: the row link carries the real content, so this is aria-hidden. */
export function PaperSheet({ paper, active }: { paper: Paper; active: boolean }) {
  const detail = [paper.volume && `Vol. ${paper.volume}`, paper.pages && `pp. ${paper.pages}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <article className="paper-sheet" data-active={active} aria-hidden="true">
      <div className="paper-sheet-top">
        <span>{paper.venue}</span>
        <span>{paperYear(paper)}</span>
      </div>
      <h3 className="paper-sheet-title">
        <TitleMark title={paper.title} highlight={paper.highlight} />
      </h3>
      <p className="paper-sheet-authors">
        <Authors authors={paper.authors} self={SELF} />
      </p>
      <p className="paper-sheet-abstract">
        <Ink text={paper.abstract} mark={paper.mark} />
      </p>
      <div className="paper-sheet-foot">
        <span>{detail}</span>
        <Stamp status={paper.status} />
      </div>
    </article>
  );
}

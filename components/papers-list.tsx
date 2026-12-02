'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { paperYear, statusLabel, typeLabel, type Paper, type VenueType } from '@/lib/content';
import { PaperSheet } from './paper-sheet';

type Filter = 'all' | VenueType;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/* The list of papers. On a device with a mouse, hovering a row lays the first
   page of that paper on the desk beside the cursor. The sheet eases after the
   pointer and leans into the movement. The animation loop only runs while the
   sheet is still travelling; at rest it costs nothing. Touch devices and
   keyboards get the same links without the floating sheet. */
export function PapersList({
  papers,
  filterable = false,
}: {
  papers: Paper[];
  filterable?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const motion = useRef({ tx: 0, ty: 0, x: 0, y: 0, rot: 0, last: 0, raf: 0, open: false });
  const pointer = useRef({ x: 0, y: 0 });
  const tickRef = useRef<(now: number) => void>(() => {});

  const visible = useMemo(
    () => papers.filter((p) => filter === 'all' || p.venueType === filter),
    [papers, filter],
  );

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: papers.length, journal: 0, conference: 0, preprint: 0 };
    papers.forEach((p) => (c[p.venueType] += 1));
    return c;
  }, [papers]);

  /* ---- the sheet follows the pointer ---- */

  const tick = useCallback((now: number) => {
    const el = floatRef.current;
    const s = motion.current;
    if (!el) return;
    const dt = Math.min(0.05, (now - s.last) / 1000 || 0.016);
    s.last = now;
    const dx = s.tx - s.x;
    const dy = s.ty - s.y;
    const k = 1 - Math.exp(-dt * 15);
    s.x += dx * k;
    s.y += dy * k;
    s.rot += (clamp(dx * 0.045, -7, 7) - s.rot) * (1 - Math.exp(-dt * 9));
    el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
    el.style.setProperty('--rot', `${s.rot.toFixed(2)}deg`);
    if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1 && Math.abs(s.rot) < 0.05) {
      s.raf = 0;
      return;
    }
    s.raf = requestAnimationFrame((now) => tickRef.current(now));
  }, []);

  useEffect(() => {
    tickRef.current = tick;
  }, [tick]);

  const wake = useCallback(() => {
    const s = motion.current;
    if (!s.raf) {
      s.last = performance.now();
      s.raf = requestAnimationFrame(tick);
    }
  }, [tick]);

  /* Where the sheet goes for a given pointer position (viewport coordinates). */
  const place = useCallback(
    (clientX: number, clientY: number, snap = false) => {
      const list = listRef.current;
      const el = floatRef.current;
      if (!list || !el) return;
      pointer.current = { x: clientX, y: clientY };
      const r = list.getBoundingClientRect();
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      let left = clientX + 40;
      if (left + w > window.innerWidth - 16) left = clientX - w - 40;
      const top = clamp(clientY - h * 0.45, 16, Math.max(16, window.innerHeight - h - 16));
      const s = motion.current;
      s.tx = left - r.left;
      s.ty = top - r.top;
      if (snap) {
        s.x = s.tx;
        s.y = s.ty;
      }
      wake();
    },
    [wake],
  );

  const openAt = (slug: string, x: number, y: number) => {
    const s = motion.current;
    const snap = !s.open;
    s.open = true;
    setActive(slug);
    place(x, y, snap);
  };

  const close = () => {
    motion.current.open = false;
    setActive(null);
  };

  /* The page scrolls under a still pointer: re-place the sheet. */
  useEffect(() => {
    if (!active) return;
    const onScroll = () => place(pointer.current.x, pointer.current.y);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [active, place]);

  useEffect(() => () => cancelAnimationFrame(motion.current.raf), []);

  /* ---- rows draw in as they scroll into view ---- */

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = Array.from(list.querySelectorAll<HTMLElement>('.papers-row'));
    const vh = window.innerHeight;
    // Rows already on screen are shown at once, so enabling the effect never flashes them.
    rows.forEach((row) => {
      if (row.getBoundingClientRect().top < vh * 0.92) row.dataset.in = '';
    });
    list.dataset.js = '';
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = '';
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    rows.forEach((row) => !('in' in row.dataset) && io.observe(row));
    return () => io.disconnect();
  }, [visible]);

  return (
    <div className="papers-listwrap">
      {filterable ? (
        <div className="papers-filters" role="group" aria-label="Filter papers by type">
          {(['all', 'journal', 'conference', 'preprint'] as Filter[])
            .filter((f) => counts[f] > 0)
            .map((f) => (
              <button
                key={f}
                type="button"
                className="papers-filter"
                aria-pressed={filter === f}
                onClick={() => {
                  close();
                  setFilter(f);
                }}
              >
                {f === 'all' ? 'All' : typeLabel[f]}
                <span className="papers-filter-count">{counts[f]}</span>
              </button>
            ))}
        </div>
      ) : null}

      <div
        className="papers-list"
        ref={listRef}
        onPointerLeave={close}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) close();
        }}
      >
        <ol className="papers-rows">
          {visible.map((paper, i) => (
            <li className="papers-row" style={{ '--i': i } as CSSProperties} key={paper.slug}>
              <Link
                href={`/papers/${paper.slug}`}
                className="papers-row-link"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'touch') return;
                  openAt(paper.slug, e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (e.pointerType === 'touch') return;
                  place(e.clientX, e.clientY);
                }}
                onFocus={(e) => {
                  if (!e.currentTarget.matches(':focus-visible')) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  openAt(paper.slug, r.left + r.width * 0.52, r.top + r.height / 2);
                }}
              >
                <span className="papers-row-meta">
                  <span className="papers-year">{paperYear(paper)}</span>
                  <span className="papers-type">{typeLabel[paper.venueType]}</span>
                </span>
                <span className="papers-row-main">
                  <span className="papers-row-title">{paper.title}</span>
                  <span className="papers-row-venue">{paper.venue}</span>
                </span>
                <span className="papers-row-status" data-status={paper.status}>
                  <i aria-hidden="true" />
                  {statusLabel[paper.status]}
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="papers-float" ref={floatRef} data-open={active !== null} aria-hidden="true">
          <div className="papers-float-tilt">
            <div className="papers-sheets">
              {visible.map((paper) => (
                <PaperSheet paper={paper} active={active === paper.slug} key={paper.slug} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/toc";

/* The list of sections beside a post. The section being read is marked,
   and it updates as you scroll. On narrow screens it folds into
   "On this page" above the post. */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((e): e is HTMLElement => Boolean(e));
    if (!els.length) return;
    // A heading counts as "current" once it passes 30% down the screen.
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
      }
      setActive(current);
    };
    const first = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  const list = (
    <ol>
      {items.map((i) => (
        <li key={i.id} data-level={i.level}>
          <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}>
            {i.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav className="toc" aria-label="Sections">
        <div className="toc-inner">{list}</div>
      </nav>
      <details className="toc-fold">
        <summary>On this page</summary>
        <nav aria-label="Sections">{list}</nav>
      </details>
    </>
  );
}

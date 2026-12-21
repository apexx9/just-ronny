"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import type { BlogPost } from "@/lib/notion";
import { PostRow, SectionHead } from "./lists";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/* Notes grouped by year, with topic filters built from the Notion tags. */
export function PostIndex({ posts }: { posts: BlogPost[] }) {
  const reduce = useReducedMotion();
  const topics = useMemo(() => {
    const count = new Map<string, number>();
    posts.forEach((p) => p.tags.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, [posts]);
  const [topic, setTopic] = useState<string | null>(null);

  const shown = topic ? posts.filter((p) => p.tags.includes(topic)) : posts;
  const years = shown.reduce<Record<string, BlogPost[]>>((acc, p) => {
    const y = p.date ? p.date.slice(0, 4) : "Drafts";
    (acc[y] ||= []).push(p);
    return acc;
  }, {});

  return (
    <LayoutGroup>
      {topics.length > 1 && (
        <div className="topics" role="group" aria-label="Filter by topic">
          {[null, ...topics].map((t) => {
            const on = topic === t;
            return (
              <button
                key={t ?? "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setTopic(t)}
              >
                {on && (
                  <motion.span
                    layoutId="topic-pill"
                    className="topic-pill"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  />
                )}
                <span>{t ?? "All"}</span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="popLayout" initial={false}>
        {Object.entries(years)
          .sort(([a], [b]) => b.localeCompare(a))
          .map(([year, list]) => (
            <motion.section
              key={year}
              layout={!reduce}
              className="sec"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <SectionHead title={year} count={list.length} />
              <ul className="list">
                <AnimatePresence mode="popLayout" initial={false}>
                  {list.map((post) => (
                    <motion.li
                      key={post.slug}
                      layout={!reduce}
                      initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <PostRow post={post} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </motion.section>
          ))}
      </AnimatePresence>
    </LayoutGroup>
  );
}

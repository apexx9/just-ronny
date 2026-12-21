import Link from "next/link";
import { ViewTransition } from "react";
import type { BlogPost } from "@/lib/notion";
import type { WorkItem } from "@/lib/data";
import { formatMonth, minutes } from "@/lib/format";
import { AppIcon, projectTileKey, tagTileKey } from "./app-icon";

/* The icon and the title carry a name, so on the next page the same icon
   (or title) moves into place instead of being swapped. */
export function Morph({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}

export function ProjectRow({ p, showStatus = true }: { p: WorkItem; showStatus?: boolean }) {
  return (
      <Link className="it" href={`/work/${p.slug}`} transitionTypes={["nav-forward"]}>
        <Morph name={`icon-${p.slug}`}>
          <AppIcon name={p.name} tile={projectTileKey(p.slug)} className="it-ico" />
        </Morph>
        <span className="it-text">
          <b>{p.name}</b>
          <small>{p.summary}</small>
        </span>
        {showStatus && p.status && <span className="it-meta">{p.status}</span>}
      </Link>
  );
}

export function PostRow({ post }: { post: BlogPost }) {
  const topic = post.tags[0];
  return (
      <Link className="it" href={`/blog/${post.slug}`} transitionTypes={["nav-forward"]}>
        <AppIcon name={post.title} tile={tagTileKey(post.tags)} className="it-ico" />
        <span className="it-text">
          <Morph name={`post-${post.slug}`}>
            <b>{post.title}</b>
          </Morph>
          <small>
            {topic ? `${topic}, ` : ""}
            {minutes(post.readingTime)}
          </small>
        </span>
        <time className="it-meta" dateTime={post.date}>
          {formatMonth(post.date)}
        </time>
      </Link>
  );
}

export function SectionHead({
  title,
  href,
  linkLabel,
  count,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  count?: number;
}) {
  return (
    <div className="sh">
      <h2>{title}</h2>
      {href ? <Link href={href}>{linkLabel}</Link> : count !== undefined && <span>{count}</span>}
    </div>
  );
}

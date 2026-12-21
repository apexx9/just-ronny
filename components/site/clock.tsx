"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/lib/content";

const fmt = () =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: site.timeZone,
  }).format(new Date());

const everyMinute = (cb: () => void) => {
  const t = setInterval(cb, 20_000);
  return () => clearInterval(t);
};
const never = () => () => {};

/* Local time in Accra, so visitors know when a reply is likely. Rendered
   only in the browser (the server has no "now" worth showing). */
export function Clock() {
  const now = useSyncExternalStore(everyMinute, fmt, () => null);
  return (
    <span className="clock">
      {site.location}
      {now && (
        <>
          , <time>{now}</time>
        </>
      )}
    </span>
  );
}

export function Year() {
  const year = useSyncExternalStore(never, () => new Date().getFullYear(), () => null);
  return <span>{year}</span>;
}

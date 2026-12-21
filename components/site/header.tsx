"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Mark } from "./mark";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/work", label: "Work" },
  { href: "/blog", label: "Writing" },
  { href: "/contact", label: "Contact" },
];

const EASE = [0.2, 0.8, 0.2, 1] as const;

const isActive = (path: string, href: string) =>
  path === href || path.startsWith(`${href}/`);

export function Header({ counts }: { counts: { work: number; blog: number } }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  const reduce = useReducedMotion();

  // Close the menu whenever the route changes.
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(false);
  }

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="hd" style={{ viewTransitionName: "site-header" }}>
        <Link href="/" className="logo" aria-label="Aaron Nartey, home">
          <Mark />
        </Link>

        <nav className="nav" aria-label="Main">
          {LINKS.map((l) => {
            const active = isActive(path, l.href);
            return (
              <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}>
                {active && (
                  <motion.span
                    layoutId="nav-dot"
                    className="nav-dot"
                    transition={{ type: "spring", stiffness: 520, damping: 38 }}
                  />
                )}
                {l.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className={`mb ${open ? "is-open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="menu-sheet"
          onClick={() => setOpen((o) => !o)}
        >
          <i />
          <i />
          <i />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-sheet"
            className="sheet"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <nav aria-label="Menu">
              {[{ href: "/", label: "Home" }, ...LINKS].map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, y: 28, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.12 + i * 0.05 }}
                >
                  <Link
                    href={l.href}
                    aria-current={path === l.href ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {l.label}
                    {l.href === "/work" && <small>{counts.work}</small>}
                    {l.href === "/blog" && counts.blog > 0 && <small>{counts.blog}</small>}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.45 } }}
              exit={{ opacity: 0 }}
            >
              Accra, Ghana
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* Shown while the pathname is unknown during prerendering. */
export function HeaderFallback() {
  return (
    <header className="hd">
      <Link href="/" className="logo" aria-label="Aaron Nartey, home">
        <Mark />
      </Link>
      <nav className="nav" aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </nav>
      <span className="mb" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </header>
  );
}

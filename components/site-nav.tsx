"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { site } from "@/lib/site";
import { navItems } from "@/utils/utils";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

const MENU_ID = "site-menu-panel";

export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function closeMenu() {
    setOpen(false);
    window.setTimeout(() => toggleRef.current?.focus(), 0);
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) closeMenu();
  }

  return (
    <div className="site-nav-shell">
      <button
        ref={toggleRef}
        className="site-menu-toggle"
        type="button"
        aria-expanded={open}
        aria-controls={MENU_ID}
        aria-label={open ? "Close menu" : "Open menu"}
        data-open={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="site-menu-icon" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>

      <div className="site-menu" data-open={open} aria-hidden={!open}>
        <div
          className="site-menu-backdrop"
          aria-hidden="true"
          onClick={closeOnBackdrop}
        />
        <aside
          className="site-menu-panel"
          id={MENU_ID}
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <div className="site-menu-top">
            <p className="site-menu-kicker">Index</p>
            <button
              ref={closeRef}
              className="site-menu-close"
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
            >
              <span>Close</span>
              <span className="site-menu-close-icon" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>

          <nav className="site-menu-nav" aria-label="Main navigation">
            <ul className="site-menu-list">
              {navItems.map((item, index) => (
                <li
                  key={item.id}
                  style={{ "--i": index } as CSSProperties}
                >
                  <Link
                    href={item.url}
                    className="site-menu-link"
                    aria-current={
                      isActive(pathname, item.url) ? "page" : undefined
                    }
                    onClick={() => setOpen(false)}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-menu-meta">
            <div className="site-menu-meta-block">
              <p className="site-menu-label">Get in touch</p>
              <a className="site-menu-email" href={site.contactHref}>
                {site.email}
              </a>
              <p className="site-menu-location">
                {site.location} <span aria-hidden="true">/</span>{" "}
                {site.availability}
              </p>
            </div>

            <div className="site-menu-meta-block">
              <p className="site-menu-label">Elsewhere</p>
              <ul className="site-menu-socials">
                {site.socials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="site-menu-foot">
            <span>{site.name}</span>
            <span>Software, electronics, and the spaces between.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "@/components/theme-provider";

/* One small button: a sun in light mode, a moon in dark. Pressing it shows
   the other theme, spreading out in a circle from the button.

   Two states are enough: the site follows the system until the button is
   pressed, and pressing it back to what the system wants returns it to
   following the system, so nobody gets stuck on a choice. */
/* False on the server and during hydration, true after. The server can't
   know the saved theme, so the button shows the theme only once mounted;
   otherwise its labels wouldn't match the server's HTML. */
const noop = () => () => {};
const useMounted = () =>
  useSyncExternalStore(noop, () => true, () => false);

export function ThemeSwitch() {
  const { theme, resolved, setTheme } = useTheme();
  const mounted = useMounted();
  const dark = mounted && resolved === "dark";
  const next = dark ? "light" : "dark";

  const flip = (event: React.MouseEvent<HTMLButtonElement>) => {
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const value = next === (systemDark ? "dark" : "light") ? "system" : next;
    const root = document.documentElement;

    const apply = () => {
      flushSync(() => setTheme(value, { fade: false }));
      // Apply now, so the transition captures the finished theme.
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !document.startViewTransition) {
      setTheme(value);
      return;
    }

    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    root.classList.add("theme-vt");
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 560, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
    vt.finished.finally(() => root.classList.remove("theme-vt"));
  };

  return (
    <button
      type="button"
      className="tswitch"
      data-dark={dark}
      onClick={flip}
      aria-label={`Switch to ${next} theme`}
      title={
        mounted
          ? `${dark ? "Dark" : "Light"} theme${theme === "system" ? ", following your device" : ""}. Switch to ${next}.`
          : "Switch theme"
      }
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="tswitch-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className="tswitch-bite" cx="17" cy="7" r="6" fill="#000" />
        </mask>
        <circle className="tswitch-body" cx="12" cy="12" r="5" mask="url(#tswitch-moon)" />
        <g className="tswitch-rays">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2.2" x2="12" y2="4.2" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}

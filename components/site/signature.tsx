"use client";

import { useEffect, useRef, useState } from "react";
import { SIG_H, SIG_W, STROKES, STROKE_LEN } from "@/lib/signature-path";

/* Drawn like a pen, left to right, easing in and out like a hand. */
const OVERLAP = 0.9;
const timing = (() => {
  let t = 0;
  return STROKE_LEN.map((len) => {
    const duration = 0.4 + len / 130;
    const delay = t;
    t += duration * OVERLAP;
    return { duration, delay };
  });
})();

export function Signature({
  className,
  delay = 0,
  weight = 1.6,
  label = "Aaron Nartey’s signature",
}: {
  /** Line weight in the 120-wide drawing, as in the first preview. */
  weight?: number;
  className?: string;
  /** Seconds to wait after it scrolls into view. */
  delay?: number;
  label?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${SIG_W} ${SIG_H}`}
      className={`sig ${drawn ? "is-drawn" : ""} ${className ?? ""}`}
      role="img"
      aria-label={label}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={weight}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {STROKES.map((d, i) => (
          <path
            key={i}
            d={d}
            pathLength={1}
            className="sig-pen"
            style={{
              transitionDuration: `${timing[i].duration}s`,
              transitionDelay: `${delay + timing[i].delay}s`,
            }}
          />
        ))}
      </g>
    </svg>
  );
}

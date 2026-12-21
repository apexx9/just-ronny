"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

export function CopyLink() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? "Link copied" : "Copy link"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* Clipboard blocked: nothing to show. */
        }
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={copied ? "ok" : "link"}
          viewBox="0 0 16 16"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {copied ? (
            <path d="M3.5 8.5l3 3 6-7" />
          ) : (
            <path d="M7 9a3 3 0 004 0l2-2a3 3 0 00-4-4l-1 1M9 7a3 3 0 00-4 0L3 9a3 3 0 004 4l1-1" />
          )}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
}

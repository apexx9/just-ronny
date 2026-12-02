'use client';

import { useEffect, useRef, useState } from 'react';

type Format = { id: string; label: string; text: string };

/* BibTeX, APA and IEEE for one paper, with a copy button. The text is built on
   the server from the paper's data (utils/bibtex.ts). */
export function CiteBlock({ formats }: { formats: Format[] }) {
  const [id, setId] = useState(formats[0].id);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const current = formats.find((f) => f.id === id) ?? formats[0];

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(current.text);
    } catch {
      // Clipboard API blocked (older browsers, insecure origin): select-and-copy fallback.
      const ta = document.createElement('textarea');
      ta.value = current.text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div>
      <div className="paper-cite-tabs" role="tablist" aria-label="Citation format">
        {formats.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            id={`cite-tab-${f.id}`}
            aria-selected={f.id === id}
            aria-controls="cite-panel"
            className="paper-cite-tab"
            onClick={() => {
              setId(f.id);
              setCopied(false);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="paper-cite-box" role="tabpanel" id="cite-panel" aria-labelledby={`cite-tab-${id}`}>
        <pre className="paper-cite-text">{current.text}</pre>
        <button type="button" className="paper-copy" data-copied={copied} onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
        <span className="sr-only" role="status" aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {copied ? `${current.label} citation copied` : ''}
        </span>
      </div>
    </div>
  );
}

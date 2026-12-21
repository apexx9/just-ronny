import { ViewTransition, type ReactNode } from "react";

/* Every page sits in one of these so route changes crossfade: the old page
   leaves fast, the new one rises in a little later (see globals.css). The
   header and footer stay put. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <main id="main" className={`page ${className ?? ""}`}>
        {children}
      </main>
    </ViewTransition>
  );
}

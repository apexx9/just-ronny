import Link from "next/link";

export default function NotFound() {
  return (
    <main className="projects-page">
      <section className="projects-section not-found">
        <div className="projects-container">
          <p className="projects-eyebrow">404</p>
          <h1>That page is not here.</h1>
          <p className="not-found-copy">
            The link may be old, or the page may have moved. The work, writing
            and papers are still where you left them.
          </p>
          <div className="not-found-links">
            <Link href="/">Back home</Link>
            <Link href="/projects">View work</Link>
            <Link href="/writing">Read writing</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

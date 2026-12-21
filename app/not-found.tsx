import Link from "next/link";
import { Page } from "@/components/site/page";

export default function NotFound() {
  return (
    <Page className="prose-page">
      <section className="col about lost">
        <p className="lost-code" aria-hidden="true">404</p>
        <p>This page isn’t here. It may have moved, or the link has a typo.</p>
        <div className="links">
          <Link href="/">Home</Link>
          <Link href="/work">Work</Link>
          <Link href="/blog">Writing</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </section>
    </Page>
  );
}

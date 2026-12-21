import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";
import { Page } from "@/components/site/page";
import { site } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description:
    "Send Aaron Nartey a message about research, hardware, a project you want help with, or something he wrote.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <Page className="prose-page">
      <section className="col about">
        <h1 className="sr-only">Contact Aaron Nartey</h1>
        <p>Say hello</p>
        <p>
          Research, hardware, a project you want help with, or just a question about
          something I wrote. Messages come straight to my inbox, and I reply from{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
        <ContactForm />
      </section>
    </Page>
  );
}

import type { Metadata } from "next";
import { site } from "@/lib/content";
import { siteUrl } from "@/lib/site-url";

/* Everything search engines and link previews read, in one place. */

export const RSS_PATH = "/blog/rss.xml";
export const abs = (path: string) => new URL(path, siteUrl).toString();

/* Metadata for one page. Each page sets its own title, description,
   canonical address and preview text, so a shared link to /about never
   shows the home page's title. `image` is the page's share card. */
export function pageMeta({
  title,
  description,
  path,
  type = "website",
  image = "/opengraph-image",
  extra,
}: {
  title?: string;
  description: string;
  path: string;
  type?: "website" | "article";
  /** The share card for this page. */
  image?: string;
  extra?: Partial<NonNullable<Metadata["openGraph"]>>;
}): Metadata {
  const full = title ? `${title} | ${site.name}` : `${site.name} | Mechatronics engineer`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: path,
      types: { "application/rss+xml": [{ url: RSS_PATH, title: `${site.name}: writing` }] },
    },
    openGraph: {
      type,
      url: path,
      siteName: site.name,
      locale: "en_GH",
      title: full,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: `${site.name}, mechatronics engineer` }],
      ...extra,
    } as Metadata["openGraph"],
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
  };
}

const person = {
  "@type": "Person",
  "@id": `${siteUrl}/#person`,
  name: site.name,
  alternateName: "Aaron Narwortey Nartey",
  url: siteUrl,
  image: abs("/images/avatar/avatar-sun.png"),
  jobTitle: "Mechatronics engineer",
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Accra", addressCountry: "GH" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Kwame Nkrumah University of Science and Technology" },
  worksFor: { "@type": "Organization", name: "AgriTel Farming Solutions", url: "https://agritelghana.com" },
  knowsAbout: ["Mechatronics", "Embedded systems", "Robotics", "Drones", "Power electronics", "Firmware", "Rust"],
  sameAs: site.socials.map((s) => s.href),
};

export const personRef = { "@id": `${siteUrl}/#person` };

export const homeGraph = () => ({
  "@context": "https://schema.org",
  "@graph": [
    person,
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: site.name,
      inLanguage: "en",
      publisher: personRef,
    },
    {
      "@type": "ProfilePage",
      url: siteUrl,
      name: `${site.name} | Mechatronics engineer`,
      mainEntity: personRef,
    },
  ],
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
});

/* Renders structured data. `<` is escaped so text from Notion can't close
   the script tag. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

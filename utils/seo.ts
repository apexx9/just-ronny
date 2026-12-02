import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const siteUrl = siteConfig.url;
export const siteName = siteConfig.name;
export const siteDescription = siteConfig.description;

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: "technology",
  keywords: siteConfig.keywords,
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName,
    locale: siteConfig.locale,
    title: siteConfig.title,
    description: siteDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteDescription,
  },
};

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  image?: string | null;
  other?: NonNullable<Metadata["other"]>;
};

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  image = path === "/" ? "/opengraph-image" : `${path}/opengraph-image`,
  other,
}: PageMetadataOptions): Metadata {
  const shareTitle = `${title} | ${siteName}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(other ? { other } : {}),
    openGraph: {
      type,
      siteName,
      locale: siteConfig.locale,
      title: shareTitle,
      description,
      url: path,
      ...(image
        ? { images: [{ url: image, width: 1200, height: 630, alt: shareTitle }] }
        : {}),
      ...(type === "article" && publishedTime
        ? { publishedTime, authors: [siteName] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

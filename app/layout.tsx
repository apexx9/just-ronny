// app/layout.tsx
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Header, HeaderFallback } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { allPosts, allProjects } from "@/lib/data";
import { siteUrl } from "@/lib/site-url";

/* ------------------------------------------------------------------ */
/*  Fonts                                                             */
/* ------------------------------------------------------------------ */

/* DM Sans, variable in weight and optical size, self-hosted. */
const sans = localFont({
  src: "../public/fonts/dm-sans-variable.woff2",
  variable: "--font-sans",
  weight: "100 1000",
  display: "swap",
  preload: true,
});

/* ------------------------------------------------------------------ */
/*  Site config                                                       */
/* ------------------------------------------------------------------ */


const siteConfig = {
  name: "Aaron Nartey",
  title: "Aaron Nartey | Mechatronics engineer",
  description:
    "Aaron Nartey, a mechatronics engineer in Accra, Ghana. Sensors, robots and things that fly: electronics, power, firmware and the software around them.",
  url: siteUrl,
  email: "aaronnartey001@gmail.com",
  locale: "en_GH",
  keywords: [
    "Aaron Nartey",
    "Aaron Narwortey Nartey",
    "Ronny",
    "Mechatronics engineer",
    "Hardware",
    "Embedded systems",
    "Robotics",
    "Drones",
    "Rust",
    "KNUST",
    "Ghana",
    "Accra",
  ],
};

/* ------------------------------------------------------------------ */
/*  Metadata                                                          */
/* ------------------------------------------------------------------ */

/* Browsers keep favicons for weeks and ignore normal cache rules, so a new
   icon under the same file name keeps showing the old one. Bump this number
   whenever an icon changes and every browser fetches it fresh. */
const ICON_VERSION = 5;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),

  applicationName: siteConfig.name,
  title: {
    default: siteConfig.title,
    template: "%s | Aaron Nartey",
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,

  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "technology",


  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Aaron Nartey, mechatronics engineer",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/opengraph-image"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  icons: {
    icon: [
      { url: `/favicon.svg?v=${ICON_VERSION}`, type: "image/svg+xml" },
      { url: `/favicon-light-v4.png?v=${ICON_VERSION}`, media: "(prefers-color-scheme: light)" },
      { url: `/favicon-dark-v4.png?v=${ICON_VERSION}`, media: "(prefers-color-scheme: dark)" },
      { url: `/favicon.ico?v=${ICON_VERSION}` },
    ],
    shortcut: `/favicon.ico?v=${ICON_VERSION}`,
    apple: `/apple-icon.png?v=${ICON_VERSION}`,
  },

  manifest: `/manifest.webmanifest?v=${ICON_VERSION}`,

  // Search Console: set GOOGLE_SITE_VERIFICATION (and BING_SITE_VERIFICATION)
  // to the code each one gives you.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
  },

  referrer: "origin-when-cross-origin",
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },

  other: {
    "color-scheme": "light dark",
    "contact:email": siteConfig.email,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f7" },
    { media: "(prefers-color-scheme: dark)", color: "#151515" },
  ],
};

/* Runs before first paint so <html> already carries the right theme class.
   Without this the app flashes light for a frame on every dark-mode load. */
const themeInitScript = `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

/* ------------------------------------------------------------------ */
/*  Root layout                                                       */
/* ------------------------------------------------------------------ */

/* The header and footer read from Notion (cached). They sit in their own
   Suspense boundaries so the layout itself never waits on data, and pages
   can still be prerendered. */
async function SiteHeader() {
  const [projects, posts] = await Promise.all([allProjects(), allPosts()]);
  return <Header counts={{ work: projects.length, blog: posts.length }} />;
}

async function SiteFooter() {
  const projects = await allProjects();
  return <Footer projects={projects.map((p) => ({ slug: p.slug, name: p.name }))} />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={sans.variable}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <ThemeProvider defaultTheme="system" storageKey="theme">
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Suspense fallback={<HeaderFallback />}>
            <SiteHeader />
          </Suspense>
          {children}
          <Suspense fallback={<Footer projects={[]} />}>
            <SiteFooter />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}

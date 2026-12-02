import localFont from "next/font/local";
import "./globals.css";

import Header from "@/components/header";
import Footer from "@/components/footer";
import SiteJsonLd from "@/components/site-json-ld";
import { rootMetadata } from "@/utils/seo";

const geistSans = localFont({
  src: [
    {
      path: "../assets/fonts/geist-latin-400-normal.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "../assets/fonts/geist-latin-700-normal.woff",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-geist-sans",
  display: "swap",
});

const hand = localFont({
  src: "../assets/fonts/caveat-latin-700-normal.woff",
  weight: "700",
  style: "normal",
  variable: "--font-hand",
  display: "swap",
});

export const metadata = rootMetadata;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${hand.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        {children}
        <Footer />
        <SiteJsonLd />
      </body>
    </html>
  );
}

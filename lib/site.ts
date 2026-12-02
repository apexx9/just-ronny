const configuredUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://ronny.tech";
const rawUrl = /^https?:\/\//i.test(configuredUrl)
  ? configuredUrl
  : `https://${configuredUrl}`;

export const siteConfig = {
  name: "Aaron Nartey",
  alternateName: "Ronny",
  title: "Aaron Nartey | Software and mechatronics engineer",
  description:
    "Portfolio of Aaron Nartey, a software and mechatronics engineer in Tema, Ghana. Projects, research papers and writing on code, electronics and machines.",
  jobTitle: "Software and mechatronics engineer",
  url: rawUrl.replace(/\/+$/, ""),
  email: "aaronnartey001@gmail.com",
  location: "Tema, Ghana",
  city: "Tema",
  country: "Ghana",
  countryCode: "GH",
  timeZone: "Africa/Accra",
  locale: "en_GH",
  socials: [
    { id: "github", label: "GitHub", href: "https://github.com/apexx9" },
    {
      id: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/__aaro.nn",
    },
  ],
  keywords: [
    "Aaron Nartey",
    "Ronny",
    "Software Engineer",
    "Software Developer",
    "Mechatronics Engineer",
    "Embedded Systems",
    "Automation",
    "IoT",
    "Next.js",
    "TypeScript",
    "Ghana",
    "Tema",
  ],
  knowsAbout: [
    "Software engineering",
    "Mechatronics",
    "Embedded systems",
    "Automation",
    "Internet of Things",
    "Next.js",
    "TypeScript",
  ],
};

export const site = {
  name: siteConfig.name,
  role: siteConfig.jobTitle,
  location: siteConfig.location,
  timeZone: siteConfig.timeZone,
  email: siteConfig.email,
  contactHref: `mailto:${siteConfig.email}`,
  availability: "Available for new projects",
  socials: siteConfig.socials,
  services: [
    "Web software",
    "Embedded systems",
    "Mechatronics",
    "Automation & IoT",
  ],
  about: {
    paragraphs: [
      "I work across software and hardware: web products, firmware, embedded systems, and the interfaces that connect them.",
      "My work starts with a practical question: can this be simpler, faster, or more useful on a bench and in a browser? That usually means understanding the electronics, the code, and the person using it.",
      "When I am not shipping, I am reading a datasheet, sketching a mechanism, or writing down what I learned.",
    ],
  },
};

export const hostname = (() => {
  try {
    return new URL(siteConfig.url).host;
  } catch {
    return "ronny.tech";
  }
})();

export const personId = `${siteConfig.url}/#person`;
export const websiteId = `${siteConfig.url}/#website`;

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export const personRef = {
  "@type": "Person",
  "@id": personId,
  name: siteConfig.name,
  url: siteConfig.url,
} as const;

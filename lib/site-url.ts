const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://aaronirl.tech";

export const siteUrl = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
export const host = siteUrl.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");

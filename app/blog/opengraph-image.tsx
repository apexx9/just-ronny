import { ogSize, shareImage } from "@/lib/og";

export const alt = "Writing by Aaron Nartey";
export const size = ogSize;
export const contentType = "image/png";

export default function BlogImage() {
  return shareImage({ title: "Notes on what I build, and plenty I haven’t", foot: "Writing", tone: "yellow" });
}

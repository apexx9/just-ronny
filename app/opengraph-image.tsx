import { ogSize, shareImage } from "@/lib/og";

export const alt = "Aaron Nartey, mechatronics engineer and hardware builder.";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return shareImage({ title: "Mechatronics engineer & hardware builder", foot: "Aaron Nartey", tone: "light" });
}

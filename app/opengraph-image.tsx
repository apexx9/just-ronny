import { homeCard, ogSize } from "@/lib/og";

export const alt =
  "Aaron Nartey, software and mechatronics engineer. I build software that moves and the hardware that moves it.";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return homeCard();
}

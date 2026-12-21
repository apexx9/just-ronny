/* Sample notes, shown only in `pnpm dev` while the Notion blog database is
   empty, so the layout can be checked. The live site never shows them: with
   no Notion posts it shows an empty state instead. */

export type Post = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  summary: string;
  readingTime: string;
  content: string;
};

export const posts: Post[] = [
  {
    slug: "learning-rust-by-building-a-drone",
    title: "Learning Rust by building a drone",
    date: "2026-12-10",
    tags: ["Rust"],
    readingTime: "2 min read",
    summary: "Why a crop-scouting quadcopter is a better teacher than another to-do app.",
    content:
      "Tutorials stop being useful the moment you close them. A drone does not: every layer, from motor control to the map a farmer reads, needs the language to be right.\n\nSmall steps first. A command-line tool, then a backend that can receive data, then firmware on an ESP32. Each one is a piece SkyScout needs later.",
  },
  {
    slug: "the-night-the-vein-finder-burnt",
    title: "The night the vein finder burnt",
    date: "2026-11-18",
    tags: ["Hardware"],
    readingTime: "3 min read",
    summary: "Rebuilding a board from scratch a few hours before the presentation.",
    content:
      "A few hours before our final-year presentation the electronics burnt. There was no spare board, so we rebuilt it from scratch, from the power supply up.\n\nPower gets designed first now, and tested on its own before anything expensive is connected to it.",
  },
  {
    slug: "running-on-hills",
    title: "Running on hills",
    date: "2026-11-02",
    tags: ["Life"],
    readingTime: "2 min read",
    summary: "A sample note about something I didn't build.",
    content: "A sample note, to show how writing outside my projects looks in the list.",
  },
  {
    slug: "farm-data-over-sms",
    title: "Farm data over SMS",
    date: "2026-10-12",
    tags: ["IoT"],
    readingTime: "2 min read",
    summary: "Designing for the phone a farmer already has.",
    content:
      "An app assumes a smartphone and data. An SMS assumes almost nothing, which is why AgriTel sends readings that way.",
  },
];

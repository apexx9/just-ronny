export type Project = {
  id: string;
  name: string;
  title: string;
  discipline: string;
  summary: string;
  role: string;
  period: string;
  href: string;
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
    fallbackSrc?: string;
  };
  company?: { label: string; href: string };
  // Rich case-study fields — populated from Notion, optional for local data.
  description?: string;
  overview?: string;
  challenge?: string;
  approach?: string;
  features?: string[];
  techStack?: string[];
  liveUrl?: string;
  githubUrl?: string;
  /** URL segment for /work/[slug]. */
  slug?: string;
  /** Short state shown in lists: "In progress", "Complete"… */
  status?: string;
  /* Longer write-up for the project page. Each part is optional. */
  /** What problem it solves, in plain words. */
  problem?: string;
  /** How it works, as a sequence of steps. */
  how?: string[];
  /** Key results: a big value and what it means. */
  results?: { value: string; label: string }[];
  /** What Aaron did on it. */
  part?: string;
  /** A line under the results, e.g. how they were measured. */
  note?: string;
  gallery?: { src: string; width: number; height: number; alt: string; caption?: string }[];
  /** The write-up from the Notion page body, already rendered. */
  bodyHtml?: string;
  /** Last edit, for the sitemap. */
  updated?: string;
};

export const site = {
  name: "Aaron Nartey",
  location: "Accra, Ghana",
  timeZone: "Africa/Accra",
  role: "Mechatronics engineer",
  headline: ["Mechatronics engineer", "& hardware builder"],
  email: "aaronnartey001@gmail.com",
  contactHref: "mailto:aaronnartey001@gmail.com",
  heroTagline: "Sensors, robots and things that fly.",
  availability: "Building at A9 Labs",
  socials: [
    { id: "github", label: "GitHub", href: "https://github.com/apexx9" },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/aaron-nartey-narwortey/",
    },
    {
      id: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/__aaro.nn",
    },
  ],

  instagram: {
    handle: "@__aaro.nn",
    name: "Aaron 🖤",
    bio: "{gh}{gb} 黑色†",
    href: "https://instagram.com/__aaro.nn",
    avatar: null,
    followers: 1074,
    following: 310,
    posts: 86,
  },
  github: {
    handle: "apexx9",
    href: "https://github.com/apexx9",
  },
  services: [
    "Hardware and power design",
    "Firmware",
    "Robotics",
    "Backend & APIs",
  ],
  about: {
    intro: "Hi, I'm",
    description: "a mechatronics engineer",
    experience:
      "I build the hardware side of things: electronics, power and firmware, and the software that makes the hardware useful.",
  },
};

/* Places I've worked, newest first. Shown on the home page. */
export type Experience = {
  id: string;
  company: string;
  role: string;
  period: string;
  summary: string;
  href?: string;
};

export const experience: Experience[] = [
  {
    id: "a9-labs",
    company: "A9 Labs",
    role: "Building it",
    period: "Now",
    summary: "An engineering company for intelligent systems: mechanical design, electronics and robotics under one roof.",
    href: "https://a9-labs.vercel.app",
  },
  {
    id: "agritel",
    company: "AgriTel Farming Solutions",
    role: "Founding team, hardware",
    period: "2024 to now",
    summary: "Weather, pest alerts and farm advice sent to smallholder farmers by SMS. I own the hardware.",
    href: "https://agritelghana.com",
  },
  {
    id: "voltar-ai",
    company: "Voltar AI",
    role: "Frontend developer",
    period: "2025",
    summary: "AI automation for growing businesses. I built the website and its request forms.",
    href: "https://voltar.ai",
  },
];

/* Used when Notion has no projects yet (or is unreachable). Once the
   Projects database has entries, these are ignored. */
const cover = (n: string) => ({
  src: `/images/work/project-${n}.png`,
  width: 1440,
  height: 1000,
  alt: "",
});

const img = (src: string, width: number, height: number, alt: string, caption?: string) => ({
  src,
  width,
  height,
  alt,
  caption,
});

/* In the order they appear on the site. */
export const projects: Project[] = [
  {
    id: "agritel",
    slug: "agritel",
    name: "AgriTel",
    title: "Farm advice by SMS, for farmers without a smartphone.",
    discipline: "IoT field unit, power design, firmware, SMS",
    summary: "Weather forecasts, pest alerts and farming advice, sent to smallholder farmers by SMS.",
    role: "Founding team, hardware lead",
    period: "2024 to now",
    status: "Founding team",
    href: "/work/agritel",
    image: cover("two"),
    overview:
      "AgriTel Farming Solutions gives smallholder farmers the information larger farms pay for: a forecast for their own farm, an early warning before pests arrive, and advice on what to do next. It all arrives as a text message, so it works on the most basic phone, with no app and no internet.",
    problem:
      "Rain has become harder to predict, and most small farms get no forecast or advice for their own plot. Deciding when to plant, spray or harvest turns into guesswork, and one bad call can cost a season.",
    how: [
      "A solar-powered unit in the field measures conditions on the farm.",
      "Those readings feed a forecast and early warnings tuned to that one farm.",
      "A model predicts pest and parasite outbreaks before they spread.",
      "The farmer gets it all by SMS, on any phone.",
    ],
    part: "I'm on the founding team and own the hardware: the electronics in the field unit, its power design and the firmware on the device. AgriTel received funding from UNDP's Young Africa Innovates programme.",
    liveUrl: "https://agritelghana.com",
    techStack: ["Embedded electronics", "Solar power", "Firmware", "SMS"],
    gallery: [
      img("/images/work/agritel/site.jpg", 1280, 809, "The AgriTel Ghana website", "agritelghana.com"),
      img("/images/work/agritel/field-unit.jpg", 540, 1000, "A solar-powered sensor unit on a pole in a farm field", "A solar-powered unit in the field."),
    ],
  },
  {
    id: "vein-finder",
    slug: "vein-finder",
    name: "Vein finder",
    title: "A low-cost device that shows veins on the skin.",
    discipline: "Raspberry Pi, NoIR camera, NIR LEDs, BeagleBone, pico projector",
    summary: "Near-infrared imaging that finds veins and projects a map of them back onto the arm.",
    role: "Hardware lead",
    period: "2025 to now",
    status: "Research prototype",
    href: "/work/vein-finder",
    image: cover("three"),
    overview:
      "A device that sees veins with near-infrared light and shines a map of them back onto the skin, exactly over the veins, so a nurse can see where to place a needle.",
    problem:
      "Nurses usually find a vein by looking and feeling. For patients with darker skin or more fat under the skin, veins are much harder to see, which means repeated needle attempts, pain and delays. Devices that solve this exist, but they are expensive and rarely found in the clinics that need them most.",
    how: [
      "48 near-infrared LEDs light the arm. Skin lets this light through, but blood absorbs it.",
      "An infrared camera photographs the arm, where veins show up as faint dark lines.",
      "A Raspberry Pi cleans up the image and finds the veins.",
      "A BeagleBone drives a small projector that shines the vein map back onto the skin in green.",
    ],
    results: [
      { value: "99.9%", label: "of projected pixels land on the veins" },
      { value: "0.98", label: "F1 score for finding veins" },
      { value: "0.06 px", label: "average error lining the projector up with the camera" },
    ],
    note: "Measured in simulation on synthetic images. The device has not been tested on real arms yet, and it is a research prototype, not a medical device.",
    part: "I designed the hardware: the parts, the power supply, the onboard computers and the code that drives the near-infrared lights. Work continues with support from the Mastercard Foundation Africa Health Collaborative, on adjustable lighting and projection onto the skin.",
    githubUrl: "https://github.com/apexx9/vein-finder-device",
    techStack: ["Raspberry Pi", "NoIR camera", "NIR LEDs", "BeagleBone", "OpenCV", "Python"],
    gallery: [
      img("/images/work/vein-finder/detection.png", 968, 382, "A test infrared image of an arm beside the vein map found in it", "A synthetic test image (left) and the vein map the device would project, in green (right)."),
      img("/images/work/vein-finder/pipeline.png", 1550, 314, "Four stages of the image pipeline, from raw infrared frame to vein map", "From raw infrared frame to the map that gets projected."),
    ],
  },
  {
    id: "urban-ev",
    slug: "urban-ev",
    name: "Urban EV",
    title: "How much energy an electric delivery truck needs in a city.",
    discipline: "Vehicle dynamics, drive-cycle simulation, Python",
    summary: "A physics simulation of a 4.5-tonne electric truck on city routes, and when braking gives energy back.",
    role: "Modelling and simulation",
    period: "2026",
    status: "Complete",
    href: "/work/urban-ev",
    image: cover("three"),
    overview:
      "A second-by-second simulation of a light electric delivery truck driving real and made-up city routes, to see how much energy it uses, how far it gets on a charge, and how much its brakes give back.",
    problem:
      "The battery is the most expensive part of an electric truck. To size it well you need to know how much energy the truck will really use on the roads it drives, including hills, traffic and how often it stops.",
    how: [
      "The truck is given a speed to follow, for example the US EPA's standard city driving test.",
      "Every second, the model adds up the forces on it: air drag, rolling resistance, hills and acceleration.",
      "From those forces it works out the motor's power, how fast the battery drains and how much braking returns.",
      "It also tracks the motor's temperature, to confirm the motor is large enough for the job.",
    ],
    results: [
      { value: "0.26 kWh/km", label: "in city driving, fully loaded: about 231 km of range" },
      { value: "65% vs 1.5%", label: "of slowing energy recovered by braking, in the city vs a gentle route" },
      { value: "20%", label: "hill the 150 kW motor can hold at 56 km/h, fully loaded" },
    ],
    part: "I built the model: the vehicle and powertrain parameters, the force calculations, regenerative braking, battery state of charge and motor heating, and the test routes, from the standard city cycle to a 20% hill. Every figure on this page comes from it, and the code is on GitHub with tests.",
    githubUrl: "https://github.com/apexx9/urban-ev",
    techStack: ["Python", "NumPy", "pandas", "Matplotlib", "pytest"],
    gallery: [
      img("/images/work/urban-ev/regen.png", 1198, 564, "Charts comparing energy recovered by braking on a city route and a gentle route", "Same truck, very different payback: braking only helps when the road can't slow the truck on its own."),
      img("/images/work/urban-ev/forces.png", 1072, 533, "Diagram of the forces on a truck climbing a slope", "The forces the model adds up every second."),
      img("/images/work/urban-ev/city-cycle.png", 1200, 1080, "Speed, battery power, charge and motor temperature over the city driving test", "One run of the city test: speed, battery power, charge left and motor temperature."),
    ],
  },
  {
    id: "pla-analysis",
    slug: "pla-analysis",
    name: "PLA analysis",
    title: "Which 3D-printer setting makes a stronger part.",
    discipline: "Statistics, Taguchi design, Python",
    summary: "A statistical look at whether print speed, temperature or nozzle size makes 3D-printed PLA stronger.",
    role: "Data analysis",
    period: "2026",
    status: "Complete",
    href: "/work/pla-analysis",
    image: cover("two"),
    overview:
      "When you 3D-print a part, you choose the print speed, the nozzle temperature and the nozzle size. This project works out which of those actually makes the part stronger, and by how much.",
    problem:
      "People tune printer settings by feel. Without a proper test it's hard to tell which change made a part stronger and which one only seemed to.",
    how: [
      "Start from 27 printed specimens that were pulled apart in a tensile test, from a published study.",
      "They cover 9 combinations of settings in a Taguchi L9 design, which tests three settings at three levels each in 9 runs instead of 27.",
      "Average the strength at each level of each setting, and split the variation between them with ANOVA.",
      "Predict the strongest combination, and check the source data for errors along the way.",
    ],
    results: [
      { value: "90.5%", label: "of the difference in strength comes from nozzle size" },
      { value: "+5.7 MPa", label: "going from a 0.4 to a 0.8 mm nozzle, about 10% stronger" },
      { value: "~4%", label: "each for print speed and temperature: real, but small" },
    ],
    note: "The analysis also found that two tables in the source file disagree for 6 of the 9 runs.",
    part: "My own analysis of a published dataset: I separated the tables in the raw file, confirmed the experimental design, ran the main-effects, signal-to-noise and ANOVA analysis, and wrote it up with tests so anyone can rerun it.",
    githubUrl: "https://github.com/apexx9/pla-analysis",
    techStack: ["Python", "NumPy", "pandas", "SciPy", "Matplotlib", "pytest"],
    gallery: [
      img("/images/work/pla-analysis/main-effects.png", 1416, 490, "Charts of tensile strength against speed, temperature and nozzle size", "Nozzle size dominates. Speed and temperature barely move the line."),
      img("/images/work/pla-analysis/anova.png", 897, 403, "Bar chart of how much each setting explains", "Share of the variation in strength explained by each setting."),
    ],
  },
  {
    id: "skyscout",
    slug: "skyscout",
    name: "SkyScout",
    title: "A crop-scouting drone, built to learn Rust properly.",
    discipline: "Rust, embedded, NDVI imaging",
    summary: "A quadcopter that flies over a field and maps which plants are under stress.",
    role: "Design and build",
    period: "2026",
    status: "In progress",
    href: "/work/skyscout",
    image: cover("one"),
    overview:
      "SkyScout is a quadcopter that flies over a field and builds an NDVI map: a picture of plant health that shows stress before the leaves look different to the eye.",
    problem:
      "By the time a farmer can see a sick patch from the ground, it has often spread. A map from the air shows it early and shows exactly where.",
    how: [
      "The drone flies a pattern over the field and takes images.",
      "Each image is turned into NDVI, a measure of how healthy the plants look in light we can't see.",
      "A backend collects the images, telemetry and position, and stitches them into one map.",
      "The farmer gets a map of the patches that need attention.",
    ],
    part: "The project I'm using to learn Rust. It covers the frame and its materials, obstacle detection, the flight software and the backend that receives what the drone sends.",
    techStack: ["Rust", "Embedded", "NDVI imaging"],
  },
  {
    id: "agricar",
    slug: "agricar",
    name: "AgriCar",
    title: "A four-wheel field robot that spots pests and plant disease.",
    discipline: "ESP32-CAM, Raspberry Pi, Expo",
    summary: "A small robot car that drives along crop rows and flags pests and disease in real time.",
    role: "Design and build",
    period: "2026",
    status: "Prototype",
    href: "/work/agricar",
    image: cover("four"),
    overview:
      "AgriCar drives along crop rows with a camera, spots pests and plant disease as it goes, and streams what it sees to a phone you use to drive it.",
    how: [
      "An ESP32-CAM on the car sends live video.",
      "A Raspberry Pi runs the detection model and marks pests and disease on the video.",
      "The Pi also drives the four wheels, with safety stops if the phone loses contact.",
      "A phone app shows the feed, the detections and the car's health, and drives it.",
    ],
    results: [
      { value: "70–130 ms", label: "for video to reach the phone" },
      { value: "0.5 s", label: "for the motors to stop if the app goes quiet" },
    ],
    part: "I built the camera firmware, the Raspberry Pi server, the motor control and the Expo phone app. It can also crawl a row on its own and pause wherever it finds something.",
    githubUrl: "https://github.com/apexx9/AgriCar",
    techStack: ["ESP32-CAM", "Raspberry Pi", "Python", "Expo"],
  },
  {
    id: "voltar-ai",
    slug: "voltar-ai",
    name: "Voltar AI",
    title: "The website for an AI automation company.",
    discipline: "Next.js, TypeScript",
    summary: "The website for Voltar AI, a company that builds AI automation for growing businesses.",
    role: "Frontend developer",
    period: "2025",
    status: "Live",
    href: "/work/voltar-ai",
    image: cover("four"),
    overview:
      "Voltar AI builds AI agents that take over repetitive work for growing businesses: customer service, sales follow-up, workflow automation and data processing, connected to the tools a company already uses.",
    part: "I built the front end in Next.js and TypeScript: the service pages and the request, training, careers and booking forms.",
    liveUrl: "https://voltar.ai",
    techStack: ["Next.js", "TypeScript"],
    gallery: [img("/images/work/voltar-ai/site.jpg", 1280, 800, "The Voltar AI homepage", "voltar.ai")],
  },
];

interface NavItem {
  id: number;
  name: string;
  url: string;
}

const LOGO: string = "Aaron Nartey";

const navItems: NavItem[] = [
  {
    id: 1,
    name: "Work",
    url: "/projects",
  },
  {
    id: 2,
    name: "About",
    url: "/#about",
  },
  {
    id: 3,
    name: "Experience",
    url: "/#experience",
  },
  {
    id: 4,
    name: "Writing",
    url: "/writing",
  },
  {
    id: 5,
    name: "Papers",
    url: "/papers",
  },
  {
    id: 6,
    name: "Contact",
    url: "/#contact",
  },
];

export { LOGO, navItems };

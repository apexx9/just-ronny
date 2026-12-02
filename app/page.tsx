import IntroHero from "@/components/intro-hero";
import PapersSection from "@/components/papers-section";
import About from "@/sections/about";
import Contact from "@/sections/contact";
import Experience from "@/sections/experience";
import Projects from "@/sections/projects";
import Writing from "@/sections/writing";

const Page = () => {
  return (
    <main className="site-main">
      <IntroHero />
      <Projects />
      <About />
      <Experience />
      <PapersSection />
      <Writing />
      <Contact />
    </main>
  );
};

export default Page;

import Link from "next/link";
import { site } from "@/lib/site";

const About = () => {
  return (
    <section
      className="projects-section about-section"
      id="about"
      aria-labelledby="about-heading"
    >
      <div className="projects-container about-layout">
        <div className="about-main">
          <div className="about-heading-row">
            <p className="projects-eyebrow">About</p>
            <h2 id="about-heading">Software with a physical edge.</h2>
          </div>
          <div className="about-copy">
            {site.about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="about-signature" aria-hidden="true">
            Aaron
          </p>
        </div>

        <aside className="about-side" aria-label="Focus and location">
          <div>
            <h3 className="about-side-title">Focus</h3>
            <ul className="about-services">
              {site.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="about-side-title">Based in</h3>
            <p className="about-location">{site.location}</p>
            <Link className="about-contact" href="/#contact">
              Start a conversation
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default About;

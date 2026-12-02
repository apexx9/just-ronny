import ContactForm from "@/components/contact-form";
import { site } from "@/lib/site";

const Contact = () => {
  return (
    <section
      className="projects-section contact-section"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div className="projects-container contact-layout">
        <div className="contact-intro">
          <p className="projects-eyebrow">Contact</p>
          <h2 id="contact-heading">Have something in mind?</h2>
          <p>
            Tell me what you are building. I read every message and reply
            personally, usually within a day or two.
          </p>
          <a className="contact-email" href={site.contactHref}>
            {site.email}
          </a>
          <p className="contact-location">
            {site.location} <span aria-hidden="true">/</span>{" "}
            {site.availability}
          </p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
};

export default Contact;

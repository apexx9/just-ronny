import Link from "next/link";
import Logo from "./logo";
import NewsletterForm from "./newsletter-form";
import { site } from "@/lib/site";
import { navItems } from "@/utils/utils";

const year = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-main">
          <Logo />
          <nav className="footer-nav" aria-label="Footer navigation">
            <ul>
              {navItems.map((item) => (
                <li key={item.id}>
                  <Link href={item.url}>{item.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer-details">
            <section aria-labelledby="footer-contact-title">
              <h2 className="footer-heading" id="footer-contact-title">
                Get in touch
              </h2>
              <a className="footer-email" href={site.contactHref}>
                {site.email}
              </a>
              <p className="footer-location">{site.location}</p>
              <ul className="footer-socials" aria-label="Social links">
                {site.socials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="footer-newsletter-title">
              <h2 className="footer-heading" id="footer-newsletter-title">
                Stay in the loop
              </h2>
              <NewsletterForm />
            </section>
          </div>
        </div>
        <div className="site-footer-bottom">
          <p>
            Copyright © {year} {site.name}. All rights reserved.
          </p>
          <p className="footer-note">Software, electronics, and the spaces between.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

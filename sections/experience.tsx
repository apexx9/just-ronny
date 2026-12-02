import { getExperiences } from "@/lib/notion";

const Experience = async () => {
  const experiences = await getExperiences();

  return (
    <section
      className="projects-section experience-section"
      id="experience"
      aria-labelledby="experience-heading"
    >
      <div className="projects-container">
        <div className="projects-intro experience-intro">
          <p className="projects-eyebrow">Experience</p>
          <h2 id="experience-heading">Where I have worked</h2>
          <span />
        </div>

        {experiences.length ? (
          <ol className="experience-list">
            {experiences.map((item) => (
              <li className="experience-item" key={item.id}>
                <div className="experience-aside">
                  <p className="experience-period">{item.period}</p>
                  {item.location ? (
                    <p className="experience-location">{item.location}</p>
                  ) : null}
                </div>
                <div className="experience-main">
                  <div className="experience-title-row">
                    {item.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="experience-logo"
                        src={item.logo}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                    <div>
                      <h3>{item.company}</h3>
                      {item.role ? (
                        <p className="experience-role">{item.role}</p>
                      ) : null}
                    </div>
                  </div>
                  {item.description ? (
                    <p className="experience-description">{item.description}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="projects-empty">
            Experience details are being updated. In the meantime, the work
            section shows what I have been building.
          </p>
        )}
      </div>
    </section>
  );
};

export default Experience;

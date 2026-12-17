import type { Portfolio } from "@/lib/schema";
import { Navigation } from "./navigation";
import { Photo } from "./photo";
import { ContentCarousel } from "./carousel";
import { ContactForm } from "./contact-form";
import { PortfolioMotion, Typewriter } from "./motion";
import { OriginalIcon } from "./icons";

function Technologies({
  items,
  skills,
}: {
  items: { name: string; icon?: string }[];
  skills: Portfolio["skills"];
}) {
  const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return (
    <ul className="original-technologies" aria-label="Technologies">
      {items.map((item, i) => {
        const skill = skills.find((s) => normalize(s.name) === normalize(item.name));
        // The legacy techStack URLs serve an ImgBB error graphic.
        const icon = item.icon?.startsWith("https://i.ibb.co/img/techStack/")
          ? skill?.icon
          : item.icon || skill?.icon;
        return (
          <li key={`${item.name}-${i}`} title={item.name}>
            {icon ? (
              <Photo
                src={icon}
                alt={item.name}
                className="original-tech-icon"
                sizes="48px"
                fit="contain"
              />
            ) : (
              <span className="original-tech-name">{item.name}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
export function PortfolioView({
  content: p,
  messagesEnabled,
}: {
  content: Portfolio;
  messagesEnabled: boolean;
}) {
  const titleWords = p.about.title.split(" ");
  const heroTags = p.profile.tags.map((tag) => tag.replace(/-/g, " "));
  return (
    <PortfolioMotion>
      <a href="#main-content" className="original-skip">
        Skip to content
      </a>
      <Navigation contact={p.contact} />
      <main id="main-content">
        <section id="hero" className="original-section original-hero" aria-label="Introduction">
          <div className="original-hero-inner">
            <div className="original-rings" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <div data-reveal="portrait">
              <Photo
                src={p.profile.image}
                alt={p.profile.name}
                className="original-portrait"
                sizes="(min-width: 768px) 192px, (min-width: 640px) 128px, 80px"
                priority
              />
            </div>
            <p className="original-name">{p.profile.name}</p>
            <Typewriter words={heroTags} fallback={p.profile.headline} />
            <nav aria-label="Main navigation" className="original-hero-nav">
              {[
                ["About", "about"],
                ["Experience", "workExperience"],
                ["Skills", "skills"],
                ["Projects", "projects"],
              ].map(([label, id]) => (
                <a key={id} href={`#${id}`}>
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </section>
        <section id="about" className="original-section" aria-labelledby="about-heading">
          <div className="original-section-inner original-about" data-reveal="section">
            <h2 id="about-heading" className="original-section-label">
              About
            </h2>
            <div data-reveal="about-photo" className="original-about-photo-wrap">
              <Photo
                src={p.about.image}
                alt={`${p.profile.name}, about me`}
                className="original-about-photo"
                sizes="(min-width: 1280px) 400px, (min-width: 768px) 256px, 224px"
              />
            </div>
            <div className="original-about-copy">
              <h3>
                {titleWords.map((word, i) => (
                  <span key={i}>
                    <span className={i === 2 ? "original-underline" : undefined}>{word}</span>
                    {i < titleWords.length - 1 ? " " : ""}
                  </span>
                ))}
              </h3>
              <div
                className="original-about-description original-inner-scroll"
                tabIndex={0}
                aria-label="About me details"
              >
                <p>{p.about.description}</p>
              </div>
            </div>
          </div>
        </section>
        <section
          id="workExperience"
          className="original-section"
          aria-labelledby="experience-heading"
        >
          <div className="original-section-inner" data-reveal="section">
            <h2 id="experience-heading" className="original-section-label">
              Experience
            </h2>
            {p.experiences.length ? (
              <ContentCarousel label="work experiences" experience>
                {p.experiences.map((e) => (
                  <article key={e.id} className="original-experience-card">
                    <div data-reveal="image">
                      <Photo
                        src={e.logo}
                        alt={`${e.company} logo`}
                        className="original-company-logo"
                        sizes="(min-width: 1280px) 200px, 128px"
                      />
                    </div>
                    <div className="original-experience-copy">
                      <h3>{e.position}</h3>
                      <p className="original-company">{e.company}</p>
                      <Technologies items={e.technologies} skills={p.skills} />
                      <p className="original-period">
                        <span>{e.startDate.replaceAll("-", "/")}</span>
                        <OriginalIcon name="arrow-right" />
                        <span>{e.endDate ? e.endDate.replaceAll("-", "/") : "Present"}</span>
                      </p>
                      <div
                        className="original-points original-inner-scroll"
                        tabIndex={0}
                        aria-label={`${e.company} experience details`}
                      >
                        <ul>
                          {e.points.map((point, i) => (
                            <li key={i}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                ))}
              </ContentCarousel>
            ) : (
              <p>Experience updates are coming soon.</p>
            )}
          </div>
        </section>
        <section id="skills" className="original-section" aria-labelledby="skills-heading">
          <div className="original-section-inner" data-reveal="section">
            <h2 id="skills-heading" className="original-section-label">
              Skills
            </h2>
            <p className="original-skills-hint">Hover over a skill for proficency</p>
            <div className="original-skills original-inner-scroll" tabIndex={0} aria-label="Skills">
              {p.skills.map((s) => (
                <div
                  key={s.id}
                  className="original-skill"
                  tabIndex={0}
                  aria-label={`${s.name}, ${s.expertise}/10 proficiency`}
                >
                  <div data-reveal="skill">
                    <Photo
                      src={s.icon}
                      alt=""
                      className="original-skill-photo"
                      sizes="(min-width: 1280px) 128px, (min-width: 768px) 112px, 80px"
                      fit="contain"
                    />
                  </div>
                  <span className="original-skill-tip">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="projects" className="original-section" aria-labelledby="projects-heading">
          <div className="original-section-inner original-projects" data-reveal="section">
            <h2 id="projects-heading" className="original-section-label">
              Projects
            </h2>
            <div className="original-project-band" aria-hidden="true" />
            {p.projects.length ? (
              <ContentCarousel label="projects">
                {p.projects.map((w) => (
                  <article key={w.id} className="original-project">
                    <div data-reveal="project-image">
                      <Photo
                        src={w.image}
                        alt={`${w.name} project preview`}
                        className="original-project-photo"
                        sizes="(min-width: 1280px) 450px, (min-width: 768px) 350px, 220px"
                      />
                    </div>
                    <h3>{w.name}</h3>
                    <Technologies items={w.technologies} skills={p.skills} />
                    <div
                      className="original-project-description original-inner-scroll"
                      tabIndex={0}
                      aria-label={`${w.name} description`}
                    >
                      <p>{w.description}</p>
                    </div>
                    <a
                      className="original-visit"
                      href={w.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit site
                    </a>
                  </article>
                ))}
              </ContentCarousel>
            ) : (
              <p>New projects are on the way.</p>
            )}
          </div>
        </section>
        <section id="contact" className="original-section" aria-labelledby="contact-heading">
          <div className="original-section-inner original-contact" data-reveal="section">
            <h2 id="contact-heading" className="original-section-label">
              Contact
            </h2>
            <div className="original-contact-content">
              <h3>
                Let&apos;s <span className="original-underline">Connect</span>
              </h3>
              <div className="original-contact-details">
                {p.contact.phone && (
                  <a href={`tel:${p.contact.phone.replace(/[^+\d]/g, "")}`}>
                    <OriginalIcon name="phone" />
                    {p.contact.phone}
                  </a>
                )}
                <a href={`mailto:${p.contact.email}`}>
                  <OriginalIcon name="email" />
                  {p.contact.email}
                </a>
                <p>
                  <OriginalIcon name="location" />
                  {p.contact.location}
                </p>
              </div>
              <ContactForm enabled={messagesEnabled} email={p.contact.email} />
            </div>
          </div>
        </section>
      </main>
      <footer className="original-home">
        <a href="#hero" aria-label="Back to top">
          <OriginalIcon name="home" />
        </a>
      </footer>
    </PortfolioMotion>
  );
}

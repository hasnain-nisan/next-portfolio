import { Bot, Boxes, ChevronDown, Code2, Database, Layers3, Server, Workflow } from "lucide-react";
import { groupSkills } from "@/lib/skills";
import type { Skill } from "@/lib/schema";
import { ContentCarousel } from "./carousel";

const icons = {
  "Frontend Development": Layers3,
  "Backend Development": Code2,
  "Servers & Infrastructure": Server,
  "AI & Automation": Bot,
  Databases: Database,
  "Software Engineering": Workflow,
};

export function SkillsSection({ skills }: { skills: Skill[] }) {
  const groups = groupSkills(skills);
  return (
    <section id="skills" className="original-section" aria-labelledby="skills-heading">
      <h2 id="skills-heading" className="original-section-label">
        Skills
      </h2>
      <div className="skills-content" data-reveal="section">
        {groups.length ? (
          <ContentCarousel label="skill categories" cards>
            {groups.map(({ category, capabilities, technologies }) => {
              const Icon = Object.hasOwn(icons, category)
                ? icons[category as keyof typeof icons]
                : Boxes;
              return (
                <article className="skills-card" key={category}>
                  <div className="skills-card-heading">
                    <span className="skills-card-icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={1.7} />
                    </span>
                    <h3>{category}</h3>
                  </div>
                  {capabilities.length > 0 && (
                    <ul className="skills-capabilities">
                      {capabilities.map((skill) => (
                        <li key={skill.id}>
                          {skill.description ? (
                            <details>
                              <summary>
                                {skill.name}
                                <ChevronDown size={16} aria-hidden="true" />
                              </summary>
                              <p>{skill.description}</p>
                            </details>
                          ) : (
                            <span>{skill.name}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {technologies.length > 0 && (
                    <div className="skills-tools">
                      <p>Technologies</p>
                      <ul aria-label="Technologies">
                        {technologies.map((skill) => (
                          <li key={skill.id}>{skill.name}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </ContentCarousel>
        ) : (
          <p>Skills updates are coming soon.</p>
        )}
      </div>
    </section>
  );
}

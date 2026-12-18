import type { Portfolio, Skill } from "./schema";

const categoryOrder = [
  "Frontend Development",
  "Backend Development",
  "Servers & Infrastructure",
  "AI & Automation",
  "Databases",
  "Software Engineering",
];

export function groupSkills(skills: Skill[]) {
  const groups = new Map<string, Skill[]>();
  for (const skill of skills) {
    const category = skill.category?.trim() || "Other technologies";
    const group = groups.get(category) ?? [];
    group.push(skill);
    groups.set(category, group);
  }
  const rank = (name: string) => {
    const index = categoryOrder.indexOf(name);
    return index < 0 ? categoryOrder.length : index;
  };
  return Array.from(groups, ([category, items]) => ({
    category,
    capabilities: items.filter((skill) => skill.kind === "capability"),
    technologies: items.filter((skill) => skill.kind !== "capability"),
  })).sort((a, b) => rank(a.category) - rank(b.category));
}

// Older saved portfolios have only technology names and icons. Enrich that
// shape in memory with the sample categories until the editor saves it.
export function upgradeLegacySkills(content: Portfolio, sample: Skill[]): Portfolio {
  if (content.skills.some((skill) => skill.category?.trim() || skill.kind)) return content;
  const byName = new Map(sample.map((skill) => [skill.name.toLowerCase(), skill]));
  const existingIds = new Set(content.skills.map((skill) => skill.id));
  const existingNames = new Set(content.skills.map((skill) => skill.name.toLowerCase()));
  const skills = content.skills.map((skill) => {
    const match = byName.get(skill.name.toLowerCase());
    return match?.category ? { ...skill, category: match.category, kind: match.kind } : skill;
  });
  if (skills.some((skill) => skill.category)) {
    for (const skill of sample) {
      if (
        skill.id.startsWith("sample-") &&
        !existingIds.has(skill.id) &&
        !existingNames.has(skill.name.toLowerCase())
      ) {
        skills.push(skill);
      }
    }
  }
  return { ...content, skills: skills.slice(0, 100) };
}

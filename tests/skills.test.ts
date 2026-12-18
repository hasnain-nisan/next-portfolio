import { test } from "node:test";
import assert from "node:assert/strict";
import initial from "../data/portfolio.json";
import { portfolioSchema } from "../lib/schema";
import { groupSkills, upgradeLegacySkills } from "../lib/skills";

test("sample skills group capabilities and technologies by category", () => {
  const content = portfolioSchema.parse(initial);
  const groups = groupSkills(content.skills);
  assert.equal(groups.length, 6);
  const infrastructure = groups.find((group) => group.category === "Servers & Infrastructure");
  assert.ok(infrastructure?.capabilities.some((skill) => skill.name === "Server Maintenance"));
  assert.ok(groups.find((group) => group.category === "AI & Automation")?.capabilities.length);
  assert.ok(infrastructure?.technologies.some((skill) => skill.name === "Linux"));
});

test("legacy skills retain their names and scores when enriched", () => {
  const content = portfolioSchema.parse(initial);
  const legacy = {
    ...content,
    skills: content.skills.slice(0, 12).map(({ id, name, icon, expertise }) => ({
      id,
      name,
      icon,
      expertise,
    })),
  };
  const upgraded = upgradeLegacySkills(legacy, content.skills);
  assert.equal(upgraded.skills[0].name, legacy.skills[0].name);
  assert.equal(upgraded.skills[0].expertise, legacy.skills[0].expertise);
  assert.ok(upgraded.skills.some((skill) => skill.name === "AI Agent Development"));
  assert.equal(upgradeLegacySkills(upgraded, content.skills), upgraded);
});

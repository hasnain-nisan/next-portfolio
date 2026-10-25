import { test } from "node:test";
import assert from "node:assert/strict";
import initial from "../data/portfolio.json";
import { contactSchema, portfolioSchema } from "../lib/schema";

test("existing portfolio passes the new content contract", () => {
  assert.equal(portfolioSchema.safeParse(initial).success, true);
});
test("content rejects executable and credential-bearing URLs", () => {
  for (const url of [
    "javascript:alert(1)",
    "http://example.com/image.png",
    "https://user:password@example.com/x",
  ]) {
    const data = structuredClone(initial);
    data.profile.image = url;
    assert.equal(portfolioSchema.safeParse(data).success, false);
    const technology = structuredClone(initial);
    technology.projects[0].technologies[0].icon = url;
    assert.equal(portfolioSchema.safeParse(technology).success, false);
  }
});
test("content rejects unknown fields, invalid dates, duplicate IDs, and reversed dates", () => {
  assert.equal(portfolioSchema.safeParse({ ...initial, token: "unexpected" }).success, false);
  const data = structuredClone(initial);
  data.experiences[0].startDate = "2024-02-30";
  assert.equal(portfolioSchema.safeParse(data).success, false);
  data.experiences[0].startDate = "2030-01-01";
  assert.equal(portfolioSchema.safeParse(data).success, false);
  const duplicate = structuredClone(initial);
  duplicate.skills.push(duplicate.skills[0]);
  assert.equal(portfolioSchema.safeParse(duplicate).success, false);
});
test("contact supports long modern email domains and rejects blank or oversized messages", () => {
  const data = {
    name: "Visitor",
    email: "visitor@example.technology",
    subject: "Hello",
    message: "A new project",
    website: "",
  };
  assert.equal(contactSchema.safeParse(data).success, true);
  assert.equal(contactSchema.safeParse({ ...data, message: "   " }).success, false);
  assert.equal(contactSchema.safeParse({ ...data, message: "a".repeat(5001) }).success, false);
});

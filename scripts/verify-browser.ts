import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { MongoMemoryServer } from "mongodb-memory-server";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createAuth } from "../lib/auth-core";
import { ensureIndexes, getClient } from "../lib/db";

// Isolated integration environment. Never connects to the developer's real database.
const mongo = await MongoMemoryServer.create();
const origin = "http://localhost:3100";
const password = randomBytes(24).toString("base64url");
Object.assign(process.env, {
  MONGODB_URI: mongo.getUri(),
  MONGODB_DB: "browser_test",
  BETTER_AUTH_URL: origin,
  BETTER_AUTH_SECRET: randomBytes(48).toString("base64url"),
  ADMIN_EMAIL: "admin@example.com",
  NODE_ENV: "development",
  PORTFOLIO_BROWSER_TEST: "1",
});
await ensureIndexes();
const auth = await createAuth(true);
await auth.api.signUpEmail({ body: { name: "Test Admin", email: "admin@example.com", password } });
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--port", "3100"],
  { env: process.env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true },
);
let logs = "";
server.stdout.on("data", (chunk) => {
  logs += chunk;
});
server.stderr.on("data", (chunk) => {
  logs += chunk;
});
await mkdir("test-results", { recursive: true });
let browser;
try {
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(`Browser test server exited early:\n${logs}`);
    try {
      if ((await fetch(origin + "/admin/login", { signal: AbortSignal.timeout(5000) })).ok) {
        ready = true;
        break;
      }
    } catch {
      // Startup probes can fail until Next.js has finished compiling the first route.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  assert.ok(ready, "Local test server must start");
  const request = (path: string, method = "GET", body?: unknown, suppliedOrigin = origin) =>
    fetch(origin + path, {
      method,
      headers: { origin: suppliedOrigin, "content-type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  assert.equal((await request("/api/admin/portfolio")).status, 401);
  assert.equal((await request("/api/admin/messages")).status, 401);
  assert.equal(
    (await request("/api/admin/portfolio", "PUT", {}, "https://attacker.example")).status,
    403,
  );
  assert.equal((await request("/api/auth/sign-up/email", "POST", {})).status, 404);
  console.log("PASS: unauthenticated access, cross-origin writes, and public signup are blocked.");
  // Prime the public content cache before publishing so the test also verifies invalidation.
  const originalPage = await fetch(origin);
  assert.equal(originalPage.status, 200);
  await originalPage.text();
  browser = await chromium.launch(
    process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {},
  );
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const errors: string[] = [];
  const policyErrors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      /content security policy|violates.*directive/i.test(message.text())
    )
      policyErrors.push(message.text());
  });
  await page.goto(origin + "/admin/login");
  const loginAccessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    loginAccessibility.violations,
    [],
    "Login has no automated WCAG A/AA violations",
  );
  await page.getByLabel("Email address", { exact: true }).fill("admin@example.com");
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL(origin + "/admin", { timeout: 60000 });
  await page.getByLabel("Full name", { exact: true }).fill("Hasnain Nisan — Verified");
  await page.getByRole("button", { name: "Publish changes" }).click();
  await page.getByText("Published. Your portfolio now reflects these changes.").waitFor();
  const editorAccessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.equal(
    editorAccessibility.violations.length,
    0,
    JSON.stringify(
      editorAccessibility.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    ),
  );
  await page.screenshot({ path: "test-results/admin-desktop.png", fullPage: true });
  const portfolioResponse = await context.request.get(origin + "/api/admin/portfolio");
  const saved = await portfolioResponse.json();
  assert.equal(saved.content.profile.name, "Hasnain Nisan — Verified");
  const options = {
    headers: { origin },
    data: { content: saved.content, revision: saved.revision },
  };
  assert.equal((await context.request.put(origin + "/api/admin/portfolio", options)).status(), 200);
  assert.equal((await context.request.put(origin + "/api/admin/portfolio", options)).status(), 409);
  const malicious = structuredClone(saved.content);
  malicious.projects[0].url = "javascript:alert(1)";
  assert.equal(
    (
      await context.request.put(origin + "/api/admin/portfolio", {
        headers: { origin },
        data: { content: malicious, revision: saved.revision + 1 },
      })
    ).status(),
    422,
  );
  console.log(
    "PASS: login, publish, MongoDB persistence, revision conflicts, and unsafe URL rejection.",
  );
  await page.goto(origin);
  await page.getByRole("heading", { level: 1 }).waitFor();
  assert.ok((await page.content()).includes("Hasnain Nisan — Verified"));
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  await writeFile(
    "test-results/accessibility.json",
    JSON.stringify(accessibility.violations, null, 2),
  );
  assert.equal(
    accessibility.violations.filter((v) => v.id !== "color-contrast").length,
    0,
    JSON.stringify(
      accessibility.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) })),
    ),
  );
  // Exact visual restoration retains the original muted gray palette. Keep its
  // contrast findings in accessibility.json rather than silently brightening it.
  if (accessibility.violations.some((v) => v.id === "color-contrast"))
    console.log(
      "REFERENCE: original public text contrast findings recorded in accessibility.json.",
    );
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  // Measured from the deployed original at 1440×900; x is relative to
  // the section center so native and overlay scrollbars are both supported.
  const referenceGeometry = [
    { id: "about", selector: ".original-about-photo", x: -600, y: 240, w: 400, h: 500 },
    { id: "about", selector: ".original-about-copy h3", x: -160, y: 326, w: 720, h: 40 },
    { id: "workExperience", selector: ".original-company-logo", x: -517, y: 202, w: 200, h: 200 },
    { id: "skills", selector: ".original-skill-photo", x: -286, y: 278, w: 128, h: 128 },
    { id: "projects", selector: ".original-project-photo", x: -225, y: 139, w: 450, h: 300 },
    { id: "projects", selector: ".original-project h3", x: -79, y: 459, w: 158, h: 40 },
    { id: "contact", selector: "#contact-name", x: -226, y: 450, w: 222, h: 57 },
    { id: "contact", selector: "#contact-message", x: -226, y: 580, w: 452, h: 144 },
  ];
  for (const expected of referenceGeometry) {
    const actual = await page
      .locator(`#${expected.id} ${expected.selector}`)
      .first()
      .evaluate((element) => {
        const section = element.closest("section")!;
        const bounds = section.getBoundingClientRect();
        const box = element.getBoundingClientRect();
        return {
          x: box.x - bounds.x - bounds.width / 2,
          y: box.y - bounds.y,
          w: box.width,
          h: box.height,
        };
      });
    for (const key of ["x", "y", "w", "h"] as const)
      assert.ok(
        Math.abs(actual[key] - expected[key]) <= 1,
        `${expected.id} ${expected.selector}: ${key} matches reference (${actual[key]} vs ${expected[key]})`,
      );
  }
  console.log("PASS: original desktop section geometry matches the deployed reference.");
  for (const id of ["hero", "about", "workExperience", "skills", "projects", "contact"]) {
    await page.goto(origin + "/#" + id);
    await page.screenshot({ path: `test-results/original-${id}-desktop.png` });
  }
  await page.goto(origin + "/#hero");
  assert.ok(
    await page.evaluate(() =>
      getComputedStyle(document.querySelector("h1")!).fontFamily.includes("system-ui"),
    ),
    "Public portfolio retains the original system font",
  );
  const headingSizes: number[] = [];
  for (const width of [280, 320, 360, 390, 430, 560, 640, 768, 820, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(200);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `No horizontal page overflow at ${width}px`,
    );
    headingSizes.push(
      await page
        .locator("h1")
        .evaluate((element) => parseFloat(getComputedStyle(element).fontSize)),
    );
    if (width < 640)
      assert.ok(
        await page
          .locator(".original-carousel-window")
          .first()
          .evaluate((element) => {
            const card = element.firstElementChild?.firstElementChild;
            return Boolean(
              card &&
              card.getBoundingClientRect().width >= element.getBoundingClientRect().width * 0.8,
            );
          }),
        `Mobile carousel cards remain readable at ${width}px`,
      );
    await page.screenshot({ path: `test-results/portfolio-${width}.png` });
  }
  assert.ok(headingSizes[0] < headingSizes.at(-1)!, "Display type scales with available width");
  assert.ok(headingSizes.at(-1)! <= 72, "Display type stays bounded on ultrawide screens");
  for (const viewport of [
    { width: 568, height: 320 },
    { width: 844, height: 390 },
    { width: 1280, height: 720 },
  ]) {
    await page.setViewportSize(viewport);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `Landscape layout fits ${viewport.width}×${viewport.height}`,
    );
  }
  // Stress text-only enlargement and WCAG text-spacing overrides without hiding overflow.
  await page.setViewportSize({ width: 640, height: 900 });
  const spacingStyle = await page.addStyleTag({
    content:
      "html { font-size: 200% !important; } p, h1, h2, h3, label, a, button { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }",
  });
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    "Enlarged and spaced text reflows without page overflow",
  );
  await page.screenshot({ path: "test-results/portfolio-enlarged-text.png" });
  await spacingStyle.evaluate((element) => element.parentNode?.removeChild(element));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const expected of [
    { selector: "#about .original-about-photo", y: 201, w: 112, h: 112 },
    { selector: "#about .original-about-copy h3", y: 394, h: 64 },
    { selector: "#workExperience .original-company-logo", y: 256, w: 112, h: 112 },
    { selector: "#skills .original-skill-photo", y: 300, w: 80, h: 80 },
    { selector: "#projects .original-project-photo", y: 263, w: 220, h: 100 },
    { selector: "#contact #contact-name", y: 405, w: 206, h: 41 },
  ]) {
    const actual = await page
      .locator(expected.selector)
      .first()
      .evaluate((element) => {
        const box = element.getBoundingClientRect();
        return {
          y: box.y - element.closest("section")!.getBoundingClientRect().y,
          w: box.width,
          h: box.height,
        };
      });
    for (const key of ["y", "w", "h"] as const)
      if (expected[key] !== undefined)
        assert.ok(
          Math.abs(actual[key] - expected[key]) <= 1,
          `${expected.selector}: mobile ${key} matches reference (${actual[key]} vs ${expected[key]})`,
        );
  }
  console.log("PASS: original mobile section geometry matches the deployed reference.");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Projects" })
    .click();
  const projects = page.getByRole("region", { name: "projects", exact: true });
  await projects.getByRole("button", { name: "Next projects" }).click();
  assert.ok(
    (await projects.getByRole("status").textContent())?.includes("2–2"),
    "Project slider advances",
  );
  assert.equal(
    await projects.getByRole("link", { name: "Visit site" }).count(),
    1,
    "Only the active project link is exposed",
  );
  await projects.locator(".original-carousel-window").press("ArrowLeft");
  assert.ok(
    (await projects.getByRole("status").textContent())?.includes("1–1"),
    "Project slider supports keyboard navigation",
  );
  for (const id of ["about", "workExperience", "skills", "projects", "contact"]) {
    await page.goto(origin + "/#" + id);
    await page.locator("#" + id).scrollIntoViewIfNeeded();
    await page.screenshot({ path: `test-results/original-${id}-mobile.png` });
  }
  await page.getByLabel("Your name", { exact: true }).fill("Browser Test Visitor");
  await page.getByLabel("Email address", { exact: true }).fill("visitor@example.technology");
  await page.getByLabel("What do you have in mind?").fill("A tested project inquiry");
  await page
    .getByLabel("Your message", { exact: true })
    .fill("This message should appear in the private admin inbox.");
  await page.getByRole("button", { name: "Send message", exact: true }).click();
  await page.getByText("Your message has been received. Thank you for reaching out.").waitFor();
  await page.goto(origin + "/admin");
  await page.getByRole("button", { name: "Messages", exact: true }).click();
  await page.getByRole("heading", { name: "A tested project inquiry" }).waitFor();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Confirm", exact: true }).click();
  await page.getByText("No messages yet").waitFor();
  for (const width of [280, 320, 390, 768, 1024, 1440, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: `test-results/admin-${width}.png`, fullPage: true });
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `No admin overflow at ${width}px`,
    );
    for (const section of [
      "Profile",
      "Experience",
      "Skills",
      "Projects",
      "Contact",
      "Search & sharing",
      "Account",
    ]) {
      await page.getByRole("button", { name: section, exact: true }).click();
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${section} admin section fits ${width}px`,
      );
    }
  }
  await page.getByRole("button", { name: "Projects", exact: true }).click();
  await page.getByLabel("Technologies", { exact: true }).first().fill("");
  await page.getByRole("button", { name: "Publish changes" }).click();
  await page.getByText("Published. Your portfolio now reflects these changes.").waitFor();
  const cleared = await (await context.request.get(origin + "/api/admin/portfolio")).json();
  assert.deepEqual(cleared.content.projects[0].technologies, []);
  await page.getByRole("button", { name: "Account", exact: true }).click();
  await page.getByLabel("Current password", { exact: true }).fill(password);
  await page.getByLabel("New password", { exact: true }).fill(password + "-changed");
  await page.getByLabel("Confirm new password", { exact: true }).fill(password + "-changed");
  await page.getByRole("button", { name: "Update password", exact: true }).click();
  await page.getByText("Password updated. Other sessions have been revoked.").waitFor();
  // Both account and mobile sidebar offer logout. Exercise one visible control.
  await page
    .getByRole("button", { name: "Sign out", exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await page.waitForURL(origin + "/admin/login");
  assert.equal((await context.request.get(origin + "/api/admin/portfolio")).status(), 401);
  assert.deepEqual(errors, [], "No browser JavaScript errors");
  assert.deepEqual(policyErrors, [], "No Content Security Policy violations");
  assert.equal(
    (await request("/api/auth/sign-in/email", "POST", { email: "admin@example.com", password }))
      .status,
    401,
  );
  assert.equal(
    (
      await request("/api/auth/sign-in/email", "POST", {
        email: "admin@example.com",
        password: password + "-changed",
      })
    ).status,
    200,
  );
  console.log(
    "PASS: responsive layouts, accessibility, contact inbox, deletion, password change, logout, and no browser/CSP errors.",
  );
} finally {
  await writeFile("test-results/browser-server.log", logs);
  await browser?.close();
  if (server.pid) {
    if (process.platform === "win32") {
      try {
        execFileSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], {
          stdio: "ignore",
          windowsHide: true,
        });
      } catch {
        // The test server may already have exited after a failure.
      }
    } else server.kill("SIGTERM");
  }
  await (await getClient()).close();
  await mongo.stop();
}

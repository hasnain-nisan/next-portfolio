# Review findings

> Historical pre-migration findings. See [current architecture](current-architecture.md) and [migration verification](migration-verification.md) for implemented changes and current validation.

Baseline date: **25 October 2026**. All items below were open at the end of the code review.

Priorities indicate recommended order, not formal CVSS scores:

- **P1:** Address before considering the current application production-ready.
- **P2:** Correct in the next reliability, usability, or performance pass.
- **P3:** Maintenance and product-quality improvements.

## Security and reliability

| ID     | Priority | Evidence                                                   | Impact and recommendation                                                                                                                                                                           |
| ------ | -------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEC-01 | P1       | `package-lock.json`; npm audit                             | Audit reported 33 vulnerable dependency entries, including 3 critical. Upgrade affected packages and assess advisory applicability. Package severity is not proof of application exploitability.    |
| SEC-02 | P1       | `components/ExperienceCard.tsx`: `dangerouslySetInnerHTML` | External `key_points` HTML is inserted without local sanitization. Prefer structured text bullets; otherwise sanitize against a strict allowlist.                                                   |
| SEC-03 | P1       | `api/index.tsx`: legacy contact helper                     | A credential-like token is hardcoded. Its validity was not tested. If active, rotate it and keep credentials server-side; do not expose them through public environment variables.                  |
| REL-01 | P1       | `pages/index.tsx`; `api/index.tsx`                         | Request-time fetching has no explicit timeout, fallback, or response validation. Upstream errors or invalid content can fail the homepage. Validate and normalize data and define failure behavior. |
| REL-02 | P2       | `components/Hero.tsx`: `JSON.parse(hero.tags)`             | Malformed tag JSON can throw during rendering. Supply a validated string array and avoid repeated parsing on typewriter renders.                                                                    |
| REL-03 | P2       | Duplicated props in homepage and components                | Network data is only statically typed. `end_date` is declared as a string despite a null branch. Introduce shared types and runtime validation with accurate nullability.                           |

No attack attempts, credential validation, or exploit tests were performed. The repository has no App Router, Server Actions, or authentication middleware; advisories specific to those features need separate applicability assessment.

## Functional behavior

| ID     | Priority | Evidence                                                   | Impact and recommendation                                                                                                                                                                   |
| ------ | -------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FUN-01 | P2       | `components/ContactMe.tsx`                                 | Form submission opens an email client; backend submission is commented out. Clearly label the email-client action or implement server-side delivery.                                        |
| FUN-02 | P2       | `components/ContactMe.tsx`: mailto construction            | Destination differs from the displayed address; user values are not encoded; sender email is omitted. Unify contact configuration and safely encode the composed message.                   |
| FUN-03 | P2       | `components/ContactMe.tsx`: validation                     | Email uses `type="text"`; the restrictive regex rejects some valid addresses; values are not trimmed. Use suitable input semantics and validation consistent with the chosen delivery flow. |
| FUN-04 | P2       | `components/Skills.tsx`; `components/Skill.tsx`            | Instructions promise proficiency on hover, but proficiency markup is commented out. Restore an accessible display or change the instructions.                                               |
| FUN-05 | P2       | `components/Projects.tsx`; `components/WorkExperience.tsx` | Projects configure pagination without its module; both carousels configure scrollbars without the Scrollbar module. Register required modules and styles or remove unused options.          |
| FUN-06 | P2       | `components/About.tsx`; `components/Project.tsx`           | `md:h-95`, `pb-15`, and `sm:max-h-76` have no definitions in the current Tailwind configuration. Replace with supported or explicit arbitrary values.                                       |

## Accessibility and interaction

| ID      | Priority | Evidence                                                         | Impact and recommendation                                                                                                                                                               |
| ------- | -------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A11Y-01 | P2       | Image markup across components                                   | Several images have no alt text; technology images use generic landscape text. Add meaningful alternatives or explicitly decorative empty alternatives.                                 |
| A11Y-02 | P2       | `components/ContactMe.tsx`; `styles/globals.css`                 | Inputs lack explicit labels and remove outlines. Add associated labels and clear keyboard focus indicators.                                                                             |
| A11Y-03 | P2       | `components/Hero.tsx`; `components/Project.tsx`; homepage footer | Buttons are nested inside links and the home icon has no explicit accessible name. Use one correctly named interactive element for each action.                                         |
| A11Y-04 | P2       | `components/Skill.tsx`                                           | Information is hover-dependent and lacks an equivalent keyboard/touch presentation. Expose names and proficiency without requiring hover.                                               |
| A11Y-05 | P2       | Motion components and animation utilities                        | No reduced-motion handling exists. Honor user preferences for both JavaScript and CSS animation.                                                                                        |
| UX-01   | P2       | Homepage and section layout classes                              | Fixed viewport heights, mandatory snapping, and nested scroll areas may impede short screens, zoom, and long content. Verify in browsers and prefer content-driven sizing where needed. |

These are source-level findings. Color contrast, screen-reader output, actual focus order, and mobile layout were not verified in a browser.

## Performance and maintainability

| ID       | Priority | Evidence                                              | Impact and recommendation                                                                                                                                                |
| -------- | -------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PERF-01  | P2       | `pages/index.tsx`: `getServerSideProps`               | Every request waits for content retrieval. Consider static generation with revalidation for infrequently changing portfolio content.                                     |
| PERF-02  | P2       | `components/Hero.tsx` and image markup                | The above-the-fold hero image is lazy-loaded; images do not use Next.js optimization. Prioritize the main image and provide responsive sources and intrinsic dimensions. |
| PERF-03  | P2       | Build output; animation and carousel imports          | Homepage first-load JavaScript is approximately 190 kB. Profile actual loading, then assess lighter interactions or deferred nonessential features.                      |
| MAINT-01 | P3       | Repeated section classes, colors, and prop structures | Extract shared layout primitives, semantic color tokens, and content types. Use content IDs instead of array indexes where available.                                    |
| MAINT-02 | P3       | API helper, contact component, starter route          | Remove unused imports, unused `FormData`, inactive localhost integration, and starter assets/routes if unnecessary.                                                      |
| MAINT-03 | P3       | `styles/toastify.css`                                 | A copied library stylesheet can drift during upgrades. Prefer the package stylesheet plus focused overrides where practical.                                             |
| MAINT-04 | P2       | Repository tooling                                    | No tests, CI, or runtime pinning are present. Add meaningful checks for data failure behavior and critical user flows, and pin the supported runtime.                    |
| SEO-01   | P3       | `pages/index.tsx`: Head content; public assets        | Metadata is limited. Add description, canonical and social metadata, sitemap, robots policy, and relevant structured data.                                               |
| DOC-01   | P3       | Root `README.md`                                      | Root documentation is largely starter content. Link this documentation and add project-specific setup, content, and deployment instructions.                             |

## Existing strengths

- Small, understandable component boundaries.
- Strict TypeScript and React Strict Mode.
- Responsive utilities and reusable card components.
- Server-rendered initial content.
- Successful baseline production build and lint checks.
- No unnecessary global state layer or backend infrastructure.

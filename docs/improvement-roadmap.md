# Improvement roadmap

Status: **historical pre-migration plan**. See [current architecture](current-architecture.md) and [migration verification](migration-verification.md). Original checkboxes preserve the proposed plan rather than tracking current completion.

This plan preserves the existing component structure initially. Upgrading the framework does not require adopting App Router in the same change.

## Phase 1: Security and content reliability

- [ ] Upgrade Next.js and affected dependencies to a supported, compatible set.
- [ ] Align framework lint tooling, React packages, and type declarations.
- [ ] Review the hardcoded legacy token; rotate it if active and remove client-accessible credentials.
- [ ] Replace external HTML bullet content with structured text, or introduce strict sanitization.
- [ ] Define a shared content schema with accurate nullability.
- [ ] Add response validation, a fetch timeout, and deliberate failure handling.
- [ ] Normalize hero tags into an array before rendering.

Completion criteria:

- Build, lint, and type checks pass on the selected runtime.
- A fresh audit is reviewed, with remaining findings and applicability recorded.
- Missing fields, malformed tags, invalid responses, and upstream failures have verified outcomes.
- No active credentials are required in browser code.
- Experience content cannot insert arbitrary executable HTML.

## Phase 2: Restore intended behavior

- [ ] Choose a consistent contact flow: clearly labeled mailto or server-side delivery.
- [ ] Unify the displayed and destination contact addresses.
- [ ] Encode message values and include sender information.
- [ ] Remove dead contact code and unused dependencies.
- [ ] Restore skill proficiency or change the accompanying instruction.
- [ ] Correct Swiper module and stylesheet registration.
- [ ] Replace unsupported Tailwind utilities.

For server-side message delivery, add server validation, rate limiting, delivery error handling, and accurate loading/success feedback. Do not report delivery success based only on opening an email client.

Completion criteria:

- The contact action behaves as its label describes.
- Special characters and valid email addresses are handled correctly.
- Skill information is available on desktop and touch devices.
- Carousel controls that are configured actually appear and work.

## Phase 3: Accessibility and responsive behavior

- [ ] Add image alternatives, explicit form labels, and accessible control names.
- [ ] Replace nested interactive elements with semantic links or buttons.
- [ ] Add visible focus styling and keyboard/touch access to skill information.
- [ ] Honor reduced-motion preferences in CSS and animation components.
- [ ] Test small viewports, landscape orientation, zoom, and long content.
- [ ] Adjust fixed heights, scroll snapping, and nested scrolling where they obstruct content.

Completion criteria:

- Main navigation, form controls, and carousel actions are usable by keyboard.
- Information is not available exclusively through hover or animation.
- Content and controls remain reachable on narrow and short screens and at increased zoom.
- Browser accessibility checks are reviewed alongside manual interaction checks.

## Phase 4: Performance and discoverability

- [ ] Evaluate `getStaticProps` with revalidation for portfolio content.
- [ ] Define content freshness and stale/failure behavior before changing rendering.
- [ ] Optimize image dimensions, formats, responsive sources, and hero loading priority.
- [ ] Measure browser performance before changing library loading strategy.
- [ ] Reduce decorative continuous animation where useful.
- [ ] Add page description, canonical and social metadata, sitemap, robots configuration, and structured data.

Completion criteria:

- Content freshness meets the chosen update policy.
- Initial rendering does not unnecessarily wait for a live content service.
- Images reserve layout space and the hero image loads promptly.
- Performance changes are compared against measured baseline values.
- Search and sharing metadata is validated against the intended production URL.

## Phase 5: Maintenance and delivery

- [ ] Introduce shared section layout and semantic design tokens.
- [ ] Consolidate repeated types and use supplied IDs for list keys.
- [ ] Replace copied library CSS with imports and focused overrides where practical.
- [ ] Remove unused starter endpoints and assets.
- [ ] Pin a supported Node runtime and document the package manager.
- [ ] Add CI for install, lint, type checking, build, and meaningful critical-flow checks.
- [ ] Update the root README with setup, content configuration, contact behavior, and deployment.

Completion criteria:

- A clean checkout can be installed, checked, and built using documented commands.
- CI verifies the same supported runtime and commands.
- Documentation reflects implemented behavior rather than planned work.

## Optional architecture changes

Consider App Router, a CMS, or a contact service when they solve a specific requirement. There is currently no demonstrated need for Redux, a local database, microservices, or a large backend.

Avoid combining all dependency migrations, router migration, data-source replacement, and visual redesign into one change. Keep each stage independently reviewable and verifiable.

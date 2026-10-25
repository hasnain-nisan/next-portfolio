# Baseline verification

Review date: **25 October 2026**.

## Environment

- Operating system: Windows.
- Shell: PowerShell.
- Node.js: 22.18.0.
- npm: 10.9.3.
- Dependency source: committed `package-lock.json`.

## Checks performed

| Check                                      | Result            | Notes                                                                                                                |
| ------------------------------------------ | ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| Source inspection                          | Completed         | Read application source, styles, configuration, package declarations, lockfile metadata, and starter documentation   |
| Clean dependency installation              | Passed            | `npm ci --ignore-scripts --no-audit --no-fund`; installed 320 packages; lifecycle scripts were intentionally skipped |
| Production build                           | Passed            | `npm run build`; lint/type validation and production compilation completed                                           |
| Lint                                       | Passed            | `npm run lint`; no reported warnings or errors                                                                       |
| Lockfile security audit                    | Findings reported | `npm audit --package-lock-only --json`                                                                               |
| External content request                   | HTTP 200          | Expected top-level fields present; hero tags parsed as an array                                                      |
| Dependency version comparison              | Completed         | Queried npm registry `latest` metadata for direct dependencies                                                       |
| Tracked working tree after baseline checks | Clean             | Review and verification did not alter tracked source files                                                           |

Installation and build generated ignored local artifacts such as `node_modules`, `.next`, and `next-env.d.ts`.

## Build measurements

| Route        | Build classification       | Page size | First-load JavaScript     |
| ------------ | -------------------------- | --------- | ------------------------- |
| `/`          | Server-rendered at runtime | 118 kB    | 190 kB                    |
| `/404`       | Static                     | 179 B     | 72.4 kB                   |
| `/api/hello` | Server API route           | 0 B       | 72.2 kB reported by build |

These are Next.js build-report figures, not browser performance scores. The API route's displayed shared JavaScript figure does not mean API clients download a browser bundle.

The build warned that Browserslist's `caniuse-lite` data was outdated.

## Security audit snapshot

| Severity      | Reported vulnerable entries |
| ------------- | --------------------------: |
| Critical      |                           3 |
| High          |                          15 |
| Moderate      |                          15 |
| Low           |                           0 |
| Informational |                           0 |
| Total         |                          33 |

Counts include direct and transitive dependencies. They are not counts of independently confirmed exploitable application vulnerabilities. Audit results can change as advisories are published.

The audit flagged Next.js, Axios, Swiper, PostCSS, and other packages or dependency paths. Some advisories apply only to particular features or deployment configurations. This repository does not implement App Router, Server Actions, or authentication middleware.

Do not infer that passing build or lint checks resolves security findings.

## External content observation

The JSON service returned `url`, `hero`, `about`, `works`, `skills`, and `experiences`. The response contained three projects, twelve skills, and three experience records. The image base URL was `https://i.ibb.co`.

This establishes availability at review time only. Image availability, link destinations, service ownership, editing permissions, and uptime were not verified.

## Review limits

The following were not performed:

- Browser visual review, mobile interaction testing, or screenshots.
- Keyboard, screen-reader, or measured contrast testing.
- Lighthouse, Core Web Vitals, or network performance measurement.
- Email delivery testing or legacy backend submission.
- Credential validity checks, penetration testing, or exploit attempts.
- Production hosting inspection or deployment verification.
- A separate standalone TypeScript command; type validation ran through `next build`.

UI findings therefore describe source evidence and potential interaction risks, not a completed browser accessibility audit.

## Future verification

After implementation, record the selected runtime and dependency versions, rerun installation/build/lint/audit, and add targeted checks for content failure handling, contact behavior, and browser accessibility. Refresh this baseline when behavior materially changes.

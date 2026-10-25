# Project documentation

Baseline review date: **25 October 2026**.

This folder preserves the original review and documents the migrated application.

## Current application

- [Current architecture](current-architecture.md)
- [Current dependencies](dependencies-current.md)
- [Security design](security.md)
- [UI components](ui-components.md)
- [Original design reference and restoration](original-design.md)
- [Responsive layout and typography](responsive-typography.md)
- [Migration verification](migration-verification.md)
- [Setup and operations](../README.md)

## Pre-migration baseline

| Document                                      | Contents                                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [Architecture](architecture.md)               | Application structure, rendering, components, content contract, and external dependencies |
| [Dependencies](dependencies.md)               | Locked versions, registry comparison, development tools, and upgrade considerations       |
| [Review findings](review-findings.md)         | Security, reliability, functionality, accessibility, and maintenance findings             |
| [Improvement roadmap](improvement-roadmap.md) | Ordered work plan with completion criteria                                                |
| [Verification](verification.md)               | Checks performed, results, and limits of the review                                       |

## Original project summary

The application is a personal portfolio built with Next.js Pages Router, React, TypeScript, and Tailwind CSS. It renders a single homepage containing hero, biography, experience, skills, projects, and contact sections.

The homepage fetches external JSON on every request using server-side rendering. Images load from a separate external host. The contact form opens an email client; its backend submission is disabled.

The component organization is appropriate for the project's size. The main priorities are dependency security, external data handling, contact behavior, and accessibility.

## Maintaining these documents

- Update findings and roadmap status when work is implemented and verified.
- Recheck registry versions and security advisories before upgrading; version snapshots age quickly.
- Record new verification results separately from the baseline results.
- Keep credentials and secret values out of documentation.

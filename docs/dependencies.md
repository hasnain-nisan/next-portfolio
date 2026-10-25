# Dependencies and tooling

Snapshot date: **25 October 2026**.

Project versions below are resolved from `package-lock.json`, not inferred from semver ranges. Registry versions were retrieved from npm's `latest` metadata during the review. These are historical comparison values, not a tested compatible upgrade set.

## Runtime dependencies

| Package                   | Locked | Registry latest | Role                              |
| ------------------------- | ------ | --------------- | --------------------------------- |
| `next`                    | 13.0.0 | 16.4.3          | Framework and rendering           |
| `react`                   | 18.2.0 | 19.3.1          | Component model                   |
| `react-dom`               | 18.2.0 | 19.3.1          | DOM rendering and hydration       |
| `axios`                   | 1.1.3  | 1.20.0          | HTTP requests                     |
| `framer-motion`           | 7.6.2  | 14.6.0          | Animation                         |
| `swiper`                  | 8.4.4  | 14.3.0          | Carousels                         |
| `react-icons`             | 4.6.0  | 5.7.0           | Icons                             |
| `react-social-icons`      | 5.15.0 | 6.27.0          | Social links                      |
| `react-simple-typewriter` | 4.0.5  | 5.0.1           | Hero typing effect                |
| `react-toastify`          | 9.1.1  | 11.1.0          | Notifications                     |
| `react-tooltip`           | 4.4.3  | 6.0.9           | Tooltips                          |
| `tailwind-scrollbar`      | 2.0.1  | 4.0.2           | Scrollbar styling plugin          |
| `mailto-link`             | 2.0.0  | 2.0.0           | Imported but unused mailto helper |

## Development dependencies

| Package              | Locked  | Registry latest | Role                        |
| -------------------- | ------- | --------------- | --------------------------- |
| `typescript`         | 4.8.4   | 7.0.2           | Type checking               |
| `tailwindcss`        | 3.2.1   | 4.3.3           | Utility CSS generation      |
| `postcss`            | 8.4.18  | 8.5.31          | CSS processing              |
| `autoprefixer`       | 10.4.13 | 10.6.1          | CSS vendor prefixes         |
| `eslint`             | 8.26.0  | 10.13.0         | Static linting              |
| `eslint-config-next` | 13.0.0  | 16.4.3          | Next.js lint rules          |
| `@types/node`        | 18.11.8 | 26.6.5          | Node type declarations      |
| `@types/react`       | 18.0.24 | 19.3.0          | React type declarations     |
| `@types/react-dom`   | 18.0.8  | 19.3.0          | React DOM type declarations |

## Currency and support

The locked stack largely reflects late-2022 versions. Next.js 13 is explicitly listed as unsupported in the [official support policy](https://nextjs.org/support-policy). React's current documentation covers the 19.3 line in the [official version index](https://react.dev/versions).

Package metadata source: [npm registry](https://registry.npmjs.org/). Exact values should be refreshed before implementation.

## Local tooling and scripts

| Item                       | Baseline                                            |
| -------------------------- | --------------------------------------------------- |
| Package manager            | npm; lockfile format version 2                      |
| Local verification runtime | Node 22.18.0, npm 10.9.3                            |
| Development                | `npm run dev` runs `next dev`                       |
| Build                      | `npm run build` runs `next build`                   |
| Production                 | `npm start` runs `next start`                       |
| Lint                       | `npm run lint` runs `next lint`                     |
| Type checking              | Strict mode; also performed by the production build |
| Test script                | Not configured                                      |
| CI workflow                | Not present                                         |

Node and npm versions are not pinned in the repository. `@types/node` specifies type declarations, not the actual runtime.

## Upgrade considerations

- Upgrade Next.js and its associated lint configuration together, checking supported React and Node versions.
- Keep React, React DOM, and their type packages aligned.
- Select Node types for the chosen runtime rather than automatically selecting the highest available version.
- Review migration guidance for Next.js, Tailwind, ESLint, Swiper, tooltips, and animation libraries before crossing major versions.
- The existing `next lint` command and framework configuration must be checked against the chosen Next.js release.
- Tailwind v4 is a migration, not merely a version replacement; review CSS entry points, PostCSS integration, plugin compatibility, and utility behavior.
- Remove unused dependencies before upgrading them.
- Do not treat `npm audit fix --force` as a complete upgrade strategy.
- App Router adoption is a separate architecture decision; the existing Pages Router can be retained during the initial framework upgrade.

For baseline security counts and interpretation, see [verification](verification.md).

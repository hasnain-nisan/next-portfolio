# Current dependency inventory

Updated 25 October 2026. Versions are pinned for reproducible installs.

## dependencies

| Package                            | Version |
| ---------------------------------- | ------- |
| @better-auth/mongo-adapter         | 1.7.13  |
| @fontsource-variable/manrope       | 5.3.0   |
| @fontsource-variable/source-sans-3 | 5.3.1   |
| better-auth                        | 1.7.13  |
| class-variance-authority           | 0.7.1   |
| clsx                               | 2.1.1   |
| lucide-react                       | 1.61.0  |
| mongodb                            | 7.7.0   |
| next                               | 16.4.3  |
| radix-ui                           | 1.8.1   |
| react                              | 19.3.1  |
| react-dom                          | 19.3.1  |
| server-only                        | 0.0.1   |
| tailwind-merge                     | 3.7.0   |
| tw-animate-css                     | 1.4.0   |
| zod                                | 4.6.7   |

## devDependencies

| Package                   | Version                           |
| ------------------------- | --------------------------------- |
| @playwright/test          | 1.64.1                            |
| @tailwindcss/postcss      | 4.3.3                             |
| @types/node               | 22.20.5                           |
| @types/react              | 19.3.0                            |
| @types/react-dom          | 19.3.0                            |
| @typescript/native        | npm:typescript@7.0.2              |
| eslint                    | 10.13.0                           |
| mongodb-memory-server     | 11.3.0                            |
| prettier                  | 3.9.10                            |
| tailwindcss               | 4.3.3                             |
| tsx                       | 4.23.15                           |
| typescript                | npm:@typescript/typescript6@6.0.2 |
| typescript-eslint         | 8.72.0                            |
| @next/eslint-plugin-next  | 16.4.3                            |
| @eslint/js                | 10.0.1                            |
| globals                   | 17.13.0                           |
| eslint-plugin-react-hooks | 7.1.1                             |
| @axe-core/playwright      | 4.14.0                            |

## Compatibility choices

TypeScript 7 supplies the native checker via @typescript/native. The typescript alias supplies the official TypeScript 6 API required by typescript-eslint and other API consumers. Node declarations intentionally follow the supported Node 22 runtime rather than the newest Node major.

ESLint 10 uses the current TypeScript, React Hooks, and Next.js plugins directly. This avoids the older ESLint peer ranges pulled by eslint-config-next. Legacy dependencies with no remaining use were removed rather than carried into the new architecture.

# Architecture

> Historical pre-migration baseline. See [current architecture](current-architecture.md) for the implemented application.

## Scope

This repository contains a single-page personal portfolio and one unused starter API route. It has no local database, authentication system, content editor, or functioning message-delivery backend.

## Request and rendering flow

1. A visitor requests `/`.
2. Next.js runs `getServerSideProps()` in `pages/index.tsx`.
3. The function calls `fetchData()` from `api/index.tsx`.
4. Axios retrieves portfolio JSON from the configured npoint.io endpoint.
5. The response is passed to `Home` as `data` and rendered into HTML.
6. React hydrates the page in the browser.
7. Animation, carousel, tooltip, and form interactions run in the browser.
8. Images load from URLs assembled using `data.url` and each image path.

Server-side rendering means content retrieval occurs at request time. There is no explicit application-level cache, fetch timeout, fallback content, or runtime schema validation in the current data helper.

## Repository map

| Location              | Responsibility                                                           |
| --------------------- | ------------------------------------------------------------------------ |
| `pages/_app.tsx`      | Wraps pages and imports global CSS                                       |
| `pages/index.tsx`     | Fetches content, declares the page data type, and composes sections      |
| `pages/api/hello.ts`  | Starter `/api/hello` route returning sample JSON                         |
| `api/index.tsx`       | Shared HTTP helper module; this directory does not define Next.js routes |
| `components/`         | Eleven presentation and interaction components                           |
| `styles/globals.css`  | Tailwind layers, shared classes, scrollbar and carousel overrides        |
| `styles/toastify.css` | Locally copied toast-library stylesheet                                  |
| `public/`             | Favicon and starter Vercel asset                                         |
| `next.config.js`      | Enables React Strict Mode and SWC minification                           |
| `tailwind.config.js`  | Content paths, custom animation, and scrollbar plugin                    |
| `postcss.config.js`   | Tailwind and Autoprefixer integration                                    |
| `tsconfig.json`       | Strict TypeScript configuration                                          |
| `.eslintrc.json`      | Extends `next/core-web-vitals`                                           |

## Component composition

| Component          | Behavior                                                                       |
| ------------------ | ------------------------------------------------------------------------------ |
| `Header`           | Social profile links and contact navigation                                    |
| `Hero`             | Profile image, typewriter text, and anchor navigation                          |
| `BackgroundCircle` | Decorative motion and CSS circle animations                                    |
| `About`            | Biography title, description, and image                                        |
| `WorkExperience`   | Responsive Swiper carousel of employment records                               |
| `ExperienceCard`   | Company details, dates, technology icons, and HTML bullet content              |
| `Skills`           | Responsive skill grid and hover instructions                                   |
| `Skill`            | Skill image and tooltip; proficiency markup is commented out                   |
| `Projects`         | Swiper carousel of project records                                             |
| `Project`          | Screenshot, description, technologies, and external project link               |
| `ContactMe`        | Contact information, controlled form fields, validation, and mailto navigation |

`Home` also renders the home anchor control, tooltip provider, and toast container.

## Content contract

The external JSON contains these top-level fields:

| Field         | Used by the application                                        |
| ------------- | -------------------------------------------------------------- |
| `url`         | Base host for image paths                                      |
| `hero`        | Image and `tags`, currently encoded as a JSON string           |
| `about`       | Title, image, and description                                  |
| `experiences` | Company, role, dates, technology stacks, and `key_points` HTML |
| `skills`      | Name, icon, and numeric expertise                              |
| `works`       | Project name, image, description, URL, and technology stacks   |

The live response observed during review contained three experiences, twelve skills, and three projects. It also supplied record IDs and metadata not consistently represented in local types.

The current image base URL was `https://i.ibb.co`. Content and media therefore have separate availability dependencies.

TypeScript declarations describe expected data but do not validate network responses. The existing `end_date: string` declaration also conflicts with rendering code that handles `null`.

## State and navigation

- Content flows downward through component props.
- `ContactMe` keeps its four form values in local React state.
- Hero text changes through the typewriter library.
- Navigation uses fragment links such as `#about` and `#projects` within a scrolling page container.
- Most sections use fixed viewport height, scroll snapping, and entrance animations.
- No global state manager is present or currently necessary.

## Contact flow

Submission prevents the default form action and performs client-side checks. If accepted, it assigns a manually constructed `mailto:` URL to `window.location.href`.

The form does not confirm delivery. It depends on the visitor having a configured email application. The entered email is not included in the composed body, and the destination differs from the address displayed on the page.

A legacy helper targets a localhost API and appends a hardcoded token. Its call from the form is commented out. No corresponding backend implementation exists in this repository.

## Deployment implications

The current homepage requires request-time Next.js rendering. `npm run build` creates the production build; `npm start` serves it. A static-only deployment would require changing the current rendering/data strategy.

Deployment configuration, runtime version pinning, and CI workflows are not committed. The README mentions Vercel, but that is not evidence of the actual hosting setup.

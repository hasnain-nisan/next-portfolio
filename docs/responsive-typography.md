# Responsive layout and typography

> The public layout and font changes described below were superseded by the [original design restoration](original-design.md). The public portfolio now keeps its original system font, full-screen sections, and animations. The admin studio retains the self-hosted font pairing and responsive controls. This document records the earlier responsive pass.

Updated 25 October 2026. The charcoal-and-amber palette and portfolio section order are preserved.

## Typography decisions

The previous Arial-only system used large breakpoint jumps for headings, small card copy, and fixed spacing. The new pairing uses **Manrope** for headings and **Source Sans 3** for body copy, forms, and navigation. System monospace remains reserved for short technical labels and dates.

Both fonts are variable WOFF2 files bundled through pinned Fontsource packages and `next/font/local`. They are served by the application with swap loading, preloading, and adjusted fallback metrics; neither build nor runtime requests a Google Fonts stylesheet. Only the normal Latin subsets are loaded, approximately 54 kB combined before HTTP overhead. Other scripts and italic text use browser fallback/synthesis as needed.

Font licenses are shipped under `public/font-licenses/`. Sources: [Manrope](https://fontsource.org/fonts/manrope), [Source Sans 3](https://fontsource.org/fonts/source-sans-3).

| Element                             | Scale / behavior                                           |
| ----------------------------------- | ---------------------------------------------------------- |
| Hero heading                        | Fluid 2–4.5 rem; bounded to 20 characters per line         |
| Section heading                     | Fluid 1.75–3 rem; balanced wrapping and bounded measure    |
| Card heading                        | Fluid 1.125–1.5 rem                                        |
| Biography and section introductions | Fluid 1–1.125 rem; 1.75 line height                        |
| Project/experience descriptions     | 1 rem; 1.7 line height                                     |
| Form fields                         | 1 rem at every breakpoint; minimum 44 px control height    |
| Secondary labels                    | Smaller than body copy, with restrained uppercase tracking |

Rem-based limits respect browser text preferences. Copy remains in content-sized containers rather than fixed-height boxes. Long URLs/names can wrap. Biography text is bounded to a readable line length.

## Layout rules

- Page gutters scale from 1–3 rem and account for horizontal safe-area insets.
- Sections scale from 3.5–7.5 rem of vertical space; related content uses a shared fluid gap.
- Cards and contact panels share fluid padding, without duplicate card-wrapper padding.
- Hero portrait, title, and button spacing scale independently; short landscape screens do not force a viewport-height hero or sticky header.
- Main navigation switches to compact mode below 1024 px. Its row can wrap under text enlargement.
- Skills use two, three, or four columns according to available width.
- Carousels show a readable 92%-width card below 768 px, two cards above that, and three experience cards only at 1200 px and above.
- Admin headers/content use fluid gutters, form inputs stay readable on tablets, and the desktop sidebar scrolls independently on short screens.
- Buttons and form inputs have touch-friendly minimum dimensions. Content is not hidden to conceal page overflow.

## Browser verification

The Playwright verification script covers public widths of 280, 320, 360, 390, 430, 560, 640, 768, 820, 1024, 1280, 1440, 1920, and 2560 px, plus short landscape viewports. It checks page overflow, readable mobile carousel widths, distinct font families, bounded display sizing, enlarged text, and text-spacing overrides.

The admin check visits Profile, Experience, Skills, Projects, Contact, Search & sharing, and Account at 280, 320, 390, 768, 1024, 1440, and 2560 px. Existing authentication, publishing, inbox, accessibility, password-change, and logout checks remain in place.

These are browser-based representative checks, not a claim of physical testing on every device or browser engine. Generated screenshots remain in the ignored `test-results/` directory.

The expanded browser run passed: all listed widths and admin sections, short landscapes, 200% text enlargement with spacing overrides, automated accessibility checks, and the existing authenticated editing/inbox/account flows. No browser JavaScript or CSP errors were recorded.

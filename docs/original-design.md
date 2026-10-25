# Original portfolio design

The public portfolio uses commit `700bd8660b4c2d3b4a75da1c014503b6d5b434c2` and [the deployed portfolio](https://nisan-portfolio.vercel.app/) as its visual reference. The restoration is applied on top of the App Router, admin studio, and responsive work; existing commits are retained.

## Preserve these details

- Six full-screen sections, vertical scroll snapping, and smooth anchor navigation.
- Charcoal `#242424`, amber `#F7AB0A`, gray text, and the original system sans-serif font.
- Social icons at the upper left, email/contact link at the upper right, and a circular home control at the bottom.
- Centered round portrait, widely tracked uppercase name, repeating typewriter text, and concentric animated rings.
- About portrait beside the text on desktop and above it on mobile, with the original underlined title treatment.
- Experience cards with circular logos, technology icons, dates, and a scrollable bullet list. One card below 640px, two at 640px, three at 1150px.
- A centered circular skill grid with hover/focus labels.
- One project per slide, amber navigation arrows, and the skewed amber background band.
- Centered contact details and the original rounded form layout.

## Motion

The header enters from opposite sides over 1.5 seconds. The portrait reveals over 2 seconds; sections scale and fade over 1.3 seconds; About's portrait uses 1.2 seconds; other images use 1 second. Skills fade over 1.5 seconds. Sliders move over 1.5 seconds. The typewriter pauses for 2 seconds between phrases. Hero rings use an initial 2.5-second sequence plus repeating pulse/ping effects.

CSS keyframes and IntersectionObserver reproduce these effects without reintroducing the old framework or animation dependencies. Reduced-motion preferences disable animation and show a static phrase. Slider controls support buttons, keyboard arrows, and touch swipes; inactive slides are inert.

## Modern features retained

The public page still receives validated content from the existing server-side portfolio store. Admin publishing, private email/password authentication, MongoDB, revision conflict checks, API protections, and the message inbox remain intact. Original technology image URLs are retained in the content as optional `icon` properties. The admin's Technologies field accepts `Name | https://example.com/icon.png`; names alone fall back to the matching skill icon or a text label. Icon URLs receive the same HTTPS validation as other images. Contact submissions use the secure API when MongoDB is configured, or an encoded mailto link when it is unavailable.

Styles live in `app/portfolio.css` and are scoped to the public portfolio. The admin studio retains its existing font and controls. Short screens allow content to grow instead of clipping it. Small screens retain the original composition with narrower gutters, wrapping content, and accessible touch controls.

Future responsive fixes should preserve this visual reference. Avoid replacing the public page with a different navigation, card system, font pairing, or section hierarchy.

## Fidelity checks and limitations

Browser tests include measured desktop geometry at 1440×900 for the About portrait and text column, experience logo, skill circles, project image/title, and contact fields, with a one-pixel tolerance. Mobile checks use measured geometry at 390×844. Screenshots cover all six sections on desktop and mobile, plus public widths from 280 to 2560 pixels and the existing admin/inbox integration checks. Browser tests use a separate `.next-browser-test` directory so production builds cannot remove their cache.

The original gray text palette is deliberately preserved at the owner's request. It has existing contrast limitations; public-page contrast findings remain recorded in `test-results/accessibility.json`, while other automated accessibility findings fail the test. The admin's accessibility checks remain strict. This restoration does not claim complete WCAG conformance. Third-party image URLs are preserved as provided, including references that may return the host's missing-image placeholder.

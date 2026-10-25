# Current architecture

Migration date: 25 October 2026. The original architecture document is preserved as a pre-migration baseline.

## Structure

| Location                            | Responsibility                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `app/layout.tsx`, `app/globals.css` | Root document and shadcn theme tokens                                           |
| `app/page.tsx`                      | Server-rendered portfolio, metadata, safely serialized structured data          |
| `components/portfolio/`             | Public sections, navigation, image fallback, scroll carousels, and contact form |
| `components/ui/`                    | Local components sourced from the official shadcn/ui registry                   |
| `app/admin/`, `components/admin/`   | Protected studio, private login, account controls, and inbox                    |
| `app/api/`                          | App Router route handlers                                                       |
| `lib/schema.ts`                     | Shared Zod validation and inferred types                                        |
| `lib/auth-core.ts`, `lib/auth.ts`   | Better Auth configuration and server-only authorization                         |
| `lib/db.ts`, `lib/content-store.ts` | MongoDB pooling, indexes, and atomic revision checks                            |
| `lib/content.ts`                    | Tagged content cache and bundled fallback                                       |
| `lib/http.ts`, `lib/rate-limit.ts`  | HTTP boundaries and database-backed limits                                      |
| `proxy.ts`                          | Per-request CSP nonce and admin response headers; no authorization decisions    |
| `scripts/`, `tests/`                | Provisioning, recovery, seeding, browser verification, and automated tests      |

## Rendering and publishing

The App Router server page reads validated content through a tagged Next.js data cache. MongoDB content revalidates after five minutes; a successful admin write explicitly expires the cache tag. Without a document, the bundled snapshot is used. Database read failure also falls back to the snapshot with a generic server diagnostic. The old JSON service is no longer a runtime dependency.

The cache key includes a hash of the configured connection/database so changing environments cannot reuse another database's cached portfolio. Robots and sitemap routes also resolve the application origin at runtime.

HTML is dynamically rendered to support per-request CSP nonces. Cached content avoids repeated database reads. User-authored content is rendered as text. Structured data is generated JSON with `<` escaped and a nonce.

The server checks the current database session and `ADMIN_EMAIL` before rendering the studio. Every protected API repeats authorization. The editor sends `{ content, revision }`; an atomic MongoDB update requires the expected revision and increments it. A stale save returns 409. Both client and server validate content; the server remains authoritative.

The studio is a structured form editor. Publishing immediately updates the live document. Unpublished browser edits are not persistent drafts; there is no approval or revision-restore UI.

## Collections

| Collection                                                | Data                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------- |
| `portfolio`                                               | Singleton `_id: main`, content, revision, update time, and editor ID |
| `messages`                                                | Private contact messages with 90-day expiration                      |
| `user`, `account`, `session`, `verification`, `rateLimit` | Better Auth-managed authentication data                              |
| `limits`                                                  | HMAC-hashed application request buckets with expiration              |

Provisioning/seed commands create indexes. Credentials and sessions are never returned by portfolio or inbox APIs.

## API surface

| Method and path                   | Behavior                                                     |
| --------------------------------- | ------------------------------------------------------------ |
| `GET /api/auth/get-session`       | Session lookup                                               |
| `POST /api/auth/sign-in/email`    | Private password login                                       |
| `POST /api/auth/sign-out`         | Session revocation                                           |
| `POST /api/auth/change-password`  | Current-password-verified change                             |
| Other `/api/auth/*` paths         | Rejected; signup is not exposed                              |
| `GET /api/admin/portfolio`        | Authorized editor content and revision                       |
| `PUT /api/admin/portfolio`        | Authorized validated publish                                 |
| `POST /api/contact`               | Validated/rate-limited message ingestion                     |
| `GET /api/admin/messages`         | Authorized inbox with cursor pagination, 50 records per page |
| `DELETE /api/admin/messages?id=…` | Authorized permanent message deletion                        |

## UI

shadcn/ui supplies form controls, buttons, cards, badges, switches, and confirmation dialogs; Tailwind v4 remains its styling foundation. Unused legacy Axios, Swiper, tooltip, toast, typewriter, and animation libraries were removed.

The palette, section order, centered hero/circle decoration, portrait biography, experience cards, skill grid, projects, and contact section remain. Content-driven sizing replaces fixed nested viewport scrolling. Proficiency is visible without hover. Native scroll carousels include explicit controls.

Only `i.ibb.co` is permitted through the server image optimizer. Other HTTPS image URLs load unoptimized in the browser, avoiding arbitrary server-side image fetching.

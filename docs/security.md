# Security design

These controls address specific risks; they do not establish immunity to attacks. Review production infrastructure and keep packages patched.

## Authentication

- Better Auth handles hashing, signed cookies, database sessions, and revocation.
- Public signup is disabled and excluded from the HTTP route allowlist.
- Local provisioning is restricted to `ADMIN_EMAIL`; no bootstrap HTTP endpoint exists.
- Server pages and protected route handlers independently verify the current session and email allowlist.
- Cookie session caching is disabled. Sessions expire after eight hours.
- Cookies are HttpOnly, SameSite=Lax, and Secure on HTTPS.
- Passwords require 8–128 characters. Password changes verify the current password and revoke other sessions.
- Recovery requires privileged CLI/database access; there is no public reset-email endpoint.

## API and data boundaries

- Mutations require the exact configured Origin and reject cross-site fetch metadata. Better Auth's CSRF/origin checks remain enabled.
- JSON parsing bounds actual streamed bytes as well as declared length.
- Strict schemas reject unknown content fields, unsafe URLs, invalid dates, and excessive collection/text sizes.
- Queries use validated fields rather than request objects. Atomic revision checks prevent lost updates.
- API responses disable caching and avoid exposing infrastructure exception details.
- Content is rendered as text; application-generated structured data is escaped safely.

## Abuse and browser controls

- Authentication rate limits use SQLite. Login adds global, per-email, and client limits.
- Contact has global/client/email limits and a honeypot. Messages expire after 90 days and are purged during later inbox or contact activity.
- Application bucket keys are HMAC-hashed and expire. Message records still contain the contact information needed to reply.
- Only trust a client-IP header overwritten by your own proxy. Otherwise shared client buckets intentionally trade throughput for safer defaults.
- Pages use per-request nonces and a strict-dynamic script policy. Production scripts do not allow unsafe-inline/eval. Development allows eval and websocket connections for tooling.
- Inline styles remain permitted for React/component styling; this is a deliberate CSP tradeoff.
- Headers restrict framing, object embedding, base URLs, form destinations, MIME sniffing, referrers, and device features. HSTS is enabled in production.
- Admin noindex/robots directives are discovery controls, never authorization.
- External links use noopener/noreferrer. HTTPS URLs reject embedded credentials.
- The image optimizer has a narrow host allowlist; other images are browser-loaded.

## Uploads and sensitive files

- Only signed-in admin sessions can upload. Origin checks, rate limits, and size limits apply.
- Upload type comes from file bytes, not the client name. Allowed types are JPG, PNG, WebP, GIF, and AVIF up to 5 MB. SVG and other files are rejected.
- Files get a random UUID name in `public/uploads` and are recorded in the SQLite `uploads` table.
- The proxy returns 404 for `/data`, `/scripts`, `/lib`, `/docs`, `/tests`, `/public`, dotfiles, source/config/JSON files, and database files. It also serves only valid image names under `/uploads`.
- `data/portfolio.sqlite`, `data/portfolio.json`, and `.env*` are outside `public`, so Next.js does not serve them. Do not add them to `public`.
- The SQLite file gets owner-only permissions on POSIX systems.

## Deployment requirements

Use HTTPS and the exact application origin; store a random authentication secret in your host's secret store. Put the SQLite file on a persistent disk, restrict filesystem permissions, and enable backups. Run the app as one instance with a local disk; do not share the SQLite file over a network drive. Run account provisioning before accepting traffic. Restrict server/CLI access and never retain `ADMIN_PASSWORD` as a long-lived variable.

Validate reverse-proxy behavior on the actual deployment. Monitor failed login/publishing activity and availability. Rotate the old repository token if it was active; removing it from current source does not erase Git history.

## Scope limits

Single-admin password access is implemented; MFA and OAuth are not configured. Contact saves to an inbox without outbound email notifications. Images can be uploaded to local disk or set as URLs. Uploaded files live on the local disk, so use persistent storage and backups. There is no persistent draft history or approval workflow. Database outages can prevent admin operations; the public page can show an older bundled snapshot instead of the latest published content.

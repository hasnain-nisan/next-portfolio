# Nisan Portfolio

A responsive portfolio with a private content studio, built with Next.js App Router, React, TypeScript, shadcn/ui, Better Auth, and MongoDB. The public site retains the original charcoal-and-amber identity and section order.

## Requirements and development

Use Node 22.18+ in the 22.x line, or Node 24+, with npm 10+. The baseline runtime is pinned in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Without configuration, the public site displays the existing content preserved in `data/portfolio.json`. Admin login displays setup instructions; contact offers direct email.

## MongoDB and private admin setup

1. Copy `.env.example` to `.env.local`.
2. Set `MONGODB_URI` and `MONGODB_DB` for a local MongoDB instance or Atlas. Use a dedicated user restricted to this application's database.
3. Set `BETTER_AUTH_URL` to the exact origin, such as `http://localhost:3000`. Production requires HTTPS.
4. Generate a secret and place the result in `BETTER_AUTH_SECRET`:

   ```sh
   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
   ```

5. Set `ADMIN_EMAIL` to the single authorized administrator.
6. Set `MONGODB_TRANSACTIONS=true` for Atlas or a replica set. Leave it false for standalone MongoDB.
7. Create indexes/account and optionally import the bundled content:

   ```sh
   npm run admin:create
   npm run content:seed
   ```

Provisioning prompts for a hidden password of 14–128 characters. Public signup remains disabled. Seeding inserts only missing content and never overwrites an existing portfolio.

Restart the development server after environment changes. Open [the admin login](http://localhost:3000/admin/login).

## Using the studio

Edit profile details, biography, experience, skills, projects, contact links, and search metadata. Add, remove, and reorder collection items. **Publish changes** validates and saves the complete content document. An open public tab may need a refresh.

Unpublished edits stay in browser memory. The studio shows unsaved changes and warns before unloading. Revision checks reject stale saves from another tab. After a conflict, preserve any text you need, reload, and reapply your intended changes.

Images use HTTPS URLs. The bundled image host is optimized by Next.js; other hosts load directly in the browser. File uploads are not included.

## Messages and account recovery

Configured contact submissions are stored in a private inbox; notification emails are not sent. Messages expire after 90 days using an asynchronous MongoDB TTL index. The form has server-side validation, origin checks, a honeypot, and rate limits.

Use **Account** to change your password and revoke other sessions. For recovery with privileged server/database access:

```sh
npm run admin:reset-password
```

This prompts for a replacement password and revokes all sessions. There is no public reset-email flow. Changing `ADMIN_EMAIL` does not rename an existing account; provision the intended account explicitly.

Automation can supply `ADMIN_PASSWORD` temporarily through the process environment. Do not store it in committed files, command-line arguments, shell history, or long-lived deployment variables.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:browser
```

Unit/integration tests cover validation, HTTP boundaries, MongoDB concurrency, authentication, and rate limits. Database tests use an isolated `mongodb-memory-server` instance and may download a MongoDB binary on first use.

Browser tests start an isolated database and development server on port 3100. Install Chromium with `npx playwright install chromium`, or set `PLAYWRIGHT_CHANNEL=msedge` when Edge is installed. Screenshots/logs are written to ignored `test-results/`. Production credentials are never required for these tests.

TypeScript 7 provides the `tsc` checker through `@typescript/native`. The `typescript` alias supplies Microsoft's TypeScript 6 compatibility API for ESLint and other API consumers, following the [official side-by-side guidance](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0).

## Production

```sh
npm run build
npm start
```

Configure all server variables on your host, use HTTPS, restrict MongoDB access, and enable backups. Run provisioning/index creation with the same database configuration before accepting traffic. Never prefix secrets with `NEXT_PUBLIC_`.

Set `TRUSTED_IP_HEADER` only when your reverse proxy strips client values and overwrites that header. Without it, the app deliberately uses shared client buckets alongside per-email limits. Verify edge behavior on the actual deployment.

See [current architecture](docs/current-architecture.md), [security](docs/security.md), [migration verification](docs/migration-verification.md), and [the documentation index](docs/README.md).

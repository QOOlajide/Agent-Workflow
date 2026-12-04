# Career agent frontend

Approved landing and single-screen onboarding designs, implemented in Next.js App Router, React, TypeScript, Tailwind CSS v4 and Lucide icons. Node.js 20.9+ required (use a supported current LTS).

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run typecheck` and `npm run build` before merging.

## Routes
- `/`: static hero and activity example; interactive product demonstration; CTA-only final section.
- `/onboarding`: local file picker or sample resume, conditional 2×2 preferences, custom roles, activation validation.
- `/queue`: placeholder for the future main application.

## Architecture
Server Components for page shells, header and activity. Client Components only for demo tabs and onboarding state. Shared CSS design tokens, native links, semantic form groups, keyboard-accessible buttons, responsive single-column mobile form. Small arrays are intentionally used for bounded selection groups.

## Prototype boundaries
No authentication, backend, actual parsing, search activation, analytics, or real profile editing. Local file selection checks extension and size only; no bytes are transmitted. Sample import uses fictional data. A real file does not produce inferred roles. Preferences only (not file contents) are saved in sessionStorage on demo submission. Replace this with validated authenticated API calls before production. Server-side file validation, upload security, retention consent, error handling, idempotent activation, observability and accessibility testing remain necessary. Login and legal text are explicitly placeholders. Dependencies are version ranges, not verified latest releases. No lockfile is included. This project has not been built or browser-tested in the authoring environment.

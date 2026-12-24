# AGENTS.md — client (Next.js)

GoPlay Infra: public website with 3D, online shop, customer account and admin panel.
Read `../docs/architecture.md` and `../docs/go-play-infra-prd.md` before large changes. If code and docs disagree, ask.

## Stack
Next.js 16 (App Router), React, TypeScript (strict), Tailwind, shadcn/ui, React Hook Form, Zod, GSAP, Lenis, Three.js with React Three Fiber and drei, Drizzle (sessions only).

## Commands
```
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test          # Vitest
pnpm test:e2e      # Playwright
pnpm build
pnpm gen:api       # types from FastAPI OpenAPI
```

## Structure
- `src/app/` routing only; keep pages thin
- `src/features/<name>/` components, actions.ts, queries.ts, schemas.ts, types.ts
- `src/components/` ui, layout, sections, motion, three
- `src/server/` api client, session, data access (server only)
- `src/types/` generated; never edit by hand

## Hard rules
1. The browser never calls FastAPI. Only server code does, through `src/server/api`.
2. Only Next.js handles cookies and sessions.
3. The database is used for sessions only. No business queries here.
4. No business logic such as prices, tax or stock. FastAPI owns it.
5. Every Server Action validates input with Zod and checks session and role.
6. `proxy.ts` only redirects early. It is not the security check.
7. Never expose secrets or add them to `NEXT_PUBLIC_` variables.
8. No Redis.

## Conventions
- Server Components by default; `"use client"` only for interaction, motion or 3D.
- Files in `src/server/` start with `import "server-only"`.
- `cookies()`, `headers()`, `params` and `searchParams` are async.
- Reads: Server Components with `use cache` and `cacheTag` for public data. Never cache per-user data in a shared cache.
- Writes: Server Actions, then `updateTag` for affected pages.
- Route Handlers only for browser fetching; check origin on state changes.
- Use shadcn components before writing new UI. Files in kebab-case, components in PascalCase.
- Money arrives in paise; format only for display.
- Next.js APIs change: check `node_modules/next/dist/docs/` if unsure.

## Motion and 3D
- Public pages only. None in admin or checkout.
- Use `useGSAP` for cleanup; drive Lenis from the GSAP ticker.
- Load 3D with `next/dynamic` and `ssr: false` from a client component.
- Keep text in HTML, provide a poster fallback, respect reduced motion.
- Hero 3D assets stay under 2 MB.

## Done means
Lint, typecheck, tests and build pass. Loading, empty and error states exist. Works on mobile and by keyboard.

## Commits and pull requests
Never list an AI tool as author, co-author or contributor. No `Co-Authored-By` lines for Claude or any other agent, and no "Generated with" lines in commits, PR titles or PR descriptions.

## Ask first
Adding a dependency, changing the auth or session flow, or changing the session table.

## No hardcoding
Follow the "No hardcoding" section in `../README.md`: colors, fonts, text, error messages, routes, config and secrets each have one home.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

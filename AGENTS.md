<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# This repo

Static marketing/SEO site for a cabinet shop. `pnpm check` (tsc + eslint) is the
fast gate. `pnpm verify` is the full one: typegen, check, design tokens,
`pnpm test` (lead delivery contract) and `next build` (needs Google Fonts
access). Package manager is **pnpm**, never npm.

- `src/lib/site.ts` is the only source of NAP (name/address/phone/email). Never
  hardcode contact info in a page or reintroduce `NEXT_PUBLIC_BUSINESS_*` vars.
- Canonical host is the apex `vitrincabinetry.com`; `www` 301s to it in `vercel.json`.
- Contact form posts to the PxlPeak leads API (`src/app/api/contact/route.ts`),
  not to email. There is no database in this app.
- Lightning CSS drops `-webkit-backdrop-filter` when paired with the standard
  property — write only `backdrop-filter`.
- To check a change in a real browser (screenshots, Lighthouse, Core Web
  Vitals), use the `chrome-devtools` MCP server.

## Deploying

Production deploys come only from Git. A push or merge to `main` triggers the
Vercel production build, and a pushed branch or pull request gets a preview.

- Do not run `vercel deploy`, `vercel --prod` or `vercel redeploy` unless the
  owner asks for that specific deploy. A CLI deploy is a second paid build of
  code that Git builds anyway, and it can publish uncommitted work that the
  next Git deploy silently overwrites. From 2026-10-21 to 2026-11-14, 199 CLI
  deploys helped push the Vercel team past its spend cap, which paused every
  site on 2026-11-14.
- Push related commits together. Every push to `main` is a full build.
- `scripts/vercel-ignore-build.sh` (the `ignoreCommand` in `vercel.json`) skips
  the build when only root-level Markdown, root dot-directories, `docs/`,
  `analysis/`, `tmp/`, `outputs/` or test files changed. Markdown below the
  root, such as blog posts, still builds. The canonical copy is
  `tier1/pxlpeak.com/scripts/vercel-ignore-build.sh` in `~/Desktop/websites`:
  edit it there, then copy it to each site.

## Website project rules (PxlPeak Website Kit v3)

Use this repository's conventions, package manager and verified commands. Honor more specific local rules. Inspect the working tree and preserve unrelated changes.

- Define success and the most costly failure. Trace the affected callers, data and tests. Make the smallest complete change.
- Name concepts and units explicitly. Separate decisions from side effects. Compute derived values on demand. Share logic when the same rule must change everywhere. Explain unusual constraints in comments.
- Validate external input. Check permissions server-side near protected operations. Handle failures, retries and concurrent writes explicitly. Keep secrets out of client code, logs and reports.
- Test observable outcomes. For bugs, reproduce the failure and show the fix passing when feasible. Check changed UI on mobile, desktop and keyboard. Inspect the diff. Report results and gaps without weakening checks.
- Use isolated test data. Inspect unfamiliar scripts before running them. Require explicit permission for production changes, external messages, payments, destructive migrations, commits, pushes and deployments.

### PxlPeak tasks

When asked to run a shortcut, read its file under `website-review/`. Run only the requested work. “Preview only” means no project writes. “Chat only” suppresses report files. Isolate artifact-producing checks in read-only tasks.

- Run website audit → `01-WEBSITE-AUDIT.md` · report only
- Clean repository → `02-REPO-CLEANUP.md` · verified removals and consolidation
- Fix audit findings → `03-FIX-AND-IMPROVE.md` · confirmed fixes and tests
- Verify website → `04-VERIFY-AND-RESCORE.md` · report only
- Set up quality checks → `05-SETUP-QUALITY-CHECKS.md` · local tooling, tests and instructions
- Review my changes → `06-REVIEW-CHANGES.md` · read-only

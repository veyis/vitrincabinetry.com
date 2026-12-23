# Website verification (Pass 2): vitrincabinetry.com (2026-12-23)

**Release verdict: Unverified.** All code-fixable defects from `BEFORE_AFTER.md` (`WEB-019` error-link underlines, `WEB-008` `/leave-review` heading skip, guide-form `role="status"`/focus announcement, CI `pnpm build` step, and Stage 02 dead `getProject` cleanup) are fixed and `pnpm verify` exits 0. Verdict stays **Unverified** because owner-blocked items (`WEB-004` P1 claims/pricing, `WEB-010` team photos, `WEB-012` privacy wording, `WEB-018` address/terms) and live lead delivery remain open.

**Mean score: 5.7 (baseline) → 7.4 (Pass 1) → 8.0 (Pass 2, +2.3 vs baseline / +0.6 vs Pass 1)** across all 10 areas.

## Checks

| Check | Result | Scope |
| --- | --- | --- |
| `pnpm verify` | **Passed (exit 0)** | `next typegen`, `tsc --noEmit`, `eslint`, `verify:design-tokens` (14 contrast pairs), 14/14 unit tests, `next build` (75 static pages) |
| Portfolio SEO checker | **Passed** | `0 error · 0 warn · 1 info` (FAQPage kept intentionally) |

## Pass 2 changes verified

| ID | Result | Evidence |
| --- | --- | --- |
| WEB-019 (P2) | **Verified (code & build)** | `src/app/contact/ContactForm.tsx:208-216` underlines both `tel:` and `mailto:` links inside the error alert. |
| WEB-008 remainder (P3) | **Verified (live Chromium)** | `src/app/leave-review/page.tsx:62` changed `<h3>` to `<h2>` (preserving visual styles); live Chromium confirms `["H1","H2"]` with zero heading skip. |
| Estimator default town (P3) | **Verified (live Chromium)** | `src/app/page.tsx:387` drops `townSlug="bucks-county"` on the homepage estimator; live Chromium confirms `/contact` href omits `town=Bucks County & Lehigh Valley` while keeping `layout`, `scenario`, and `range`. |
| Guide form announcement (P3) | **Verified (code & build)** | `src/components/LeadMagnet.tsx` adds `role="status"`, `aria-live="polite"`, `tabIndex={-1}`, and moves focus to the confirmation heading on success. |
| WEB-016 CI build (P3) | **Verified (local; unrun remotely)** | `.github/workflows/ci.yml` now includes `pnpm build` after `verify:design-tokens`. |
| Stage 02 cleanup | **Verified** | Removed unused `getProject` in `src/lib/projects.ts`. Root sales/research docs & `public/` assets retained pending owner decision. |
| WEB-004, 010, 012, 018 | **Blocked (owner)** | Unchanged; await owner copy/photo/legal approvals. |

## Scores

| Area | Baseline | Pass 1 | Pass 2 | Remaining deductions |
| --- | --- | --- | --- | --- |
| Functionality | 3 | 8 | 8 | Production delivery untested; no PDF |
| Business logic | 5 | 6 | 6 | `WEB-004` |
| Maintainability | 7 | 8 | 8 | Dead `getProject` removed; inline styles & root docs remain |
| UX | 4 | 7 | 8 | `WEB-019` closed; `WEB-010` team photos remain |
| Accessibility | 6 | 8 | 9 | `WEB-008`, `WEB-019`, guide focus closed; live screen-reader check pending |
| Performance | 7 | 8 | 8 | Carried over |
| Security and privacy | 6 | 7 | 7 | `WEB-012` |
| Backend and data | 6 | 8 | 8 | Per-instance rate limit |
| SEO | 7 | 7 | 8 | `0 error · 0 warn`; `WEB-004`, `WEB-018` & optional long-title trims remain |
| Delivery | 6 | 7 | 8 | CI now includes `pnpm build`; remote run pending |

Equal mean: `57/10 = 5.7` → `74/10 = 7.4` → `80/10 = 8.0` (**+2.3** vs baseline).

## Remaining next actions

1. Owner: `WEB-004` (consultation fee & claims), `WEB-010` (team photos), `WEB-012` (privacy wording), `WEB-018` (address/terms), and moving root research/PDF docs to `docs/research/`.
2. Commit/push after owner approval to run updated CI and test one live inquiry.

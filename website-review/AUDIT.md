# Website audit: vitrincabinetry.com (2026-12-22)

**Verdict: Blocked.** One inquiry form fails on every submission and the main contact form is clipped on phones and tablets.
**Mean score 5.8** (10 of 10 areas assessed).

## Scope

- Revision `21192a0` (`main`, level with `origin/main`), plus others' uncommitted edits to `AGENTS.md` and `scripts/vercel-ignore-build.sh` and untracked `website-review/`.
- Next.js 16.5.3, React 19.3.1, TS 7.1.2, ESLint 10, Node 26.15.1, pnpm 12.29.0 here (pinned: 12.30.1).
- Static marketing site, 62 sitemap routes plus `/leave-review`. Roles: visitor only. Goal: inquiries and phone calls.
- Critical journeys: `/contact` form, `tel:` links, guide lead magnet, service page → prefilled contact.
- Checks ran in an isolated copy with dummy env values and a local mock lead API. Third-party requests were blocked. Live checks were GET only; no form was submitted anywhere real.

## Test evidence

| Check | Result |
| --- | --- |
| `next typegen`, `pnpm check` (tsc, eslint) | passed |
| `pnpm verify:design-tokens` | passed (14 contrast pairs) |
| `next build --webpack` | passed, 75 static pages |
| `next build` (Turbopack) | blocked inside the agent sandbox (Google Fonts fetch); passed outside it |
| Portfolio SEO checker | passed: 0 error, 0 warn, 1 info |
| `pnpm knip` | failed: 1 unused file, 1 devDependency (false positive), 5 exports, 3 types |
| `pnpm audit` | 2 moderate, both dev-only via `checkly`; `--prod` clean |
| 63 routes at 390/768/1440 (status, h1, console, images, links) | 1 broken asset; other console errors are local-only `/_vercel/*` |
| axe (WCAG 2.2 A/AA + best practice) at 390 and 1440 | serious findings, WEB-007/008 |
| Contact API: validation, upstream failure, rate limit, both delivery paths | passed except WEB-001, WEB-011, WEB-015 |
| `pnpm test:a11y` | skipped: it reuses whatever is on port 3000 (WEB-016); covered by the sweep above |
| Checkly monitors, `pnpm links:check` | skipped (hosted / live crawl) |
| Unit or integration tests | none existed at audit time |

## Findings

### P1

**WEB-001 · Lead magnet rejects every submission** · `src/components/LeadMagnet.tsx:21`, `src/app/api/contact/route.ts` (required list)
- Expected: the cost-guide form captures a lead. Observed: it sends no `lastName`; the API returns 400 `Missing field: lastName` and the page says "Something went wrong". Reproduced in a browser and on both delivery paths.
- Impact: 100% of these leads lost. Fix: give this form its own accepted shape (or add the field). Effort: S. Accept: submitting `/guides/custom-kitchen-cost-bucks-county` reaches the lead API once and returns success.

**WEB-002 · The promised PDF does not exist** · `src/app/guides/custom-kitchen-cost-bucks-county/page.tsx:274`
- `/downloads/2026-kitchen-cost-breakdown.pdf` is 404 locally and live; `public/downloads/` does not exist. Fixing WEB-001 alone would hand visitors a 404. **Needs owner** (supply the PDF, or remove the block). Accept: URL returns 200 `application/pdf`.

**WEB-003 · Contact form is clipped from 320 to at least 900 px wide** · `src/app/contact/ContactForm.tsx:126`
- The `1fr 1fr` name row cannot shrink below the inputs' intrinsic width. Right edge of "Last name": 448 px on 320/360/375/390, 856 px on 768, 946 px on 900. `overflow-x: hidden` (`src/app/globals.css:41`) hides it, so a scroll-width check reads clean.
- Fix: `minmax(0, 1fr)` columns (or one column on phones) and `min-width: 0` / `width: 100%` on inputs. Effort: S. Accept: every field's right edge is inside the card at 320, 390, 768, 900.

**WEB-004 · Published claims conflict with each other and with a prelaunch business** · **needs owner**
- `src/app/guides/custom-kitchen-cost-bucks-county/page.tsx:89`: "Across the projects we delivered in 2025, our median total was around $68,000" (in built HTML; the page emits FAQPage JSON-LD). `:106-124`: three priced example projects.
- `src/app/page.tsx:23-26`: "15+ years", "500+ cabinets built", weekly town service. `:538`: "Partnered with Hearth & Wisetack. Financing from $250/mo" with no terms.
- `src/lib/team.ts`: three first-name-only staff with bios. `src/lib/projects.ts`: detailed project stories with "photo coming soon" placeholders.
- Free vs paid: the same guide says discovery calls and in-home surveys are free; `/contact` and the estimator describe a $250 paid Discovery Session.
- Impact: advertising and trust risk. I cannot tell which claims are true. Accept: owner confirms each or it is removed; one consultation-fee statement site-wide.

### P2

**WEB-005 · Shop tour video is 404** · `src/app/shop-tour/page.tsx:108` requests `…cabinetry-shop-tour…`; the file is `…cabinetery-shop-tour…`. Confirmed live. Renaming changes a public URL, so changing the `src` is the smaller fix. Effort: XS. Accept: 200 and the video plays.

**WEB-006 · No tap-to-call near the top on phones** · `src/components/Navbar.tsx`
- Header and mobile menu have no `tel:` link; the first one on the 390 px home page is about 8,200 px down. Fix: add call action to the header or menu. Accept: a `tel:` link is reachable within one tap of any page top.

**WEB-007 · Inline links are indistinguishable from text** · `.text-link`
- axe `link-in-text-block` (serious) on 20 pages: 1.03:1 against surrounding text and no underline. Fix: underline inline links. Accept: axe rule passes.

**WEB-008 · Other accessibility failures**
- `/contact` phone link is 21 px high (`target-size`). Three guides have scrollable tables not reachable by keyboard. `/team` placeholder text is 4.27:1. Heading levels skip on 18 pages.

**WEB-009 · Form success and errors are weakly communicated** · `src/app/contact/ContactForm.tsx`
- After success the form is replaced, focus drops to `<body>`, and there is no live region. A network failure shows the raw "Failed to fetch" with no phone or email. Input is kept on errors (good). Fix: focus the confirmation heading; plain error text with the phone number.

**WEB-010 · Team page ships "Photo" placeholders** · `src/app/team/page.tsx:75`; also live. `/images/team/*.jpg` do not exist. **Needs owner** (photos or remove).

**WEB-011 · Portal delivery can report success without a stored lead** · `src/app/api/contact/route.ts:174`
- Any 2xx without an `id` is returned as success with an invented id, to keep the honeypot response uniform. The older path (correctly) requires `success` and `id`. Fix: require `id` when the honeypot is empty. Accept: mock 200 `{}` yields an error for a normal submission.

**WEB-012 · Privacy page does not match the trackers** · `src/app/privacy/page.tsx`, `src/app/layout.tsx:83-84` · **needs owner**
- Claims only "privacy-respecting, aggregate analytics" with no cross-site advertising trackers. The code loads GA4 (hard-coded fallback ID) after first interaction with no consent step, and Microsoft Clarity (session recording) when its ID is set. I did not check which IDs production sets.

**WEB-013 · `/contact` downloads a 2.6 MB background video on phones** · `src/app/contact/page.tsx`
- Measured at 390 px. The home hero already skips video below 900 px (`HeroVideo.tsx`). Fix: reuse it or show the poster.

### P3

- **WEB-014** `?town=` sent by the estimator (`KitchenEstimator.tsx:404`) is ignored; the chosen layout and budget are lost too.
- **WEB-015** Contact API input hardening: non-string `phone`/`audienceType` accepted, names unbounded (100,000 characters forwarded), `projectType: "toString"` resolves to a function source in the older path's message, cross-origin `text/plain` POSTs accepted. Rate limit is per server instance.
- **WEB-016** `playwright.config.ts` reuses any server on port 3000, so it can test another site. CI runs no build and no tests.
- **WEB-017** 43 pages inherit `og:url` = home page. 17 titles exceed 65 characters; 22 descriptions exceed 165. Canonicals and uniqueness are correct.
- **WEB-018** Showroom street is still a placeholder ("Address coming soon" live). Terms name Bucks County courts for an Easton (Northampton County) business. **Needs owner.**

### Hypotheses (not reproduced)

- Autofill or a password manager could fill the hidden `company` honeypot and silently discard a real lead.
- `window.open` after `await` in the lead magnet may be popup-blocked (a fallback link exists).

## Scores

| Area | Score | Deductions |
| --- | --- | --- |
| Functionality | 3 | WEB-001, 002, 003, 005 |
| Business logic | 5 | WEB-004, 011, 014 |
| Maintainability | 7 | Clear structure; no tests, inline-style duplication, small dead code |
| UX | 4 | WEB-003, 006, 009, 010 |
| Accessibility | 6 | WEB-007, 008, 009; skip link only on home; focus rings and menu Escape work |
| Performance | 7 | Static pages; WEB-013. Lab only: no field LCP/INP/CLS, and localhost timings are not reported |
| Security and privacy | 6 | Good headers and signed revalidate; WEB-012, 015 |
| Backend and data | 6 | Timeouts and errors handled; WEB-001, 011, 015. No database |
| SEO | 7 | 0 checker errors; WEB-004, 017, 018 |
| Delivery | 6 | CI covers types, lint, tokens only; WEB-016 |

## Added after the audit

`pnpm test` and `pnpm verify` were set up the same day (7 lead-route tests). They do not cover WEB-001, 003 or 011.

## Three priorities

1. Fix WEB-001 and WEB-003 (small code changes, direct lead loss).
2. Owner review of WEB-004, plus decide the PDF (WEB-002) and team photos (WEB-010).
3. WEB-005 and WEB-006.

## Not covered

Production env values and the real lead pipeline (delivery, emails), hosted Checkly, field performance, Search Console and analytics data, screen-reader testing, Safari and real devices.

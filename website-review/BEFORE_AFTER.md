# Website verification: vitrincabinetry.com (2026-12-23)

**Release verdict: Unverified.** The two broken form journeys are fixed, but WEB-004 (P1, owner) is unresolved and production lead delivery was not tested.

**Mean score: 5.7 before, 7.4 after** (10 of 10 areas, same categories). `AUDIT.md` states 5.8, but its ten scores sum to 57, so both means here use 5.7.

## What was verified

- Committed `HEAD` `21192a0` against the uncommitted working tree on `main`, each built in an isolated copy.
- The working tree also carries `AGENTS.md`, `scripts/vercel-ignore-build.sh` and verify-command changes that are not audit fixes. The ignore-build change was not tested.
- Source files were not changed by this check. This report is the only project file written.
- Local `next start`, dummy lead settings, a local mock lead API, third-party requests blocked. No live form was submitted.

## Checks

| Check | Result |
| --- | --- |
| `pnpm verify` | exit 0: types, lint, tokens (14 pairs), 14 tests, build (75 pages). Earlier attempts failed only on Google Fonts fetches (blocked in the sandbox, then timeouts outside it); `HEAD` builds did the same |
| New tests run against `HEAD` | 6 of 14 fail, 8 pass |
| SEO checker | 0 errors, 0 warnings, 1 info |
| `knip` | exit 1, same counts as baseline |
| `pnpm audit` | 2 moderate, dev-only; `--prod` clean |
| 63 routes at 390/768/1440 | work: no status, h1, console, broken-asset or clipping failures. `HEAD`: video 404 and `/contact` clipping |
| axe at 390 and 1440 | `HEAD`: 5 rules. Work: heading-order on `/leave-review` only |
| Internal links (128) | only `/portal` returns 404 locally; `vercel.json` redirects it in production |
| Heading styles after h3 to h2 changes (6 pages, 36 headings) | no computed-style difference |

## Findings

| ID | Result | Evidence (HEAD, then working tree) |
| --- | --- | --- |
| 001 | Verified | Guide form: 400, nothing sent. Then 200, sent once, confirmation shown. Both delivery paths |
| 002 | Verified (promise removed) | Download wording and PDF link: 5 matches, then 0. The PDF still does not exist |
| 003 | Verified | Field right edge at 320/390/768/900: 448/448/856/946 px, then 279/349/723/819, inside the card |
| 004 | Blocked (owner) | Claims and free versus $250 consultation wording still present |
| 005 | Verified | Video 404, then 200 and playing |
| 006 | Verified for phones | No header call link, then one at 320/390/768, in the keyboard order. None at 900 px and up |
| 007 | Verified | axe `link-in-text-block` clears |
| 008 | **Failed (partial)** | Target size, scroll regions and contrast clear. A heading still skips on `/leave-review` (`src/app/leave-review/page.tsx:62`) |
| 009 | Verified | Focus: body, then confirmation heading. "Failed to fetch", then plain text with phone and email; input kept |
| 010 | Blocked (owner) | "Photo" placeholders remain (only their contrast changed) |
| 011 | Verified | Portal 200 with no id: success, then 502 with an error; honeypot still 200 |
| 012 | Blocked (owner) | Privacy wording unchanged; GA fallback ID still loads |
| 013 | Verified | MP4 requests at 390 px: 1, then 0. Still loads at 1440; none with reduced motion |
| 014 | Verified | Empty message, then town, layout, scenario and range |
| 015 | Verified (claimed items) | Numeric phone and 100,000-character name: 200, then 400. `text/plain`: 200, then 415. Rate limit is still per instance |
| 016 | Partly verified | An occupied port is now refused. CI gained a test step, not observed running on GitHub; CI still runs no build |
| 017 | **Failed (partial)** | `og:url` pointing home: 43 pages, then 0, all equal canonical. Titles over 65 (17) and descriptions over 165 (22) unchanged |
| 018 | Blocked (owner) | Street still a placeholder; terms still name Bucks County courts |

## New or remaining defects

- **WEB-019 (P2, introduced by the 009 fix)** `src/app/contact/ContactForm.tsx:208-209`: the phone and email links in the error message have no underline and the same colour as the text, so they do not look tappable. Confirmed at 390 and 1440 (axe did not flag it). Fix: underline them, as `LeadMagnet.tsx` does.
- **P3, existing** The guide form's success message has no live region and focus falls to `<body>`.
- **P3, side effect of 014** The home estimator writes "Town: Bucks County & Lehigh Valley", which the visitor never chose. The prefilled text also satisfies the required message field without the visitor typing.

## Scores

| Area | Before | After | Remaining deductions |
| --- | --- | --- | --- |
| Functionality | 3 | 8 | Production delivery untested; no PDF |
| Business logic | 5 | 6 | WEB-004 |
| Maintainability | 7 | 8 | Tests added; knip leftovers and inline styles remain |
| UX | 4 | 7 | WEB-010, 019 |
| Accessibility | 6 | 8 | WEB-008 remainder, 019, guide-form announcement |
| Performance | 7 | 8 | Lab request check only; no field data |
| Security and privacy | 6 | 7 | WEB-012 |
| Backend and data | 6 | 8 | Per-instance rate limit |
| SEO | 7 | 7 | `og:url` fixed; long titles and descriptions, 004, 018 |
| Delivery | 6 | 7 | CI has no build; not run remotely |

## Not checked

Production settings, real lead storage and emails, a GitHub CI run, Vercel build behaviour, Checkly, `links:check`, field performance, screen readers, Safari and real devices, visible focus on the newly focusable table regions, zoom.

## Next actions

1. Fix WEB-019 and the `/leave-review` heading; shorten titles and descriptions or accept them.
2. Owner: WEB-004, 010, 012, 018, and whether to supply the PDF.
3. After deploy, confirm with the owner's approval that one real inquiry is stored.

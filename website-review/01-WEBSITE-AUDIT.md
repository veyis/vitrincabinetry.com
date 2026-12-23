# 01 · Run website audit

Leave source, dependencies and settings unchanged. Record revision, local edits, versions, roles, routes and business goals. Identify critical journeys before testing. Use an isolated copy for checks that write artifacts.

## Evidence

Run available build, lint, type and test commands. Start locally. Record commands and observed scope. Mark each check passed, failed, blocked or skipped.

| Area | Inspect or exercise |
| --- | --- |
| Functionality | Follow critical paths through persistence. Include invalid input, errors, retries and recovery. |
| Business logic | Compare calculations, limits and state transitions with requirements. Flag uncertain assumptions. |
| Maintainability | Trace module boundaries, duplicate logic, dead code, assets and dependencies. For React, check redundant state. |
| UX | Inspect representative templates at 390, 768 and 1440 px. Check navigation, hierarchy, spacing, clipping, empty states and console errors. |
| Accessibility | Sample WCAG 2.2 AA without claiming conformance. Check keyboard flow, visible focus, labels, contrast, errors and zoom. |
| Performance | Measure rendering, requests and bundle costs. Separate lab timings from field LCP, INP and CLS at the 75th percentile. |
| Security and privacy | Review server permissions, data exposure and logs. For Supabase, inspect grants and row policies on exposed tables. |
| Backend and data | Check contracts, constraints, queries, races and partial writes. |
| SEO | Inspect public content, crawlable links, titles, canonical URLs and indexing directives. |
| Delivery | Check CI coverage, configuration, build reproducibility and recovery options. |

## Report

Create `website-review/AUDIT.md` unless chat-only or previewing. Use the next free suffix on collision, e.g. `AUDIT-2.md`. Give its path, verdict, coverage, test evidence and three priorities. Keep evidence redacted. Group by root cause. For each finding include a stable ID like `WEB-001`, severity, route or file and line, expected versus observed, impact, reproduction, fix, effort and acceptance test. Separate hypotheses from defects.

## Scoring and release

Score each evidenced area 1–10. Anchor at 1 unusable, 3 serious failures, 5 material gaps, 7 sound with weaknesses, 9 strong and 10 exceptional. Explain deductions. Average equally to one decimal. Show assessed/applicable counts. Exclude untested and inapplicable areas separately. No evidence means no score.

P0 blocker · P1 major · P2 material · P3 minor · P4 optional.

A P0, failed required check or broken critical journey means **Blocked**. Otherwise missing essential evidence or unresolved P1 means **Unverified**. Use **Ready with caveats** for accepted residual risks and **Ready** when criteria pass. Scores never override these decisions.

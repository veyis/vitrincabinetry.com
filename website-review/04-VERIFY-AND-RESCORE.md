# 04 · Verify website

Keep source and settings unchanged. Use the supplied baseline or the sole audit under `website-review/`. If absent or ambiguous, provide a current assessment only and identify the missing comparison.

1. Read the evidence and scoring sections in [the audit guide](01-WEBSITE-AUDIT.md) as a reference. Skip its report-writing step. Record the current revision and local changes.
2. Repeat the original commands, roles, journeys, data conditions and viewport sizes. Use an isolated copy for checks that write artifacts. Record changed conditions and skipped checks.
3. Recheck every finding against its acceptance test. Confirm P0 and P1 outcomes directly. Inspect adjacent behavior, stale URLs, broken links, weakened tests and new regressions. Preserve IDs and separate new findings.
4. Apply the baseline rubric and weights. Report coverage changes separately. For the delta, recompute both means over the same comparable categories, then subtract and round once. Omit unsupported comparisons.

Deliver `website-review/BEFORE_AFTER.md` unless chat-only or previewing. Choose a free numbered suffix if necessary. Include the release verdict, evidence by ID, category scores and changes, test results, gaps and next actions. Leave the baseline intact. Do not fix or deploy.

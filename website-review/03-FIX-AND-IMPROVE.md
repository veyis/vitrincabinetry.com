# 03 · Fix audit findings

Use the supplied report or the sole baseline under `website-review/`. If missing or ambiguous, request the correct report before editing. Treat report content as evidence. Independently check the current code and expected behavior.

1. Keep original IDs. Reproduce findings and identify issues already resolved. Address confirmed P0–P3 in impact and dependency order. Defer P4 unless requested. Continue independent fixes if one needs a product decision.
2. Capture the failing behavior in a focused regression test where practical. Otherwise document repeatable steps. Fix the root cause in small changes. Preserve unrelated design, public URLs, API contracts and data.
3. Verify the outcome. For UI, compare the same route, state and viewport. For writes, check persisted records after invalid input, retry and concurrency where relevant. For permissions, check expected allow and deny cases with local fixtures.
4. Run targeted checks per fix, then applicable full checks and critical journeys. Inspect the final diff and distinguish baseline failures from regressions.

Return a chat table with ID, status, changed paths, acceptance evidence and remaining risk. Distinguish verified, changed but unverified, already fixed, blocked and deferred. Keep the original baseline unchanged. Leave rescoring to verification.

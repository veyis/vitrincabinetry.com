# 05 · Set up quality checks

Give this project one reliable local verification command. Inspect package boundaries, runtime versions, lockfiles, scripts, CI and existing tests. Run safe checks first to establish the baseline. Reuse a working setup.

## Close real gaps

- Use the project's runner. If needed, compose one command such as `verify`. Respect prerequisite generation and workspace order. Check formatting without rewriting, lint, types, deterministic tests and production build as applicable. Separate slow browser tests when useful.
- Verify what each command actually runs. For Next.js 16, call the configured linter separately. Keep strict settings. Reject hidden failures, empty test suites presented as passes, watch mode and automatic fixes.
- Cover a meaningful untested outcome with existing tools when feasible. Avoid dependency churn. Align existing local CI files without changing permissions, deployment triggers or hosted settings.

## Demonstrate reliability

Run the combined command. When feasible, introduce a controlled failure in a disposable copy, confirm a nonzero exit, remove the fault there and rerun. Never inject failures in the working project.

Record only verified project commands in the appropriate existing project instructions if missing. Preserve custom rules. Return exact commands, coverage, exit status, pre-existing failures, missing prerequisites and whether failure propagation was proven. Distinguish local and hosted results.

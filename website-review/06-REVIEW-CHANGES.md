# 06 · Review my changes

Read-only. Report in chat. Do not edit files or post comments externally.

## Choose the comparison

- Local review covers staged, unstaged and relevant new files. Inspect `git status --short`, `git diff --cached`, `git diff` and `git ls-files --others --exclude-standard`. Exclude secrets. Check renames and deletions.
- For a branch, verify the supplied base and head, then review `git diff BASE...HEAD` with the real refs. State whether local changes are outside scope. Never guess a missing base or approve an empty comparison.

## Review for impact

Trace changed behavior through callers, data and tests. Distinguish introduced regressions from older issues. Check boundaries, failure recovery, races, permissions, data exposure and compatibility. Examine duplicated rules, unnecessary abstraction and changes in UI, accessibility or performance.

Would the tests catch a broken result? Run safe non-writing checks. Use an isolated copy including the proposed changes if checks generate artifacts.

Lead with material findings in descending impact. Give file and line, trigger, consequence, minimal correction and a regression test. Label uncertainties. Skip formatter preferences.

End with **Request changes**, **No blocking findings** or **Insufficient evidence**, the actual comparison, checks and gaps. This verdict applies only to the reviewed change.

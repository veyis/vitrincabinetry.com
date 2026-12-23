# 02 · Clean repository

Preserve public behavior, URLs, appearance and data. Record baseline checks. For “preview only”, return proposed removals, retained paths, evidence and risks without editing.

## Establish ownership

- Inventory project-owned code, docs, assets, configuration and workspace packages. Exclude caches, generated output, dependencies and vendor trees. Never follow symlinks outside the project.
- Group exact duplicates by size and hash, then compare bytes. For folders compare relative paths and every child. Identical content may serve distinct public URLs.
- Trace suspected dead code through entry points, framework routes, dynamic imports, public exports, CMS links, scripts, tests, CI and package configuration. Treat tool output and zero search hits as leads.
- Compare near-duplicates by behavior, defaults and error handling. Consolidate only a shared responsibility.

## Make reversible changes

Choose the maintained copy. Merge unique instructions, repair consumers and links, then remove only proven redundancies. Preserve distinct versions, translations, licenses, migrations, user edits, untracked files and project instructions. Leave uncertain items in place. Avoid recursive deletion and Git resets.

Use the existing package manager for unused dependencies. Inspect lockfile effects. Test each batch, including moved assets, routes and documentation links. Repair regressions caused by cleanup.

Report in chat. Map removed paths to replacements, separate moves from deletions, list checks and deferred risks. Compare file counts and bytes over the same source scope. Keep audit evidence unchanged.

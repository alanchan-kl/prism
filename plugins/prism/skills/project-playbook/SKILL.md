---
name: project-playbook
description: The standard for a project's own SKILL.md playbook — required frontmatter, the fixed section order, the ~80-line rule that pushes depth into references/, and an audit checklist for grading an existing one. Use when creating a playbook for a new project, cleaning up or splitting an existing one, or reviewing whether a project's AI context is still accurate. Keeps every project's playbook shaped the same way so they stay scannable as the number of projects grows.
---

# Project playbook standard

Every project gets **one** playbook skill at `<project>/.claude/skills/<project>/SKILL.md`.

**It stays in the project, not in prism.** Claude Code scopes a project skill to its
directory, so it only surfaces when you are working there. Centralising playbooks would
load every project's description into every session — the exact bloat that gets worse
with each new project. Prism owns the *standard*; the project owns the *file*.

## Frontmatter

```yaml
---
name: <project-dir-name>
description: <one sentence: what the project is, its stack, its absolute root path>.
  Use whenever working on <project>: <the 3–4 concrete task types>. Loads full project
  context so it need not be re-derived.
---
```

The `description` is the only part loaded into every session, so it does the routing
work alone. It must contain the **absolute project root** and **concrete triggers**
("running tests", "regenerating the OG image") — not vague ones ("working with code").

## Section order

Fixed, so any playbook can be skimmed the same way:

1. **Purpose + root path** — one paragraph. What it is, where it lives, the one thing
   people get wrong about opening or running it.
2. **Stack** — a table of layer → tool → package → style. Tables beat prose here.
3. **Repo layout** — a code-block tree, annotated. Only directories that matter.
4. **Run & Mechanical gate** — the exact commands, copy-pasteable, in the order a newcomer
   needs them, plus a short **Mechanical gate** list (typecheck, lint, unit tests, build)
   that `/prism:deliver` runs deterministically before `risk-auditor` reviews any change.
5. **Adding a thing** — the numbered path for the most common change. This is the
   highest-value section and the most often missing.
6. **Gotchas** — the mistakes already made. Each one line, each stating the *symptom*
   first so it is findable when the symptom appears.
7. **Verified state** — what is known green, with a date.

## The ~80-line rule

**Core `SKILL.md` stays under about 80 lines.** Past that, split into
`references/<topic>.md` alongside it and link from the core.

The body of a skill loads only when invoked, but a 200-line body loads *entirely* even
when the task needed six lines of it. Splitting means a question about running a test
does not drag in the whole CI orchestration.

What stays in core: anything needed on an **ordinary** task — stack, layout, run
commands, environment variables, the add-a-thing path, and the gotchas that bite
regardless of what you are doing.

What moves to `references/`: deep subsystem detail needed only when working on that
subsystem — CI pipeline internals, reporting architecture, performance tuning,
platform-specific setup. Name them by topic (`ci-reporting.md`, `performance-k6.md`),
and reference them in core by relative path with a note on when to read them.

## Writing gotchas well

A gotcha is worth its line only if a future reader finds it *while stuck*. Lead with
the symptom, then the cause, then the fix:

> **`ERR_PNPM_NO_PKG_MANIFEST`** — you ran pnpm from the parent folder. Run it from
> inside the project root.

Not: "Remember to run pnpm from the right directory." The first is searchable when the
error appears; the second is only readable in advance, which is when nobody reads it.

## Keeping it true

A stale playbook is worse than none — it produces confident wrong answers. Whenever a
change makes a line in the playbook false, fix the line in the same session. Date the
**Verified state** section, and treat an old date as a prompt to re-check rather than
as evidence.

## Audit checklist

Grade an existing playbook against these. Anything unchecked is a concrete fix.

- [ ] `description` names the absolute root path and concrete task triggers
- [ ] Core body under ~80 lines; anything deeper lives in `references/`
- [ ] Sections appear in the standard order
- [ ] Run commands and a deterministic Mechanical gate list are copy-pasteable and currently correct
- [ ] An "adding a thing" path exists for the most common change
- [ ] Every gotcha leads with its symptom
- [ ] No secrets or credentials beyond throwaway public demo logins
- [ ] Verified-state section carries a date
- [ ] No duplication of what `AGENTS.md` / `CLAUDE.md` says — playbook holds project facts,
      routing file holds routing only

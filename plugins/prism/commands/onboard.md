---
description: Set up a new project for prism — playbook, routing file, and index refresh
argument-hint: [path to the project, or nothing for the current directory]
---

Onboard a project into the prism setup.

Target: $ARGUMENTS — if empty, use the current working directory.

Do this yourself in the main session; don't delegate. You need the full picture of the
project, and a subagent would hand back a summary you'd have to re-derive.

## 1. Check what's already there

Look for `<project>/.claude/skills/*/SKILL.md`, `<project>/AGENTS.md`, `<project>/CLAUDE.md`,
and `<project>/.agents/skills.json`. If a playbook already exists, **do not overwrite it** —
audit it against the standard instead (step 2 covers this) and report what's missing.

## 2. Learn the standard, then explore

Invoke the `prism:project-playbook` skill. It defines the required frontmatter, the fixed
section order, the ~80-line rule, and the audit checklist. Follow it exactly rather than
inventing a shape.

Then read the project properly — enough to write each section truthfully:
- manifests and lockfiles (stack, package manager, scripts)
- entry points, directory layout, what's generated vs authored
- how it runs and how it's tested, by actually reading the scripts
- CI workflows and how it deploys
- anything gitignored but required to run

**Write only what you verified.** A playbook's value is that it is true; a plausible
guess about a build command is worse than an omission, because nobody re-checks it.

## 3. Write the playbook

`<project>/.claude/skills/<project>/SKILL.md`, to the standard. The `description`
frontmatter must name the **absolute project root** and concrete task triggers — it is
the only part loaded every session and it alone does the routing.

If the core runs past ~80 lines, split the deep subsystem detail into
`references/<topic>.md` beside it and link from the core. Keep in core only what an
*ordinary* task needs.

Leave the "Verified state" section honest — say what you actually confirmed and date it.
If you couldn't run anything, say that rather than implying green.

Also add `<project>/.agents/skills.json` pointing to `.claude/skills` so Antigravity
(Gemini) loads the exact same playbook live with zero duplication:

```json
{
  "entries": [
    { "path": ".claude/skills" }
  ]
}
```

## 4. Write the routing file

`<project>/AGENTS.md`. Copy the shape from an existing project's, and reorder so the
persona most relevant to this project leads. **Routing only** — no project facts, or it
duplicates the playbook and the two drift apart.

Then write `<project>/CLAUDE.md` as a 1-line import:

```markdown
@AGENTS.md
```

Both Antigravity and Claude Code now read the single routing file with nothing duplicated.

## 5. Refresh the index

The index generator lives in the prism **repo**, not in the installed plugin — the plugin
cache carries only `agents/`, `skills/` and `commands/`. Never hardcode a path to it.

Locate the repo from the marketplace registry, then run it against the workspace holding
the project you just onboarded:

```bash
# installLocation for the "prism" entry is the repo (local dir) or its clone (git source)
cat ~/.claude/plugins/known_marketplaces.json
node "<installLocation>/scripts/reindex.mjs" "<workspace containing the project>"
```

If `scripts/reindex.mjs` isn't there — which happens when prism was installed from a
source that doesn't ship it — **skip this step and say so.** The index is a convenience
for whoever maintains the prism repo; Claude Code discovers project playbooks from
`.claude/skills/` regardless, so nothing about the onboarded project is affected.

## 6. Report

Say what you created, which sections you could not fill in and why, and anything about
the project you'd want confirmed before trusting the playbook.

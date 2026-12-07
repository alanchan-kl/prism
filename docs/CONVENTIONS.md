# prism conventions

House rules for this repo. Read before adding a persona or a skill.

## The governing principle

**Expertise lives in skills. Agents are thin wrappers for context isolation and tool policy.**

A subagent earns its cost through one of exactly three things:

1. **Context isolation** — the work burns a lot of tokens and the main thread only needs
   the conclusion.
2. **Tool restriction** — the agent must provably not be able to do something, enforced
   by `tools` / `disallowedTools` rather than by asking nicely.
3. **A different model or effort level** than the main session.

An agent that differs only by having a nicer prompt is not an agent. It is a skill, and
making it a skill is strictly better: the main session can use it without paying for a
delegation, and it survives if the persona is ever deleted.

Applied to the current roster:

| Agent | Justification |
|---|---|
| `code-analyst` | Isolation — analysis is token-heavy and returns a summary |
| `risk-auditor` | Restriction (`disallowedTools: Write, Edit`) + fresh-eyes context + `opus`/`xhigh` |
| `design-lead` | Extra tools (browser) + `opus`; expertise is in `responsive-matrix` |
| `qe-strategist` | Isolation on long authoring runs; expertise is in the project playbook + `risk-tiers` |
| `feature-builder` | Isolation on long implementation runs; expertise is in the project playbook, same shape as `qe-strategist` |
| `infra-ops` | Isolation + a deny-list; expertise is knowledge, so it leans on skills |

The last three are honestly borderline. That is fine **because** their expertise sits in
skills — if they go unused, delete the agent file and lose nothing.

## Rule 1 — no project-specific facts in an agent prompt

Agent prompts must not name a project's directories, commands, tools, or conventions.
They invoke the project's playbook skill instead.

This is the rule that keeps prism from rotting. An agent that hardcodes how `spectra`
runs its tests becomes wrong the moment `spectra` changes, and nobody will remember to
update it. A project fact has exactly one home: that project's `SKILL.md`.

The test: **could this agent file be used unchanged on a project that does not exist yet?**
If not, the project-specific part belongs somewhere else.

## Rule 2 — don't delegate what the main thread can do in two tool calls

Every delegation is a cold context that re-reads files, re-derives the layout, and pays
full price for setup. For small work it is slower *and* more expensive than doing it
directly.

Delegate when the task is long or token-heavy, needs a different tool set or model, or
genuinely benefits from eyes that did not just write the code. Otherwise just do it.

## Rule 3 — one severity language

Anything that grades, ranks, or prioritises uses `risk-tiers`. Not a second scheme,
not "critical/major/minor", not an ad-hoc 1–5. Comparability across projects and across
months is the entire value.

## Adding a persona

1. Justify it against the three criteria above. Write the justification into the table
   in this file. If you cannot fill the row, build a skill instead.
2. Create `plugins/prism/agents/<name>.md`. Required frontmatter: `name`, `description`.
   Always set `model` and `effort` explicitly — omitting `model` inherits the main
   session's, which is `opus`/`xhigh` here, so every omission is an expensive default.
3. Write the `description` for the **router**, not for a human. It decides delegation.
   State what the agent does, when to use it proactively, and — if it neighbours an
   existing persona — which one to use instead. Overlapping descriptions are the main
   cause of wrong delegation.
4. Restrict tools to what the job needs. If the agent must not write, use
   `disallowedTools: Write, Edit` rather than a prompt instruction.
5. Add a routing line to each project's `AGENTS.md` (its `CLAUDE.md` only imports it).
6. Bump `version` in both manifests and add a `CHANGELOG.md` entry.

## Adding a skill

1. `plugins/prism/skills/<name>/SKILL.md`, with `name` and `description` frontmatter.
2. The `description` is the only part always in context — make it carry concrete
   triggers, not a vague topic.
3. Check it does not duplicate a built-in. `artifact-design`, `artifact-diagramming`,
   `dataviz`, `/code-review` and `/security-review` already exist. Reference them.
4. Keep it under ~150 lines. Longer belongs in `references/` beside it.

## Versioning

Bump `version` in `.claude-plugin/marketplace.json` **and**
`plugins/prism/.claude-plugin/plugin.json` together on every behavioural change, and
record it in `CHANGELOG.md`. Without this you cannot tell why a persona started
behaving differently.

## Reviewing the roster

Claude Code flags plugins unused for two weeks across ten sessions in `/plugin`.
Check it periodically. An agent nobody invokes is pure context cost — delete it and
keep its skill.

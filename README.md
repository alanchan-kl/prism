# prism

Central hub for Claude Code configuration — specialist agent personas and the shared
skills they run on, installed once and available in every project.

A prism produces a spectrum: one input, many specialised outputs.

## How it fits together

Three layers, plus project facts fed in from the side. Every file in this repo serves
exactly one of these boxes — nothing is duplicated.

```mermaid
graph LR
  You["you ask<br/>for something"] --> CM["AGENTS.md<br/><i>1 per project</i>"]
  CM --"routes to"--> P["persona<br/><i>6 agents</i>"]
  P --"preloads"--> S["rubric<br/><i>8 skills</i>"]
  P --"invokes"--> PB["project playbook<br/><i>1 per project</i>"]
  S --"how to judge it"--> Out["the work"]
  PB --"facts about<br/>this codebase"--> Out
```

**Routing → who does it → how they do it.** The split between the last two is the
governing rule: expertise lives in skills, agents are thin wrappers for context isolation
and tool policy. See [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md).

Two things deliberately live *outside* this repo:
- **Project playbooks** stay in their own repos, so they get corrected in the same commit
  as the change that invalidated them. [`docs/PROJECTS.md`](docs/PROJECTS.md) indexes them.
- **Reference files** are just the back half of a playbook, loaded only when a task needs
  that subsystem.

## What's in it

**Personas** (`plugins/prism/agents/`)

| Agent | Job | Model |
|---|---|---|
| `code-analyst` | Explains how existing code works and diagrams it. Read-only, descriptive. | sonnet |
| `design-lead` | Layout and UI quality across web-responsive, iOS and Android. Writes code, verifies at real widths. | opus |
| `feature-builder` | Implements application and business-logic features and bug fixes. Decides the approach, writes the code, runs the existing test suite as a sanity check. | opus |
| `qe-strategist` | Coverage matrix, risk-ranked gaps, test authoring and fixing. | sonnet |
| `risk-auditor` | Judges finished work, tiers every risk T0–T3, ends with a ship/hold verdict. Read-only, evaluative. | opus |
| `infra-ops` | CI/CD integration plans and infra diagnosis. Writes config, **runs nothing mutating**. | sonnet |

**Skills** (`plugins/prism/skills/`)

| Skill | What it carries |
|---|---|
| `risk-tiers` | The T0–T3 severity ladder, per-finding fields, verdict format |
| `visual-report` | When a diagram earns its place and which form answers which question |
| `responsive-matrix` | Web breakpoints, touch targets, safe areas, iOS/Android divergences |
| `test-selectors` | The `data-testid` naming scheme `feature-builder` writes and `qe-strategist` locates elements by |
| `project-playbook` | The standard for a project's own `SKILL.md` (including its Mechanical Gate commands) |
| `spec-contract` | Stage 0 falsifiable spec format — goal, numbered acceptance criteria (`AC-1..AC-N`), non-goals, edge cases |
| `plain-language` | Rewriting technical material for non-specialists — audience levels, jargon-to-plain rules, a say-it-back check |
| `factory-blueprints` | Stack-agnostic greenfield baselines across `web-saas`, `static-site`, `mobile-app`, and `api-service` (`references/`) |

Skills are usable directly from the main session — you do not have to delegate to get
the rubric. That is deliberate; see [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md).

**Commands** — `/prism:onboard [project path]` sets up a new project for prism: playbook,
routing file (`AGENTS.md` + `CLAUDE.md`), `.agents/skills.json`, and index refresh.
`/prism:deliver [requirement]` runs the Software Factory pipeline — Stage 0 Spec Contract,
Design (when scope earns it), isolated Build (`feat/<slug>`) + Mechanical Gate, QE +
independent Ship/Hold verdict, Deploy advice, and post-Hold Retro — on a text brief,
image/PDF, URL, or `resume <slug>`. Defaults to **Smart Hybrid** autonomy (pauses on Spec,
Design, Final Review, and Deploy; auto-loops Build → Mechanical Gate → QE/Audit up to 2
retries), with `interactive` and `autopilot` overrides and persistent gitignored state in
`.prism/runs/<slug>/`. Two commands, because they are the only two multi-step procedures.
To reach a persona directly, just ask normally — the router picks from the project's
routing table — or force one with `@agent-prism:<name>`.

## Adding a project

```
/prism:onboard <path-to>/<new-project>
```

Writes the playbook to the `project-playbook` standard, adds a routing `AGENTS.md` (imported by `CLAUDE.md`), and
refreshes the index. To refresh the index alone after a rename or manual edit:

```bash
node scripts/reindex.mjs          # --check exits non-zero if stale
```

## Install

```
/plugin marketplace add "<path-to>/prism"
/plugin install prism@prism
```

Install at **user scope** so the personas are available in every project. `/plugin` is
interactive — run it inside Claude Code, not from a shell.

From GitHub, once pushed:

```
/plugin marketplace add alanchan-kl/prism
/plugin install prism@prism
```

Plugin content is identical either way; only the marketplace source differs.

## Developing

Installing **copies** the plugin into `~/.claude/plugins/cache`, so edits here do not
reach an installed copy until you run `/plugin marketplace update prism`. Link mode is
not supported on Windows, so there is no live-linked alternative.

While iterating, skip the install loop entirely and read straight off disk:

```
claude --plugin-dir "<path-to>/prism/plugins/prism"
```

Validate before installing:

```
claude plugin validate "<path-to>/prism/plugins/prism" --strict
```

Local marketplaces default to auto-update **off**; refresh manually with
`/plugin marketplace update prism`.

## Syncing to Antigravity (Gemini)

`plugins/prism/` remains the single source of truth — never hand-edit the generated
Antigravity copy under `~/.gemini/config/plugins/prism/`.

```bash
node scripts/sync-antigravity.mjs                 # compile plugins/prism -> ~/.gemini/config/plugins/prism
node scripts/sync-antigravity.mjs --check         # exit non-zero if out of sync
node scripts/sync-antigravity.mjs --install-hook  # auto-sync after every local git commit
```

Project repos stay single-source across both tools via two zero-copy pointers:
- `<project>/AGENTS.md` holds the routing table, and `<project>/CLAUDE.md` imports it with `@AGENTS.md`.
- `<project>/.agents/skills.json` points to `.claude/skills` so both tools load the same playbook live.

## Layout

```
.claude-plugin/marketplace.json   the catalogue
plugins/prism/                    the plugin
  .claude-plugin/plugin.json
  agents/                         personas
  skills/                         shared expertise
  commands/                       slash-command entry points
docs/CONVENTIONS.md               house rules — read before adding anything
```

`agents/`, `skills/` and `commands/` must sit at the plugin root, never inside
`.claude-plugin/`.

## How projects connect to it

They don't need to. The marketplace is an install-time catalogue only — once installed,
the personas load from the global cache in every session regardless of directory.

What each project *does* need is a short routing `AGENTS.md` (imported by its
`CLAUDE.md`) telling Claude which persona handles what. Project-specific facts stay in
that project's own playbook skill.

**[`docs/PROJECTS.md`](docs/PROJECTS.md) is the index of every project and where its
playbook lives** — start there. The playbooks deliberately stay in their own repos so
they get corrected in the same commit as the change that invalidated them; that file
explains the reasoning.

## License

MIT — see [`LICENSE`](LICENSE).

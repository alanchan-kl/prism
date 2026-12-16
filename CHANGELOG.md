# Changelog

## 0.13.0 — 2026-12-16

Lessons from delivering Lanternreach (a Vite + Svelte + PixiJS PWA wrapped for Android
with Capacitor) end to end through `/prism:deliver`, from spec to a live custom domain.

- **`/prism:deliver`: delegates report, only the orchestrator talks to the user.** Every
  delegation prompt now ends by telling the delegate to list open decisions in its report
  instead of asking the user. A delegate's message that arrives after its stage closed is
  checked against `state.json` before anything is relayed. (A design delegate had asked
  the user "step 1 or Android?" and its stale hand-back arrived two stages later.)
- **Parallel writers' worktrees go outside the project folder**, or the in-repo path is
  ignored by every formatter/linter/test runner first — one writer's Prettier run had
  reformatted another writer's checkout under `.claude/worktrees/`. In `deliver` and
  `factory-blueprints`.
- **`factory-blueprints` baseline grows from five to seven invariants:** a committed
  `.gitattributes` line-ending contract (LF, with CRLF for `.bat`/`.cmd` so `gradlew.bat`
  works), and a pinned toolchain with least-privilege deploy credentials (exact-version
  devDependencies, no `npx <tool>@latest`, project-scoped tokens, sign out after a manual
  login).
- **`static-site` blueprint:** offline e2e is part of the gate when a service worker
  exists; the `vite-plugin-pwa` `injectRegister: false` → no `clientsClaim` trap; no
  service worker inside a native WebView; audio needs a first-tap gesture and must
  suspend when hidden; Cloudflare guidance updated (Workers static assets for new sites,
  `custom_domain` routes, first-deploy propagation, `_headers` cache rules); GitHub Pages
  free plan is public-repo only.
- **`mobile-app` blueprint:** Capacitor shell checklist (no service worker, back button
  closes dialogs, background handling, `.dev` debug suffix from day one); Maestro against
  WebView apps (separate label/value nodes, whole-text matching needs a prefix regex);
  emulator hygiene (check free RAM, headless boot, stop after the run); run the minified
  release build through Maestro before any store upload.
- **`infra-ops`:** new planning step — pin deploy CLIs and scope credentials; when a
  manual login is the practical path, end with signing out and say what it could reach.

## 0.12.1 — 2026-12-07

Lessons from shipping the portfolio's Prism HQ page, plus fixes flagged in the 0.11.0
review.

- **Antigravity sync can no longer wipe an unrelated folder.** The sync mirrors its output
  folder exactly, so `--out ~/.gemini/config` (or any folder holding other files) would
  have deleted everything else in it. It now writes a `.prism-generated` marker and
  refuses (exit 2) to sync into a non-empty folder without one. Existing prism output
  (`plugin.json` named `prism`) is adopted once and marked, so the default
  `~/.gemini/config/plugins/prism/` and the post-commit hook keep working unchanged.
- **`responsive-matrix`:** new *Performance on phones* section — no SVG/CSS blur filters
  on moving scenes (WebKit re-rasterises them every frame; this was the cause of a
  Follow-cam stutter on iPhone), skip no-op writes, settle-and-stop easing, and
  frame-rate-independent motion for 120 Hz screens. Also: spot-check 320, treat 1024 as
  possibly touch, enforce 44px under `pointer: coarse`, floating controls must not cover
  what they control and hide when it scrolls away, auto-advancing demos start paused
  under reduced motion.
- **`plain-language`:** new *Where plain language is most often missed* — page title,
  meta and social-preview text; text that phones cut off (key point first); and the
  first screen (what is this, who made it) including early labels and tabs.
- **`/prism:deliver`:** the retry budget is now explicit — 2 auto-fix rounds per run,
  shared by the Mechanical Gate and `Hold` loops, counted once per round (not per
  writer), each failure routed only to the writer that owns it. Parallel writers' branches
  are merged into `feat/<slug>` before the gate runs.
- **Licensed MIT** — `LICENSE` added and `"license": "MIT"` set in `plugin.json`. The repo was
  public but unlicensed (all rights reserved); it is now open source.
- **Docs:** routing lives in `<project>/AGENTS.md` (imported by `CLAUDE.md`) — README,
  `CONVENTIONS.md` and `PROJECTS.md` updated; `scripts/reindex.mjs` now links `AGENTS.md`
  and falls back to `CLAUDE.md`.

## 0.12.0 — 2026-12-07

**`plain-language` skill added** — rewrites technical material so a non-specialist can
follow it: three audience levels (L1 non-technical → L3 specialist), eight translation
rules (outcome before mechanism, plain word first with the term once in brackets, honest
comparisons, one idea per sentence, keep it true), reusable shapes (problem → does →
result, numbered steps, glossary, captions), a before/after table, and a "say it back"
check. A voice section matches the user's own writing only when samples are supplied —
it never invents one.

Built as a **skill, not a persona**, per `CONVENTIONS.md`: plain-language rewriting needs
no context isolation, tool restriction or different model, so a seventh agent would add
delegation cost and nothing else. Wired in where it pays off:

- `code-analyst` writes at L1 when the reader is not an engineer or asks for it "simply".
- `design-lead` follows it for user-facing copy.
- `/prism:deliver` opens every Human Gate artifact with a 2–3 sentence plain summary.

First use: the Prism HQ page in the `portfolio` project (plain intro, captions, glossary).

## 0.11.0 — 2026-12-05

**Software Factory upgrade for `/prism:deliver`.** Evolves prism from chat-scoped
delegation into a stack-agnostic, resumable Software Factory across all four project
profiles (`web-saas`, `static-site`, `mobile-app`, `api-service`) without violating Rule 1:

- **`spec-contract` skill added** — Stage 0 falsifiable Spec Contract (`Goal`, `Profile`,
  numbered `AC-1..AC-N`, `Non-Goals`, `Edge Cases`, `Open Questions`) so `feature-builder`,
  `qe-strategist`, and `risk-auditor` all verify against one shared definition of done.
- **`factory-blueprints` skill added** — progressive-disclosure greenfield baselines
  (`references/web-saas.md`, `static-site.md`, `mobile-app.md`, `api-service.md`) loaded
  only when spinning up a new project, including universal hygiene and `spectra`
  verification hooks.
- **`/prism:deliver` upgraded** —
  - **Smart Hybrid autonomy (default):** pauses for human approval on Spec, Design (when
    greenfield or 3+ modules), Final Review, and Deploy; runs Build → Mechanical Gate →
    QE + Risk Audit automatically with up to 2 auto-fix retries before escalating. Also
    supports explicit `interactive` and `autopilot` overrides.
  - **Persistent gitignored run state (`.prism/runs/<slug>/`):** stores `state.json`,
    `spec.md`, `design.md`, and `verdict.md` so runs can pause, resume (`resume <slug>`),
    or switch between Claude Code and Antigravity mid-feature.
  - **Branch isolation:** requires `feat/<slug>` before writing code; parallel module
    writers use isolated worktrees/branches.
  - **Mechanical Gate:** runs the project playbook's deterministic verify commands
    (typecheck, lint, unit tests, build) *before* waking `risk-auditor`.
  - **Lightweight Retro:** proposes one permanent factory/playbook improvement whenever a
    run hits a `Hold` loop or non-trivial gate failure.
- **`project-playbook` skill updated** — adds a standard `Mechanical gate` command list in
  Section 4 and aligns the audit checklist with cross-agent `AGENTS.md` / `CLAUDE.md`.

README and both manifest versions updated.

## 0.10.0 — 2026-12-05

**Cross-agent single-source support (Claude Code + Antigravity/Gemini).** `plugins/prism/`
remains the sole authored source of truth, with zero duplicate maintenance across tools:

- **`scripts/sync-antigravity.mjs` added** — zero-dependency Node script compiling
  `plugins/prism/` into `~/.gemini/config/plugins/prism/`: copies all skills verbatim,
  wraps commands (`deliver`, `onboard`) into skills (`prism-deliver`, `prism-onboard`),
  translates only agent YAML frontmatter to Antigravity's native subagent schema
  (preserving tool restrictions like `risk-auditor`'s read-only policy), and emits a
  generated `rules/AGENTS.md` guardrail pointing back to this repo. Supports `--check`
  and `--install-hook` (local `.git/hooks/post-commit` auto-sync).
- **`/prism:onboard` updated** — writes project routing to `AGENTS.md` with a 1-line
  `CLAUDE.md` (`@AGENTS.md`) import and adds `.agents/skills.json` pointing to
  `.claude/skills` so project playbooks load live in both tools with zero copies.

README and both manifest versions updated.

## 0.9.0 — 2026-09-04

**`/prism:deliver [requirement]` added** — the second command, and the first that is a
pure delegation orchestrator rather than main-session work. Takes a text brief, an
image/PDF path, or a URL describing a new project or a feature/improvement on an existing
one, and drives it through four gated stages, one chat turn at a time:

- **Design** — full gate (proposed architecture, stack choices researched against current
  practice, module boundaries, tradeoffs, open questions) only for a brand-new project or
  a change spanning more than ~2-3 independent modules; a small, contained feature skips
  this gate entirely and relies on `feature-builder`'s own lightweight architecture step.
  `design-lead` pairs in at this stage too, not just Stage 2, whenever there's real
  UI/visual surface — early direction on layout and theme, not implementation yet.
- **Feature build** — `feature-builder` for logic, plus `design-lead` in parallel when
  there's real UI surface and the two scopes don't overlap.
- **QE + ship verdict**, folded into one gate — `qe-strategist` for the coverage matrix,
  gap-fill and fixes, then `risk-auditor` for an independent Ship/Ship-with-caveats/Hold
  verdict, combined into a single artifact rather than two. A Hold loops back to the
  build stage instead of proceeding, once the user confirms.
- **Deploy advice** — `infra-ops`'s existing plan format (diffs, commands, rollback,
  risk-tiers), advisory only; it already refuses to run anything mutating, so the command
  doesn't re-state that constraint.

Every stage's artifact follows `prism:visual-report`'s Tier 2 static-Artifact shape and
report layout by default, escalating to Tier 3 only if a single stage's own scope trips
that skill's interactive criteria. Fan-out beyond one delegate per stage requires a
concrete test — 3+ independent, non-state-sharing modules — never "for thoroughness." The
command never advances stages on silence: it waits for the user's actual reply after
every gate, including a Hold.

Introduces no new personas or skills — pure orchestration over the existing six agents,
relying on `visual-report`, `risk-tiers`, and `project-playbook` exactly as each delegate
already invokes them on its own.

README command list and both manifest versions updated.

## 0.8.0 — 2026-09-04

**`design-lead` gains a greenfield path.** Its "read the existing design language before
adding to it" step assumed there always was one to read. Two cases didn't fit that: a
brand-new project with nothing to extend, and a feature `feature-builder` hands over that
needs a UI it has no existing pattern for. Both now route to `design-lead` explicitly
(router description updated), and for both it invokes `frontend-design:frontend-design`
for aesthetic direction and holds the result to a stated top-tier bar — deliberate type
scale, real spacing grid, restrained palette, stated radius/shadow rules — rather than
leaving framework defaults untouched.

Tokens established this way get recorded in the project's own playbook
(`references/design-system.md`), not in the `design-lead` prompt itself — same reasoning
as Rule 1 in `CONVENTIONS.md`: a project fact belongs where it gets corrected in the same
commit that invalidates it, not baked into an agent that has to stay usable on a project
that doesn't exist yet. Output section now calls out when this happened and where it was
recorded.

## 0.7.0 — 2026-09-04

**`test-selectors` skill added** — the shared `data-testid` naming scheme for locating
UI elements in Playwright e2e tests, keyed by element type (`button-`, `input-`,
`label-`, `radio-`, `checkbox-`, `select-`, `toggle-`, `link-`, `tab-`, `modal-`,
`menu-`, `status-`, `row-`, `card-`, `section-`). Closes a gap between the two personas
that touch UI from opposite ends: `feature-builder` was writing components with no
guaranteed test hook, and `qe-strategist` had no rule for what selector to look for or
what to do when one was missing.

- `feature-builder` now preloads it and tags interactive UI with a testid at build time,
  as its own step — not a follow-up — and reports what it added.
- `qe-strategist` now preloads it alongside `risk-tiers`, locates elements via
  `getByTestId` first, and — this is the new part — is explicitly authorized to add a
  missing testid straight to the component source, in scheme, rather than writing a
  brittle selector around the gap. The one case where closing a test gap means touching
  application code, and it must say so in its report.
- Either persona finding a testid that doesn't match the scheme renames it in place
  rather than adding a second one.

README roster, diagram skill count (4 → 5) and skills table updated.

## 0.6.0 — 2026-09-04

Roster grows to six.

**`feature-builder` added** — implements application and business-logic features and bug
fixes end to end: decides the structural approach, writes the code, then runs the
project's existing test suite as a self-verification sanity check. `opus`/high,
`disallowedTools: Agent`, no preloaded skill. It does not author new tests or judge
coverage — that stays `qe-strategist`'s job — and it does not render a ship/hold
verdict on finished work — that stays `risk-auditor`'s.

Justified the same way as `qe-strategist`: isolation on long implementation runs, no
new skill. The "reuse existing patterns, don't over-engineer" discipline it leans on is
already covered by the harness's own system instructions; a rubric skill that only
restated that would be redundant.

Routing lines added to both `spectra/CLAUDE.md` and `portfolio/CLAUDE.md`. README
roster table, diagram and agent count updated to six.

## 0.5.1 — 2026-08-20

Fixes from an architecture review against `risk-tiers`.

**T1 — `/prism:onboard` called a script the installed plugin doesn't contain.**
`onboard.md` hardcoded an absolute path to `prism/scripts/reindex.mjs` on one machine, but
`scripts/` sits at the repo root, outside `plugins/prism/`, so it is never copied into the
plugin cache. Every onboard from a GitHub install — or after any folder rename — would
have failed at step 5. It was also the only hardcoded user path in the distributable
plugin. Now the command resolves the repo from `known_marketplaces.json` and **skips the
step with a note** when the script isn't present, since the index is a maintainer
convenience and playbook discovery doesn't depend on it.

**`reindex.mjs` accepts an explicit workspace path** rather than always assuming the
repo's parent, which is what makes the above portable.

**Guard against wiping the index.** Scanning a wrong path found zero projects and happily
wrote an empty table. It now exits 2 and writes nothing when nothing is found, since that
means a bad path far more often than it means every project vanished. `--force` overrides.

**Wording correction** on the usage guide: `risk-auditor` has Write and Edit denied at the
tool level, but retains Bash — only its prompt stops that being a write path. The earlier
phrasing implied stronger enforcement than exists.

Still open from the review: no LICENSE, no CI running `reindex --check`, version bumping
is a manual two-file edit, and **no persona has been invoked yet** — all runtime behaviour
including the `skills:` preload remains unverified.

## 0.5.0 — 2026-08-20

`visual-report` only knew two output shapes: inline mermaid and a static page. Nothing
told it when a subject is too large or too branching to read in one view.

- **Third tier added — interactive Artifact.** Escalate when the reader must *navigate*
  rather than read: past ~25 nodes or ~40 rows, many valid entry points, cross-cutting
  filters, or progressive depth. With explicit anti-criteria, because a click that only
  reveals prepared text is an accordion, not a tool.
- Records the constraint that catches people out: **mermaid renders natively but is
  static.** Click targets and filtering mean hand-authoring the SVG or canvas, and the
  Artifact CSP blocks CDNs, so no d3 or cytoscape by URL.
- Interaction patterns worth having: click-a-node-to-highlight-real-edges, filter chips
  with counts, type-to-filter, expand/collapse. Plus the rule that a filtered view must
  always state what it is hiding ("14 of 62 shown").
- `code-analyst` updated to pick a tier deliberately rather than defaulting to mermaid.

## 0.4.0 — 2026-08-20

Simplification. The `/plugin` listing showed nine `prism:` entries, which read as one kind
of thing when they were two — commands you type and skills Claude loads.

- **Removed** `/prism:map`, `/prism:audit`, `/prism:gap-scan`, `/prism:cicd`. Each was a
  15–19 line file that only said "delegate to agent X" — something the router already does
  from the agent descriptions, and `@agent-prism:<name>` already forces. Four of the nine
  listing slots for no capability. Listing is now 5 entries.
- **Kept** `/prism:onboard` — 63 lines of real multi-step procedure encoded nowhere else.
- Routing tables in both projects updated: ask normally, or force with `@agent-prism:<name>`.
- README gains an architecture diagram: routing → persona → rubric, with project facts
  fed in from the side.

No capability was lost. All five personas and all four skills are unchanged.

## 0.3.0 — 2026-08-20

Onboarding a new project is now one command instead of three manual steps.

- **`/prism:onboard [path]`** — audits or writes the project playbook to the
  `project-playbook` standard, writes the routing `CLAUDE.md`, and refreshes the index.
  Runs in the main session by design; a subagent would hand back a summary you'd have to
  re-derive.
- **`scripts/reindex.mjs`** — regenerates the table in `docs/PROJECTS.md` by scanning the
  Workspace for `.claude/skills/*/SKILL.md`, reading each frontmatter description, core
  line count and `references/`. Prose outside the `BEGIN:AUTO` / `END:AUTO` markers is
  preserved. `--check` exits non-zero when stale. Flags projects missing a routing
  `CLAUDE.md`.
- `docs/PROJECTS.md` restructured around the generated block.

Note: the index is a convenience for humans, not a registry. Claude Code discovers
project playbooks automatically from `.claude/skills/`, so a stale index never affects
behaviour.

## 0.2.1 — 2026-08-20

Bug fix: agents referenced their skills **unnamespaced** (`risk-tiers` instead of
`prism:risk-tiers`). Plugin skills resolve only as `plugin:skill`, so every one of those
invocations would have failed silently.

- All in-body skill references corrected to the `prism:` form.
- Each agent now **preloads** its one always-needed skill via `skills:` frontmatter, so
  the rubric is guaranteed in context at startup rather than depending on the agent
  choosing to invoke it: `code-analyst` → `prism:visual-report`, `design-lead` →
  `prism:responsive-matrix`, `risk-auditor` / `qe-strategist` / `infra-ops` →
  `prism:risk-tiers`.

## 0.2.0 — 2026-08-20

Wave 2. Roster complete at five personas.

**Personas added**
- `design-lead` — layout and UI quality across web-responsive, iOS and Android. `opus`/high.
  Writes code and verifies at real breakpoints; always closes with a ranked backlog of three.
- `qe-strategist` — coverage matrix, risk-ranked gaps, test authoring and fixing. `sonnet`/high.
  Never weakens a test to make it pass.
- `infra-ops` — CI/CD integration plans and infra diagnosis. `sonnet`/high. Writes config,
  runs **only** read-only shell commands; carries an enumerated deny-list of mutating commands.

**Commands added** — `/prism:gap-scan`, `/prism:cicd`.

Also in this release: both project playbooks (`spectra`, `portfolio`) restructured to the
`project-playbook` standard, with depth moved into `references/`.

## 0.1.0 — 2026-08-20

Wave 1. First release.

**Personas**
- `code-analyst` — explains and diagrams existing code. Read-only, `sonnet`/high.
- `risk-auditor` — tiered risk review with a ship/hold verdict. `disallowedTools: Write, Edit`, `opus`/xhigh.

**Skills**
- `risk-tiers` — T0–T3 ladder, seven per-finding fields, verdict format.
- `visual-report` — one-diagram-per-question rule, form selection, Artifact escalation.
- `responsive-matrix` — 390/768/1024/1440 breakpoints, touch targets, safe areas, HIG vs Material.
- `project-playbook` — the project `SKILL.md` standard and audit checklist.

**Commands** — `/prism:map`, `/prism:audit`.

Wave 2 (`design-lead`, `qe-strategist`, `infra-ops`) intentionally deferred until the
install and routing loop is verified end to end.

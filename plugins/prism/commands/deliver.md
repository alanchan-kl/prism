---
description: Run a requirement through prism's Software Factory pipeline — Stage 0 Spec Contract, Design, isolated Build + Mechanical Gate, QE + Ship Verdict, and Deploy Advice with persistent .prism/runs/ state and Smart Hybrid autonomy
argument-hint: [requirement — text brief, path to an image/PDF, URL, or "resume <slug>"; optional mode: interactive | autopilot]
---

Deliver a requirement end to end through prism's stack-agnostic Software Factory pipeline:
lock a falsifiable spec, design (when scope earns it), build on an isolated branch, pass
the deterministic Mechanical Gate, verify with QE + independent risk audit, and produce
deploy advice.

Requirement: $ARGUMENTS — a text brief, a path to an image or PDF, a URL, or `resume <slug>`
to pick up an existing run. If it's a path, read it directly. If it's a URL, fetch it.
Otherwise treat the text itself as the brief.

This command is pure orchestration over prism's six specialist personas (`code-analyst`,
`design-lead`, `feature-builder`, `qe-strategist`, `risk-auditor`, `infra-ops`) and its
shared skills (`spec-contract`, `factory-blueprints`, `visual-report`, `risk-tiers`,
`project-playbook`). Nothing project-specific belongs in this file (Rule 1) — it runs
unchanged on any repo or greenfield idea across web, static, mobile, and API profiles.

## Autonomy modes

Pick the mode from the user's request; default to **Smart Hybrid**:

| Mode | Human Pause Gates (must stop and wait) | Automated middle |
|---|---|---|
| **Smart Hybrid** *(default)* | Stage 0 Spec → Stage 1 Design *(when run)* → Stage 3 Final Review → Stage 4 Deploy Advice | Stage 2 Build → Mechanical Gate → Stage 3 QE + Risk Audit, with up to **2 auto-fix retries** on gate failure or `Hold` |
| **`interactive`** | Every stage (0, 1, 2, 3, 4), including after Stage 2 Build | No auto-loop on `Hold` — waits for user confirmation first |
| **`autopilot`** | Stage 0 Spec → Stage 3 Final Review → Stage 4 Deploy Advice | Runs Design (if needed) → Build → Mechanical Gate → QE + Risk Audit automatically (up to 2 retries) |

### Never advance past a Human Gate on silence

After presenting any Human Gate artifact, stop and wait for the user's reply. Silence is
not approval. A plain "approved", "proceed", or specific feedback is enough.

## Persistent factory state (`.prism/runs/<slug>/`)

Persist run state on disk so any run can pause, resume across sessions, or switch cleanly
between Claude Code and Antigravity:

- Directory: `<project>/.prism/runs/<slug>/`
- **Gitignored by default:** before writing run files, ensure `.prism/runs/` is listed in
  the target repo's `.gitignore` (create or append if missing) so local run artifacts never
  pollute git history.
- Files maintained by the orchestrator:
  - `state.json` — `{ slug, mode, kind, profile, branch, currentStage, approvedGates, retryCount, updatedAt }`
  - `spec.md` — Stage 0 locked Spec Contract
  - `design.md` — Stage 1 architecture & visual direction (when Stage 1 ran)
  - `verdict.md` — Stage 3 combined coverage matrix + `risk-auditor` Ship/Hold verdict

If invoked with `resume <slug>` (or if an unfinished run exists for the same topic), read
`state.json` and the saved markdown files and resume from `currentStage` without repeating
already-approved gates.

## Delegation & artifact rules

- **One delegate per stage; fan out only when scopes genuinely don't overlap.** Pair
  `feature-builder` + `design-lead` in Stage 2 when real UI surface exists. Fan out
  multiple same-specialty builders only when the requirement spans 3+ independent modules
  sharing no state, data, or call path — and isolate parallel writers in separate git
  worktrees/branches so diffs never collide. Put those worktrees **outside** the project
  folder (a sibling such as `../<repo>-wt-<writer>`); if the harness creates them inside
  (e.g. `.claude/worktrees/`), add that path to every formatter, linter and test-runner
  ignore *before* the writers start, or one writer's formatter rewrites the other's files.
  **Merge every writer's branch into
  `feat/<slug>` before the Mechanical Gate runs** — the gate and the auditor judge the
  combined result, never one writer's half.
- **Retry budget: 2 auto-fix rounds per run, shared by the Mechanical Gate loop and the
  `Hold` loop.** A *round* is one fix pass by every writer that owns a failure, so
  `retryCount` goes up by 1 per round — never once per writer. Route each failure only to
  the writer whose files it names (`feature-builder` for logic, `design-lead` for UI);
  a writer with nothing to fix is not re-run. The shared cap is deliberate: two rounds
  that did not converge mean the spec or the approach needs a person, not a third loop.
- **Delegates report; only you talk to the user.** End every delegation prompt with:
  "Report back to the orchestrator. Do not ask the user questions or offer them choices —
  list open decisions in your report." You own every question and every Human Gate. A
  delegate's message that arrives after its stage closed (e.g. a late "what next?") is
  stale: check it against `state.json` and tell the user only what is still open.
- **You publish every gate artifact, not the delegate.** Delegates report back in text;
  you write `.prism/runs/<slug>/*.md` and present the gate artifact following
  `visual-report` (Tier 2 static artifact by default; Tier 3 interactive only when scope
  trips Tier-3 criteria; always: 1–2 sentence answer → diagram → walkthrough with
  `file:line` → what was not covered). Transcribe risk verdicts verbatim.
- Open every Human Gate artifact with a 2–3 sentence plain-language summary (what was
  decided or found, and what you are being asked to approve), per `plain-language` —
  the technical detail follows it.
- Every delegate reads the target repo's own playbook skill first — do not duplicate repo
  facts into prompts.

## 0. Orient & Stage 0 — Spec Contract (always)

1. **Orient:**
   - **Resume or new run?** Check `<project>/.prism/runs/` if resuming.
   - **Greenfield or existing repo?** No codebase to extend, or brief describes a new
     project from scratch → `greenfield`. Otherwise → `existing`.
   - **Onboarded?** On an existing repo, check `<project>/.claude/skills/*/SKILL.md` and
     `<project>/AGENTS.md` (or `CLAUDE.md`). If missing, mention once that `/prism:onboard`
     would help, then continue.
2. **Draft Spec Contract:** Invoke `spec-contract`. Read existing entry points/playbook
   first so you never ask questions the code already answers. Produce:
   - Goal, Profile (`web-saas` | `static-site` | `mobile-app` | `api-service` | `other`),
     and target branch `feat/<slug>`
   - 3–7 numbered, falsifiable acceptance criteria (`AC-1` .. `AC-N`)
   - Explicit non-goals, edge cases/failure modes, and any genuine open questions
3. Save to `.prism/runs/<slug>/spec.md` and initialize `state.json`.
4. **Human Gate 0:** Present the Spec Contract (concise inline summary or Tier 2 artifact)
   and **stop** until approved.

## 1. Stage 1 — Design (greenfield or 3+ modules)

Run Stage 1 when **either**:
- `kind === "greenfield"`, or
- the change spans more than 2–3 independent modules or reshapes architectural boundaries.

**Skip Stage 1** for a small, contained feature or bug fix (`feature-builder`'s own
lightweight architecture step covers it). State in one line why Stage 1 was skipped, record
it in `state.json`, and move directly to Stage 2.

When Stage 1 runs:
1. **Greenfield only** — invoke `factory-blueprints` and load the single matching profile
   reference (`web-saas.md`, `static-site.md`, `mobile-app.md`, or `api-service.md`) for
   structural hygiene, Mechanical Gate setup, and `spectra` verification fit.
2. **Existing project only** — delegate to `code-analyst` for a read-only survey of what
   exists today and what the change touches.
3. **Real UI/visual surface only** — delegate to `design-lead` (in parallel with step 2
   when both apply) for proposal-level layout, visual direction, and responsive strategy.
   Skip for backend/CLI-only (`api-service`) requirements.
4. **Synthesize in the main session** — research current market-standard practice via web
   search (not stale recall), combine with `code-analyst` / `design-lead` / blueprint
   inputs into `.prism/runs/<slug>/design.md`: stack choices + reasoning, module
   boundaries, real tradeoffs, and open questions.
5. Publish the Stage 1 artifact (`graph LR` of module boundaries + key tradeoffs).
   - In **Smart Hybrid** and **`interactive`**: **stop** for Human Gate 1.
   - In **`autopilot`**: record `design.md` and proceed to Stage 2.

## 2. Stage 2 — Isolated Build + Mechanical Gate

1. **Branch isolation:** Before writing code in an existing git repo (or after initializing
   a greenfield repo), switch to or create `feat/<slug>`. Never write factory edits
   directly onto `main` or `master`.
2. **Build:** Delegate to `feature-builder` (and `design-lead` in parallel when real UI
   surface exists), pointing each delegate to `.prism/runs/<slug>/spec.md` (and
   `design.md` if present) so implementation maps directly to `AC-1..AC-N`.
   - On greenfield projects, ensure the Universal Greenfield Baseline from
     `factory-blueprints` is created (`.gitignore` with `.prism/runs/`, `AGENTS.md`,
     `CLAUDE.md` importing `@AGENTS.md`, `.agents/skills.json`, project playbook with a
     **Mechanical gate** block).
3. **Mechanical Gate (runs BEFORE `risk-auditor`):**
   - Read the repo's deterministic verify commands from its project playbook (typically:
     typecheck → lint → unit tests → build). If no playbook exists, derive them from the
     project manifest.
   - Run every check and capture exact exit status and output.
   - **If any check fails:**
     - In **Smart Hybrid** / **`autopilot`**: if `retryCount < 2`, increment `retryCount`
       once (one round — see *Retry budget*), pass the exact failure output to the writer
       that owns the failing files, and re-run the Mechanical Gate without waking
       `risk-auditor`.
       If retries are exhausted, stop and escalate to the user with the failure log.
     - In **`interactive`**: include the failure output in the Stage 2 artifact and stop.
4. **Gate check:**
   - In **`interactive`**: publish the Stage 2 artifact (what changed and why per module,
     diff overview, Mechanical Gate results, UI screenshots) and **stop**.
   - In **Smart Hybrid** / **`autopilot`**: record Stage 2 outputs in `state.json` and
     continue directly into Stage 3.

## 3. Stage 3 — QE + Ship Verdict (Sequential)

Run sequentially so `risk-auditor` reviews finished work including all new/updated tests:

1. **Delegate to `qe-strategist`:**
   - Build a coverage matrix explicitly mapped to `AC-1..AC-N` from `spec.md`.
   - Fill coverage gaps, write missing tests, fix any test broken by Stage 2, and note
     which black-box flows fit the `spectra` verification bench (Playwright / API /
     Maestro / k6) where applicable.
   - Re-run the Mechanical Gate if tests or fixtures changed.
2. **Delegate to `risk-auditor`:**
   - Fresh-eyes, strictly read-only audit over Stage 2 + Stage 3 diffs against `spec.md`.
   - Returns `risk-tiers` (T0–T3) findings, verbatim `Ship` / `Ship-with-caveats` / `Hold`
     verdict, and the smallest path to Ship.
3. Save the combined report to `.prism/runs/<slug>/verdict.md`.
4. **Auto-fix loop on `Hold` (Smart Hybrid / `autopilot` only):**
   - If the verdict is `Hold` and `retryCount < 2` (the same budget the Mechanical Gate
     loop draws on): increment `retryCount` once in `state.json`, route each named T0/T1
     finding back to the Stage 2 writer that owns it (`feature-builder` / `design-lead`),
     re-run the Mechanical Gate, then re-run **both** `qe-strategist` and `risk-auditor`
     fresh.
   - Do **not** auto-loop past 2 retries; escalate cleanly to the user with all findings.
5. **Human Gate 2 (Final Review):** Publish one combined artifact containing:
   - What was built and why (module summary + diff overview + UI screenshots if any)
   - Mechanical Gate status + retry history (if any loops ran)
   - `qe-strategist` AC coverage matrix + gaps
   - `risk-auditor` findings + verbatim verdict + smallest path to Ship
   **Stop** and wait for approval (or direction if still `Hold` / unacceptable T1 caveat).

## 4. Stage 4 — Deploy Advice (advisory only)

Delegate to `infra-ops` for a numbered hosting/CI/rollout plan with exact commands,
rollback per step, and `risk-tiers` assessment. `infra-ops` never runs mutating deploy
commands — do not ask it to. Publish the Stage 4 artifact and **stop** for Human Gate 3.

## 5. Closeout & Factory Retro

Once Stage 4 is approved (or skipped by the user for local-only changes), close with a
concise chat summary tying together `spec.md`, branch `feat/<slug>`, approved decisions,
final Ship verdict, and deploy plan status.

**Lightweight Retro (only when friction occurred):** If this run hit a `Hold` verdict or
failed the Mechanical Gate on a non-trivial trap, add a 2-line **Factory Retro** proposing
one concrete permanent upgrade (a lint rule, a gotcha in the project playbook, a `spectra`
test pattern, or a `prism` rubric bullet) and ask if the user wants it applied — never
mutate `prism` or playbooks silently.

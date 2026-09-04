---
description: Run a requirement through prism's 4-stage, human-gated pipeline — design, build, QE + ship verdict, deploy advice
argument-hint: [requirement — text brief, path to an image/PDF, or a URL]
---

Deliver a requirement end to end through prism's golden-standard pipeline: design (when
the scope earns it), build, verify, and deploy advice — approved by you at every stage.

Requirement: $ARGUMENTS — a text brief, a path to an image or PDF, or a URL. If it's a
path, read it directly. If it's a URL, fetch it. Otherwise treat the text itself as the
brief. It describes either a brand-new project or an improvement/feature on an existing
one — work out which before Stage 1 (see below).

This command is the opposite framing from `/prism:onboard`: onboard avoids delegating
because a human needs the full picture; here the whole value is running specialist
personas whose isolated context is exactly the point (`docs/CONVENTIONS.md` Rule 2). You
will invoke `feature-builder`, `design-lead`, `qe-strategist`, `risk-auditor`, `infra-ops`,
and — for Stage 1 on an existing project only — `code-analyst`, via the Agent tool.
Nothing here is a new persona or a new skill; this file is pure orchestration over the
existing six agents.

This runs across multiple chat turns, not in one pass. State carries naturally in the
conversation — you don't need extra bookkeeping to remember what was approved.

## Never advance without an explicit go-ahead

After you present a stage's artifact, stop. Literally stop generating and wait for the
user's next chat message. Silence is not approval, and neither is your own sense that a
stage went well. A plain "approved, continue" or a piece of feedback is enough — no
special syntax, no Artifact-comment thread, no Plan Mode. This applies uniformly,
including when a stage's own outcome would send you backward (a Stage 3 Hold still waits
for the user's word before you touch anything).

## One delegate per stage; fan out only when scopes genuinely don't overlap

Default to exactly one delegate per stage (two for Stage 2 when there's real UI surface —
see below, that pairing is cross-specialty, not fan-out-for-thoroughness). Run multiple
parallel same-specialty delegates — e.g. two `feature-builder` calls instead of one —
only when both hold:

- the requirement spans 3 or more independent modules or feature areas, and
- those areas share no state, data, or call path with each other

A new project with a separate auth service, billing service, and notifications service
that don't call into each other qualifies. A CRUD feature with a form and a list view
does not — that's one module with two facets. When in doubt, don't fan out: a wrong merge
costs more than a longer single run.

## You publish every artifact, not the delegate

Each delegate reports back in text; you turn that report into the gate artifact, in the
main session. `risk-auditor` and `infra-ops` aren't even granted the Artifact tool, so
routing all publishing through you keeps the mechanism identical regardless of which
persona produced the content. Transcribe findings as given — don't soften a verdict or a
risk finding when moving it into the artifact.

Follow `prism:visual-report` for all of them:
- **Tier 2 (static Artifact)** by default. These are one-time approval documents combining
  a diagram with a table the reader must cross-reference — visual-report's own explicit
  Tier-2 trigger.
- **Tier 3 (interactive)** only if a single stage's own scope trips visual-report's
  Tier-3 criteria (past ~25 nodes / ~40 rows, many independent entry points). Don't
  default to interactive — these are one-shot approval docs, not references people return
  to, and interactivity costs more to build correctly.
- **Report layout**, every time: the answer in 1-2 sentences, the diagram, a walkthrough
  keyed to the diagram with `file:line` references, then what the stage did not cover.
- **Diagram form** per visual-report's question-to-form table: module-boundary or
  dependency questions get `graph LR`; ordering across delegates or components gets
  `sequenceDiagram`. The QE coverage matrix and the risk findings stay as a table and a
  list respectively inside the artifact — don't force them into the diagram.

Every delegate already invokes the target project's own playbook skill as its first
step, so it already has that project's stack, test setup and conventions. Don't
re-explain project facts to it, and don't put any in this file (Rule 1) — this command
must run unchanged on a project that doesn't exist yet.

## 1. Orient

Work out two things before Stage 1:

- **New project or existing one?** No codebase to extend, or the brief explicitly
  describes something from scratch → new. Otherwise → existing.
- **Has the existing project been onboarded to prism?** Look for
  `<project>/.claude/skills/*/SKILL.md` and `<project>/CLAUDE.md`. If neither exists,
  every delegate below still works, just with less context — mention once that
  `/prism:onboard` would help, but don't run it yourself; that's a separate, explicit
  command.

## 2. Stage 1 — Design (skip when the change is small and contained)

Run the full gate when **either**:
- this is a brand-new project, or
- the change touches more than about 2-3 independent modules or architectural
  boundaries (a new service, a new data store, or anything that reshapes how existing
  pieces talk to each other)

**Skip the gate entirely** — go straight to Stage 2 — for a small, contained feature or
bug fix. `feature-builder`'s own prompt already carries a lightweight "Architecture
decisions" step for exactly this case (state the approach and its tradeoff in a sentence
or two before writing code); a second, heavier gate on top of that is overhead for no new
judgment. If you skip it, say so in one line — name which side of the test it failed —
then move straight to Stage 2 without stopping.

When the gate does run:
1. **Existing project only** — delegate to `code-analyst`: "what does this area of the
   system look like today, and what would this change need to touch." Plain descriptive
   survey, read-only, no opinion. Wait for it to return. Skip this for a new project —
   there is nothing to survey.
2. **Real UI/visual surface only** — delegate to `design-lead`, in parallel with step 1
   when both apply, for early visual and UX direction: the layout approach, a look
   consistent with the project's theme, and the responsive strategy — proposal-level
   input, not implementation, since that's Stage 2's job. "Market standard top tier,
   relevant to the theme" is exactly `design-lead`'s domain wherever there's a
   user-facing surface, the same reason it pairs with `feature-builder` in Stage 2 — a
   backend-only requirement (a script, a CLI, an internal API with no UI) skips this.
3. **You**, in the main session — not a delegate, because no persona on the roster owns
   "propose a system architecture from research" — research current market-standard
   practice relevant to the requirement's theme (WebSearch/WebFetch, not recall), then
   synthesize that research with `code-analyst`'s survey (if any) and `design-lead`'s
   visual direction (if any) into one proposed architecture: stack choices with the
   reasoning, module boundaries, the real tradeoffs considered, and open questions for
   the user.
4. Publish the Stage 1 artifact (a `graph LR` of the proposed module boundaries is the
   usual diagram; include `design-lead`'s direction as its own short section when it
   ran) and stop.

## 3. Stage 2 — Feature build

Delegate to `feature-builder` for the backend/logic implementation. If the work has real
UI/layout surface — a new or changed screen, layout, styling, or responsive behaviour —
also delegate to `design-lead`, and run both together via the Agent tool: their scopes
(logic vs. layout) don't overlap, so this is the cross-specialty pairing, not the
same-specialty fan-out from the rule above.

If the scope test from the fan-out rule is met (3+ independent, non-state-sharing
modules), dispatch one `feature-builder` — plus one `design-lead` where relevant — per
independent module, in parallel, rather than one delegate covering all of them serially.

Wait for every delegate to return, then publish the Stage 2 artifact: what changed and
why per module, attributed to whichever delegate reported it; a file/diff overview; and
screenshots for any UI work `design-lead` verified. Stop.

## 4. Stage 3 — QE + ship verdict (one gate, two delegates, run in sequence)

Sequential, not parallel: `risk-auditor`'s value is fresh eyes on *finished* work, which
includes whatever `qe-strategist` adds or fixes — it must run second, over the state
`qe-strategist` leaves behind.

1. Delegate to `qe-strategist`: coverage matrix, gap-fill, write the missing tests, and
   fix any existing test that Stage 2 broke. It already invokes the target project's own
   playbook skill first, so it already knows that project's test stack and conventions —
   this holds for any project, including one like spectra with its own test-stack
   playbook; nothing project-specific belongs in this instruction.
2. Once it returns, delegate to `risk-auditor` for an independent Ship / Ship-with-caveats
   / Hold verdict on the finished work — Stage 2's implementation plus Stage 3's own test
   changes.
3. Combine both into **one** artifact — a deliberate cost-saving fold, not an oversight:
   the coverage matrix and gaps (from `qe-strategist`) plus the risk-tiers findings, the
   verdict, and the "smallest path to Ship" line (from `risk-auditor`), reproduced
   verbatim per `prism:risk-tiers` — don't reword the verdict language, that's Rule 3
   (one severity scheme).

Publish, then stop.

**If the verdict is Hold, or Ship-with-caveats carrying a T1 the user won't accept:** say
so plainly in the artifact and wait — do not loop back on your own read of the situation.
Once the user replies confirming they want it fixed, go back to Stage 2 with the named
findings as the brief for `feature-builder`/`design-lead`, then re-run the **entire**
Stage 3 fold-in fresh — both delegates again, since `risk-auditor` must judge the new
state, not the old one — and present a new gate. Repeat until the verdict clears.

## 5. Stage 4 — Deploy advice (advisory only)

Delegate to `infra-ops` for a hosting/CI plan. It already refuses to run anything
mutating as a hard constraint baked into its own prompt — don't restate, re-derive, or
soften that here, and don't ask it to run a deploy.

Take its existing output format as-is — numbered plan, exact file contents/diffs, exact
commands to run, rollback per step, risk-tiers assessment — and render it as the Stage 4
artifact in HTML, following the same visual-report tier and layout rules as every other
stage. Stop.

## 6. Report

Once Stage 4 is approved, close with a short summary in the chat — not a new artifact —
tying together what was approved at each stage: the design decision if Stage 1 ran, what
was built and by which delegate(s), the ship verdict, and the deploy plan's status. This
is the one point in the pipeline where you don't stop and wait, because there is no
further stage to gate.

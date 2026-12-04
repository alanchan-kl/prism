---
name: spec-contract
description: Turns a rough idea, ticket, screenshot/PDF, or URL into a short, falsifiable Spec Contract (goal, numbered acceptance criteria AC-1..AC-N, explicit non-goals, edge cases, and detected project profile) before architecture or coding starts. Use at Stage 0 of a feature delivery, before delegating to feature-builder or qe-strategist, or whenever a requirement is vague enough that implementation and tests could drift apart.
---

# Spec contract — one definition of done

Code and tests drift apart when they start from a vague prompt. `feature-builder` builds
one interpretation, `qe-strategist` tests another, and `risk-auditor` has nothing objective
to grade completeness against. A **Spec Contract** fixes that in under a page.

## When to write one

- **Always** at Stage 0 of `/prism:deliver` (saved to `.prism/runs/<slug>/spec.md`).
- **Before any non-trivial feature or bug fix** where two engineers could reasonably
  disagree on what "done" means.
- **Skip** for one-line typos or purely mechanical refactors where the diff *is* the spec.

## Fixed sections

Keep the entire spec scannable on one screen (~40–80 lines):

1. **Goal** — 1–2 sentences: what changes, for whom, and why it matters.
2. **Profile & Scope** —
   - `Mode`: `greenfield` (new project) or `existing` (extending a repo)
   - `Profile`: `web-saas` | `static-site` | `mobile-app` | `api-service` | `other`
   - `Branch`: `feat/<slug>`
3. **Acceptance Criteria (`AC-1` .. `AC-N`)** — 3 to 7 numbered, **falsifiable** criteria.
   Each criterion must be checkable by a test or concrete observation. `feature-builder`
   implements against these IDs, `qe-strategist` maps its coverage matrix to them, and
   `risk-auditor` verifies none were silently dropped.
4. **Non-Goals** — 2 to 4 things explicitly *out of scope* for this run. Naming what you
   are not building stops silent scope creep across delegates.
5. **Edge Cases & Failure Modes** — empty state, invalid input, auth/permission failure,
   network/timeout failure, concurrency or idempotency where relevant.
6. **Open Questions** — only genuine product ambiguities that cannot be answered by
   reading the codebase. If none exist, write `None` and do not invent questions.

## Writing falsifiable acceptance criteria

Every `AC-N` must pass the test: **could two people disagree on whether it passed?**

| Weak (unverifiable) | Strong (falsifiable) |
|---|---|
| "Login should work cleanly" | `AC-1`: Given valid email/password, `POST /api/login` returns `200`, sets an `HttpOnly` session cookie, and redirects to `/dashboard`. |
| "Page looks good on mobile" | `AC-2`: At `390px` width, checkout renders with zero horizontal overflow, all interactive targets are >= 44px, and primary CTA is visible above the fold. |
| "Handles errors gracefully" | `AC-3`: When upstream API returns `503`, UI displays an inline retry banner within 1s and preserves user form input without clearing fields. |

## Rules

- **Read before asking.** On an existing repo, check the project playbook and entry points
  first so you never ask the user about facts already in the code.
- **Lock before building.** Do not start Stage 2 implementation until the user approves
  the Spec Contract (or explicitly overrides with edits).
- **Traceability.** If scope changes mid-run, update `spec.md` first — never silently
  deviate from the locked `AC` list.

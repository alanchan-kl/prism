---
name: factory-blueprints
description: Stack-agnostic greenfield blueprints for spinning up new projects across four profiles — SaaS web apps (web-saas), static/marketing sites (static-site), mobile apps (mobile-app), and backend APIs/services (api-service). Use ONLY during Stage 1 or Stage 2 of a brand-new (greenfield) project to establish clean layout, mechanical gate checks, verification hooks, and deployment baselines. Do not load for existing repos (use the repo's own project playbook instead).
---

# Factory blueprints — greenfield baselines

A software factory does not re-derive basic hygiene (linting, testing, CI, repo layout,
AI routing) from scratch on every new idea. Load **only** the single reference matching the
project's profile from Stage 0 (`spec-contract`).

## Pick one profile

| Profile | When to pick it | Reference to read |
|---|---|---|
| `web-saas` | Authenticated web app, dashboard, CRUD + database + API + UI | [references/web-saas.md](references/web-saas.md) |
| `static-site` | Portfolio, landing page, docs, marketing site (no backend state) | [references/static-site.md](references/static-site.md) |
| `mobile-app` | iOS / Android app (Expo / React Native / Flutter / native) | [references/mobile-app.md](references/mobile-app.md) |
| `api-service` | REST/GraphQL/RPC API, worker, webhook receiver, CLI/automation | [references/api-service.md](references/api-service.md) |

If a project spans two profiles (e.g., `mobile-app` + `api-service`), load both references
and name the boundary explicitly in Stage 1 (`design.md`).

## Universal greenfield baseline (every profile)

Every new project created by the factory ships with these seven invariants from Day 1:

1. **Git hygiene** — initialized repo with `.gitignore` covering secrets (`.env*`), build
   outputs, dependencies, and local factory state (`.prism/runs/`).
2. **Cross-agent prism wiring** —
   - `AGENTS.md` (routing only) + `CLAUDE.md` containing `@AGENTS.md`
   - `.claude/skills/<project>/SKILL.md` (following `project-playbook`, including a
     copy-pasteable **Mechanical gate** command block)
   - `.agents/skills.json` pointing to `.claude/skills`
3. **Deterministic Mechanical Gate** — a single documented sequence (typecheck, lint,
   build, unit test) that runs locally and in CI with zero manual setup.
4. **Environment contract** — `.env.example` listing every required variable with safe
   placeholder values; real secrets never committed.
5. **Health / smoke check** — one fast command or endpoint confirming the app actually
   boots before deeper tests run.
6. **Line-ending contract** — a `.gitattributes` committed with the first commit, so a
   Windows checkout cannot fail the format check or break shell scripts:
   ```
   * text=auto eol=lf
   *.bat text eol=crlf
   *.cmd text eol=crlf
   *.png binary
   *.jpg binary
   *.webp binary
   *.woff2 binary
   *.jar binary
   ```
7. **Pinned toolchain, least-privilege credentials** — every CLI the gate or a deploy runs
   is a devDependency at an exact version (`npm i -D --save-exact <tool>`); documented
   commands never use `npx <tool>@latest`. Deploys use a token scoped to the one project
   (not an account-wide interactive login), and a manual login is signed out afterwards.

## Parallel writers

If Stage 2 fans out to more than one writer, create their worktrees outside the project
folder, or ignore the in-repo worktree path (e.g. `.claude/worktrees/`) in Prettier,
ESLint, the test runner and `tsconfig` before anyone starts. Otherwise a formatter run in
one writer's checkout reformats the other's.

## Blueprints are baselines, not frozen versions

These references define **structural boundaries, quality checks, and verification hooks** —
never hardcode stale package versions. Stage 1 still verifies current market-standard
library versions and best practices before locking `design.md`.

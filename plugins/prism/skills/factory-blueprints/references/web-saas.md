# Blueprint: SaaS / Full-Stack Web App (`web-saas`)

Use for interactive web applications with server logic, persistence, or user accounts.

## Structural checklist

- **Clear boundary between UI, API/server actions, and data layer** — keep business logic
  testable without booting a browser.
- **Database & migrations** — schema defined in code with repeatable migrations and a local
  seed script; never rely on manual dashboard edits.
- **Auth & authorization** — enforce auth checks on every server mutation/query (never UI-only
  gating); secure cookies (`HttpOnly`, `SameSite`, `Secure` in prod).
- **UI contracts** — apply `responsive-matrix` (390 / 768 / 1024 / 1440, >= 44px targets,
  contrast, reduced motion) and `test-selectors` (`data-testid` keyed by element type on
  all interactive controls).
- **Observability** — structured error boundary on UI, structured server error logs with
  no leaked secrets/PII, and a `/health` endpoint.

## Mechanical gate commands (wire into project playbook)

Run in order before Stage 3 audit:

1. Typecheck (e.g. `tsc --noEmit`)
2. Lint & format check
3. Unit / integration tests (business logic + API handlers)
4. Production build (catches SSR/bundler/env errors)

## Stage 3 verification & `spectra` fit

- **Unit/integration:** owned by the repo itself (fast feedback in Mechanical Gate).
- **Black-box E2E & API journeys:** map directly to Stage 0 `AC-1..AC-N` using Playwright
  and API specs (compatible with the `spectra` QA framework conventions and `test-selectors`
  naming scheme).
- **Visual verification:** `design-lead` verifies real rendered layouts at 390 / 768 / 1024
  / 1440 with zero console errors or horizontal overflow.

## Stage 4 deploy checklist (`infra-ops`)

- Hosting target, managed DB/env var matrix, migration rollout & rollback plan,
  preview deploy on PR, and CI running the Mechanical Gate on every push.

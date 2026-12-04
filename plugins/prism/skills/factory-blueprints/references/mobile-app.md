# Blueprint: Mobile App (`mobile-app`)

Use for iOS and Android applications (Expo / React Native, Flutter, or native).

## Structural checklist

- **Platform divergence upfront** — follow `responsive-matrix` for safe areas / notches,
  keyboard avoidance, >= 44pt (iOS) / 48dp (Android) touch targets, and HIG vs Material
  navigation/back-gesture conventions.
- **State, offline & permissions** — handle network loss, slow connections, loading/empty/
  error states, and denied OS permissions (camera, notifications, location) gracefully.
- **Stable test hooks** — assign deterministic `testID` / accessibility identifiers matching
  the `test-selectors` naming convention (`button-`, `input-`, `tab-`, etc.) on every
  interactive element so Maestro / E2E tests do not rely on fragile labels.
- **API & secret hygiene** — never embed privileged API keys in the app binary; route
  sensitive operations through a backend or short-lived user tokens.
- **Environment separation** — distinct dev / staging / prod configs and bundle IDs so
  test builds never collide with production installs.

## Mechanical gate commands (wire into project playbook)

Run in order before Stage 3 audit:

1. Typecheck (e.g. `tsc --noEmit` or `dart analyze`)
2. Lint & format check
3. Unit / component tests (business logic, state reducers, API client)
4. Bundle / compile check (verifies Metro/native build graph resolves cleanly)

## Stage 3 verification & `spectra` fit

- **Black-box mobile flows:** map Stage 0 `AC-1..AC-N` to Maestro flows (directly aligned
  with the `spectra` mobile Maestro layer) covering critical user journeys on simulator/emulator.
- **Layout & gesture audit:** `design-lead` checks small/large phone viewports, safe-area
  insets, dark/light themes, and font scaling.

## Stage 4 deploy checklist (`infra-ops`)

- Build pipeline (e.g. EAS / Fastlane / GitHub Actions), signing cert & provisioning secret
  storage (never in git), TestFlight / Internal Testing track rollout, and phased release
  rollback strategy.

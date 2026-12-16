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
  test builds never collide with production installs (Android: `applicationIdSuffix
  ".dev"` on the debug build type from day one).
- **Web app in a native shell (Capacitor)** — one web build, `npx cap sync` into the
  native project. No service worker inside the WebView (see `static-site`), handle the
  Android back button for open dialogs (`@capacitor/app`), and pause audio/animation on
  `visibilitychange`; the OS can drop the GPU context of a backgrounded app.

## Mechanical gate commands (wire into project playbook)

Run in order before Stage 3 audit:

1. Typecheck (e.g. `tsc --noEmit` or `dart analyze`)
2. Lint & format check
3. Unit / component tests (business logic, state reducers, API client)
4. Bundle / compile check (verifies Metro/native build graph resolves cleanly)

## Stage 3 verification & `spectra` fit

- **Black-box mobile flows:** map Stage 0 `AC-1..AC-N` to Maestro flows (directly aligned
  with the `spectra` mobile Maestro layer) covering critical user journeys on simulator/emulator.
- **Maestro against a WebView app** (Capacitor, Cordova, TWA): the DOM's `data-testid`
  is not exposed as an Android id, so flows match accessible text. A label and its value
  in separate elements are separate nodes (assert each, not `'Label.*Value'`), and
  `tapOn` text must match a node's *whole* text, so use a prefix regex
  (`'Card title.*'`) when a button also contains body text.
- **Emulator on a dev machine** — check free RAM before booting (an AVD needs roughly
  2–3 GB; the host may kill it under pressure), boot headless (`-no-window -gpu
  swiftshader_indirect -no-audio`), wait for `sys.boot_completed`, and stop it when the
  run ends. The first Gradle build may download SDK platforms/build-tools: tell the user.
- **Release build before any store upload** — `minifyEnabled true` (R8) is usually never
  exercised by debug runs; install the signed release APK and re-run the Maestro smoke.
- **Layout & gesture audit:** `design-lead` checks small/large phone viewports, safe-area
  insets, dark/light themes, and font scaling.

## Stage 4 deploy checklist (`infra-ops`)

- Build pipeline (e.g. EAS / Fastlane / GitHub Actions), signing cert & provisioning secret
  storage (never in git), TestFlight / Internal Testing track rollout, and phased release
  rollback strategy.

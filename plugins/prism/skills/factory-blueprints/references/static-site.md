# Blueprint: Static / Portfolio / Marketing Site (`static-site`)

Use for content-driven sites, portfolios, documentation, or landing pages without a
stateful backend.

## Structural checklist

- **Keep the toolchain as light as the site earns** — vanilla HTML/CSS/JS or a static
  generator; do not pull in a heavy SPA framework unless interactivity genuinely needs it.
- **Responsive & visual bar** — `design-lead` leads; enforce `responsive-matrix` across
  390 / 768 / 1024 / 1440, >= 44px tap targets, WCAG contrast, and `prefers-reduced-motion`
  fallbacks for any animation or WebGL/Three.js canvas.
- **SEO & sharing metadata** — `<title>`, meta description, canonical URL, Open Graph
  tags + verified OG image, semantic landmarks, and keyboard focus order.
- **Asset hygiene** — compressed images, explicit dimensions (prevents CLS), no broken
  relative paths, and zero console errors on load.
- **Offline / PWA (when a service worker exists)** — an e2e test that loads once, goes
  offline, reloads and finishes a real flow is part of the gate, not optional: service-worker
  options fail silently. Known trap: `vite-plugin-pwa` with `injectRegister: false` stops
  emitting `clientsClaim`/`skipWaiting`, so the worker never controls the page — set both
  explicitly in `workbox`. Never register the worker inside a native WebView wrapper
  (Capacitor/Cordova): it serves the previous build after an app update.
- **Audio** — browsers block sound until the first tap, so a title or landing screen that
  expects music needs a "tap to begin" gesture before it; suspend audio on
  `visibilitychange` so a hidden tab or backgrounded app falls silent.
- **Interactive controls** — apply `test-selectors` (`data-testid`) to nav links, toggles,
  modals, and forms so smoke E2E checks remain stable across restyles.

## Mechanical gate commands (wire into project playbook)

Run in order before Stage 3 audit:

1. Build (if a build step exists) or HTML/JS/CSS lint check
2. Link / asset sanity check (no missing local assets or broken internal anchors)
3. Smoke verification against a local preview server (HTTP 200, zero console/page errors)

## Stage 3 verification & `spectra` fit

- Verify every Stage 0 `AC-N` in a real browser across the 4 responsive widths.
- Check Core Web Vitals / LCP and accessibility (keyboard tabbing, contrast, alt text,
  reduced-motion behavior).
- Use Playwright smoke specs (aligned with `spectra`) when the site includes interactive
  forms, theme switches, or multi-page flows.

## Stage 4 deploy checklist (`infra-ops`)

- Static host config (e.g. Cloudflare / Netlify / GitHub Pages), custom domain / HTTPS
  headers, caching rules for immutable assets, and rollback via previous deployment.
- **Cloudflare (checked 2026-12; re-verify):** new static sites go on **Workers static
  assets** (`wrangler.jsonc` with `assets.directory`); Pages still works and existing
  Git-connected Pages projects need no change. With the zone's DNS on Cloudflare, a
  `routes: [{ pattern, custom_domain: true }]` entry creates the subdomain record and
  certificate on deploy. Expect intermittent 5xx for about a minute after a first
  deploy while it propagates: re-probe before calling it failed.
- **Cache headers** (`public/_headers`): `immutable` only on content-hashed paths
  (`/assets/*`); `no-cache` on `index.html`, `sw.js` and the manifest; unhashed folders
  (sprites, icons) keep the default revalidation.
- **GitHub Pages' free plan serves public repos only** — a private repo needs a paid
  plan or another host. Cloudflare and Netlify Git integrations work with private repos.

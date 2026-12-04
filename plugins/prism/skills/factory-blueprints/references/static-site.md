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

- Static host config (e.g. Cloudflare Pages / Netlify / GitHub Pages), custom domain /
  HTTPS headers, caching rules for immutable assets, and rollback via previous deployment.

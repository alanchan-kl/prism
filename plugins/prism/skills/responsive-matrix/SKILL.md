---
name: responsive-matrix
description: The cross-platform layout contract — web breakpoints to check, touch-target minimums, safe-area and notch handling, and where iOS Human Interface Guidelines and Android Material genuinely diverge. Use whenever proposing or reviewing UI layout, making a site work on mobile, building screens that must ship on both iOS and Android, or answering "does this work on small screens". Turns "looks fine on my monitor" into a checkable list.
---

# Responsive & platform matrix

The purpose of this skill is to make layout claims **falsifiable**. "It's responsive"
is not a statement anyone can check. "Verified at 390, 768, 1024 and 1440 with no
horizontal overflow and all targets ≥44px" is.

## Web — the four widths

Check every layout change at all four. They are chosen because each breaks a different
thing, not because they match specific devices.

| Width | Represents | What breaks here first |
|---|---|---|
| **390** | Smallest phone in real use | Horizontal overflow, cramped text, tap targets colliding |
| **768** | Tablet portrait / large phone landscape | Grids stuck at 1 column that should be 2; nav caught between mobile and desktop |
| **1024** | Small laptop, tablet landscape | Sidebars that assume more room; fixed-width containers |
| **1440** | Standard desktop | Content sprawling to unreadable line lengths |

Also spot-check **320** (small or zoomed phones) for overflow and header collisions, and
treat **1024 as possibly touch** (tablet landscape) — test it with `pointer: coarse`.

**Non-negotiables at every width:**
- **No horizontal page scroll.** The body must never scroll sideways. Wide things —
  tables, code blocks, diagrams — scroll *inside their own* `overflow-x: auto` container.
- **Line length 45–75 characters** for body copy. Enforce with `max-width` in `ch`, not px.
- **Nothing clipped or overlapping**, including focus rings.
- **Tap targets ≥44×44px** and separated by at least 8px.

Prefer fluid sizing (`clamp()`, `min()`, `%`, `fr`) over breakpoint-stacked fixed values.
A layout that never needs a media query is better than one with four.

## Touch, pointer and input

| | iOS | Android | Web |
|---|---|---|---|
| Minimum target | 44×44 pt | 48×48 dp | 44×44 px |
| Spacing between targets | 8 pt | 8 dp | 8 px |
| Primary action position | Bottom-right or bottom bar | Bottom-right FAB, or bottom bar | Anywhere; keep in thumb reach on mobile |

Assume touch **and** pointer on the same device. Never gate functionality behind
`:hover` — a hover-only affordance simply does not exist on a phone. Hover may enhance,
never reveal. Enforce the 44px minimum under `@media (pointer: coarse)` so dense desktop
controls stay compact for a mouse but grow on touch.

**Floating controls** (sticky docks, bottom bars, FABs) must never cover the content they
control or explain — check what sits under them at first load. Hide them when their
target scrolls out of view; a dock for an off-screen widget just competes with the page.

## Safe areas and system chrome

- Respect `env(safe-area-inset-*)` on web; the equivalent safe-area layout guides on
  native. Content behind a notch, a Dynamic Island, or a home indicator is a bug.
- **Android back is a system gesture and a hardware/edge action** — it must always work,
  and it must not be duplicated by an on-screen back button in the same position as iOS's.
- **iOS uses a top-left back affordance with an edge-swipe** — do not remove the swipe.
- Keyboard avoidance differs: iOS resizes the visual viewport, Android may resize *or*
  pan depending on `windowSoftInputMode`. Verify a focused input near the bottom of the
  screen is not covered on both.

## Where iOS and Android genuinely diverge

Do not paper over these — matching them is what makes an app feel native rather than
ported. Everything not listed here should be shared.

| Concern | iOS (HIG) | Android (Material) |
|---|---|---|
| Primary navigation | Bottom tab bar | Bottom navigation bar, or navigation drawer |
| Screen title | Large title, collapses on scroll | Top app bar, title left-aligned |
| Back | Top-left chevron + edge swipe | System back gesture / button |
| Primary floating action | Uncommon — use a toolbar button | FAB, bottom-right |
| Modal dismissal | Swipe down on sheets | Back gesture dismisses |
| Switches vs checkboxes | Switch for instant-apply settings | Checkbox for multi-select, switch for instant-apply |
| Typography | SF / Dynamic Type | Roboto / Material type scale |
| Destructive confirm | Action sheet from bottom | Dialog, centred |

## Performance on phones — animated scenes

Mobile Safari (WebKit) is the usual worst case; a scene smooth in desktop Chrome can
stutter there.

- **No SVG filters (`feGaussianBlur`, `feDropShadow`) or CSS `filter: blur()` on anything
  that moves, or inside a viewBox/camera that animates.** WebKit re-rasterises every
  filtered element on each change. Fake glow with 1–2 wider, low-opacity copies of the
  shape; use `box-shadow` on HTML.
- **Do no work when nothing changes.** Skip attribute/style writes whose value is the
  same, and let an easing camera snap and stop once it is within a small epsilon instead
  of rewriting every frame.
- **Make motion frame-rate independent.** Ease with elapsed time —
  `1 - Math.pow(1 - k, dt * 60)` — not a fixed per-frame step, or 120 Hz screens (ProMotion,
  most new Android phones) run animations at double speed.
- Measure before and after in WebKit (Playwright ships it) at a phone viewport; desktop
  Chrome hides this class of problem.

## Accessibility — part of layout, not a later pass

- **Contrast** ≥ 4.5:1 for body text, ≥ 3:1 for large text and meaningful UI borders.
- **Never encode meaning in colour alone** — pair with a label, icon or shape.
- **Honour `prefers-reduced-motion`**: replace transforms and parallax with opacity
  fades or nothing. Anything that moves on scroll needs a reduced-motion path, and
  anything that **auto-advances** (demos, carousels, simulations) starts paused with a
  visible Play control. Turn off `scroll-behavior: smooth` there too.
- **Honour `prefers-color-scheme`** and any explicit theme toggle; style both.
- **Support dynamic type / user font scaling to 200%** without clipping. This is what
  breaks fixed-height buttons.
- **Visible focus indicators** on every interactive element, keyboard-reachable in a
  sensible order.

## Reporting a layout change

Never claim a layout works without naming what you checked. Close with:

> Checked at 390 / 768 / 1024 / 1440. No horizontal overflow. Smallest tap target 44px
> (the filter chips). Dark and light both verified. Reduced-motion path replaces the
> scroll parallax with a fade. **Not** checked: real iOS Safari — the safe-area inset
> is theoretical until tested on device.

Being explicit about the unverified part is the point. If a real browser or device is
available, use it rather than reasoning about it.

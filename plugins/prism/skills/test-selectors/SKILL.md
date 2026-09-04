---
name: test-selectors
description: The shared contract for locating UI elements in end-to-end tests — one data-testid naming scheme, keyed by element type, that application code and Playwright tests both follow. Use whenever building or editing a UI component that a user can interact with (button, input, label, radio, checkbox, select, link, toggle, tab, modal, menu item, list/table row), or when authoring or fixing a Playwright e2e test that needs to locate one. Gives feature-builder and qe-strategist one identifier language so a selector written by either side keeps working when the other touches the file.
---

# Test selectors — one identifier language

A test that locates an element by its CSS class or text content breaks the moment
someone restyles or retranslates the page, for a reason that has nothing to do with the
behaviour being tested. `data-testid` exists to give tests a handle that only breaks when
the element's *identity* actually changes. This skill is the one naming scheme for that
handle, so a selector `qe-strategist` writes today still resolves after `feature-builder`
touches the same component next month.

**Attribute:** `data-testid`, matched in Playwright with `getByTestId()`. Prefer it over
`getByText`, CSS selectors, or XPath for anything this skill says needs one — those break
on copy changes and restyles that shouldn't fail a test.

## Naming scheme

`{type}-{semantic-name}`, all lowercase, kebab-case. The prefix is fixed per element type
so both personas can predict it without reading the other's code first:

| Element type | Prefix | Example |
|---|---|---|
| Button | `button-` | `button-submit`, `button-cancel` |
| Text/number/etc. input | `input-` | `input-email`, `input-password` |
| Label (only when a test asserts on it directly — validation text, a dynamic caption) | `label-` | `label-email-error` |
| Radio button | `radio-` | `radio-gender-male` |
| Checkbox | `checkbox-` | `checkbox-terms` |
| Select / dropdown | `select-` | `select-country` |
| Toggle / switch | `toggle-` | `toggle-notifications` |
| Link | `link-` | `link-forgot-password` |
| Tab | `tab-` | `tab-settings` |
| Modal / dialog | `modal-` | `modal-confirm-delete` |
| Menu item | `menu-` | `menu-logout` |
| Status / toast / banner message | `status-` | `status-save-success` |
| Row in a list or table | `row-` | `row-order-{orderId}` |
| Card / tile | `card-` | `card-product-{sku}` |
| Section a test must scope queries to | `section-` | `section-billing-address` |

The semantic name is what the element *is for*, not where it sits — never `button-1` or
`button-left`. For a repeated item (a list row, a table row, a card in a grid), suffix
with a **stable business key** (an ID, a slug), never an array index — index breaks the
moment an item is reordered, filtered, or inserted above it.

## What needs one

Anything a Playwright test would plausibly click, type into, select, toggle, or assert
the presence/text/state of: every interactive control, plus dynamic status/error/success
messages a test verifies. When in doubt, if a test's job is to prove a user can do
something with this element, it needs a testid.

**What doesn't:** purely decorative elements, static copy nothing asserts on, wrapper
`div`s a test has no reason to select directly. Adding one to everything is as useless as
adding one to nothing — it stops meaning "a test depends on this."

**Uniqueness:** a `data-testid` is unique within the screen/page it renders on. Reusing
one across two unrelated components on the same view makes `getByTestId` ambiguous, which
defeats the entire point.

**Never derive a testid from translated or user-facing text.** It must survive a locale
change and a copy edit untouched — that's the property `getByText` lacks and this attribute
exists to provide.

## Division of responsibility

**`feature-builder`**, while writing or editing any interactive UI component: add the
`data-testid` at the same time as the markup, using the table above. This is part of
building the component, not a follow-up — a control shipped without one is shipped
half-done from a testability standpoint. Note new/changed testids in your report so
`qe-strategist` doesn't have to re-diff the component to find them.

**`qe-strategist`**, while authoring or fixing a Playwright e2e test: locate elements via
`getByTestId` against this scheme first. If the element the test needs has no testid, add
it directly to the component's source — following the same prefix table — rather than
falling back to a brittle selector or asking someone else to do it later. This is the one
case where fixing test coverage means editing application code, not just the test file;
say so explicitly in your report (file, line, testid added) so the change is visible to
whoever owns that component next.

Either persona finding an element that already has a testid **not** matching this scheme
should rename it to match, in the same change, rather than adding a second one alongside it.

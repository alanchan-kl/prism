---
name: visual-report
description: House style for explaining code and systems visually — when a diagram earns its place, which diagram form answers which question, and when to escalate from inline mermaid to a published Artifact. Use before drawing any architecture, flow, sequence, or dependency diagram, and when deciding how to present the results of a codebase analysis. Prevents the two usual failures: diagramming everything at once, and shipping a picture that restates the file tree instead of showing the mechanism.
---

# Visual reporting — house style

A diagram earns its place when the relationship between things is the answer.
If the answer is a fact, a list, or a number, write the sentence instead. Most
"architecture diagrams" fail because they redraw the directory structure, which the
reader can already see.

## The rule that matters most

**One diagram per question.** Never "diagram the codebase."

A whole-system auto-diagram is almost always subtly wrong — it flattens conditional
paths, invents edges from imports that are only types, and gives false confidence
precisely because it looks authoritative. Scope every diagram to a question a human
actually asked:

| Bad | Good |
|---|---|
| "Architecture of the web package" | "What happens between a `.feature` line and a browser action?" |
| "How the CI works" | "Why do two Allure reports end up on one Pages site?" |
| "The data model" | "Where does a config value enter, and who reads it?" |

If you were asked something broad, split it into two or three real questions and draw
each — or draw the one that unlocks the rest and say why you stopped.

## Picking the form

| Question shape | Form |
|---|---|
| "What calls what / what depends on what" | `graph LR` — flowchart, left-to-right |
| "What happens in what order, across components" | `sequenceDiagram` |
| "What states can this be in" | `stateDiagram-v2` |
| "What runs in parallel then joins" | `graph TD` with a join node |
| "How is this laid out on disk" | A code block with a tree — **not** a diagram |
| "How much / how many / trend" | A table, or load the `dataviz` skill for a real chart |

For the mechanics of drawing these legibly in both light and dark themes, load
`artifact-diagramming`. For charts of quantitative data, load `dataviz`. This skill
covers only *when* and *what*, not *how to render* — don't restate those.

## Making a diagram actually informative

- **Label the edges, not just the nodes.** `A → B` says nothing; `A --"bearer token"--> B`
  says everything. Unlabelled arrows are the most common wasted diagram.
- **Show the mechanism, not the vocabulary.** If a step is code-generated, say so on the
  edge. If a hop is a network call, mark it. If something is regenerated and must never
  be hand-edited, that belongs in the picture.
- **Mark the boundaries** — process, container, machine, CI runner. Most real confusion
  is about what runs where, and a `subgraph` per boundary resolves it instantly.
- **Cap it at roughly 12 nodes.** Past that, no reader traces it. Split by boundary.
- **Never invent an edge you did not verify.** If you inferred a connection from a name
  rather than reading the call, either verify it or annotate it `?`.

## Three output tiers — pick the cheapest that answers the question

**Tier 1 · inline mermaid** — the default. One question, roughly 12 nodes or fewer.
Cheap, scannable, no context switch out of the terminal. Most answers stop here.

**Tier 2 · static Artifact** — escalate when **any** holds:
- more than two diagrams belong together as one story
- a diagram sits alongside a table the reader needs to cross-reference
- it is a reference they will return to, not an answer they read once

**Tier 3 · interactive Artifact** — escalate when the reader must **navigate** rather
than read. At least one must be true:
- **Scale** — past roughly 25 nodes or 40 rows, a static view is a wall; the reader needs
  to filter or focus
- **Many valid entry points** — they might start from any module, test, service or
  failure, and you cannot guess which
- **Cross-cutting questions** — "only the failing ones", "only the mobile layer",
  "everything that touches auth"
- **Progressive depth** — an overview worth seeing whole, with detail that would drown it

**Do not** go interactive when:
- it would hide behind a click something that fit on screen anyway — that is strictly
  worse than showing it
- the reader would want to screenshot it or paste it into a doc
- the interaction needs explaining before it can be used

The test: **interaction should let the reader ask a follow-up question the page did not
anticipate.** A click that merely reveals prepared text is an accordion, not a tool.

## Building the interactive tier

Mermaid renders natively in Artifacts but is **static** — no click targets, no filtering.
Once you need behaviour, author the SVG or canvas yourself. Artifacts also block external
hosts, so there is no d3 or cytoscape from a CDN: plain JS, everything inlined.

Patterns that earn their place:
- **Click a node → highlight its real callers and callees, dim everything else.** The
  single most useful interaction for a dependency or call graph.
- **Filter chips** by layer, status, severity or owner — with a visible count per chip so
  the shape of the data reads before any click.
- **Type-to-filter** over a long table; match on every column, not just the first.
- **Expand/collapse** for trees, with the top two levels open by default.
- **Tabs only for genuine alternatives** — never to hide primary content.
- Always show **what is currently filtered out** ("14 of 62 shown"), or the reader draws
  conclusions from a partial view without realising it.

Non-negotiables: keyboard reachable, works without hover (touch has none), legible in
both themes, and a sensible default state that is useful before anyone interacts.

Before writing any page, load `artifact-design`. Write the file into the session
scratchpad directory, never into the user's project.

## Report layout

Whether inline or published, use this order — it front-loads the answer:

1. **The answer, in one or two sentences.** What the reader asked, resolved.
2. **The diagram.**
3. **A short walkthrough** keyed to the diagram's labels, with `file:line` references
   so every claim is checkable.
4. **What you did not cover** — the paths you skipped and why.

That last section is not padding. An analysis that hides its own edges reads as
complete when it isn't, and the reader makes decisions on it.

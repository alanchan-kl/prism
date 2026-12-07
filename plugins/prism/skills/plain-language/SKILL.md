---
name: plain-language
description: Rewrites technical material so a non-specialist can follow it — audience levels, jargon-to-plain translation rules, a "say it back" check, and before/after patterns. Use whenever writing for someone outside the engineering team (a recruiter, hiring manager, stakeholder, client, end user) or when the user asks to explain something "simply", "in plain English", "for a non-technical person", to "make it easy to understand", or to put tech in "generic terms". Also for UI copy, portfolio/case-study text, release notes, captions, gate or verdict summaries meant for a human decision-maker, and README intros.
---

# Plain language — tech that anyone can follow

Jargon is a compression format: it only decompresses for readers who already hold the
key. Writing for anyone else means doing that decompression for them, without losing
what is actually true.

## 1. Pick the reader first

Name the audience before writing a word. Everything else follows from it.

| Level | Who | Jargon allowed | Lead with |
|---|---|---|---|
| **L1 — non-technical** | recruiter, manager, client, end user | none unexplained | the outcome and why it matters to them |
| **L2 — technical, not this domain** | engineer from another team, PM | common terms only | what it does, then how in one line |
| **L3 — specialist** | the team itself | full | precision; skip this skill |

Unsure? Write for L1 and let L2/L3 readers skim — the reverse loses everyone.

## 2. Translation rules

1. **Outcome before mechanism.** Say what happens and why it matters, then (if at all)
   how. "Bugs are caught before release" before "a CI gate runs unit tests".
2. **Plain word first, technical term once, in brackets** — only when the reader will
   meet the term again (on a page, in a UI): "an automatic checkpoint (the *Mechanical
   Gate*)". After that, either word is fine. Never introduce a term you won't reuse.
3. **Everyday comparisons, kept honest.** gate → checkpoint; verdict → sign-off;
   rollback → undo; spec → agreed definition of done; regression → something that used
   to work breaking. Drop the comparison the moment it would mislead.
4. **One idea per sentence.** Aim for under ~20 words. Split on "and", "which", "so".
5. **Concrete over abstract.** "The login token was written into the logs" beats "a
   credential-exposure risk was identified".
6. **Active voice, real actors.** "A reviewer blocked the release", not "the release was
   held".
7. **Numbers need units and a comparison.** "2 automatic retries before a person is
   asked", not "retryCount < 2".
8. **Keep it true.** Simplifying removes detail, never correctness. If the plain version
   would overstate (e.g. "guarantees no bugs"), choose a weaker true claim.

## 3. Shapes that work

- **Problem → what it does → result** (one sentence each) for an intro or pitch.
- **3–5 numbered steps** for any process. Verbs first: "Agree… Build… Check… Approve…".
- **Term: one-line meaning** for a glossary of the 3–6 words a reader will keep seeing.
- **Caption = what just happened + why it matters**, technical label kept small beside it.

## 3a. Where plain language is most often missed

- **What people see before they click.** The page `<title>`, meta description, and the
  social-preview title, description, image text and alt (`og:*`, `twitter:*`) are where a
  non-specialist meets the work first — often the only text they read. Rewrite them with
  the page, not after it. Mind the limits: title ≤ ~60 characters, description ~150–160.
- **Text that gets cut off.** Phones truncate ledes, captions and previews. Put the key
  point (the outcome, the safeguard, the "so what") in the first sentence, or show only
  that sentence on small screens — never let the clamp fall before it.
- **The first screen.** It should answer *what is this* and *who made it / who it is for*
  before any feature names. Labels, tabs and buttons the reader meets early count as copy.

## 4. Before / after

| Technical | Plain (L1) |
|---|---|
| Risk auditor returned HOLD with 1× T1 | An independent reviewer found a serious problem, so the release is paused. |
| Mechanical Gate failed on unit tests; auditor not woken | An automatic test failed, so the work goes straight back to be fixed — no time spent on a full review yet. |
| Falsifiable acceptance criteria AC-1..AC-N | A short checklist everyone agrees on, where each item can be clearly passed or failed. |
| Idempotent retry with TTL lock | If the same payment request arrives twice, it is only charged once. |

## 5. The say-it-back check

Before finishing, read each paragraph as the target reader and ask: **could they repeat
it to someone else in their own words?** If a sentence fails, it still holds an
unexplained term or an abstract noun — fix that sentence, not the whole text.

Also check: no term used before it is explained; nothing claimed that the technical
version did not support.

## 6. Voice

If the user has supplied samples of their own writing (in the conversation or in the
project's playbook, e.g. a `references/voice.md`), match their sentence length, tone and
favourite phrasings. If no samples exist, write neutral, warm plain English — **do not invent a persona or a voice for them**.

---
name: risk-tiers
description: The house rubric for rating and reporting risk — a T0–T3 severity ladder, per-finding fields (likelihood, impact, confidence, fix effort), and a Ship / Ship-with-caveats / Hold verdict format. Use whenever you are grading findings from a code review, ranking a test-coverage gap, judging infrastructure exposure, or being asked "how bad is this / should we ship". Gives every persona and the main session one shared meaning for "high severity" so judgements stay comparable across projects and over time.
---

# Risk tiers — one severity language

Severity is worthless if it drifts. This rubric exists so that a "T1" written today
in one project means the same thing as a "T1" written next month in another.

**Tier the defect, not the file.** A typo in an auth check is T0; a genuinely broken
algorithm in a scratch script nobody runs is T3.

## The ladder

| Tier | Name | Test |
|---|---|---|
| **T0** | Blocker | Data loss or corruption, secret/credential exposure, auth or authorization bypass, production outage, or anything irreversible. **Never ships.** |
| **T1** | High | A user-reachable bug or regression on a main path. Someone doing the ordinary thing hits it. |
| **T2** | Medium | Fails only under specific conditions — edge input, race, scale, offline, timezone, an unusual browser or device. Real, but bounded. |
| **T3** | Low | Maintainability, duplication, naming, dead code, a missing test. No user-visible failure today. |

Two calibration rules that stop tier inflation:

- **T0 and T1 require a reachable path.** If you cannot name how a real user or job
  arrives at the defect, it is at most T2. Write the path down.
- **"Could theoretically" is T3.** Speculative fragility with no concrete trigger is a
  maintainability note, not a risk.

## Per-finding format

Every finding carries all seven fields. Omitting one usually means it wasn't actually verified.

```
[T1] Session token is logged in plaintext on refresh failure
  file:line       packages/web/fixtures/test.ts:88
  likelihood      HIGH — every failed refresh hits this branch
  impact          MEDIUM — logs are local-only today, but rotate into CI artifacts
  confidence      90% — read the branch; did not run it
  fix effort      S — drop the token from the log line
  failure         User's refresh 401s → full bearer token written to the run log →
                  log uploaded as a CI artifact readable by anyone with repo access.
```

- **Likelihood × Impact** set the tier; state both rather than only the conclusion, so
  a reader who disagrees can see *where* they disagree.
- **Confidence** is how sure you are the defect is real, as a percentage. Below 70%,
  say what you would need to check to raise it. Never report below 50% — investigate
  or drop it.
- **Fix effort** is S (minutes) / M (hours) / L (days).
- **Failure scenario** is concrete inputs or state → the wrong outcome. A finding you
  cannot write a failure scenario for is not a finding.

## The verdict

Close every risk report with exactly one verdict and the arithmetic behind it.

- **Ship** — no T0, no T1.
- **Ship with caveats** — no T0; T1s exist but each has a named owner-decision or a
  stated mitigation. List them so the caveat is explicit, not implied.
- **Hold** — any T0, or T1s whose combined blast radius you judge unacceptable.

Then the most useful line in the whole report:

> **Smallest path to Ship:** fix #2 and #5 (both S). Everything else can follow.

Give the reader the cheapest route to a green light. That is what turns a review into
a decision instead of a list.

## Reporting shape

Order findings **most severe first**, never by file order. Lead with a one-line count
(`2×T1, 4×T2, 3×T3`) so the shape is visible before the detail. If there are more than
about ten findings, group T3s into a single collapsed paragraph — a long T3 list buries
the T1 that actually matters.

State your coverage honestly at the end: what you read, what you skipped, and what you
could not verify without running the code. A review that hides its own blind spots
invites false confidence.

## Applying this outside code review

- **Test gaps** — tier by the severity of the bug the missing test would catch, not by
  how hard the test is to write. An untested payment path is T1 even if the test is trivial.
- **Infrastructure** — tier by blast radius and reversibility. A change that cannot be
  rolled back is at least T1 regardless of how likely it is to fail.

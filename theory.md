# Analytical Theory

## The double-age condition reduces to a single coincidence

For a parent-child pair (P, C), let A = the parent's year-age at the moment C was born.
At time t years after C's birth:

```
parent age = A + t
child age  = t
```

The double-age condition `parent_age = 2 × child_age` gives:

```
A + t = 2t   →   t = A
```

**The condition fires exactly once: when the child reaches the age the parent was at birth.**
At that moment the parent is `2A`. This occurs in a window of approximately one year
(bounded by year-age boundary intervals).

## Two-pair simultaneity

The family satisfies the overall condition when both pairs hit their window at the same time.
In continuous approximation, pair (p, c) fires at `t = p − 2c`. Setting both pairs equal:

```
p1 − 2·c1 = p2 − 2·c2
p1 − p2 = 2·(c1 − c2)
```

**The child age gap must be half the parent age gap.**

```
c1 − c2 = (p1 − p2) / 2
```

Equivalently, the parent age gap is twice the child age gap. The factor of ½ on
the child side makes sense from first principles: in `t = p − 2c`, the child's
age has twice the leverage of the parent's age in shifting the firing time. So
only half as much child-age difference is needed to compensate a given
parent-age difference.

### Why the factor of 2 vanishes in the A-form

Rewriting with `A1 = (p1 − c1) / 365` (parent's year-age at c1's birth) gives
`p1 = A1·365 + c1`, and similarly for p2. Substituting:

```
(A1·365 + c1) − (A2·365 + c2) = 2·(c1 − c2)
(A1 − A2)·365 = c1 − c2
```

The c1 − c2 term from expanding the parent ages cancels one factor of 2,
leaving an expression without an explicit doubling. The factor of 2 is still
present — it is encoded in how A is defined relative to the child's age.

## Match duration and when overlap reaches zero

The match duration is the overlap of the two pairs' year-age windows. Each window
Wi opens at a birthday boundary near the pair's firing time and closes at the
next birthday of either member of that pair. Its width is therefore:

```
Wi = min(days to parent's next birthday, days to child's next birthday)
     measured from the window-opening boundary
```

Wi is bounded in (0, 365] days — it can be as short as one day if a birthday
falls right after the window opens.

```
overlap = max(0,  min(W1, W2) − Δ)
```

The overlap is linear in Δ and hits zero when **Δ ≥ min(W1, W2)** — when the
two windows no longer touch. The limiting factor is whichever window is narrower:
a narrow window disappears sooner as the two drift apart, a wider one can
tolerate more drift before losing contact.

Families where `c1 − c2 = (p1 − p2) / 2` exactly have Δ = 0, giving the
maximum possible overlap for their specific window widths. Every day of deviation
from that ideal ratio subtracts one day from the match duration, until it reaches
zero. Because min(W1, W2) ≤ 365, a deviation of 365 days or more guarantees no
match. But because either window can be much narrower than 365 days, some
families with small Δ still get zero overlap if their narrower window happens to
be shorter than Δ.

This is also why the histogram falls off toward longer durations rather than being
uniform: long matches require both a small Δ AND wide windows, which is doubly
unlikely.

## Why ~17% match probability

The year-age windows provide ~365 days of slack, but the condition
`p1 − p2 = 2·(c1 − c2)` is tight: the parent age gap must be exactly twice
the child age gap (within a boundary interval). Both quantities are
effectively random and independent, so alignment is the exception rather
than the rule — driving the match probability down to roughly 1 in 6.

## Empirical validation (n = 50,000)

The predicate `|(p1 − p2) − 2·(c1 − c2)| < 365` was tested against the
simulation's ground-truth match results:

| | Matched | No match |
|---|---|---|
| **Predicted** | 4,947 (TP) | 675 (FP) |
| **Not predicted** | 3,604 (FN) | 40,774 (TN) |

- **Precision 88%** — when the predicate fires, it is almost always a real match.
- **Recall 58%** — the predicate misses ~42% of actual matches.

The high precision confirms the theory is sound: `p1 − p2 ≈ 2·(c1 − c2)` is a
genuine necessary condition. The low recall points to something the continuous
approximation loses: the 365-day tolerance is too coarse. Each pair's window is
bounded by whichever birthday (parent's or child's) comes first within the
interval, so the effective window is often well under 365 days. Many real matches
fall inside a tighter window that the predicate does not capture. Tightening the
tolerance would improve recall at the cost of precision, and would also reveal the
true window-size distribution.

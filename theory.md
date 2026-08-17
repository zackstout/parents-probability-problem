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
Let:

- `A1` = p1's year-age when c1 was born
- `A2` = p2's year-age when c2 was born

Each pair's target moment (from the current snapshot) is:

```
t1 = A1·365 − age(c1)   (days until c1 reaches age A1)
t2 = A2·365 − age(c2)   (days until c2 reaches age A2)
```

For simultaneity, `t1 ≈ t2`, which requires:

```
(A1 − A2)·365 ≈ age(c1) − age(c2)
```

**The difference in parents' ages-at-birth must approximately equal the difference in the children's current ages.**

## Why ~17% match probability

The ~365-day window of each pair provides slack. But `age(c1) − age(c2)` is effectively
random (anywhere from 1 day to several years), and `(A1 − A2)·365` is a multiple of a year.
The two quantities align only when the children's age gap happens to be close to a whole-year
multiple of the parents' birth-age difference — a coincidence that drives the match probability
down to roughly 1 in 6.

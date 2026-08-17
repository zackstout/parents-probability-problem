# Probability/Statistics Simulation Problem

## Problem Statement

Investigate the following condition for a family of two parents and two children.

Ages are measured in integer days. The "year age" of a person is defined as:

```
year_age = floor(days / 365)
```

Leap years are ignored.

The condition is: at some point in time, there exists a valid one-to-one matching of parents to children such that each parent's year age is exactly double the year age of their matched child, and both children are matched.

There are two possible matchings to check:
- Parent 1 ↔ Child 1, and Parent 2 ↔ Child 2
- Parent 1 ↔ Child 2, and Parent 2 ↔ Child 1

The condition is satisfied if either matching holds at any point in time.

### Example

- Parent A is 66, Parent B is 68. Child A is 33, Child B is 34.
- Matching: Parent B ↔ Child A (68 ≈ 2×34), Parent A ↔ Child B (66 ≈ 2×33). This holds during a specific date range.

---

## Generating a Family

All ages are selected uniformly at random (in integer days) within the valid range for each member.

1. **Older parent**: Select age uniformly from all integer day values where `floor(days / 365)` is between 20 and 60 inclusive. That is, days in `[20*365, 61*365 - 1]`.

2. **Younger parent**: Select age uniformly from all integer day values where the year age is between 20 and 60, and strictly less than the older parent's day age. That is, days in `[20*365, min(older_parent_days - 1, 61*365 - 1)]`.

3. **Older child**: Select age uniformly from all integer day values where the year age is at most `younger_parent_year_age - 16`. That is, days in `[0, (younger_parent_year_age - 16 + 1)*365 - 1]`.

4. **Younger child**: Select age uniformly from all integer day values in `[0, older_child_days - 1]`. Zero is a valid lower bound (newborn).

---

## Finding the Match Window

The generated ages define the age gaps between family members. The condition may have already occurred in the past, may be occurring now, or may occur in the future. We search all time — past and future — for any period where the condition holds.

Concretely, given a family with ages in days at snapshot time `t = 0`, the year age of a member at offset `t` (in days, negative for past) is:

```
year_age(member, t) = floor((member_days + t) / 365)
```

We search all integer values of `t` from `-max(member_days)` (when the oldest member was born) to a future horizon where the condition can no longer hold.

Since year ages are step functions that change at birthday boundaries, the condition can only change at those boundaries. The search window for `t` is bounded: the condition cannot hold once a parent's year age exceeds double the child's year age by more than 1, which places a finite upper bound on the useful search range.

---

## Output Metrics

For each simulated family, record:

1. **Binary match** (`yes`/`no`): Does a valid matching exist at any point in time?
2. **Match duration** (in days): The total length of the date range during which the condition holds. Zero if no match exists.

---

## Summary Statistics

Across all simulated families, report:

- **Match probability**: Fraction of families where binary match is `yes`.
- **Match duration distribution**: Histogram or summary statistics (mean, median, percentiles) of match duration, for all families (including zeros).

---

## Sample Size

To be determined. Start with a pilot run (e.g., 100,000 families) to assess variance, then scale as needed.

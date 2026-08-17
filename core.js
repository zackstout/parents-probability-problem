// ── core.js ─────────────────────────────────────────────────────────────────
// Shared simulation logic. Works in the browser (global scope) and in Node.js
// (CommonJS module export).

// ── Helpers ──────────────────────────────────────────────────────────────────

function randInt(min, max) {
  // Uniform integer in [min, max] inclusive.
  return min + Math.floor(Math.random() * (max - min + 1));
}

function yearAge(days) {
  return Math.floor(days / 365);
}

// ── Family generation ────────────────────────────────────────────────────────
// Returns null if generation fails (rare edge cases). Caller retries.

function generateFamily() {
  const P_MIN = 20 * 365;
  const P_MAX = 61 * 365 - 1; // year age 20..60

  // 1. Older parent: year age 20..60
  const p1 = randInt(P_MIN, P_MAX);

  // 2. Younger parent: year age 20..60, strictly younger in days than p1
  const p2Max = Math.min(p1 - 1, P_MAX);
  if (p2Max < P_MIN) return null; // p1 is at exact lower bound
  const p2 = randInt(P_MIN, p2Max);

  // 3. Older child: year age 0..(yearAge(p2) - 16)
  const maxChildYear = yearAge(p2) - 16;
  if (maxChildYear < 0) return null;
  const c1Max = (maxChildYear + 1) * 365 - 1;
  const c1 = randInt(0, c1Max);

  // 4. Younger child: 0..(c1 - 1) days; requires c1 >= 1
  if (c1 === 0) return null;
  const c2 = randInt(0, c1 - 1);

  return { p1, p2, c1, c2 };
}

// ── Match window calculation ─────────────────────────────────────────────────
// Returns total days (integer) for which the double-age condition holds,
// across all time (past and future), from the younger child's birth onward.
//
// Condition: exists a 1-to-1 matching of parents to children where
//   each parent's year age = 2 * matched child's year age.
// Two matchings checked:
//   M1: (p1, c1) and (p2, c2)
//   M2: (p1, c2) and (p2, c1)

function computeMatchDuration(fam) {
  const { p1, p2, c1, c2 } = fam;

  // t = 0 is the snapshot. t < 0 is the past.
  // t_min: the moment the youngest member (c2) is born.
  const t_min = -c2;

  // The condition for a pair (P, C) is P_year = 2 * C_year.
  // This holds approximately when t ≈ P_days - 2*C_days.
  const pairCenters = [
    p1 - 2 * c1,
    p1 - 2 * c2,
    p2 - 2 * c1,
    p2 - 2 * c2,
  ];

  // Search ends one year after the latest pair center.
  const t_max = Math.max(...pairCenters) + 365;

  if (t_max < t_min) return 0;

  // Collect all t-values where any member's year age changes.
  const boundarySet = new Set();
  boundarySet.add(t_min);
  boundarySet.add(t_max + 1); // end sentinel (exclusive)

  for (const d of [p1, p2, c1, c2]) {
    const kMin = Math.ceil((t_min + 1 + d) / 365);
    const kMax = Math.floor((t_max + d) / 365);
    for (let k = kMin; k <= kMax; k++) {
      boundarySet.add(k * 365 - d);
    }
  }

  const boundaries = Array.from(boundarySet).sort((a, b) => a - b);

  let duration = 0;

  for (let i = 0; i < boundaries.length - 1; i++) {
    const tStart = boundaries[i];
    const tEnd   = boundaries[i + 1];

    // Year ages are constant on [tStart, tEnd). Evaluate at tStart.
    const p1y = Math.floor((p1 + tStart) / 365);
    const p2y = Math.floor((p2 + tStart) / 365);
    const c1y = Math.floor((c1 + tStart) / 365);
    const c2y = Math.floor((c2 + tStart) / 365);

    const m1 = (p1y === 2 * c1y) && (p2y === 2 * c2y);
    const m2 = (p1y === 2 * c2y) && (p2y === 2 * c1y);

    if (m1 || m2) {
      duration += tEnd - tStart;
    }
  }

  return duration;
}

// ── Histogram bucket definitions ─────────────────────────────────────────────

const BUCKETS = [
  { label: '0',       min: 0,   max: 0 },
  { label: '1–30',    min: 1,   max: 30 },
  { label: '31–60',   min: 31,  max: 60 },
  { label: '61–90',   min: 61,  max: 90 },
  { label: '91–120',  min: 91,  max: 120 },
  { label: '121–150', min: 121, max: 150 },
  { label: '151–180', min: 151, max: 180 },
  { label: '181–210', min: 181, max: 210 },
  { label: '211–240', min: 211, max: 240 },
  { label: '241–270', min: 241, max: 270 },
  { label: '271–300', min: 271, max: 300 },
  { label: '301–330', min: 301, max: 330 },
  { label: '331–365', min: 331, max: 365 },
  { label: '366+',    min: 366, max: Infinity },
];

// ── Export (Node.js) / global (browser) ─────────────────────────────────────

if (typeof module !== 'undefined') {
  module.exports = { randInt, yearAge, generateFamily, computeMatchDuration, BUCKETS };
}

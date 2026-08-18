// test.js — Node.js runner for the family age double simulation.
//
// Usage: node test.js [sampleSize]
//   sampleSize  Number of families to simulate (default: 100,000)

const { generateFamily, computeMatchDuration, BUCKETS } = require('./core.js');

// ── Run ─────────────────────────────────────────────────────────────────────

const N = parseInt(process.argv[2], 10) || 100000;
console.log(`Running simulation with ${N.toLocaleString()} families…\n`);

const families  = new Array(N);
const durations = new Int32Array(N);
for (let i = 0; i < N; i++) {
  let fam = null;
  while (!fam) fam = generateFamily();
  families[i]  = fam;
  durations[i] = computeMatchDuration(fam);
}

// ── Stats ───────────────────────────────────────────────────────────────────

let matchCount = 0, sumAll = 0, sumMatched = 0;
for (let i = 0; i < N; i++) {
  const d = durations[i];
  sumAll += d;
  if (d > 0) { matchCount++; sumMatched += d; }
}

const matched = Array.from(durations).filter(d => d > 0).sort((a, b) => a - b);
const mid = Math.floor(matched.length / 2);
const median = matched.length === 0 ? 0
  : matched.length % 2 === 0
    ? (matched[mid - 1] + matched[mid]) / 2
    : matched[mid];

console.log('Sample size:              ' + N.toLocaleString());
console.log('Matched families:         ' + matchCount.toLocaleString() + ' (' + (matchCount / N * 100).toFixed(2) + '%)');
console.log('Mean duration (matched):  ' + (matchCount > 0 ? (sumMatched / matchCount).toFixed(1) : '—') + ' days');
console.log('Median duration (matched):' + (matchCount > 0 ? median.toFixed(1) : '—') + ' days');
console.log('Mean duration (all):      ' + (sumAll / N).toFixed(1) + ' days');

// ── Histogram ───────────────────────────────────────────────────────────────

const counts = new Array(BUCKETS.length).fill(0);
for (let i = 0; i < N; i++) {
  const d = durations[i];
  for (let b = 0; b < BUCKETS.length; b++) {
    if (d >= BUCKETS[b].min && d <= BUCKETS[b].max) { counts[b]++; break; }
  }
}

const maxCount = Math.max(...counts);
const BAR_WIDTH = 40;

console.log('\nDuration histogram (days):');
for (let b = 0; b < BUCKETS.length; b++) {
  const bar = '█'.repeat(Math.round(counts[b] / maxCount * BAR_WIDTH));
  const pct = (counts[b] / N * 100).toFixed(2);
  console.log(
    BUCKETS[b].label.padStart(8) + '  ' +
    bar.padEnd(BAR_WIDTH) + '  ' +
    counts[b].toLocaleString().padStart(7) + '  (' + pct + '%)'
  );
}

// ── Hypothesis validation ────────────────────────────────────────────────────
//
// Theory: for pair (P, C), the double-age condition fires at t = P_days − 2·C_days
// (the moment the child reaches the age the parent was at birth).
// For two pairs to fire at the same time:
//
//   p1 − 2·c1 = p2 − 2·c2   →   p1 − p2 = 2·(c1 − c2)
//
// Year-ages are floor values, so each pair's window spans at most ~365 days.
// The analytical predicate below therefore allows 365 days of tolerance:
//
//   predicted ≡  |(p1 − p2) − 2·(c1 − c2)|  <  365
//
// If the theory is correct, predicted and matched should agree in most cases.
// False positives (predicted but no match) exist because two windows can both
// be centred near the target yet not actually overlap. False negatives (match
// but not predicted) should be rare — they indicate a match via M2 pairing or
// a boundary-interval edge case.

console.log('\nHypothesis validation:');
console.log('  predicted ≡ |(p1−p2) − 2·(c1−c2)| < 365\n');

let tp = 0, fp = 0, fn = 0, tn = 0;
for (let i = 0; i < N; i++) {
  const { p1, p2, c1, c2 } = families[i];
  const predicted = Math.abs((p1 - p2) - 2 * (c1 - c2)) < 365;
  const matched   = durations[i] > 0;
  if ( predicted &&  matched) tp++;
  if ( predicted && !matched) fp++;
  if (!predicted &&  matched) fn++;
  if (!predicted && !matched) tn++;
}

const total = tp + fp + fn + tn;
const precision = tp / (tp + fp);
const recall    = tp / (tp + fn);

console.log('  True positives  (predicted ∧ matched):    ' + tp.toLocaleString().padStart(7) + '  (' + (tp / total * 100).toFixed(2) + '%)');
console.log('  False positives (predicted ∧ no match):   ' + fp.toLocaleString().padStart(7) + '  (' + (fp / total * 100).toFixed(2) + '%)');
console.log('  False negatives (no predict ∧ matched):   ' + fn.toLocaleString().padStart(7) + '  (' + (fn / total * 100).toFixed(2) + '%)');
console.log('  True negatives  (no predict ∧ no match):  ' + tn.toLocaleString().padStart(7) + '  (' + (tn / total * 100).toFixed(2) + '%)');
console.log('  Precision: ' + (precision * 100).toFixed(1) + '%   Recall: ' + (recall * 100).toFixed(1) + '%');

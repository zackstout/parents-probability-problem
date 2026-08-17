// test.js — Node.js runner for the family age double simulation.
//
// Usage: node test.js [sampleSize]
//   sampleSize  Number of families to simulate (default: 100,000)

const { generateFamily, computeMatchDuration, BUCKETS } = require('./core.js');

// ── Run ─────────────────────────────────────────────────────────────────────

const N = parseInt(process.argv[2], 10) || 100000;
console.log(`Running simulation with ${N.toLocaleString()} families…\n`);

const durations = new Int32Array(N);
for (let i = 0; i < N; i++) {
  let fam = null;
  while (!fam) fam = generateFamily();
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

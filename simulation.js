// simulation.js — Browser UI. Core logic is in core.js (loaded first).

// ── Simulation runner ───────────────────────────────────────────────────────

function startSimulation() {
  const n = parseInt(document.getElementById('sampleSize').value, 10);
  if (isNaN(n) || n < 1) return;

  document.getElementById('runBtn').disabled = true;
  document.getElementById('progressWrap').style.display = 'block';
  document.getElementById('progressBar').style.width = '0%';
  document.getElementById('statsGrid').innerHTML = '';
  document.getElementById('histCard').classList.add('hidden');
  document.getElementById('status').textContent = 'Starting...';

  const CHUNK = 2000;
  let done = 0;
  const durations = new Int32Array(n); // durations in days; max ~365, fits in int32

  function processChunk() {
    const end = Math.min(done + CHUNK, n);
    while (done < end) {
      let fam = null;
      while (!fam) fam = generateFamily();
      durations[done] = computeMatchDuration(fam);
      done++;
    }

    const pct = done / n * 100;
    document.getElementById('progressBar').style.width = pct.toFixed(1) + '%';
    document.getElementById('status').textContent =
      `Running… ${done.toLocaleString()} / ${n.toLocaleString()} families`;

    if (done < n) {
      setTimeout(processChunk, 0);
    } else {
      finalize(durations, n);
    }
  }

  setTimeout(processChunk, 0);
}

// ── Results display ─────────────────────────────────────────────────────────

function finalize(durations, n) {
  let matchCount = 0;
  let sumAll = 0;
  let sumMatched = 0;

  for (let i = 0; i < n; i++) {
    const d = durations[i];
    sumAll += d;
    if (d > 0) {
      matchCount++;
      sumMatched += d;
    }
  }

  const matchPct = (matchCount / n * 100).toFixed(2);
  const meanAll = (sumAll / n).toFixed(1);
  const meanMatched = matchCount > 0 ? (sumMatched / matchCount).toFixed(1) : '—';

  // Median of matched families
  let medianMatched = '—';
  if (matchCount > 0) {
    const matched = [];
    for (let i = 0; i < n; i++) {
      if (durations[i] > 0) matched.push(durations[i]);
    }
    matched.sort((a, b) => a - b);
    const mid = Math.floor(matched.length / 2);
    medianMatched = matched.length % 2 === 0
      ? ((matched[mid - 1] + matched[mid]) / 2).toFixed(1)
      : matched[mid].toFixed(0);
  }

  // Stat cards
  const statsData = [
    { label: 'Match probability',               value: matchPct + '%',         sub: `${matchCount.toLocaleString()} of ${n.toLocaleString()} families` },
    { label: 'Mean duration (matched only)',     value: meanMatched + ' d',     sub: 'days the condition holds' },
    { label: 'Median duration (matched only)',   value: medianMatched + ' d',   sub: 'days the condition holds' },
    { label: 'Mean duration (all families)',     value: meanAll + ' d',         sub: 'includes zeros' },
  ];

  const grid = document.getElementById('statsGrid');
  grid.innerHTML = statsData.map(s => `
    <div class="stat-card">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value">${s.value}</div>
      <div class="stat-sub">${s.sub}</div>
    </div>
  `).join('');

  // Histogram
  const counts = new Array(BUCKETS.length).fill(0);
  for (let i = 0; i < n; i++) {
    const d = durations[i];
    for (let b = 0; b < BUCKETS.length; b++) {
      if (d >= BUCKETS[b].min && d <= BUCKETS[b].max) {
        counts[b]++;
        break;
      }
    }
  }

  // Scale bars to the max non-zero count (so the zero bar doesn't dominate)
  const maxNonZero = Math.max(...counts.slice(1));
  const maxAll = Math.max(...counts);

  const histBars = document.getElementById('histBars');
  histBars.innerHTML = BUCKETS.map((b, i) => {
    const isZero = b.max === 0;
    const scaleMax = isZero ? maxAll : (maxNonZero || 1);
    const pct = (counts[i] / scaleMax * 100).toFixed(1);
    const countPct = (counts[i] / n * 100).toFixed(2);
    return `
      <div class="bar-row">
        <div class="bar-label">${b.label}</div>
        <div class="bar-track">
          <div class="bar-fill${isZero ? ' no-match' : ''}" style="width:${pct}%"></div>
        </div>
        <div class="bar-count">${counts[i].toLocaleString()} &nbsp;(${countPct}%)</div>
      </div>
    `;
  }).join('');

  document.getElementById('histCard').classList.remove('hidden');
  document.getElementById('progressBar').style.width = '100%';
  document.getElementById('status').textContent =
    `Done. ${n.toLocaleString()} families simulated.`;
  document.getElementById('runBtn').disabled = false;
}

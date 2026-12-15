function getChecklistLogs() {
  return JSON.parse(localStorage.getItem('mts_checklist_logs')) || [];
}

function setChecklistLogs(logs) {
  localStorage.setItem('mts_checklist_logs', JSON.stringify(logs));
}

function syncChecklistStatsFromLogs() {
  const logs = getChecklistLogs();
  const stats = { total: logs.length, won: 0, lost: 0, be: 0, rSum: 0 };
  logs.forEach(item => {
    if (item.outcome === 'Won') {
      stats.won += 1;
      stats.rSum += parseFloat(item.rVal) || 0;
    } else if (item.outcome === 'Lost') {
      stats.lost += 1;
      stats.rSum -= 1;
    } else {
      stats.be += 1;
    }
  });
  localStorage.setItem('mts_checklist_stats', JSON.stringify(stats));
}

function addChecklistEntry(outcome, rVal, noteLabel) {
  const logs = getChecklistLogs();
  const now = new Date();
  logs.unshift({
    id: Date.now(),
    date: now.toLocaleDateString(),
    isoDate: now.toISOString().slice(0, 10),
    d1: choices.d1 || '-',
    h4: choices.h4 || '-',
    range: choices.range || '-',
    m15: choices.m15 || '-',
    outcome,
    rVal: parseFloat(rVal) || 0,
    note: noteLabel || ''
  });
  setChecklistLogs(logs);
  syncChecklistStatsFromLogs();
  refreshAllViews();
}

function recordChecklistResult() {
  const out = choices.outcome || 'Won';
  const rVal = parseFloat(document.getElementById('cRewardR').value) || 0;
  addChecklistEntry(out, rVal, 'Checklist entry');
}

function logNoSetupLoss() {
  addChecklistEntry('Lost', -1, 'No full setup - lost');
}

function deleteChecklistLog(index) {
  const logs = getChecklistLogs();
  logs.splice(index, 1);
  setChecklistLogs(logs);
  syncChecklistStatsFromLogs();
  refreshAllViews();
}

function renderChecklistLogs() {
  const el = document.getElementById('checklistLogsList');
  if (!el) return;
  const logs = getChecklistLogs();
  el.innerHTML = logs.map((item, idx) => {
    const rText = item.outcome === 'Won'
      ? `+${item.rVal}R`
      : item.outcome === 'Lost'
        ? `-1R`
        : `0R`;
    return `
      <div class="item-box">
        <button class="del-btn" type="button" onclick="deleteChecklistLog(${idx})">Delete</button>
        <strong>${item.date} | ${item.outcome} (${rText})</strong><br>
        <span class="muted-sub">D1: ${item.d1} | H4: ${item.h4} | Zone: ${item.range} | M15: ${item.m15}</span>
        ${item.note ? `<br><span class="muted-sub">${item.note}</span>` : ''}
      </div>
    `;
  }).join('') || '<p class="muted-sub">No checklist trades recorded yet.</p>';
}

function renderStrategyCalendar() {
  const el = document.getElementById('strategyCalendarGrid');
  if (!el) return;
  const logs = getChecklistLogs();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const rByDay = {};
  const countByDay = {};
  logs.forEach(item => {
    if (!item.isoDate) return;
    const [y, m, d] = item.isoDate.split('-').map(Number);
    if (y === year && m - 1 === month) {
      const rDelta = item.outcome === 'Won' ? (parseFloat(item.rVal) || 0) : item.outcome === 'Lost' ? -1 : 0;
      rByDay[d] = (rByDay[d] || 0) + rDelta;
      countByDay[d] = (countByDay[d] || 0) + 1;
    }
  });

  const monthLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  let html = `<div class="muted-sub" style="margin-bottom:8px;">${monthLabel}</div><table class="cal-table"><thead><tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr></thead><tbody><tr>`;

  for (let i = 0; i < firstDay; i++) html += `<td class="cal-cell"></td>`;

  for (let day = 1; day <= daysInMonth; day++) {
    const col = (firstDay + day - 1) % 7;
    if (day > 1 && col === 0) html += `</tr><tr>`;
    let cls = 'cal-cell';
    let body = '';
    if (typeof rByDay[day] === 'number') {
      const val = rByDay[day];
      const cnt = countByDay[day] || 1;
      cls += val >= 0 ? ' cal-pnl-pos' : ' cal-pnl-neg';
      body = `<div style="margin-top:4px;">${val >= 0 ? '+' : ''}${val.toFixed(1)}R<br><span style="font-size:10px;">${cnt} trade(s)</span></div>`;
    }
    html += `<td class="${cls}"><div class="cal-day">${day}</div>${body}</td>`;
  }

  const endCol = (firstDay + daysInMonth) % 7;
  if (endCol > 0) {
    for (let i = endCol; i < 7; i++) html += `<td class="cal-cell"></td>`;
  }
  html += `</tr></tbody></table>`;
  el.innerHTML = html;
}

function renderChecklistStats() {
  const s = JSON.parse(localStorage.getItem('mts_checklist_stats')) || { total: 0, won: 0, lost: 0, be: 0, rSum: 0 };
  const winRate = s.total ? Math.round((s.won / s.total) * 100) : 0;
  document.getElementById('checklistStats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Total trades</div><div class="stat-val">${s.total}</div></div>
    <div class="stat-card"><div class="stat-label">Win rate</div><div class="stat-val">${winRate}%</div></div>
    <div class="stat-card"><div class="stat-label">Won</div><div class="stat-val">${s.won}</div></div>
    <div class="stat-card"><div class="stat-label">Lost</div><div class="stat-val">${s.lost}</div></div>
    <div class="stat-card"><div class="stat-label">Break even</div><div class="stat-val">${s.be}</div></div>
  `;
  renderChecklistLogs();
  renderStrategyCalendar();
}

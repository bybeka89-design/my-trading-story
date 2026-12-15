const i18n = {
  am: {
    tabs: {
      dashboard: 'ዳሽቦርድ',
      journal: 'ትሬዲንግ ጆርናል',
      strategy: 'ስትራቴጂ ቼክሊስት',
      strategyPlan: 'የስትራቴጂ ፕላን',
      morning: 'የጠዋት ትንታኔ',
      weekly: 'የሳምንት ትንታኔ',
      plan: 'ዕለታዊ የትሬድ ፕላን',
      goals: 'ዕለታዊ ግብ እና ግምገማ',
      video: 'ቪዲዮ ስቱዲዮ',
      performance: 'ፐርፎርማንስ',
      bot: 'AI ቦት',
      settings: 'ሴቲንግ'
    },
    hPerformanceSummary: 'የፐርፎርማንስ ማጠቃለያ (Performance)',
    hRecentTrades: 'የቅርብ ጊዜ ትሬዶች',
    hLatestReview: 'የመጨረሻው ግምገማ እና ስትራቴጂ',
    hJournal: 'ትሬዲንግ ጆርናል',
    hSavedTrades: 'የተቀመጡ ትሬዶች ታሪክ',
    hStrategy: 'ስትራቴጂ ቼክሊስት (D1 → H4 → Range Box → M15)',
    hStrategyPlan: 'ማይ ትሬዲንግ ስቶሪ ስትራቴጂ ፕላን',
    hMorning: 'የጠዋት ትንታኔ',
    hSavedMorning: 'የተቀመጡ የጠዋት ትንታኔዎች',
    hWeekly: 'የሳምንት ትንታኔ',
    hSavedWeekly: 'የተቀመጡ የሳምንት ትንታኔዎች',
    hPlan: 'ዕለታዊ የትሬድ ፕላን',
    hSavedPlan: 'የተቀመጡ የዕለት ፕላኖች',
    hGoals: 'የጠዋት ግቦች',
    hReview: 'የቀን መጨረሻ ግምገማ',
    hVideo: 'ቪዲዮ ስቱዲዮ (ቀጥታ ቅረጽ እና ሊንክ)',
    hPerformance: 'ፐርፎርማንስ እና የስትራቴጂ ወጥነት',
    hBot: 'AI ቦት (ራስ-ሰር የጆርናል እና ስትራቴጂ ተንታኝ)',
    hSettings: 'ሴቲንግ እና የአካውንት ካፒታል'
  },
  en: {
    tabs: {
      dashboard: 'Dashboard',
      journal: 'Trading Journal',
      strategy: 'Strategy Checklist',
      strategyPlan: 'Strategy Plan',
      morning: 'Morning Analysis',
      weekly: 'Weekly Analysis',
      plan: 'Daily Trading Plan',
      goals: 'Daily Goals & Review',
      video: 'Video Studio',
      performance: 'Performance',
      bot: 'AI Bot',
      settings: 'Settings'
    },
    hPerformanceSummary: 'Performance Summary',
    hRecentTrades: 'Recent Trades',
    hLatestReview: 'Latest Daily Review & Strategy',
    hJournal: 'Trading Journal',
    hSavedTrades: 'Saved Trades History',
    hStrategy: 'Strategy Checklist (D1 → H4 → Range Box → M15)',
    hStrategyPlan: 'My Trading Story Strategy Plan',
    hMorning: 'Morning Analysis',
    hSavedMorning: 'Saved Morning Analyses',
    hWeekly: 'Weekly Analysis',
    hSavedWeekly: 'Saved Weekly Analyses',
    hPlan: 'Daily Trading Plan',
    hSavedPlan: 'Saved Daily Plans',
    hGoals: 'Morning Goals',
    hReview: 'End-of-Day Review',
    hVideo: 'Video Studio (Live Record & Links)',
    hPerformance: 'Performance & Strategy Consistency',
    hBot: 'AI Bot (Auto Journal & Strategy Analyzer)',
    hSettings: 'Settings & Account Capital'
  }
};

let currentLang = localStorage.getItem('mts_lang') || 'am';
const choices = { d1: '', h4: '', range: '', m15: '', outcome: '' };
let mediaRecorder = null;
let recordedChunks = [];

function applyLanguage() {
  const dict = i18n[currentLang] || i18n.en;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    const key = btn.getAttribute('data-tab');
    if (dict.tabs[key]) btn.textContent = dict.tabs[key];
  });
  Object.keys(dict).forEach(id => {
    if (id === 'tabs') return;
    const el = document.getElementById(id);
    if (el) el.textContent = dict[id];
  });
}

function toggleLanguage() {
  currentLang = currentLang === 'am' ? 'en' : 'am';
  localStorage.setItem('mts_lang', currentLang);
  applyLanguage();
}

function showTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  const target = document.getElementById(tabId);
  if (target) target.classList.add('active');
  if (btn) btn.classList.add('active');
  refreshAllViews();
}

function getData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (e) {
    return [];
  }
}

function setData(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}

function deleteItem(key, index, renderFn) {
  const arr = getData(key);
  arr.splice(index, 1);
  setData(key, arr);
  if (typeof renderFn === 'function') renderFn();
  refreshAllViews();
}

// Strategy Checklist
function selectChoice(btn) {
  if (!btn) return;
  const group = btn.getAttribute('data-group');
  const val = btn.getAttribute('data-val');
  document.querySelectorAll(`.choice-btn[data-group="${group}"]`).forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  choices[group] = val;
  updateSetupBanner();
}

function updateSetupBanner() {
  const banner = document.getElementById('setupStatusBox');
  if (!banner) return;
  const validD1 = choices.d1 === 'Bullish ↑' || choices.d1 === 'Bearish ↓';
  const validH4 = choices.h4 === 'At Support' || choices.h4 === 'At Resistance';
  const validRange = choices.range === 'Premium' || choices.range === 'Discount';
  const validM15 = choices.m15 === 'Yes, M15 confirmed';

  if (validD1 && validH4 && validRange && validM15) {
    banner.textContent = 'READY — FULL SETUP CONFIRMED';
    banner.className = 'status-banner ready-banner';
  } else {
    banner.textContent = 'WAIT — NO TRADE';
    banner.className = 'status-banner wait-banner';
  }
}

function getChecklistLogs() {
  return getData('mts_checklist_logs');
}

function setChecklistLogs(logs) {
  setData('mts_checklist_logs', logs);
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
  const rVal = parseFloat(document.getElementById('cRewardR')?.value) || 0;
  addChecklistEntry(out, rVal, 'Checklist entry');
}

function logNoSetupLoss() {
  addChecklistEntry('Lost', -1, 'No full setup - lost');
}

function clearChecklist() {
  Object.keys(choices).forEach(k => (choices[k] = ''));
  document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
  updateSetupBanner();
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
    const rText = item.outcome === 'Won' ? `+${item.rVal}R` : item.outcome === 'Lost' ? '-1R' : '0R';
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
  const el = document.getElementById('checklistStats');
  if (!el) return;
  const s = JSON.parse(localStorage.getItem('mts_checklist_stats')) || { total: 0, won: 0, lost: 0, be: 0, rSum: 0 };
  const winRate = s.total ? Math.round((s.won / s.total) * 100) : 0;
  el.innerHTML = `
    <div class="stat-card"><div class="stat-label">Total trades</div><div class="stat-val">${s.total}</div></div>
    <div class="stat-card"><div class="stat-label">Win rate</div><div class="stat-val">${winRate}%</div></div>
    <div class="stat-card"><div class="stat-label">Won</div><div class="stat-val">${s.won}</div></div>
    <div class="stat-card"><div class="stat-label">Lost</div><div class="stat-val">${s.lost}</div></div>
    <div class="stat-card"><div class="stat-label">Break even</div><div class="stat-val">${s.be}</div></div>
  `;
  renderChecklistLogs();
  renderStrategyCalendar();
}

// Standalone Strategy Plan
function saveStrategyPlan() {
  const nameInput = document.getElementById('spName');
  const descInput = document.getElementById('spDesc');
  const name = nameInput?.value.trim() || '';
  const desc = descInput?.value.trim() || '';
  if (!name && !desc) return;
  const arr = getData('mts_strategy_plans');
  arr.unshift({ date: new Date().toLocaleDateString(), name: name || 'My Trading Story Strategy Plan', desc });
  setData('mts_strategy_plans', arr);
  if (nameInput) nameInput.value = '';
  if (descInput) descInput.value = '';
  renderStrategyPlans();
  renderDashboard();
}

function renderStrategyPlans() {
  const el = document.getElementById('strategyPlanList');
  if (!el) return;
  el.innerHTML = getData('mts_strategy_plans').map((p, i) => `
    <div class="item-box">
      <button class="del-btn" type="button" onclick="deleteItem('mts_strategy_plans', ${i}, renderStrategyPlans)">Delete</button>
      <strong>📘 ${p.name}</strong> <span style="color:#94a3b8;">(${p.date})</span><br>${p.desc}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No strategy plan saved yet.</p>';
}

// Trading Journal
function saveTrade() {
  const trade = {
    date: new Date().toLocaleDateString(),
    isoDate: new Date().toISOString().slice(0, 10),
    pair: document.getElementById('tPair')?.value || 'XAU/USD',
    dir: document.getElementById('tDir')?.value || 'BUY',
    result: document.getElementById('tResult')?.value || 'WIN',
    entry: document.getElementById('tEntry')?.value || '',
    exit: document.getElementById('tExit')?.value || '',
    sl: document.getElementById('tSl')?.value || '',
    tp: document.getElementById('tTp')?.value || '',
    lot: document.getElementById('tLot')?.value || '',
    pnl: parseFloat(document.getElementById('tPnl')?.value) || 0,
    link: document.getElementById('tLink')?.value.trim() || '',
    notes: document.getElementById('tNotes')?.value.trim() || ''
  };
  const trades = getData('mts_trades');
  trades.unshift(trade);
  setData('mts_trades', trades);
  ['tEntry', 'tExit', 'tSl', 'tTp', 'tLot', 'tPnl', 'tLink', 'tNotes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderTrades();
  refreshAllViews();
}

function renderTrades() {
  const el = document.getElementById('tradesList');
  if (!el) return;
  el.innerHTML = getData('mts_trades').map((t, i) => `
    <div class="item-box">
      <button class="del-btn" type="button" onclick="deleteItem('mts_trades', ${i}, renderTrades)">Delete</button>
      <strong>📅 ${t.date} | ${t.pair} (${t.dir}) — ${t.result}</strong><br>
      Entry: ${t.entry || '-'} | Exit: ${t.exit || '-'} | SL: ${t.sl || '-'} | TP: ${t.tp || '-'} | Lot: ${t.lot || '-'} | P/L: $${t.pnl}
      ${t.notes ? `<br>${t.notes}` : ''}
      ${t.link ? `<br><a class="tv-link" href="${t.link}" target="_blank" rel="noopener noreferrer">📈 Open TradingView Link</a>` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No trades saved yet.</p>';
}

// Morning, Weekly, Daily Plan
function saveSection(type) {
  const date = new Date().toLocaleDateString();
  if (type === 'morning') {
    const arr = getData('mts_morning');
    arr.unshift({
      date,
      bias: document.getElementById('mBias')?.value || 'Bullish',
      session: document.getElementById('mSession')?.value || 'London Session',
      notes: document.getElementById('mNotes')?.value.trim() || '',
      link: document.getElementById('mLink')?.value.trim() || ''
    });
    setData('mts_morning', arr);
    if (document.getElementById('mNotes')) document.getElementById('mNotes').value = '';
    if (document.getElementById('mLink')) document.getElementById('mLink').value = '';
  } else if (type === 'weekly') {
    const arr = getData('mts_weekly');
    arr.unshift({
      date,
      notes: document.getElementById('wNotes')?.value.trim() || '',
      link: document.getElementById('wLink')?.value.trim() || ''
    });
    setData('mts_weekly', arr);
    if (document.getElementById('wNotes')) document.getElementById('wNotes').value = '';
    if (document.getElementById('wLink')) document.getElementById('wLink').value = '';
  } else if (type === 'plan') {
    const arr = getData('mts_plan');
    arr.unshift({
      date,
      pair: document.getElementById('pPair')?.value || 'XAU/USD',
      risk: document.getElementById('pRisk')?.value || '25',
      notes: document.getElementById('pNotes')?.value.trim() || ''
    });
    setData('mts_plan', arr);
    if (document.getElementById('pNotes')) document.getElementById('pNotes').value = '';
  }
  renderSections();
}

function renderSections() {
  const mList = document.getElementById('morningList');
  if (mList) {
    mList.innerHTML = getData('mts_morning').map((m, i) => `
      <div class="item-box">
        <button class="del-btn" type="button" onclick="deleteItem('mts_morning', ${i}, renderSections)">Delete</button>
        <strong>📅 ${m.date} | ${m.bias} (${m.session})</strong><br>${m.notes}
        ${m.link ? `<br><a class="tv-link" href="${m.link}" target="_blank" rel="noopener noreferrer">📈 Open Link</a>` : ''}
      </div>
    `).join('') || '<p style="color:#94a3b8;">No morning analysis yet.</p>';
  }

  const wList = document.getElementById('weeklyList');
  if (wList) {
    wList.innerHTML = getData('mts_weekly').map((w, i) => `
      <div class="item-box">
        <button class="del-btn" type="button" onclick="deleteItem('mts_weekly', ${i}, renderSections)">Delete</button>
        <strong>📅 ${w.date}</strong><br>${w.notes}
        ${w.link ? `<br><a class="tv-link" href="${w.link}" target="_blank" rel="noopener noreferrer">📈 Open Link</a>` : ''}
      </div>
    `).join('') || '<p style="color:#94a3b8;">No weekly analysis yet.</p>';
  }

  const pList = document.getElementById('planList');
  if (pList) {
    pList.innerHTML = getData('mts_plan').map((p, i) => `
      <div class="item-box">
        <button class="del-btn" type="button" onclick="deleteItem('mts_plan', ${i}, renderSections)">Delete</button>
        <strong>📅 ${p.date} | ${p.pair} | Risk: $${p.risk}</strong><br>${p.notes}
      </div>
    `).join('') || '<p style="color:#94a3b8;">No daily plan yet.</p>';
  }
}

// Morning Goals & Daily Review
function saveMorningGoal() {
  const arr = getData('mts_goals');
  arr.unshift({
    date: new Date().toLocaleDateString(),
    goal: document.getElementById('gTrade')?.value.trim() || '',
    max: document.getElementById('gMaxTrades')?.value || '1 Trade',
    news: document.getElementById('gNews')?.value || 'YES'
  });
  setData('mts_goals', arr);
  if (document.getElementById('gTrade')) document.getElementById('gTrade').value = '';
  if (document.getElementById('gMaxTrades')) document.getElementById('gMaxTrades').selectedIndex = 0;
  if (document.getElementById('gNews')) document.getElementById('gNews').selectedIndex = 0;
  renderGoalsAndReviews();
  renderDashboard();
}

function saveDailyReview() {
  const arr = getData('mts_reviews');
  arr.unshift({
    date: new Date().toLocaleDateString(),
    plan: document.getElementById('rPlan')?.value || 'YES',
    risk: document.getElementById('rRisk')?.value || 'YES',
    mistake: document.getElementById('rMistake')?.value || "No, I didn't make mistakes",
    improve: document.getElementById('rImprove')?.value || 'Stay patient for confirmation'
  });
  setData('mts_reviews', arr);
  if (document.getElementById('rPlan')) document.getElementById('rPlan').selectedIndex = 0;
  if (document.getElementById('rRisk')) document.getElementById('rRisk').selectedIndex = 0;
  if (document.getElementById('rMistake')) document.getElementById('rMistake').selectedIndex = 0;
  if (document.getElementById('rImprove')) document.getElementById('rImprove').selectedIndex = 0;
  renderGoalsAndReviews();
  renderDashboard();
}

function renderGoalsAndReviews() {
  const gList = document.getElementById('goalsList');
  if (gList) {
    gList.innerHTML = getData('mts_goals').map((g, i) => `
      <div class="item-box">
        <button class="del-btn" type="button" onclick="deleteItem('mts_goals', ${i}, renderGoalsAndReviews)">Delete</button>
        <strong>📅 ${g.date}</strong> | Max: ${g.max} | News: ${g.news}<br>${g.goal}
      </div>
    `).join('') || '<p style="color:#94a3b8;">No goals saved yet.</p>';
  }

  const rList = document.getElementById('reviewsList');
  if (rList) {
    rList.innerHTML = getData('mts_reviews').map((r, i) => `
      <div class="item-box">
        <button class="del-btn" type="button" onclick="deleteItem('mts_reviews', ${i}, renderGoalsAndReviews)">Delete</button>
        <strong>📅 ${r.date}</strong><br>Plan: ${r.plan} | Risk: ${r.risk} | Mistake: ${r.mistake} | Next: ${r.improve}
      </div>
    `).join('') || '<p style="color:#94a3b8;">No reviews saved yet.</p>';
  }
}

// Video Studio
async function startScreenRecord() {
  const statusEl = document.getElementById('recStatus');
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = e => {
      if (e.data.size > 0) recordedChunks.push(e.data);
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const vid = document.getElementById('liveRecorderPreview');
      if (vid) vid.src = url;
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-trading-story-${Date.now()}.webm`;
      a.click();
      if (statusEl) statusEl.textContent = 'Status: Recording saved & ready to preview';
    };
    mediaRecorder.start();
    if (statusEl) statusEl.textContent = 'Status: Recording in progress...';
  } catch (err) {
    if (statusEl) statusEl.textContent = 'Status: Recording cancelled or blocked by browser';
  }
}

function stopScreenRecord() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
}

function saveVideoLog() {
  const arr = getData('mts_videos');
  arr.unshift({
    date: new Date().toLocaleDateString(),
    category: document.getElementById('vCategory')?.value || 'Morning Log',
    title: document.getElementById('vTitle')?.value.trim() || '',
    link: document.getElementById('vLink')?.value.trim() || ''
  });
  setData('mts_videos', arr);
  if (document.getElementById('vTitle')) document.getElementById('vTitle').value = '';
  if (document.getElementById('vLink')) document.getElementById('vLink').value = '';
  renderVideos();
}

function renderVideos() {
  const el = document.getElementById('videoList');
  if (!el) return;
  el.innerHTML = getData('mts_videos').map((v, i) => `
    <div class="item-box">
      <button class="del-btn" type="button" onclick="deleteItem('mts_videos', ${i}, renderVideos)">Delete</button>
      <strong>🎬 ${v.date} | [${v.category}] ${v.title || 'Log'}</strong>
      ${v.link ? `<br><a class="tv-link" href="${v.link}" target="_blank" rel="noopener noreferrer">▶ Open Video / TradingView</a>` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No video logs yet.</p>';
}

// Analytics & Metrics
function calculateMetrics() {
  const trades = getData('mts_trades');
  const s = JSON.parse(localStorage.getItem('mts_settings')) || { accountSize: 5000, risk: 25 };
  const baseCapital = s.accountSize || 5000;

  const winTrades = trades.filter(t => (parseFloat(t.pnl) || 0) > 0);
  const lossTrades = trades.filter(t => (parseFloat(t.pnl) || 0) < 0);

  const grossProfit = winTrades.reduce((a, b) => a + parseFloat(b.pnl), 0);
  const grossLoss = Math.abs(lossTrades.reduce((a, b) => a + parseFloat(b.pnl), 0));
  const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? '∞' : '0.00';

  const avgWin = winTrades.length ? grossProfit / winTrades.length : 0;
  const avgLoss = lossTrades.length ? grossLoss / lossTrades.length : 0;
  const avgRatio = avgLoss > 0 ? (avgWin / avgLoss).toFixed(2) : avgWin > 0 ? '∞' : '0.00';

  let winStreak = 0;
  for (const t of trades) {
    if (t.result === 'WIN' || (parseFloat(t.pnl) || 0) > 0) winStreak++;
    else break;
  }
  let lossStreak = 0;
  for (const t of trades) {
    if (t.result === 'LOSS' || (parseFloat(t.pnl) || 0) < 0) lossStreak++;
    else break;
  }

  const totalTrades = trades.length;
  const wins = trades.filter(t => t.result === 'WIN' || (parseFloat(t.pnl) || 0) > 0).length;
  const winRate = totalTrades ? (wins / totalTrades) * 100 : 0;
  const netPnl = trades.reduce((a, b) => a + (parseFloat(b.pnl) || 0), 0);
  const avgTradeDollar = totalTrades ? netPnl / totalTrades : 0;
  const expectancyPct = baseCapital ? (avgTradeDollar / baseCapital) * 100 : 0;
  const netPctChange = baseCapital ? (netPnl / baseCapital) * 100 : 0;

  const chrono = [...trades].reverse();
  let cum = 0;
  const pctPoints = [0];
  chrono.forEach(t => {
    cum += parseFloat(t.pnl) || 0;
    pctPoints.push(baseCapital ? (cum / baseCapital) * 100 : 0);
  });

  return {
    totalTrades,
    wins,
    winRate,
    netPnl,
    grossProfit,
    grossLoss,
    profitFactor,
    avgWin,
    avgLoss,
    avgRatio,
    winStreak,
    lossStreak,
    avgTradeDollar,
    expectancyPct,
    netPctChange,
    pctPoints,
    accountSize: baseCapital,
    risk: s.risk || 25
  };
}

function renderRadarChart(score) {
  const el = document.getElementById('dashRadarBox');
  if (!el) return;
  const cx = 110, cy = 105, r = 68;
  const pts = [0, 1, 2, 3, 4].map(i => {
    const angle = (-90 + i * 72) * (Math.PI / 180);
    return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
  });
  const ratio = Math.max(0.25, Math.min(1, score / 100));
  const innerPts = [0, 1, 2, 3, 4].map(i => {
    const angle = (-90 + i * 72) * (Math.PI / 180);
    return `${(cx + r * ratio * Math.cos(angle)).toFixed(1)},${(cy + r * ratio * Math.sin(angle)).toFixed(1)}`;
  });

  el.innerHTML = `
    <svg viewBox="0 0 220 210" style="width:210px; height:200px;">
      <polygon points="${pts.join(' ')}" fill="none" stroke="#334155" stroke-width="1.5" />
      <polygon points="${innerPts.join(' ')}" fill="rgba(168,85,247,0.28)" stroke="#c084fc" stroke-width="2" />
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="800">${score}</text>
    </svg>
  `;
}

function renderLineChart(pctPoints, currentBalance) {
  const balBox = document.getElementById('dashBalanceBox');
  const chartBox = document.getElementById('dashLineChart');
  if (!balBox || !chartBox) return;

  const width = 460;
  const height = 140;
  const pad = 18;
  const minVal = Math.min(...pctPoints, -0.5);
  const maxVal = Math.max(...pctPoints, 0.5);
  const span = maxVal - minVal || 1;

  const coords = pctPoints.map((val, idx) => {
    const x = pad + (idx / Math.max(pctPoints.length - 1, 1)) * (width - pad * 2);
    const y = height - pad - ((val - minVal) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const latestPct = pctPoints[pctPoints.length - 1] || 0;
  const sign = latestPct >= 0 ? '+' : '';

  balBox.innerHTML = `
    <div class="muted-sub">Balance</div>
    <div class="big-num">$${currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
    <div class="${latestPct >= 0 ? 'pos-txt' : 'neg-txt'}">Change: ${sign}${latestPct.toFixed(2)}%</div>
  `;

  chartBox.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" style="width:100%; height:auto; display:block;">
      <line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" stroke="#1e293b" stroke-width="1" />
      <polyline fill="none" stroke="#38bdf8" stroke-width="2.5" points="${coords.join(' ')}" />
    </svg>
  `;
}

function renderCalendarGrid(trades, baseCapital) {
  const el = document.getElementById('dashCalendarGrid');
  if (!el) return;
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const pnlByDay = {};
  trades.forEach(t => {
    if (!t.isoDate) return;
    const [y, m, d] = t.isoDate.split('-').map(Number);
    if (y === year && m - 1 === month) {
      pnlByDay[d] = (pnlByDay[d] || 0) + (parseFloat(t.pnl) || 0);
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
    if (typeof pnlByDay[day] === 'number') {
      const val = pnlByDay[day];
      const pct = baseCapital ? (val / baseCapital) * 100 : 0;
      cls += val >= 0 ? ' cal-pnl-pos' : ' cal-pnl-neg';
      body = `<div style="margin-top:4px;">${val >= 0 ? '+' : ''}$${val.toFixed(0)}<br><span style="font-size:10px;">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</span></div>`;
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

function renderDashboard() {
  const m = calculateMetrics();
  const trades = getData('mts_trades');
  const reviews = getData('mts_reviews');
  const plans = getData('mts_strategy_plans');
  const currentBalance = m.accountSize + m.netPnl;

  const tcBox = document.getElementById('dashTradeCountBox');
  if (tcBox) tcBox.innerHTML = `<div class="big-num">${m.totalTrades}</div><div class="muted-sub">Trade Count</div>`;

  const wrBox = document.getElementById('dashWinrateBox');
  if (wrBox) {
    const winBarPct = Math.min(100, Math.max(0, m.winRate));
    wrBox.innerHTML = `
      <div class="big-num" style="font-size:20px;">${m.winRate.toFixed(1)}%</div>
      <div class="muted-sub">Winrate</div>
      <div class="bar-track"><div class="bar-blue" style="width:${winBarPct}%"></div><div class="bar-red" style="width:${100 - winBarPct}%"></div></div>
    `;
  }

  const avgBox = document.getElementById('dashAvgRatioBox');
  if (avgBox) {
    const ratioNum = parseFloat(m.avgRatio) || 1;
    const blueSplit = Math.min(80, Math.max(20, (ratioNum / (ratioNum + 1)) * 100));
    avgBox.innerHTML = `
      <div class="big-num" style="font-size:20px;">${m.avgRatio}</div>
      <div class="muted-sub">Avg Win / Avg Loss</div>
      <div class="bar-track"><div class="bar-blue" style="width:${blueSplit}%"></div><div class="bar-red" style="width:${100 - blueSplit}%"></div></div>
    `;
  }

  const stBox = document.getElementById('dashStreakBox');
  if (stBox) {
    stBox.innerHTML = `
      <div class="muted-sub" style="margin-bottom:6px; font-weight:700;">Winstreak</div>
      <div style="display:flex; justify-content:space-between; font-size:13px;">
        <span>🔥 Win Streak: <strong>${m.winStreak}</strong></span>
        <span>💧 Loss Streak: <strong>${m.lossStreak}</strong></span>
      </div>
    `;
  }

  const radarScore = Math.min(100, Math.max(20, Math.round(m.winRate * 0.6 + (parseFloat(m.profitFactor) || 1) * 15)));
  renderRadarChart(radarScore);
  renderLineChart(m.pctPoints, currentBalance);

  const perfMetrics = document.getElementById('dashPerfMetrics');
  if (perfMetrics) {
    perfMetrics.innerHTML = `
      <div class="perf-row"><span>Net P/L</span><span class="${m.netPnl >= 0 ? 'pos-txt' : 'neg-txt'}">${m.netPnl >= 0 ? '+' : ''}$${m.netPnl.toFixed(2)}</span></div>
      <div class="perf-row"><span>Profit Factor</span><strong>${m.profitFactor}</strong></div>
      <div class="perf-row"><span>Expectancy ($)</span><strong>$${m.avgTradeDollar.toFixed(2)}</strong></div>
      <div class="perf-row"><span>Expectancy (%)</span><strong>${m.expectancyPct.toFixed(2)}%</strong></div>
      <div class="perf-row"><span>Gross Profit / Loss</span><span>+$${m.grossProfit.toFixed(2)} / -$${m.grossLoss.toFixed(2)}</span></div>
    `;
  }

  renderCalendarGrid(trades, m.accountSize);

  const recTrades = document.getElementById('dashRecentTrades');
  if (recTrades) {
    recTrades.innerHTML = trades.slice(0, 3).map(t => `
      <div class="item-box">
        <strong>${t.date} — ${t.pair} (${t.dir}) ${t.result}</strong> | $${t.pnl}
        ${t.link ? `<br><a class="tv-link" href="${t.link}" target="_blank" rel="noopener noreferrer">📈 View Link</a>` : ''}
      </div>
    `).join('') || '<p style="color:#94a3b8;">No recent trades.</p>';
  }

  const latRev = document.getElementById('dashLatestReview');
  if (latRev) {
    const latestR = reviews[0];
    const latestSp = plans[0];
    latRev.innerHTML = `
      ${latestSp ? `<div class="item-box"><strong>Strategy Plan:</strong> ${latestSp.name}</div>` : '<p style="color:#94a3b8;">No strategy plan saved.</p>'}
      ${latestR ? `<div class="item-box"><strong>Latest Review (${latestR.date}):</strong> Plan: ${latestR.plan} | Risk: ${latestR.risk} | Mistake: ${latestR.mistake}</div>` : '<p style="color:#94a3b8;">No review saved.</p>'}
    `;
  }
}

function renderPerformance() {
  const pStats = document.getElementById('perfStats');
  const pBox = document.getElementById('perfStrategyBox');
  const pPair = document.getElementById('perfByPair');
  if (!pStats || !pBox || !pPair) return;

  const m = calculateMetrics();
  const cStats = JSON.parse(localStorage.getItem('mts_checklist_stats')) || { total: 0, won: 0, lost: 0, be: 0, rSum: 0 };
  const stratWr = cStats.total ? Math.round((cStats.won / cStats.total) * 100) : 0;
  const trades = getData('mts_trades');

  pStats.innerHTML = `
    <div class="stat-card"><div class="stat-label">Win Rate</div><div class="stat-val">${m.winRate.toFixed(1)}%</div></div>
    <div class="stat-card"><div class="stat-label">Expectancy ($)</div><div class="stat-val">$${m.avgTradeDollar.toFixed(2)}</div></div>
    <div class="stat-card"><div class="stat-label">Expectancy (%)</div><div class="stat-val">${m.expectancyPct.toFixed(2)}%</div></div>
    <div class="stat-card"><div class="stat-label">Average P/L</div><div class="stat-val">$${m.avgTradeDollar.toFixed(2)}</div></div>
  `;

  const consistencyLabel = stratWr >= 50 || m.winRate >= 50
    ? 'Consistency Status: Consistent / On Track'
    : 'Consistency Status: Needs tighter setup discipline';

  pBox.textContent =
    `${consistencyLabel}\nRisk per trade target: $${m.risk} | Avg Win: $${m.avgWin.toFixed(2)} | Avg Loss: $${m.avgLoss.toFixed(2)}\nStrategy Checklist Win Rate: ${stratWr}% (${cStats.won}W / ${cStats.lost}L / ${cStats.be}BE) | Net R: ${cStats.rSum.toFixed(2)}R`;

  const pairs = ['XAU/USD', 'EUR/USD', 'DXY', 'GBP/USD'];
  pPair.innerHTML = pairs.map(pair => {
    const pTrades = trades.filter(t => t.pair === pair);
    const pWins = pTrades.filter(t => t.result === 'WIN' || (parseFloat(t.pnl) || 0) > 0).length;
    const pPnl = pTrades.reduce((s, t) => s + (parseFloat(t.pnl) || 0), 0);
    return `<div class="item-box"><strong>${pair}</strong> — Trades: ${pTrades.length} | Wins: ${pWins} | P/L: $${pPnl.toFixed(2)}</div>`;
  }).join('');
}

function runAutoAiBot() {
  const el = document.getElementById('botOutput');
  if (!el) return;
  const m = calculateMetrics();
  const reviews = getData('mts_reviews');
  const cStats = JSON.parse(localStorage.getItem('mts_checklist_stats')) || { total: 0, won: 0, lost: 0, be: 0 };
  const noPlan = reviews.filter(r => r.plan === 'NO').length;
  const mistakes = reviews.filter(r => r.mistake === 'YES').length;

  const lines = [
    `🤖 Auto AI Report — Win Rate: ${m.winRate.toFixed(1)}% | Profit Factor: ${m.profitFactor} | Net P/L: $${m.netPnl.toFixed(2)} (${m.netPctChange.toFixed(2)}%)`,
    `📐 Expectancy: $${m.avgTradeDollar.toFixed(2)} (${m.expectancyPct.toFixed(2)}%) per trade | Risk/Trade: $${m.risk}`,
    `🎯 Strategy Checklist: ${cStats.total} setups (${cStats.won}W / ${cStats.lost}L / ${cStats.be}BE)`,
    noPlan > 0 ? `⚠️ Plan discipline: "NO" selected ${noPlan} time(s). Wait for confirmation before entry.` : `✅ Plan discipline: Following your plan.`,
    mistakes > 0 ? `⚠️ Mistakes: Logged ${mistakes} time(s). Stick to max 1–2 trades/day and stop after 1 win or 2 losses.` : `✅ Mistakes: No mistakes flagged.`
  ];
  el.textContent = lines.join('\n');
}

// Settings, Account Size, Deposits & Withdrawals
function saveSettings() {
  const title = document.getElementById('sTitle')?.value.trim() || 'My Trading Story';
  const accountSize = parseFloat(document.getElementById('sAccountSize')?.value) || 0;
  const risk = parseFloat(document.getElementById('sRisk')?.value) || 25;
  localStorage.setItem('mts_settings', JSON.stringify({ title, accountSize, risk }));
  if (document.getElementById('brandTitle')) document.getElementById('brandTitle').textContent = title;
  if (document.getElementById('pRisk')) document.getElementById('pRisk').value = risk;
  refreshAllViews();
}

function saveTransaction() {
  const type = document.getElementById('txType')?.value || 'Deposit';
  const amount = parseFloat(document.getElementById('txAmount')?.value) || 0;
  const note = document.getElementById('txNote')?.value.trim() || '';
  if (!amount) return;
  const arr = getData('mts_tx');
  arr.unshift({ date: new Date().toLocaleDateString(), type, amount, note });
  setData('mts_tx', arr);
  if (document.getElementById('txAmount')) document.getElementById('txAmount').value = '';
  if (document.getElementById('txNote')) document.getElementById('txNote').value = '';
  renderTransactions();
  renderAccountSummary();
}

function renderTransactions() {
  const el = document.getElementById('transactionsList');
  if (!el) return;
  el.innerHTML = getData('mts_tx').map((tx, i) => `
    <div class="item-box">
      <button class="del-btn" type="button" onclick="deleteItem('mts_tx', ${i}, renderTransactions)">Delete</button>
      <strong>${tx.type === 'Deposit' ? '➕ Deposit' : '➖ Withdrawal'} — $${tx.amount.toFixed(2)}</strong> (${tx.date})
      ${tx.note ? `<br>${tx.note}` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No deposits or withdrawals recorded yet.</p>';
}

function renderAccountSummary() {
  const el = document.getElementById('accountSummaryBox');
  if (!el) return;
  const s = JSON.parse(localStorage.getItem('mts_settings')) || { accountSize: 5000, risk: 25 };
  const tx = getData('mts_tx');
  const trades = getData('mts_trades');
  const deposits = tx.filter(x => x.type === 'Deposit').reduce((a, b) => a + b.amount, 0);
  const withdrawals = tx.filter(x => x.type === 'Withdrawal').reduce((a, b) => a + b.amount, 0);
  const tradePnl = trades.reduce((a, b) => a + (parseFloat(b.pnl) || 0), 0);
  const currentBalance = s.accountSize + deposits - withdrawals + tradePnl;

  el.textContent =
    `Account Size: $${s.accountSize.toFixed(2)} | Deposits: +$${deposits.toFixed(2)} | Withdrawals: -$${withdrawals.toFixed(2)} | Trade P/L: $${tradePnl.toFixed(2)}\nEstimated Current Balance: $${currentBalance.toFixed(2)} | Risk/Trade: $${s.risk}`;
}

function clearAllData() {
  if (!confirm('Reset all saved data for My Trading Story in this browser?')) return;
  ['mts_trades', 'mts_morning', 'mts_weekly', 'mts_plan', 'mts_goals', 'mts_reviews', 'mts_videos', 'mts_checklist_stats', 'mts_checklist_logs', 'mts_strategy_plans', 'mts_tx'].forEach(k => localStorage.removeItem(k));
  renderTrades();
  renderSections();
  renderGoalsAndReviews();
  renderVideos();
  renderStrategyPlans();
  renderTransactions();
  refreshAllViews();
}

function loadSettings() {
  const s = JSON.parse(localStorage.getItem('mts_settings'));
  if (s) {
    if (document.getElementById('brandTitle')) document.getElementById('brandTitle').textContent = s.title || 'My Trading Story';
    if (document.getElementById('sTitle')) document.getElementById('sTitle').value = s.title || 'My Trading Story';
    if (document.getElementById('sAccountSize')) document.getElementById('sAccountSize').value = s.accountSize ?? 5000;
    if (document.getElementById('sRisk')) document.getElementById('sRisk').value = s.risk ?? 25;
    if (document.getElementById('pRisk')) document.getElementById('pRisk').value = s.risk ?? 25;
  }
}

function refreshAllViews() {
  renderDashboard();
  renderChecklistStats();
  renderPerformance();
  renderAccountSummary();
  runAutoAiBot();
}

function bindEventsSafely() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      if (tabId) showTab(tabId, btn);
    });
  });

  document.querySelectorAll('.choice-btn').forEach(btn => {
    btn.addEventListener('click', () => selectChoice(btn));
  });
}

window.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  applyLanguage();
  bindEventsSafely();
  renderTrades();
  renderSections();
  renderGoalsAndReviews();
  renderVideos();
  renderStrategyPlans();
  renderTransactions();
  refreshAllViews();
});

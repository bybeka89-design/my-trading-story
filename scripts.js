const STORAGE_KEYS = [
  'mts_trades', 'mts_morning', 'mts_weekly', 'mts_plan',
  'mts_goals', 'mts_reviews', 'mts_videos', 'mts_checklist_stats',
  'mts_checklist_logs', 'mts_strategy_plans', 'mts_tx', 'mts_settings'
];

const i18n = {
  am: {
    tabs: {
      dashboard: 'ዳሽቦርድ', journal: 'ትሬዲንግ ጆርናል', strategy: 'ስትራቴጂ ቼክሊስት',
      strategyPlan: 'የስትራቴጂ ፕላን', morning: 'የጠዋት ትንታኔ', weekly: 'የሳምንት ትንታኔ',
      plan: 'ዕለታዊ የትሬድ ፕላን', goals: 'ዕለታዊ ግብ እና ግምገማ', video: 'ቪዲዮ ስቱዲዮ',
      performance: 'ፐርፎርማንስ', bot: 'AI ቦት', settings: 'ሴቲንግ'
    },
    hPerformanceSummary: 'የፐርፎርማንስ ማጠቃለያ', hRecentTrades: 'የቅርብ ጊዜ ትሬዶች',
    hLatestReview: 'የመጨረሻው ግምገማ እና ስትራቴጂ', hJournal: 'ትሬዲንግ ጆርናል',
    hSavedTrades: 'የተቀመጡ ትሬዶች ታሪክ (ለዝርዝር ይንኩ)', hStrategy: 'ስትራቴጂ ቼክሊስት (D1 → H4 → Range Box → M15)',
    hStrategyPlan: 'ማይ ትሬዲንግ ስቶሪ ስትራቴጂ ፕላን', hMorning: 'የጠዋት ትንታኔ',
    hSavedMorning: 'የተቀመጡ የጠዋት ትንታኔዎች', hWeekly: 'የሳምንት ትንታኔ',
    hSavedWeekly: 'የተቀመጡ የሳምንት ትንታኔዎች', hPlan: 'ዕለታዊ የትሬድ ፕላን',
    hSavedPlan: 'የተቀመጡ የዕለት ፕላኖች', hGoals: 'የጠዋት ግቦች',
    hReview: 'የቀን መጨረሻ ግምገማ', hVideo: 'ቪዲዮ ስቱዲዮ (ቀጥታ ቅረጽ እና የተቀመጡ ቪዲዮዎች)',
    hPerformance: 'ፐርፎርማንስ እና የስትራቴጂ ወጥነት', hBot: 'AI ቦት', hSettings: 'ሴቲንግ እና የአካውንት ካፒታል'
  },
  en: {
    tabs: {
      dashboard: 'Dashboard', journal: 'Trading Journal', strategy: 'Strategy Checklist',
      strategyPlan: 'Strategy Plan', morning: 'Morning Analysis', weekly: 'Weekly Analysis',
      plan: 'Daily Trading Plan', goals: 'Daily Goals & Review', video: 'Video Studio',
      performance: 'Performance', bot: 'AI Bot', settings: 'Settings'
    },
    hPerformanceSummary: 'Performance Summary', hRecentTrades: 'Recent Trades',
    hLatestReview: 'Latest Daily Review & Strategy', hJournal: 'Trading Journal',
    hSavedTrades: 'Saved Trades History (Click any trade to open details)', hStrategy: 'Strategy Checklist (D1 → H4 → Range Box → M15)',
    hStrategyPlan: 'My Trading Story Strategy Plan', hMorning: 'Morning Analysis',
    hSavedMorning: 'Saved Morning Analyses', hWeekly: 'Weekly Analysis',
    hSavedWeekly: 'Saved Weekly Analyses', hPlan: 'Daily Trading Plan',
    hSavedPlan: 'Saved Daily Plans', hGoals: 'Morning Goals',
    hReview: 'End-of-Day Review', hVideo: 'Video Studio (Live Record & Saved Videos)',
    hPerformance: 'Performance & Strategy Consistency', hBot: 'AI Bot', hSettings: 'Settings & Account Capital'
  }
};

class VideoStorageDB {
  constructor() {
    this.dbName = 'MyTradingStoryVideoDB';
    this.storeName = 'videos';
  }
  open() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB unavailable'));
      const req = indexedDB.open(this.dbName, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async saveVideo(record) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      tx.objectStore(this.storeName).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }
  async deleteVideo(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      tx.objectStore(this.storeName).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }
  async getVideo(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const req = tx.objectStore(this.storeName).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }
}

const videoDB = new VideoStorageDB();
let currentLang = localStorage.getItem('mts_lang') || 'am';
const choices = { d1: '', h4: '', range: '', m15: '', outcome: '' };
let mediaRecorder = null;
let recordedChunks = [];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('detailModal').classList.add('open');
}
function closeModal() { document.getElementById('detailModal').classList.remove('open'); }

function applyLanguage() {
  const dict = i18n[currentLang] || i18n.en;
  document.querySelectorAll('.tab-btn').forEach(btn => {
    const k = btn.getAttribute('data-tab');
    if (dict.tabs[k]) btn.textContent = dict.tabs[k];
  });
  Object.keys(dict).forEach(id => {
    if (id !== 'tabs') {
      const el = document.getElementById(id);
      if (el) el.textContent = dict[id];
    }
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
function getData(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
function setData(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
function deleteItem(key, idx, fn) {
  const arr = getData(key);
  arr.splice(idx, 1);
  setData(key, arr);
  if (fn) fn();
  refreshAllViews();
}

function selectChoice(btn) {
  const g = btn.getAttribute('data-group');
  document.querySelectorAll(`.choice-btn[data-group="${g}"]`).forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  choices[g] = btn.getAttribute('data-val');
  updateSetupBanner();
}
function isFullSetupValid() {
  return (choices.d1 === 'Bullish ↑' || choices.d1 === 'Bearish ↓') &&
    (choices.h4 === 'At Support' || choices.h4 === 'At Resistance') &&
    (choices.range === 'Premium' || choices.range === 'Discount') &&
    choices.m15 === 'Yes, M15 confirmed';
}
function updateSetupBanner() {
  const el = document.getElementById('setupStatusBox');
  if (!el) return;
  el.textContent = isFullSetupValid() ? 'READY — FULL SETUP CONFIRMED' : 'WAIT — NO TRADE';
  el.className = isFullSetupValid() ? 'status-banner ready-banner' : 'status-banner wait-banner';
}
function syncChecklistStatsFromLogs() {
  const logs = getData('mts_checklist_logs');
  const s = { total: logs.length, won: 0, lost: 0, be: 0, rSum: 0 };
  logs.forEach(x => {
    if (x.outcome === 'Won') { s.won++; s.rSum += parseFloat(x.rVal) || 0; }
    else if (x.outcome === 'Lost') { s.lost++; s.rSum -= 1; }
    else s.be++;
  });
  localStorage.setItem('mts_checklist_stats', JSON.stringify(s));
}
function addChecklistEntry(outcome, rVal, fullSetup) {
  const logs = getData('mts_checklist_logs');
  const now = new Date();
  logs.unshift({
    id: Date.now(), date: now.toLocaleDateString(), isoDate: now.toISOString().slice(0, 10),
    d1: choices.d1 || '-', h4: choices.h4 || '-', range: choices.range || '-', m15: choices.m15 || '-',
    outcome, rVal: parseFloat(rVal) || 0, fullSetup
  });
  setData('mts_checklist_logs', logs);
  syncChecklistStatsFromLogs();
  refreshAllViews();
}
function recordChecklistResult() { addChecklistEntry(choices.outcome || 'Won', parseFloat(document.getElementById('cRewardR').value) || 0, isFullSetupValid()); }
function logNoSetupLoss() { addChecklistEntry('Lost', -1, false); }
function deleteChecklistLog(i) { const logs = getData('mts_checklist_logs'); logs.splice(i, 1); setData('mts_checklist_logs', logs); syncChecklistStatsFromLogs(); refreshAllViews(); }
function clearChecklist() { Object.keys(choices).forEach(k => choices[k] = ''); document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected')); updateSetupBanner(); }

function inspectChecklistLog(i) {
  const x = getData('mts_checklist_logs')[i];
  if (!x) return;
  openModal(`Checklist Trade — ${x.date}`, `
    <div class="perf-row"><span>Outcome</span><strong>${escapeHtml(x.outcome)} (${x.outcome === 'Won' ? '+' + x.rVal + 'R' : x.outcome === 'Lost' ? '-1R' : '0R'})</strong></div>
    <div class="perf-row"><span>Setup</span><strong>${x.fullSetup === false ? 'No Full Setup' : 'Full Setup'}</strong></div>
    <div class="perf-row"><span>D1 / H4</span><strong>${escapeHtml(x.d1)} / ${escapeHtml(x.h4)}</strong></div>
    <div class="perf-row"><span>Range / M15</span><strong>${escapeHtml(x.range)} / ${escapeHtml(x.m15)}</strong></div>
  `);
}

function renderChecklistStats() {
  const logs = getData('mts_checklist_logs');
  const s = JSON.parse(localStorage.getItem('mts_checklist_stats')) || { total: 0, won: 0, lost: 0, be: 0, rSum: 0 };
  const riskUsd = parseFloat((JSON.parse(localStorage.getItem('mts_settings')) || { risk: 25 }).risk) || 25;
  const total = logs.length || s.total;
  const won = logs.length ? logs.filter(x => x.outcome === 'Won').length : s.won;
  const lost = logs.length ? logs.filter(x => x.outcome === 'Lost').length : s.lost;
  const be = logs.length ? logs.filter(x => x.outcome === 'Break even').length : s.be;
  const winRate = total ? (won / total) * 100 : 0, lossRate = total ? (lost / total) * 100 : 0;
  const grossWinR = logs.filter(x => x.outcome === 'Won').reduce((a, b) => a + (parseFloat(b.rVal) || 0), 0);
  const grossLossR = lost;
  const netR = grossWinR - grossLossR;
  const pf = grossLossR > 0 ? (grossWinR / grossLossR).toFixed(2) : (grossWinR > 0 ? '∞' : '0.00');
  const avgWinR = won ? grossWinR / won : 0, avgLossR = lost ? 1 : 0;
  const fullCount = logs.filter(x => x.fullSetup !== false).length;
  const consistencyPct = total ? Math.min(100, Math.round(((fullCount / total) * 50) + (winRate * 0.5))) : 0;

  document.getElementById('checklistStats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Total trades</div><div class="stat-val">${total}</div></div>
    <div class="stat-card"><div class="stat-label">Win rate</div><div class="stat-val">${winRate.toFixed(1)}%</div></div>
    <div class="stat-card"><div class="stat-label">Won</div><div class="stat-val">${won}</div></div>
    <div class="stat-card"><div class="stat-label">Lost</div><div class="stat-val">${lost}</div></div>
    <div class="stat-card"><div class="stat-label">Break even</div><div class="stat-val">${be}</div></div>`;

  document.getElementById('strategyAnalyticsSummary').innerHTML = `
    <div class="perf-row"><span>Strategy Consistency %</span><strong class="pos-txt">${consistencyPct}%</strong></div>
    <div class="perf-row"><span>Profit Factor</span><strong>${pf}</strong></div>
    <div class="perf-row"><span>Win / Loss</span><span><strong class="pos-txt">${won}W</strong> / <strong class="neg-txt">${lost}L</strong> (${be} BE)</span></div>
    <div class="perf-row"><span>Win Rate / Loss Rate</span><span><strong class="pos-txt">${winRate.toFixed(1)}%</strong> / <strong class="neg-txt">${lossRate.toFixed(1)}%</strong></span></div>
    <div class="perf-row"><span>Avg Win / Avg Loss</span><span><strong class="pos-txt">+${avgWinR.toFixed(2)}R</strong> / <strong class="neg-txt">-${avgLossR.toFixed(2)}R</strong></span></div>
    <div class="perf-row"><span>Net Return</span><strong class="${netR >= 0 ? 'pos-txt' : 'neg-txt'}">${netR >= 0 ? '+' : ''}${netR.toFixed(2)}R (${netR >= 0 ? '+' : ''}$${(netR * riskUsd).toFixed(2)})</strong></div>
    <div class="bar-track" style="margin-top:12px;"><div class="bar-blue" style="width:${winRate}%"></div><div class="bar-red" style="width:${lossRate}%"></div></div>`;

  document.getElementById('checklistLogsList').innerHTML = logs.map((x, i) => `
    <div class="item-box" data-cl-index="${i}">
      <button class="del-btn" type="button" data-del-cl="${i}">Delete</button>
      <strong>${escapeHtml(x.date)} | ${escapeHtml(x.outcome)} (${x.outcome === 'Won' ? '+' + x.rVal + 'R' : x.outcome === 'Lost' ? '-1R' : '0R'})</strong><br>
      <span class="muted-sub">D1: ${escapeHtml(x.d1)} | H4: ${escapeHtml(x.h4)} | Zone: ${escapeHtml(x.range)} | M15: ${escapeHtml(x.m15)}</span>
    </div>`).join('') || '<p class="muted-sub">No checklist trades recorded yet.</p>';

  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  const rDay = {}, cDay = {};
  logs.forEach(x => { if (!x.isoDate) return; const [yy, mm, dd] = x.isoDate.split('-').map(Number); if (yy === y && mm - 1 === m) { rDay[dd] = (rDay[dd] || 0) + (x.outcome === 'Won' ? (parseFloat(x.rVal) || 0) : x.outcome === 'Lost' ? -1 : 0); cDay[dd] = (cDay[dd] || 0) + 1; } });
  let html = `<div class="muted-sub" style="margin-bottom:8px;">${now.toLocaleString('en-US', { month: 'long', year: 'numeric' })}</div><table class="cal-table"><thead><tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr></thead><tbody><tr>`;
  for (let i = 0; i < first; i++) html += `<td class="cal-cell"></td>`;
  for (let d = 1; d <= days; d++) {
    if (d > 1 && (first + d - 1) % 7 === 0) html += `</tr><tr>`;
    const val = rDay[d];
    let cls = 'cal-cell', body = '';
    if (typeof val === 'number') { cls += val >= 0 ? ' cal-pnl-pos' : ' cal-pnl-neg'; body = `<div style="margin-top:4px;">${val >= 0 ? '+' : ''}${val.toFixed(1)}R<br><span style="font-size:10px;">${cDay[d]} trade(s)</span></div>`; }
    html += `<td class="${cls}"><div class="cal-day">${d}</div>${body}</td>`;
  }
  const end = (first + days) % 7; if (end > 0) for (let i = end; i < 7; i++) html += `<td class="cal-cell"></td>`;
  document.getElementById('strategyCalendarGrid').innerHTML = html + `</tr></tbody></table>`;
}

function saveTrade() {
  const beforeLink = document.getElementById('tBeforeLink').value.trim();
  const afterLink = document.getElementById('tAfterLink').value.trim();
  const trade = {
    date: new Date().toLocaleDateString(), isoDate: new Date().toISOString().slice(0, 10),
    pair: document.getElementById('tPair').value, dir: document.getElementById('tDir').value, result: document.getElementById('tResult').value,
    entry: document.getElementById('tEntry').value, exit: document.getElementById('tExit').value, sl: document.getElementById('tSl').value, tp: document.getElementById('tTp').value,
    lot: document.getElementById('tLot').value, pnl: parseFloat(document.getElementById('tPnl').value) || 0,
    beforeLink, afterLink, link: afterLink || beforeLink, notes: document.getElementById('tNotes').value.trim()
  };
  const trades = getData('mts_trades'); trades.unshift(trade); setData('mts_trades', trades);
  ['tEntry', 'tExit', 'tSl', 'tTp', 'tLot', 'tPnl', 'tBeforeLink', 'tAfterLink', 'tNotes'].forEach(id => document.getElementById(id).value = '');
  renderTrades(); refreshAllViews();
}

function inspectTrade(i) {
  const t = getData('mts_trades')[i];
  if (!t) return;
  const bUrl = t.beforeLink || '', aUrl = t.afterLink || t.link || '';
  openModal(`${t.pair} (${t.dir}) — ${t.result}`, `
    <div class="perf-row"><span>Date</span><strong>${escapeHtml(t.date)}</strong></div>
    <div class="perf-row"><span>P/L</span><strong class="${t.pnl >= 0 ? 'pos-txt' : 'neg-txt'}">$${t.pnl}</strong></div>
    <div class="perf-row"><span>Entry / Exit</span><strong>${escapeHtml(t.entry || '-')} / ${escapeHtml(t.exit || '-')}</strong></div>
    <div class="perf-row"><span>SL / TP / Lot</span><strong>${escapeHtml(t.sl || '-')} / ${escapeHtml(t.tp || '-')} / ${escapeHtml(t.lot || '-')}</strong></div>
    ${t.notes ? `<div class="coach-box">${escapeHtml(t.notes)}</div>` : ''}
    <div style="margin-top:12px;">
      ${bUrl ? `<a class="tv-link" href="${escapeHtml(bUrl)}" target="_blank" rel="noopener noreferrer">📸 Open Before Link</a>` : ''}
      ${aUrl ? `<a class="tv-link" href="${escapeHtml(aUrl)}" target="_blank" rel="noopener noreferrer">🏁 Open After Link</a>` : ''}
    </div>`);
}

function renderTrades() {
  document.getElementById('tradesList').innerHTML = getData('mts_trades').map((t, i) => {
    const bUrl = t.beforeLink || '', aUrl = t.afterLink || t.link || '';
    return `<div class="item-box" data-trade-index="${i}">
      <button class="del-btn" type="button" data-del-trade="${i}">Delete</button>
      <strong>📅 ${escapeHtml(t.date)} | ${escapeHtml(t.pair)} (${escapeHtml(t.dir)}) — ${escapeHtml(t.result)}</strong> | P/L: $${t.pnl}
      ${t.notes ? `<br>${escapeHtml(t.notes)}` : ''}
      ${bUrl ? `<br><a class="tv-link" href="${escapeHtml(bUrl)}" target="_blank" rel="noopener noreferrer">📸 Before</a>` : ''}
      ${aUrl ? `<a class="tv-link" href="${escapeHtml(aUrl)}" target="_blank" rel="noopener noreferrer">🏁 After</a>` : ''}
    </div>`;
  }).join('') || '<p style="color:#94a3b8;">No trades saved yet.</p>';
}

function saveStrategyPlan() { const name = document.getElementById('spName').value.trim(), desc = document.getElementById('spDesc').value.trim(); if (!name && !desc) return; const arr = getData('mts_strategy_plans'); arr.unshift({ date: new Date().toLocaleDateString(), name: name || 'Strategy Plan', desc }); setData('mts_strategy_plans', arr); document.getElementById('spName').value = ''; document.getElementById('spDesc').value = ''; renderStrategyPlans(); renderDashboard(); }
function renderStrategyPlans() { document.getElementById('strategyPlanList').innerHTML = getData('mts_strategy_plans').map((p, i) => `<div class="item-box"><button class="del-btn" type="button" data-del-key="mts_strategy_plans" data-del-idx="${i}">Delete</button><strong>📘 ${escapeHtml(p.name)}</strong> (${escapeHtml(p.date)})<br>${escapeHtml(p.desc)}</div>`).join('') || '<p style="color:#94a3b8;">No strategy plan saved yet.</p>'; }

function saveSection(type) {
  const date = new Date().toLocaleDateString();
  if (type === 'morning') { const arr = getData('mts_morning'); arr.unshift({ date, bias: document.getElementById('mBias').value, session: document.getElementById('mSession').value, notes: document.getElementById('mNotes').value.trim(), link: document.getElementById('mLink').value.trim() }); setData('mts_morning', arr); document.getElementById('mNotes').value = ''; document.getElementById('mLink').value = ''; }
  else if (type === 'weekly') { const arr = getData('mts_weekly'); arr.unshift({ date, notes: document.getElementById('wNotes').value.trim(), link: document.getElementById('wLink').value.trim() }); setData('mts_weekly', arr); document.getElementById('wNotes').value = ''; document.getElementById('wLink').value = ''; }
  else { const arr = getData('mts_plan'); arr.unshift({ date, pair: document.getElementById('pPair').value, risk: document.getElementById('pRisk').value, notes: document.getElementById('pNotes').value.trim() }); setData('mts_plan', arr); document.getElementById('pNotes').value = ''; }
  renderSections();
}
function renderSections() {
  document.getElementById('morningList').innerHTML = getData('mts_morning').map((m, i) => `<div class="item-box"><button class="del-btn" type="button" data-del-key="mts_morning" data-del-idx="${i}">Delete</button><strong>📅 ${escapeHtml(m.date)} | ${escapeHtml(m.bias)} (${escapeHtml(m.session)})</strong><br>${escapeHtml(m.notes)}${m.link ? `<br><a class="tv-link" href="${escapeHtml(m.link)}" target="_blank" rel="noopener noreferrer">📈 Open Link</a>` : ''}</div>`).join('') || '<p style="color:#94a3b8;">No morning analysis yet.</p>';
  document.getElementById('weeklyList').innerHTML = getData('mts_weekly').map((w, i) => `<div class="item-box"><button class="del-btn" type="button" data-del-key="mts_weekly" data-del-idx="${i}">Delete</button><strong>📅 ${escapeHtml(w.date)}</strong><br>${escapeHtml(w.notes)}${w.link ? `<br><a class="tv-link" href="${escapeHtml(w.link)}" target="_blank" rel="noopener noreferrer">📈 Open Link</a>` : ''}</div>`).join('') || '<p style="color:#94a3b8;">No weekly analysis yet.</p>';
  document.getElementById('planList').innerHTML = getData('mts_plan').map((p, i) => `<div class="item-box"><button class="del-btn" type="button" data-del-key="mts_plan" data-del-idx="${i}">Delete</button><strong>📅 ${escapeHtml(p.date)} | ${escapeHtml(p.pair)} | Risk: $${escapeHtml(p.risk)}</strong><br>${escapeHtml(p.notes)}</div>`).join('') || '<p style="color:#94a3b8;">No daily plan yet.</p>';
}

function saveMorningGoal() { const arr = getData('mts_goals'); arr.unshift({ date: new Date().toLocaleDateString(), goal: document.getElementById('gTrade').value.trim(), max: document.getElementById('gMaxTrades').value, news: document.getElementById('gNews').value }); setData('mts_goals', arr); document.getElementById('gTrade').value = ''; renderGoalsAndReviews(); }
function saveDailyReview() { const arr = getData('mts_reviews'); arr.unshift({ date: new Date().toLocaleDateString(), plan: document.getElementById('rPlan').value, risk: document.getElementById('rRisk').value, mistake: document.getElementById('rMistake').value, improve: document.getElementById('rImprove').value }); setData('mts_reviews', arr); renderGoalsAndReviews(); renderDashboard(); }
function renderGoalsAndReviews() {
  document.getElementById('goalsList').innerHTML = getData('mts_goals').map((g, i) => `<div class="item-box"><button class="del-btn" type="button" data-del-key="mts_goals" data-del-idx="${i}">Delete</button><strong>📅 ${escapeHtml(g.date)}</strong> | ${escapeHtml(g.max)} | News: ${escapeHtml(g.news)}<br>${escapeHtml(g.goal)}</div>`).join('') || '<p style="color:#94a3b8;">No goals saved yet.</p>';
  document.getElementById('reviewsList').innerHTML = getData('mts_reviews').map((r, i) => `<div class="item-box"><button class="del-btn" type="button" data-del-key="mts_reviews" data-del-idx="${i}">Delete</button><strong>📅 ${escapeHtml(r.date)}</strong><br>Plan: ${escapeHtml(r.plan)} | Risk: ${escapeHtml(r.risk)} | Mistakes: ${escapeHtml(r.mistake)} | Next: ${escapeHtml(r.improve)}</div>`).join('') || '<p style="color:#94a3b8;">No reviews saved yet.</p>';
}

// VIDEO STUDIO (Record + Save to IndexedDB + Play Modal)
async function startScreenRecord() {
  const statusEl = document.getElementById('recStatus');
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = e => { if (e.data.size > 0) recordedChunks.push(e.data); };
    mediaRecorder.onstop = async () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      document.getElementById('liveRecorderPreview').src = url;
      const id = 'rec_' + Date.now();
      try {
        await videoDB.saveVideo({ id, blob, name: `recording-${Date.now()}.webm` });
        const arr = getData('mts_videos');
        arr.unshift({ id, date: new Date().toLocaleDateString(), category: 'Screen Recording', title: `Live Recording (${new Date().toLocaleTimeString()})`, link: '', hasVideo: true });
        setData('mts_videos', arr);
        renderVideos();
        statusEl.textContent = 'Status: Saved in Video Studio (IndexedDB) & ready to download';
      } catch (e) {
        statusEl.textContent = 'Status: Video too large for browser storage; downloaded file instead';
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-trading-story-${Date.now()}.webm`;
      a.click();
    };
    mediaRecorder.start();
    statusEl.textContent = 'Status: Recording in progress...';
  } catch (e) {
    statusEl.textContent = 'Status: Recording cancelled or blocked by browser';
  }
}
function stopScreenRecord() { if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop(); }

async function saveVideoLog() {
  const category = document.getElementById('vCategory').value;
  const title = document.getElementById('vTitle').value.trim() || 'Log';
  const link = document.getElementById('vLink').value.trim();
  const fileInput = document.getElementById('vFile');
  const file = fileInput.files && fileInput.files[0];
  const id = 'vid_' + Date.now();
  let hasVideo = false;
  if (file) {
    try {
      await videoDB.saveVideo({ id, blob: file, name: file.name });
      hasVideo = true;
    } catch (e) {
      alert('Video file too large for browser storage; saving link/note only.');
    }
  }
  const arr = getData('mts_videos');
  arr.unshift({ id, date: new Date().toLocaleDateString(), category, title, link, hasVideo });
  setData('mts_videos', arr);
  document.getElementById('vTitle').value = '';
  document.getElementById('vLink').value = '';
  fileInput.value = '';
  renderVideos();
}

async function deleteVideoLog(i) {
  const arr = getData('mts_videos');
  const item = arr[i];
  if (item && item.id) { try { await videoDB.deleteVideo(item.id); } catch (e) {} }
  arr.splice(i, 1);
  setData('mts_videos', arr);
  renderVideos();
}

async function inspectVideo(i) {
  const v = getData('mts_videos')[i];
  if (!v) return;
  let playerHtml = '';
  if (v.hasVideo && v.id) {
    try {
      const rec = await videoDB.getVideo(v.id);
      if (rec && rec.blob) {
        const url = URL.createObjectURL(rec.blob);
        playerHtml = `<video src="${url}" controls autoplay class="video-player"></video><br><a class="tv-link" href="${url}" download="${escapeHtml(rec.name || 'video.webm')}">⬇ Download Saved Video</a>`;
      }
    } catch (e) {}
  }
  openModal(`${v.category} — ${v.title}`, `
    <div class="perf-row"><span>Date</span><strong>${escapeHtml(v.date)}</strong></div>
    ${playerHtml}
    ${v.link ? `<a class="tv-link" href="${escapeHtml(v.link)}" target="_blank" rel="noopener noreferrer">▶ Open Link</a>` : (!playerHtml ? '<p class="muted-sub">No video or link saved.</p>' : '')}
  `);
}

function renderVideos() {
  document.getElementById('videoList').innerHTML = getData('mts_videos').map((v, i) => `
    <div class="item-box" data-video-index="${i}">
      <button class="del-btn" type="button" data-del-video="${i}">Delete</button>
      <strong>🎬 ${escapeHtml(v.date)} | [${escapeHtml(v.category)}] ${escapeHtml(v.title)}</strong> ${v.hasVideo ? '<span class="pos-txt">(Saved Video)</span>' : ''}
      ${v.link ? `<br><a class="tv-link" href="${escapeHtml(v.link)}" target="_blank" rel="noopener noreferrer">▶ Open Link</a>` : ''}
    </div>`).join('') || '<p style="color:#94a3b8;">No video logs yet.</p>';
}

function calculateMetrics() {
  const trades = getData('mts_trades');
  const s = JSON.parse(localStorage.getItem('mts_settings')) || { accountSize: 5000, risk: 25 };
  const baseCapital = s.accountSize || 5000;
  const winTrades = trades.filter(t => (parseFloat(t.pnl) || 0) > 0), lossTrades = trades.filter(t => (parseFloat(t.pnl) || 0) < 0);
  const grossProfit = winTrades.reduce((a, b) => a + parseFloat(b.pnl), 0), grossLoss = Math.abs(lossTrades.reduce((a, b) => a + parseFloat(b.pnl), 0));
  const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : (grossProfit > 0 ? '∞' : '0.00');
  const avgWin = winTrades.length ? grossProfit / winTrades.length : 0, avgLoss = lossTrades.length ? grossLoss / lossTrades.length : 0;
  const avgRatio = avgLoss > 0 ? (avgWin / avgLoss).toFixed(2) : (avgWin > 0 ? '∞' : '0.00');
  let winStreak = 0; for (const t of trades) { if (t.result === 'WIN' || (parseFloat(t.pnl) || 0) > 0) winStreak++; else break; }
  let lossStreak = 0; for (const t of trades) { if (t.result === 'LOSS' || (parseFloat(t.pnl) || 0) < 0) lossStreak++; else break; }
  const totalTrades = trades.length, wins = trades.filter(t => t.result === 'WIN' || (parseFloat(t.pnl) || 0) > 0).length;
  const winRate = totalTrades ? (wins / totalTrades) * 100 : 0, netPnl = trades.reduce((a, b) => a + (parseFloat(b.pnl) || 0), 0);
  const avgTradeDollar = totalTrades ? netPnl / totalTrades : 0, expectancyPct = baseCapital ? (avgTradeDollar / baseCapital) * 100 : 0, netPctChange = baseCapital ? (netPnl / baseCapital) * 100 : 0;
  const chrono = [...trades].reverse(); let cum = 0; const pctPoints = [0]; chrono.forEach(t => { cum += (parseFloat(t.pnl) || 0); pctPoints.push(baseCapital ? (cum / baseCapital) * 100 : 0); });
  return { totalTrades, wins, winRate, netPnl, grossProfit, grossLoss, profitFactor, avgWin, avgLoss, avgRatio, winStreak, lossStreak, avgTradeDollar, expectancyPct, netPctChange, pctPoints, accountSize: baseCapital, risk: s.risk || 25 };
}

function renderRadarChart(score) {
  const cx = 110, cy = 105, r = 68;
  const pts = [0, 1, 2, 3, 4].map(i => { const a = (-90 + i * 72) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; });
  const ratio = Math.max(0.25, Math.min(1, score / 100));
  const inner = [0, 1, 2, 3, 4].map(i => { const a = (-90 + i * 72) * Math.PI / 180; return `${(cx + r * ratio * Math.cos(a)).toFixed(1)},${(cy + r * ratio * Math.sin(a)).toFixed(1)}`; });
  document.getElementById('dashRadarBox').innerHTML = `<svg viewBox="0 0 220 210" style="width:210px;height:200px;"><polygon points="${pts.join(' ')}" fill="none" stroke="#334155" stroke-width="1.5"/><polygon points="${inner.join(' ')}" fill="rgba(168,85,247,0.28)" stroke="#c084fc" stroke-width="2"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">${score}</text></svg>`;
}
function renderLineChart(pctPoints, balance) {
  const w = 460, h = 140, p = 18, minV = Math.min(...pctPoints, -0.5), maxV = Math.max(...pctPoints, 0.5), span = maxV - minV || 1;
  const coords = pctPoints.map((v, i) => `${(p + (i / Math.max(pctPoints.length - 1, 1)) * (w - p * 2)).toFixed(1)},${(h - p - ((v - minV) / span) * (h - p * 2)).toFixed(1)}`);
  const latest = pctPoints[pctPoints.length - 1] || 0;
  document.getElementById('dashBalanceBox').innerHTML = `<div class="muted-sub">Balance</div><div class="big-num">$${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div><div class="${latest >= 0 ? 'pos-txt' : 'neg-txt'}">Change: ${latest >= 0 ? '+' : ''}${latest.toFixed(2)}%</div>`;
  document.getElementById('dashLineChart').innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;"><line x1="${p}" y1="${h - p}" x2="${w - p}" y2="${h - p}" stroke="#1e293b" stroke-width="1"/><polyline fill="none" stroke="#38bdf8" stroke-width="2.5" points="${coords.join(' ')}"/></svg>`;
}
function renderCalendarGrid(trades, baseCapital) {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
  const pnlDay = {}; trades.forEach(t => { if (!t.isoDate) return; const [yy, mm, dd] = t.isoDate.split('-').map(Number); if (yy === y && mm - 1 === m) pnlDay[dd] = (pnlDay[dd] || 0) + (parseFloat(t.pnl) || 0); });
  let html = `<div class="muted-sub" style="margin-bottom:8px;">${now.toLocaleString('en-US', { month: 'long', year: 'numeric' })}</div><table class="cal-table"><thead><tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr></thead><tbody><tr>`;
  for (let i = 0; i < first; i++) html += `<td class="cal-cell"></td>`;
  for (let d = 1; d <= days; d++) { if (d > 1 && (first + d - 1) % 7 === 0) html += `</tr><tr>`; const val = pnlDay[d]; let cls = 'cal-cell', body = ''; if (typeof val === 'number') { const pct = baseCapital ? (val / baseCapital) * 100 : 0; cls += val >= 0 ? ' cal-pnl-pos' : ' cal-pnl-neg'; body = `<div style="margin-top:4px;">${val >= 0 ? '+' : ''}$${val.toFixed(0)}<br><span style="font-size:10px;">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</span></div>`; } html += `<td class="${cls}"><div class="cal-day">${d}</div>${body}</td>`; }
  const end = (first + days) % 7; if (end > 0) for (let i = end; i < 7; i++) html += `<td class="cal-cell"></td>`;
  document.getElementById('dashCalendarGrid').innerHTML = html + `</tr></tbody></table>`;
}

function renderDashboard() {
  const m = calculateMetrics(), trades = getData('mts_trades'), reviews = getData('mts_reviews'), plans = getData('mts_strategy_plans');
  document.getElementById('dashTradeCountBox').innerHTML = `<div class="big-num">${m.totalTrades}</div><div class="muted-sub">Trade Count</div>`;
  const wp = Math.min(100, Math.max(0, m.winRate));
  document.getElementById('dashWinrateBox').innerHTML = `<div class="big-num" style="font-size:20px;">${m.winRate.toFixed(1)}%</div><div class="muted-sub">Winrate</div><div class="bar-track"><div class="bar-blue" style="width:${wp}%"></div><div class="bar-red" style="width:${100 - wp}%"></div></div>`;
  const rn = parseFloat(m.avgRatio) || 1, bs = Math.min(80, Math.max(20, (rn / (rn + 1)) * 100));
  document.getElementById('dashAvgRatioBox').innerHTML = `<div class="big-num" style="font-size:20px;">${m.avgRatio}</div><div class="muted-sub">Avg Win / Avg Loss</div><div class="bar-track"><div class="bar-blue" style="width:${bs}%"></div><div class="bar-red" style="width:${100 - bs}%"></div></div>`;
  document.getElementById('dashStreakBox').innerHTML = `<div class="muted-sub" style="margin-bottom:6px;font-weight:700;">Winstreak</div><div style="display:flex;justify-content:space-between;font-size:13px;"><span>🔥 Win: <strong>${m.winStreak}</strong></span><span>💧 Loss: <strong>${m.lossStreak}</strong></span></div>`;
  renderRadarChart(Math.min(100, Math.max(20, Math.round(m.winRate * 0.6 + (parseFloat(m.profitFactor) || 1) * 15))));
  renderLineChart(m.pctPoints, m.accountSize + m.netPnl);
  document.getElementById('dashPerfMetrics').innerHTML = `<div class="perf-row"><span>Net P/L</span><span class="${m.netPnl >= 0 ? 'pos-txt' : 'neg-txt'}">${m.netPnl >= 0 ? '+' : ''}$${m.netPnl.toFixed(2)}</span></div><div class="perf-row"><span>Profit Factor</span><strong>${m.profitFactor}</strong></div><div class="perf-row"><span>Expectancy ($)</span><strong>$${m.avgTradeDollar.toFixed(2)}</strong></div><div class="perf-row"><span>Expectancy (%)</span><strong>${m.expectancyPct.toFixed(2)}%</strong></div><div class="perf-row"><span>Gross Profit / Loss</span><span>+$${m.grossProfit.toFixed(2)} / -$${m.grossLoss.toFixed(2)}</span></div>`;
  renderCalendarGrid(trades, m.accountSize);
  document.getElementById('dashRecentTrades').innerHTML = trades.slice(0, 3).map((t, i) => `<div class="item-box" data-trade-index="${i}"><strong>${escapeHtml(t.date)} — ${escapeHtml(t.pair)} (${escapeHtml(t.dir)}) ${escapeHtml(t.result)}</strong> | $${t.pnl}</div>`).join('') || '<p style="color:#94a3b8;">No recent trades.</p>';
  const lr = reviews[0], lsp = plans[0];
  document.getElementById('dashLatestReview').innerHTML = `${lsp ? `<div class="item-box"><strong>Strategy Plan:</strong> ${escapeHtml(lsp.name)}</div>` : '<p style="color:#94a3b8;">No strategy plan saved.</p>'}${lr ? `<div class="item-box"><strong>Latest Review (${escapeHtml(lr.date)}):</strong> Plan: ${escapeHtml(lr.plan)} | Risk: ${escapeHtml(lr.risk)}</div>` : '<p style="color:#94a3b8;">No review saved.</p>'}`;
}

function renderPerformance() {
  const m = calculateMetrics(), cStats = JSON.parse(localStorage.getItem('mts_checklist_stats')) || { total: 0, won: 0, lost: 0, be: 0, rSum: 0 }, trades = getData('mts_trades');
  const stratWr = cStats.total ? Math.round((cStats.won / cStats.total) * 100) : 0;
  document.getElementById('perfStats').innerHTML = `<div class="stat-card"><div class="stat-label">Win Rate</div><div class="stat-val">${m.winRate.toFixed(1)}%</div></div><div class="stat-card"><div class="stat-label">Expectancy ($)</div><div class="stat-val">$${m.avgTradeDollar.toFixed(2)}</div></div><div class="stat-card"><div class="stat-label">Expectancy (%)</div><div class="stat-val">${m.expectancyPct.toFixed(2)}%</div></div><div class="stat-card"><div class="stat-label">Average P/L</div><div class="stat-val">$${m.avgTradeDollar.toFixed(2)}</div></div>`;
  document.getElementById('perfStrategyBox').textContent = `Risk/Trade: $${m.risk} | Avg Win: $${m.avgWin.toFixed(2)} | Avg Loss: $${m.avgLoss.toFixed(2)}\nStrategy Checklist Win Rate: ${stratWr}% (${cStats.won}W / ${cStats.lost}L / ${cStats.be}BE) | Net R: ${cStats.rSum.toFixed(2)}R`;
  document.getElementById('perfByPair').innerHTML = ['XAU/USD', 'EUR/USD', 'DXY', 'GBP/USD'].map(p => { const pt = trades.filter(t => t.pair === p); const pw = pt.filter(t => t.result === 'WIN' || (parseFloat(t.pnl) || 0) > 0).length; const pp = pt.reduce((s, t) => s + (parseFloat(t.pnl) || 0), 0); return `<div class="item-box"><strong>${p}</strong> — Trades: ${pt.length} | Wins: ${pw} | P/L: $${pp.toFixed(2)}</div>`; }).join('');
}

function runAutoAiBot() {
  const m = calculateMetrics(), reviews = getData('mts_reviews'), cStats = JSON.parse(localStorage.getItem('mts_checklist_stats')) || { total: 0, won: 0, lost: 0, be: 0 };
  document.getElementById('botOutput').textContent = [`🤖 Auto AI Report — Win Rate: ${m.winRate.toFixed(1)}% | Profit Factor: ${m.profitFactor} | Net P/L: $${m.netPnl.toFixed(2)} (${m.netPctChange.toFixed(2)}%)`, `🎯 Strategy Checklist: ${cStats.total} setups (${cStats.won}W / ${cStats.lost}L / ${cStats.be}BE)`, `⚠️ Reviews logged: ${reviews.length}`].join('\n');
}

function saveSettings() { const title = document.getElementById('sTitle').value.trim() || 'My Trading Story'; const accountSize = parseFloat(document.getElementById('sAccountSize').value) || 0; const risk = parseFloat(document.getElementById('sRisk').value) || 25; localStorage.setItem('mts_settings', JSON.stringify({ title, accountSize, risk })); document.getElementById('brandTitle').textContent = title; document.getElementById('pRisk').value = risk; refreshAllViews(); }
function saveTransaction() { const type = document.getElementById('txType').value, amount = parseFloat(document.getElementById('txAmount').value) || 0, note = document.getElementById('txNote').value.trim(); if (!amount) return; const arr = getData('mts_tx'); arr.unshift({ date: new Date().toLocaleDateString(), type, amount, note }); setData('mts_tx', arr); document.getElementById('txAmount').value = ''; document.getElementById('txNote').value = ''; renderTransactions(); renderAccountSummary(); }
function renderTransactions() { document.getElementById('transactionsList').innerHTML = getData('mts_tx').map((tx, i) => `<div class="item-box"><button class="del-btn" type="button" data-del-key="mts_tx" data-del-idx="${i}">Delete</button><strong>${tx.type === 'Deposit' ? '➕ Deposit' : '➖ Withdrawal'} — $${tx.amount.toFixed(2)}</strong> (${escapeHtml(tx.date)})${tx.note ? `<br>${escapeHtml(tx.note)}` : ''}</div>`).join('') || '<p style="color:#94a3b8;">No deposits or withdrawals recorded yet.</p>'; }
function renderAccountSummary() { const s = JSON.parse(localStorage.getItem('mts_settings')) || { accountSize: 5000, risk: 25 }; const tx = getData('mts_tx'), trades = getData('mts_trades'); const dep = tx.filter(x => x.type === 'Deposit').reduce((a, b) => a + b.amount, 0), wd = tx.filter(x => x.type === 'Withdrawal').reduce((a, b) => a + b.amount, 0), pnl = trades.reduce((a, b) => a + (parseFloat(b.pnl) || 0), 0); document.getElementById('accountSummaryBox').textContent = `Account Size: $${s.accountSize.toFixed(2)} | Deposits: +$${dep.toFixed(2)} | Withdrawals: -$${wd.toFixed(2)} | Trade P/L: $${pnl.toFixed(2)}\nEstimated Balance: $${(s.accountSize + dep - wd + pnl).toFixed(2)} | Risk/Trade: $${s.risk}`; }

function exportBackup() { const payload = { exportedAt: new Date().toISOString(), lang: currentLang }; STORAGE_KEYS.forEach(k => payload[k] = localStorage.getItem(k)); const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `my-trading-story-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url); }
function importBackup(ev) { const f = ev.target.files && ev.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); STORAGE_KEYS.forEach(k => { if (typeof d[k] === 'string') localStorage.setItem(k, d[k]); }); if (d.lang) { currentLang = d.lang; localStorage.setItem('mts_lang', currentLang); } loadSettings(); applyLanguage(); renderAllLists(); refreshAllViews(); alert('Backup restored!'); } catch (e) { alert('Invalid backup file.'); } }; r.readAsText(f); }
function clearAllData() { if (!confirm('Reset all saved data?')) return; STORAGE_KEYS.forEach(k => localStorage.removeItem(k)); renderAllLists(); refreshAllViews(); }
function loadSettings() { const s = JSON.parse(localStorage.getItem('mts_settings')); if (s) { document.getElementById('brandTitle').textContent = s.title || 'My Trading Story'; document.getElementById('sTitle').value = s.title || 'My Trading Story'; document.getElementById('sAccountSize').value = s.accountSize ?? 5000; document.getElementById('sRisk').value = s.risk ?? 25; document.getElementById('pRisk').value = s.risk ?? 25; } }
function renderAllLists() { renderTrades(); renderSections(); renderGoalsAndReviews(); renderVideos(); renderStrategyPlans(); renderTransactions(); }
function refreshAllViews() { renderDashboard(); renderChecklistStats(); renderPerformance(); renderAccountSummary(); runAutoAiBot(); }

function bindEvents() {
  document.getElementById('langBtn').addEventListener('click', toggleLanguage);
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => showTab(btn.getAttribute('data-tab'), btn));
  });
  document.querySelectorAll('.choice-btn').forEach(btn => {
    btn.addEventListener('click', () => selectChoice(btn));
  });

  document.getElementById('saveTradeBtn').addEventListener('click', saveTrade);
  document.getElementById('recordChecklistBtn').addEventListener('click', recordChecklistResult);
  document.getElementById('logNoSetupLossBtn').addEventListener('click', logNoSetupLoss);
  document.getElementById('clearChecklistBtn').addEventListener('click', clearChecklist);
  document.getElementById('saveStrategyPlanBtn').addEventListener('click', saveStrategyPlan);
  document.getElementById('saveMorningBtn').addEventListener('click', () => saveSection('morning'));
  document.getElementById('saveWeeklyBtn').addEventListener('click', () => saveSection('weekly'));
  document.getElementById('savePlanBtn').addEventListener('click', () => saveSection('plan'));
  document.getElementById('saveGoalBtn').addEventListener('click', saveMorningGoal);
  document.getElementById('saveReviewBtn').addEventListener('click', saveDailyReview);
  document.getElementById('startRecBtn').addEventListener('click', startScreenRecord);
  document.getElementById('stopRecBtn').addEventListener('click', stopScreenRecord);
  document.getElementById('saveVideoBtn').addEventListener('click', saveVideoLog);
  document.getElementById('runBotBtn').addEventListener('click', runAutoAiBot);
  document.getElementById('saveSettingsBtn').addEventListener('click', saveSettings);
  document.getElementById('saveTxBtn').addEventListener('click', saveTransaction);
  document.getElementById('exportBackupBtn').addEventListener('click', exportBackup);
  document.getElementById('importBackupInput').addEventListener('change', importBackup);
  document.getElementById('clearAllDataBtn').addEventListener('click', clearAllData);
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('detailModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

  document.addEventListener('click', e => {
    const delTrade = e.target.closest('[data-del-trade]');
    if (delTrade) { e.stopPropagation(); deleteItem('mts_trades', Number(delTrade.getAttribute('data-del-trade')), renderTrades); return; }

    const delCl = e.target.closest('[data-del-cl]');
    if (delCl) { e.stopPropagation(); deleteChecklistLog(Number(delCl.getAttribute('data-del-cl'))); return; }

    const delVideo = e.target.closest('[data-del-video]');
    if (delVideo) { e.stopPropagation(); deleteVideoLog(Number(delVideo.getAttribute('data-del-video'))); return; }

    const delKey = e.target.closest('[data-del-key]');
    if (delKey) {
      e.stopPropagation();
      const key = delKey.getAttribute('data-del-key');
      const idx = Number(delKey.getAttribute('data-del-idx'));
      const map = {
        mts_strategy_plans: renderStrategyPlans,
        mts_morning: renderSections,
        mts_weekly: renderSections,
        mts_plan: renderSections,
        mts_goals: renderGoalsAndReviews,
        mts_reviews: renderGoalsAndReviews,
        mts_tx: renderTransactions
      };
      deleteItem(key, idx, map[key]);
      return;
    }

    const tradeRow = e.target.closest('[data-trade-index]');
    if (tradeRow && !e.target.closest('a')) { inspectTrade(Number(tradeRow.getAttribute('data-trade-index'))); return; }

    const clRow = e.target.closest('[data-cl-index]');
    if (clRow) { inspectChecklistLog(Number(clRow.getAttribute('data-cl-index'))); return; }

    const videoRow = e.target.closest('[data-video-index]');
    if (videoRow && !e.target.closest('a')) { inspectVideo(Number(videoRow.getAttribute('data-video-index'))); }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  loadSettings();
  applyLanguage();
  renderAllLists();
  refreshAllViews();
});

const i18n = {
  en: {
    tabs: {
      dashboard: 'Dashboard',
      journal: 'Trading Journal',
      morning: 'Morning Analysis',
      weekly: 'Weekly Analysis',
      plan: 'Daily Trading Plan',
      goals: 'Daily Goals & Review',
      video: 'Video Studio',
      coach: 'AI Coach',
      settings: 'Settings'
    },
    hDashboard: 'Dashboard Overview',
    hRecentTrades: 'Recent Trades',
    hLatestReview: 'Latest Daily Review & Goal',
    hJournal: 'Trading Journal',
    hSavedTrades: 'Saved Trades History',
    hMorning: 'Morning Analysis',
    hSavedMorning: 'Saved Morning Analyses',
    hWeekly: 'Weekly Analysis',
    hSavedWeekly: 'Saved Weekly Analyses',
    hPlan: 'Daily Trading Plan',
    hSavedPlan: 'Saved Daily Plans',
    hGoals: 'Morning Goals',
    hReview: 'End-of-Day Review',
    hVideo: 'Video Studio',
    hCoach: 'AI Coach',
    hSettings: 'Settings'
  },
  am: {
    tabs: {
      dashboard: 'ዳሽቦርድ',
      journal: 'ትሬዲንግ ጆርናል',
      morning: 'የጠዋት ትንታኔ',
      weekly: 'የሳምንት ትንታኔ',
      plan: 'ዕለታዊ የትሬድ ፕላን',
      goals: 'ዕለታዊ ግብ እና ግምገማ',
      video: 'ቪዲዮ ስቱዲዮ',
      coach: 'AI አማካሪ (Coach)',
      settings: 'ሴቲንግ (Settings)'
    },
    hDashboard: 'የዳሽቦርድ ማጠቃለያ',
    hRecentTrades: 'የቅርብ ጊዜ ትሬዶች',
    hLatestReview: 'የመጨረሻው ግምገማ እና ግብ',
    hJournal: 'ትሬዲንግ ጆርናል',
    hSavedTrades: 'የተቀመጡ ትሬዶች ታሪክ',
    hMorning: 'የጠዋት ትንታኔ (Morning Analysis)',
    hSavedMorning: 'የተቀመጡ የጠዋት ትንታኔዎች',
    hWeekly: 'የሳምንት ትንታኔ (Weekly Analysis)',
    hSavedWeekly: 'የተቀመጡ የሳምንት ትንታኔዎች',
    hPlan: 'ዕለታዊ የትሬድ ፕላን (Daily Trading Plan)',
    hSavedPlan: 'የተቀመጡ የዕለት ፕላኖች',
    hGoals: 'የጠዋት ግቦች (Morning Goals)',
    hReview: 'የቀን መጨረሻ ግምገማ (End-of-Day Review)',
    hVideo: 'ቪዲዮ ስቱዲዮ (Video Studio)',
    hCoach: 'AI አማካሪ (AI Coach)',
    hSettings: 'ሴቲንግ (Settings)'
  }
};

let currentLang = localStorage.getItem('mts_lang') || 'am';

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
  document.getElementById(tabId).classList.add('active');
  btn.classList.add('active');
  if (tabId === 'dashboard') renderDashboard();
}

function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function setData(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}

function deleteItem(key, index, renderFn) {
  const arr = getData(key);
  arr.splice(index, 1);
  setData(key, arr);
  renderFn();
  renderDashboard();
}

// 1. Trading Journal
function saveTrade() {
  const trade = {
    date: new Date().toLocaleDateString(),
    pair: document.getElementById('tPair').value,
    dir: document.getElementById('tDir').value,
    result: document.getElementById('tResult').value,
    entry: document.getElementById('tEntry').value,
    exit: document.getElementById('tExit').value,
    sl: document.getElementById('tSl').value,
    tp: document.getElementById('tTp').value,
    lot: document.getElementById('tLot').value,
    pnl: parseFloat(document.getElementById('tPnl').value) || 0,
    link: document.getElementById('tLink').value.trim(),
    notes: document.getElementById('tNotes').value.trim()
  };

  const trades = getData('mts_trades');
  trades.unshift(trade);
  setData('mts_trades', trades);

  ['tEntry', 'tExit', 'tSl', 'tTp', 'tLot', 'tPnl', 'tLink', 'tNotes'].forEach(id => {
    document.getElementById(id).value = '';
  });
  renderTrades();
  renderDashboard();
}

function renderTrades() {
  const list = document.getElementById('tradesList');
  const trades = getData('mts_trades');
  list.innerHTML = trades.map((t, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_trades', ${i}, renderTrades)">Delete</button>
      <strong>📅 ${t.date} | ${t.pair} (${t.dir}) — ${t.result}</strong><br>
      Entry: ${t.entry || '-'} | Exit: ${t.exit || '-'} | SL: ${t.sl || '-'} | TP: ${t.tp || '-'} | Lot: ${t.lot || '-'} | P/L: $${t.pnl}
      ${t.notes ? `<br>Notes: ${t.notes}` : ''}
      ${t.link ? `<br><a class="tv-link" href="${t.link}" target="_blank" rel="noopener noreferrer">📈 Open TradingView Link</a>` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No trades saved yet.</p>';
}

// 2, 3, 4. Morning, Weekly, Daily Plan
function saveSection(type) {
  const date = new Date().toLocaleDateString();
  if (type === 'morning') {
    const arr = getData('mts_morning');
    arr.unshift({
      date,
      bias: document.getElementById('mBias').value,
      session: document.getElementById('mSession').value,
      notes: document.getElementById('mNotes').value.trim(),
      link: document.getElementById('mLink').value.trim()
    });
    setData('mts_morning', arr);
    document.getElementById('mNotes').value = '';
    document.getElementById('mLink').value = '';
  } else if (type === 'weekly') {
    const arr = getData('mts_weekly');
    arr.unshift({
      date,
      notes: document.getElementById('wNotes').value.trim(),
      link: document.getElementById('wLink').value.trim()
    });
    setData('mts_weekly', arr);
    document.getElementById('wNotes').value = '';
    document.getElementById('wLink').value = '';
  } else if (type === 'plan') {
    const arr = getData('mts_plan');
    arr.unshift({
      date,
      pair: document.getElementById('pPair').value,
      risk: document.getElementById('pRisk').value,
      notes: document.getElementById('pNotes').value.trim()
    });
    setData('mts_plan', arr);
    document.getElementById('pNotes').value = '';
  }
  renderSections();
}

function renderSections() {
  document.getElementById('morningList').innerHTML = getData('mts_morning').map((m, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_morning', ${i}, renderSections)">Delete</button>
      <strong>📅 ${m.date} | Bias: ${m.bias} (${m.session})</strong><br>${m.notes}
      ${m.link ? `<br><a class="tv-link" href="${m.link}" target="_blank" rel="noopener noreferrer">📈 Open TradingView Link</a>` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No morning analysis saved yet.</p>';

  document.getElementById('weeklyList').innerHTML = getData('mts_weekly').map((w, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_weekly', ${i}, renderSections)">Delete</button>
      <strong>📅 ${w.date}</strong><br>${w.notes}
      ${w.link ? `<br><a class="tv-link" href="${w.link}" target="_blank" rel="noopener noreferrer">📈 Open Weekly Chart</a>` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No weekly analysis saved yet.</p>';

  document.getElementById('planList').innerHTML = getData('mts_plan').map((p, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_plan', ${i}, renderSections)">Delete</button>
      <strong>📅 ${p.date} | Focus: ${p.pair} | Risk: $${p.risk}</strong><br>${p.notes}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No daily plan saved yet.</p>';
}

// 5. Morning Goals & Daily Review
function saveMorningGoal() {
  const arr = getData('mts_goals');
  arr.unshift({
    date: new Date().toLocaleDateString(),
    goal: document.getElementById('gTrade').value.trim(),
    max: document.getElementById('gMaxTrades').value,
    news: document.getElementById('gNews').value
  });
  setData('mts_goals', arr);
  document.getElementById('gTrade').value = '';
  document.getElementById('gMaxTrades').selectedIndex = 0;
  document.getElementById('gNews').selectedIndex = 0;
  renderGoalsAndReviews();
  renderDashboard();
}

function saveDailyReview() {
  const arr = getData('mts_reviews');
  arr.unshift({
    date: new Date().toLocaleDateString(),
    plan: document.getElementById('rPlan').value,
    risk: document.getElementById('rRisk').value,
    mistake: document.getElementById('rMistake').value,
    improve: document.getElementById('rImprove').value
  });
  setData('mts_reviews', arr);
  document.getElementById('rPlan').selectedIndex = 0;
  document.getElementById('rRisk').selectedIndex = 0;
  document.getElementById('rMistake').selectedIndex = 0;
  document.getElementById('rImprove').selectedIndex = 0;
  renderGoalsAndReviews();
  renderDashboard();
}

function renderGoalsAndReviews() {
  document.getElementById('goalsList').innerHTML = getData('mts_goals').map((g, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_goals', ${i}, renderGoalsAndReviews)">Delete</button>
      <strong>📅 ${g.date}</strong> | Max: ${g.max} | News: ${g.news}<br>${g.goal}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No morning goals saved yet.</p>';

  document.getElementById('reviewsList').innerHTML = getData('mts_reviews').map((r, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_reviews', ${i}, renderGoalsAndReviews)">Delete</button>
      <strong>📅 ${r.date}</strong><br>
      Plan: ${r.plan} | Risk: ${r.risk}<br>
      Mistakes: ${r.mistake} | Next Focus: ${r.improve}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No daily reviews saved yet.</p>';
}

// 6. Video Studio
function saveVideoLog() {
  const arr = getData('mts_videos');
  arr.unshift({
    date: new Date().toLocaleDateString(),
    category: document.getElementById('vCategory').value,
    title: document.getElementById('vTitle').value.trim(),
    link: document.getElementById('vLink').value.trim(),
    notes: document.getElementById('vNotes').value.trim()
  });
  setData('mts_videos', arr);
  document.getElementById('vTitle').value = '';
  document.getElementById('vLink').value = '';
  document.getElementById('vNotes').value = '';
  renderVideos();
}

function renderVideos() {
  document.getElementById('videoList').innerHTML = getData('mts_videos').map((v, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_videos', ${i}, renderVideos)">Delete</button>
      <strong>🎬 ${v.date} | [${v.category}] ${v.title || 'Untitled'}</strong>
      ${v.notes ? `<br>${v.notes}` : ''}
      ${v.link ? `<br><a class="tv-link" href="${v.link}" target="_blank" rel="noopener noreferrer">▶ Open Link</a>` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No video logs saved yet.</p>';
}

// 7. Dashboard
function renderDashboard() {
  const trades = getData('mts_trades');
  const reviews = getData('mts_reviews');
  const goals = getData('mts_goals');
  const wins = trades.filter(t => t.result === 'WIN').length;
  const netPnl = trades.reduce((sum, t) => sum + (parseFloat(t.pnl) || 0), 0);

  document.getElementById('dashStats').innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Trades</div><div class="stat-val">${trades.length}</div></div>
    <div class="stat-card"><div class="stat-label">Wins</div><div class="stat-val">${wins}</div></div>
    <div class="stat-card"><div class="stat-label">Net P/L ($)</div><div class="stat-val">$${netPnl.toFixed(2)}</div></div>
  `;

  document.getElementById('dashRecentTrades').innerHTML = trades.slice(0, 3).map(t => `
    <div class="item-box">
      <strong>${t.date} — ${t.pair} (${t.dir}) ${t.result}</strong> | $${t.pnl}
      ${t.link ? `<br><a class="tv-link" href="${t.link}" target="_blank" rel="noopener noreferrer">📈 View Link</a>` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No recent trades.</p>';

  const latestR = reviews[0];
  const latestG = goals[0];
  document.getElementById('dashLatestReview').innerHTML = `
    ${latestG ? `<div class="item-box"><strong>Latest Goal (${latestG.date}):</strong><br>${latestG.goal || '-'} | Max: ${latestG.max}</div>` : '<p style="color:#94a3b8;">No goal yet.</p>'}
    ${latestR ? `<div class="item-box"><strong>Latest Review (${latestR.date}):</strong><br>Plan: ${latestR.plan} | Risk: ${latestR.risk} | Mistake: ${latestR.mistake}</div>` : '<p style="color:#94a3b8;">No review yet.</p>'}
  `;
}

// 8. AI Coach
function runAiCoach() {
  const trades = getData('mts_trades');
  const reviews = getData('mts_reviews');
  const settings = JSON.parse(localStorage.getItem('mts_settings')) || { risk: 25 };

  if (!trades.length && !reviews.length) {
    document.getElementById('coachOutput').textContent = 'Save a trade or daily review first so AI Coach can analyze your execution.';
    return;
  }

  const wins = trades.filter(t => t.result === 'WIN').length;
  const winRate = trades.length ? ((wins / trades.length) * 100).toFixed(1) : '0.0';
  const netPnl = trades.reduce((s, t) => s + (parseFloat(t.pnl) || 0), 0).toFixed(2);
  const noPlan = reviews.filter(r => r.plan === 'NO').length;
  const mistakes = reviews.filter(r => r.mistake === 'YES').length;

  let report = `📊 Trades: ${trades.length} | Win Rate: ${winRate}% | Net P/L: $${netPnl} | Default Risk: $${settings.risk}\n\n`;
  if (noPlan > 0) report += `• Plan discipline: You selected "NO" for following your plan ${noPlan} time(s). Wait for confirmation before entering.\n`;
  if (mistakes > 0) report += `• Mistakes: Logged ${mistakes} time(s). Keep max 1–2 trades per day and stop after 1 win or 2 losses.\n`;
  if (noPlan === 0 && mistakes === 0) report += `• Great discipline! Keep protecting your $${settings.risk} risk and checking your TradingView links.\n`;

  document.getElementById('coachOutput').textContent = report;
}

// 9. Settings
function saveSettings() {
  const title = document.getElementById('sTitle').value.trim() || 'My Trading Story';
  const risk = parseFloat(document.getElementById('sRisk').value) || 25;
  localStorage.setItem('mts_settings', JSON.stringify({ title, risk }));
  document.getElementById('brandTitle').textContent = title;
  document.getElementById('pRisk').value = risk;
  alert('Settings saved!');
}

function clearAllData() {
  if (!confirm('Delete all saved browser data for My Trading Story?')) return;
  ['mts_trades', 'mts_morning', 'mts_weekly', 'mts_plan', 'mts_goals', 'mts_reviews', 'mts_videos'].forEach(k => localStorage.removeItem(k));
  renderTrades();
  renderSections();
  renderGoalsAndReviews();
  renderVideos();
  renderDashboard();
}

function loadSettings() {
  const s = JSON.parse(localStorage.getItem('mts_settings'));
  if (s) {
    document.getElementById('brandTitle').textContent = s.title || 'My Trading Story';
    document.getElementById('sTitle').value = s.title || 'My Trading Story';
    document.getElementById('sRisk').value = s.risk || 25;
    document.getElementById('pRisk').value = s.risk || 25;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  applyLanguage();
  renderTrades();
  renderSections();
  renderGoalsAndReviews();
  renderVideos();
  renderDashboard();
});

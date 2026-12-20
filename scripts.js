function showTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  btn.classList.add('active');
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
    pnl: document.getElementById('tPnl').value,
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
}

function renderTrades() {
  const list = document.getElementById('tradesList');
  const trades = getData('mts_trades');
  list.innerHTML = trades.map((t, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_trades', ${i}, renderTrades)">Delete</button>
      <strong>📅 ${t.date} | ${t.pair} (${t.dir}) — ${t.result}</strong><br>
      Entry: ${t.entry || '-'} | Exit: ${t.exit || '-'} | SL: ${t.sl || '-'} | TP: ${t.tp || '-'} | Lot: ${t.lot || '-'} | P/L: $${t.pnl || '0'}
      ${t.notes ? `<br>Notes: ${t.notes}` : ''}
      ${t.link ? `<br><a class="tv-link" href="${t.link}" target="_blank">📈 Open TradingView Trade Link</a>` : ''}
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
    renderSections();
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
    renderSections();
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
    renderSections();
  }
}

function renderSections() {
  document.getElementById('morningList').innerHTML = getData('mts_morning').map((m, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_morning', ${i}, renderSections)">Delete</button>
      <strong>📅 ${m.date} | Bias: ${m.bias} (${m.session})</strong><br>${m.notes}
      ${m.link ? `<br><a class="tv-link" href="${m.link}" target="_blank">📈 Open TradingView Link</a>` : ''}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No morning analysis saved yet.</p>';

  document.getElementById('weeklyList').innerHTML = getData('mts_weekly').map((w, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_weekly', ${i}, renderSections)">Delete</button>
      <strong>📅 ${w.date}</strong><br>${w.notes}
      ${w.link ? `<br><a class="tv-link" href="${w.link}" target="_blank">📈 Open Weekly Chart</a>` : ''}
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
}

function renderGoalsAndReviews() {
  document.getElementById('goalsList').innerHTML = getData('mts_goals').map((g, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_goals', ${i}, renderGoalsAndReviews)">Delete</button>
      <strong>📅 ${g.date}</strong> | Max: ${g.max} | News Checked: ${g.news}<br>${g.goal}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No morning goals saved yet.</p>';

  document.getElementById('reviewsList').innerHTML = getData('mts_reviews').map((r, i) => `
    <div class="item-box">
      <button class="del-btn" onclick="deleteItem('mts_reviews', ${i}, renderGoalsAndReviews)">Delete</button>
      <strong>📅 ${r.date}</strong><br>
      Followed Plan: ${r.plan} | Risk Respected: ${r.risk}<br>
      Mistakes: ${r.mistake} | Next Focus: ${r.improve}
    </div>
  `).join('') || '<p style="color:#94a3b8;">No daily reviews saved yet.</p>';
}

window.addEventListener('DOMContentLoaded', () => {
  renderTrades();
  renderSections();
  renderGoalsAndReviews();
});

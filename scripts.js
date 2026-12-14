const STORE = {
  lang: "mts_ws_lang_v1",
  trades: "mts_ws_trades_v1",
  morning: "mts_ws_morning_v1",
  weekly: "mts_ws_weekly_v1",
  plan: "mts_ws_plan_v1",
  goals: "mts_ws_goals_v1",
  review: "mts_ws_review_v1",
  mt5: "mts_ws_mt5_v1",
  config: "mts_ws_config_v1",
  auth: "mts_ws_auth_v1"
};

const LABELS = {
  en: {
    appTitle: "My Trading Story",
    navDashboard: "Dashboard",
    navMorning: "Morning Analysis",
    navWeekly: "Weekly Analysis",
    navPlan: "Daily Trading Plan",
    navStudio: "Video Studio",
    navJournal: "Trading Journal",
    navAnalytics: "Performance Analytics",
    navGoals: "Daily Goals",
    navCoach: "AI Trading Coach",
    navSettings: "Settings",
    dashHeading: "Trading Command Dashboard",
    morningHeading: "Daily Morning Market Analysis",
    weeklyHeading: "Weekly Market Analysis",
    planHeading: "Automatic & Editable Daily Trading Plan",
    studioHeading: "Video Recording Studio (Screen + Webcam + Mic)",
    journalHeading: "Trading Journal & MetaTrader 5 Sync",
    analyticsHeading: "Performance Analytics",
    goalsHeading: "Daily Goals & End-of-Day Review",
    coachHeading: "AI Trading Coach",
    settingsHeading: "Account, Cloud Sync & Settings"
  },
  am: {
    appTitle: "የኔ የትሬዲንግ ታሪክ (My Trading Story)",
    navDashboard: "ዳሽቦርድ",
    navMorning: "የጠዋት ትንተና",
    navWeekly: "ሳምንታዊ ትንተና",
    navPlan: "ዕለታዊ ትሬዲንግ ፕላን",
    navStudio: "ቪዲዮ ስቱዲዮ",
    navJournal: "ትሬዲንግ ጆርናል",
    navAnalytics: "የአፈጻጸም ትንተና",
    navGoals: "ዕለታዊ ግቦች",
    navCoach: "AI ትሬዲንግ ኮች",
    navSettings: "ሴቲንግ",
    dashHeading: "የትሬዲንግ ዋና ዳሽቦርድ",
    morningHeading: "ዕለታዊ የጠዋት የገበያ ትንተና (Morning Analysis)",
    weeklyHeading: "ሳምንታዊ የገበያ ትንተና (Weekly Analysis)",
    planHeading: "ዕለታዊ ትሬዲንግ ፕላን (Daily Trading Plan)",
    studioHeading: "የቪዲዮ መቅረጫ ስቱዲዮ (Screen + Webcam + Mic)",
    journalHeading: "ትሬዲንግ ጆርናል እና MetaTrader 5 ማመሳሰል",
    analyticsHeading: "የአፈጻጸም ትንተና (Performance Analytics)",
    goalsHeading: "ዕለታዊ ግቦች እና የቀን መጨረሻ ግምገማ",
    coachHeading: "AI ትሬዲንግ ኮች (AI Trading Coach)",
    settingsHeading: "አካውንት፣ ክላውድ ማመሳሰል እና ሴቲንግ"
  }
};

let currentLang = localStorage.getItem(STORE.lang) || "am";
let mediaRecorder = null;
let recordedChunks = [];
let activeStream = null;
let videoDb = null;

function readData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function setMsg(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function formatEthiopiaTime(dateObj = new Date()) {
  const ethDate = dateObj.toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" });
  const ethTime = dateObj.toLocaleTimeString("en-US", { timeZone: "Africa/Addis_Ababa", hour12: true });
  return `${ethDate} | ${ethTime} (EAT / Africa-Addis_Ababa)`;
}

function updateClocks() {
  const info = formatEthiopiaTime();
  const sub = document.getElementById("subHeaderInfo");
  const mClock = document.getElementById("morningClock");
  if (sub) sub.textContent = `Ethiopia Time: ${info} • XAU/USD • EUR/USD • DXY`;
  if (mClock) mClock.textContent = info;
}

function applyLanguage() {
  const dict = LABELS[currentLang] || LABELS.am;
  Object.keys(dict).forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = dict[id];
  });
  renderAll();
}

function getTrades() {
  const all = readData(STORE.trades, []);
  const filter = document.getElementById("pairFilter")?.value || "ALL";
  if (filter === "ALL") return all;
  return all.filter((t) => t.symbol === filter);
}

function calcMetrics(trades) {
  const count = trades.length;
  const wins = trades.filter((t) => Number(t.pnl) > 0);
  const losses = trades.filter((t) => Number(t.pnl) < 0);

  const totalProfit = wins.reduce((s, t) => s + Number(t.pnl), 0);
  const totalLoss = Math.abs(losses.reduce((s, t) => s + Number(t.pnl), 0));
  const netPnl = trades.reduce((s, t) => s + Number(t.pnl || 0), 0);

  const winRate = count > 0 ? (wins.length / count) * 100 : 0;
  const lossRate = count > 0 ? (losses.length / count) * 100 : 0;
  const expectancy = count > 0 ? netPnl / count : 0;

  const avgWin = wins.length > 0 ? totalProfit / wins.length : 0;
  const avgLoss = losses.length > 0 ? totalLoss / losses.length : 0;
  const avgRr = avgLoss > 0 ? avgWin / avgLoss : 0;

  const cfg = readData(STORE.config, { startBal: 10000 });
  const startBal = Number(cfg.startBal || 10000);
  const ordered = [...trades].reverse();
  let eq = startBal;
  let peak = startBal;
  let maxDd = 0;
  ordered.forEach((tr) => {
    eq += Number(tr.pnl || 0);
    if (eq > peak) peak = eq;
    const dd = peak - eq;
    if (dd > maxDd) maxDd = dd;
  });

  return {
    count,
    winsCount: wins.length,
    lossesCount: losses.length,
    totalProfit,
    totalLoss,
    netPnl,
    winRate,
    lossRate,
    expectancy,
    avgRr,
    maxDd
  };
}

function drawEquityCurve(trades) {
  const canvas = document.getElementById("dashEquityCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = (canvas.width = canvas.clientWidth || 500);
  const h = (canvas.height = 220);
  ctx.clearRect(0, 0, w, h);

  const cfg = readData(STORE.config, { startBal: 10000 });
  const startBal = Number(cfg.startBal || 10000);
  const ordered = [...trades].reverse();
  const series = [startBal];
  let running = startBal;
  ordered.forEach((tr) => {
    running += Number(tr.pnl || 0);
    series.push(running);
  });

  const minV = Math.min(...series);
  const maxV = Math.max(...series);
  const range = maxV - minV || 1;
  const pad = 26;

  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  series.forEach((val, idx) => {
    const x = pad + (idx / Math.max(series.length - 1, 1)) * (w - pad * 2);
    const y = h - pad - ((val - minV) / range) * (h - pad * 2);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function renderDashboard(trades, m) {
  const goals = readData(STORE.goals, {});
  const goalPct = goals.trading ? 50 : 0;

  document.getElementById("kpiPnl").textContent = `${m.netPnl >= 0 ? "" : "-"}$${Math.abs(m.netPnl).toFixed(2)}`;
  document.getElementById("kpiTradesSub").textContent = `${m.count} trades logged`;
  document.getElementById("kpiWinRate").textContent = `${m.winRate.toFixed(1)}%`;
  document.getElementById("kpiLossRateSub").textContent = `Loss rate: ${m.lossRate.toFixed(1)}%`;
  document.getElementById("kpiProfit").textContent = `$${m.totalProfit.toFixed(2)}`;
  document.getElementById("kpiLossSub").textContent = `Loss: $${m.totalLoss.toFixed(2)}`;
  document.getElementById("kpiAvgRr").textContent = `${m.avgRr.toFixed(2)}R`;
  document.getElementById("kpiExpSub").textContent = `Expectancy: $${m.expectancy.toFixed(2)}`;
  document.getElementById("kpiMaxDd").textContent = `$${m.maxDd.toFixed(2)}`;
  document.getElementById("kpiGoalsSub").textContent = `Daily goal set: ${goalPct}%`;

  drawEquityCurve(trades);

  const pairBox = document.getElementById("pairBreakdownBox");
  pairBox.innerHTML = "";
  ["XAU/USD", "EUR/USD", "DXY"].forEach((sym) => {
    const list = trades.filter((t) => t.symbol === sym);
    const sum = list.reduce((a, b) => a + Number(b.pnl || 0), 0);
    const cls = sum > 0 ? "pos" : sum < 0 ? "neg" : "neu";
    const row = document.createElement("div");
    row.className = "video-card";
    row.innerHTML = `<strong>${sym}</strong><span>Trades: ${list.length} | Net: <span class="${cls}">$${sum.toFixed(2)}</span></span>`;
    pairBox.appendChild(row);
  });

  const tbody = document.getElementById("dashRecentTbody");
  tbody.innerHTML = "";
  trades.slice(0, 6).forEach((t) => {
    const cls = Number(t.pnl) > 0 ? "pos" : Number(t.pnl) < 0 ? "neg" : "neu";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${t.entryTime || "-"}</td>
      <td>${t.symbol}</td>
      <td>${t.dir}</td>
      <td>${t.entry} / ${t.exit}</td>
      <td>${t.sl || "-"} / ${t.tp || "-"}</td>
      <td>${t.lot}</td>
      <td class="${cls}">${Number(t.pnl) > 0 ? "Win" : Number(t.pnl) < 0 ? "Loss" : "BE"}</td>
      <td class="${cls}">$${Number(t.pnl).toFixed(2)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderJournal(trades) {
  const tbody = document.getElementById("journalTbody");
  tbody.innerHTML = "";
  trades.forEach((t) => {
    const cls = Number(t.pnl) > 0 ? "pos" : Number(t.pnl) < 0 ? "neg" : "neu";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${t.symbol}</td>
      <td>${t.dir}</td>
      <td>${t.entry}</td>
      <td>${t.exit}</td>
      <td>${t.sl || "-"} / ${t.tp || "-"}</td>
      <td>${t.lot}</td>
      <td>${t.entryTime || "-"}</td>
      <td>${t.exitTime || "-"}</td>
      <td>${t.duration || "-"}</td>
      <td class="${cls}">$${Number(t.pnl).toFixed(2)}</td>
      <td>${t.shotName ? "Saved" : "-"}</td>
      <td><button class="btn btn-danger" onclick="deleteTrade('${t.id}')">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function deleteTrade(id) {
  const next = readData(STORE.trades, []).filter((t) => t.id !== id);
  writeData(STORE.trades, next);
  renderAll();
}

function renderAnalytics(m) {
  document.getElementById("anWinRate").textContent = `${m.winRate.toFixed(1)}%`;
  document.getElementById("anLossRate").textContent = `${m.lossRate.toFixed(1)}%`;
  document.getElementById("anTotalProfit").textContent = `$${m.totalProfit.toFixed(2)}`;
  document.getElementById("anTotalLoss").textContent = `$${m.totalLoss.toFixed(2)}`;
  document.getElementById("anExp").textContent = `${m.avgRr.toFixed(2)}R / $${m.expectancy.toFixed(2)}`;

  const summary = document.getElementById("analyticsSummaryBox");
  summary.innerHTML = `
    <div class="video-card"><strong>Total Logged Trades:</strong> ${m.count} (${m.winsCount} Wins, ${m.lossesCount} Losses)</div>
    <div class="video-card"><strong>Net P&amp;L &amp; Drawdown:</strong> Net $${m.netPnl.toFixed(2)} | Max Drawdown $${m.maxDd.toFixed(2)}</div>
  `;
}

function buildMorningReportText(data) {
  return [
    `Date & Ethiopia Local Time: ${data.ethTime}`,
    `Data Source: ${data.source}`,
    `Last Updated: ${data.updated}`,
    `Bias: ${data.bias.toUpperCase()} | Focus Instrument: ${data.instrument}`,
    `News Source Link: ${data.newsLink || "None provided (no invented news)"}`,
    "",
    `1. Current Market Conditions & USD / Yields: ${data.conditions || "Pending entry"}`,
    `2. High-Impact Economic News & Calendar: ${data.news || "Pending entry"}`,
    `3. XAU/USD Outlook: ${data.xau || "Pending entry"}`,
    `4. EUR/USD Outlook: ${data.eur || "Pending entry"}`,
    `5. DXY Outlook: ${data.dxy || "Pending entry"}`,
    `6. Market Structure, Liquidity, Range Box & MSS: ${data.structure || "Pending entry"}`,
    `7. Bullish / Bearish Scenarios & Invalidation: ${data.scenarios || "Pending entry"}`,
    `8. የአማርኛ ማብራሪያ (Amharic Summary): ${data.amharic || "Pending entry"}`
  ].join("\n");
}

function loadMorningForm() {
  const d = readData(STORE.morning, null);
  if (!d) return;
  document.getElementById("mInstrument").value = d.instrument || "XAU/USD";
  document.getElementById("mBias").value = d.bias || "Neutral";
  document.getElementById("mNewsLink").value = d.newsLink || "";
  document.getElementById("mConditions").value = d.conditions || "";
  document.getElementById("mNews").value = d.news || "";
  document.getElementById("mXau").value = d.xau || "";
  document.getElementById("mEur").value = d.eur || "";
  document.getElementById("mDxy").value = d.dxy || "";
  document.getElementById("mStructure").value = d.structure || "";
  document.getElementById("mScenarios").value = d.scenarios || "";
  document.getElementById("mAmharicSummary").value = d.amharic || "";
  document.getElementById("morningUpdated").textContent = d.updated || "-";
  document.getElementById("morningBiasPill").textContent = (d.bias || "Neutral").toUpperCase();
  document.getElementById("morningReportView").textContent = buildMorningReportText(d);
}

function collectMorningForm(autoDraft = false) {
  const ethTime = formatEthiopiaTime();
  const inst = document.getElementById("mInstrument").value;
  const bias = document.getElementById("mBias").value;
  return {
    ethTime,
    updated: ethTime,
    source: "User Workspace & Verified Inputs (Never Invented)",
    instrument: inst,
    bias,
    newsLink: document.getElementById("mNewsLink").value.trim(),
    conditions: autoDraft
      ? (document.getElementById("mConditions").value.trim() || `Day-trading template ready for ${inst}. Log verified USD strength, Treasury yields, and session context.`)
      : document.getElementById("mConditions").value.trim(),
    news: autoDraft
      ? (document.getElementById("mNews").value.trim() || "Add verified economic calendar events & release times before trading.")
      : document.getElementById("mNews").value.trim(),
    xau: autoDraft
      ? (document.getElementById("mXau").value.trim() || "XAU/USD: Check liquidity sweeps, Range Box boundaries, and MSS confirmation.")
      : document.getElementById("mXau").value.trim(),
    eur: autoDraft
      ? (document.getElementById("mEur").value.trim() || "EUR/USD: Check market structure, Range Box, and MSS confirmation.")
      : document.getElementById("mEur").value.trim(),
    dxy: autoDraft
      ? (document.getElementById("mDxy").value.trim() || "DXY: Check directional structure, liquidity levels, and MSS.")
      : document.getElementById("mDxy").value.trim(),
    structure: autoDraft
      ? (document.getElementById("mStructure").value.trim() || "Framework: Fundamental -> Technical -> Market Structure -> Liquidity -> Range Box -> MSS.")
      : document.getElementById("mStructure").value.trim(),
    scenarios: autoDraft
      ? (document.getElementById("mScenarios").value.trim() || "Define Bullish & Bearish scenarios plus exact invalidation before entry.")
      : document.getElementById("mScenarios").value.trim(),
    amharic: autoDraft
      ? (document.getElementById("mAmharicSummary").value.trim() || `የ${inst} የጠዋት ዝግጅት፡ Market Structure፣ Liquidity፣ Range Box እና Market Structure Shift (MSS) በጥንቃቄ ይረጋገጡ።`)
      : document.getElementById("mAmharicSummary").value.trim()
  };
}

function renderWeeklyArchive() {
  const list = readData(STORE.weekly, []);
  const box = document.getElementById("weeklyArchiveList");
  box.innerHTML = "";
  list.forEach((item, idx) => {
    const div = document.createElement("div");
    div.className = "video-card";
    div.innerHTML = `
      <strong>${item.weekLabel} (${item.savedAt})</strong>
      <p class="muted">${item.fundamental || ""}</p>
      <pre class="report-box">XAU/USD: ${item.xau}
EUR/USD: ${item.eur}
DXY: ${item.dxy}
Scenarios & Risks: ${item.scenarios}</pre>
      <div class="btn-row">
        <button class="btn btn-secondary" onclick="loadWeeklyItem(${idx})">Edit / Load</button>
      </div>
    `;
    box.appendChild(div);
  });
}

function loadWeeklyItem(idx) {
  const list = readData(STORE.weekly, []);
  const item = list[idx];
  if (!item) return;
  document.getElementById("wWeekLabel").value = item.weekLabel || "";
  document.getElementById("wFundamental").value = item.fundamental || "";
  document.getElementById("wXau").value = item.xau || "";
  document.getElementById("wEur").value = item.eur || "";
  document.getElementById("wDxy").value = item.dxy || "";
  document.getElementById("wScenarios").value = item.scenarios || "";
}

function loadPlanAndGoals() {
  const plan = readData(STORE.plan, null);
  if (plan) {
    document.getElementById("pInstrument").value = plan.instrument || "XAU/USD";
    document.getElementById("pBias").value = plan.bias || "Neutral";
    document.getElementById("pEntry").value = plan.entry || "";
    document.getElementById("pSl").value = plan.sl || "";
    document.getElementById("pTp").value = plan.tp || "";
    document.getElementById("pRr").value = plan.rr || "";
    document.getElementById("pLiquidity").value = plan.liquidity || "";
    document.getElementById("planStatusBadge").textContent = plan.approved ? "APPROVED" : "DRAFT";
  }

  const g = readData(STORE.goals, {});
  document.getElementById("gTrading").value = g.trading || "";
  document.getElementById("gLearning").value = g.learning || "";
  document.getElementById("gPersonal").value = g.personal || "";
  document.getElementById("gMaxTrades").value = g.maxTrades || 2;
  document.getElementById("gMaxRisk").value = g.maxRisk || 50;
  document.getElementById("gNewsAvoid").value = g.newsAvoid || "";
  document.getElementById("gRules").value = g.rules || "";

  const r = readData(STORE.review, {});
  document.getElementById("rFollowedPlan").value = r.followedPlan || "";
  document.getElementById("rRespectedRisk").value = r.respectedRisk || "";
  document.getElementById("rUnnecessary").value = r.unnecessary || "";
  document.getElementById("rMistakes").value = r.mistakes || "";
  document.getElementById("rLearned").value = r.learned || "";
  document.getElementById("rImprove").value = r.improve || "";
}

function runAiCoach() {
  const trades = readData(STORE.trades, []);
  const m = calcMetrics(trades);
  const plan = readData(STORE.plan, {});
  const review = readData(STORE.review, {});

  const facts = [
    `Logged trades: ${m.count} | Wins: ${m.winsCount} | Losses: ${m.lossesCount}`,
    `Win Rate: ${m.winRate.toFixed(1)}% | Net P&L: $${m.netPnl.toFixed(2)} | Max Drawdown: $${m.maxDd.toFixed(2)}`,
    `Daily Plan Approved: ${plan.approved ? "Yes" : "No"} | Latest Review Mistakes Note: ${review.mistakes || "None recorded"}`
  ];

  const analysis = [];
  if (m.count === 0) {
    analysis.push("No trades logged yet. Log trades in Trading Journal or import MT5 CSV so the coach can detect patterns.");
  } else {
    if (m.winRate < 45) {
      analysis.push("Win rate is below 45%: verify Range Box boundary alignment and wait for clear Market Structure Shift (MSS) confirmation before entering.");
    } else {
      analysis.push("Win rate is healthy; keep enforcing strict stop loss and position sizing rules so drawdowns stay controlled.");
    }
    if (m.maxDd > 0) {
      analysis.push(`Drawdown reached $${m.maxDd.toFixed(2)}: check whether losses occurred during low-liquidity periods or after exceeding daily trade limits.`);
    }
  }

  document.getElementById("coachOutput").textContent = [
    "=== VERIFIED DATA FACTS ===",
    ...facts.map((x) => `- ${x}`),
    "",
    "=== AI COACH ANALYSIS & RECOMMENDATIONS ===",
    ...analysis.map((x) => `- ${x}`)
  ].join("\n");
}

function initVideoDb() {
  return new Promise((resolve) => {
    const req = indexedDB.open("MyTradingStoryVideosDB", 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("videos")) {
        db.createObjectStore("videos", { keyPath: "id" });
      }
    };
    req.onsuccess = (e) => {
      videoDb = e.target.result;
      resolve(videoDb);
      renderVideoLibrary();
    };
    req.onerror = () => resolve(null);
  });
}

async function saveVideoBlob(blob, category, title) {
  if (!videoDb) await initVideoDb();
  if (!videoDb) return;
  const tx = videoDb.transaction("videos", "readwrite");
  tx.objectStore("videos").put({
    id: String(Date.now()),
    category,
    title: title || `${category} - ${formatEthiopiaTime()}`,
    createdAt: formatEthiopiaTime(),
    blob
  });
  tx.oncomplete = () => renderVideoLibrary();
}

function renderVideoLibrary() {
  if (!videoDb) return;
  const box = document.getElementById("videoLibraryList");
  if (!box) return;
  box.innerHTML = "";
  const tx = videoDb.transaction("videos", "readonly");
  const req = tx.objectStore("videos").getAll();
  req.onsuccess = () => {
    const items = (req.result || []).sort((a, b) => Number(b.id) - Number(a.id));
    items.forEach((v) => {
      const url = URL.createObjectURL(v.blob);
      const div = document.createElement("div");
      div.className = "video-card";
      div.innerHTML = `
        <strong>[${v.category}] ${v.title}</strong>
        <span class="muted">Recorded: ${v.createdAt}</span>
        <video src="${url}" controls playsinline></video>
        <div class="btn-row">
          <a class="btn btn-secondary" href="${url}" download="${v.title.replace(/[^a-z0-9_-]/gi, "_")}.webm">Download</a>
          <button class="btn btn-secondary" onclick="renameVideo('${v.id}')">Rename</button>
        </div>
      `;
      box.appendChild(div);
    });
  };
}

function renameVideo(id) {
  if (!videoDb) return;
  const nextTitle = prompt("New video title:");
  if (!nextTitle) return;
  const tx = videoDb.transaction("videos", "readwrite");
  const store = tx.objectStore("videos");
  const getReq = store.get(id);
  getReq.onsuccess = () => {
    const rec = getReq.result;
    if (rec) {
      rec.title = nextTitle.trim();
      store.put(rec);
    }
  };
  tx.oncomplete = () => renderVideoLibrary();
}

async function startRecording() {
  const mode = document.getElementById("vidMode").value;
  try {
    let stream;
    if (mode === "screen+mic") {
      const disp = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      stream = new MediaStream([...disp.getVideoTracks(), ...mic.getAudioTracks()]);
    } else if (mode === "webcam+mic") {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    } else {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    }

    activeStream = stream;
    recordedChunks = [];
    const preview = document.getElementById("studioPreview");
    preview.srcObject = stream;
    preview.play();

    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };
    mediaRecorder.onstop = async () => {
      const blob = new Blob(recordedChunks, { type: "video/webm" });
      preview.srcObject = null;
      preview.src = URL.createObjectURL(blob);
      const cat = document.getElementById("vidCategory").value;
      const title = document.getElementById("vidTitle").value.trim();
      await saveVideoBlob(blob, cat, title);
      if (activeStream) {
        activeStream.getTracks().forEach((tr) => tr.stop());
        activeStream = null;
      }
      document.getElementById("studioStatus").textContent = "Saved to video library.";
    };

    mediaRecorder.start();
    document.getElementById("btnRecStart").disabled = true;
    document.getElementById("btnRecPause").disabled = false;
    document.getElementById("btnRecStop").disabled = false;
    document.getElementById("studioStatus").textContent = "Recording...";
  } catch (err) {
    document.getElementById("studioStatus").textContent = `Permission/Device error: ${err.message}`;
  }
}

function renderAll() {
  const trades = getTrades();
  const m = calcMetrics(trades);
  renderDashboard(trades, m);
  renderJournal(trades);
  renderAnalytics(m);
}

function setupNav() {
  const btns = document.querySelectorAll(".nav-btn");
  const secs = document.querySelectorAll(".section");
  btns.forEach((b) => {
    b.addEventListener("click", () => {
      btns.forEach((x) => x.classList.remove("active"));
      secs.forEach((s) => s.classList.remove("active"));
      b.classList.add("active");
      document.getElementById(b.dataset.section)?.classList.add("active");
      renderAll();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupNav();
  updateClocks();
  setInterval(updateClocks, 1000);
  loadMorningForm();
  renderWeeklyArchive();
  loadPlanAndGoals();
  initVideoDb();
  applyLanguage();

  document.getElementById("langToggle")?.addEventListener("click", () => {
    currentLang = currentLang === "am" ? "en" : "am";
    writeData(STORE.lang, currentLang);
    applyLanguage();
  });

  document.getElementById("pairFilter")?.addEventListener("change", renderAll);

  // Morning Analysis
  document.getElementById("btnGenMorning")?.addEventListener("click", () => {
    const data = collectMorningForm(true);
    writeData(STORE.morning, data);
    loadMorningForm();
    setMsg("morningMsg", "Draft generated.");
  });

  document.getElementById("btnSaveMorning")?.addEventListener("click", () => {
    const data = collectMorningForm(false);
    writeData(STORE.morning, data);
    loadMorningForm();
    setMsg("morningMsg", "Saved.");
  });

  // Weekly Analysis
  document.getElementById("btnGenWeekly")?.addEventListener("click", () => {
    if (!document.getElementById("wWeekLabel").value.trim()) {
      document.getElementById("wWeekLabel").value = `Week of ${formatEthiopiaTime().split(" | ")[0]}`;
    }
    setMsg("weeklyMsg", "Weekly template ready.");
  });

  document.getElementById("btnSaveWeekly")?.addEventListener("click", () => {
    const list = readData(STORE.weekly, []);
    list.unshift({
      weekLabel: document.getElementById("wWeekLabel").value.trim() || "Weekly Report",
      fundamental: document.getElementById("wFundamental").value.trim(),
      xau: document.getElementById("wXau").value.trim(),
      eur: document.getElementById("wEur").value.trim(),
      dxy: document.getElementById("wDxy").value.trim(),
      scenarios: document.getElementById("wScenarios").value.trim(),
      savedAt: formatEthiopiaTime()
    });
    writeData(STORE.weekly, list);
    renderWeeklyArchive();
    setMsg("weeklyMsg", "Saved to weekly archive.");
  });

  document.getElementById("btnExportWeekly")?.addEventListener("click", () => {
    const txt = [
      `Week: ${document.getElementById("wWeekLabel").value}`,
      `Fundamentals: ${document.getElementById("wFundamental").value}`,
      `XAU/USD: ${document.getElementById("wXau").value}`,
      `EUR/USD: ${document.getElementById("wEur").value}`,
      `DXY: ${document.getElementById("wDxy").value}`,
      `Scenarios & Risks: ${document.getElementById("wScenarios").value}`
    ].join("\n\n");
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "weekly-market-analysis.txt";
    a.click();
  });

  // Daily Plan
  document.getElementById("btnAutoPlan")?.addEventListener("click", () => {
    const m = readData(STORE.morning, {});
    document.getElementById("pInstrument").value = m.instrument || "XAU/USD";
    document.getElementById("pBias").value = m.bias || "Neutral";
    document.getElementById("pLiquidity").value = m.structure || m.scenarios || "";
    setMsg("planMsg", "Loaded from Morning Analysis.");
  });

  document.getElementById("btnSavePlan")?.addEventListener("click", () => {
    const prev = readData(STORE.plan, {});
    writeData(STORE.plan, {
      instrument: document.getElementById("pInstrument").value,
      bias: document.getElementById("pBias").value,
      entry: document.getElementById("pEntry").value.trim(),
      sl: document.getElementById("pSl").value.trim(),
      tp: document.getElementById("pTp").value.trim(),
      rr: document.getElementById("pRr").value.trim(),
      liquidity: document.getElementById("pLiquidity").value.trim(),
      approved: Boolean(prev.approved)
    });
    setMsg("planMsg", "Plan saved.");
  });

  document.getElementById("btnApprovePlan")?.addEventListener("click", () => {
    const plan = {
      instrument: document.getElementById("pInstrument").value,
      bias: document.getElementById("pBias").value,
      entry: document.getElementById("pEntry").value.trim(),
      sl: document.getElementById("pSl").value.trim(),
      tp: document.getElementById("pTp").value.trim(),
      rr: document.getElementById("pRr").value.trim(),
      liquidity: document.getElementById("pLiquidity").value.trim(),
      approved: true
    };
    writeData(STORE.plan, plan);
    document.getElementById("planStatusBadge").textContent = "APPROVED";
    setMsg("planMsg", "Plan approved for manual trading.");
  });

  // Video Studio
  document.getElementById("btnRecStart")?.addEventListener("click", startRecording);
  document.getElementById("btnRecPause")?.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.pause();
      document.getElementById("btnRecPause").disabled = true;
      document.getElementById("btnRecResume").disabled = false;
      document.getElementById("studioStatus").textContent = "Paused";
    }
  });
  document.getElementById("btnRecResume")?.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "paused") {
      mediaRecorder.resume();
      document.getElementById("btnRecPause").disabled = false;
      document.getElementById("btnRecResume").disabled = true;
      document.getElementById("studioStatus").textContent = "Recording...";
    }
  });
  document.getElementById("btnRecStop")?.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
      document.getElementById("btnRecStart").disabled = false;
      document.getElementById("btnRecPause").disabled = true;
      document.getElementById("btnRecResume").disabled = true;
      document.getElementById("btnRecStop").disabled = true;
    }
  });

  // MT5 & Journal
  document.getElementById("btnConnectMt5")?.addEventListener("click", () => {
    document.getElementById("mt5Panel")?.classList.toggle("hidden");
  });

  document.getElementById("btnSaveMt5")?.addEventListener("click", () => {
    writeData(STORE.mt5, {
      loginId: document.getElementById("mt5LoginId").value.trim(),
      server: document.getElementById("mt5Server").value.trim(),
      bridgeUrl: document.getElementById("mt5BridgeUrl").value.trim()
    });
    setMsg("mt5Msg", "MT5 configuration saved (no master password stored).");
  });

  document.getElementById("mt5CsvInput")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || "").split(/\r?\n/).filter(Boolean);
      const list = readData(STORE.trades, []);
      lines.slice(1).forEach((line) => {
        const cols = line.split(",");
        if (cols.length >= 4) {
          const rawSym = (cols[0] || "XAU/USD").trim().toUpperCase();
          const symbol = rawSym.includes("EUR") ? "EUR/USD" : rawSym.includes("DXY") ? "DXY" : "XAU/USD";
          list.unshift({
            id: String(Date.now() + Math.random()),
            symbol,
            dir: (cols[1] || "Buy").trim(),
            entry: cols[2] || "0",
            exit: cols[3] || "0",
            sl: cols[4] || "",
            tp: cols[5] || "",
            lot: cols[6] || "0.01",
            pnl: Number(cols[7] || cols[3] || 0),
            entryTime: cols[8] || formatEthiopiaTime(),
            exitTime: cols[9] || "",
            duration: cols[10] || "",
            notes: "Imported from MT5 CSV"
          });
        }
      });
      writeData(STORE.trades, list);
      renderAll();
    };
    reader.readAsText(file);
  });

  document.getElementById("tradeForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fileInput = document.getElementById("tScreenshot");
    const shotName = fileInput.files?.[0]?.name || "";
    const entry = {
      id: String(Date.now()),
      symbol: document.getElementById("tSymbol").value,
      dir: document.getElementById("tDir").value,
      entry: document.getElementById("tEntry").value,
      exit: document.getElementById("tExit").value,
      sl: document.getElementById("tSl").value,
      tp: document.getElementById("tTp").value,
      lot: document.getElementById("tLot").value,
      pnl: Number(document.getElementById("tPnl").value || 0),
      entryTime: document.getElementById("tEntryTime").value || formatEthiopiaTime(),
      exitTime: document.getElementById("tExitTime").value || "",
      duration: document.getElementById("tDuration").value.trim(),
      shotName,
      notes: document.getElementById("tNotes").value.trim()
    };
    const list = readData(STORE.trades, []);
    list.unshift(entry);
    writeData(STORE.trades, list);
    e.target.reset();
    renderAll();
  });

  // Goals & Review
  document.getElementById("btnSaveGoals")?.addEventListener("click", () => {
    writeData(STORE.goals, {
      trading: document.getElementById("gTrading").value.trim(),
      learning: document.getElementById("gLearning").value.trim(),
      personal: document.getElementById("gPersonal").value.trim(),
      maxTrades: document.getElementById("gMaxTrades").value,
      maxRisk: document.getElementById("gMaxRisk").value,
      newsAvoid: document.getElementById("gNewsAvoid").value.trim(),
      rules: document.getElementById("gRules").value.trim()
    });
    setMsg("goalsMsg", "Goals saved.");
    renderAll();
  });

  document.getElementById("btnSaveReview")?.addEventListener("click", () => {
    writeData(STORE.review, {
      followedPlan: document.getElementById("rFollowedPlan").value.trim(),
      respectedRisk: document.getElementById("rRespectedRisk").value.trim(),
      unnecessary: document.getElementById("rUnnecessary").value.trim(),
      mistakes: document.getElementById("rMistakes").value.trim(),
      learned: document.getElementById("rLearned").value.trim(),
      improve: document.getElementById("rImprove").value.trim()
    });
    setMsg("reviewMsg", "Daily review saved.");
  });

  // AI Coach
  document.getElementById("btnRunCoach")?.addEventListener("click", runAiCoach);

  // Settings & Auth
  document.getElementById("btnEmailSignIn")?.addEventListener("click", () => {
    const email = document.getElementById("authEmail").value.trim();
    writeData(STORE.auth, { email, updatedAt: formatEthiopiaTime() });
    setMsg("authStatus", email ? `Profile saved for ${email}` : "Enter an email address.");
  });

  document.getElementById("btnGoogleOAuthInfo")?.addEventListener("click", () => {
    setMsg("authStatus", "Google OAuth & cloud sync require connecting Supabase/NextAuth in your deployed cloud backend.");
  });

  document.getElementById("btnResetPass")?.addEventListener("click", () => {
    document.getElementById("authPass").value = "";
    setMsg("authStatus", "Local session password cleared.");
  });

  document.getElementById("btnSaveConfig")?.addEventListener("click", () => {
    writeData(STORE.config, {
      startBal: Number(document.getElementById("cfgStartBal").value || 10000),
      riskTrade: Number(document.getElementById("cfgRiskTrade").value || 25),
      supabaseUrl: document.getElementById("cfgSupabaseUrl").value.trim(),
      aiEndpoint: document.getElementById("cfgAiEndpoint").value.trim()
    });
    setMsg("cfgStatus", "Settings saved.");
    renderAll();
  });

  document.getElementById("btnExportBackup")?.addEventListener("click", () => {
    const payload = {};
    Object.values(STORE).forEach((k) => {
      payload[k] = readData(k, null);
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "my-trading-story-backup.json";
    a.click();
  });

  document.getElementById("btnClearAll")?.addEventListener("click", () => {
    Object.values(STORE).forEach((k) => localStorage.removeItem(k));
    renderAll();
    setMsg("cfgStatus", "Local data cleared.");
  });
});
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  LayoutDashboard,
  Sun,
  Calendar,
  ClipboardCheck,
  BookOpen,
  BarChart3,
  Target,
  BrainCircuit,
  Settings,
  Globe,
  ShieldCheck,
  LogOut,
  LogIn,
  Menu,
  X,
  Plus,
  Trash2,
  Download,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Play,
  Square,
  Monitor,
  Camera,
  Mic,
  Save,
  ExternalLink,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  FileSpreadsheet,
  Edit3,
  KeyRound,
  Mail,
  UserCheck,
  ChevronRight,
  Award,
  Smartphone,
  Compass,
  Sliders,
  Copy,
  CheckCheck,
  Upload,
  Filter,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';

// ============================================================================
// 1. FIREBASE & CLOUD CONFIGURATION
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'bakerfx-pro-workspace';

let firebaseApp = null;
let auth = null;
let db = null;

if (firebaseConfig) {
  try {
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  } catch (err) {
    console.warn('Firebase initialization skipped:', err);
  }
}

// ============================================================================
// 2. INDEXEDDB LOCAL VIDEO VAULT (LARGE WEBM VIDEO STORAGE)
// ============================================================================
const VIDEO_DB_NAME = 'BakerFX_Video_Vault';
const VIDEO_STORE_NAME = 'videos';

function openVideoDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(VIDEO_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains(VIDEO_STORE_NAME)) {
        idb.createObjectStore(VIDEO_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveVideoBlobLocal(id, blob) {
  const idb = await openVideoDB();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(VIDEO_STORE_NAME, 'readwrite');
    tx.objectStore(VIDEO_STORE_NAME).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getVideoBlobLocal(id) {
  const idb = await openVideoDB();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(VIDEO_STORE_NAME, 'readonly');
    const req = tx.objectStore(VIDEO_STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function deleteVideoBlobLocal(id) {
  const idb = await openVideoDB();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(VIDEO_STORE_NAME, 'readwrite');
    tx.objectStore(VIDEO_STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ============================================================================
// 3. GEMINI AI CLIENT (WITH GOOGLE SEARCH GROUNDING & EXPONENTIAL BACKOFF)
// ============================================================================
async function callGeminiAI({ prompt, systemInstruction, useSearch = false }) {
  const apiKey = '';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] }
  };

  if (useSearch) {
    payload.tools = [{ google_search: {} }];
  }

  let delay = 1000;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error(`AI API status ${response.status}`);
      }
      const result = await response.json();
      const candidate = result.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text || '';
      let sources = [];
      const groundingMetadata = candidate?.groundingMetadata;
      if (groundingMetadata?.groundingAttributions) {
        sources = groundingMetadata.groundingAttributions
          .map((attr) => ({
            uri: attr.web?.uri,
            title: attr.web?.title
          }))
          .filter((s) => s.uri && s.title);
      }
      return { text, sources };
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((res) => setTimeout(res, delay));
      delay *= 2;
    }
  }
  return { text: '', sources: [] };
}

// ============================================================================
// 4. BILINGUAL DICTIONARY (ENGLISH & AMHARIC — COMPLETE PLATFORM COVERAGE)
// ============================================================================
const TRANSLATIONS = {
  en: {
    brand: 'BakerFX Pro',
    subtitle: 'Institutional Day Trading Desk',
    nav: {
      dashboard: 'Dashboard',
      morning: 'Morning Analysis',
      weekly: 'Weekly Analysis',
      plan: 'Daily Trading Plan',
      strategy: 'My Strategy',
      studio: 'Video Studio',
      journal: 'Trading Journal',
      analytics: 'Performance Analytics',
      goals: 'Daily Goals',
      coach: 'AI Trading Coach',
      settings: 'Settings'
    },
    ethiopiaTime: 'Ethiopia Time (EAT • UTC+3)',
    instrumentsOnly: 'Focus Instruments: XAU/USD • EUR/USD • DXY',
    frameworkBadge: 'Framework: Fundamental • Technical • Market Structure • Liquidity • Range Box • MSS',
    verifiedDataWarning: 'Zero Fabricated Prices Policy: Enter verified broker quotes or let AI search current macro headlines.',
    signIn: 'Sign In / Cloud Sync',
    signOut: 'Sign Out',
    cloudConnected: 'Cloud Synced',
    localMode: 'Local Vault Active',
    installAppBtn: 'Install Mobile App',
    bias: 'Market Bias',
    bullish: 'Bullish',
    bearish: 'Bearish',
    neutral: 'Neutral',
    generateAI: 'Generate AI Analysis',
    generating: 'Synthesizing Institutional Report...',
    saveReport: 'Save to Workspace',
    exportReport: 'Export Markdown',
    lastUpdated: 'Last Updated',
    dataSource: 'Data Source',
    newsSources: 'Verified News & Macro Links',
    approvePlan: 'Approve Daily Plan',
    planApproved: 'Plan Approved & Locked',
    noAutoExec: 'Manual Execution Only — No automated order routing enabled.',
    uploadVideoBtn: 'Upload TradingView Video',
    videoDateLabel: 'Analysis Date (ቀን)',
    videoInstrumentLabel: 'Market Pair / Instrument (ጥንድ)',
    allInstruments: 'All Instruments',
    allDates: 'All Dates',
    groupByDate: 'Group by Date (በቀን)',
    groupByInstrument: 'Group by Instrument (በጥንድ)',
    noVideosMatch: 'No uploaded videos match the selected Date or Instrument filter.',
    addTrade: 'Log Trade',
    importMT5: 'Import MT5 Statement',
    askCoach: 'Run AI Diagnostic Audit',
    execTitle: 'Institutional Day Trading Command Center',
    netJournalPnl: 'Net Journal P&L',
    winRateExp: 'Win Rate / Expectancy',
    dailyPlanStatus: 'Daily Plan Status',
    recordedVideos: 'Recorded Analysis Videos',
    monthlyTargetTitle: 'Monthly Profit Target Tracker',
    accountBalance: 'Account Balance ($)',
    monthlyTargetPct: 'Monthly Target (%)',
    realizedMonthPnl: 'Current Month Realized',
    remainingToTarget: 'Remaining to Target',
    estTradesNeeded: 'Est. Wins Needed (at Avg Win)',
    strategyTitle: 'My Trading Strategies & Performance Diagnostics',
    strategySub: 'Define your custom rules, track Wins vs. Losses per strategy, and diagnose how to cut losses.',
    addStrategyBtn: 'Save Strategy',
    strategyName: 'Strategy Name',
    strategyTimeframes: 'Timeframes & Confluence',
    strategyEntryRules: 'Entry Rules (MSS / Range Box / Liquidity)',
    strategyLossAvoidance: 'Loss Prevention Rules',
    totalWins: 'Total Wins',
    totalLosses: 'Total Losses',
    lossReductionTitle: 'Why Losses Happen & How to Cut Them',
    dowTitle: 'Performance by Day of Week (Mon – Fri)',
    bestWinDay: 'Highest Winning Day',
    worstLossDay: 'Highest Losing Day',
    journalSub: 'Secure Read-Only MT5 Statement Importer + Manual Trade & Screenshot Logger',
    logExecutedTrade: 'Log Executed Trade',
    symbol: 'Symbol',
    direction: 'Side / Direction',
    entryPrice: 'Entry Price',
    exitPrice: 'Exit Price',
    stopLoss: 'Stop Loss',
    takeProfit: 'Take Profit',
    lotSize: 'Lot Size',
    entryTime: 'Entry Time (EAT)',
    exitTime: 'Exit Time (EAT)',
    duration: 'Duration',
    netPnl: 'Net P&L ($)',
    strategyUsed: 'Strategy Used',
    mistakeTag: 'Rule / Mistake Tag',
    chartScreenshot: 'Chart Screenshot',
    notesPlaceholder: 'Execution notes: Liquidity sweep + MSS confirmation, emotional state...',
    goalsTitle: 'Daily Goals & End-of-Day Trading Review',
    goalsSub: 'Morning Discipline Setup & End-of-Day Psychological Accountability Review',
    morningGoalsHeader: 'Morning Session Goals',
    todaysTradingGoal: "Today's Trading Goal",
    learningGoal: 'Learning Goal',
    personalGoal: 'Personal Development Goal',
    maxTradesLabel: 'Maximum Number of Trades',
    maxDailyRiskLabel: 'Maximum Daily Risk',
    newsToAvoidLabel: 'News Events to Avoid',
    rulesToFollowLabel: 'Trading Rules to Follow',
    eveningReviewHeader: 'End-of-Day Trading Review',
    qFollowedPlan: 'Did I follow my trading plan?',
    qRespectedRisk: 'Did I respect my risk management?',
    qUnnecessaryTrades: 'Did I take unnecessary trades?',
    qMistakesMade: 'What mistakes did I make?',
    qLessonsLearned: 'What did I learn today?',
    qTomorrowImprove: 'What should I improve tomorrow?',
    yes: 'Yes',
    partially: 'Partially',
    no: 'No',
    saveGoalsBtn: 'Save Daily Goals & Evening Review',
    coachTitle: 'AI Trading Coach & Behavioral Auditor',
    coachSub: 'Audits actual journal executions vs. your Daily Trading Plan & Strategy rules',
    coachInputPlaceholder: 'Ask your AI Trading Coach anything about your journal, strategy losses, or MSS execution...'
  },
  am: {
    brand: 'BakerFX Pro',
    subtitle: 'የቀን ግብይት የስራ ቦታ (Day Trading)',
    nav: {
      dashboard: 'ዳሽቦርድ (Dashboard)',
      morning: 'የጠዋት ትንታኔ (Morning)',
      weekly: 'ሳምንታዊ ትንታኔ (Weekly)',
      plan: 'የዕለት ግብይት እቅድ (Plan)',
      strategy: 'የእኔ ስትራቴጂ (My Strategy)',
      studio: 'ቪዲዮ ስቱዲዮ (Studio)',
      journal: 'የግብይት መዝገብ (Journal)',
      analytics: 'የአፈጻጸም ትንታኔ (Analytics)',
      goals: 'የዕለት ግቦች (Goals)',
      coach: 'AI የግብይት አሰልጣኝ (Coach)',
      settings: 'ቅንብሮች (Settings)'
    },
    ethiopiaTime: 'የኢትዮጵያ ሰዓት (EAT • UTC+3)',
    instrumentsOnly: 'የተመረጡ ገበያዎች፡ XAU/USD • EUR/USD • DXY',
    frameworkBadge: 'ስልት፡ Fundamental • Market Structure • Liquidity • Range Box • MSS',
    verifiedDataWarning: 'የተረጋገጠ መረጃ ብቻ፡ ትክክለኛ የገበያ ዋጋዎችን ያስገቡ ወይም በ AI ወቅታዊ ዜናዎችን ይፈልጉ።',
    signIn: 'ይግቡ / Cloud Sync',
    signOut: 'ይውጡ',
    cloudConnected: 'Cloud ተገናኝቷል',
    localMode: 'Local ማህደር ንቁ ነው',
    installAppBtn: 'ወደ ስልክ አፕ ቀይር (App)',
    bias: 'የገበያ አቅጣጫ (Bias)',
    bullish: 'ወደ ላይ (Bullish)',
    bearish: 'ወደ ታች (Bearish)',
    neutral: 'ገለልተኛ (Neutral)',
    generateAI: 'በ AI ትንታኔ ፍጠር',
    generating: 'AI ትንታኔ በማዘጋጀት ላይ...',
    saveReport: 'ወደ መዝገብ አስቀምጥ',
    exportReport: 'ፋይል አውርድ (Export)',
    lastUpdated: 'መጨረሻ የታደሰበት',
    dataSource: 'የመረጃ ምንጭ',
    newsSources: 'የተረጋገጡ የዜና ምንጮች',
    approvePlan: 'የዕለቱን እቅድ አጽድቅ',
    planApproved: 'እቅዱ ጸድቋል (Approved)',
    noAutoExec: 'በእጅ የሚከናወን ግብይት ብቻ — አውቶማቲክ ትዕዛዝ አይሰጥም።',
    uploadVideoBtn: 'የTradingView ቪዲዮ ስቀል',
    videoDateLabel: 'የትንታኔ ቀን (Date)',
    videoInstrumentLabel: 'የገበያ ጥንድ (XAU/USD / EUR/USD / DXY)',
    allInstruments: 'ሁሉም ጥንዶች (All)',
    allDates: 'ሁሉም ቀናት (All Dates)',
    groupByDate: 'በቀን ለይ (By Date)',
    groupByInstrument: 'በጥንድ ለይ (By Instrument)',
    noVideosMatch: 'በተመረጠው ቀን ወይም ጥንድ የተሰቀለ ቪዲዮ አልተገኘም።',
    addTrade: 'ግብይት መዝግብ',
    importMT5: 'የ MT5 መግለጫ አስገባ',
    askCoach: 'የ AI የግብይት ግምገማ አድርግ',
    execTitle: 'የቀን ግብይት ማዕከላዊ መቆጣጠሪያ ዳሽቦርድ',
    netJournalPnl: 'የተጣራ ትርፍ/ኪሳራ (Net P&L)',
    winRateExp: 'የማሸነፍ ምጣኔ (Win Rate)',
    dailyPlanStatus: 'የዕለት እቅድ ሁኔታ',
    recordedVideos: 'የተቀረጹ ትንታኔ ቪዲዮዎች',
    monthlyTargetTitle: 'ወርሃዊ የትርፍ ግብ መከታተያ (Monthly Target %)',
    accountBalance: 'የአካውንት ካፒታል ($)',
    monthlyTargetPct: 'ወርሃዊ ታርጌት (%)',
    realizedMonthPnl: 'የዚህ ወር የተገኘ ትርፍ',
    remainingToTarget: 'ታርጌቱ ላይ ለመድረስ የቀረ',
    estTradesNeeded: 'የሚያስፈልጉ አሸናፊ ትሬዶች (ግምት)',
    strategyTitle: 'የእኔ ስትራቴጂዎች እና የአፈጻጸም ትንታኔ (My Strategy)',
    strategySub: 'የራስዎን ስትራቴጂ ያስገቡ፣ ስንት Win እና ስንት Loss እንዳገኘ ይመልከቱ፣ ኪሳራን እንዴት እንደሚቀንሱ ይወቁ።',
    addStrategyBtn: 'ስትራቴጂውን አስቀምጥ',
    strategyName: 'የስትራቴጂው ስም (Strategy Name)',
    strategyTimeframes: 'ታይምፍሬሞች (Timeframes)',
    strategyEntryRules: 'የመግቢያ ህጎች (MSS / Range Box / Liquidity)',
    strategyLossAvoidance: 'ኪሳራን መከላከያ ህጎች',
    totalWins: 'ጠቅላላ ማሸነፍ (Wins)',
    totalLosses: 'ጠቅላላ ኪሳራ (Losses)',
    lossReductionTitle: 'ለምን Loss ይፈጠራል? እንዴት እንቀንሰው?',
    dowTitle: 'የሳምንቱ ቀናት አፈጻጸም (ሰኞ – አርብ)',
    bestWinDay: 'ዊን የበዛበት ቀን (Best Day)',
    worstLossDay: 'ሎስ የበዛበት ቀን (Worst Day)',
    journalSub: 'የ MT5 መግለጫ ማስገቢያ እና በእጅ ግብይት መመዝገቢያ (ከቻርት ምስል ጋር)',
    logExecutedTrade: 'አዲስ ግብይት መዝግብ (Log Trade)',
    symbol: 'ገበያ (Symbol)',
    direction: 'አቅጣጫ (Buy/Sell)',
    entryPrice: 'የመግቢያ ዋጋ (Entry)',
    exitPrice: 'የመውጫ ዋጋ (Exit)',
    stopLoss: 'ስቶፕ ሎስ (Stop Loss)',
    takeProfit: 'ቴክ ፕሮፊት (Take Profit)',
    lotSize: 'ሎት ሳይዝ (Lot Size)',
    entryTime: 'የገባበት ሰዓት (EAT)',
    exitTime: 'የወጣበት ሰዓት (EAT)',
    duration: 'የቆይታ ጊዜ',
    netPnl: 'የተጣራ ትርፍ/ኪሳራ ($)',
    strategyUsed: 'የተጠቀምኩት ስትራቴጂ',
    mistakeTag: 'የህግ / ስህተት ምልክት',
    chartScreenshot: 'የቻርት ምስል (Screenshot)',
    notesPlaceholder: 'ማስታወሻ፡ Liquidity sweep + MSS መረጋገጡን፣ የስሜት ሁኔታ...',
    goalsTitle: 'የዕለት ግቦች እና የማታ የግብይት ግምገማ (Daily Review)',
    goalsSub: 'የጠዋት የዲሲፕሊን እቅድ እና የማታ ራስን መገምገሚያ ጥያቄዎች',
    morningGoalsHeader: 'የጠዋት ግቦች (Morning Goals)',
    todaysTradingGoal: 'የዛሬ የትሬዲንግ ግብ',
    learningGoal: 'የመማር ግብ (Learning Goal)',
    personalGoal: 'የግል መሻሻል ግብ (Personal Goal)',
    maxTradesLabel: 'በቀን ከፍተኛ የትሬድ ብዛት (Max Trades)',
    maxDailyRiskLabel: 'የቀን ከፍተኛ ሪስክ (Max Daily Risk)',
    newsToAvoidLabel: 'መራቅ ያለብኝ የዜና ሰዓቶች (News)',
    rulesToFollowLabel: 'መከተል ያለብኝ የትሬዲንግ ህጎች',
    eveningReviewHeader: 'የማታ የትሬዲንግ ግምገማ (End-of-Day Review)',
    qFollowedPlan: 'የትሬዲንግ ፕላኔን ተከትያለሁ? (Did I follow my plan?)',
    qRespectedRisk: 'የሪስክ ማኔጅመንት ህጌን አክብሬያለሁ? (Respected risk?)',
    qUnnecessaryTrades: 'ያላስፈላጊ ትሬዶች ገብቻለሁ? (Unnecessary trades?)',
    qMistakesMade: 'ምን ስህተቶችን ሰራሁ? (What mistakes did I make?)',
    qLessonsLearned: 'ዛሬ ምን ተማርኩ? (What did I learn today?)',
    qTomorrowImprove: 'ነገ ምን ማሻሻል አለብኝ? (What to improve tomorrow?)',
    yes: 'አዎ (Yes)',
    partially: 'በከፊል (Partially)',
    no: 'አይ / አልገባሁም (No)',
    saveGoalsBtn: 'የዕለት ግቦችን እና የማታ ግምገማውን አስቀምጥ',
    coachTitle: 'AI የግብይት አሰልጣኝ እና የስህተት መርማሪ',
    coachSub: 'ትሬዶችዎን ከፕላንዎ እና ከስትራቴጂዎ ጋር በማነጻጸር ስህተቶችን እና መፍትሄዎችን ያሳያል',
    coachInputPlaceholder: 'ስለ ትሬዲንግ ታሪክዎ፣ ስለ ስትራቴጂዎ Loss ወይም ስለ ዲሲፕሊን AI አሰልጣኝዎን ይጠይቁ...'
  }
};

const DEFAULT_STRATEGIES = [
  {
    id: 'default_mtf_mss',
    name: 'Top-Down MTF Price Action (Daily Bias + 4H Levels + 5m/15m MSS)',
    timeframes: 'Daily Bias • 4H Key S/R • 15m/5m Range Box & MSS',
    entryRules:
      '1. Confirm Daily Bias & DXY alignment. 2. Wait for price to tap 4H Support/Resistance & sweep Range Box liquidity. 3. Enter only after clear 5m/15m Market Structure Shift (MSS) retest.',
    lossAvoidanceRules:
      'Never enter inside the middle of the Range Box without a liquidity sweep. Avoid entries 15 minutes before high-impact USD news.'
  }
];

// ============================================================================
// 5. UTILITY FUNCTIONS (ETHIOPIA TIME, MT5 STATEMENT PARSER)
// ============================================================================
function getEthiopiaTimeParts(dateObj = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Addis_Ababa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const parts = formatter.formatToParts(dateObj);
  const map = {};
  parts.forEach((p) => {
    map[p.type] = p.value;
  });
  const isoDate = `${map.year}-${map.month}-${map.day}`;
  const timeStr = `${map.hour}:${map.minute}:${map.second} EAT`;
  return { isoDate, timeStr, full: `${isoDate} • ${timeStr}` };
}

function getISOWeekLabel(dateStr) {
  const d = new Date(dateStr || Date.now());
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return `Week of ${monday.toISOString().slice(0, 10)}`;
}

function parseMT5Statement(rawText) {
  const allowedSymbols = ['XAUUSD', 'EURUSD', 'DXY', 'USDX'];
  const parsedTrades = [];

  if (rawText.includes('<table') || rawText.includes('<tr')) {
    const parser = new DOMParser();
    const docHtml = parser.parseFromString(rawText, 'text/html');
    const rows = Array.from(docHtml.querySelectorAll('tr'));
    rows.forEach((row) => {
      const cells = Array.from(row.querySelectorAll('td')).map((c) => c.textContent.trim());
      if (cells.length >= 10) {
        const rawSym = cells[2]?.toUpperCase().replace(/[^A-Z]/g, '');
        if (allowedSymbols.some((s) => rawSym?.includes(s))) {
          const symbol = rawSym.includes('XAU')
            ? 'XAU/USD'
            : rawSym.includes('EUR')
            ? 'EUR/USD'
            : 'DXY';
          const direction = cells[3]?.toLowerCase().includes('sell') ? 'Sell' : 'Buy';
          const lotSize = parseFloat(cells[4]) || 0.1;
          const entryPrice = parseFloat(cells[5]) || 0;
          const sl = parseFloat(cells[6]) || 0;
          const tp = parseFloat(cells[7]) || 0;
          const exitTime = cells[8] || new Date().toISOString();
          const exitPrice = parseFloat(cells[9]) || 0;
          const profit = parseFloat(cells[cells.length - 1]?.replace(/\s+/g, '')) || 0;

          if (entryPrice > 0 && exitPrice > 0) {
            parsedTrades.push({
              id: `mt5_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              symbol,
              direction,
              strategyName: DEFAULT_STRATEGIES[0].name,
              mistakeTag: profit >= 0 ? 'Followed Plan (Clean MSS)' : 'MT5 Imported Loss',
              entryPrice,
              exitPrice,
              stopLoss: sl,
              takeProfit: tp,
              lotSize,
              entryTime: cells[0] || exitTime,
              exitTime,
              pnl: profit,
              duration: 'Imported MT5',
              source: 'MT5 Report Import',
              notes: 'Imported via MT5 Statement Bridge'
            });
          }
        }
      }
    });
    return parsedTrades;
  }

  const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  lines.forEach((line) => {
    const delimiter = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
    const cols = line.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));
    const symIdx = cols.findIndex((c) => {
      const clean = c.toUpperCase().replace(/[^A-Z]/g, '');
      return allowedSymbols.some((s) => clean.includes(s));
    });
    if (symIdx !== -1 && cols.length >= symIdx + 6) {
      const rawSym = cols[symIdx].toUpperCase().replace(/[^A-Z]/g, '');
      const symbol = rawSym.includes('XAU')
        ? 'XAU/USD'
        : rawSym.includes('EUR')
        ? 'EUR/USD'
        : 'DXY';
      const direction = (cols[symIdx + 1] || '').toLowerCase().includes('sell') ? 'Sell' : 'Buy';
      const lotSize = parseFloat(cols[symIdx + 2]) || 0.1;
      const entryPrice = parseFloat(cols[symIdx + 3]) || 0;
      const sl = parseFloat(cols[symIdx + 4]) || 0;
      const tp = parseFloat(cols[symIdx + 5]) || 0;
      const exitPrice = parseFloat(cols[symIdx + 6]) || entryPrice;
      const pnl = parseFloat(cols[cols.length - 1]?.replace(/\s+/g, '')) || 0;

      if (entryPrice > 0) {
        parsedTrades.push({
          id: `mt5_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          symbol,
          direction,
          strategyName: DEFAULT_STRATEGIES[0].name,
          mistakeTag: pnl >= 0 ? 'Followed Plan (Clean MSS)' : 'MT5 Imported Loss',
          entryPrice,
          exitPrice,
          stopLoss: sl,
          takeProfit: tp,
          lotSize,
          entryTime: cols[0] || new Date().toISOString().slice(0, 16).replace('T', ' '),
          exitTime: cols[symIdx + 7] || new Date().toISOString().slice(0, 16).replace('T', ' '),
          pnl,
          duration: 'MT5 Sync',
          source: 'MT5 CSV Import',
          notes: 'Imported from MT5 History'
        });
      }
    }
  });

  return parsedTrades;
}

// ============================================================================
// 6. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [lang, setLang] = useState('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [eatClock, setEatClock] = useState(() => getEthiopiaTimeParts());
  const [toastMessage, setToastMessage] = useState(null);

  // Auth State
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Workspace Persistent Data States
  const [morningReports, setMorningReports] = useState([]);
  const [weeklyReports, setWeeklyReports] = useState([]);
  const [dailyPlans, setDailyPlans] = useState([]);
  const [strategies, setStrategies] = useState(DEFAULT_STRATEGIES);
  const [trades, setTrades] = useState([]);
  const [dailyGoalsList, setDailyGoalsList] = useState([]);
  const [videoRecords, setVideoRecords] = useState([]);

  // Monthly Target Settings State
  const [monthlyTargetConfig, setMonthlyTargetConfig] = useState({
    accountBalance: 10000,
    targetPercent: 8,
    maxDailyLossPct: 2
  });

  // PWA Install & Shareable App Modal State
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const t = TRANSLATIONS[lang];

  const notify = (msg, type = 'info') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Live Ethiopia Time (EAT UTC+3) Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setEatClock(getEthiopiaTimeParts());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Configure Installable Mobile/Desktop PWA Manifest & Capture beforeinstallprompt
  useEffect(() => {
    const svgIcon = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#05070B"/><rect x="24" y="24" width="464" height="464" rx="92" fill="none" stroke="#F59E0B" stroke-width="18"/><path d="M120 340 L215 245 L285 295 L392 165" fill="none" stroke="#F59E0B" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><circle cx="392" cy="165" r="24" fill="#10B981"/></svg>`
    );
    const manifestObj = {
      name: 'BakerFX Pro — Forex Trading Workspace',
      short_name: 'BakerFX Pro',
      description: 'Institutional Day Trading Workspace for XAU/USD, EUR/USD & DXY',
      start_url: window.location.href,
      display: 'standalone',
      background_color: '#05070B',
      theme_color: '#F59E0B',
      icons: [
        {
          src: `data:image/svg+xml;utf8,${svgIcon}`,
          sizes: '512x512',
          type: 'image/svg+xml',
          purpose: 'any maskable'
        }
      ]
    };
    const manifestBlob = new Blob([JSON.stringify(manifestObj)], { type: 'application/json' });
    const manifestUrl = URL.createObjectURL(manifestBlob);
    let linkEl = document.querySelector('link[rel="manifest"]');
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.rel = 'manifest';
      document.head.appendChild(linkEl);
    }
    linkEl.href = manifestUrl;

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      URL.revokeObjectURL(manifestUrl);
    };
  }, []);

  const handleTriggerPWAInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        notify(
          lang === 'en'
            ? 'BakerFX Pro App installed to your device!'
            : 'BakerFX Pro ወደ ስልክዎ/ኮምፒውተርዎ እንደ አፕ ተጭኗል!',
          'success'
        );
      }
      setDeferredPrompt(null);
    } else {
      setInstallModalOpen(true);
    }
  };

  // Initialize Firebase Authentication
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth bootstrap fallback:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  // Firestore Real-Time Collection Synchronization
  useEffect(() => {
    if (!db || !user) return;
    const uid = user.uid;
    const unsubs = [];

    const bindCollection = (colName, setter) => {
      const colRef = collection(db, 'artifacts', appId, 'users', uid, colName);
      const unsub = onSnapshot(
        colRef,
        (snapshot) => {
          const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setter(items);
        },
        (err) => console.warn(`Firestore sync warning (${colName}):`, err)
      );
      unsubs.push(unsub);
    };

    bindCollection('morning_analyses', setMorningReports);
    bindCollection('weekly_analyses', setWeeklyReports);
    bindCollection('daily_plans', setDailyPlans);
    bindCollection('custom_strategies', (items) => {
      if (items.length > 0) setStrategies(items);
    });
    bindCollection('journal_trades', setTrades);
    bindCollection('daily_goals', setDailyGoalsList);
    bindCollection('video_metadata', setVideoRecords);

    const targetDocRef = doc(db, 'artifacts', appId, 'users', uid, 'workspace_settings', 'monthly_target');
    const unsubTarget = onSnapshot(
      targetDocRef,
      (snap) => {
        if (snap.exists()) {
          setMonthlyTargetConfig((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      () => {}
    );
    unsubs.push(unsubTarget);

    return () => unsubs.forEach((u) => u());
  }, [user]);

  // Unified Cloud + Local State Helpers
  const saveRecord = async (colName, dataObj, localSetter) => {
    const payload = {
      ...dataObj,
      updatedAt: Date.now(),
      createdAt: dataObj.createdAt || Date.now()
    };
    if (db && user) {
      try {
        if (dataObj.id) {
          const docRef = doc(db, 'artifacts', appId, 'users', user.uid, colName, dataObj.id);
          await setDoc(docRef, payload, { merge: true });
          return dataObj.id;
        } else {
          const colRef = collection(db, 'artifacts', appId, 'users', user.uid, colName);
          const added = await addDoc(colRef, payload);
          return added.id;
        }
      } catch (err) {
        console.warn('Cloud save fallback to local state:', err);
      }
    }
    const localId = dataObj.id || `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    localSetter((prev) => {
      const exists = prev.some((item) => item.id === localId);
      if (exists) {
        return prev.map((item) => (item.id === localId ? { ...payload, id: localId } : item));
      }
      return [{ ...payload, id: localId }, ...prev];
    });
    return localId;
  };

  const deleteRecord = async (colName, id, localSetter) => {
    if (db && user) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, colName, id));
        return;
      } catch (err) {
        console.warn('Cloud delete fallback:', err);
      }
    }
    localSetter((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveMonthlyTarget = async (newConfig) => {
    setMonthlyTargetConfig(newConfig);
    if (db && user) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'users', user.uid, 'workspace_settings', 'monthly_target'),
          { ...newConfig, updatedAt: Date.now() }
        );
      } catch (err) {
        console.warn('Target sync fallback:', err);
      }
    }
    notify(
      lang === 'en' ? 'Monthly Target updated!' : 'ወርሃዊ ታርጌት (Monthly Target) ተቀምጧል!',
      'success'
    );
  };

  // Authentication Handlers
  const handleGoogleSignIn = async () => {
    if (!auth) {
      setAuthError('Cloud Auth unavailable in standalone offline preview.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setAuthModalOpen(false);
      notify('Signed in with Google OAuth!', 'success');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    if (!auth) {
      setAuthError('Cloud Auth unavailable in standalone offline preview.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, emailInput, passwordInput);
        setAuthModalOpen(false);
        notify('Signed in to your private trading workspace.', 'success');
      } else if (authMode === 'signup') {
        await createUserWithEmailAndPassword(auth, emailInput, passwordInput);
        setAuthModalOpen(false);
        notify('Account created and workspace synced!', 'success');
      } else if (authMode === 'reset') {
        await sendPasswordResetEmail(auth, emailInput);
        notify('Password reset link sent to your email.', 'success');
        setAuthMode('login');
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      await signInAnonymously(auth);
      notify('Signed out of personal account.', 'info');
    }
  };

  // Derived Performance Metrics across the entire workspace
  const analyticsStats = useMemo(() => {
    const total = trades.length;
    const wins = trades.filter((tr) => Number(tr.pnl) > 0);
    const losses = trades.filter((tr) => Number(tr.pnl) < 0);
    const totalProfit = wins.reduce((acc, tr) => acc + Number(tr.pnl), 0);
    const totalLoss = Math.abs(losses.reduce((acc, tr) => acc + Number(tr.pnl), 0));
    const netPnL = totalProfit - totalLoss;
    const winRate = total > 0 ? (wins.length / total) * 100 : 0;
    const lossRate = total > 0 ? (losses.length / total) * 100 : 0;
    const avgWin = wins.length > 0 ? totalProfit / wins.length : 0;
    const avgLoss = losses.length > 0 ? totalLoss / losses.length : 0;
    const avgRR = avgLoss > 0 ? avgWin / avgLoss : wins.length > 0 ? 2.0 : 0;
    const expectancy =
      total > 0 ? (winRate / 100) * avgWin - (lossRate / 100) * avgLoss : 0;

    // Calculate Equity Curve & Max Drawdown
    const chronological = [...trades].sort(
      (a, b) => new Date(a.exitTime || a.createdAt) - new Date(b.exitTime || b.createdAt)
    );
    let cumulative = 0;
    let peak = 0;
    let maxDrawdown = 0;
    const equityCurve = chronological.map((tr, idx) => {
      cumulative += Number(tr.pnl);
      if (cumulative > peak) peak = cumulative;
      const dd = peak - cumulative;
      if (dd > maxDrawdown) maxDrawdown = dd;
      return {
        name: `#${idx + 1} ${tr.symbol}`,
        date: (tr.exitTime || '').slice(0, 10) || `T${idx + 1}`,
        equity: Number(cumulative.toFixed(2)),
        pnl: Number(tr.pnl)
      };
    });

    // Day-of-Week Breakdown (Monday to Friday)
    const dayNamesEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayNamesAm = [
      'እሁድ (Sun)',
      'ሰኞ (Mon)',
      'ማክሰኞ (Tue)',
      'ረቡዕ (Wed)',
      'ሐሙስ (Thu)',
      'አርብ (Fri)',
      'ቅዳሜ (Sat)'
    ];
    const dowMap = [1, 2, 3, 4, 5].map((dayIdx) => ({
      dayIdx,
      dayEn: dayNamesEn[dayIdx],
      dayAm: dayNamesAm[dayIdx],
      wins: 0,
      losses: 0,
      total: 0,
      pnl: 0,
      winRate: 0
    }));

    trades.forEach((tr) => {
      const rawDate = (tr.exitTime || tr.entryTime || '').slice(0, 10);
      const parsed = rawDate ? new Date(`${rawDate}T12:00:00`) : new Date(tr.createdAt || Date.now());
      const dIdx = parsed.getDay();
      const bucket = dowMap.find((b) => b.dayIdx === dIdx);
      if (bucket) {
        const val = Number(tr.pnl) || 0;
        bucket.total += 1;
        bucket.pnl = Number((bucket.pnl + val).toFixed(2));
        if (val > 0) bucket.wins += 1;
        else if (val < 0) bucket.losses += 1;
        bucket.winRate = bucket.total > 0 ? (bucket.wins / bucket.total) * 100 : 0;
      }
    });

    const activeDays = dowMap.filter((d) => d.total > 0);
    const bestWinDay =
      activeDays.length > 0
        ? [...activeDays].sort((a, b) => b.wins - a.wins || b.pnl - a.pnl)[0]
        : null;
    const worstLossDay =
      activeDays.length > 0
        ? [...activeDays].sort((a, b) => b.losses - a.losses || a.pnl - b.pnl)[0]
        : null;

    // Current Month Realized P&L for Monthly Target %
    const currentMonthPrefix = eatClock.isoDate.slice(0, 7);
    const currentMonthTrades = trades.filter((tr) => {
      const dStr = (tr.exitTime || tr.entryTime || '').slice(0, 7);
      return dStr === currentMonthPrefix || !dStr;
    });
    const currentMonthPnL = currentMonthTrades.reduce((acc, tr) => acc + (Number(tr.pnl) || 0), 0);
    const targetDollarAmount =
      (Number(monthlyTargetConfig.accountBalance) * Number(monthlyTargetConfig.targetPercent)) / 100;
    const currentMonthPct =
      Number(monthlyTargetConfig.accountBalance) > 0
        ? (currentMonthPnL / Number(monthlyTargetConfig.accountBalance)) * 100
        : 0;
    const progressPct =
      targetDollarAmount > 0
        ? Math.max(0, Math.min(100, (currentMonthPnL / targetDollarAmount) * 100))
        : 0;
    const remainingDollars = Math.max(0, targetDollarAmount - currentMonthPnL);
    const estWinsNeeded = avgWin > 0 ? Math.ceil(remainingDollars / avgWin) : 0;

    return {
      total,
      winsCount: wins.length,
      lossesCount: losses.length,
      totalProfit,
      totalLoss,
      netPnL,
      winRate,
      lossRate,
      avgWin,
      avgLoss,
      avgRR,
      expectancy,
      maxDrawdown,
      equityCurve,
      dowBreakdown: dowMap,
      bestWinDay,
      worstLossDay,
      currentMonthPnL,
      currentMonthPct,
      targetDollarAmount,
      progressPct,
      remainingDollars,
      estWinsNeeded
    };
  }, [trades, eatClock.isoDate, monthlyTargetConfig]);

  const navItems = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'morning', label: t.nav.morning, icon: Sun },
    { id: 'weekly', label: t.nav.weekly, icon: Calendar },
    { id: 'plan', label: t.nav.plan, icon: ClipboardCheck },
    { id: 'strategy', label: t.nav.strategy, icon: Compass },
    { id: 'journal', label: t.nav.journal, icon: BookOpen },
    { id: 'analytics', label: t.nav.analytics, icon: BarChart3 },
    { id: 'goals', label: t.nav.goals, icon: Target },
    { id: 'coach', label: t.nav.coach, icon: BrainCircuit },
    { id: 'settings', label: t.nav.settings, icon: Settings }
  ];

  const todayMorning = morningReports.find((r) => r.date === eatClock.isoDate) || morningReports[0];
  const todayPlan = dailyPlans.find((p) => p.date === eatClock.isoDate) || dailyPlans[0];
  const todayGoals = dailyGoalsList.find((g) => g.date === eatClock.isoDate) || dailyGoalsList[0];

  return (
    <div className="min-h-screen bg-[#05070B] text-slate-100 flex flex-col md:flex-row font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0F172A] border border-amber-500/40 shadow-2xl shadow-black/80 text-sm animate-fade-in">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-slate-100 font-medium">{toastMessage.msg}</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Institutional Navigation Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-68 bg-[#090D16] border-r border-slate-800/80 flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-700 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <TrendingUp className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
                {t.brand}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 font-semibold">
                  DESK
                </span>
              </h1>
              <p className="text-[11px] text-slate-400">{t.subtitle}</p>
            </div>
          </div>
          <button
            className="md:hidden p-1.5 text-slate-400 hover:text-white"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-amber-500/20 to-amber-500/5 text-amber-400 border border-amber-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 bg-[#070A11]">
          <div className="flex items-center justify-between text-xs mb-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              {user && !user.isAnonymous ? t.cloudConnected : t.localMode}
            </span>
            <span className="text-slate-500 font-mono text-[10px]">
              {user ? user.uid.slice(0, 8) : 'SESSION'}
            </span>
          </div>
          {user && !user.isAnonymous ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-300 truncate font-medium">
                {user.email || user.displayName || 'Verified Trader'}
              </p>
              <button
                onClick={handleSignOut}
                className="w-full py-2 px-3 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs font-medium flex items-center justify-center gap-2 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.signOut}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/10"
            >
              <LogIn className="w-3.5 h-3.5" />
              {t.signIn}
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#080C14]/95 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg bg-slate-800/70 text-slate-200 hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold tracking-wide uppercase">
                <span>{t.instrumentsOnly}</span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">{t.frameworkBadge}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleTriggerPWAInstall}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-semibold transition"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{t.installAppBtn}</span>
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0E1525] border border-slate-800 text-xs">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <div className="leading-tight">
                <span className="text-[10px] text-slate-400 block">{t.ethiopiaTime}</span>
                <span className="font-mono font-semibold text-slate-100">{eatClock.full}</span>
              </div>
            </div>

            <button
              onClick={() => setLang((prev) => (prev === 'en' ? 'am' : 'en'))}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-bold transition shadow-sm"
              title="Switch Language / ቋንቋ ቀይር"
            >
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span>{lang === 'en' ? 'EN • አማርኛ' : 'አማርኛ • EN'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <DashboardModule
              t={t}
              lang={lang}
              eatClock={eatClock}
              todayMorning={todayMorning}
              todayPlan={todayPlan}
              todayGoals={todayGoals}
              analyticsStats={analyticsStats}
              monthlyTargetConfig={monthlyTargetConfig}
              onSaveMonthlyTarget={handleSaveMonthlyTarget}
              videoRecords={videoRecords}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'morning' && (
            <MorningAnalysisModule
              t={t}
              lang={lang}
              eatClock={eatClock}
              reports={morningReports}
              videoRecords={videoRecords}
              onSave={(rec) => saveRecord('morning_analyses', rec, setMorningReports)}
              onDelete={(id) => deleteRecord('morning_analyses', id, setMorningReports)}
              onSaveVideoMeta={(rec) => saveRecord('video_metadata', rec, setVideoRecords)}
              onDeleteVideoMeta={(id) => deleteRecord('video_metadata', id, setVideoRecords)}
              notify={notify}
            />
          )}

          {activeTab === 'weekly' && (
            <WeeklyAnalysisModule
              t={t}
              lang={lang}
              eatClock={eatClock}
              reports={weeklyReports}
              videoRecords={videoRecords}
              onSave={(rec) => saveRecord('weekly_analyses', rec, setWeeklyReports)}
              onDelete={(id) => deleteRecord('weekly_analyses', id, setWeeklyReports)}
              onSaveVideoMeta={(rec) => saveRecord('video_metadata', rec, setVideoRecords)}
              onDeleteVideoMeta={(id) => deleteRecord('video_metadata', id, setVideoRecords)}
              notify={notify}
            />
          )}

          {activeTab === 'plan' && (
            <DailyTradingPlanModule
              t={t}
              lang={lang}
              eatClock={eatClock}
              plans={dailyPlans}
              strategies={strategies}
              onSave={(rec) => saveRecord('daily_plans', rec, setDailyPlans)}
              onDelete={(id) => deleteRecord('daily_plans', id, setDailyPlans)}
              notify={notify}
            />
          )}

          {activeTab === 'strategy' && (
            <MyStrategyModule
              t={t}
              lang={lang}
              strategies={strategies}
              trades={trades}
              onSaveStrategy={(rec) => saveRecord('custom_strategies', rec, setStrategies)}
              onDeleteStrategy={(id) => deleteRecord('custom_strategies', id, setStrategies)}
              notify={notify}
            />
          )}

          {activeTab === 'studio' && (
            <VideoStudioModule
              t={t}
              lang={lang}
              eatClock={eatClock}
              videoRecords={videoRecords}
              morningReports={morningReports}
              weeklyReports={weeklyReports}
              onSaveMeta={(rec) => saveRecord('video_metadata', rec, setVideoRecords)}
              onDeleteMeta={(id) => deleteRecord('video_metadata', id, setVideoRecords)}
              notify={notify}
            />
          )}

          {activeTab === 'journal' && (
            <TradingJournalModule
              t={t}
              lang={lang}
              eatClock={eatClock}
              trades={trades}
              strategies={strategies}
              onSaveTrade={(rec) => saveRecord('journal_trades', rec, setTrades)}
              onDeleteTrade={(id) => deleteRecord('journal_trades', id, setTrades)}
              notify={notify}
            />
          )}

          {activeTab === 'analytics' && (
            <PerformanceAnalyticsModule
              t={t}
              lang={lang}
              analyticsStats={analyticsStats}
              monthlyTargetConfig={monthlyTargetConfig}
              onSaveMonthlyTarget={handleSaveMonthlyTarget}
              trades={trades}
            />
          )}

          {activeTab === 'goals' && (
            <DailyGoalsModule
              t={t}
              lang={lang}
              eatClock={eatClock}
              goalsList={dailyGoalsList}
              onSaveGoal={(rec) => saveRecord('daily_goals', rec, setDailyGoalsList)}
              notify={notify}
            />
          )}

          {activeTab === 'coach' && (
            <AITradingCoachModule
              t={t}
              lang={lang}
              trades={trades}
              strategies={strategies}
              todayPlan={todayPlan}
              todayGoals={todayGoals}
              analyticsStats={analyticsStats}
              notify={notify}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsModule
              t={t}
              lang={lang}
              setLang={setLang}
              user={user}
              setAuthModalOpen={setAuthModalOpen}
              setInstallModalOpen={setInstallModalOpen}
              handleSignOut={handleSignOut}
              morningReports={morningReports}
              weeklyReports={weeklyReports}
              dailyPlans={dailyPlans}
              trades={trades}
              dailyGoalsList={dailyGoalsList}
              notify={notify}
            />
          )}
        </main>
      </div>

      {/* Authentication Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B101B] border border-slate-700/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">
                    {authMode === 'login'
                      ? 'Trader Cloud Sign In'
                      : authMode === 'signup'
                      ? 'Create Trader Account'
                      : 'Reset Account Password'}
                  </h3>
                  <p className="text-xs text-slate-400">Private encrypted workspace sync</p>
                </div>
              </div>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm flex items-center justify-center gap-2.5 transition"
            >
              <UserCheck className="w-4 h-4 text-amber-600" />
              Continue with Google OAuth
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-800" />
              <span className="flex-shrink mx-3 text-xs text-slate-500 uppercase">or email</span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="trader@bakerfx.com"
                    className="w-full bg-[#060911] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {authMode !== 'reset' && (
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Password</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#060911] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition"
              >
                {authLoading
                  ? 'Authenticating...'
                  : authMode === 'login'
                  ? 'Sign In'
                  : authMode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
              </button>
            </form>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
              {authMode === 'login' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className="hover:text-amber-400"
                  >
                    Create new account
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('reset')}
                    className="hover:text-amber-400"
                  >
                    Forgot password?
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="hover:text-amber-400"
                >
                  Back to Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Install Mobile / Desktop PWA App & Shareable Link Modal */}
      {installModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B101B] border border-slate-700/80 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">
                    {lang === 'en'
                      ? 'Install BakerFX Pro as Mobile & Desktop App'
                      : 'BakerFX Pro ወደ ስልክዎ እና ኮምፒውተርዎ እንደ አፕ ይጫኑ'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {lang === 'en'
                      ? 'Full-screen standalone App + Direct Shareable Link'
                      : 'ያለ ብራውዘር ባር ሙሉ ስክሪን አፕ + ቀጥታ መግቢያ ሊንክ'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInstallModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#060911] border border-slate-800 space-y-2">
              <label className="text-[11px] font-semibold text-amber-400 uppercase">
                {lang === 'en'
                  ? 'Direct Workspace App Link (Bookmark or Share)'
                  : 'ቀጥታ የዌብሳይት / አፕ ሊንክ (Link)'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={typeof window !== 'undefined' ? window.location.href : 'https://bakerfx.pro'}
                  className="flex-1 bg-[#0B101B] border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono"
                />
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2500);
                    notify(
                      lang === 'en' ? 'Workspace link copied!' : 'ሊንኩ ተቀድቷል (Copied)!',
                      'success'
                    );
                  }}
                  className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
                >
                  {copiedLink ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedLink ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3.5 rounded-xl bg-[#070A12] border border-slate-800 space-y-1">
                <p className="font-bold text-emerald-400">
                  {lang === 'en'
                    ? '1. Android (Google Chrome):'
                    : '1. አንድሮይድ ስልክ (Google Chrome):'}
                </p>
                <p className="text-slate-400">
                  {lang === 'en'
                    ? 'Tap the 3-dots menu (⋮) in the top right of Chrome → Tap "Add to Home screen" or "Install app". It will appear on your phone home screen like a native app.'
                    : 'Chrome ላይ ከላይ በቀኝ በኩል ያለውን ሶስት ነጥብ (⋮) ይንኩ → "Add to Home screen" ወይም "Install app" የሚለውን ይምረጡ። ስልክዎ ላይ እንደ መደበኛ አፕ ይቀመጣል።'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#070A12] border border-slate-800 space-y-1">
                <p className="font-bold text-amber-400">
                  {lang === 'en' ? '2. iPhone / iPad (Safari):' : '2. አይፎን / iPhone (Safari):'}
                </p>
                <p className="text-slate-400">
                  {lang === 'en'
                    ? 'Tap the Share icon (↑) at the bottom of Safari → Scroll down and tap "Add to Home Screen".'
                    : 'Safari ላይ ከታች ያለውን የ Share ምልክት (↑) ይንኩ → "Add to Home Screen" የሚለውን ይጫኑ።'}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setInstallModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
              >
                {lang === 'en' ? 'Done' : 'ዝጋ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// REUSABLE UPLOADED TRADINGVIEW VIDEO VAULT (GROUPED BY DATE & INSTRUMENT)
// ============================================================================
function UploadedVideoVault({
  t,
  lang,
  eatClock,
  category,
  videoRecords,
  onSaveVideoMeta,
  onDeleteVideoMeta,
  notify
}) {
  const [uploadDate, setUploadDate] = useState(eatClock.isoDate);
  const [uploadInstrument, setUploadInstrument] = useState('XAU/USD');
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [filterInstrument, setFilterInstrument] = useState('ALL');
  const [filterDate, setFilterDate] = useState('ALL');
  const [groupMode, setGroupMode] = useState('date'); // 'date' | 'instrument'

  const [activePlayer, setActivePlayer] = useState(null); // { id, title, date, instrument, url }
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const categoryVideos = useMemo(
    () => videoRecords.filter((v) => v.category === category),
    [videoRecords, category]
  );

  const availableDates = useMemo(() => {
    const set = new Set(categoryVideos.map((v) => v.date).filter(Boolean));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [categoryVideos]);

  const filteredVideos = useMemo(() => {
    return categoryVideos.filter((v) => {
      const matchInst =
        filterInstrument === 'ALL' || (v.instrument || 'XAU/USD') === filterInstrument;
      const matchDate = filterDate === 'ALL' || v.date === filterDate;
      return matchInst && matchDate;
    });
  }, [categoryVideos, filterInstrument, filterDate]);

  const groupedSections = useMemo(() => {
    const map = new Map();
    if (groupMode === 'date') {
      const sorted = [...filteredVideos].sort((a, b) =>
        (b.date || '').localeCompare(a.date || '')
      );
      sorted.forEach((vid) => {
        const key = vid.date || eatClock.isoDate;
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(vid);
      });
      return Array.from(map.entries()).map(([key, items]) => ({
        key,
        heading:
          lang === 'en'
            ? `Date: ${key} (${items.length} ${items.length === 1 ? 'video' : 'videos'})`
            : `ቀን፡ ${key} (${items.length} ቪዲዮ)`,
        items
      }));
    } else {
      const order = ['XAU/USD', 'EUR/USD', 'DXY'];
      order.forEach((inst) => map.set(inst, []));
      filteredVideos.forEach((vid) => {
        const inst = order.includes(vid.instrument) ? vid.instrument : 'XAU/USD';
        map.get(inst).push(vid);
      });
      return Array.from(map.entries())
        .filter(([, items]) => items.length > 0 || filterInstrument !== 'ALL')
        .map(([key, items]) => ({
          key,
          heading:
            lang === 'en'
              ? `Instrument: ${key} (${items.length} ${items.length === 1 ? 'video' : 'videos'})`
              : `ጥንድ፡ ${key} (${items.length} ቪዲዮ)`,
          items
        }));
    }
  }, [filteredVideos, groupMode, lang, eatClock.isoDate, filterInstrument]);

  const handleUploadVideo = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      notify(
        lang === 'en'
          ? 'Please choose a recorded TradingView video file first.'
          : 'እባክዎ መጀመሪያ የTradingView ቪዲዮ ፋይል ይምረጡ።',
        'error'
      );
      return;
    }

    setUploading(true);
    try {
      const vidId = `tv_${category}_${Date.now()}`;
      await saveVideoBlobLocal(vidId, selectedFile);

      const prefix = category === 'daily' ? 'Morning' : 'Weekly';
      const finalTitle =
        uploadTitle.trim() ||
        `${uploadInstrument} ${prefix} Analysis — ${uploadDate}`;

      await onSaveVideoMeta({
        id: vidId,
        title: finalTitle,
        category,
        date: uploadDate || eatClock.isoDate,
        instrument: uploadInstrument,
        uploadedAt: getEthiopiaTimeParts().full,
        fileName: selectedFile.name,
        sizeMB: (selectedFile.size / (1024 * 1024)).toFixed(2)
      });

      setUploadTitle('');
      setSelectedFile(null);
      notify(
        lang === 'en'
          ? `Saved ${uploadInstrument} video under ${uploadDate}!`
          : `${uploadInstrument} ቪዲዮ በ ${uploadDate} ስር ተቀምጧል!`,
        'success'
      );
    } catch (err) {
      notify(
        lang === 'en' ? 'Failed to store video file.' : 'ቪዲዮውን ማስቀመጥ አልተቻለም።',
        'error'
      );
    } finally {
      setUploading(false);
    }
  };

  const handlePlay = async (vid) => {
    const blob = await getVideoBlobLocal(vid.id);
    if (!blob) {
      notify(
        lang === 'en'
          ? 'Video binary is stored locally on the uploading device.'
          : 'የቪዲዮ ፋይሉ በተሰቀለበት መሳሪያ ላይ ተቀምጧል።',
        'info'
      );
      return;
    }
    const url = URL.createObjectURL(blob);
    setActivePlayer({
      id: vid.id,
      title: vid.title,
      date: vid.date,
      instrument: vid.instrument || 'XAU/USD',
      url
    });
  };

  const handleDownload = async (vid) => {
    const blob = await getVideoBlobLocal(vid.id);
    if (!blob) {
      notify(
        lang === 'en' ? 'Video file not found on this device.' : 'የቪዲዮ ፋይሉ በዚህ መሳሪያ ላይ አልተገኘም።',
        'error'
      );
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const ext = vid.fileName?.split('.').pop() || 'mp4';
    a.download = `${vid.date}_${(vid.instrument || 'XAUUSD').replace('/', '')}_${vid.title.replace(
      /[^a-zA-Z0-9_-]/g,
      '_'
    )}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRename = async (vid) => {
    const nextTitle = window.prompt(
      lang === 'en' ? 'Rename video:' : 'የቪዲዮውን ስም ይቀይሩ፡',
      vid.title
    );
    if (nextTitle && nextTitle.trim()) {
      await onSaveVideoMeta({ ...vid, title: nextTitle.trim() });
      notify(lang === 'en' ? 'Video title updated.' : 'የቪዲዮ ስም ተቀይሯል።', 'success');
    }
  };

  const handleDelete = async (id) => {
    await deleteVideoBlobLocal(id);
    await onDeleteVideoMeta(id);
    setConfirmDeleteId(null);
    if (activePlayer?.id === id) setActivePlayer(null);
    notify(lang === 'en' ? 'Video removed.' : 'ቪዲዮው ተሰርዟል።', 'info');
  };

  return (
    <div className="p-5 rounded-2xl bg-[#0B101B] border border-amber-500/30 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
            <Upload className="w-4 h-4" />
            {category === 'daily'
              ? lang === 'en'
                ? 'Morning TradingView Analysis Videos (Tagged by Date & Instrument)'
                : 'የጠዋት TradingView ትንታኔ ቪዲዮዎች (በቀን እና በጥንድ የተለዩ)'
              : lang === 'en'
              ? 'Weekly TradingView Analysis Videos (Tagged by Date & Instrument)'
              : 'ሳምንታዊ TradingView ትንታኔ ቪዲዮዎች (በቀን እና በጥንድ የተለዩ)'}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === 'en'
              ? 'Upload videos recorded on TradingView and organize them by Date (ቀን) and XAU/USD, EUR/USD, or DXY.'
              : 'በTradingView የቀረጹትን ቪዲዮዎች በቀን (Date) እና በXAU/USD፣ EUR/USD ወይም DXY ለይተው ያስቀምጡ።'}
          </p>
        </div>
      </div>

      {/* Upload Form with Date + Instrument Tagging */}
      <form
        onSubmit={handleUploadVideo}
        className="p-4 rounded-xl bg-[#060911] border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="text-[11px] text-slate-400 block mb-1">{t.videoDateLabel}</label>
          <input
            type="date"
            value={uploadDate}
            onChange={(e) => setUploadDate(e.target.value)}
            className="w-full bg-[#0B101B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </div>

        <div>
          <label className="text-[11px] text-slate-400 block mb-1">
            {t.videoInstrumentLabel}
          </label>
          <select
            value={uploadInstrument}
            onChange={(e) => setUploadInstrument(e.target.value)}
            className="w-full bg-[#0B101B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-amber-400 font-bold"
          >
            <option value="XAU/USD">XAU/USD (Gold)</option>
            <option value="EUR/USD">EUR/USD</option>
            <option value="DXY">DXY (Dollar Index)</option>
          </select>
        </div>

        <div>
          <label className="text-[11px] text-slate-400 block mb-1">
            {lang === 'en' ? 'Video Title' : 'የቪዲዮ ርዕስ'}
          </label>
          <input
            type="text"
            value={uploadTitle}
            onChange={(e) => setUploadTitle(e.target.value)}
            placeholder={
              lang === 'en'
                ? 'e.g. XAUUSD Range Box & MSS'
                : 'ለምሳሌ፡ XAUUSD Range Box እና MSS'
            }
            className="w-full bg-[#0B101B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </div>

        <div>
          <label className="text-[11px] text-slate-400 block mb-1">
            {lang === 'en' ? 'Video File (MP4 / WebM / MOV)' : 'የቪዲዮ ፋይል ምረጥ'}
          </label>
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            className="w-full text-[11px] text-slate-300 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:bg-slate-800 file:text-amber-400 file:font-semibold"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
        >
          <Upload className="w-4 h-4" />
          {uploading
            ? lang === 'en'
              ? 'Saving...'
              : 'በማስቀመጥ ላይ...'
            : t.uploadVideoBtn}
        </button>
      </form>

      {/* Filter & Grouping Controls (By Date or By Instrument) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5 text-amber-400" />
            {lang === 'en' ? 'Filter:' : 'ማጣሪያ፡'}
          </span>

          <select
            value={filterInstrument}
            onChange={(e) => setFilterInstrument(e.target.value)}
            className="bg-[#060911] border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-amber-300 font-semibold"
          >
            <option value="ALL">{t.allInstruments}</option>
            <option value="XAU/USD">XAU/USD</option>
            <option value="EUR/USD">EUR/USD</option>
            <option value="DXY">DXY</option>
          </select>

          <select
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="bg-[#060911] border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
          >
            <option value="ALL">{t.allDates}</option>
            {availableDates.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-[#060911] p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setGroupMode('date')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              groupMode === 'date'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            {t.groupByDate}
          </button>
          <button
            type="button"
            onClick={() => setGroupMode('instrument')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              groupMode === 'instrument'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {t.groupByInstrument}
          </button>
        </div>
      </div>

      {/* Active Video Player */}
      {activePlayer && (
        <div className="p-4 rounded-xl bg-[#060911] border border-amber-500/40 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-xs font-bold">
                {activePlayer.instrument}
              </span>
              <span className="text-xs text-slate-400 font-mono">{activePlayer.date}</span>
              <span className="text-xs font-bold text-white">{activePlayer.title}</span>
            </div>
            <button
              onClick={() => setActivePlayer(null)}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              <X className="w-4 h-4" /> {lang === 'en' ? 'Close' : 'ዝጋ'}
            </button>
          </div>
          <video
            src={activePlayer.url}
            controls
            autoPlay
            className="w-full max-h-96 rounded-lg bg-black"
          />
        </div>
      )}

      {/* Grouped Video Sections */}
      {groupedSections.length === 0 ? (
        <div className="p-6 text-center rounded-xl border border-dashed border-slate-800 text-xs text-slate-500">
          {t.noVideosMatch}
        </div>
      ) : (
        <div className="space-y-4">
          {groupedSections.map((sec) => (
            <div
              key={sec.key}
              className="p-4 rounded-xl bg-[#060911] border border-slate-800/90 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-800/70 pb-2">
                <h4 className="text-xs font-bold text-amber-300">{sec.heading}</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sec.items.map((vid) => (
                  <div
                    key={vid.id}
                    className="p-3.5 rounded-xl bg-[#0B101B] border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[11px] font-bold">
                          {vid.instrument || 'XAU/USD'}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">{vid.date}</span>
                        {vid.sizeMB && (
                          <span className="text-[10px] text-slate-500">{vid.sizeMB} MB</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white truncate">{vid.title}</p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handlePlay(vid)}
                        className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                        title={lang === 'en' ? 'Play' : 'አጫውት'}
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDownload(vid)}
                        className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                        title={lang === 'en' ? 'Download' : 'አውርድ'}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleRename(vid)}
                        className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                        title={lang === 'en' ? 'Rename' : 'ስም ቀይር'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeleteId === vid.id ? (
                        <button
                          onClick={() => handleDelete(vid.id)}
                          className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold"
                        >
                          {lang === 'en' ? 'Delete?' : 'አጥፋ?'}
                        </button>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(vid.id)}
                          className="p-2 rounded-lg bg-slate-800 text-slate-500 hover:text-rose-400"
                          title={lang === 'en' ? 'Delete' : 'ሰርዝ'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE 2: AI DAILY MORNING MARKET ANALYSIS + UPLOADED TRADINGVIEW VIDEOS
// ============================================================================
function MorningAnalysisModule({
  t,
  lang,
  eatClock,
  reports,
  videoRecords,
  onSave,
  onDelete,
  onSaveVideoMeta,
  onDeleteVideoMeta,
  notify
}) {
  const [form, setForm] = useState({
    name: '',
    timeframes: 'Daily Bias • 4H Key Levels • 15m/5m MSS',
    entryRules: '',
    lossAvoidanceRules: ''
  });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await onSaveStrategy(form);
    setForm({
      name: '',
      timeframes: 'Daily Bias • 4H Key Levels • 15m/5m MSS',
      entryRules: '',
      lossAvoidanceRules: ''
    });
    notify(
      lang === 'en' ? 'Custom Strategy saved!' : 'አዲሱ ስትራቴጂ ወደ መዝገብዎ ተጨምሯል!',
      'success'
    );
  };

  const strategyAnalytics = useMemo(() => {
    return strategies.map((st, idx) => {
      const matchedTrades = trades.filter(
        (tr) =>
          tr.strategyName === st.name ||
          (idx === 0 && (!tr.strategyName || tr.strategyName === ''))
      );
      const wins = matchedTrades.filter((tr) => Number(tr.pnl) > 0);
      const losses = matchedTrades.filter((tr) => Number(tr.pnl) < 0);
      const netPnl = matchedTrades.reduce((acc, tr) => acc + (Number(tr.pnl) || 0), 0);
      const winRate =
        matchedTrades.length > 0 ? (wins.length / matchedTrades.length) * 100 : 0;

      const lossTags = {};
      losses.forEach((l) => {
        const tag = l.mistakeTag || l.notes || 'Early Entry / Unconfirmed MSS';
        lossTags[tag] = (lossTags[tag] || 0) + 1;
      });
      const topLossReason =
        Object.entries(lossTags).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

      return {
        ...st,
        totalTrades: matchedTrades.length,
        winsCount: wins.length,
        lossesCount: losses.length,
        winRate,
        netPnl,
        topLossReason
      };
    });
  }, [strategies, trades]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-amber-400" />
          {t.strategyTitle}
        </h2>
        <p className="text-xs text-slate-400">{t.strategySub}</p>
      </div>

      <form
        onSubmit={handleSave}
        className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-4"
      >
        <h3 className="text-sm font-bold text-amber-400">
          {lang === 'en' ? '+ Add Your Custom Trading Strategy' : '+ የራስዎን ስትራቴጂ ያስገቡ'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">{t.strategyName}</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={
                lang === 'en'
                  ? 'e.g. London Range Box Sweep + 5m MSS'
                  : 'ለምሳሌ፡ London Range Box Sweep + 5m MSS'
              }
              className="w-full bg-[#060911] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">{t.strategyTimeframes}</label>
            <input
              type="text"
              value={form.timeframes}
              onChange={(e) => setForm({ ...form, timeframes: e.target.value })}
              className="w-full bg-[#060911] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">{t.strategyEntryRules}</label>
            <textarea
              rows={2}
              value={form.entryRules}
              onChange={(e) => setForm({ ...form, entryRules: e.target.value })}
              placeholder={
                lang === 'en'
                  ? 'Exact entry triggers (Liquidity sweep, MSS confirmation, DXY alignment)...'
                  : 'ትሬድ ውስጥ ለመግባት መሟላት ያለባቸው ህጎች...'
              }
              className="w-full bg-[#060911] border border-slate-800 rounded-xl p-3 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">{t.strategyLossAvoidance}</label>
            <textarea
              rows={2}
              value={form.lossAvoidanceRules}
              onChange={(e) => setForm({ ...form, lossAvoidanceRules: e.target.value })}
              placeholder={
                lang === 'en'
                  ? 'Conditions where you MUST NOT enter (choppy range, news spike)...'
                  : 'ኪሳራን ለመቀነስ መራቅ ያለብዎት ሁኔታዎች...'
              }
              className="w-full bg-[#060911] border border-slate-800 rounded-xl p-3 text-xs text-white"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {t.addStrategyBtn}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {strategyAnalytics.map((st) => (
          <div
            key={st.id}
            className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/90 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-base font-bold text-white">{st.name}</h4>
                  <p className="text-[11px] text-amber-400 font-medium">{st.timeframes}</p>
                </div>
                {st.id !== 'default_mtf_mss' && (
                  <button
                    onClick={() => onDeleteStrategy(st.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                  <span className="text-[10px] text-emerald-300 block">{t.totalWins}</span>
                  <strong className="text-lg font-mono text-emerald-400">{st.winsCount}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25">
                  <span className="text-[10px] text-rose-300 block">{t.totalLosses}</span>
                  <strong className="text-lg font-mono text-rose-400">{st.lossesCount}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[#060911] border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Win Rate</span>
                  <strong className="text-lg font-mono text-white">{st.winRate.toFixed(0)}%</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[#060911] border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Net P&L</span>
                  <strong
                    className={`text-sm font-mono ${
                      st.netPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {st.netPnl >= 0 ? '+' : ''}${st.netPnl.toFixed(1)}
                  </strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#060911] border border-slate-800 text-xs text-slate-300 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 block">
                  {t.strategyEntryRules}:
                </span>
                <p>{st.entryRules || '—'}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/25 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-rose-300 font-bold">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{t.lossReductionTitle}</span>
              </div>
              {st.lossesCount > 0 ? (
                <p className="text-slate-300 leading-relaxed">
                  {lang === 'en'
                    ? `Detected ${st.lossesCount} losing trade(s). Primary loss trigger: "${st.topLossReason}". Action: Strictly enforce "${st.lossAvoidanceRules}" and wait for candle body MSS confirmation before risking capital.`
                    : `በዚህ ስትራቴጂ ${st.lossesCount} Loss ተመዝግቧል። ዋናው የኪሳራ ምክንያት፡ "${st.topLossReason}"። መፍትሄ፡ "${st.lossAvoidanceRules}" የሚለውን ህግ በጥብቅ ይከተሉ እና ሙሉ MSS መረጋገጡን ሳያዩ አይግቡ።`}
                </p>
              ) : (
                <p className="text-slate-400">
                  {lang === 'en'
                    ? `Loss Prevention Protocol: ${st.lossAvoidanceRules}`
                    : `ኪሳራን መቀነሻ መመሪያ፡ ${st.lossAvoidanceRules}`}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 5: VIDEO RECORDING STUDIO
// ============================================================================
function VideoStudioModule({
  t,
  lang,
  eatClock,
  videoRecords,
  morningReports,
  weeklyReports,
  onSaveMeta,
  onDeleteMeta,
  notify
}) {
  const [captureMode, setCaptureMode] = useState('screen_cam_mic');
  const [category, setCategory] = useState('daily');
  const [linkedAnalysisId, setLinkedAnalysisId] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [recordingState, setRecordingState] = useState('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [previewUrl, setPreviewUrl] = useState('');
  const [playingVideoId, setPlayingVideoId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const liveVideoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const activeStreamsRef = useRef([]);
  const canvasLoopRef = useRef(null);

  useEffect(() => {
    let interval = null;
    if (recordingState === 'recording') {
      interval = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [recordingState]);

  const stopAllStreams = () => {
    if (canvasLoopRef.current) {
      cancelAnimationFrame(canvasLoopRef.current);
      canvasLoopRef.current = null;
    }
    activeStreamsRef.current.forEach((stream) => {
      stream.getTracks().forEach((tr) => tr.stop());
    });
    activeStreamsRef.current = [];
  };

  const handleStartRecording = async () => {
    try {
      chunksRef.current = [];
      setPreviewUrl('');
      setPlayingVideoId(null);

      let finalStream = null;

      if (captureMode === 'mic_only') {
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        activeStreamsRef.current = [micStream];
        finalStream = micStream;
      } else if (captureMode === 'cam_mic') {
        const camStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        activeStreamsRef.current = [camStream];
        finalStream = camStream;
      } else if (captureMode === 'screen_mic') {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        activeStreamsRef.current = [screenStream, micStream];
        finalStream = new MediaStream([
          ...screenStream.getVideoTracks(),
          ...micStream.getAudioTracks(),
          ...screenStream.getAudioTracks()
        ]);
      } else {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        const camStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240 },
          audio: true
        });
        activeStreamsRef.current = [screenStream, camStream];

        const screenVideo = document.createElement('video');
        screenVideo.srcObject = screenStream;
        screenVideo.muted = true;
        await screenVideo.play();

        const camVideo = document.createElement('video');
        camVideo.srcObject = camStream;
        camVideo.muted = true;
        await camVideo.play();

        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');

        const drawFrame = () => {
          ctx.drawImage(screenVideo, 0, 0, canvas.width, canvas.height);
          const pipW = 240;
          const pipH = 150;
          const pad = 20;
          ctx.save();
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 4;
          ctx.strokeRect(canvas.width - pipW - pad, canvas.height - pipH - pad, pipW, pipH);
          ctx.drawImage(camVideo, canvas.width - pipW - pad, canvas.height - pipH - pad, pipW, pipH);
          ctx.restore();
          canvasLoopRef.current = requestAnimationFrame(drawFrame);
        };
        drawFrame();

        const canvasStream = canvas.captureStream(30);
        finalStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...camStream.getAudioTracks(),
          ...screenStream.getAudioTracks()
        ]);
      }

      if (liveVideoRef.current && captureMode !== 'mic_only') {
        liveVideoRef.current.srcObject = finalStream;
        liveVideoRef.current.muted = true;
        await liveVideoRef.current.play();
      }

      const recorder = new MediaRecorder(finalStream, {
        mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm'
      });

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
        stopAllStreams();

        const vidId = `vid_${Date.now()}`;
        await saveVideoBlobLocal(vidId, blob);

        const defaultTitle =
          videoTitle.trim() ||
          `${category === 'daily' ? 'Daily Morning Analysis' : 'Weekly Market Analysis'} — ${
            eatClock.isoDate
          }`;

        await onSaveMeta({
          id: vidId,
          title: defaultTitle,
          category,
          date: eatClock.isoDate,
          recordedAt: eatClock.full,
          linkedAnalysisId: linkedAnalysisId || 'General Session',
          durationSec: elapsedSec,
          sizeMB: (blob.size / (1024 * 1024)).toFixed(2)
        });

        setElapsedSec(0);
        setRecordingState('idle');
        notify(
          lang === 'en'
            ? 'Analysis video saved automatically!'
            : 'የትንታኔ ቪዲዮው በራስ-ሰር ተቀምጧል!',
          'success'
        );
      };

      mediaRecorderRef.current = recorder;
      recorder.start(1000);
      setRecordingState('recording');
    } catch (err) {
      notify(
        'Camera/Screen permission denied or unavailable in this browser window.',
        'error'
      );
      stopAllStreams();
      setRecordingState('idle');
    }
  };

  const handlePauseResume = () => {
    if (!mediaRecorderRef.current) return;
    if (recordingState === 'recording') {
      mediaRecorderRef.current.pause();
      setRecordingState('paused');
    } else if (recordingState === 'paused') {
      mediaRecorderRef.current.resume();
      setRecordingState('recording');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && recordingState !== 'idle') {
      mediaRecorderRef.current.stop();
    }
  };

  const handlePlaySavedVideo = async (vid) => {
    const blob = await getVideoBlobLocal(vid.id);
    if (!blob) {
      notify('Video file stored on another device.', 'info');
      return;
    }
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    setPlayingVideoId(vid.id);
  };

  const handleDownloadSavedVideo = async (vid) => {
    const blob = await getVideoBlobLocal(vid.id);
    if (!blob) {
      notify('Video blob not found in local IndexedDB cache.', 'error');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${vid.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.webm`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRenameVideo = async (vid) => {
    const newName = window.prompt(
      lang === 'en' ? 'Enter new video title:' : 'አዲስ የቪዲዮ ስም ያስገቡ፡',
      vid.title
    );
    if (newName && newName.trim()) {
      await onSaveMeta({ ...vid, title: newName.trim() });
      notify(lang === 'en' ? 'Video renamed.' : 'የቪዲዮ ስም ተቀይሯል።', 'success');
    }
  };

  const handleConfirmedDelete = async (id) => {
    await deleteVideoBlobLocal(id);
    await onDeleteMeta(id);
    setConfirmDeleteId(null);
    notify(lang === 'en' ? 'Video deleted.' : 'ቪዲዮው ተሰርዟል።', 'info');
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const dailyVideos = videoRecords.filter((v) => v.category === 'daily');
  const weeklyVideos = videoRecords.filter((v) => v.category === 'weekly');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Video className="w-5 h-5 text-amber-400" />
          {t.nav.studio}
        </h2>
        <p className="text-xs text-slate-400">
          {lang === 'en'
            ? 'Record Screen + Webcam + Microphone • Link directly to Morning or Weekly Market Analysis'
            : 'ስክሪን + ካሜራ + ድምጽ ይቅረጹ • ከጠዋት ወይም ሳምንታዊ ትንታኔ ጋር ያያይዙ'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-4">
          <h3 className="text-sm font-bold text-white">
            {lang === 'en' ? '1. Studio Configuration' : '1. የቀረጻ ቅንብር'}
          </h3>

          <div>
            <label className="text-xs text-slate-400 block mb-1">
              {lang === 'en' ? 'Recording Mode' : 'የቀረጻ አይነት'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'screen_cam_mic', label: 'Screen + Cam + Mic', icon: Monitor },
                { id: 'screen_mic', label: 'Screen + Voice', icon: Monitor },
                { id: 'cam_mic', label: 'Webcam + Voice', icon: Camera },
                { id: 'mic_only', label: 'Voice Only', icon: Mic }
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCaptureMode(m.id)}
                    className={`p-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition ${
                      captureMode === m.id
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-[#060911] border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">
              {lang === 'en' ? 'Video Category' : 'የቪዲዮ ምድብ'}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#060911] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="daily">{t.dailyVideoCat}</option>
              <option value="weekly">{t.weeklyVideoCat}</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">
              {lang === 'en'
                ? 'Link to Corresponding Market Analysis'
                : 'ከገበያ ትንታኔ ጋር አያይዝ'}
            </label>
            <select
              value={linkedAnalysisId}
              onChange={(e) => setLinkedAnalysisId(e.target.value)}
              className="w-full bg-[#060911] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="">-- Select Analysis Report ({eatClock.isoDate}) --</option>
              {category === 'daily'
                ? morningReports.map((r) => (
                    <option key={r.id} value={r.date}>
                      Morning Analysis: {r.date} (XAU: {r.xauBias})
                    </option>
                  ))
                : weeklyReports.map((r) => (
                    <option key={r.id} value={r.weekLabel}>
                      Weekly Analysis: {r.weekLabel}
                    </option>
                  ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">
              {lang === 'en' ? 'Video Title (Optional)' : 'የቪዲዮ ርዕስ'}
            </label>
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder={`e.g. XAUUSD London Session Breakdown ${eatClock.isoDate}`}
              className="w-full bg-[#060911] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="pt-2 flex flex-wrap gap-2">
            {recordingState === 'idle' ? (
              <button
                onClick={handleStartRecording}
                className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20 transition"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                {t.startRec}
              </button>
            ) : (
              <>
                <button
                  onClick={handlePauseResume}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  {recordingState === 'recording' ? (
                    <>
                      <Pause className="w-4 h-4" /> {t.pauseRec}
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" /> {t.resumeRec}
                    </>
                  )}
                </button>
                <button
                  onClick={handleStopRecording}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Square className="w-4 h-4" /> {t.stopRec}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-2">
              {recordingState !== 'idle' ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  LIVE RECORDING • {formatTimer(elapsedSec)}
                </>
              ) : playingVideoId ? (
                'PLAYING SAVED ANALYSIS VIDEO'
              ) : (
                'STUDIO MONITOR & PREVIEW'
              )}
            </span>
            <span className="text-[11px] text-slate-400">
              {lang === 'en'
                ? 'Protected Vault — Manual Delete Only'
                : 'ያለ ፈቃድዎ አይሰረዝም'}
            </span>
          </div>

          <div className="relative aspect-video bg-[#04060A] rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center">
            {recordingState !== 'idle' ? (
              <video ref={liveVideoRef} className="w-full h-full object-contain" playsInline />
            ) : previewUrl ? (
              <video src={previewUrl} controls autoPlay className="w-full h-full object-contain" />
            ) : (
              <div className="text-center space-y-2 p-6">
                <Video className="w-10 h-10 text-slate-700 mx-auto" />
                <p className="text-xs text-slate-400">
                  {lang === 'en'
                    ? 'Select your capture mode and press Start Recording.'
                    : 'የቀረጻ አይነት መርጠው "ቀረጻ ጀምር" የሚለውን ይጫኑ።'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <UploadedVideoVault
        t={t}
        lang={lang}
        eatClock={eatClock}
        category="daily"
        videoRecords={videoRecords}
        onSaveVideoMeta={onSaveVideoMeta}
        onDeleteVideoMeta={onDeleteVideoMeta}
        notify={notify}
      />

      <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-white">{t.dowTitle}</h3>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
              {t.bestWinDay}:{' '}
              {analyticsStats.bestWinDay
                ? lang === 'en'
                  ? `${analyticsStats.bestWinDay.dayEn} (${analyticsStats.bestWinDay.wins}W)`
                  : `${analyticsStats.bestWinDay.dayAm} (${analyticsStats.bestWinDay.wins}W)`
                : '—'}
            </span>
            <span className="px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 font-semibold">
              {t.worstLossDay}:{' '}
              {analyticsStats.worstLossDay
                ? lang === 'en'
                  ? `${analyticsStats.worstLossDay.dayEn} (${analyticsStats.worstLossDay.losses}L)`
                  : `${analyticsStats.worstLossDay.dayAm} (${analyticsStats.worstLossDay.losses}L)`
                : '—'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 px-3">{lang === 'en' ? 'Day' : 'ቀን'}</th>
                  <th className="py-2 px-3 text-emerald-400">Wins</th>
                  <th className="py-2 px-3 text-rose-400">Losses</th>
                  <th className="py-2 px-3">Win %</th>
                  <th className="py-2 px-3">Net P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {analyticsStats.dowBreakdown.map((d) => (
                  <tr key={d.dayIdx} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-semibold text-white">
                      {lang === 'en' ? d.dayEn : d.dayAm}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-emerald-400">{d.wins}</td>
                    <td className="py-2.5 px-3 font-mono text-rose-400">{d.losses}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-300">
                      {d.winRate.toFixed(0)}%
                    </td>
                    <td
                      className={`py-2.5 px-3 font-mono font-bold ${
                        d.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {d.pnl >= 0 ? '+' : ''}${d.pnl.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsStats.dowBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis
                  dataKey={lang === 'en' ? 'dayEn' : 'dayAm'}
                  stroke="#64748B"
                  fontSize={11}
                />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="pnl" radius={[6, 6, 0, 0]}>
                  {analyticsStats.dowBreakdown.map((entry, index) => (
                    <Cell
                      key={`dow-${index}`}
                      fill={entry.pnl >= 0 ? '#10B981' : '#F43F5E'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Target Configuration & Instrument Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-4">
          <h3 className="text-sm font-bold text-amber-400">{t.monthlyTargetTitle}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">{t.accountBalance}</label>
              <input
                type="number"
                value={balInput}
                onChange={(e) => setBalInput(Number(e.target.value))}
                className="w-full bg-[#060911] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">{t.monthlyTargetPct}</label>
              <input
                type="number"
                step="0.5"
                value={pctInput}
                onChange={(e) => setPctInput(Number(e.target.value))}
                className="w-full bg-[#060911] border border-slate-800 rounded-xl px-3 py-2 text-xs text-amber-400 font-bold"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() =>
                  onSaveMonthlyTarget({
                    ...monthlyTargetConfig,
                    accountBalance: balInput,
                    targetPercent: pctInput
                  })
                }
                className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs"
              >
                {lang === 'en' ? 'Update Target %' : 'ታርጌት አስቀምጥ'}
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#060911] border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">{t.realizedMonthPnl}:</span>
              <span className="font-bold text-emerald-400">
                ${analyticsStats.currentMonthPnL.toFixed(2)} ({analyticsStats.currentMonthPct.toFixed(2)}%)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{t.remainingToTarget}:</span>
              <span className="font-bold text-white">
                ${analyticsStats.remainingDollars.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-3">
          <h3 className="text-sm font-bold text-white">
            {lang === 'en' ? 'Instrument Breakdown' : 'የገበያዎች አፈጻጸም (Instrument Breakdown)'}
          </h3>
          <div className="space-y-3">
            {bySymbol.map((item) => (
              <div
                key={item.symbol}
                className="p-3.5 rounded-xl bg-[#060911] border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-white">{item.symbol}</p>
                  <p className="text-xs text-slate-400">
                    {item.trades} Trades • Win Rate: {item.winRate}%
                  </p>
                </div>
                <span
                  className={`font-mono font-bold text-sm ${
                    item.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {item.pnl >= 0 ? '+' : ''}${item.pnl.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 3: WEEKLY MARKET ANALYSIS + UPLOADED TRADINGVIEW VIDEOS
// ============================================================================
function WeeklyAnalysisModule({
  t,
  lang,
  eatClock,
  reports,
  videoRecords,
  onSave,
  onDelete,
  onSaveVideoMeta,
  onDeleteVideoMeta,
  notify
}) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [coachReport, setCoachReport] = useState('');

  const handleRunAudit = async (customPrompt = '') => {
    setLoading(true);
    try {
      const systemInstruction = `You are an Institutional Trading Performance Coach & Risk Psychologist for a Day Trader focusing ONLY on XAU/USD, EUR/USD, and DXY.
CRITICAL RULES:
1. Explicitly separate your output into TWO clearly labeled parts:
   - PART A: VERIFIED JOURNAL & PLAN FACTS (Cite exact numbers from the user's logged trades, win rate, strategy wins/losses, day-of-week stats, and plan).
   - PART B: COACHING DIAGNOSIS & ACTIONABLE RECOMMENDATIONS (Identify repeated mistakes, emotional trading patterns, plan deviations, and concrete ways to cut losses).
2. Provide the response in ${
        lang === 'am'
          ? 'AMHARIC (አማርኛ) with English Forex technical terms (MSS, Range Box, Liquidity, Drawdown, R:R)'
          : 'ENGLISH (with concise Amharic summary)'
      }.
3. NEVER use Order Blocks or Fibonacci.`;

      const contextSummary = `
Total Trades: ${analyticsStats.total} | Win Rate: ${analyticsStats.winRate.toFixed(1)}% | Net P&L: $${analyticsStats.netPnL.toFixed(2)} | Expectancy: $${analyticsStats.expectancy.toFixed(2)} | Max Drawdown: $${analyticsStats.maxDrawdown.toFixed(2)}
Best Winning Day: ${analyticsStats.bestWinDay ? `${analyticsStats.bestWinDay.dayEn} (${analyticsStats.bestWinDay.wins}W)` : 'N/A'}
Worst Losing Day: ${analyticsStats.worstLossDay ? `${analyticsStats.worstLossDay.dayEn} (${analyticsStats.worstLossDay.losses}L)` : 'N/A'}
Strategies Defined: ${JSON.stringify(strategies)}
Today's Plan: ${todayPlan ? JSON.stringify(todayPlan) : 'No plan logged today'}
Today's Goals & Evening Review: ${todayGoals ? JSON.stringify(todayGoals) : 'No goals logged today'}
Recent Trades (up to 15): ${JSON.stringify(trades.slice(0, 15))}
Trader Question: ${
        customPrompt ||
        question ||
        'Audit my trading history, strategy losses, and best/worst days, and give concrete steps to cut losses.'
      }`;

      const { text } = await callGeminiAI({
        prompt: contextSummary,
        systemInstruction,
        useSearch: false
      });
      setCoachReport(text);
    } catch (err) {
      notify('AI Coach request failed. Please retry.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-amber-400" />
            {t.coachTitle}
          </h2>
          <p className="text-xs text-slate-400">{t.coachSub}</p>
        </div>

        <button
          onClick={() => handleRunAudit()}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs flex items-center gap-2 transition"
        >
          <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading
            ? lang === 'en'
              ? 'Auditing Journal...'
              : 'ግምገማ በመስራት ላይ...'
            : t.askCoach}
        </button>
      </div>

      <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.coachInputPlaceholder}
            className="flex-1 bg-[#060911] border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
          />
          <button
            onClick={() => handleRunAudit(question)}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold text-xs border border-slate-700"
          >
            {lang === 'en' ? 'Ask Coach' : 'አሰልጣኙን ጠይቅ'}
          </button>
        </div>
      </div>

      <UploadedVideoVault
        t={t}
        lang={lang}
        eatClock={eatClock}
        category="weekly"
        videoRecords={videoRecords}
        onSaveVideoMeta={onSaveVideoMeta}
        onDeleteVideoMeta={onDeleteVideoMeta}
        notify={notify}
      />

      <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 10: SETTINGS, APP INSTALL & CLOUD BACKUP
// ============================================================================
function SettingsModule({
  t,
  lang,
  setLang,
  user,
  setAuthModalOpen,
  setInstallModalOpen,
  handleSignOut,
  morningReports,
  weeklyReports,
  dailyPlans,
  trades,
  dailyGoalsList,
  notify
}) {
  const handleExportFullBackup = () => {
    const backup = {
      exportedAt: getEthiopiaTimeParts().full,
      workspace: 'BakerFX Pro',
      morningReports,
      weeklyReports,
      dailyPlans,
      trades,
      dailyGoalsList
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BakerFX_Full_Workspace_Backup_${getEthiopiaTimeParts().isoDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(
      lang === 'en'
        ? 'Complete workspace JSON backup downloaded!'
        : 'የስራ ቦታው ሙሉ Backup ፋይል ወርዷል!',
      'success'
    );
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-amber-400" />
          {t.nav.settings}
        </h2>
        <p className="text-xs text-slate-400">
          {lang === 'en'
            ? 'Authentication, Mobile App Install, Bilingual Preferences & Cloud Data Recovery'
            : 'የአካውንት ደህንነት፣ ወደ ስልክ አፕ መቀየሪያ፣ ቋንቋ እና የመረጃ Backup'}
        </p>
      </div>

      {/* Install Mobile App Card */}
      <div className="p-5 rounded-2xl bg-[#0B101B] border border-emerald-500/30 space-y-3">
        <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
          <Smartphone className="w-4 h-4" />
          {lang === 'en'
            ? 'Install as Mobile / Desktop App & Share Link'
            : 'ወደ ስልክዎ/ኮምፒውተርዎ እንደ አፕ ይጫኑ እና ሊንክ ያግኙ'}
        </h3>
        <p className="text-xs text-slate-300">
          {lang === 'en'
            ? 'Install BakerFX Pro directly onto your Android or iPhone home screen so it opens like a dedicated trading app, or copy your direct workspace link.'
            : 'ይህንን ዌብሳይት በቀጥታ ስልክዎ ላይ እንደ አፕ (App) መጫን ወይም ቀጥታ ሊንኩን ኮፒ አድርገው መጠቀም ይችላሉ።'}
        </p>
        <button
          onClick={() => setInstallModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs"
        >
          {t.installAppBtn}
        </button>
      </div>

      <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-4">
        <h3 className="text-sm font-bold text-white">
          {lang === 'en' ? '1. Language & Localization' : '1. የቋንቋ ምርጫ (English / አማርኛ)'}
        </h3>
        <div className="flex gap-3">
          <button
            onClick={() => setLang('en')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
              lang === 'en'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#060911] border-slate-800 text-slate-400'
            }`}
          >
            English (Institutional)
          </button>
          <button
            onClick={() => setLang('am')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border ${
              lang === 'am'
                ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                : 'bg-[#060911] border-slate-800 text-slate-400'
            }`}
          >
            አማርኛ (Amharic + English Terms)
          </button>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-4">
        <h3 className="text-sm font-bold text-white">
          {lang === 'en'
            ? '2. Private Cloud Account & Security'
            : '2. የግል Cloud አካውንት እና ደህንነት'}
        </h3>
        <p className="text-xs text-slate-400">
          {lang === 'en'
            ? 'Your data is isolated per authenticated user ID. Google OAuth and MetaTrader master passwords are never stored.'
            : 'መረጃዎ በእርስዎ የግል አካውንት ብቻ የተጠበቀ ነው። የ Google ወይም የ MT5 ዋና የይለፍ ቃል በፍጹም አይቀመጥም።'}
        </p>
        {user && !user.isAnonymous ? (
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#060911] border border-slate-800">
            <span className="text-xs text-emerald-400 font-medium">
              Connected: {user.email || user.uid}
            </span>
            <button
              onClick={handleSignOut}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200"
            >
              {t.signOut}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold text-xs"
          >
            {t.signIn}
          </button>
        )}
      </div>

      <div className="p-5 rounded-2xl bg-[#0B101B] border border-slate-800/80 space-y-3">
        <h3 className="text-sm font-bold text-white">
          {lang === 'en' ? '3. Cloud Backup & Recovery' : '3. የመረጃ ቅጂ (Backup & Recovery)'}
        </h3>
        <p className="text-xs text-slate-400">
          {lang === 'en'
            ? 'Download a complete JSON snapshot of your Morning Analyses, Weekly Reports, Trading Plans, Journal Trades, and Daily Goals.'
            : 'ሁሉንም የጠዋት እና ሳምንታዊ ትንታኔዎችዎን፣ እቅዶችዎን እና የግብይት መዝገብዎን በ JSON ፋይል ያውርዱ።'}
        </p>
        <button
          onClick={handleExportFullBackup}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 font-semibold text-xs flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {lang === 'en' ? 'Download Full Workspace Backup (.json)' : 'ሙሉ Backup አውርድ (.json)'}
        </button>
      </div>
    </div>
  );
}

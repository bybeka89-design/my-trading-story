* { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, sans-serif; }
body { background: #0b1324; color: #f1f5f9; line-height: 1.5; }
.topbar { background: #111c35; padding: 16px 24px; border-bottom: 1px solid #1e293b; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
.brand { display: flex; align-items: center; gap: 12px; }
.badge { background: #facc15; color: #0f172a; font-weight: 700; padding: 4px 10px; border-radius: 6px; font-size: 12px; }
.brand h1 { font-size: 20px; color: #ffffff; }
.tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.tab-btn { background: #1e293b; color: #cbd5e1; border: none; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; transition: 0.2s; }
.tab-btn.active, .tab-btn:hover { background: #facc15; color: #0f172a; }
.container { max-width: 1100px; margin: 24px auto; padding: 0 16px; }
.tab-content { display: none; }
.tab-content.active { display: block; }
.card { background: #13203c; border: 1px solid #233554; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
h2 { color: #facc15; margin-bottom: 16px; font-size: 19px; }
h3 { color: #e2e8f0; margin-bottom: 12px; font-size: 16px; }
.sub-title { margin-top: 20px; margin-bottom: 10px; color: #94a3b8; font-size: 14px; border-top: 1px solid #233554; padding-top: 12px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #cbd5e1; margin-bottom: 12px; }
input, select, textarea { background: #0b1324; border: 1px solid #334155; color: #ffffff; padding: 10px; border-radius: 8px; font-size: 14px; }
input:focus, select:focus, textarea:focus { outline: none; border-color: #facc15; }
.btn-gold { background: #facc15; color: #0f172a; border: none; padding: 11px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; width: 100%; margin-top: 6px; }
.btn-blue { background: #38bdf8; color: #0f172a; border: none; padding: 11px 18px; border-radius: 8px; font-weight: 700; cursor: pointer; width: 100%; margin-top: 6px; }
.item-box { background: #0b1324; border: 1px solid #233554; border-left: 4px solid #facc15; padding: 12px; border-radius: 8px; margin-bottom: 10px; font-size: 14px; }
.tv-link { display: inline-block; margin-top: 8px; background: #1e293b; color: #facc15; padding: 6px 12px; border-radius: 6px; text-decoration: none; font-weight: 600; }
.tv-link:hover { background: #334155; }
.del-btn { float: right; background: #ef4444; color: #fff; border: none; padding: 3px 8px; border-radius: 4px; cursor: pointer; font-size: 12px; }

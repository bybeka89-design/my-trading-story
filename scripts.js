'use strict';
const KEY='mts_v1',$=s=>document.querySelector(s);
const def=()=>({lang:'en',set:{title:'My Trading Story',dep:1000,risk:10},trades:[],checks:[],cash:[],logs:{morning:[],weekly:[],plan:[],strategy:[],goals:[],review:[],links:[]}});
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d){const b=def();return{...b,...d,set:{...b.set,...d.set},logs:{...b.logs,...d.logs}}}}catch(e){}return def()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load(),tab='dashboard',cl={s1:null,s2:null,s3:null,s4:null,reward:'2',out:null},cm=new Date(),rec=null,chunks=[],recUrl=null,recOn=false;
const T={
dashboard:['Dashboard','ዳሽቦርድ'],journal:['Trading Journal','የንግድ ማስታወሻ'],checklist:['Strategy Checklist','የስትራቴጂ ቼክሊስት'],strategy:['Strategy Plan','የስትራቴጂ ዕቅድ'],morning:['Morning Analysis','የጠዋት ትንተና'],weekly:['Weekly Analysis','ሳምንታዊ ትንተና'],plan:['Daily Plan','የቀን ዕቅድ'],goals:['Goals & Review','ግቦች እና ግምገማ'],video:['Video Studio','ቪዲዮ ስቱዲዮ'],performance:['Performance','አፈጻጸም'],bot:['AI Bot','AI ቦት'],settings:['Settings','ቅንብሮች'],
stitle:['My Trading Story Strategy Plan','የ«My Trading Story» የስትራቴጂ ዕቅድ'],hg:['Morning Goals','የጠዋት ግቦች'],hr:['End-of-Day Review','የቀኑ መጨረሻ ግምገማ'],hl:['Saved Video / TradingView Links','የተቀመጡ ቪዲዮ / TradingView ሊንኮች'],
trades:['Trades','ንግዶች'],winrate:['Win Rate','የማሸነፍ ምጣኔ'],pf:['Profit Factor','የትርፍ ሁኔታ'],avgwl:['Avg Win / Avg Loss','አማካይ ድል / ኪሳራ'],streak:['Win / Loss Streak','ተከታታይ ድል / ኪሳራ'],radar:['Strategy Score Radar','የስትራቴጂ ውጤት'],balance:['Balance','ቀሪ ሂሳብ'],cal:['Monthly Calendar','ወርሃዊ ካላንደር'],disc:['Discipline','ዲሲፕሊን'],
date:['Date','ቀን'],instr:['Instrument','ገንዘብ ጥንድ'],dir:['Direction','አቅጣጫ'],res:['Result','ውጤት'],entry:['Entry Price','መግቢያ ዋጋ'],exit:['Exit Price','መውጫ ዋጋ'],sl:['Stop Loss (SL)','ስቶፕ ሎስ'],tp:['Take Profit (TP)','ቴክ ፕሮፊት'],lot:['Lot Size','ሎት'],pl:['P/L ($)','ትርፍ/ኪሳራ ($)'],link:['TradingView / Video Link','የTradingView / ቪዲዮ ሊንክ'],notes:['Notes','ማስታወሻ'],bias:['Bias','አቅጣጫ ግምት'],risk:['Risk ($)','ተጋላጭነት ($)'],
sname:['Strategy Name','የስትራቴጂ ስም'],sdesc:['Strategy Description & Consistency Notes','የስትራቴጂ መግለጫ እና የወጥነት ማስታወሻ'],goalstxt:['Goals for today','የዛሬ ግቦች'],maxtr:['Max trades today','የዛሬ ከፍተኛ ንግድ'],followed:['Followed my plan?','ዕቅዴን ተከትያለሁ?'],overtraded:['Overtraded?','ከመጠን በላይ ነግጃለሁ?'],emotion:['Emotion','ስሜት'],lesson:['Lesson learned','የተማርኩት'],vtitle:['Title','ርዕስ'],ctype:['Type','ዓይነት'],amt:['Amount ($)','መጠን ($)'],
Bullish:['Bullish','ወደ ላይ'],Bearish:['Bearish','ወደ ታች'],Neutral:['Neutral','ገለልተኛ'],YES:['YES','አዎ'],NO:['NO','አይ'],Calm:['Calm','ረጋ ያለ'],Anxious:['Anxious','ጭንቀት'],Greedy:['Greedy','ስግብግብ'],Fearful:['Fearful','ፍርሃት'],Disciplined:['Disciplined','ዲሲፕሊን ያለው'],Deposit:['Deposit','ገቢ'],Withdrawal:['Withdrawal','ወጪ'],
save:['Save','አስቀምጥ'],del:['Delete','ሰርዝ'],empty:['Nothing saved yet. Fill the form above.','ገና ምንም አልተቀመጠም።'],history:['History','ታሪክ'],saved:['Saved','ተቀምጧል'],fill:['Please fill in at least one field','እባክዎ ቢያንስ አንድ መስክ ይሙሉ'],
ready:['READY','ዝግጁ'],wait:['WAIT — NO TRADE','ጠብቅ — አትገበያይ'],reward:['Reward if this trade wins (R)','ንግዱ ቢያሸንፍ ሽልማት (R)'],outcome:['Outcome','ውጤት'],won:['Won','አሸንፌያለሁ'],lost:['Lost','ተሸንፌያለሁ'],be:['Break even','ሚዛን'],record:['Record Result','ውጤት መዝግብ'],nosetup:['I entered without a full setup and lost','ሙሉ ዝግጅት ሳይኖረኝ ገብቼ ተሸነፍኩ'],clear:['Clear checklist','ቼክሊስት አጽዳ'],results:['Results','ውጤቶች'],total:['Total trades','ጠቅላላ ንግዶች'],pick:['Pick an outcome first','መጀመሪያ ውጤት ይምረጡ'],
startrec:['● Start recording','● ቀረጻ ጀምር'],stoprec:['■ Stop','■ አቁም'],dl:['Download','አውርድ'],recerr:['Screen recording is not available or was cancelled','ቀረጻ አልተቻለም ወይም ተሰርዟል'],recing:['Recording…','በመቀረጽ ላይ…'],
expd:['Expectancy ($)','ተጠባቂ ትርፍ ($)'],expp:['Expectancy (%)','ተጠባቂ ትርፍ (%)'],avgpl:['Average P/L','አማካይ ትርፍ/ኪሳራ'],cons:['Strategy Consistency','የስትራቴጂ ወጥነት'],consy:['Consistent — you follow your checklist','ወጥ — ቼክሊስትዎን ይከተላሉ'],consn:['Inconsistent — trades without a full setup','ወጥነት የለም — ያለ ሙሉ ዝግጅት ንግድ'],cons0:['No checklist data yet','የቼክሊስት መረጃ የለም'],bypair:['Breakdown by pair','በጥንድ'],net:['Net P/L','የተጣራ'],
wtitle:['Workspace Title','የስራ ቦታ ርዕስ'],dep:['Account Size / Initial Deposit ($)','የሂሳብ መጠን / የመጀመሪያ ገቢ ($)'],drisk:['Default Risk Per Trade ($)','ነባሪ ተጋላጭነት በንግድ ($)'],cash:['Deposits & Withdrawals','ገቢ እና ወጪ'],est:['Estimated current balance','የተገመተ ቀሪ ሂሳብ'],reset:['Reset All Data','ሁሉንም ዳታ አጥፋ'],rsure:['Delete ALL data? This cannot be undone.','ሁሉም ዳታ ይጥፋ? መመለስ አይቻልም።'],
b0:['No data yet. Log trades, record checklist results and write daily reviews, then the bot will analyze them.','ገና መረጃ የለም። ንግድ ይመዝግቡ፣ ቼክሊስት እና ግምገማ ይሙሉ።'],
b1:['Win rate is low ({0}%). Trade only A+ setups and skip anything without full checklist confirmation.','የማሸነፍ ምጣኔ ዝቅተኛ ነው ({0}%)። ሙሉ ቼክሊስት ያላቸውን ብቻ ይገበያዩ።'],b2:['Win rate is strong ({0}%). Keep repeating the same process.','የማሸነፍ ምጣኔ ጥሩ ነው ({0}%)። ሂደቱን ይድገሙ።'],b3:['Win rate is {0}%. Fine if your winners are larger than your losers; check the R:R.','የማሸነፍ ምጣኔ {0}% ነው። አሸናፊዎች ከተሸናፊዎች ከበለጡ ችግር የለም።'],
b4:['Profit factor is {0} (below 1): you lose more than you win. Cut losers faster or aim for bigger targets.','የትርፍ ሁኔታ {0} (ከ1 በታች)። ኪሳራ ከትርፍ ይበልጣል።'],b5:['Profit factor is {0}. Your edge is positive.','የትርፍ ሁኔታ {0}። ጥቅምዎ አዎንታዊ ነው።'],
b6:['Average loss ($ {0}) is above your default risk ($ {1}). You may be moving or ignoring stop losses.','አማካይ ኪሳራ ($ {0}) ከነባሪ ተጋላጭነት ($ {1}) ይበልጣል። ስቶፕ ሎስ እየተነኩ ሊሆን ይችላል።'],b7:['Best pair: {0} (net $ {1}). Focus more here.','ምርጥ ጥንድ፦ {0} (ትርፍ $ {1})። እዚህ ያተኩሩ።'],b8:['Weakest pair: {0} (net $ {1}). Reduce size or pause it.','ደካማ ጥንድ፦ {0} (ኪሳራ $ {1})። ይቀንሱ ወይም ያቁሙ።'],b9:['You had a {0}-trade losing streak. After 3 losses, stop for the day.','{0} ተከታታይ ኪሳራ ነበር። ከ3 ኪሳራ በኋላ ለዛሬ ያቁሙ።'],
b10:['Average planned reward:risk is {0}R. Aim for at least 1.5R.','አማካይ የታቀደ ሽልማት፡ተጋላጭነት {0}R ነው። ቢያንስ 1.5R ይፈልጉ።'],b11:['Only {0}% of checklist records were READY. Wait for all 4 steps.','የቼክሊስት ዝግጁ {0}% ብቻ ነው። 4ቱንም ደረጃዎች ይጠብቁ።'],b12:['You entered without a setup {0} time(s). Each one breaks consistency.','ያለ ዝግጅት {0} ጊዜ ገብተዋል። ወጥነትን ያበላሻል።'],b13:['You did not follow your plan in {0} review(s). Write the plan before the session.','ዕቅድ ያልተከተሉበት {0} ግምገማ አለ።'],b14:['You marked overtrading in {0} review(s). Set a max trades limit.','ከመጠን በላይ መገበያየት {0} ጊዜ። ገደብ ያስቀምጡ።'],b15:['No red flags found. Keep journaling.','ምንም ስጋት አልተገኘም። መመዝገብዎን ይቀጥሉ።']};
const p=a=>a[S.lang==='am'?1:0],t=(k,...a)=>{let s=T[k]?p(T[k]):k;a.forEach((v,i)=>s=s.replace('{'+i+'}',v));return s},L=v=>T[v]?t(v):v;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=u=>/^https?:\/\//i.test(u)?u:'https://'+u,pad=n=>String(n).padStart(2,'0'),today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),f2=n=>(+n).toFixed(2),cls=n=>n>=0?'pos':'neg';
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),1800)}
const I=['XAU/USD','EUR/USD','DXY','GBP/USD'];
const F={
journal:[['date','date'],['instr','select',I],['dir','select',['BUY','SELL']],['res','select',['WIN','LOSS','BE']],['entry','number'],['exit','number'],['sl','number'],['tp','number'],['lot','number'],['pl','number'],['link','url'],['notes','textarea']],
strategy:[['date','date'],['sname','text'],['sdesc','textarea']],
morning:[['date','date'],['instr','select',I],['bias','select',['Bullish','Bearish','Neutral']],['link','url'],['notes','textarea']],
weekly:[['date','date'],['instr','select',I],['bias','select',['Bullish','Bearish','Neutral']],['link','url'],['notes','textarea']],
plan:[['date','date'],['instr','select',I],['dir','select',['BUY','SELL']],['entry','number'],['risk','number'],['link','url'],['notes','textarea']],
goals:[['date','date'],['goalstxt','textarea'],['maxtr','number']],
review:[['date','date'],['followed','select',['YES','NO']],['overtraded','select',['NO','YES']],['emotion','select',['Calm','Disciplined','Anxious','Greedy','Fearful']],['lesson','textarea']],
links:[['date','date'],['vtitle','text'],['link','url']],
cash:[['date','date'],['ctype','select',['Deposit','Withdrawal']],['amt','number'],['notes','text']]};
const arr=k=>k==='journal'?S.trades:k==='cash'?S.cash:S.logs[k];
function form(k){return `<form class="card" id="form-${k}" data-form="${k}"><div class="fg">${F[k].map(([n,ty,o])=>{const id=k+'-'+n;let c;
if(ty==='select')c=`<select id="${id}" name="${n}">${o.map(v=>`<option value="${v}">${esc(L(v))}</option>`).join('')}</select>`;
else if(ty==='textarea')c=`<textarea id="${id}" name="${n}" rows="3"></textarea>`;
else c=`<input id="${id}" name="${n}" type="${ty}"${ty==='number'?' step="any"':''}${ty==='date'?` value="${today()}"`:''}${ty==='url'?' placeholder="https://"':''}>`;
return `<label class="${ty==='textarea'?'w':''}">${t(n)}${c}</label>`}).join('')}</div><button class="btn p" type="submit">${t('save')}</button></form>`}
function list(k){const a=arr(k);return `<div class="card">${a.length?[...a].reverse().map(e=>`<div class="item"><div class="ih"><b>${esc(e.date||'')}</b><button type="button" class="btn d" data-act="del" data-k="${k}" data-id="${e.id}">${t('del')}</button></div>${F[k].filter(([n])=>n!=='date'&&e[n]!==''&&e[n]!=null).map(([n])=>`<div><span class="m">${t(n)}:</span> ${n==='link'?`<a href="${esc(url(e[n]))}" target="_blank" rel="noopener noreferrer">${esc(e[n])}</a>`:n==='pl'?`<b class="${cls(e[n])}">${f2(e[n])}</b>`:esc(L(e[n]))}</div>`).join('')}</div>`).join(''):`<p class="m">${t('empty')}</p>`}</div>`}
const sec=(k,h)=>`<h2>${h}</h2>${form(k)}<h3>${t('history')}</h3>${list(k)}`;
const sorted=()=>[...S.trades].sort((a,b)=>(a.date||'').localeCompare(b.date||''));
function stats(){const a=S.trades,w=a.filter(x=>x.res==='WIN'),l=a.filter(x=>x.res==='LOSS'),sm=q=>q.reduce((s,x)=>s+(+x.pl||0),0),gw=sm(w),gl=Math.abs(sm(l)),n=a.length;
return{n,w:w.length,l:l.length,be:n-w.length-l.length,wr:n?w.length/n*100:0,pf:gl?gw/gl:(gw?Infinity:0),aw:w.length?gw/w.length:0,al:l.length?gl/l.length:0,net:sm(a),avg:n?sm(a)/n:0}}
function streaks(){let cw=0,cl_=0,mw=0,ml=0;sorted().forEach(x=>{if(x.res==='WIN'){cw++;cl_=0}else if(x.res==='LOSS'){cl_++;cw=0}else{cw=0;cl_=0}mw=Math.max(mw,cw);ml=Math.max(ml,cl_)});return{w:mw,l:ml}}
const cashNet=()=>S.cash.reduce((s,x)=>s+(x.ctype==='Withdrawal'?-1:1)*(+x.amt||0),0),bal=()=>(+S.set.dep||0)+cashNet()+stats().net;
function radar(){const c=S.checks,r=S.logs.review,pc=(q,f)=>q.length?q.filter(f).length/q.length*100:0,ok=(x,k)=>typeof x[k]==='number'&&(k==='s4'?x[k]===0:x[k]<2);
const v=['s1','s2','s3','s4'].map(k=>pc(c,x=>ok(x,k))).concat(pc(r,x=>x.followed==='YES')),lb=['D1','H4','Box','M15',t('disc')],pt=(i,val)=>{const a=(-90+i*72)*Math.PI/180;return[(100+val*Math.cos(a)).toFixed(1),(100+val*Math.sin(a)).toFixed(1)]},poly=r_=>[0,1,2,3,4].map(i=>pt(i,r_).join(',')).join(' ');
return `<svg viewBox="0 0 200 200" role="img"><polygon points="${poly(70)}" fill="none" stroke="#2a3746"/><polygon points="${poly(35)}" fill="none" stroke="#2a3746"/>${[0,1,2,3,4].map(i=>`<line x1="100" y1="100" x2="${pt(i,70)[0]}" y2="${pt(i,70)[1]}" stroke="#2a3746"/><text x="${pt(i,88)[0]}" y="${pt(i,88)[1]}" fill="#8fa0b5" font-size="9" text-anchor="middle">${lb[i]}</text>`).join('')}<polygon points="${v.map((x,i)=>pt(i,x*.7).join(',')).join(' ')}" fill="rgba(242,177,52,.35)" stroke="#f2b134" stroke-width="2"/></svg>`}
function line(){const d=+S.set.dep||0;let v=d+cashNet();const pts=[v];sorted().forEach(x=>pts.push(v+=+x.pl||0));if(pts.length<2)pts.push(pts[0]);
const mn=Math.min(...pts),mx=Math.max(...pts),xy=pts.map((y,i)=>[10+i/(pts.length-1)*280,110-(y-mn)/((mx-mn)||1)*100]);
return `<svg viewBox="0 0 300 130" role="img"><polyline points="${xy.map(q=>q.map(z=>z.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#f2b134" stroke-width="2"/>${xy.map(q=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.5" fill="#f2b134"/>`).join('')}<text x="4" y="10" fill="#8fa0b5" font-size="8">$${f2(mx)}</text><text x="4" y="128" fill="#8fa0b5" font-size="8">$${f2(mn)}</text></svg>`}
function calendar(){const y=cm.getFullYear(),m=cm.getMonth(),first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),dep=+S.set.dep||0,wd=S.lang==='am'?['እሑ','ሰኞ','ማክ','ረቡ','ሐሙ','ዓር','ቅዳ']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
let h=`<div class="ch"><button type="button" class="btn" data-act="cal" data-d="-1">◀</button><h3>${t('cal')}: ${cm.toLocaleDateString(S.lang==='am'?'am-ET':'en-US',{month:'long',year:'numeric'})}</h3><button type="button" class="btn" data-act="cal" data-d="1">▶</button></div><div class="cal">${wd.map(x=>`<div class="h">${x}</div>`).join('')}`;
for(let i=0;i<first;i++)h+='<div></div>';
for(let d=1;d<=n;d++){const k=y+'-'+pad(m+1)+'-'+pad(d),ts=S.trades.filter(x=>x.date===k),s=ts.reduce((a,x)=>a+(+x.pl||0),0);
h+=`<div class="d ${ts.length?cls(s):''}"><b>${d}</b>${ts.length?`$${f2(s)}<br>${dep?f2(s/dep*100):'0.00'}%`:''}</div>`}
return h+'</div>'}
const card=(k,v)=>`<div class="card"><div class="m">${t(k)}</div><div class="big">${v}</div></div>`;
function byPair(){const o={};S.trades.forEach(x=>{const q=o[x.instr]=o[x.instr]||{n:0,w:0,net:0};q.n++;if(x.res==='WIN')q.w++;q.net+=+x.pl||0});return o}
const readyNow=()=>cl.s1!=null&&cl.s1<2&&cl.s2!=null&&cl.s2<2&&cl.s3!=null&&cl.s3<2&&cl.s4===0;
const STEPS=[{k:'s1',q:['1. D1 bias is clear','1. የD1 አቅጣጫ ግልጽ ነው'],o:[['Bullish ↑','ወደ ላይ ↑'],['Bearish ↓','ወደ ታች ↓'],['D1 bias is not selected','D1 አቅጣጫ አልተመረጠም']]},
{k:'s2',q:['2. H4 is at Support or Resistance','2. H4 ድጋፍ ወይም ተቃውሞ ላይ ነው'],o:[['At Support','ድጋፍ ላይ'],['At Resistance','ተቃውሞ ላይ'],['H4 is not marked at Support or Resistance','H4 በድጋፍ ወይም ተቃውሞ ላይ አልተመረጠም']]},
{k:'s3',q:['3. Range Box: price is in the zone before entry','3. ሬንጅ ቦክስ፦ ዋጋ ከመግባት በፊት በዞኑ ውስጥ ነው'],o:[['Premium','ፕሪሚየም'],['Discount','ዲስካውንት'],['Price is not in the Premium or Discount zone of the Range Box','ዋጋ በሬንጅ ቦክስ ፕሪሚየም ወይም ዲስካውንት ዞን ውስጥ አይደለም']]},
{k:'s4',q:['4. M15 confirmation (BOS / MSS)','4. M15 ማረጋገጫ (BOS / MSS)'],o:[['Yes, M15 confirmed','አዎ፣ M15 ተረጋግጧል'],['M15 confirmation (BOS / MSS) has not appeared','M15 ማረጋገጫ (BOS / MSS) አልታየም']]}];
const OUTS=[['won','ok'],['lost','no'],['be','n']];
function insights(){const s=stats(),st=streaks(),c=S.checks,r=S.logs.review,o=[];
if(!s.n&&!c.length&&!r.length)return[t('b0')];
if(s.n){o.push(s.wr<40?t('b1',s.wr.toFixed(0)):s.wr>=55?t('b2',s.wr.toFixed(0)):t('b3',s.wr.toFixed(0)));
o.push(s.pf<1?t('b4',f2(s.pf)):t('b5',isFinite(s.pf)?f2(s.pf):'∞'));
if(s.al>(+S.set.risk||0)*1.3&&S.set.risk>0)o.push(t('b6',f2(s.al),f2(S.set.risk)));
const bp=Object.entries(byPair()).sort((a,b)=>b[1].net-a[1].net);if(bp.length){o.push(t('b7',bp[0][0],f2(bp[0][1].net)));const w=bp[bp.length-1];if(bp.length>1&&w[1].net<0)o.push(t('b8',w[0],f2(w[1].net)))}
if(st.l>=3)o.push(t('b9',st.l));
const rr=S.trades.filter(x=>x.entry!==''&&x.sl!==''&&x.tp!==''&&Math.abs(x.entry-x.sl)>0).map(x=>Math.abs(x.tp-x.entry)/Math.abs(x.entry-x.sl));
if(rr.length){const a=rr.reduce((q,z)=>q+z,0)/rr.length;if(a<1.5)o.push(t('b10',f2(a)))}}
if(c.length){const rp=c.filter(x=>x.ready).length/c.length*100;if(rp<80)o.push(t('b11',rp.toFixed(0)));const ns=c.filter(x=>x.nosetup).length;if(ns)o.push(t('b12',ns))}
const nf=r.filter(x=>x.followed==='NO').length,ot=r.filter(x=>x.overtraded==='YES').length;if(nf)o.push(t('b13',nf));if(ot)o.push(t('b14',ot));
if(!o.length)o.push(t('b15'));return o}
const VIEWS={
dashboard(){const s=stats(),st=streaks(),b=bal(),d=+S.set.dep||0,pc=d?(b-d)/d*100:0,tot=s.aw+s.al;
return `<div class="grid4">${card('trades',s.n)}${card('winrate',s.wr.toFixed(1)+'%')}${card('pf',isFinite(s.pf)?f2(s.pf):'∞')}${card('streak',st.w+' / '+st.l)}</div>
<div class="card"><h3>${t('avgwl')}</h3><div class="bar"><i class="g" style="width:${tot?s.aw/tot*100:50}%"></i><i class="r" style="width:${tot?s.al/tot*100:50}%"></i></div><p class="m">$${f2(s.aw)} / $${f2(s.al)} (${s.al?f2(s.aw/s.al):'—'})</p></div>
<div class="two"><div class="card"><h3>${t('radar')}</h3>${radar()}</div><div class="card"><h3>${t('balance')}: $${f2(b)} <span class="${cls(pc)}">${pc>=0?'+':''}${f2(pc)}%</span></h3>${line()}</div></div><div class="card">${calendar()}</div>`},
journal:()=>sec('journal',t('journal')),
checklist(){const c=S.checks,cnt=o=>c.filter(x=>x.out===o).length,n=c.length,r=readyNow();
return `<div class="card"><h2>${t('checklist')}</h2>${STEPS.map(s=>`<div class="step"><h3>${p(s.q)}</h3><div class="opts">${s.o.map((o,i)=>`<button type="button" class="opt${cl[s.k]===i?' on '+((s.k==='s4'?i===0:i<2)?'ok':'no'):''}" data-act="opt" data-k="${s.k}" data-i="${i}">${p(o)}</button>`).join('')}</div></div>`).join('')}
<div id="status" class="status ${r?'ready':'wait'}">${r?t('ready'):t('wait')}</div>
<div class="fg"><label>${t('reward')}<input id="cl-reward" type="number" step="any" value="${esc(cl.reward)}"></label></div>
<h3>${t('outcome')}</h3><div class="opts">${OUTS.map(([o,c_])=>`<button type="button" class="opt${cl.out===o?' on '+c_:''}" data-act="out" data-o="${o}">${t(o)}</button>`).join('')}</div>
<div class="row"><button type="button" class="btn p" data-act="record">${t('record')}</button><button type="button" class="btn" data-act="nosetup">${t('nosetup')}</button><button type="button" class="btn" data-act="clear">${t('clear')}</button></div></div>
<div class="card"><h3>${t('results')}</h3><div class="grid4">${card('total',n)}${card('winrate',(n?cnt('won')/n*100:0).toFixed(1)+'%')}${card('won',cnt('won'))}${card('lost',cnt('lost'))}${card('be',cnt('be'))}</div></div>`},
strategy:()=>sec('strategy',t('stitle')),morning:()=>sec('morning',t('morning')),weekly:()=>sec('weekly',t('weekly')),plan:()=>sec('plan',t('plan')),
goals:()=>sec('goals',t('hg'))+sec('review',t('hr')),
video(){const ok=navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&window.MediaRecorder;
return `<h2>${t('video')}</h2><div class="card"><div class="row"><button type="button" class="btn p" id="rec-start" data-act="rstart"${recOn||!ok?' disabled':''}>${t('startrec')}</button><button type="button" class="btn" id="rec-stop" data-act="rstop"${recOn?'':' disabled'}>${t('stoprec')}</button>${recUrl?`<a class="btn" id="rec-dl" href="${recUrl}" download="trading-session-${today()}.webm">${t('dl')}</a>`:''}</div>${recOn?`<p class="neg">${t('recing')}</p>`:''}${recUrl?`<video id="rec-video" controls src="${recUrl}"></video>`:''}</div><h2>${t('hl')}</h2>${form('links')}${list('links')}`},
performance(){const s=stats(),c=S.checks,d=+S.set.dep||0,bp=byPair(),exp=s.n?s.w/s.n*s.aw-s.l/s.n*s.al:0,rp=c.length?c.filter(x=>x.ready).length/c.length:0,okc=c.length&&rp>=.8&&!c.some(x=>x.nosetup);
return `<h2>${t('performance')}</h2><div class="grid4">${card('winrate',s.wr.toFixed(1)+'%')}${card('expd',f2(exp))}${card('expp',d?f2(exp/d*100)+'%':'—')}${card('avgpl',f2(s.avg))}</div>
<div class="card"><h3>${t('cons')}</h3><b class="${!c.length?'m':okc?'pos':'neg'}">${!c.length?t('cons0'):okc?t('consy'):t('consn')}</b></div>
<div class="card"><h3>${t('bypair')}</h3>${Object.keys(bp).length?`<table><tr><th>${t('instr')}</th><th>${t('trades')}</th><th>${t('winrate')}</th><th>${t('net')}</th></tr>${Object.entries(bp).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.n}</td><td>${(v.w/v.n*100).toFixed(0)}%</td><td class="${cls(v.net)}">${f2(v.net)}</td></tr>`).join('')}</table>`:`<p class="m">${t('empty')}</p>`}</div>`},
bot:()=>`<h2>🤖 ${t('bot')}</h2><div class="card"><ul class="ins">${insights().map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`,
settings(){return `<h2>${t('settings')}</h2><form class="card" id="form-set" data-form="set"><div class="fg"><label>${t('wtitle')}<input name="wtitle" id="set-title" value="${esc(S.set.title)}"></label><label>${t('dep')}<input name="dep" id="set-dep" type="number" step="any" value="${esc(S.set.dep)}"></label><label>${t('drisk')}<input name="risk" id="set-risk" type="number" step="any" value="${esc(S.set.risk)}"></label></div><button class="btn p" type="submit">${t('save')}</button></form>
<h3>${t('cash')}</h3>${form('cash')}<div class="card"><b>${t('est')}: <span class="${cls(bal()-(+S.set.dep||0))}">$${f2(bal())}</span></b></div>${list('cash')}
<button type="button" class="btn d" id="reset-all" data-act="reset">${t('reset')}</button>`}};
function render(){document.title=S.set.title;$('#title').textContent=S.set.title;document.documentElement.lang=S.lang;
document.querySelectorAll('#nav [data-tab]').forEach(b=>{b.classList.toggle('on',b.dataset.tab===tab);b.textContent=t(b.dataset.tab)});
$('#app').innerHTML=VIEWS[tab]()}
async function startRec(){if(!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&window.MediaRecorder))return toast(t('recerr'));
try{const st=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});chunks=[];rec=new MediaRecorder(st);
rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
rec.onstop=()=>{st.getTracks().forEach(x=>x.stop());recOn=false;if(recUrl)URL.revokeObjectURL(recUrl);recUrl=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));if(tab==='video')render()};
st.getVideoTracks()[0].onended=()=>{if(rec&&rec.state!=='inactive')rec.stop()};rec.start();recOn=true;if(tab==='video')render()}catch(e){recOn=false;toast(t('recerr'));if(tab==='video')render()}}
document.addEventListener('click',e=>{const el=e.target.closest('[data-tab],[data-act],#lang');if(!el)return;
if(el.id==='lang'){S.lang=S.lang==='am'?'en':'am';save();return render()}
if(el.dataset.tab){tab=el.dataset.tab;return render()}
const a=el.dataset.act,d=el.dataset;
if(a==='del'){const q=arr(d.k),i=q.findIndex(x=>x.id===d.id);if(i>-1)q.splice(i,1);save();render()}
else if(a==='opt'){cl[d.k]=cl[d.k]===+d.i?null:+d.i;render()}
else if(a==='out'){cl.out=cl.out===d.o?null:d.o;render()}
else if(a==='record'){if(!cl.out)return toast(t('pick'));S.checks.push({id:uid(),date:today(),ready:readyNow(),s1:cl.s1,s2:cl.s2,s3:cl.s3,s4:cl.s4,reward:+cl.reward||0,out:cl.out});cl={s1:null,s2:null,s3:null,s4:null,reward:'2',out:null};save();render();toast(t('saved'))}
else if(a==='nosetup'){S.checks.push({id:uid(),date:today(),ready:false,nosetup:true,out:'lost',reward:0});save();render();toast(t('saved'))}
else if(a==='clear'){cl={s1:null,s2:null,s3:null,s4:null,reward:'2',out:null};render()}
else if(a==='cal'){cm=new Date(cm.getFullYear(),cm.getMonth()+ +d.d,1);render()}
else if(a==='rstart')startRec();
else if(a==='rstop'){if(rec&&rec.state!=='inactive')rec.stop()}
else if(a==='reset'){if(confirm(t('rsure'))){const l=S.lang;S=def();S.lang=l;cl={s1:null,s2:null,s3:null,s4:null,reward:'2',out:null};save();render()}}});
document.addEventListener('input',e=>{if(e.target.id==='cl-reward')cl.reward=e.target.value});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,k=f.dataset&&f.dataset.form;if(!k)return;const d=Object.fromEntries(new FormData(f));
if(k==='set'){S.set={title:(d.wtitle||'').trim()||'My Trading Story',dep:+d.dep||0,risk:+d.risk||0};save();render();return toast(t('saved'))}
const sp=F[k];sp.forEach(([n,ty])=>{if(ty==='number')d[n]=d[n]===''?'':+d[n]});
if(!sp.some(([n,ty])=>ty!=='date'&&ty!=='select'&&d[n]!==''&&d[n]!=null))return toast(t('fill'));
if(!d.date)d.date=today();
if(k==='journal'){let q=+d.pl||0;if(d.res==='WIN')q=Math.abs(q);if(d.res==='LOSS')q=-Math.abs(q);d.pl=q}
d.id=uid();arr(k).push(d);save();render();toast(t('saved'))});
render();

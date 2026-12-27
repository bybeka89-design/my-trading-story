const T=[['Dashboard','ዳሽቦርድ'],['Journal','ጆርናል'],['Performance','ፐርፎርማንስ'],['Morning Analysis','የጠዋት ትንተና'],['Daily Plan','ዴይሊ ፕላን'],['Weekly Analysis','የሳምንት ትንተና'],['Weekly Journal','የሳምንት ጆርናል'],['Monthly Journal','የወር ጆርናል'],['Video Studio','ቪዲዮ ስቱዲዮ'],['My Trading Strategy','የኔ ትሬዲንግ ስትራቴጂ'],['My Strategy','የኔ ስትራቴጂ'],['AI Review','ሪቪው'],['Backtest','ባክቴስት'],['Plan Check','ፕላን ቼክ']];
const mk=(name,start)=>({name,start,trades:[],notes:{},checks:{},rules:['Waited for confirmation','Risk under 1%','Followed plan','No revenge trade'],strategies:['My Strategy']});
let db=JSON.parse(localStorage.mts||'null')||{i:0,lang:0,a:[mk('Account 1',10000),mk('Account 2',5000)]},tab=0,key={},sel='';
const $=s=>document.querySelector(s),A=()=>db.a[db.i],save=()=>localStorage.mts=JSON.stringify(db);
const L=(e,a)=>db.lang?a:e,esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),today=()=>iso(new Date()),money=n=>(n<0?'-$':'$')+Math.abs(n).toFixed(2);
let idb;const open=indexedDB.open('mtsf',1);open.onupgradeneeded=()=>open.result.createObjectStore('f');open.onsuccess=()=>{idb=open.result;draw()};
const put=(k,f)=>new Promise((ok,no)=>{const t=idb.transaction('f','readwrite');t.objectStore('f').put(f,k);t.oncomplete=ok;t.onabort=no});
function media(){document.querySelectorAll('[data-f]').forEach(el=>{const q=idb.transaction('f').objectStore('f').get(el.dataset.f);q.onsuccess=()=>{if(q.result)el.src=URL.createObjectURL(q.result)}})}
function S(t){const w=t.filter(x=>x.pnl>0),l=t.filter(x=>x.pnl<0),sum=a=>a.reduce((s,x)=>s+x.pnl,0),gw=sum(w),gl=-sum(l);
return{n:t.length,net:sum(t),wr:t.length?Math.round(w.length/t.length*100):0,pf:gl?(gw/gl).toFixed(2):gw?'∞':'0',aw:w.length?gw/w.length:0,al:l.length?gl/l.length:0}}
const cards=a=>'<div class="g">'+a.map(c=>`<div class="card">${c[0]}<b>${c[1]}</b></div>`).join('')+'</div><br>';
const full=t=>{const s=S(t);return cards([['Trades',s.n],['Net P&L',money(s.net)],['Win rate',s.wr+'%'],['Profit factor',s.pf],['Avg win',money(s.aw)],['Avg loss',money(s.al)]])};
function cons(prefix){let d=0,n=0;for(const[k,v]of Object.entries(A().checks))if(k.startsWith(prefix))A().rules.forEach(r=>{n++;if(v[r])d++});return n?Math.round(d/n*100):0}
function week(s){const d=new Date(s+'T12:00');d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)}
function byDay(){const n=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];return n.map((d,i)=>{const t=A().trades.filter(x=>new Date(x.date+'T12:00').getDay()===i);return{d,...S(t)}}).filter(x=>x.n)}
const dayTable=()=>'<div class="box"><table><tr><th>Day</th><th>Trades</th><th>Win</th><th>P&L</th></tr>'+byDay().map(x=>`<tr><td>${x.d}</td><td>${x.n}</td><td>${x.wr}%</td><td>${money(x.net)}</td></tr>`).join('')+'</table></div>';
const F=(id,label,type='text',v='')=>`<label>${label}</label>`+(type=='area'?`<textarea id="${id}">${esc(v)}</textarea>`:`<input id="${id}" type="${type}" step="any" value="${esc(v)}">`);
// notes pages: analysis, plans, journals and videos
function notes(kind,type,fields,video){
let k=key[kind]||(type=='month'?today().slice(0,7):today());if(kind[0]=='w')k=week(k);
const all=A().notes[kind]=A().notes[kind]||{},e=all[k]||{};
const view=(o,k)=>(o.link&&/^https?:/.test(o.link)?`<a href="${esc(o.link)}" target="_blank">▶ Video link</a><br>`:'')+[...(o.files||[]),o.file].filter(Boolean).map(f=>`<p><b>${esc(o.names?.[f]||'')}</b></p><video controls data-f="${f}"></video>`).join('');
let stat=kind=='wj'||kind=='w'?full(A().trades.filter(x=>week(x.date)==k)):kind=='mj'?full(A().trades.filter(x=>x.date.startsWith(k)))+cards([['Consistency',cons(k)+'%']]):'';
return `<div class="box">${F('k',L('Date','ቀን'),type,k)}${stat}${fields.map((f,i)=>F('n'+i,f,'area',e['n'+i])).join('')}${video?(kind=='v'?O('vtype','Video type',VT,key.vtype)+`<p><button class="rec">● ${L('Record video','ቪዲዮ ቅዳ')}</button></p>`:'')+F('link','Video link','url',e.link)+F('file','Video file','file')+view(e):''}<p><button id="sv">${L('Save','አስቀምጥ')}</button></p></div>`+
Object.keys(all).sort().reverse().map(d=>`<div class="box"><b>${d}</b>${fields.map((f,i)=>all[d]['n'+i]?`<p><i>${f}:</i> ${esc(all[d]['n'+i])}</p>`:'').join('')}${view(all[d])}<br><button data-open="${d}">Edit</button> <button data-del="${d}">Delete</button></div>`).join('')}
const N={3:['m','date',['Bias','Key levels','News','Plan'],1],4:['p','date',['Daily trading plan']],5:['w','date',['Weekly analysis','My expectation','Next week plan'],1],6:['wj','date',['Review','Mistakes','Lessons','Goals']],7:['mj','month',['Review','Mistakes','Lessons','Goals']],8:['v','date',['Title / notes'],1]};
const Q=[['D1 bias is clear',['Bullish ↑','Bearish ↓']],['H4 is at Support or Resistance',['At Support','At Resistance']],['Range Box: price is in the zone (before entry)',['Premium','Discount']],['M15 confirmation (BOS / MSS)',['Yes, M15 confirmed']]];
const draft=()=>{const a=A();if(!a.draft||a.draft.date!=today()&&!a.draft.id)a.draft={date:today(),p:[],rr:2,amt:''};return a.draft};
const goals=()=>A().goals=A().goals||{target:'',w:{},m:{}},period=g=>g=='w'?week(today()):today().slice(0,7);
function checklist(){const c=draft(),g=goals(),t=A().sc||[],miss=Q.filter((q,i)=>!c.p[i]),n=r=>t.filter(x=>x.res==r),w=n('Won'),l=n('Lost'),
gw=w.reduce((s,x)=>s+x.r,0),avg=a=>money(a.length?a.reduce((s,x)=>s+x.amt,0)/a.length:0);
return `<div class="box"><h3>My Trading Strategy</h3>${today()}`+Q.map((q,i)=>`<p><b>${i+1}. ${q[0]}</b><br>${q[1].map(o=>`<button data-p="${i}|${o}" style="${c.p[i]==o?'background:#cdeed6':''}">${c.p[i]==o?'✓ ':''}${o}</button> `).join('')}</p>`).join('')+
`<div class="card ${miss.length?'l':'w'}"><b>${miss.length?'WAIT — NO TRADE':'SETUP COMPLETE'}</b>${miss.map(q=>'• '+q[0]).join('<br>')}</div>
${F('rr','Reward if this trade wins (R)','number',c.rr)}${F('amt','Amount won or lost ($)','number',c.amt)}${F('bf','Before screenshot'+(c.bf?' ✓':''),'file')}${F('af','After screenshot'+(c.af?' ✓':''),'file')}
<p><button data-res="Won">Won</button> <button data-res="Lost">Lost</button> <button data-res="Break even">Break even</button></p><button data-res="skip">I entered without a full setup and lost</button> <button id="clr">Clear checklist</button></div>
<h3>Results</h3>`+cards([['Total trades',t.length],['Win rate',(t.length?Math.round(w.length/t.length*100):0)+'%'],['Won',w.length],['Lost',l.length],['Break even',n('Break even').length],['Profit factor',l.length?(gw/l.length).toFixed(2):w.length?'∞':'-'],['Average win',avg(w)],['Average loss',avg(l)],['Consistency (plan followed)',(t.length?Math.round(t.filter(x=>x.full).length/t.length*100):0)+'%']])+
`<div class="box"><h3>Weekly and monthly goals</h3>${F('tg','Account growth target (%)','number',g.target)}${[['w','week','Weeks'],['m','month','Months']].map(([k,one,many])=>`<p><input type="checkbox" style="width:auto" data-g="${k}" ${g[k][period(k)]?'checked':''}> I grew the account ${esc(g.target||100)}% this ${one} — ${many} achieved: ${Object.values(g[k]).filter(Boolean).length}</p>`).join('')}</div>`+
t.slice().reverse().map(x=>`<div class="box"><b>${x.date} — ${x.res}</b> ${money(x.amt)} | ${x.r}R<br>${x.full?x.p.join(', '):'No full setup'}<div class="g">${x.bf?`<img data-f="${x.bf}">`:''}${x.af?`<img data-f="${x.af}">`:''}</div><button data-e="${x.id}">Edit</button> <button data-x="${x.id}">Delete</button></div>`).join('')}
let mr;
const VT=['Weekly Analysis','Weekly Journal','Monthly Analysis','Monthly Journal','Daily Plan','Morning Analysis','Backtest'];
async function record(kind,k){if(mr)return alert('Already recording');const type=kind=='v'?$('#vtype').value:'Weekly Analysis',day=k;if(kind=='w')k=week(k);const acc=A();let streams=[];
try{const md=navigator.mediaDevices,screen=md.getDisplayMedia?await md.getDisplayMedia({video:true,audio:true}):await md.getUserMedia({video:true});streams=[screen];
try{streams.push(await md.getUserMedia({audio:true}))}catch(e){alert('Microphone is off: recording without your voice')}
const mic=streams[1],tracks=[...screen.getVideoTracks(),...(mic||screen).getAudioTracks()],parts=[];mr=new MediaRecorder(new MediaStream(tracks));
const stop=document.createElement('button');stop.textContent='■ Stop and save';stop.style.cssText='position:fixed;bottom:16px;right:16px;background:#c0392b;color:#fff';document.body.append(stop);
const end=()=>{if(mr&&mr.state!='inactive')mr.stop()};stop.onclick=end;screen.getVideoTracks()[0].onended=end;mr.ondataavailable=e=>parts.push(e.data);
mr.onstop=async()=>{stop.remove();streams.forEach(x=>x.getTracks().forEach(t=>t.stop()));const id='r'+Date.now();await put(id,new Blob(parts,{type:mr.mimeType}));
const all=acc.notes[kind]=acc.notes[kind]||{},o=all[k]=all[k]||{};o.files=[...(o.files||[]),id];o.names={...o.names,[id]:type+' — '+day+' '+new Date().toTimeString().slice(0,5)};mr=null;save();
if(tab==5||tab==8){document.querySelectorAll('#m textarea').forEach(t=>o[t.id]=t.value);save();draw()}};mr.start()}
catch(e){streams.forEach(x=>x.getTracks().forEach(t=>t.stop()));mr=null;alert('Recording did not start: '+e.message)}}
const O=(id,l,list,v)=>`<label>${l}</label><select id="${id}">${list.map(o=>`<option ${o==v?'selected':''}>${o}</option>`).join('')}</select>`;
function desc(t){const s=S(t),rr=t.filter(x=>x.entry&&x.sl&&x.tp&&x.entry!=x.sl).map(x=>Math.abs(x.tp-x.entry)/Math.abs(x.entry-x.sl)),
top=list=>{const c={};list.filter(Boolean).forEach(v=>c[v]=(c[v]||0)+1);return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||'-'};
return cards([['Trades',s.n],['Net P&L',money(s.net)],['Win rate',s.wr+'%'],['Profit factor',s.pf],['Average win',money(s.aw)],['Average loss',money(s.al)],['Average RR',rr.length?'1:'+(rr.reduce((a,b)=>a+b)/rr.length).toFixed(2):'-'],['Expectancy per trade',money(s.n?s.net/s.n:0)],['Most traded hour',top(t.map(x=>x.tin&&x.tin.slice(0,2)+':00'))],['Trader type',top(t.map(x=>x.style))]])}
const list=()=>tab==12?(A().bt=A().bt||[]):A().trades;
const P=['Did I follow my plan?','Did I enter with my strategy?','Were all 4 conditions met?','Did I complete the whole checklist?','Did I keep my account risk %?'];
function pct(t,m){const start=A().start,group=f=>{const o={};t.filter(x=>x.date.startsWith(m)).forEach(x=>o[f(x.date)]=(o[f(x.date)]||0)+x.pnl);return Object.keys(o).sort().map(k=>`<tr><td>${k}</td><td style="color:${o[k]<0?'#c0392b':'#1e8e3e'}">${(o[k]/start*100).toFixed(2)}%</td></tr>`).join('')};
return `<div class="box"><h3>% of account</h3><b>Month</b><table>${group(d=>d.slice(0,7))}</table><b>Week (from Monday)</b><table>${group(week)}</table><b>Day</b><table>${group(d=>d)}</table></div>`}
function prompt_(){const a=A(),slim=t=>t.slice(-60).map(({id,before,after,...x})=>x);return 'You are my trading journal reviewer. Reply in Amharic mixed with English trading terms. Say what I did well, my mistakes with their dates, my best and worst weekday and hour, and one thing to improve. Keep live and backtest separate. Data: '+JSON.stringify({balance:a.start,live:slim(a.trades),backtest:slim(a.bt||[]),planCheck:a.pl,questions:P})}
async function askAI(){const k=localStorage.akey,a=A();if(!k)return alert('Add your API key first, or use Copy');const b=$('#ai');if(b){b.disabled=true;b.textContent='Reviewing…'}
try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':k,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:1500,messages:[{role:'user',content:prompt_()}]})}),j=await r.json();
if(!r.ok)throw Error(j.error?.message||r.status);a.ai={date:today(),text:j.content.map(c=>c.text||'').join(''),in:j.usage.input_tokens,out:j.usage.output_tokens};save()}catch(e){alert('AI review failed: '+e.message)}draw()}
function autoAI(){if(tab==11&&localStorage.akey&&A().trades.length&&A().ai?.date!=today())askAI()}
function draw(){
$('#ac').innerHTML=db.a.map((a,i)=>`<option value="${i}" ${i==db.i?'selected':''}>${esc(a.name)} ($${a.start})</option>`).join('');
$('#nav').innerHTML=T.map((t,i)=>i==10?'':`<button data-t="${i}" class="${i==tab?'on':''}">${t[db.lang]}</button>`).join('');
const a=A(),TR=list(),s=S(TR);let h='';
if(tab==0||tab==12){const m=key.cal||today().slice(0,7),[y,mo]=m.split('-').map(Number);
h=cards([['Balance',money(a.start+s.net)],['P&L',money(s.net)],['Trades',s.n],['Consistency',cons(m)+'%']])+`<div class="box">${F('cal','Month','month',m)}<div class="cal">`+'<div></div>'.repeat(new Date(y,mo-1,1).getDay());
for(let d=1;d<=new Date(y,mo,0).getDate();d++){const k=m+'-'+String(d).padStart(2,'0'),t=TR.filter(x=>x.date==k),n=S(t).net;h+=`<div class="d ${t.length?(n<0?'l':'w'):''}" data-day="${k}">${d}<br>${t.length?money(n):''}</div>`}
h+='</div></div>'+pct(TR,m)+'<h3>Description — '+m+'</h3>'+desc(TR.filter(x=>x.date.startsWith(m)));if(sel){const t=TR.filter(x=>x.date==sel),q=S(t);h+=`<h3>${sel}</h3>`+desc(t)+cards([['Liquidity score',t.length?Math.round(t.reduce((s,x)=>s+(+x.liq||0),0)/t.length):0],['Win / Loss',t.filter(x=>x.pnl>0).length+' / '+t.filter(x=>x.pnl<0).length]])}}
if(tab==1||tab==12){const E=TR.find(x=>x.id==key.ed)||{};h+='<div class="box">'+(E.id?'<b>Editing trade</b> <button id="cancel">Cancel</button>':'')+'<div class="g">'+[['date','Date','date',today()],['pair','Pair'],['tin','Entry time','time'],['tout','Exit time','time'],['lot','Lot size','number'],['pnl','Profit / Loss $','number'],['entry','Entry price','number'],['sl','Stop loss','number'],['tp','Take profit','number'],['liq','Liquidity score (0-100)','number'],['before','Before screenshot','file'],['after','After screenshot','file']].map(([id,l,type,d])=>`<div>${F(id,l,type,type=='file'?'':E[id]??d)}</div>`).join('')+`</div>${O('dir','Direction',['Buy','Sell'],E.dir)}${O('style','Trader type',['Day trader','Swing trader'],E.style)}${O('st','Strategy',['My Trading Strategy'],E.st)}${Q.map((q,i)=>O('q'+i,q[0],['Not yet',...q[1]],E['q'+i])).join('')}${F('note','Notes','area',E.note)}<p><button id="tr">${L('Save trade','ትሬድ አስቀምጥ')}</button></p></div>`+
TR.slice().reverse().map(x=>`<div class="box"><b>${x.date} ${esc(x.pair)} ${x.dir} ${money(x.pnl)}</b><p>${esc(x.st)} | ${x.style||''} | ${Q.map((q,i)=>x['q'+i]).filter(v=>v&&v!='Not yet').join(', ')}<br> ${x.tin}–${x.tout} | lot ${x.lot}<br>Entry ${x.entry} SL ${x.sl} TP ${x.tp}<br>${esc(x.note)}</p><div class="g">${x.before?`<img data-f="${x.before}">`:''}${x.after?`<img data-f="${x.after}">`:''}</div><button data-ed="${x.id}">Edit</button> <button data-rm="${x.id}">Delete</button></div>`).join('')}
if(tab==2){let r=a.start;h=full(a.trades)+dayTable();const p=[r,...a.trades.slice().sort((x,y)=>x.date.localeCompare(y.date)).map(x=>r+=x.pnl)],lo=Math.min(...p),g=Math.max(...p)-lo||1;h+=`<div class="box">Equity<svg viewBox="0 0 300 100" width="100%"><polyline fill="none" stroke="#2f7de1" points="${p.map((v,i)=>i*300/(p.length-1||1)+','+(95-(v-lo)/g*90))}"/></svg></div>`}
if(N[tab])h=notes(...N[tab]);
if(tab==9)h=checklist();
if(tab==10)h='<div class="box"><h3>My Strategy</h3><ol>'+Q.map(q=>`<li>${q[0]}: <b>${q[1].join(' / ')}</b></li>`).join('')+'</ol></div>';
if(tab==11){const d=byDay().sort((x,y)=>y.net-x.net),loss=a.trades.filter(x=>x.pnl<0);h=(d.length?cards([['Best day',d[0].d],['Worst day',d[d.length-1].d]]):'<p>No trades yet</p>')+dayTable()+'<div class="box"><b>Losing trades</b>'+loss.map(x=>`<p>${x.date} ${esc(x.pair)} ${money(x.pnl)} — ${esc(x.note)}</p>`).join('')+'</div>'}
if(tab==11)h+=`<div class="box"><h3>Claude AI Review</h3>${F('akey','Anthropic API key (paid)','password',localStorage.akey||'')}<p><button id="ai">Review now</button> <button id="copy">Copy my data for Claude chat (free)</button></p><p style="white-space:pre-wrap">${esc(a.ai?.text||'')}</p>${a.ai?`<small>${a.ai.date} · AI usage: ${a.ai.in} input + ${a.ai.out} output tokens</small>`:''}</div>`;
if(tab==13){if(a.plan){a.pl=Object.entries(a.plan).map(([date,ans],i)=>({id:i+1,date,ans}));delete a.plan;save()}
const o=a.pd||{},yes=v=>Object.values(v).filter(x=>x=='Yes').length;h=`<div class="box">${F('pc','Date','date',key.pc||today())}${P.map((q,i)=>`<p><b>${q}</b><br>${['Yes','No'].map(x=>`<button data-y="${i}" data-val="${x}" style="${o[i]==x?'background:'+(x=='Yes'?'#cdeed6':'#f6d2d0'):''}">${x}</button> `).join('')}</p>`).join('')}<button id="psv">${a.pe?'Save changes':'Save'}</button></div>`+(a.pl||[]).slice().reverse().map(z=>`<div class="box"><b>${z.date} — ${yes(z.ans)} / ${P.length} Yes</b>${P.map((q,i)=>`<br>${q} ${z.ans[i]||'-'}`).join('')}<br><button data-pe="${z.id}">Edit</button> <button data-px="${z.id}">Delete</button></div>`).join('')}
$('#m').innerHTML=h;media()}
$('#ac').onchange=e=>{delete key.ed;db.i=+e.target.value;sel='';save();draw()};
$('#lg').onclick=()=>{db.lang^=1;save();draw()};
$('#add').onclick=()=>{const b=+prompt('Starting balance?','10000');if(b>0){db.a.push(mk('Account '+(db.a.length+1),b));db.i=db.a.length-1;save();draw()}};
$('#m').onchange=e=>{const t=e.target,v=t.value;if(t.id=='cal'){key.cal=v;sel=''}else if(t.id=='amt'||t.id=='rr'){draft()[t.id]=v;save();return}else if(t.id=='tg'){goals().target=v;save();return}
else if(t.dataset.g){const g=goals();g[t.dataset.g][period(t.dataset.g)]=t.checked;save()}else if(t.id=='bf'||t.id=='af'){const f=t.files[0];if(!f)return;const d=draft();const id=t.id+Date.now();put(id,f).then(()=>{d[t.id]=id;save();draw()});return}else if(t.id=='pc')key.pc=v;else if(t.id=='akey'){localStorage.akey=v.trim();return}else if(t.id=='vtype'){key.vtype=v;return}else if(t.id=='k')key[N[tab][0]]=v;
else return;draw()};
document.onclick=async e=>{const b=e.target.closest('[data-t],[data-day],[data-open],[data-del],[data-rm],#sv,#tr,.rec,[data-p],[data-res],[data-x],[data-e],[data-ed],#cancel,#clr,[data-y],#ai,#copy,#psv,[data-pe],[data-px]');if(!b)return;const d=b.dataset,a=A(),v=id=>$('#'+id).value;
if(d.t){tab=+d.t;delete key.ed;sel='';if(tab==11)setTimeout(autoAI,0)}
else if(d.y){const o=a.pd=a.pd||{};o[d.y]=o[d.y]==d.val?'':d.val}
else if(b.id=='psv'){const o=a.pd||{};if(!Object.values(o).some(Boolean))return alert('Yes / No');a.pl=a.pl||[];const n={id:a.pe||Date.now(),date:key.pc||today(),ans:o},i=a.pl.findIndex(z=>z.id==n.id);if(i<0)a.pl.push(n);else a.pl[i]=n;delete a.pd;delete a.pe;delete key.pc}
else if(d.pe){const z=a.pl.find(z=>z.id==d.pe);a.pd={...z.ans};a.pe=z.id;key.pc=z.date;scrollTo(0,0)}
else if(d.px){if(!confirm('Delete?'))return;a.pl=a.pl.filter(z=>z.id!=d.px)}
else if(b.id=='ai'){askAI();return}
else if(b.id=='copy'){navigator.clipboard.writeText(prompt_()).then(()=>alert('Copied ✓'));return}else if(d.day)sel=d.day;else if(d.open)key[N[tab][0]]=d.open;
else if(d.del){if(!confirm('Delete?'))return;delete a.notes[N[tab][0]][d.del]}
else if(d.rm){if(!confirm('Delete?'))return;const TR=list(),i=TR.findIndex(x=>x.id==d.rm);TR.splice(i,1)}
else if(b.matches('.rec')){record(N[tab][0],$('#k').value);return}
else if(d.p){const c=draft(),[i,o]=d.p.split('|');c.p[i]=c.p[i]==o?null:o}
else if(b.id=='clr')delete a.draft;
else if(d.res){const c=draft(),full=d.res!='skip';if(full&&Q.some((q,i)=>!c.p[i]))return alert('WAIT — NO TRADE');
const n={id:c.id||Date.now(),date:c.id?c.date:today(),p:c.p,full,res:full?d.res:'Lost',r:+c.rr||2,amt:Math.abs(+c.amt||0),bf:c.bf,af:c.af};a.sc=a.sc||[];const i=a.sc.findIndex(z=>z.id==c.id);if(i<0)a.sc.push(n);else a.sc[i]=n;delete a.draft}
else if(d.e){const z=a.sc.find(z=>z.id==d.e);a.draft={...z,p:[...z.p],rr:z.r};scrollTo(0,0)}
else if(d.ed){key.ed=+d.ed;scrollTo(0,0)}
else if(b.id=='cancel')delete key.ed
else if(d.x){if(!confirm('Delete?'))return;a.sc=a.sc.filter(z=>z.id!=d.x)}
else if(b.id=='sv'){const[kind,,fields,video]=N[tab];let k=v('k');if(!k)return;if(kind[0]=='w')k=week(k);const o={...a.notes[kind][k]};fields.forEach((f,i)=>o['n'+i]=v('n'+i));
if(video){o.link=v('link');const f=$('#file').files[0];if(f){o.file='v'+Date.now();await put(o.file,f)}}a.notes[kind][k]=o;key[kind]=k;alert('Saved ✓')}
else if(b.id=='tr'){if(!v('date')||!v('pair')||v('pnl')==='')return alert('Date, Pair, Profit / Loss');const TR=list(),old=TR.find(t=>t.id==key.ed),x={...old,id:old?old.id:Date.now(),pnl:+v('pnl')};
for(const f of ['date','pair','tin','tout','lot','entry','sl','tp','liq','dir','style','st','note','q0','q1','q2','q3'])x[f]=v(f);
for(const f of ['before','after']){const file=$('#'+f).files[0];if(file){x[f]=f+Date.now();await put(x[f],file)}}if(old)TR[TR.indexOf(old)]=x;else TR.push(x);delete key.ed}
save();draw()};
if(localStorage.theme=='dark')document.body.classList.add('dark');
$('#th').onclick=()=>{localStorage.theme=document.body.classList.toggle('dark')?'dark':'light'};

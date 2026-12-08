'use strict';
const Q=window.QURAN,$=s=>document.querySelector(s);
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sname=n=>Q.surahs[n-1].name.replace(/^سُورَةُ\s*/,'');
const BSM=Q.ayahs[0][0];
// Tanzil prepends the basmala to ayah 1 of each surah (except 1 and 9); we show it only as a separate line, never alter the text
const ay=(s,a)=>{const t=Q.ayahs[s-1][a-1];if(a!==1||s===1)return t;if(t.startsWith(BSM+' '))return t.slice(BSM.length+1);const w=t.split(/\s+/);if(w.length>4&&norm(w.slice(0,4).join(' '))===norm(BSM))return w.slice(4).join(' ');return t};
const IC={
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 7h6"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
music:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
flame:'<path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 2 2-.5-3 0-5 1-8z"/>',
check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.500l3 3 5-6"/>',
redo:'<path d="M20 11a8 8 0 1 0-2.300 5.700M20 4v7h-7"/>',
head:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>',
stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
eye:'<path d="M3 3l18 18M10.500 6.200A9 9 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3 3.500M6.500 7.500C4.300 9 3 12 3 12s4 6 9 6a8 8 0 0 0 3-.6"/>',
leaf:'<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19c3-5 6-8 10-10"/>',
sparkle:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'};
const ic=(n,sz=20)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px;flex:none">${IC[n]}</svg>`;
/* ---------- state ---------- */
let S=JSON.parse(localStorage.getItem('hifz1')||'null')||{plan:{s:114,next:1,per:3},mem:[],days:[],tasmee:[],maq:[]};
if(!S.asr)S.asr='off';// 'off' (default) | 'local' (on-device only) | 'cloud' (browser speech service; user consented)
const save=()=>localStorage.setItem('hifz1',JSON.stringify(S));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayN=()=>Math.floor(Date.now()/864e5);
function markDay(){const t=today();if(!S.days.includes(t)){S.days.push(t);save()}}
function streak(){let n=0,d=new Date();const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
 if(!S.days.includes(f(d)))d.setDate(d.getDate()-1);while(S.days.includes(f(d))){n++;d.setDate(d.getDate()-1)}return n}
/* ---------- arabic text matching ---------- */
const norm=s=>s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g,'').replace(/[ٱأإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064A ]/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){const m=a.length,n=b.length,d=[];for(let i=0;i<=m;i++){d[i]=[i];}for(let j=1;j<=n;j++)d[0][j]=j;
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
const sim=(a,b)=>{if(a===b)return 1;const L=Math.max(a.length,b.length);return L?1-lev(a,b)/L:1};
const MATCH=.7;
function wordsOf(s,from,to){const out=[];for(let a=from;a<=to;a++){let k=0;ay(s,a).split(/\s+/).filter(x=>x&&!/^[\u06D6-\u06ED]+$/.test(x)).forEach(w=>{const n=norm(w);if(n){k++;out.push({w,n,a,i:k})}})}return out}
function align(exp,heardText){const h=norm(heardText).split(' ').filter(Boolean);const m=exp.length,n=h.length;
 const D=[],B=[];for(let i=0;i<=m;i++){D[i]=[];B[i]=[]}D[0][0]=0;
 for(let i=1;i<=m;i++){D[i][0]=i;B[i][0]='d'}for(let j=1;j<=n;j++){D[0][j]=j;B[0][j]='i'}
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const sc=sim(exp[i-1].n,h[j-1]);const ok=sc>=MATCH;
  const c=[[D[i-1][j-1]+(ok?0:1),'m'],[D[i-1][j]+1,'d'],[D[i][j-1]+1,'i']].sort((x,y)=>x[0]-y[0])[0];D[i][j]=c[0];B[i][j]=c[1]}
 const res=exp.map(e=>({...e,st:'miss'}));let i=m,j=n,extra=0;
 while(i>0||j>0){const b=B[i][j];if(b==='m'){const ok=sim(exp[i-1].n,h[j-1])>=MATCH;res[i-1].st=ok?'ok':'bad';res[i-1].said=h[j-1];i--;j--}else if(b==='d'){i--}else{extra++;j--}}
 const okc=res.filter(r=>r.st==='ok').length;return{res,pct:m?Math.round(okc/m*100):0,extra,heard:h.length}}
/* ---------- chunk helpers ---------- */
const cname=c=>`${sname(c.s)} ${AR(c.f)}${c.f!==c.t?'–'+AR(c.t):''}`;
function mkAyahHTML(s,f,t,hideLvl,seed,withIdx){let h='',k=0;for(let a=f;a<=t;a++){const ws=ay(s,a).split(/\s+/);const order=ws.map((_,i)=>i).sort((x,y)=>((x*7919+a*104729+seed)%997)-((y*7919+a*104729+seed)%997));
 const hid=new Set(order.slice(0,Math.round(ws.length*hideLvl)));
 h+=ws.map((w,i)=>{k++;return `<span class="w ${hid.has(i)?'hid':''}" data-w="${esc(w)}"${withIdx?' data-i="'+k+'"':''}>${esc(w)}</span>`}).join(' ')+` <span class="num">${AR(a)}</span> `}return h}
/* ---------- UI shell ---------- */
const TABS=[['home','اليوم','sun'],['hifz','احفظ','book'],['tasmee','سمّع','mic'],['maqam','المقامات','music'],['more','المزيد','star']];
let tab='home',ctx={};
function go(t,c){tab=t;ctx=c||{};render();scrollTo(0,0)}
function render(){$('#tabs').innerHTML=TABS.map(t=>`<button class="${t[0]===tab?'on':''}" onclick="go('${t[0]}')"><i>${ic(t[2],24)}</i>${t[1]}</button>`).join('');
 const v={home,hifz,tasmee,maqam,more}[tab]();$('#app').innerHTML=v;if(window['after_'+tab])window['after_'+tab]()}
const opts=(sel)=>Q.surahs.map(s=>`<option value="${s.n}" ${s.n==sel?'selected':''}>${AR(s.n)}. ${esc(s.name.replace(/^سُورَةُ\s*/,''))}</option>`).join('');
const nopts=(n,sel)=>Array.from({length:n},(_,i)=>`<option ${i+1==sel?'selected':''} value="${i+1}">${AR(i+1)}</option>`).join('');
/* ---------- HOME / wird ---------- */
function dueList(){const d=dayN();return S.mem.filter(m=>m.due<=d)}
function planChunk(){const p=S.plan;const c=Q.surahs[p.s-1].c;if(p.next>c)return null;return{s:p.s,f:p.next,t:Math.min(c,p.next+p.per-1)}}
function home(){const pc=planChunk(),due=dueList(),st=streak();const total=S.mem.reduce((a,m)=>a+(m.t-m.f+1),0);
 return `<h1>السلام عليكم ${ic('moon',24)}</h1><p class="sub">وِردك اليوم: قطعة صغيرة جديدة + مراجعة. خطوة خطوة.</p>
 <div class="row"><span class="chip">${ic('flame',16)} سلسلة: ${AR(st)} يوم</span><span class="chip">${ic('check',16)} محفوظ: ${AR(total)} آية</span><span class="chip">${ic('redo',16)} للمراجعة: ${AR(due.length)}</span></div>
 <div class="hero"><h2>الحفظ الجديد</h2>${pc?`<p>${esc(cname(pc))}</p><button class="btn" onclick="go('hifz',{chunk:planChunk(),isNew:true})">ابدأ الحفظ</button>`:`<p>خلّصت سورة ${esc(sname(S.plan.s))} ما شاء الله! اختر سورة جديدة من الإعدادات بالأسفل.</p>`}</div>
 <div class="card"><h3>المراجعة اليوم</h3>${due.length?due.map((m,i)=>`<div class="row sp" style="margin:8px 0"><span>${esc(cname(m))}</span><button class="btn sm sec" onclick="go('hifz',{chunk:S.mem[${S.mem.indexOf(m)}],review:${S.mem.indexOf(m)}})">راجع</button></div>`).join(''):`<p class="sub">لا مراجعة مستحقة الآن. ${ic('leaf',16)}</p>`}</div>
 <div class="card"><h3>إعداد الوِرد</h3><div class="row"><div><label>السورة</label><select id="ps" onchange="setPlan()">${opts(S.plan.s)}</select></div>
 <div><label>من آية</label><select id="pn" onchange="setPlan()">${nopts(Q.surahs[S.plan.s-1].c,S.plan.next)}</select></div>
 <div><label>آيات/يوم</label><select id="pp" onchange="setPlan()">${[1,2,3,5,7,10].map(n=>`<option ${n==S.plan.per?'selected':''} value="${n}">${AR(n)}</option>`).join('')}</select></div></div>
 <p class="sub" style="margin-top:10px">للمبتدئ: ابدأ بجزء عمّ من آخر المصحف (الناس ثم الفلق...) وقطعة من ٢-٣ آيات يوميا.</p></div>`}
function setPlan(){const s=+$('#ps').value;let n=+$('#pn').value;const c=Q.surahs[s-1].c;if(s!==S.plan.s)n=1;if(n>c)n=1;S.plan={s,next:n,per:+$('#pp').value};save();render()}
/* ---------- HIFZ ---------- */
let H=null;
const STG=[['١) اقرأ واسمع',0],['٢) إخفاء ٢٥٪',.25],['٣) إخفاء ٥٠٪',.5],['٤) إخفاء ٧٥٪',.75],['٥) من الذاكرة',1]];
function hifz(){if(ctx.chunk){H={c:{...ctx.chunk},stage:ctx.review!=null?4:0,rep:0,isNew:!!ctx.isNew,review:ctx.review,seed:Math.floor(Math.random()*900)};ctx={}}
 if(!H)H={c:{s:114,f:1,t:3},stage:0,rep:0,seed:7};const c=H.c,cnt=Q.surahs[c.s-1].c;
 return `<h1>احفظ</h1><p class="sub">قطعة صغيرة، تكرار، ثم إخفاء الكلمات تدريجيا.</p>
 <div class="card"><div class="row"><div><label>السورة</label><select id="hs" onchange="hPick()">${opts(c.s)}</select></div><div><label>من</label><select id="hf" onchange="hPick()">${nopts(cnt,c.f)}</select></div><div><label>إلى</label><select id="ht" onchange="hPick()">${nopts(cnt,c.t)}</select></div></div></div>
 <div class="steps">${STG.map((x,i)=>`<b class="${i<=H.stage?'on':''}"></b>`).join('')}</div>
 <div class="row sp"><b style="color:var(--gold2)">${STG[H.stage][0]}</b>${H.stage?'<span class="chip">اضغط على الكلمة المخفية لتظهر</span>':''}</div>
 <div class="card"><div class="ayahs" id="hay">${mkAyahHTML(c.s,c.f,c.t,STG[H.stage][1],H.seed)}</div></div>
 ${H.stage===0?`<div class="card row sp"><span>كرّر القراءة ٣ مرات بصوت عال</span><button class="btn" onclick="H.rep=Math.min(3,H.rep+1);render()">${H.rep}/٣ ${ic('plus',16)}</button></div>`:''}
 <div class="row"><button class="btn sec" ${H.stage?'':'disabled'} onclick="H.stage--;render()">السابق</button>
 ${H.stage<4?`<button class="btn" ${H.stage===0&&H.rep<3?'disabled':''} onclick="H.stage++;H.seed++;render()">التالي</button>`:`<button class="btn" onclick="hDone(true)">${ic('check',18)} حفظتها</button><button class="btn bad" onclick="hDone(false)">نسيت</button><button class="btn sec" onclick="go('tasmee',{chunk:H.c})">${ic('mic',18)} سمّعها</button>`}</div>
 <p class="sub" style="margin-top:12px">النص: Tanzil (رسم عثماني).</p>`}
function hPick(){let s=+$('#hs').value,f=+$('#hf').value,t=+$('#ht').value;const c=Q.surahs[s-1].c;if(s!==H.c.s){f=1;t=Math.min(c,3)}if(t<f)t=f;H={...H,c:{s,f,t},stage:0,rep:0,isNew:false,review:null};render()}
function hDone(ok){const c=H.c,d=dayN(),IV=[1,3,7,14,30,60];markDay();
 if(H.review!=null&&S.mem[H.review]){const m=S.mem[H.review];m.box=ok?Math.min(m.box+1,IV.length-1):0;m.due=d+IV[m.box]}
 else if(ok){const ex=S.mem.find(m=>m.s===c.s&&m.f===c.f&&m.t===c.t);if(ex){ex.box=Math.min(ex.box+1,5);ex.due=d+IV[ex.box]}else S.mem.push({s:c.s,f:c.f,t:c.t,box:0,due:d+1});
  if(H.isNew&&S.plan.s===c.s&&S.plan.next===c.f)S.plan.next=c.t+1}
 save();H=null;alert(ok?'ما شاء الله! هتيجيلك مراجعتها في الموعد المناسب.':'ولا يهمك، هترجع تراجعها بكرة.');go('home')}
document.addEventListener('click',e=>{const w=e.target.closest('.w.hid');if(w){w.classList.remove('hid')}});
/* ---------- TASMEE ---------- */
let T={s:114,f:1,t:3,hide:true,rec:false,res:null,url:null,srOK:!!(window.SpeechRecognition||window.webkitSpeechRecognition),heard:'',err:'',localAvail:null,ask:false};
(async()=>{try{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(SR&&typeof SR.available==='function'){const r=await SR.available({langs:['ar-SA'],processLocally:true});T.localAvail=(r==='available')}else T.localAvail=false}catch(e){T.localAvail=false}if(tab==='tasmee'&&!T.rec)render()})();
let mr,chunks=[],sr,stream;
/* ---------- TASMEE ENGINE (tilawa, fully on-device) ---------- */
const ENG={mod:null,tl:null,state:'idle',pct:0,pct2:0,stageTxt:'',msg:'',info:null,mic:null,sess:null,pcm:[],evs:[],front:0,raf:0,last:{}};
const ASSET=()=>'https://tilawa.dev/v2/';
async function sdkLoad(){if(window.__engmod)return window.__engmod;
 const r=await fetch('tasmee/engine.b64',{cache:'force-cache'});if(!r.ok)throw new Error('Failed to fetch engine');
 const b=(await r.text()).trim();const bin=atob(b);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
 let txt;if(typeof DecompressionStream==='function'){txt=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();}else{txt=new TextDecoder().decode(u);}
 window.__engmod=await import(URL.createObjectURL(new Blob([txt],{type:'text/javascript'})));return window.__engmod;}
const WASMDIR=()=>'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/';
const PCM_MAX=1500; // 1500 x 4800 samples ≈ 7.5 min of audio kept for playback
const engStageTxt=st=>st==='model'?'بنزّل نموذج الاستماع…':st==='reference'?'بنزّل نص القرآن للمقارنة…':'بنجهّز المحرك…';
function engErr(e){const m=String(e&&e.message||e);
 if(/Failed to fetch|NetworkError|load failed/i.test(m))return 'التحميل وقف: اتصالك بالإنترنت قطع. جرّب تاني على واي فاي.';
 if(/Budget|memory|Aborted/i.test(m))return 'الجهاز ما قدرش يحمّل المحرك (ذاكرة). اقفل التطبيقات التانية وجرّب تاني.';
 if(/no available backend|WebAssembly|SIMD/i.test(m))return 'متصفحك ما بيدعمش تشغيل المحرك. استخدم Safari حديث أو Chrome. التسجيل والتقييم الذاتي شغالين عادي.';
 return 'المحرك ما اشتغلش: '+m.slice(0,160);}
async function engLoad(){if(ENG.state==='loading')return;
 ENG.state='loading';ENG.pct=0;ENG.stageTxt='بنجهّز المحرك…';ENG.msg='';render();
 try{
  const mod=ENG.mod||await sdkLoad();ENG.mod=mod;
  const tl=await mod.createTilawa({tier:'lite',assetBase:ASSET(),wasmPaths:WASMDIR(),onProgress:p=>{
    ENG.pct=Math.round(p.fraction*100);ENG.stageTxt=engStageTxt(p.stage)+(p.fromCache?' (من جهازك)':'');
    const b=document.querySelector('#engbar i');if(b)b.style.width=ENG.pct+'%';
    const t=document.querySelector('#engpct');if(t)t.textContent=AR(ENG.pct)+'٪';
    const s2=document.querySelector('#engstage');if(s2)s2.textContent=ENG.stageTxt;}});
  ENG.tl=tl;ENG.info=tl.model;ENG.state='ready';ENG.pct=100;
 }catch(e){ENG.state='error';ENG.msg=engErr(e);if(window.console)console.warn(e)}
 render()}
async function engClear(){if(!confirm('تمسح ملفات المحرك من جهازك؟ هتحتاج تنزّلها تاني قبل التسميع الذكي.'))return;
 try{if(ENG.tl)await ENG.tl.dispose()}catch(e){}
 try{await caches.delete('tilawa-models')}catch(e){}
 ENG.tl=null;ENG.state='idle';ENG.pct=0;render()}
function engCard(){const st=ENG.state;let inner='';
 if(st==='ready')inner=`<div class="row sp"><span class="chip" style="color:var(--ok)">${ic('check',14)} جاهز — التحليل على جهازك</span><button class="btn sm sec" onclick="engClear()">مسح الملفات</button></div><p class="sub" style="margin:8px 0 0">الصوت ما بيخرجش من جهازك. المحرك يقارن كلمة بكلمة ويقول الصحيح والغلط والناقص والزيادة، لكنه ما يحكمش على التجويد (المدود والمخارج).</p>`;
 else if(st==='loading')inner=`<p class="sub" id="engstage">${esc(ENG.stageTxt)}</p><div class="bar" id="engbar"><i style="width:${ENG.pct}%"></i></div><div class="row sp" style="margin-top:6px"><span class="sub">مرة واحدة بس، وبعدها يشتغل من غير إنترنت</span><span class="chip" id="engpct">${AR(ENG.pct)}٪</span></div>`;
 else if(st==='error')inner=`<div class="note">${esc(ENG.msg)}</div><button class="btn sm" onclick="engLoad()">حاول تاني</button><p class="sub" style="margin-top:8px">ولو مش شغال خالص، التسجيل والتقييم الذاتي شغالين عادي تحت.</p>`;
 else inner=`<p class="sub" style="margin:0 0 10px">التسميع الذكي بيسمع تلاوتك ويقارنها بالآية كلمة بكلمة، كله على جهازك، من غير سيرفر ولا اشتراك.</p><button class="btn" onclick="engLoad()">${ic('sparkle',16)} نزّل المحرك (٤٧ ميجا، مرة واحدة)</button><p class="sub" style="margin-top:8px">أول مرة بس — الأفضل على واي فاي. بعد كده بيشتغل من غير إنترنت.</p>`;
 return `<div class="card"><h3>${ic('sparkle',18)} التسميع الذكي</h3>${inner}</div>`}
function liveBox(){return `<div style="margin-top:14px"><div class="bar"><i id="engprog" style="width:${ENG.pct2}%"></i></div>
 <div class="row sp" style="margin-top:6px"><span class="sub" id="engcur">جارٍ الاستماع…</span><span class="chip" id="engpct2">${AR(ENG.pct2)}٪</span></div>
 <div class="bar" style="height:5px;margin-top:6px"><i id="englev" style="width:0%;background:var(--ok)"></i></div></div>`}
function liveLevel(db){const el=document.getElementById('englev');if(!el)return;const p=Math.max(0,Math.min(100,(db+60)*100/55));el.style.width=p+'%'}
function livePos(e){const t=ENG.total||0;if(!t)return;
 const w=e.observed&&e.observed[0]&&e.observed[0].word;
 const ix=w?ENG.indexOf(w):-1;const done=ix>=0?ix+1:ENG.pct2*t/100;
 ENG.pct2=Math.round(done/t*100);
 const b=document.getElementById('engprog');if(b)b.style.width=ENG.pct2+'%';
 const c=document.getElementById('engpct2');if(c)c.textContent=AR(ENG.pct2)+'٪';
 const cur=document.getElementById('engcur');if(cur&&w)cur.textContent='الآية '+AR(w.ayah)+' — الكلمة '+AR(w.word);
 const box=document.getElementById('engayah');
 if(box&&ix>=0){const prev=box.querySelector('.w.cur');if(prev)prev.classList.remove('cur');const n=box.querySelector('.w[data-i="'+(ix+1)+'"]');if(n)n.classList.add('cur')}}
function engIndex(list){const m=new Map();list.forEach((x,k)=>m.set(x.a+':'+x.i,k));return w=>{const k=m.get(w.ayah+':'+w.word);return k===undefined?-1:k}}
function tStartSmart(){const M=ENG.mod;if(!M||!ENG.tl){T.err='المحرك مش جاهز.';render();return}
 let prepared=null;try{prepared=M.prepareMicrophone()}catch(e){}   // must happen inside the tap (iOS Safari)
 T.err='';T.heard='';T.res=null;T.url=null;T.rec=true;T.smart=true;
 const exp=wordsOf(T.s,T.f,T.t);ENG.total=exp.length;ENG.pct2=0;ENG.pcm=[];ENG.evs=[];ENG.indexOf=engIndex(exp);
 render();
 (async()=>{
  try{
   const s=ENG.tl.startMemorization({surah:T.s,fromAyah:T.f,toAyah:T.t});ENG.sess=s;
   s.subscribe(e=>{ENG.evs.push(e);if(e.type==='position')livePos(e)});
   s.onAudio(pcm=>{if(ENG.pcm.length<PCM_MAX)ENG.pcm.push(Int16Array.from(pcm,x=>{const v=x<-1?-1:x>1?1:x;return v<0?v*32768:v*32767}))});
   const mic=await ENG.tl.listen(s,{prepared,onLevel:liveLevel,onError:e=>{if(window.console)console.warn(e)}});
   ENG.mic=mic;
  }catch(e){T.rec=false;ENG.sess=null;T.err=micErr(e);render()}
 })()}
function micErr(e){const r=String(e&&(e.reason||e.name||e.message)||e);
 if(/denied|NotAllowed/i.test(r))return 'الميكروفون مقفول. من إعدادات المتصفح، اسمح للموقع باستخدام الميكروفون وجرّب تاني.';
 if(/insecure/i.test(r))return 'لازم تفتح التطبيق على https عشان الميكروفون يشتغل.';
 return 'ما قدرتش أفتح الميكروفون: '+r.slice(0,120);}
async function tStopSmart(){T.rec=false;render();
 try{if(ENG.mic)await ENG.mic.stop();else if(ENG.sess)await ENG.sess.end()}catch(e){if(window.console)console.warn(e)}
 const evs=ENG.evs.slice();
 ENG.mic=null;ENG.sess=null;
 const exp=wordsOf(T.s,T.f,T.t);
 const r=smartScore(exp,evs);
 T.url=wavURL(ENG.pcm);ENG.pcm=[];
 if(!evs.filter(e=>e.type==='position').length){T.res={mode:'manual',res:exp.map(e=>({...e,st:'ok'})),pct:100,exp,noheard:true};T.err='المحرك ما سمعش صوت. اتأكد إن الميكروفون شغال وإنك قريب منه.'}
 else T.res={mode:'auto',engine:true,...r,exp};
 render()}
function smartScore(exp,evs){const pos=exp.map(e=>({...e,st:'ok'}));const idx=engIndex(exp);
 const wOf=o=>{if(!o||!o.ayah)return -1;return idx({ayah:o.ayah,word:o.word})};
 const locked=[];
 for(const e of evs){if(e.type!=='position'||e.state!=='locked')continue;const o=e.observed&&e.observed[0];if(!o)continue;const i=wOf(o.word);if(i>=0)locked.push(i)}
 let prev=-1,front=-1;
 for(const i of locked){if(i>front)front=i;
  if(i>prev+1){for(let x=prev+1;x<i;x++)pos[x].st='miss'}      // a jump forward: the words in between were not recited
  if(i>prev)prev=i}
 for(let i=front+1;i<pos.length;i++)pos[i].st='miss';           // never reached
 let extra=0;
 for(const e of evs){if(e.type!=='checker')continue;const L=e.location||{};
  if(e.errorClass==='added_word'){if(e.state==='confirmed')extra++;continue}
  if(e.state!=='confirmed')continue;
  const i=idx({ayah:L.ayah,word:L.word});if(i<0)continue;
  pos[i].st=e.errorClass==='wrong_word'?'bad':'miss'}
 const ok=pos.filter(x=>x.st==='ok').length;
 return {res:pos,pct:pos.length?Math.round(ok/pos.length*100):0,extra}}
function wavURL(chunks){let n=0;for(const c of chunks)n+=c.length;if(!n)return null;
 const buf=new ArrayBuffer(44+n*2),v=new DataView(buf);const ws=(o,str)=>{for(let i=0;i<str.length;i++)v.setUint8(o+i,str.charCodeAt(i))};
 ws(0,'RIFF');v.setUint32(4,36+n*2,true);ws(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,n*2,true);
 let o=44;for(const c of chunks)for(let i=0;i<c.length;i++){v.setInt16(o,c[i],true);o+=2}
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))}

function tasmee(){if(ctx.chunk){Object.assign(T,{s:ctx.chunk.s,f:ctx.chunk.f,t:ctx.chunk.t,res:null,url:null,heard:'',err:''});ctx={}}
 const cnt=Q.surahs[T.s-1].c;
 return `<h1>التسميع</h1><p class="sub">اتلُ من حفظك، وأقولك الكلمات الغلط والناقصة.</p>
 <div class="card"><div class="row"><div><label>السورة</label><select id="ts" onchange="tPick()">${opts(T.s)}</select></div><div><label>من</label><select id="tf" onchange="tPick()">${nopts(cnt,T.f)}</select></div><div><label>إلى</label><select id="tt" onchange="tPick()">${nopts(cnt,T.t)}</select></div></div>
 <label style="margin-top:10px"><input type="checkbox" id="th" ${T.hide?'checked':''} onchange="T.hide=this.checked;render()"> إخفاء النص أثناء التسميع</label></div>
 ${engCard()}
 ${T.res?tResult():`<div class="card" style="text-align:center">${T.hide?`<div style="color:var(--gold)">${ic('eye',48)}</div><p class="sub">النص مخفي. ابدأ واتلُ ${AR(T.t-T.f+1)} آية من ${esc(sname(T.s))}.</p>`:`<div class="ayahs" id="engayah">${mkAyahHTML(T.s,T.f,T.t,0,0,1)}</div>`}
 <button class="btn ${T.rec?'bad rec':''}" style="min-width:200px" onclick="${T.rec?'tStop()':'tStart()'}">${T.rec?ic('stop',18)+' إنهاء':ic('mic',18)+' '+(ENG.state==='ready'?'ابدأ التسميع الذكي':'ابدأ التسجيل')}</button>
 ${T.rec?liveBox():''}${T.err?`<div class="note">${esc(T.err)}</div>`:''}</div>`}
 ${asrPanel()}`}
function asrPanel(){const m=S.asr;
 const status=m==='off'?'<span class="chip">التعرف التلقائي: مُغلق (التسجيل والتقييم الذاتي يعملان)</span>':m==='local'?'<span class="chip" style="color:var(--ok)">التعرف التلقائي: على الجهاز فقط</span>':'<span class="chip" style="color:var(--warn)">التعرف التلقائي: عبر خدمة المتصفح (قد يُرسل الصوت)</span>';
 let body='';
 if(m!=='off')body=`<button class="btn sm sec" onclick="asrSet('off')">إيقاف التعرف التلقائي</button>`;
 else if(!T.srOK)body='<p class="sub">متصفحك لا يدعم التعرف التلقائي على الكلام. التسجيل والتقييم الذاتي متاحان بالكامل.</p>';
 else if(T.ask)body=`<div class="note"><b>قبل التفعيل، اقرأ هذا:</b><br>التعرف التلقائي يستخدم خدمة التعرف على الكلام الموجودة في متصفحك. ${T.localAvail?'متصفحك يدعم العربية على الجهاز، وسنطلب المعالجة على الجهاز فقط ولا يُرسل الصوت.':'<b>متصفحك لا يوفّر التعرف العربي على الجهاز، لذا قد يُرسل المتصفح صوت الميكروفون إلى خوادم مزوّده (مثل Apple أو Google) لتحويله إلى نص</b>، وتطبّق عليه سياسة خصوصية ذلك المزوّد، ولا نتحكم فيه ولا نستقبله نحن.'}<br>التطبيق نفسه لا يرفع أي صوت لأي خادم. والتسجيل الذي تسمعه محفوظ في ذاكرة الصفحة فقط ويُمسح عند إغلاقها.</div><div class="row"><button class="btn sm" onclick="asrSet('${T.localAvail?'local':'cloud'}')">أفهم وأوافق</button><button class="btn sm sec" onclick="T.ask=false;render()">لا، شكرا</button></div>`;
 else body=`<button class="btn sm" onclick="asrAsk()">تفعيل التعرف التلقائي (اختياري)</button><p class="sub" style="margin-top:8px">مغلق افتراضيا. يمكنك التسميع بالتسجيل والتقييم الذاتي دون تفعيله.</p>`;
 return `<div class="card"><h3>${ic('mic',18)} التعرف التلقائي على الكلام</h3>${status}<div style="margin-top:10px">${body}</div>
 <div class="note">${ic('warn',16)} التعرف التلقائي مساعد تقريبي: يحتاج إنترنت في أغلب المتصفحات، ويلتقط الكلمات فقط، <b>ولا يقيّم التجويد أو المدود أو المخارج</b>، وقد يخطئ خاصة على الآيفون. الحكم لشيخك.</div></div>`}
function asrAsk(){T.ask=true;render()}
function asrSet(v){S.asr=v;T.ask=false;save();render()}

function tPick(){let s=+$('#ts').value,f=+$('#tf').value,t=+$('#tt').value;const c=Q.surahs[s-1].c;if(s!==T.s){f=1;t=Math.min(c,3)}if(t<f)t=f;Object.assign(T,{s,f,t,res:null,url:null});render()}
async function tStart(){if(ENG.state==='ready'&&ENG.tl){return tStartSmart()}T.err='';T.heard='';T.final='';
 try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){T.err='لم أتمكن من فتح الميكروفون. اسمح بالوصول للميكروفون من إعدادات المتصفح.';render();return}
 chunks=[];try{mr=new MediaRecorder(stream);mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.start()}catch(e){mr=null}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(SR&&S.asr!=='off'){try{sr=new SR();sr.lang='ar-SA';if(S.asr==='local'){try{sr.processLocally=true}catch(_){}}sr.continuous=true;sr.interimResults=true;
  sr.onresult=e=>{let fin='',tmp='';for(let i=0;i<e.results.length;i++){(e.results[i].isFinal?fin+=e.results[i][0].transcript+' ':tmp+=e.results[i][0].transcript+' ')}T.final=fin;T.heard=(fin+tmp).trim();const p=document.querySelector('.card p.sub');if(p&&T.rec)p.textContent='سمعتُ: '+T.heard};
  sr.onerror=e=>{T.srErr=e.error;if(['language-not-supported','service-not-allowed','not-allowed'].includes(e.error))T.err='التعرف التلقائي غير متاح بهذا الإعداد. سجّل وقيّم نفسك يدويا.'};sr.onend=()=>{if(T.rec&&sr){try{sr.start()}catch(_){}}};sr.start()}catch(e){sr=null}}
 T.rec=true;render()}
function tStop(){if(T.smart){T.smart=false;return tStopSmart()}T.rec=false;const finish=()=>{stream&&stream.getTracks().forEach(t=>t.stop());
  const done=()=>{T.url=chunks.length?URL.createObjectURL(new Blob(chunks,{type:(mr&&mr.mimeType)||'audio/mp4'})):null;
   const exp=wordsOf(T.s,T.f,T.t);const txt=T.heard||'';
   if(txt.trim()){const r=align(exp,txt);T.res={mode:'auto',...r,exp}}else T.res={mode:'manual',res:exp.map(e=>({...e,st:'ok'})),pct:100,exp,noheard:true};render()};
  if(mr&&mr.state!=='inactive'){mr.onstop=done;mr.stop()}else done()};
 if(sr){const s=sr;sr=null;s.onend=null;try{s.stop()}catch(_){}}setTimeout(finish,450)}
function tResult(){const r=T.res,col=r.pct>=90?'var(--ok)':r.pct>=60?'var(--warn)':'var(--bad)';
 const bad=r.res.filter(x=>x.st!=='ok');
 const msg=r.mode==='manual'?(r.noheard?(S.asr==='off'?'التعرف التلقائي مُغلق: استمع لتسجيلك ثم اضغط على الكلمات التي أخطأت فيها وستُحسب النسبة.':'لم يُلتقط كلام من التعرف الصوتي. استمع لتسجيلك ثم اضغط على الكلمات التي أخطأت فيها.'):'التقييم الذاتي'):'';
 return `<div class="card" style="text-align:center"><label>${r.mode==='manual'?'نسبة الحفظ (تقييم ذاتي)':r.engine?'نسبة الحفظ (تحليل على جهازك)':'نسبة الحفظ (تقريبية)'}</label><div class="ring" style="background:conic-gradient(${col} ${r.pct*3.6}deg,var(--bg2) 0)"><span>${AR(r.pct)}٪</span></div>
 ${r.mode==='auto'?`<span class="chip">كلمات: ${AR(r.res.length)}</span><span class="chip">صحيحة: ${AR(r.res.filter(x=>x.st==='ok').length)}</span><span class="chip">زيادة: ${AR(r.extra)}</span>`:''}
 ${msg?`<div class="note">${msg}</div>`:''}
 ${T.url?`<p class="sub" style="margin:10px 0 4px">${ic('head',16)} تسجيلك</p><audio controls src="${T.url}" style="width:100%"></audio>`:''}</div>
 <div class="card"><h3>النص مع الملاحظات</h3><div class="ayahs" id="tres">${tHTML(r)}</div>
 <p class="sub"><span class="w ok">صحيحة</span> <span class="w bad">خاطئة</span> <span class="w miss">ناقصة/لم تُسمع</span>${r.mode==='manual'?' — اضغط الكلمة لتبديل الحالة':''}</p></div>
 <div class="card"><h3>ملاحظات الأخطاء</h3>${bad.length?bad.map(x=>`<div class="mistake">الآية ${AR(x.a)}: كلمة «${esc(x.w)}» ${x.st==='bad'?'— '+(x.said?'قلت «'+esc(x.said)+'»':'قراءة خاطئة'):'— لم تُسمع أو نُسيت'}</div>`).join(''):'<p style="color:var(--ok)">ما شاء الله، لا أخطاء!</p>'}</div>
 <div class="row"><button class="btn" onclick="tSave()">حفظ النتيجة</button><button class="btn sec" onclick="T.res=null;T.url=null;render()">إعادة</button>${r.mode==='auto'?'<button class="btn sec" onclick="tManual()">تصحيح يدوي</button>':''}</div>`}
function tHTML(r){let h='',last=0;r.res.forEach((x,i)=>{if(x.a!==last){if(last)h+=` <span class="num">${AR(last)}</span> `;last=x.a}h+=`<span class="w ${x.st==='ok'?'ok':x.st==='bad'?'bad':'miss'}" ${r.mode==='manual'?`onclick="tTog(${i})" style="cursor:pointer"`:''}>${esc(x.w)}</span> `});return h+` <span class="num">${AR(last)}</span>`}
function tTog(i){const x=T.res.res[i];x.st=x.st==='ok'?'miss':'ok';T.res.pct=Math.round(T.res.res.filter(y=>y.st==='ok').length/T.res.res.length*100);render()}
function tManual(){T.res.mode='manual';T.res.noheard=false;render()}
function tSave(){S.tasmee.push({s:T.s,f:T.f,t:T.t,pct:T.res.pct,at:today()});save();markDay();alert('تم حفظ نتيجتك: '+AR(T.res.pct)+'٪');}
/* ---------- MAQAMAT ---------- */
const MQ=[
{id:'bayati',n:'بيات',c:[0,150,300,500,700,800,1000],d:'أشهر مقام في التلاوة المصرية. نغمته دافئة وحنونة، ويُستخدم كثيرا في الأذان وافتتاح التلاوة.',how:'ابدأ من القرار (دو مثلا)، ثاني درجة ربع تون أقل من ري، ثالث درجة نصف تون أقل من مي.',tip:'أسهل مقام للمبتدئ: ثبّت الدرجة الثانية "المنخفضة" بالأذن، وغنّي السلم ببطء صعودا وهبوطا.',q:'مقام بيات تلاوة قرآن'},
{id:'rast',n:'رست',c:[0,200,350,500,700,900,1050],d:'أصل المقامات الشرقية. نغمته وقورة ومستقرة وهادئة، وكثيرا ما يُقرأ به في الصباح وفي الدعاء.',how:'درجتاه الثالثة والسابعة "نصف بيمول" أي ربع تون أقل من السلم الكبير الغربي.',tip:'قارنه بالسلم الكبير (عجم): الفرق في الدرجة الثالثة، اسمع الفرق عدة مرات قبل الغناء.',q:'مقام رست تلاوة قرآن'},
{id:'hijaz',n:'حجاز',c:[0,100,400,500,700,800,1000],d:'نغمة شجية فيها مسافة واسعة (ثانية زائدة) بين الدرجتين الثانية والثالثة، تعطي طابعا حزينا مؤثرا.',how:'خطوات الثلاثية الأولى: نصف تون ثم ١٫٥ تون ثم نصف تون.',tip:'القفزة الواسعة هي مفتاحه: تدرّب عليها وحدها (الدرجة ٢ إلى ٣) قبل السلم كاملا.',q:'مقام حجاز تلاوة قرآن'},
{id:'nahawand',n:'نهاوند',c:[0,200,300,500,700,800,1100],d:'يشبه السلم الصغير الغربي. نغمته رقيقة وعاطفية، وشائع في التلاوة والأغاني.',how:'خطواته بالتون: ١، ½، ١، ١، ½، ١٫٥، ½ (في صورته الأشهر).',tip:'غنّه كسلم صغير مألوف لأذنك، ثم ابحث عنه في تلاوة حقيقية.',q:'مقام نهاوند تلاوة قرآن'},
{id:'ajam',n:'عجم',c:[0,200,400,500,700,900,1100],d:'يطابق السلم الكبير الغربي. مشرق وواضح ومفرح، أقرب المقامات لأذن المبتدئ.',how:'خطواته: ١، ١، ½، ١، ١، ١، ½.',tip:'ابدأ به لتدريب أذنك على ثبات القرار قبل المقامات ذات أرباع التون.',q:'مقام عجم تلاوة قرآن'},
{id:'saba',n:'صبا',c:[0,150,300,400,700,800,1000],d:'مقام حزين مؤثر جدا، يتميز بنغمة منخفضة في الدرجة الرابعة تعطي إحساسا بالأسى.',how:'ثلاثيته الأولى: ¾ ثم ¾ ثم ½ تون ويستقر مع نغمة رابعة منخفضة.',tip:'غير مناسب كبداية لمبتدئ، اسمعه كثيرا قبل أن تغنّيه.',q:'مقام صبا تلاوة قرآن'},
{id:'sika',n:'سيكا',c:null,d:'مقام قريب من رست في الشكل لكن قراره على نغمة السيكا (مي نصف بيمول)، وله طابع خاص يحتاج أذنا مدرّبة.',how:'لا أضع له تمرين قياس لأن ضبط درجاته المتأرجحة يختلف بين المدارس.',tip:'اسمعه من أهل الفن أولا، وتعلّمه مع معلم.',q:'مقام سيكا تلاوة قرآن'}];
const NOTES=[['دو',0],['ري',2],['مي',4],['فا',5],['صول',7],['لا',9],['سي',11]];
let M={id:'bayati',tonic:'auto',rec:false,res:null,live:'',ref:null};
function maqam(){const m=MQ.find(x=>x.id===M.id);
 return `<h1>المقامات</h1><p class="sub">تعرّف على المقام بأذنك أولا، ثم تدرّب.</p>
 <div class="row" style="overflow-x:auto;flex-wrap:nowrap;padding-bottom:6px">${MQ.map(x=>`<button class="btn sm ${x.id===M.id?'':'sec'}" onclick="M.id='${x.id}';M.res=null;render()">${x.n}</button>`).join('')}</div>
 <div class="card gold"><h3 style="font-size:20px;color:var(--gold2)">مقام ${m.n}</h3><p>${m.d}</p><p class="sub"><b>الشكل:</b> ${m.how}</p><p class="sub"><b>نصيحة للحفظ:</b> ${m.tip}</p>
 ${m.c?`<p class="sub" style="margin-bottom:4px"><b>درجات السلم (سنت من القرار):</b></p><div class="row" style="gap:6px">${m.c.concat([1200]).map((c,i)=>`<span class="chip" style="font-size:14px;color:var(--gold2)" dir="ltr">${c}</span>`).join('')}</div><p class="sub" style="margin-top:8px">١٠٠ سنت = نصف تون. القيم تقريبية وتختلف قليلا بين المدارس.</p>`:''}
 <a class="btn sm sec" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.q)}">${ic('search',16)} ابحث عن أمثلة للسماع</a></div>
 ${m.c?mPractice(m):''}
 <div class="card"><h3>طريقة سهلة للحفظ</h3><ul><li>تعلّم مقاما واحدا في الأسبوع، ابدأ بعجم ثم رست ثم بيات.</li><li>غنّ السلم صعودا وهبوطا ببطء ٥ دقائق يوميا مع نغمة القرار.</li><li>اسمع ٣ دقائق من تلاوة بنفس المقام، ثم حاول تمييز نغمته.</li><li>سجّل صوتك وقارنه بالأصل.</li></ul></div>`}
function mPractice(m){const r=M.res;return `<div class="card"><h3>${ic('mic',18)} تمرين المقام</h3><p class="sub">اختر القرار (أو اتركه تلقائي: أول نغمة تثبت عليها)، ثم غنّ سلم ${m.n} صعودا وهبوطا بصوت واضح.</p>
 <div class="row"><div><label>القرار</label><select id="mt" onchange="M.tonic=this.value"><option value="auto">تلقائي</option>${NOTES.map(n=>`<option value="${n[1]}" ${M.tonic==n[1]?'selected':''}>${n[0]}</option>`).join('')}</select></div>
 <button class="btn sm sec" onclick="mRef()">${ic('vol',16)} سماع نغمات السلم (مرجع)</button></div>
 <p class="sub">نغمات المرجع صفّارة إلكترونية لضبط الدرجات فقط، وليست تلاوة.</p>
 <div style="text-align:center;margin:10px 0"><div class="big" id="live">${M.rec?M.live||'…':ic('music',44)}</div><button class="btn ${M.rec?'bad rec':''}" onclick="${M.rec?'mStop()':'mStart()'}">${M.rec?ic('stop',18)+' إنهاء':ic('mic',18)+' ابدأ التمرين'}</button></div>
 ${r?`<div class="ring" style="background:conic-gradient(${r.pct>=70?'var(--ok)':r.pct>=40?'var(--warn)':'var(--bad)'} ${r.pct*3.6}deg,var(--bg2) 0)"><span>${r.ok?AR(r.pct)+'٪':'—'}</span></div><p style="text-align:center">${esc(r.msg)}</p>${r.hist?`<div class="scale">${r.hist.map((h,i)=>`<div style="height:${Math.max(6,h*0.9)}px"><i style="height:100%;background:${h>=15?'var(--ok)':'var(--gold)'}"></i><small>${AR(m.c[i])}</small></div>`).join('')}</div><p class="sub" style="margin-top:22px">نسبة الثبات على كل درجة (٪ من النغمات التي غنّيتها).</p>`:''}${M.url?`<audio controls src="${M.url}" style="width:100%"></audio>`:''}`:''}
 <div class="note">${ic('warn',16)} نسبة تقريبية فقط: تحلل ارتفاع صوتك وتقارنه بدرجات السلم (بسماحية ±${TOL} سنت). تتأثر بالضوضاء وجودة الميكروفون وانزلاق الصوت، ولا تُغني عن معلم يسمعك.</div></div>`}
const TOL=35;let AC,mst,mproc,pitches,mrec,mch;
function mRef(){const m=MQ.find(x=>x.id===M.id);const ctx=new (window.AudioContext||window.webkitAudioContext)();const base=M.tonic==='auto'?146.83:146.83*Math.pow(2,(+M.tonic-2)/12);
 const seq=[...m.c,1200];seq.forEach((c,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=base*Math.pow(2,c/1200);o.connect(g);g.connect(ctx.destination);const t=ctx.currentTime+i*.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.05);g.gain.linearRampToValueAtTime(0,t+.65);o.start(t);o.stop(t+.7)})}
function detect(buf,sr){let n=buf.length,rms=0;for(let i=0;i<n;i++)rms+=buf[i]*buf[i];rms=Math.sqrt(rms/n);if(rms<.015)return -1;
 const minL=Math.floor(sr/800),maxL=Math.floor(sr/70);let best=-1,bv=0;const c=new Float32Array(maxL+1);
 for(let l=minL;l<=maxL;l++){let s=0;for(let i=0;i<n-l;i++)s+=buf[i]*buf[i+l];c[l]=s}
 let c0=0;for(let i=0;i<n;i++)c0+=buf[i]*buf[i];
 for(let l=minL+1;l<maxL;l++){if(c[l]>c[l-1]&&c[l]>=c[l+1]&&c[l]>bv){bv=c[l]}}
 for(let l=minL+1;l<maxL;l++){if(c[l]>c[l-1]&&c[l]>=c[l+1]&&c[l]>=bv*.9){best=l;break}}
 if(best<0||bv/c0<.5)return -1;const a=c[best-1],b=c[best],d=c[best+1];const sh=(a-d)/(2*(a-2*b+d)||1);return sr/(best+sh)}
async function mStart(){try{mst=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){alert('اسمح بالوصول للميكروفون');return}
 AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')await AC.resume();const src=AC.createMediaStreamSource(mst);
 const an=AC.createAnalyser();an.fftSize=2048;src.connect(an);pitches=[];mch=[];try{mrec=new MediaRecorder(mst);mrec.ondataavailable=e=>e.data.size&&mch.push(e.data);mrec.start()}catch(e){mrec=null}
 const buf=new Float32Array(2048);M.rec=true;M.res=null;M.url=null;render();
 mproc=setInterval(()=>{an.getFloatTimeDomainData(buf);const f=detect(buf,AC.sampleRate);if(f>0){pitches.push(1200*Math.log2(f/55));const e=document.getElementById('live');const nm=Math.round(12*Math.log2(f/440));if(e)e.textContent=Math.round(f)+' Hz'}},50)}
function mStop(){clearInterval(mproc);M.rec=false;const fin=()=>{mst.getTracks().forEach(t=>t.stop());AC.close();M.url=mch.length?URL.createObjectURL(new Blob(mch,{type:(mrec&&mrec.mimeType)||'audio/mp4'})):null;M.res=mScore();render()};
 if(mrec&&mrec.state!=='inactive'){mrec.onstop=fin;mrec.stop()}else fin()}
function mScore(){const m=MQ.find(x=>x.id===M.id);
 // stable frames: median-smoothed, kept if neighbors within 40 cents
 const p=pitches,st=[];for(let i=2;i<p.length-2;i++){const w=p.slice(i-2,i+3);const md=[...w].sort((a,b)=>a-b)[2];if(w.every(x=>Math.abs(x-md)<40))st.push(md)}
 if(st.length<25)return{ok:false,pct:0,msg:'لم أسمع نغمات ثابتة كافية. غنّ بصوت أوضح وأقرب للميكروفون وثبّت كل نغمة لحظة.'};
 let tonic;if(M.tonic==='auto'){tonic=st.slice(0,12).sort((a,b)=>a-b)[6]}else{const semi=+M.tonic;// closest cents-class of chosen note (A=440 reference, 55Hz base => A1 = 0 cents mod 1200 at 3*100?) 
  const ref=((semi+3)%12)*100; // base is 55Hz = A; semitone offset from A
  // choose the class nearest to the first sung notes
  const first=st.slice(0,12).sort((a,b)=>a-b)[6];let d=((ref-first)%1200+1800)%1200-600;tonic=first+d}
 const deg=m.c.concat([1200]);const hist=m.c.map(()=>0);let hit=0;
 st.forEach(x=>{let r=((x-tonic)%1200+1200)%1200,bi=-1,bd=1e9;deg.forEach((c,i)=>{const dd=Math.abs(r-c);if(dd<bd){bd=dd;bi=i}});if(bd<=TOL){hit++;hist[bi%m.c.length]++}});
 const pct=Math.round(hit/st.length*100),tot=st.length;const hp=hist.map(h=>Math.round(h/tot*100*3));
 return{ok:true,pct,hist:hp,msg:pct>=75?'ممتاز! أغلب نغماتك على درجات المقام.':pct>=45?'جيد. بعض النغمات خارج الدرجات، أعد ببطء وركّز على أرباع التون.':'أبعد من درجات المقام. جرّب سماع المرجع أولا ثم أعد.'}}
/* ---------- MORE: sheikhs, about ---------- */
const SH_MEM=[
['محمود خليل الحصري (المعلّم)','أشهر من سجّل المصحف المعلّم: ترتيل بطيء وواضح مع تكرار الطلاب، مناسب جدا لبداية الحفظ وضبط الأحكام.','https://quran.com/reciters/12'],
['محمد صديق المنشاوي (مرتّل)','ترتيل هادئ خاشع وواضح، يُعتمد عليه في المراجعة وضبط الوقف والابتداء.','https://quran.com/reciters/9'],
['مشاري راشد العفاسي','أداء واضح بإيقاع مناسب للحفظ اليومي والمراجعة على الجوال.','https://quran.com/reciters/7'],
['محمود خليل الحصري (مرتّل)','ترتيل منضبط الأحكام ومرجع في التجويد.','https://quran.com/reciters/6']];
const SH_MAQ=[
['عبد الباسط عبد الصمد (مجوّد)','يُعدّ من أعظم القرّاء في التنقل بين المقامات وطول النَّفَس، ومرجع شهير للتعلّم بالأذن.','https://quran.com/reciters/1'],
['مصطفى إسماعيل','من أشهر مدرسة التلاوة المصرية في التنقل بين المقامات والقفلات (مسجلات إذاعة مصر).','https://archive.org/details/Mustafa_Ismail_MP3_Quran'],
['محمد رفعت','رائد المدرسة المصرية، أداء خاشع هادئ ومقامات واضحة (تسجيلات تاريخية).','https://archive.org/details/mohammad-ref3at--reeding-quran-____telawat--khashe3ah---7aflat-mogawwadah'],
['محمود علي البنا','قارئ مصري مشهور بالتلاوة المجوّدة وجمال الأداء المقامي.','http://archive.org/details/Mahmood_Ali_Albana_Mujawwad_MP3_Quran']];
function shCard(a){return a.map(x=>`<div class="card"><h3>${x[0]}</h3><p class="sub">${x[1]}</p><a class="btn sm sec" target="_blank" rel="noopener" href="${x[2]}">${ic('head',16)} استمع</a></div>`).join('')}
function more(){const total=S.mem.reduce((a,m)=>a+(m.t-m.f+1),0);const last=S.tasmee.slice(-5).reverse();
 return `<h1>المزيد</h1>
 <h2>شيوخ للحفظ والتجويد</h2>${shCard(SH_MEM)}
 <h2>شيوخ لتعلّم المقامات</h2>${shCard(SH_MAQ)}<p class="sub">الروابط لمنصات خارجية (القرآن.كوم وأرشيف الإنترنت). الاختيار للتعلّم وليس ترتيبا رسميا.</p>
 <h2>تقدّمك</h2><div class="card"><div class="row"><span class="chip">${ic('flame',16)} ${AR(streak())} يوم</span><span class="chip">${ic('check',16)} ${AR(total)} آية</span><span class="chip">${ic('mic',16)} ${AR(S.tasmee.length)} تسميع</span></div>
 ${last.length?last.map(x=>`<div class="row sp" style="margin:8px 0"><span>${esc(sname(x.s))} ${AR(x.f)}–${AR(x.t)}</span><span class="chip">${AR(x.pct)}٪</span></div>`).join(''):'<p class="sub">لا تسميعات بعد.</p>'}</div>
 <h2>عن التطبيق</h2><div class="card"><p>نص القرآن: <a target="_blank" rel="noopener" href="https://tanzil.net">Tanzil Project</a> (الرسم العثماني، النسخة ١٫١)، منقول حرفيا دون تعديل، برخصة CC BY 3.0، وهو مدمج داخل التطبيق فيعمل بدون إنترنت.</p>
 <p class="sub">التطبيق مساعد للتعلّم ولا يغني عن المعلّم. لا يحكم على التجويد.</p>
 <h3 style="margin-top:14px">الخصوصية</h3><ul><li>تسجيل صوتك وتشغيله يتمان على جهازك فقط ولا يُرفع.</li><li>تحليل نغمات المقام يتم على جهازك فقط.</li><li>التقدم والنتائج محفوظة في جهازك (التخزين المحلي).</li><li>التعرف التلقائي على الكلام اختياري ومُغلق افتراضيا؛ إن فعّلته قد يرسل متصفحك الصوت لمزوّد الخدمة، إلا إذا وُجد دعم عربي على الجهاز.</li><li>التسميع الذكي (محرك tilawa) يعمل بالكامل على جهازك: الصوت لا يُرفع، والنموذج يُنزَّل من موقع التطبيق مرة واحدة ويُخزَّن في المتصفح.</li><li>النص والتطبيق يعملان بدون إنترنت، أما التعرف التلقائي فلا نعد بعمله دون إنترنت.</li></ul></div>`}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
window.__eng=ENG;Object.assign(window,{asrAsk,asrSet,go,planChunk,setPlan,hPick,hDone,tPick,tStart,tStop,tSave,tManual,tTog,mStart,mStop,mRef,engLoad,engClear});
render();

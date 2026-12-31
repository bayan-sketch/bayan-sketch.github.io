/* محرك نماذج الإشراف التعليمي – بيان. كل نموذج صفحة صغيرة تعرّف FORM (الحقول والحساب)، وهذا الملف يتولى العرض والتحقق والمسودة والتوقيع وPDF والإرسال.
   أنواع الحقول: text area num date time sel opts cnt (عدّاد). */
const SCRIPT_URL="https://script.google.com/macros/s/AKfycbwFfwZ6k7rHstvCFpnSuZ82iI-67pLK_AfxCHjwBxGONm1ZFl18x2lRVryZOAcdhjw7/exec";
const $=(s,e)=>(e||document).querySelector(s), $$=(s,e)=>[...(e||document).querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const latin=v=>String(v??"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٫،]/g,".");
const has=v=>v!=null&&String(v).trim()!=="";
const N=v=>has(v)?Number(latin(v)):null;
const rnd=(x,p=1)=>{const k=10**p; return Math.round((x+1e-9)*k)/k;};
const sum=a=>a.reduce((x,y)=>x+(y||0),0);
const gDate=v=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||""); return m?`${m[1]}/${m[2]}/${m[3]}`:(v||"");};
const today=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Riyadh"});
function hijri(){try{const p=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()),g=t=>p.find(x=>x.type===t).value;return `${g("year").replace(/\D/g,"")}/${g("month")}/${g("day")}`;}catch(e){return "";}}
const ic=(k,c="ic")=>`<svg class="${c}"><use href="#i-${k}"/></svg>`;
const COL={a:"var(--navy)",b:"var(--teal)",c:"#B06A4C",d:"var(--red)",e:"#5E6E8F"};
const BAND={"متميز":"#2F7A5B","متمكن":"var(--teal)","كفء":"var(--teal)","نامٍ":"#B06A4C"};

const ICONS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"> <symbol id="i-info" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 3.5h6v2.5H9z"/><path d="M9 11h6M9 15h4"/></symbol> <symbol id="i-a" viewBox="0 0 24 24"><path d="M3 5.5c3-1.3 6-1.3 9 .5 3-1.8 6-1.8 9-.5v13c-3-1.3-6-1.3-9 .5-3-1.8-6-1.8-9-.5z"/><path d="M12 6v13"/></symbol> <symbol id="i-b" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="11" rx="2"/><path d="M8 19h8M12 15v4"/><path d="M7 8.5h6M7 11.5h4"/></symbol> <symbol id="i-c" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9 14.5 2 2 4-4"/></symbol> <symbol id="i-d" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></symbol> <symbol id="i-pen" viewBox="0 0 24 24"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></symbol> <symbol id="i-org" viewBox="0 0 24 24"><path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/></symbol> <symbol id="i-doc" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></symbol> <symbol id="i-rev" viewBox="0 0 24 24"><path d="M6 3h8l4 4v6"/><path d="M14 3v4h4"/><path d="M6 3v18h6"/><path d="M9 11h6M9 15h3"/><path d="m14.5 19 2 2 4-4.5"/></symbol> <symbol id="i-new" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol> <symbol id="i-print" viewBox="0 0 24 24"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></symbol> <symbol id="i-send" viewBox="0 0 24 24"><path d="M20 4 3 11l7 2.5L12.5 21z"/><path d="m10 13.5 4-4"/></symbol> <symbol id="i-note" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol> <symbol id="i-sa" viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.9 7.5 9.5 4.400-1.600 7.500-4.900 7.500-9.500V6z"/><path d="m9 12 2.200 2.200L15.500 10"/></symbol> <symbol id="i-sb" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="11" rx="2"/><path d="M8 19h8M12 15v4"/><path d="M7 8.5h6M7 11.5h4"/></symbol> <symbol id="i-sc" viewBox="0 0 24 24"><path d="M3 5.5c3-1.3 6-1.3 9 .5 3-1.8 6-1.8 9-.5v13c-3-1.3-6-1.3-9 .5-3-1.8-6-1.8-9-.5z"/><path d="M12 6v13"/></symbol> <symbol id="i-sd" viewBox="0 0 24 24"><path d="M12 4 2.500 8.500 12 13l9.500-4.500z"/><path d="M6.500 10.500V16c1.600 1.600 3.400 2.300 5.500 2.300s3.900-.7 5.500-2.300v-5.500M21.500 8.500V14"/></symbol> <symbol id="i-se" viewBox="0 0 24 24"><rect x="4" y="3.500" width="16" height="17" rx="2.500"/><path d="M8 8.500h8M8 12h8M8 15.500h4.500"/></symbol> <symbol id="i-dec" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.4-3.700 3-6 6.500-6 1.700 0 3.200.5 4.300 1.500"/><path d="m14.500 18 2.300 2.300L21.500 15"/></symbol> <symbol id="i-shirt" viewBox="0 0 24 24"><path d="M8.500 3.500 4 6v5h2.500v9.500h11V11H20V6l-4.500-2.500"/><path d="M8.500 3.500c.6 1.900 1.800 2.900 3.500 2.900s2.900-1 3.500-2.900M12 6.400V12"/></symbol></svg>`;
let F, KEY, SECS, TABS, S, R, CUR="info", SHOW=new Set(), codeOk=!SCRIPT_URL, codeName="", codeT, codeSeq=0, lastPdf=null, BUSY=false;
const FD=new Map();                                  /* المسار ← {f,row} */
const newId=()=>[...crypto.getRandomValues(new Uint8Array(15))].map(b=>(b%36).toString(36)).join("");
const blank=()=>{const s={id:newId(),code:"",v:{},t:{},sig:{}}; F.sigs.forEach(g=>s.sig[g.k]={date:hijri()}); F.secs.forEach(c=>c.items.forEach(i=>{if(i.rep) s.t[i.rep]=Array.from({length:i.min||1},()=>({}));}));
  /* البيانات القادمة من بوابة بيان */
  if(window.EMB){ F.info.forEach(f=>{if(has(EMB.info[f.id])) s.v[f.id]=EMB.info[f.id];}); Object.entries(EMB.t||{}).forEach(([k,L])=>{if(s.t[k]&&L.length) s.t[k]=L.map(r=>({...r}));}); s.code=EMB.code; } return s;};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const get=p=>{const a=p.split("."); return a[0]==="v"?S.v[a[1]]:(S.t[a[1]][+a[2]]||{})[a[3]];};
const put=(p,v)=>{const a=p.split("."), o=a[0]==="v"?S.v:S.t[a[1]][+a[2]], k=a[0]==="v"?a[1]:a[3]; if(!has(v)) delete o[k]; else o[k]=v;};
const rowOf=p=>{const a=p.split("."); return a[0]==="v"?S.v:S.t[a[1]][+a[2]];};
const vis=(x,row)=>!x.when||!!x.when(S.v,row||S.v);

/* ---------- التحقق ---------- */
function bad(f,p){ const row=rowOf(p), v=get(p); if(!vis(f,row)) return "";
  if(f.type==="cnt") return "";
  if(!has(v)) return f.opt&&!(f.need&&f.need(S.v,row))?"":"هذا الحقل مطلوب";
  if(f.type==="num"){const n=N(v); if(!isFinite(n)) return "يُكتب رقم"; if(f.int!==false&&!f.pct&&!Number.isInteger(n)) return "يُكتب عدد صحيح"; if(f.min!=null&&n<f.min) return "أقل قيمة "+f.min; if(f.max!=null&&n>f.max) return "أعلى قيمة "+f.max;}
  return f.err?f.err(v,S.v,row)||"":""; }
const itemPaths=i=>i.rep?S.t[i.rep].flatMap((_,k)=>i.fields.map(f=>[f,`t.${i.rep}.${k}.${f.id}`])):(i.fields||[]).map(f=>[f,"v."+f.id]);
const secMiss=s=>s.items.filter(i=>vis(i)).flatMap(i=>itemPaths(i).filter(([f,p])=>bad(f,p)).map(x=>x[1]));
const infoMiss=()=>(accessOk()?[]:["code"]).concat(F.info.filter(f=>bad(f,"v."+f.id)).map(f=>"v."+f.id));
const sigMiss=()=>F.sigs.flatMap(g=>{const c=S.sig[g.k],n=has(c.name),m=n&&c.name!==c.auto; return (g.req||m||c.sig)?[!n&&"n"+g.k,!c.sig&&"s"+g.k].filter(Boolean):[];});
const needCode=()=>F.who==="code"&&!!SCRIPT_URL, accessOk=()=>!needCode()||codeOk;

/* اختيار متعدد: تُحفظ القيم نصاً مفصولاً بفاصلة عربية */
const picks=v=>has(v)?String(v).split("، "):[];
function pick(p,o){ const f=FD.get(p), L=picks(get(p)); if(o===f.none) return put(p,L.includes(o)?null:o);
  const n=L.includes(o)?L.filter(x=>x!==o):L.concat(o); put(p,f.opts.filter(x=>n.includes(x)).join("، ")||null); }

/* ---------- الرسم ---------- */
function ctl(f,p){ const v=get(p), id="i_"+p.replace(/\./g,"_");
  if(f.type==="opts") return `<div class="opts ${f.lg?"lg":""}" ${f.opts.every(o=>String(o).length<2)?`style="grid-template-columns:repeat(${f.opts.length},minmax(0,1fr))"`:""} role="group" aria-label="${esc(f.label||f.id)}">${f.opts.map(o=>{const [l,c]=[].concat(o); return `<button type="button" class="op ${c||""}" data-set="${p}" data-v="${esc(l)}" aria-pressed="${v===l}">${esc(l)}</button>`;}).join("")}</div>`;
  if(f.type==="multi"){ const L=picks(v); return `<div class="opts multi" role="group" aria-label="${esc(f.label||f.id)}">${f.opts.concat(f.none||[]).map(o=>`<button type="button" class="op ck ${o===f.none?"non":""}" data-multi="${p}" data-v="${esc(o)}" aria-pressed="${L.includes(o)}">${esc(o)}</button>`).join("")}</div>`; }
  if(f.type==="sel") return `<select id="${id}" data-in="${p}"><option value="">—</option>${f.opts.map(o=>`<option ${v===o?"selected":""}>${esc(o)}</option>`).join("")}</select>`;
  if(f.type==="area") return `<textarea id="${id}" data-in="${p}" maxlength="2000" placeholder="${esc(f.ph||"")}">${esc(v)}</textarea>`;
  if(f.type==="cnt") return `<div class="stp"><button type="button" data-step="-1" data-p="${p}" aria-label="إنقاص">−</button><output data-out="${p}" aria-live="polite">${v||0}</output><button type="button" data-step="1" data-p="${p}" aria-label="زيادة">+</button></div>`;
  const t=f.type==="date"||f.type==="time"?f.type:"text", inp=`<input id="${id}" data-in="${p}" type="${t}" ${f.type==="num"?'inputmode="decimal"':""} maxlength="200" autocomplete="off" placeholder="${esc(f.ph||"")}" value="${esc(v)}">`;
  return f.pct||f.unit?`<div class="inu">${inp}<span>${f.pct?"%":f.unit}</span></div>`:inp; }
function fieldHTML(f,p,solo){ FD.set(p,f); const o=f.type==="opts"||f.type==="cnt"||f.type==="multi";
  return `<div class="f ${f.wide||f.type==="area"?"w":""}" data-f="${p}">${f.label&&!solo?`<label ${o?"":`for="i_${p.replace(/\./g,"_")}"`}>${f.label}${f.opt||f.type==="cnt"?"":'<span class="req" aria-hidden="true">*</span>'}</label>`:""}${ctl(f,p)}${f.hint?`<small class="hint">${f.hint}</small>`:""}<small class="fld-msg"></small></div>`; }
function itemHTML(i,key){
  if(i.sub) return `<p class="sub-t" data-item="${key}">${i.sub}</p>`;
  if(i.rep){ const L=S.t[i.rep]; return `<div data-item="${key}" data-rep="${i.rep}">${i.d?`<p class="sec-n">${i.d}</p>`:""}${L.map((r,k)=>`<div class="rowc"><div class="rowc-h"><span class="num">${k+1}</span><span>${i.one} <span data-rt="${i.rep}.${k}"></span></span>${L.length>(i.min||1)?`<button type="button" class="rm-stu" data-rm="${i.rep}.${k}" aria-label="حذف ${i.one} ${k+1}">×</button>`:""}</div><div class="fs">${i.fields.map(f=>fieldHTML(f,`t.${i.rep}.${k}.${f.id}`)).join("")}</div><div class="auto" data-ra="${i.rep}.${k}"></div></div>`).join("")}${L.length<i.max?`<button type="button" class="add-stu" data-add="${i.rep}"><span class="pl">+</span>${i.add}</button>`:""}</div>`; }
  const main=i.fields.filter(f=>!f.case), cs=i.fields.filter(f=>f.case), solo=main.length===1&&!main[0].label;
  return `<div class="item" data-item="${key}"><div class="item-h">${i.n?`<div class="num">${i.n}</div>`:""}<div class="item-t">${i.t}${i.mx?`<span class="mx">${i.mx}</span>`:""}${i.d?`<small>${i.d}</small>`:""}</div><div class="sc val" hidden></div></div>
  ${i.x||""}  ${cs.length?`<div class="row">${cs.map(f=>{FD.set("v."+f.id,f); return `<div class="case"><span>${f.label}<i class="${f.plus?"plus":""}">${f.per}</i></span>${ctl(f,"v."+f.id)}</div>`;}).join("")}</div>`:""}
  ${main.length?`<div class="fs">${main.map(f=>fieldHTML(f,"v."+f.id,solo)).join("")}</div>`:""}<div class="auto"></div><p class="warnl"></p></div>`; }
function renderSec(s){ const p=$(`.pane[data-pane="${s.k}"] .block-b`); p.innerHTML=`${s.note?`<p class="sec-n">${s.note}</p>`:""}${s.live?'<div class="live"></div>':""}${s.items.map((i,k)=>itemHTML(i,s.k+"."+k)).join("")}`; }
const shell=()=>{ document.body.insertAdjacentHTML("afterbegin",`${ICONS}
<header class="hero"><div class="hero-in"><img class="logo" src="../ishraf/assets/logo.png" alt="بيان" width="122" height="46"><span class="sep" aria-hidden="true"></span><div><h1>${F.title}</h1>${F.sub?`<p>${F.sub}</p>`:""}</div></div></header>
<div class="shell"><nav class="tabs" aria-label="أقسام النموذج">${F.max?`<div class="sumbar"><span>المجموع</span><b id="sum">0</b><span>من ${F.max}</span><span class="prog"><i id="sumBar"></i></span></div>`:""}<div class="tabs-in" id="tabs" role="tablist"></div></nav>
<main class="wrap"><div class="pane" data-pane="info">${F.guide?`<div class="guide">${ic("info")}<div>${F.guide}</div></div>`:""}
<section class="block c-a"><div class="block-h"><div class="dom">${ic("info")}</div><h2>${F.infoT||"البيانات الأساسية"}<small>تُحفظ المسودة تلقائياً على هذا الجهاز</small></h2></div><div class="block-b">
<div class="f codef" data-f="code"><label for="i_code">كود التحقق<span class="req" aria-hidden="true">*</span></label><input id="i_code" type="text" inputmode="numeric" maxlength="6" autocomplete="off" dir="ltr" placeholder="كود التحقق"><small class="code-msg" id="codeMsg" aria-live="polite"></small></div>
<div class="grid gi" id="infoGrid"></div></div></section></div>
${F.secs.map(s=>`<section class="block pane c-${s.c}" data-pane="${s.k}"><div class="block-h"><div class="dom">${ic(s.i)}</div><h2>${s.title}<small>${s.subt||""}</small></h2></div><div class="block-b"></div></section>`).join("")}
<section class="block pane c-a" data-pane="rev"><div class="block-h"><div class="dom">${ic("rev")}</div><h2>المراجعة والتوقيع<small>النموذج كما سيظهر في التقرير</small></h2></div>
<div class="block-b"><p class="rev-note">يُراجَع النموذج ثم يُوقَّع. وأي تعديل بعد التوقيع يمسح التواقيع.</p><div class="rep" id="revBody"></div></div>
<div class="block-b fin-b"><h3 class="sig-t">التواقيع</h3><div class="cms" id="cms"></div></div>
<div class="block-b fin-b"><div class="fin-step" id="sendBox"><button class="btn p" id="bSave" type="button">${ic("send")}<span>${SCRIPT_URL?"حفظ وإرسال":"إنهاء وتجهيز التقرير"}</span></button><small>${SCRIPT_URL?"يستغرق التجهيز والإرسال نحو 10 إلى 20 ثانية.":""}</small></div>
<div class="fin-step" id="pdfBox" hidden><b class="sent-ok">${SCRIPT_URL?"✓ تم الإرسال":"✓ التقرير جاهز (معاينة، لم يُرسل شيء)"}</b><button type="button" class="btn p" id="bPdf">${ic("doc")}<span>تحميل التقرير PDF</span></button></div>
<div class="fin-step lnk" id="lnkBox" hidden><button type="button" class="btn s" id="bLink">${ic("note")}<b>نسخ رابط المتابعة</b></button><small>${F.resume||""}</small></div>
<div class="fin-step fin-new"><button class="btn g" id="bNew" type="button">${ic("new")}<span>نموذج جديد</span></button></div></div></section></main></div>
<div class="toast" id="toast" role="status"></div>
<div class="mdlg" id="fin" hidden><div class="mdlg-in" role="dialog" aria-modal="true" aria-label="حالة الإرسال"><div class="fin-logo" id="finLogo"><span class="fin-img"><img src="../ishraf/assets/logo.png" alt="بيان"></span><span class="fin-ok" aria-hidden="true">✓</span></div><p class="fin-say" id="finSay" aria-live="polite"></p><ol class="steps" id="finSteps"></ol><div class="pbar"><b id="finBar"></b></div><small id="finMsg"></small><div class="mdlg-act" id="finAct"></div></div></div>
<div id="rep" class="rep" aria-hidden="true"></div>`);
  if(!SCRIPT_URL) document.body.insertAdjacentHTML("afterbegin",'<div class="pv">نسخة معاينة: تعمل كاملة، ولا ترسل البيانات إلى أي جهة</div>');
  TABS.forEach((t,i)=>{const p=$(`.pane[data-pane="${t.k}"]`),a=TABS[i-1],n=TABS[i+1]; p.insertAdjacentHTML("beforeend",`<div class="pager">${a?`<button type="button" data-go="${a.k}">→ ${a.t}</button>`:""}${n?`<button type="button" class="nx" data-go="${n.k}">التالي: ${n.t} ←</button>`:""}</div>`);});
  $("#tabs").innerHTML=TABS.map(t=>`<button type="button" class="tab" role="tab" data-tab="${t.k}" aria-selected="false" style="--tc:${t.c}"><span class="tl">${ic(t.i)}</span><span class="tt"><b>${t.t}</b><small data-ts="${t.k}"></small></span></button>`).join(""); };
function renderSigs(){ $("#cms").innerHTML=F.sigs.map(g=>{const c=S.sig[g.k]; return `<div class="cm" data-cm="${g.k}"><h4>${g.t}${g.req?'<span class="req">*</span>':" <small>(اختياري)</small>"}</h4><label for="cn${g.k}">الاسم</label><input id="cn${g.k}" class="nm" data-cn="${g.k}" maxlength="100" value="${esc(c.name)}" autocomplete="off"><label for="cd${g.k}">التاريخ (هـ)</label><input id="cd${g.k}" data-cd="${g.k}" maxlength="12" value="${esc(c.date)}" dir="ltr" style="text-align:right"><label>التوقيع</label><div class="sig-box ${c.sig?"has":""}"><canvas aria-label="مربع توقيع ${g.t}"></canvas><span class="sig-ph">التوقيع هنا</span></div><div class="sig-tools"><button type="button" class="sig-clr" data-clr="${g.k}">مسح التوقيع</button></div></div>`;}).join(""); initPads(); }
/* الاسم يُكتب تلقائياً في التوقيع والحقول المرتبطة ما لم يُغيَّر */
function autoNames(){ if(codeName&&F.codeField&&!has(S.v[F.codeField])){S.v[F.codeField]=codeName; const e=$(`[data-in="v.${F.codeField}"]`); if(e) e.value=codeName;}
  let ch=false; F.sigs.forEach(g=>{ if(!g.from) return; const c=S.sig[g.k], n=String(S.v[g.from]||"").trim(); if((!has(c.name)||c.name===c.auto)&&c.name!==n){ c.name=c.auto=n; ch=true; const e=$(`[data-cn="${g.k}"]`); if(e) e.value=n; } }); return ch; }

/* ---------- التحديث الحي ---------- */
function refresh(){ R=F.calc(S.v,S.t); autoNames();
  FD.forEach((f,p)=>{ const e=$(`[data-f="${p}"]`), a=p.split("."); if(a[0]==="t"&&!S.t[a[1]][+a[2]]) return;
    if(f.type==="opts") $$(`[data-set="${p}"]`).forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===get(p)));
    if(f.type==="multi"){const L=picks(get(p)); $$(`[data-multi="${p}"]`).forEach(b=>b.setAttribute("aria-pressed",L.includes(b.dataset.v)));}
    if(f.type==="cnt"){const o=$(`[data-out="${p}"]`),v=get(p)||0; o.textContent=v; o.previousElementSibling.disabled=!v;}
    if(!e) return; e.hidden=!vis(f,rowOf(p)); const m=bad(f,p), show=m&&(has(get(p))||SHOW.has(CURSEC(p))); e.classList.toggle("miss",!!show); e.querySelector(".fld-msg").textContent=show?m:""; });
  F.secs.forEach(s=>{ const L=s.live&&$(`.pane[data-pane="${s.k}"] .live`); if(L) L.innerHTML=s.live(S.v,R,S.t);
    s.items.forEach((i,k)=>{ const e=$(`[data-item="${s.k}.${k}"]`); if(!e) return; e.hidden=!vis(i); if(i.sub) return;
      if(i.rep){ S.t[i.rep].forEach((r,n)=>{ const a=$(`[data-ra="${i.rep}.${n}"]`); if(a) a.textContent=i.auto?i.auto(r):""; const t=$(`[data-rt="${i.rep}.${n}"]`); if(t) t.textContent=i.rt&&has(r[i.rt])?"· "+r[i.rt]:""; }); return; }
      const miss=itemPaths(i).some(([f,p])=>bad(f,p)); e.classList.toggle("done",!miss); e.classList.toggle("miss",miss&&SHOW.has(s.k));
      const b=e.querySelector(".sc"), x=i.badge?i.badge(S.v,R):null; b.hidden=!x; if(x){const [t,c]=[].concat(x); b.textContent=t; b.classList.toggle("bad",!!c);}
      e.querySelector(".auto").textContent=i.auto?i.auto(S.v,R)||"":""; e.querySelector(".warnl").textContent=i.warn?i.warn(S.v,R)||"":""; }); });
  if(F.max){ $("#sum").textContent=rnd(R.total||0,2); $("#sumBar").style.width=Math.min(100,(R.total||0)/F.max*100)+"%"; }
  const set=(k,n)=>{const e=$(`[data-ts="${k}"]`); e.textContent=n?`المتبقي: ${n}`:"مكتمل ✓"; e.classList.toggle("ok",!n);};
  set("info",infoMiss().length); F.secs.forEach(s=>set(s.k,s.left?s.left(R):secMiss(s).length)); set("rev",sigMiss().length);
  const c=SHOW.has("sig")?sigMiss():[]; $$(".cm").forEach(e=>{const k=e.dataset.cm; e.classList.toggle("miss",c.includes("n"+k)); e.querySelector(".sig-box").classList.toggle("miss",c.includes("s"+k));});
  $('[data-f="code"]').classList.toggle("miss",SHOW.has("info")&&!accessOk());
  const ok=!!S.sentFp&&S.sentFp===fp(); $("#pdfBox").hidden=!ok; $("#sendBox").hidden=ok; $("#lnkBox").hidden=!(ok&&F.resume&&SCRIPT_URL); if(!ok) lastPdf=null;
  persist(); }
const SEC_OF={}; const CURSEC=p=>{const a=p.split("."); return SEC_OF[a[0]==="v"?"v."+a[1]:"t."+a[1]]||"info";};
function changed(){ if(Object.values(S.sig).some(c=>c.sig)){ Object.values(S.sig).forEach(c=>{c.sig="";}); renderSigs(); toast("تغيّر النموذج بعد التوقيع؛ يلزم التوقيع من جديد"); } refresh(); }

/* ---------- الكود ---------- */
const CODE_HINT="يُكتب كود التحقق الخاص بمشرف/ـة بيان.";
function paintCode(msg,c){ $('[data-f="code"]').hidden=!needCode(); $("#infoGrid").hidden=!accessOk(); const m=$("#codeMsg"); m.className="code-msg "+(c||(codeOk?"ok":"")); m.textContent=msg||(codeOk?"✓ "+codeName:CODE_HINT); }
async function checkCode(){ const code=latin(S.code).replace(/\D/g,""), seq=++codeSeq; if(code.length<4) return; paintCode("جارٍ التحقق…");
  try{ const j=await (await fetch(`${SCRIPT_URL}?action=who&code=${encodeURIComponent(code)}`)).json(); if(seq!==codeSeq) return;
    if(j&&j.valid&&j.name){ codeOk=true; codeName=j.name; paintCode(); } else paintCode(j&&j.error==="wait"?"محاولات كثيرة، تُعاد المحاولة بعد دقائق.":j&&j.error?"تعذّر التحقق من الكود الآن.":"الكود غير صحيح. يُرجى التواصل مع إدارة بيان لمعرفته.","bad");
  }catch(e){ if(seq===codeSeq) paintCode("تعذّر التحقق من الكود الآن؛ يلزم الاتصال بالإنترنت.","bad"); }
  refresh(); }

/* ---------- الأحداث ---------- */
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s); let b;
  if(b=q("[data-set]")){ const p=b.dataset.set; put(p,get(p)===b.dataset.v?null:b.dataset.v); return changed(); }
  if(b=q("[data-multi]")){ pick(b.dataset.multi,b.dataset.v); return changed(); }
  if(b=q("[data-step]")){ const p=b.dataset.p,v=Math.min(99,Math.max(0,(get(p)||0)+(+b.dataset.step))); put(p,v||null); return changed(); }
  if(b=q("[data-add]")){ S.t[b.dataset.add].push({}); reRep(b.dataset.add); const L=$$(`[data-rep="${b.dataset.add}"] .rowc`); const x=L[L.length-1].querySelector("input,select"); if(x) x.focus(); return changed(); }
  if(b=q("[data-rm]")){ const [r,k]=b.dataset.rm.split("."), row=S.t[r][+k]; if(Object.keys(row).length&&!b._sure){ b._sure=1; b.textContent="تأكيد الحذف"; b.style.fontSize="13px"; setTimeout(()=>{b._sure=0; b.textContent="×"; b.style.fontSize="";},3000); return; } S.t[r].splice(+k,1); reRep(r); return changed(); }
  if(b=q("[data-clr]")){ S.sig[b.dataset.clr].sig=""; renderSigs(); return refresh(); }
  if(b=q("[data-tab],[data-go]")){ if(!accessOk()){ SHOW.add("info"); refresh(); show("info",true); $("#i_code").focus({preventScroll:true}); return toast("يلزم التحقق من الكود أولاً"); } show(b.dataset.tab||b.dataset.go,true); } });
function reRep(r){ const s=F.secs.find(x=>x.items.some(i=>i.rep===r)); [...FD.keys()].filter(p=>p.startsWith("t."+r+".")).forEach(p=>FD.delete(p)); renderSec(s); }
document.addEventListener("input",e=>{ const d=e.target.dataset;
  if(e.target.id==="i_code"){ S.code=e.target.value; codeOk=false; codeSeq++; clearTimeout(codeT); paintCode(); refresh(); if(latin(S.code).replace(/\D/g,"").length>=4) codeT=setTimeout(checkCode,450); return; }
  if(d.in){ put(d.in,e.target.value); return changed(); }
  if(d.cn){ S.sig[d.cn].name=e.target.value; return refresh(); } if(d.cd){ S.sig[d.cd].date=e.target.value; refresh(); } });
function toast(m,ms=3500){const t=$("#toast"); t.textContent=m; t.classList.add("on"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("on"),ms);}
function show(k,scroll){ CUR=k; $$(".pane").forEach(p=>p.classList.toggle("on",p.dataset.pane===k)); $$(".tab").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===k));
  if(k==="rev"){ $("#revBody").innerHTML=repHTML(false); initPads(); }
  if(scroll){ const tb=$(`.tab[data-tab="${k}"]`),c=tb.parentElement; if(c.scrollWidth>c.clientWidth){const a=tb.getBoundingClientRect(),r=c.getBoundingClientRect(); c.scrollBy({left:(a.left+a.width/2)-(r.left+r.width/2),behavior:"smooth"});}
    const p=$(`.pane[data-pane="${k}"]`), off=matchMedia("(max-width:900px)").matches?$(".tabs").offsetHeight+8:18; scrollTo({top:Math.max(0,p.getBoundingClientRect().top+scrollY-off),behavior:"smooth"}); } }

/* ---------- التوقيع ---------- */
function initPads(){ $$(".cm").forEach(el=>{ const c=S.sig[el.dataset.cm], cv=el.querySelector("canvas"), box=el.querySelector(".sig-box"), r=cv.getBoundingClientRect(); if(!r.width) return;
  const d=devicePixelRatio||1; cv.width=r.width*d; cv.height=r.height*d; const x=cv.getContext("2d"); x.setTransform(d,0,0,d,0,0); x.lineWidth=2.4; x.lineCap=x.lineJoin="round"; x.strokeStyle=x.fillStyle="#24385F";
  if(c.sig){const im=new Image(); im.onload=()=>{const k=Math.min(r.width/im.width,r.height/im.height); x.drawImage(im,(r.width-im.width*k)/2,(r.height-im.height*k)/2,im.width*k,im.height*k);}; im.src=c.sig;}
  let last=null; const pt=e=>{const q=cv.getBoundingClientRect(); return [e.clientX-q.left,e.clientY-q.top];};
  cv.onpointerdown=e=>{last=pt(e); try{cv.setPointerCapture(e.pointerId);}catch(_){} x.beginPath(); x.arc(last[0],last[1],1.1,0,7); x.fill(); box.classList.add("has"); e.preventDefault();};
  cv.onpointermove=e=>{if(!last) return; const p=pt(e); x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); last=p;};
  cv.onpointerup=cv.onpointercancel=()=>{if(!last) return; last=null; c.sig=cv.toDataURL("image/png"); refresh();}; }); }
let rw=innerWidth; addEventListener("resize",()=>{ if(F&&CUR==="rev"&&innerWidth!==rw) initPads(); rw=innerWidth; });

/* ---------- التقرير ---------- */
const val=(f,v)=>!has(v)?(f.type==="cnt"?"0":"—"):f.type==="date"?gDate(v):f.type==="num"?latin(v)+(f.pct?"%":f.unit?" "+f.unit:""):String(v);
const tbl=(h,rows,cls="")=>`<div class="tw"><table class="g ${cls}"><thead><tr>${h.map(x=>{const [t,w]=[].concat(x); return `<th ${w?`style="width:${w}"`:""}>${t}</th>`;}).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
const tr=(c,cls="")=>`<tr class="${cls}">${c.map((x,i)=>{const [t,k]=[].concat(x); return `<td class="${k||""}">${t}</td>`;}).join("")}</tr>`;
const kpi=(l,v,s,c)=>`<div class="${c?"main":""}" ${c?`style="background:${c}"`:""}><small>${l}</small><b>${v}</b>${s?`<i>${s}</i>`:""}</div>`;
const notes=L=>{const x=L.filter(a=>has(a[1])); return x.length?`<div class="rep-notes" style="min-height:0">${x.map(([l,v])=>`${l}: <b>${esc(v)}</b>`).join("\n")}</div>`:"";};
function repHTML(full){ return `<div class="rep-hd"><img src="${$(".logo").src}" alt="بيان"><span class="sep"></span><div><h1>${F.title}</h1></div><div class="dt">${esc(S.sig[F.sigs[0].k].date||"")} هـ</div></div>
  <div class="rep-info" style="margin-top:16px">${F.info.filter(f=>vis(f)).map(f=>`<div><small>${f.label}</small><b>${esc(val(f,S.v[f.id]))}</b></div>`).join("")}</div>
  ${F.report(S.v,R,S.t)}
  ${full?`<div class="rep-sign">${F.sigs.map(g=>{const c=S.sig[g.k]; return `<div><div class="ln">${c.sig?`<img src="${c.sig}" alt="التوقيع">`:""}</div>${g.t}<br><b>${esc(c.name||"")}</b>${c.sig?`<br>${esc(c.date||"")} هـ`:""}</div>`;}).join("")}</div><div class="rep-foot">برنامج بيان لتعليم القراءة · جمعية غراس لتنمية الطفل</div>`:""}`; }
const loadJs=src=>new Promise((ok,no)=>{const t=document.createElement("script"); t.src=src; t.onload=ok; t.onerror=()=>no(new Error(src)); document.head.appendChild(t);});
async function makePdf(){ if(!window.html2canvas) await loadJs("../ikhtibar/vendor/html2canvas.min.js"); if(!window.jspdf) await loadJs("../ikhtibar/vendor/jspdf.umd.min.js");
  const el=$("#rep"), land=!!F.land, base=land?1032:703; el.innerHTML=repHTML(true); document.body.classList.add("cap"); document.body.classList.toggle("land",land);
  try{ if(document.fonts) await document.fonts.ready; await Promise.all([...el.querySelectorAll("img")].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r;})));
    const W=land?273:186,H=land?186:273; let k=1; const fit=()=>el.offsetHeight<=H*el.offsetWidth/W; while(!fit()&&k<(land?1.4:1.25)){k+=.04; el.style.width=Math.round(base*k)+"px";} if(!fit()) el.style.width="";
    const w=el.offsetWidth,tot=el.offsetHeight,page=H*w/W,top0=el.getBoundingClientRect().top,cand=[...el.querySelectorAll(":scope>*:not(.rep-foot):not(.tw),tr")].filter(e=>!e.previousElementSibling||e.previousElementSibling.tagName!=="H3").map(e=>e.getBoundingClientRect().top-top0).filter(v=>v>0).sort((a,b)=>a-b);
    const hs=[...el.querySelectorAll("h3")].map(e=>e.getBoundingClientRect().top-top0-6), cuts=[0]; let y=0; while(tot-y>page+1){y=hs.filter(v=>v>y+page*.7&&v<=y+page).pop()||cand.filter(v=>v>y+20&&v<=y+page).pop()||y+page; cuts.push(y);} cuts.push(tot);
    const pdf=new window.jspdf.jsPDF({unit:"mm",format:"a4",orientation:land?"landscape":"portrait",compress:true});
    for(let p=0;p<cuts.length-1;p++){const h=cuts[p+1]-cuts[p],cv=await html2canvas(el,{scale:3,backgroundColor:"#ffffff",logging:false,x:0,y:cuts[p],width:w,height:Math.ceil(h)}); if(p) pdf.addPage(); pdf.addImage(cv.toDataURL("image/jpeg",.92),"JPEG",12,12,W,h*W/w);}
    return pdf.output("datauristring");
  } finally{ document.body.classList.remove("cap","land"); el.style.width=""; el.innerHTML=""; } }

const fileName=()=>(F.title+" - "+F.subject(S.v)).replace(/[\\/:*?"<>|#%]+/g,"-")+".pdf";
async function saveFile(pdf,name){ const bin=atob(pdf.split(",")[1]),u8=Uint8Array.from(bin,c=>c.charCodeAt(0)), file=new File([u8],name,{type:"application/pdf"});
  if(navigator.maxTouchPoints&&matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:name}); return;}catch(e){if(e.name==="AbortError") return;}}
  const u=URL.createObjectURL(file),a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); }
/* ---------- الإرسال ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function payload(){ return {form:F.key,by:F.who==="code"?"":String(S.v[F.byField]||"").trim(),subject:F.subject(S.v),cols:Object.fromEntries(F.cols(S.v,R,S.t).concat([["الموقّعون",F.sigs.filter(g=>S.sig[g.k].sig).map(g=>g.t+": "+S.sig[g.k].name).join("، ")]]).map(([k,v])=>[k,v==null?"":v])),...(F.resume?{id:S.id,data:JSON.stringify({v:S.v,t:S.t})}:{})}; }
const fp=()=>JSON.stringify(payload());
function rid(){ let a=5381,b=52711; for(const ch of fp()){ const x=ch.codePointAt(0); a=(a*33^x)>>>0; b=(b*31+x)>>>0; } return a.toString(36)+b.toString(36); }
const post=async o=>{try{return await (await fetch(SCRIPT_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({form:F.key,code:latin(S.code).replace(/\D/g,""),by:F.who==="code"?"":String(S.v[F.byField]||"").trim(),rid:rid()},o))})).json();}catch(e){return null;}};
addEventListener("beforeunload",e=>{if(BUSY) e.preventDefault();});
const FIN={open(st){BUSY=true; $("#finLogo").classList.remove("done"); $("#finSteps").innerHTML=st.map((t,i)=>`<li data-s="${i}"><i></i>${t}</li>`).join(""); $("#finAct").innerHTML=""; $("#finMsg").className=""; $("#finMsg").textContent="تبقى هذه الصفحة مفتوحة حتى الاكتمال."; $("#fin").hidden=false;}, step(i,c){$(`#finSteps [data-s="${i}"]`).className=c;}, bar(p){$("#finBar").style.width=p+"%";}, say(t){$("#finSay").textContent=t;}, close(){$("#fin").hidden=true; BUSY=false;},
 fail(i,t){BUSY=false; this.step(i,"fail"); this.say("لم يكتمل"); $("#finMsg").className="bad"; $("#finMsg").textContent=t; $("#finAct").innerHTML='<button type="button" class="btn p" id="fR">إعادة المحاولة</button><button type="button" class="btn g" id="fC">إغلاق</button>'; $("#fR").onclick=finish; $("#fC").onclick=()=>this.close();}};
async function finish(){ const live=!!SCRIPT_URL; FIN.open(live?["تجهيز التقرير","الإرسال إلى إدارة بيان"]:["تجهيز التقرير"]); FIN.say("جارٍ تجهيز التقرير"); FIN.step(0,"run"); FIN.bar(15); await sleep(200);
  let pdf, kept=true; try{pdf=await makePdf();}catch(e){console.error(e); return FIN.fail(0,"تعذّر تجهيز التقرير على هذا الجهاز، والنموذج محفوظ.");}
  FIN.step(0,"done"); FIN.bar(live?50:100);
  if(live){ FIN.step(1,"run"); FIN.say("جارٍ الإرسال"); const j=await post(Object.assign(payload(),{pdf}));
    if(j&&j.error==="code"){ FIN.close(); codeOk=false; paintCode("الكود غير صحيح. يُرجى التواصل مع إدارة بيان لمعرفته.","bad"); show("info",true); return refresh(); }
    if(!j||!j.ok) return FIN.fail(1,"تعذّر الإرسال، والنموذج محفوظ على الجهاز.");
    if(!j.reportOk){ const q=await post({action:"report",no:j.no,pdf}); if(!q||!q.ok){ kept=false; toast("وصلت البيانات، ولم تُحفظ نسخة التقرير لدى إدارة بيان. يُحمَّل التقرير من هنا ويُرسل لها.",9000); } }
    FIN.step(1,"done"); FIN.bar(100); }
  $("#finLogo").classList.add("done"); FIN.say("تم بحمد الله ✓"); S.sentFp=fp();
  /* بعد الإرسال تُفتح الصفحة من أعلاها وفيها زر التقرير، والنموذج فارغ؛ إلا الخطة فتبقى بياناتها لأنها تُستكمل خلال الفصل */
  if(live&&kept){ try{ await LAST.put({pdf,name:fileName(),label:F.subject(S.v),note:F.resume?"بيانات الخطة باقية للاستكمال. رابط المتابعة في قسم «المراجعة والتوقيع».":""}); await sleep(900); BUSY=false; if(!F.resume){ const c=S.code; S=blank(); S.code=c; } persist(); location.reload(); return; }catch(e){} }
  await sleep(900); FIN.close(); refresh(); lastPdf=pdf; }
function wire(){
 $("#bSave").onclick=()=>{ if(infoMiss().length){SHOW.add("info"); refresh(); show("info",true); return toast("البيانات الأساسية غير مكتملة");}
  const s=F.secs.find(x=>secMiss(x).length); if(s){ SHOW.add(s.k); refresh(); show(s.k,false); const m=$(`.pane[data-pane="${s.k}"] .f.miss,.pane[data-pane="${s.k}"] .item.miss`); if(m) m.scrollIntoView({block:"center",behavior:"smooth"}); return toast(`قسم «${s.tab||s.title}» غير مكتمل`); }
  const c=F.check&&F.check(S.v,R,S.t); if(c){ show(c[0],true); return toast(c[1],6000); }
  if(sigMiss().length){SHOW.add("sig"); refresh(); $("#cms").scrollIntoView({block:"center",behavior:"smooth"}); return toast("يلزم الاسم والتوقيع");}
  finish(); };
 $("#bPdf").onclick=async()=>{ const b=$("#bPdf"); if(!lastPdf){b.disabled=true; try{lastPdf=await makePdf();}catch(e){} b.disabled=false; if(!lastPdf) return toast("تعذّر تجهيز التقرير على هذا الجهاز");}
  saveFile(lastPdf,fileName()); };
 $("#bLink").onclick=async()=>{ const u=location.origin+location.pathname+"#id="+S.id; try{await navigator.clipboard.writeText(u); toast("نُسخ رابط المتابعة");}catch(e){prompt("رابط المتابعة",u);} };
 $("#bNew").onclick=()=>{ $("#finLogo").classList.remove("done"); $("#finSteps").innerHTML=""; FIN.bar(0); FIN.say("بدء نموذج جديد؟"); $("#finMsg").className=""; $("#finMsg").textContent="تُمسح البيانات الحالية من هذا الجهاز."; $("#finAct").innerHTML='<button type="button" class="btn p" id="fY">بدء نموذج جديد</button><button type="button" class="btn g" id="fN">إلغاء</button>'; $("#fin").hidden=false;
  $("#fN").onclick=()=>FIN.close(); $("#fY").onclick=()=>{const k=S.code; S=blank(); S.code=k; SHOW.clear(); lastPdf=null; history.replaceState(null,"",location.pathname); FIN.close(); draw(); show("info",true);}; }; }
function draw(){ FD.clear(); $("#infoGrid").innerHTML=F.info.map(f=>fieldHTML(f,"v."+f.id)).join(""); F.secs.forEach(renderSec); renderSigs(); $("#i_code").value=S.code||""; paintCode(); refresh(); }
async function resume(){ const m=/[#&]id=([a-z0-9]{10,40})/.exec(location.hash); if(!m||!F.resume||!SCRIPT_URL||S.id===m[1]) return; toast("جارٍ فتح النموذج المحفوظ…",9000);
  try{ const j=await (await fetch(`${SCRIPT_URL}?action=load&form=${F.key}&id=${m[1]}`)).json(); if(!j||!j.ok) return toast("لم يُعثر على النموذج المحفوظ"); const d=JSON.parse(j.data), c=S.code; S=blank(); Object.assign(S,{id:m[1],code:c,v:d.v||{},t:Object.assign(S.t,d.t||{})}); draw(); toast("فُتح النموذج المحفوظ"); }catch(e){ toast("تعذّر فتح النموذج المحفوظ"); } }
function start(form){ F=form; KEY="bayan-"+F.key+"-draft-v1"+(window.EMB?"-p":""); document.title=F.title;
  TABS=[{k:"info",t:F.infoT||"البيانات الأساسية",i:"info",c:COL.e},...F.secs.map(s=>({k:s.k,t:s.tab||s.title,i:s.i,c:COL[s.c]})),{k:"rev",t:"المراجعة والتوقيع",i:"rev",c:COL.a}];
  F.secs.forEach(s=>s.items.forEach(i=>{ if(i.rep) SEC_OF["t."+i.rep]=s.k; (i.fields||[]).forEach(f=>SEC_OF["v."+f.id]=i.rep?SEC_OF["v."+f.id]:s.k); }));
  S=blank(); try{const x=JSON.parse(localStorage.getItem(KEY)||"null"); if(x&&x.v&&x.t&&x.sig) S=Object.assign(blank(),x,{t:Object.assign(blank().t,x.t),sig:Object.assign(blank().sig,x.sig)});}catch(e){}
  shell(); wire(); draw(); show("info"); if(needCode()&&S.code) checkCode(); resume(); LAST.init(F.key,"تقرير النموذج السابق"); }

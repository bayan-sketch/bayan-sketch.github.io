/* زر «تحميل تقرير النموذج السابق» أعلى الصفحة – مشترك بين مواقع بيان.
   بعد نجاح الإرسال تحفظ الصفحة التقرير هنا (LAST.put) ثم تُفتح من جديد فارغة، فيظهر التقرير أعلاها يوماً واحداً على هذا الجهاز فقط.
   الاستخدام: LAST.init("رمز الموقع","تقرير الحلقة"[،"نص الزر"]) عند بدء الصفحة. */
window.LAST=(()=>{
  let key="", title="", box;
  const db=()=>new Promise((ok,no)=>{const r=indexedDB.open("bayan-last-"+key,1); r.onupgradeneeded=()=>r.result.createObjectStore("r"); r.onsuccess=()=>ok(r.result); r.onerror=r.onblocked=()=>no(r.error);});
  async function run(mode,fn){const d=await db(); try{ return await new Promise((ok,no)=>{const t=d.transaction("r",mode),q=fn(t.objectStore("r")); t.oncomplete=()=>ok(q.result); t.onerror=t.onabort=()=>no(t.error);}); }finally{ d.close(); }}
  const del=()=>run("readwrite",s=>s.delete("last")).catch(()=>{});
  async function save(o){
    const u8=Uint8Array.from(atob(o.pdf.split(",")[1]),c=>c.charCodeAt(0)), file=new File([u8],o.name,{type:"application/pdf"});
    if(navigator.maxTouchPoints>0&&matchMedia("(pointer:coarse)").matches&&navigator.canShare&&navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file],title:o.name}); return; }catch(e){ if(e&&e.name==="AbortError") return; } }
    const u=URL.createObjectURL(file),a=document.createElement("a"); a.href=u; a.download=o.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000);
  }
  /* ألوان بيان هي الأصل، ومواقع هوية غراس تغيّرها بالمتغيرات ‎--last-m و--last-a و--last-ok */
  const CSS=`.last{--m:var(--last-m,#24385F);--a:var(--last-a,#457C8A);--ok:var(--last-ok,#2F7A5B);max-width:1180px;margin:22px auto 0;padding:0 24px}.last[hidden]{display:none}
.last-in{position:relative;display:flex;align-items:center;gap:18px;flex-wrap:wrap;background:linear-gradient(270deg,color-mix(in srgb,var(--a) 15%,#fff),#fff 72%);border:1.5px solid var(--a);border-radius:18px;padding:18px 20px;color:#1F2B42;box-shadow:0 12px 30px -16px color-mix(in srgb,var(--m) 45%,transparent)}
.last-ic{flex:none;width:54px;height:54px;border-radius:50%;background:var(--ok);display:grid;place-items:center;box-shadow:0 0 0 6px color-mix(in srgb,var(--ok) 16%,transparent)}
.last-ic svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.last-ic path{stroke-dasharray:24}
.last-tx{flex:1;min-width:200px;line-height:1.6}.last-tx small{display:block;color:var(--m);font-size:19px;font-weight:700}.last-in b{color:var(--m)}.last-in p{margin:4px 0 0;font-size:13.5px;color:#5A6478}.last-in p:empty{display:none}
.last-b{display:inline-flex;align-items:center;justify-content:center;gap:9px;border:0;border-radius:13px;background:var(--m);color:#fff;font:inherit;font-weight:600;padding:14px 22px;cursor:pointer;transition:filter .15s}.last-b:hover{filter:brightness(.85)}.last-b:focus-visible,.last-x:focus-visible{outline:3px solid var(--a);outline-offset:3px}
.last-b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.last-x{border:0;background:none;color:#5A6478;font-size:22px;line-height:1;cursor:pointer;min-width:44px;min-height:44px}
.last.new .last-in{animation:lastIn .65s cubic-bezier(.2,1.3,.4,1) both}
.last.new .last-ic{animation:lastPop .5s .4s cubic-bezier(.2,1.6,.4,1) both}.last.new .last-ic path{animation:lastDraw .45s .8s ease-out both}
.last.new .last-b{animation:lastRing 1.5s 1.4s ease-out 4}.last.new .last-b .ar{animation:lastDown .75s 1.4s ease-in-out 8}
@keyframes lastIn{from{opacity:0;transform:translateY(-34px) scale(.97)}to{opacity:1;transform:none}}
@keyframes lastPop{from{transform:scale(0)}to{transform:none}}
@keyframes lastDraw{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}
@keyframes lastRing{from{box-shadow:0 0 0 0 color-mix(in srgb,var(--a) 65%,transparent)}to{box-shadow:0 0 0 16px transparent}}
@keyframes lastDown{50%{transform:translateY(3px)}}
@media (max-width:900px){.last{padding:0 14px;margin:14px auto}}
@media (max-width:640px){.last-in{gap:12px;padding:16px 14px}.last-ic{width:44px;height:44px}.last-ic svg{width:23px;height:23px}.last-tx{flex:1 1 calc(100% - 130px);min-width:0}.last-tx small{font-size:17px}.last-x{order:1;align-self:flex-start}.last-b{order:2;flex:1 1 100%}}
@media (prefers-reduced-motion:reduce){.last *{animation:none!important}}
@media print{.last{display:none}}`;
  /* بعد الإرسال تُفتح الصفحة من جديد، والمتصفح يعيدها إلى موضعها السابق في الأسفل: العلامة NEW تفتحها من أعلاها وتُظهر الصندوق بحركة */
  const NEW=()=>"bayan-last-new-"+key, ss=f=>{ try{ return f(sessionStorage); }catch(e){} };
  function top_(){ const t=()=>window.scrollTo({top:0,behavior:"instant"}); t(); requestAnimationFrame(t);
    const end=()=>setTimeout(()=>{ t(); history.scrollRestoration="auto"; },60); document.readyState==="complete"?end():addEventListener("load",end,{once:true}); }
  async function show(){
    let o=null; try{ o=await run("readonly",s=>s.get("last")); }catch(e){}
    if(o&&Date.now()-o.at>864e5){ del(); o=null; }
    const fresh=ss(x=>x.getItem(NEW())); ss(x=>x.removeItem(NEW())); box.classList.toggle("new",!!(o&&fresh)); box.hidden=!o; if(!o) return;
    box.querySelector("b").textContent=o.label; box.querySelector("p").textContent=o.note||"";
    box.querySelector(".last-b").onclick=()=>save(o); box.querySelector(".last-x").onclick=()=>{ del(); box.hidden=true; };
  }
  return {
    init(k,t,b="تحميل التقرير PDF"){ key=k; title=t; if(ss(x=>x.getItem(NEW()))) top_(); document.head.insertAdjacentHTML("beforeend",`<style>${CSS}</style>`);
      document.querySelector(".shell").insertAdjacentHTML("beforebegin",`<div class="last" id="lastBox" hidden><div class="last-in"><span class="last-ic"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12.5l4.6 4.6L19 7.6"/></svg></span><div class="last-tx" role="status"><small>تم الإرسال بنجاح</small>${title}: <b id="lastT"></b><p></p></div><button type="button" class="last-b" id="bLast"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 16v4h16v-4"/><path class="ar" d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/></svg><span>${b}</span></button><button type="button" class="last-x" id="bLastX" aria-label="إخفاء">×</button></div></div>`);
      box=document.getElementById("lastBox"); return show(); },
    put:o=>run("readwrite",s=>s.put(Object.assign({at:Date.now()},o),"last")).then(r=>{ ss(x=>x.setItem(NEW(),"1")); history.scrollRestoration="manual"; return r; })
  };
})();

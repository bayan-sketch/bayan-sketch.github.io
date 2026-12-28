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
  const CSS=`.last{max-width:1180px;margin:20px auto 0;padding:0 24px}.last[hidden]{display:none}
.last-in{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:#fff;border:1.5px solid #457C8A;border-radius:14px;padding:12px 16px;color:#1F2B42}
.last-in>div{flex:1;min-width:200px;line-height:1.6}.last-in small{display:block;color:#2F7A5B;font-size:13px;font-weight:600}.last-in b{color:#24385F}.last-in p{margin:4px 0 0;font-size:13.5px;color:#6A7487}.last-in p:empty{display:none}
.last-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:12px;background:#24385F;color:#fff;font:inherit;font-weight:600;padding:11px 18px;cursor:pointer}.last-b:hover{background:#1B2C4C}
.last-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.last-x{border:0;background:none;color:#6A7487;font-size:22px;line-height:1;cursor:pointer;padding:10px}
@media (max-width:900px){.last{padding:0 14px;margin:14px auto}}
@media (max-width:640px){.last-in>div{flex:1 1 calc(100% - 70px);min-width:0}.last-x{order:1}.last-b{order:2;flex:1 1 100%}}
@media print{.last{display:none}}`;
  async function show(){
    let o=null; try{ o=await run("readonly",s=>s.get("last")); }catch(e){}
    if(o&&Date.now()-o.at>864e5){ del(); o=null; }
    box.hidden=!o; if(!o) return;
    box.querySelector("b").textContent=o.label; box.querySelector("p").textContent=o.note||"";
    box.querySelector(".last-b").onclick=()=>save(o); box.querySelector(".last-x").onclick=()=>{ del(); box.hidden=true; };
  }
  return {
    init(k,t,b="تحميل التقرير PDF"){ key=k; title=t; document.head.insertAdjacentHTML("beforeend",`<style>${CSS}</style>`);
      document.querySelector(".shell").insertAdjacentHTML("beforebegin",`<div class="last" id="lastBox" hidden><div class="last-in"><div><small>✓ تم الإرسال</small>${title}: <b id="lastT"></b><p></p></div><button type="button" class="last-b" id="bLast"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg><span>${b}</span></button><button type="button" class="last-x" id="bLastX" aria-label="إخفاء">×</button></div></div>`);
      box=document.getElementById("lastBox"); return show(); },
    put:o=>run("readwrite",s=>s.put(Object.assign({at:Date.now()},o),"last"))
  };
})();

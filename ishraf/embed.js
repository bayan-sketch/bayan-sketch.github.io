/* فتح الاستمارة داخل بوابة بيان: تُعبّأ بيانات الحلقة، وبعد نجاح الإرسال تصل نسخة منها إلى البوابة. لا أثر له عند فتح الصفحة وحدها. */
(function(){
  if(window.parent===window) return;
  var HOST="https://gherasbayan.github.io", KEY=document.currentScript.dataset.key+"-p", d=null;
  try{ d=JSON.parse(window.name||""); }catch(e){}
  if(!d||d.bp!==1) return;
  var info=d.info||{};
  /* مسودة البوابة منفصلة عن مسودة الصفحة (‎-p). مسودة الحلقة نفسها تبقى، وإلا تبدأ الاستمارة من جديد مع بقاء كود المقيّم */
  try{
    if(localStorage.getItem(KEY+"_h")!==d.h){
      var q=JSON.parse(localStorage.getItem(KEY)||"null")||{}, o=q.info||{};
      if(o.supType===info.supType&&o.code) info.code=o.code; if(q.code) d.code=q.code;
      localStorage.removeItem(KEY); localStorage.setItem(KEY+"_h",d.h);
    }
  }catch(e){}
  window.EMB={info:info,code:d.code||"",t:d.t||null,role:d.role||""};
  var css=document.createElement("style"); css.textContent=".f-sup .seg,.codef .seg{display:none!important}"; document.head.appendChild(css);
  var F=window.fetch.bind(window), last=null;
  window.fetch=function(u,o){
    var p=F(u,o), b=null;
    if(o&&o.method==="POST"&&typeof o.body==="string"){ try{ b=JSON.parse(o.body); }catch(e){} }
    if(!b||!b.info&&!b.cols&&b.action!=="report") return p;
    return p.then(function(r){
      r.clone().json().then(function(j){
        if(!j||!j.ok) return;
        var pdf=b.pdf||""; if(b.action!=="report"){ last=b; ["pdf","sigs","code","rid"].forEach(function(k){ delete last[k]; }); last.no=j.no; }
        try{ localStorage.removeItem(KEY+"_h"); }catch(e){}
        if(last&&pdf){ window.parent.postMessage({bp:"sent",data:last,pdf:pdf},HOST); last=null; }
        else if(last) window.parent.postMessage({bp:"nopdf"},HOST);
      }).catch(function(){});
      return r;
    });
  };
  /* المتصفح يمنع نافذة التأكيد داخل البوابة، فيكون التأكيد بنقرة ثانية */
  var cm="", ct=0;
  window.confirm=function(m){ var n=Date.now(); if(m===cm&&n-ct<6000){ cm=""; return true; } cm=m; ct=n; try{ toast(m+" للتأكيد: نقرة ثانية.",6000); }catch(e){} return false; };
})();

"""يضيف عدّاد الزيارات تلقائيًا لأي صفحة HTML منشورة في هذا المستودع لا تحتوي عليه.
رمز الموقع = اسم المجلد الأعلى، ويُرسل رابط الصفحة مع أول زيارة فيُسجَّل في ورقة «المواقع» (والصفحات في جذر المستودع = home)، وإن كان في المجلد صفحة فيها عدّاد يُستخدم رمزها نفسه.
لاستثناء صفحة: ضع فيها التعليق <!-- no-counter -->"""
import pathlib, re

U = "https://script.google.com/macros/s/AKfycbyCt9wk_YR_YCJHGgwiOMhMdCdQTm_dE-wHOJN5EIgcj8gKOH4I92svdqyVxVJhZYLq/exec"
MARK = "AKfycbyCt9wk"
SNIPPET = """<script>
/* عدّاد زيارات بسيط — أُضيف تلقائيًا. داخلي في حساب Google لبرنامج بيان، بلا جهة خارجية ولا بيانات شخصية (يُستخدم لمعرفة المتبقي من حد GitHub الشهري).
   زيارة واحدة لكل جلسة، و«زائر» مرة واحدة يوميًا لكل جهاز. */
(function(){try{
  var S="%s",U="%s",K="vc_"+S;
  try{if(sessionStorage.getItem(K))return;sessionStorage.setItem(K,"1")}catch(e){}
  var q="?s="+S+"&c=1&u="+encodeURIComponent(location.origin+location.pathname),d=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Riyadh"});
  try{if(localStorage.getItem(K)!==d){q+="&n=1";localStorage.setItem(K,d)}}catch(e){}
  fetch(U+q).catch(function(){});
}catch(e){}})();
</script>
"""

root = pathlib.Path(".")
pages = [p for p in root.rglob("*.html") if not any(part.startswith(".") for part in p.parts)]
top = lambda p: p.parts[0] if len(p.parts) > 1 else ""
known = {}   # رمز العدّاد لكل مجلد فيه صفحة بعدّاد
for p in pages:
    m = re.search(r'var S="([a-z0-9-]+)",U="https://script\.google\.com/macros/s/' + MARK, p.read_text("utf-8", "ignore"))
    if m: known.setdefault(p.parent, m.group(1))

def key_for(p):
    for d in [p.parent, *p.parent.parents]:   # أقرب مجلد فيه صفحة بعدّاد (دون الصعود للجذر إلا لصفحات الجذر)
        if d == root and p.parent != root: break
        if d in known: return known[d]
    return re.sub(r"[^a-z0-9-]", "", top(p).lower())[:30] or "home"

changed = []
for p in pages:
    t = p.read_text("utf-8", "ignore")
    if MARK in t or "no-counter" in t or "</body>" not in t.lower():
        continue
    key = key_for(p)
    i = t.lower().rfind("</body>")
    p.write_text(t[:i] + SNIPPET % (key, U) + t[i:], "utf-8")
    changed.append(f"{p} → {key}")
print("\n".join(changed) or "كل الصفحات فيها العدّاد")

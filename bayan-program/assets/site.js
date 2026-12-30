
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EXT = 'target="_blank" rel="noopener noreferrer"';
  $$('#yr, .yr').forEach(e => e.textContent = new Date().getFullYear());

  /* nav: scrolled state + mobile menu + scroll-spy */
  const nav = $('#nav'), links = $('#links'), menuBtn = $('#menuBtn');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  menuBtn.addEventListener('click', () => {
    const o = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', o);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }));
  /* إغلاق قائمة الجوال عند النقر خارجها أو الضغط على Esc أو التمرير */
  const closeMenu = () => { if (links.classList.contains('open')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); } };
  document.addEventListener('click', e => { if (!links.contains(e.target) && !menuBtn.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  let sy0 = null; addEventListener('scroll', () => { if (!links.classList.contains('open')) { sy0 = null; return; } if (sy0 === null) sy0 = scrollY; else if (Math.abs(scrollY - sy0) > 60) { closeMenu(); sy0 = null; } }, { passive: true });

  /* reveal on scroll */
  const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => reduce ? el.classList.add('in') : rv.observe(el));

  /* animated counters */
  const fmt = (v, d) => d ? v.toFixed(d) : Math.round(v).toString();
  const runCount = el => {
    const end = parseFloat(el.dataset.count), d = +(el.dataset.dec || 0);
    if (reduce) { el.textContent = fmt(end, d); return; }
    const dur = end > 100 ? 1600 : 1300, t0 = performance.now();
    const tick = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(end * e, d);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } }), { threshold: .6 });
  $$('[data-count]').forEach(el => { if (!el.hasAttribute('data-plain')) co.observe(el); });

  /* 3D tilt + spotlight */
  if (fine && !reduce) {
    $$('.card').forEach(c => {
      let raf = 0;
      c.addEventListener('pointermove', ev => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
          c.classList.add('tilting');
          c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
          c.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
          c.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg');
        });
      });
      c.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); c.classList.remove('tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });

    /* magnetic buttons */
    $$('.mag').forEach(b => {
      b.addEventListener('pointermove', ev => {
        const r = b.getBoundingClientRect();
        const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
        b.style.transform = `translate(${dx * .25}px, ${dy * .35}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }
  /* click ripple */
  document.addEventListener('click', ev => {
    const b = ev.target.closest('.btn'); if (!b || reduce) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, i = document.createElement('span');
    i.className = 'ripple'; i.style.cssText = `width:${s}px;height:${s}px;left:${ev.clientX - r.left - s / 2}px;top:${ev.clientY - r.top - s / 2}px`;
    b.appendChild(i); setTimeout(() => i.remove(), 700);
  });

  /* scroll-driven levels path */
  const map = $('#levelsMap');
  if (map) {
  const svg = $('svg.path', map), track = $('.track', svg), prog = $('.prog', svg);
  let len = 0;
  const buildPath = () => {
    const mr = map.getBoundingClientRect();
    const pts = $$('.node', map).map(n => { const r = n.getBoundingClientRect(); return [r.left - mr.left + r.width / 2, r.top - mr.top + r.height / 2]; });
    if (pts.length < 2) return;
    let d = `M${pts[0][0]} ${pts[0][1] - 40}L${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2, w = (i % 2 ? 1 : -1) * Math.min(60, mr.width * .06);
      d += `C${x0 + w} ${my} ${x1 + w} ${my} ${x1} ${y1}`;
    }
    const last = pts[pts.length - 1]; d += `L${last[0]} ${last[1] + 40}`;
    svg.setAttribute('viewBox', `0 0 ${mr.width} ${mr.height}`);
    track.setAttribute('d', d); prog.setAttribute('d', d);
    len = prog.getTotalLength();
    prog.style.strokeDasharray = len; updatePath();
  };
  const updatePath = () => {
    if (!len) return;
    if (reduce) { prog.style.strokeDashoffset = 0; return; }
    const r = map.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * .75 - r.top) / (r.height)));
    prog.style.strokeDashoffset = len * (1 - p);
  };
  addEventListener('scroll', () => requestAnimationFrame(updatePath), { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(buildPath, 120); });
  addEventListener('load', buildPath); buildPath();
  if (document.fonts) document.fonts.ready.then(buildPath);
  }

  /* hero svg lengths */
  $$('.draw path:not(.ro-line):not(.ro-fill)').forEach(p => { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* tabs */
  const tabs = $$('.tab[role=tab]');
  const select = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    if (focus) t.focus();
    const p = document.getElementById(t.getAttribute('aria-controls'));
    $$('.rv', p).forEach(el => el.classList.add('in'));
    if (!reduce && fine) t.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowLeft') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowRight') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0]; if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });
  const hashTab = { '#curriculum': 't-curr', '#media': 't-media', '#training': 't-train', '#tahajji': 't-tah', '#resources': 't-res' }[location.hash];
  if (hashTab && document.getElementById(hashTab)) select(document.getElementById(hashTab));
  // anchors inside the curriculum tab
  $$('#p-curr a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }));

  /* tahajji grid + search */
  const SURAS = ['الفاتحة','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
  const SURA_NO = [1,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114];
  const TAH = {'الشمس':'1aFtrY33kNjQpkiv-aMFECHJq8E2eLa9E','الليل':'1lrWhuL8cPEb4WHJM1jf8OJK28HmwMfnR','البينة':'1vMfRUVl-GW5WPPgTk10m0w8afkkBY7Zn','الشرح':'1wVi0Wvw1xjsI8MV70zf4zaw3fjhX2mzk','التين':'1xumkPFf0eYzR6Mi0-MwdKvbaDFcO9PWd','العلق':'1kLIJhSldcmVEEKSyuGwUmMAt8QNADbth','القدر':'1WP91yYYUpgc3enacAMNY9xioT5LLvaKJ','الزلزلة':'1k3yorsMYlZJxZ8fCpUs3M2UT1TJJGSNE','الفاتحة':'1AA5yQTxWE1eQV8kaHV9Jrrdf2MHr_cW5','العاديات':'1CsitELHoSjtOBTTVJv6a1jCcqf0niiyz','القارعة':'1tNlwfQ2Iy-Qgb0zcJh_x9xqvfw-sSDHf','العصر':'1T5aDtTZ08hllRYVuc2ZArb6o6ZcdiHl0','الهمزة':'1A4E4P_3HSgziqvtvQkgijVASICN_N1Nw','التكاثر':'16BjNdKozlxHb8dpqqElICyiepwwuVQEO','الفيل':'1ZnMS7z8rp2WEy3XB_XVoCbDqdEFxCQCG','الماعون':'1biHDOJq5-66MADfINxNPI_7tf14b2DI-','قريش':'1ejZ03hQrkClOUGtz2TV9wPHMrnHxlmLz','الكوثر':'1uSMhqQ_GX622rpWBgpHE0QvZ9tEBIaqg','المسد':'1i9X6D2qAkfJjaAIzGvsO_J6jXfPC5pcG','الكافرون':'1xKvGU4Z0iiUcePU7mjWco2OxnSd3akzI','الناس':'1OZCdLFGwxGeXXazUSBqyg8DAcmeMEc-L','النصر':'1y0AnafEx-_4lRkcCkzQgSkd-IvzZIg14','الفلق':'1Phi_kOWxmNTtI2-eCyMQSvNO_joqYJpa','الإخلاص':'1HD3NOETZlzp8GSAy6e8PV4VaFTqxUNb4','الضحى':'1wfj1Jp8GV2fV3ypnfaY8yJjK8lLtaNGf'};
  const grid = $('#suras');
  if (grid) {
  grid.innerHTML = SURAS.map((s, i) => `<button type="button" class="sura${i === 0 ? ' first' : ''}${TAH[s] ? '' : ' soon'}" data-sura="${i}" data-norm="${s}">${s}${TAH[s] ? '' : '<em>قريباً ...</em>'}</button>`).join('');
  const norm = s => s.replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/^ال/, '').trim();
  const q = $('#suraQ'), cnt = $('#suraN'), empty = $('#suraEmpty');
  q.addEventListener('input', () => {
    const v = norm(q.value); let n = 0;
    $$('.sura', grid).forEach(b => { const ok = !v || norm(b.dataset.norm).includes(v); b.hidden = !ok; if (ok) n++; });
    cnt.textContent = n + ' سورة'; empty.hidden = n > 0;
  });
  grid.addEventListener('click', e => {
    const b = e.target.closest('.sura'); if (!b) return;
    const i = +b.dataset.sura;
    const id = TAH[SURAS[i]];
    // في الجوالات: مشغّل Drive المضمّن لا يعمل جيداً، فيُفتح المقطع في Drive مباشرة
    if (id && /iPhone|iPod|Android.+Mobile|Mobile.+Android/i.test(navigator.userAgent)) { window.open(`https://drive.google.com/file/d/${id}/view`, '_blank', 'noopener'); return; }
    if (!id) { openModal(`<span class="dia terra" style="--s:64px"><svg class="ico"><use href="#i-head"/></svg></span>
      <h3 id="mTitle">سورة ${SURAS[i]}</h3><p>قريباً ...</p>`); return; }
    openModal(`<h3 id="mTitle" style="text-align:center;margin:0 0 .8rem">تهجي سورة ${SURAS[i]}</h3>
      <div class="vframe"><iframe src="https://drive.google.com/file/d/${id}/preview" title="تهجي سورة ${SURAS[i]}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe></div>`, true);
  });
  }

  /* modal */
  const modal = $('#modal'), body = $('#mBody'), dialog = $('.dialog', modal);
  let lastFocus = null;
  function openModal(html, wide) {
    lastFocus = document.activeElement;
    body.innerHTML = html; modal.classList.toggle('wide', !!wide);
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => ($('[data-close]:not(.scrim)', modal) || dialog).focus(), 60);
  }
  function closeModal() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    setTimeout(() => { body.innerHTML = ''; }, 400);
    if (lastFocus) lastFocus.focus();
  }
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') {
      const f = $$('a[href],button,iframe,[tabindex]:not([tabindex="-1"])', dialog);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* video modal */
  $$('[data-video]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.video;
    openModal(`<h3 id="mTitle" class="sr">المقطع التعريفي لبرنامج بيـان</h3>
      <div class="vframe"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="المقطع التعريفي لبرنامج بيان" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
      <div class="acts" style="justify-content:center;margin:.8rem 0 .2rem"><a class="btn brick sm" href="https://www.youtube.com/watch?v=${id}" ${EXT}><svg class="ico"><use href="#i-yt"/></svg>المشاهدة على يوتيوب</a></div>`, true);
  }));

  /* detail modals (content from the presentation) */
  const PDF = '<svg class="ico"><use href="#i-pdf"/></svg>';
  const book = (t, u) => `<a class="btn sm" href="${u}" ${EXT}>${PDF}${t}</a>`;
  const plan = (t, u) => `<a class="btn sm teal" href="${u}" ${EXT}><svg class="ico"><use href="#i-cal"/></svg>${t}</a>`;
  const D = {
    lvl1: ['المستوى الأول — الحروف', 'dia', 'المرحلة 1 من مراحل البرنامج السبع: تعليم الحروف الهجائية.', ['الحروف'],
      book('كتاب مرحلة الحروف', 'https://drive.google.com/file/d/1BL49QWghK1Qoj9lq5Llhsa5bz4uxDIqr/view') + plan('الخطة الأولى', 'https://drive.google.com/file/d/1NUmz4StmGD0eUp3-ztjGk6IoXl7W3QAb/view?usp=sharing')],
    lvl2: ['المستوى الثاني — الحركات والمدود', 'dia teal', 'المرحلتان 2 و3 من القواعد الصوتية.', ['الحركات', 'المدود'],
      book('مرحلة الحركات', 'https://drive.google.com/file/d/1BPRPx4j5rkNNMjjgot-CjiHlW4N1dZTh/view') + book('مرحلة المدود', 'https://drive.google.com/file/d/1BPirzUGxnQHeRnAcL0cG5pnLGpX718Ms/view') + plan('الخطة الثانية', 'https://drive.google.com/file/d/1VhpsIS7nqIc3YZ_oY1J6JBprlGRvqSPm/view?usp=sharing')],
    lvl3: ['المستوى الثالث — التنوينات والسكون والشدّات', 'dia terra', 'المراحل 4 و5 و6 من القواعد الصوتية.', ['التنوينات', 'السكون', 'الشدّات'],
      book('مرحلة التنوينات', 'https://drive.google.com/file/d/1BROw8yscVJvOJrCCCPIc8mDVLtf7tSDQ/view') + book('مرحلة السكون', 'https://drive.google.com/file/d/1BU7vN7zjG1-0MgxE7wZ2LDotaCM-UUOe/view') + book('مرحلة الشّدّات', 'https://drive.google.com/file/d/1BFZ7hB_KlBYK5NzDMGvbx5r9-QhDSaQ9/view') + plan('الخطة الثالثة', 'https://drive.google.com/file/d/1tdtb5HckoDVPgedBbx6kfq-4W-Y-F0zQ/view?usp=sharing')],
    lvl4: ['المستوى الرابع — أحكام التلاوة', 'dia brick', 'المرحلة 7: أحكام التلاوة والتجويد، وتضم كتابين: تمهيدي تلاوة، وتلاوة متقدمة.', ['أحكام التلاوة'],
      book('تمهيدي تلاوة', 'https://drive.google.com/file/d/1BK2P7QW5lwPY6Tp1Nh9L3cR5WRB1LKdI/view') + book('تلاوة متقدمة', 'https://drive.google.com/file/d/1BH-0mybayq7N6BDzZZZXNXol_AmtCDso/view') + plan('الخطة الرابعة — خاتمة التلاوة', 'https://drive.google.com/file/d/1GDzeaYloX-gUoD2U8-LXMREakPCPb5O-/view?usp=sharing')],
    pre: ['اختبارات تقييمية واختبار قبلي', 'dia terra', 'الخطوة الأولى في البرنامج التدريبي «ركـائز»: لتحديد مستوى إتقان المهارات الأساسية في التجويد.', null, ''],
    days: ['4 أيام تدريبية', 'dia teal', 'أيام تدريبية على منهج بيان وطرق تدريسه، تُبنى على ركيزتين:', ['ركيزة التهجي: قياس مهارات تحليل الكلمات إلى مقاطع صوتية، وإعادة تجميعها', 'ركيزة المهاري: طرق التدريس اللازمة لمنهج بيان'], ''],
    oral: ['اختبار شفوي', 'dia', 'اختبار شفوي في ركيزتي التهجي والمهاري.', null, ''],
    written: ['اختبار تحريري', 'dia brick', 'اختبار تحريري يشمل جميع موضوعات البرنامج. الهدف: تمكين المشاركين من تنفيذ المنهج بجودة عالية وفق معايير محددة.', null, '']
  };
  $$('[data-modal]').forEach(b => b.addEventListener('click', () => {
    const [t, cls, p, list, acts] = D[b.dataset.modal];
    openModal(`<span class="${cls}" style="--s:64px"><svg class="ico"><use href="#i-layers"/></svg></span>
      <h3 id="mTitle">${t}</h3><p>${p}</p>
      ${list ? '<ul>' + list.map(x => `<li>${x}</li>`).join('') + '</ul>' : ''}
      ${acts ? `<div class="acts">${acts}</div>` : ''}`);
  }));
  /* partners directory */
  const pd = $('#pdata');
  if (pd) {
    const data = JSON.parse(pd.textContent), pg = $('#pgrid'), pq = $('#pq'), ph = $('#ph'), pcy = $('#pcity'), pn = $('#pn'), pe = $('#pempty'), more = $('#pmore');
    const STEP = 12; let g = '', limit = STEP;
    const city = r => r.ct || 'الرياض';
    const fillH = () => { const cv = pcy ? pcy.value : '', cur = ph.value; ph.length = 1; [...new Set(data.filter(r => r.h && (!cv || city(r) === cv)).map(r => r.h))].sort((a, b) => a.localeCompare(b, 'ar')).forEach(h => { const o = document.createElement('option'); o.value = o.textContent = h; ph.appendChild(o); }); ph.value = [...ph.options].some(o => o.value === cur) ? cur : ''; };
    if (pcy) [...new Set(data.map(city))].sort((a, b) => a.localeCompare(b, 'ar')).forEach(c => { const o = document.createElement('option'); o.value = o.textContent = c; pcy.appendChild(o); });
    fillH();
    const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    pg.innerHTML = data.map((r, i) => `<div class="pc ${r.g}" data-i="${i}"><span class="pi"><svg class="ico"><use href="#${r.g === 'c' ? 'i-star' : r.n.startsWith('مدرسة') || r.n.startsWith('دار') ? 'i-school' : 'i-quran'}"/></svg></span><span class="pt"><b>${esc(r.n)}</b><small>${r.h ? 'حي ' + esc(r.h) : esc(city(r))}<i>${r.g === 'f' ? 'بنات' : r.g === 'c' ? 'مركز إشرافي' : 'بنين'}</i></small></span>${r.u ? `<a class="map" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer" aria-label="موقع ${esc(r.n)} على الخرائط" title="الموقع على الخرائط"><svg class="ico"><use href="#i-pin"/></svg></a>` : ''}</div>`).join('');
    const cards = $$('.pc', pg);
    pg.addEventListener('click', e => { if (e.target.closest('a')) return; const c = e.target.closest('.pc'); if (!c) return; const u = data[+c.dataset.i].u; if (u) window.open(u, '_blank', 'noopener'); });
    cards.forEach(c => { if (data[+c.dataset.i].u) { c.setAttribute('role', 'link'); c.tabIndex = 0; c.addEventListener('keydown', e => { if (e.key === 'Enter') c.click(); }); } });
    const nz = s => s.replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
    const apply = () => {
      const q = nz(pq.value.trim()), h = ph.value, cv = pcy ? pcy.value : ''; let n = 0;
      cards.forEach(c => { const r = data[+c.dataset.i]; const ok = (!g || r.g === g) && (!cv || city(r) === cv) && (!h || r.h === h) && (!q || nz(r.n + ' ' + r.h + ' ' + city(r)).includes(q)); c.hidden = !ok || n >= limit; if (ok) n++; const mk = markers[+c.dataset.i]; if (mk && map) { if (ok && !map.hasLayer(mk)) mk.addTo(map); if (!ok && map.hasLayer(mk)) map.removeLayer(mk); } });
      pn.textContent = n + ' جهة'; pe.hidden = n > 0;
      more.hidden = n <= limit; more.textContent = 'عرض المزيد (' + (n - limit) + ')';
    };
    const reset = () => { limit = STEP; };
    /* interactive map */
    let map = null, markers = [], bounds = null;
    if (window.L && $('#pmap')) {
      map = L.map('pmap', { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
      data.forEach((r, i) => {
        if (!r.c) return;
        const icon = L.divIcon({ className: '', html: `<span class="mk ${r.g}"></span>`, iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -12] });
        const m = L.marker(r.c, { icon, title: r.n, keyboard: true }).bindPopup(`<b>${esc(r.n)}</b><small>حي ${esc(r.h)} · ${r.g === 'f' ? 'بنات' : 'بنين'}</small><br><a class="btn sm" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer">الموقع في خرائط Google</a>`);
        m.addTo(map); markers[i] = m;
      });
      bounds = L.latLngBounds(data.filter(r => r.c).map(r => r.c));
      map.fitBounds(bounds, { padding: [30, 30] });
      map.on('focus click', () => map.scrollWheelZoom.enable());
      $('#pmreset').addEventListener('click', () => { map.fitBounds(bounds, { padding: [30, 30] }); });
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { map.invalidateSize(); map.fitBounds(bounds, { padding: [30, 30] }); o.disconnect(); } }).observe($('#pmap'));
    }
    more.addEventListener('click', () => { limit += STEP * 2; apply(); });
    pq.addEventListener('input', () => { reset(); apply(); });
    ph.addEventListener('change', () => { reset(); apply(); });
    if (pcy) pcy.addEventListener('change', () => { fillH(); reset(); apply(); });
    $$('.chip').forEach(c => c.addEventListener('click', () => { $$('.chip').forEach(x => x.classList.toggle('on', x === c)); g = c.dataset.g; reset(); apply(); }));
    apply();
  }

  /* join form */
  const jf = $('#joinForm');
  if (jf) {
    const steps = $$('.jstep', jf), prog = $$('.jprog li', jf), prev = $('#prevBtn'), next = $('#nextBtn'), send = $('#sendBtn'), err = $('#ferr');
    const tWrap = $('#teachers'), tTpl = $('#tTpl'), addT = $('#addTeacher');
    const KEY = 'bayan-join-draft-v1', MAXT = 3;
    let cur = 0, file = null; const certs = new WeakMap(), CMAX = 5;
    const store = { get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }, del() { try { localStorage.removeItem(KEY); } catch (e) {} } };

    const normPhone = v => { let d = (v || '').replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('05')) d = '966' + d.slice(1); else if (d.startsWith('5') && d.length === 9) d = '966' + d; return d; };
    const phoneOk = v => /^9665\d{8}$/.test(normPhone(v));

    const fileErr = (f, mb) => f.size > mb * 1024 * 1024 ? `حجم الملف أكبر من ${mb} ميجابايت` : !/^(application\/pdf|image\/)/.test(f.type) ? 'يُقبل ملف PDF أو صورة فقط' : '';

    const addTeacher = (data) => {
      if ($$('.tcard', tWrap).length >= MAXT) return;
      const n = tTpl.content.firstElementChild.cloneNode(true);
      tWrap.appendChild(n);
      if (data) $$('[data-k]', n).forEach(i => { if (data[i.dataset.k] != null) i.value = data[i.dataset.k]; });
      $('.tdel', n).addEventListener('click', () => { n.remove(); renum(); save(); });
      const ci = $('[data-cert]', n), cd = ci.closest('.drop'), ct = $('.tct', n);
      ci.addEventListener('change', () => {
        const f = ci.files[0]; if (!f) return;
        const m = fileErr(f, CMAX); if (m) { ci.value = ''; err.textContent = m; err.hidden = false; return; }
        certs.set(ci, f); ct.textContent = '✓ ' + f.name + ' (' + Math.ceil(f.size / 1024) + ' ك.ب)'; cd.classList.add('ok'); cd.classList.remove('bad'); err.hidden = true;
      });
      ['dragover', 'dragenter'].forEach(ev => cd.addEventListener(ev, () => cd.classList.add('over')));
      ['dragleave', 'drop'].forEach(ev => cd.addEventListener(ev, () => cd.classList.remove('over')));
      renum();
    };
    const renum = () => { const cs = $$('.tcard', tWrap); cs.forEach((c, i) => { $('.tn', c).textContent = i + 1; $('.tdel', c).hidden = cs.length === 1; }); addT.hidden = cs.length >= MAXT; };
    addT.addEventListener('click', () => { addTeacher(); save(); });

    const showIf = (form = jf) => {
      $$('[data-show]', form).forEach(el => {
        const [k, op, v] = el.dataset.show.match(/^(\w+)(!=|=)(.*)$/).slice(1);
        const f = form.elements[k]; const val = f ? (f.value || '') : '';
        const on = op === '=' ? val === v : (val !== '' && val !== v);
        el.hidden = !on; $$('input,select,textarea', el).forEach(i => { i.disabled = !on; if (!on && i.type === 'radio') i.checked = false; });
      });
    };

    /* مسودة قديمة كُتبت فيها المدينة نصاً: تُختار من القائمة أو تُنقل إلى خانة «مدينة أخرى» */
    const fixCity = d => { const s = jf.elements.city; if (d && d.city && d.city !== '__other' && s && s.options && ![...s.options].some(o => o.value === d.city)) { d.cityOther = d.city; d.city = '__other'; } return d; };

    const collect = () => {
      const fd = new FormData(jf), o = {};
      for (const [k, v] of fd.entries()) { if (k === 'agreement' || k === '_hp') continue; if (k === 'cond') (o.cond = o.cond || []).push(v); else o[k] = v; }
      o.teachers = $$('.tcard', tWrap).map(c => { const t = {}; $$('[data-k]', c).forEach(i => t[i.dataset.k] = i.value.trim()); return t; });
      return o;
    };
    const save = () => store.set(collect());
    const restore = () => {
      const d = fixCity(store.get());
      if (d) {
        Object.entries(d).forEach(([k, v]) => {
          if (k === 'teachers' || k === 'cond') return;
          const el = jf.elements[k]; if (!el) return;
          if (el instanceof RadioNodeList || (el.length && el[0] && el[0].type === 'radio')) { $$(`[name="${k}"]`, jf).forEach(r => r.checked = r.value === v); } else el.value = v;
        });
        (d.cond || []).forEach(v => { const c = $$('[name="cond"]', jf).find(x => x.value === v); if (c) c.checked = true; });
        (d.teachers || []).forEach(t => addTeacher(t));
      }
      if (!$$('.tcard', tWrap).length) addTeacher();
    };

    const validStep = i => {
      const st = steps[i]; let bad = null;
      $$('input,select,textarea', st).forEach(el => {
        el.classList.remove('bad');
        if (el.disabled || el.closest('[hidden]') || el.type === 'file' && i !== 4 && !el.hasAttribute('data-cert')) return;
        let ok = true;
        if (el.type === 'radio') { ok = !el.required || !!$(`[name="${el.name}"]:checked`, jf); }
        else if (el.type === 'checkbox') { ok = !el.required || el.checked; }
        else if (el.hasAttribute('data-cert')) ok = certs.has(el);
        else if (el.type === 'file') { ok = !!file; }
        else if (el.required && !el.value.trim()) ok = false;
        else if (el.value && el.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
        else if (el.value && el.type === 'url') ok = /^https?:\/\/\S+/.test(el.value.trim());
        else if (el.value && el.hasAttribute('data-phone')) ok = phoneOk(el.value);
        else if (el.value && el.type === 'number') { const n = +el.value; ok = n >= +el.min && n <= +el.max; }
        if (!ok) { (el.type === 'radio' || el.type === 'checkbox' ? el.closest('.seg,.checks') : el.type === 'file' ? el.closest('.drop') : el).classList.add('bad'); bad = bad || el; }
      });
      if (bad) {
        err.textContent = bad.hasAttribute('data-phone') ? 'رقم الجوال غير صحيح — الصيغة الصحيحة 05xxxxxxxx' : bad.type === 'number' ? 'عدد الطلاب يجب أن يكون بين 12 و15' : bad.type === 'email' ? 'البريد الإلكتروني غير صحيح' : bad.type === 'url' ? 'رابط الموقع غير صحيح — يُنسخ من خرائط Google' : bad.hasAttribute('data-cert') ? 'يرجى إرفاق شهادة ركائز لكل معلم' : bad.type === 'file' ? 'يرجى إرفاق اتفاقية الالتزام الموقّعة' : 'يرجى تعبئة الحقول المطلوبة المعلّمة';
        err.hidden = false; (bad.type === 'file' ? bad.closest('.drop') : bad).scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); try { bad.focus({ preventScroll: true }); } catch (e) {}
        return false;
      }
      err.hidden = true; return true;
    };

    const review = () => {
      const o = collect(); const esc = t => String(t || '—').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      const assoc = o.assoc === '__other' ? o.assocOther : o.assoc;
      $('#review').innerHTML = `<b>مراجعة سريعة</b><dl>
        <dt>الجهة</dt><dd>${esc(o.entity)} — ${esc(o.kind)}</dd><dt>الجمعية</dt><dd>${esc(assoc)}</dd>
        <dt>المدينة / الحي</dt><dd>${esc(o.city === '__other' ? o.cityOther : o.city)} — ${esc(o.hood)}</dd><dt>الفترة</dt><dd>${esc(o.period)} · ${esc(o.days)}</dd>
        <dt>المعلمون</dt><dd>${o.teachers.map(t => esc(t.name) + ' — ' + esc(t.students) + ' طالباً').join('<br>')}</dd></dl>`;
    };

    const go = i => {
      cur = i; steps.forEach((s, k) => s.hidden = k !== i);
      prog.forEach((p, k) => { p.classList.toggle('on', k === i); p.classList.toggle('done', k < i); });
      prev.hidden = i === 0; next.hidden = i === steps.length - 1; send.hidden = i !== steps.length - 1;
      if (i === steps.length - 1) review();
      jf.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    };
    next.addEventListener('click', () => { if (validStep(cur)) { save(); go(cur + 1); } });
    prev.addEventListener('click', () => go(cur - 1));
    prog.forEach((p, k) => p.addEventListener('click', () => { if (k < cur) go(k); }));
    jf.addEventListener('input', e => { if (e.target.type !== 'file') { e.target.classList.remove('bad'); save(); } showIf(); });
    jf.addEventListener('change', () => { showIf(); save(); });
    $$('[data-phone]', jf).forEach(i => i.addEventListener('blur', () => { if (phoneOk(i.value)) i.value = '0' + normPhone(i.value).slice(3); }));
    jf.addEventListener('focusout', e => { if (e.target.matches && e.target.matches('[data-phone]') && phoneOk(e.target.value)) e.target.value = '0' + normPhone(e.target.value).slice(3); });

    // file
    const fin = $('[name="agreement"]', jf), drop = $('#drop'), dtxt = $('#dropTxt');
    const setFile = f => {
      if (!f) return;
      if (f.size > 8 * 1024 * 1024) { err.textContent = 'حجم الملف أكبر من 8 ميجابايت'; err.hidden = false; return; }
      if (!/^(application\/pdf|image\/)/.test(f.type)) { err.textContent = 'يُقبل ملف PDF أو صورة فقط'; err.hidden = false; return; }
      file = f; dtxt.textContent = '✓ ' + f.name + ' (' + Math.ceil(f.size / 1024) + ' ك.ب)'; drop.classList.add('ok'); drop.classList.remove('bad'); err.hidden = true;
    };
    fin.addEventListener('change', () => setFile(fin.files[0]));
    ['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => setFile(e.dataTransfer.files[0]));

    // geolocation
    $('#geoBtn').addEventListener('click', () => {
      const b = $('#geoBtn'), st = $('#geoSt');
      const show = (h, warn) => { st.innerHTML = h; st.classList.toggle('warn', !!warn); st.hidden = false; };
      if (!navigator.geolocation) { show('المتصفح لا يدعم تحديد الموقع، يمكن لصق رابط خرائط Google.', 1); return; }
      b.disabled = true; show('جارٍ تحديد الموقع…');
      jf.elements.map.addEventListener('input', () => { st.hidden = true; }, { once: true });
      navigator.geolocation.getCurrentPosition(p => {
        const u = `https://www.google.com/maps?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`;
        jf.elements.map.value = u; b.disabled = false; save();
        const acc = Math.round(p.coords.accuracy || 0), link = `<a href="${u}" target="_blank" rel="noopener noreferrer">عرض الموقع على الخريطة</a>`;
        if (acc > 100) show(`الموقع تقريبي (بفارق نحو ${acc} متر)، ولصق رابط من خرائط Google أدق. ${link}`, 1);
        else show(`تم تحديد الموقع (بدقة نحو ${acc} متر). ${link}`);
      }, () => { b.disabled = false; show('تعذّر تحديد الموقع، يمكن لصق رابط خرائط Google بدلاً من ذلك.', 1); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });

    const toB64 = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });

    jf.addEventListener('submit', async e => {
      e.preventDefault();
      for (let i = 0; i < steps.length; i++) if (!validStep(i)) { go(i); validStep(i); return; }
      if (jf.elements._hp.value) return;
      const ep = jf.dataset.endpoint;
      if (!ep) { err.innerHTML = 'استقبال الطلبات من الموقع قيد التفعيل. يمكنكم التقديم الآن عبر <a href="' + jf.dataset.fallback + '" target="_blank" rel="noopener noreferrer">نموذج Google</a>.'; err.hidden = false; return; }
      const o = collect(); o.track = 'old';
      o.teachers = o.teachers.map(t => ({ ...t, phone: normPhone(t.phone) }));
      o.gsPhone = normPhone(o.gsPhone); o.csPhone = normPhone(o.csPhone);
      if (o.assoc === '__other') o.assoc = o.assocOther;
      if (o.city === '__other') o.city = (o.cityOther || '').trim(); delete o.cityOther;
      send.disabled = true; const label = send.innerHTML; send.textContent = 'جارٍ الإرسال…';
      try {
        o.file = { name: file.name, type: file.type, data: await toB64(file) };
        const cf = $$('[data-cert]', tWrap).map(i => certs.get(i));
        for (let i = 0; i < o.teachers.length; i++) if (cf[i]) o.teachers[i].cert = { name: cf[i].name, type: cf[i].type, data: await toB64(cf[i]) };
        const r = await fetch(ep, { method: 'POST', body: JSON.stringify(o) });
        const j = await r.json();
        if (!j.ok) throw new Error(j.error || 'failed');
        store.del(); jf.hidden = true; $('#refNo').textContent = j.ref || ''; $('#nextStep').hidden = true; $('#jdone').hidden = false;
        $('#jdone').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      } catch (x) {
        err.innerHTML = 'تعذّر إرسال الطلب، يمكن المحاولة بعد قليل أو التقديم عبر <a href="' + jf.dataset.fallback + '" target="_blank" rel="noopener noreferrer">نموذج Google</a>.'; err.hidden = false;
      } finally { send.disabled = false; send.innerHTML = label; }
    });

    restore(); showIf();

    /* tracks: old (full form) / new (quick form) */
    const qf = $('#quickForm'), qerr = $('#qerr'), qsend = $('#qsend'), tbtn = $$('.trk'), TKEY = 'bayan-join-track', QKEY = 'bayan-join-quick-v1';
    const setTrack = (t, scroll) => {
      tbtn.forEach(b => { const on = b.dataset.track === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      jf.hidden = t !== 'old'; qf.hidden = t !== 'new'; $('#jdone').hidden = true;
      try { localStorage.setItem(TKEY, t); } catch (e) {}
      if (scroll) (t === 'old' ? jf : qf).scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    };
    tbtn.forEach(b => b.addEventListener('click', () => setTrack(b.dataset.track, true)));
    $$('[data-track-link]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); setTrack(a.dataset.trackLink, true); }));
    let t0 = null; try { t0 = localStorage.getItem(TKEY); } catch (e) {}
    if (/[?&]track=(old|new)/.test(location.search)) t0 = RegExp.$1;
    if (t0 === 'old' || t0 === 'new') setTrack(t0, false);

    const qWrap = $('#qTeachers'), qTpl = $('#qtTpl'), qAdd = $('#qAddT'), QMAX = 6;
    const cands = () => $$('.qcand', qWrap).map(r => ({ name: $('[data-q=n]', r).value.trim(), phone: $('[data-q=p]', r).value.trim() }));
    const qRenum = () => { const rs = $$('.qcand', qWrap); rs.forEach((r, i) => { $('.qn', r).textContent = i + 1; $('[data-q=n]', r).required = i === 0; $('.qdel', r).hidden = rs.length <= 1; }); qAdd.hidden = rs.length >= QMAX; };
    const qAddRow = d => { if ($$('.qcand', qWrap).length >= QMAX) return; const n = qTpl.content.firstElementChild.cloneNode(true); qWrap.appendChild(n); if (d) { $('[data-q=n]', n).value = d.name || ''; $('[data-q=p]', n).value = d.phone || ''; } $('.qdel', n).addEventListener('click', () => { n.remove(); qRenum(); qsave(); }); $('[data-q=p]', n).addEventListener('blur', e => { if (phoneOk(e.target.value)) e.target.value = '0' + normPhone(e.target.value).slice(3); }); qRenum(); };
    qAdd.addEventListener('click', () => { qAddRow(); qsave(); $$('.qcand [data-q=n]', qWrap).pop().focus(); });
    const qsave = () => { try { const o = {}; new FormData(qf).forEach((v, k) => { if (k !== '_hp') o[k] = v; }); o.cands = cands(); localStorage.setItem(QKEY, JSON.stringify(o)); } catch (e) {} };
    let qd = null; try { qd = fixCity(JSON.parse(localStorage.getItem(QKEY) || 'null')); } catch (e) {}
    ((qd && qd.cands && qd.cands.length) ? qd.cands : [null, null]).forEach(c => qAddRow(c));
    try { const d = qd; if (d) Object.entries(d).forEach(([k, v]) => { if (k === 'cands') return; const el = qf.elements[k]; if (!el) return; if (el.length && el[0] && el[0].type === 'radio') $$(`[name="${k}"]`, qf).forEach(r => r.checked = r.value === v); else el.value = v; }); } catch (e) {}
    showIf(qf);
    qf.addEventListener('input', e => { e.target.classList.remove('bad'); showIf(qf); qsave(); });
    qf.addEventListener('change', e => { const g = e.target.closest && e.target.closest('.seg'); if (g) g.classList.remove('bad'); showIf(qf); qsave(); });
    $$('[data-phone]', qf).forEach(i => i.addEventListener('blur', () => { if (phoneOk(i.value)) i.value = '0' + normPhone(i.value).slice(3); }));

    qf.addEventListener('submit', async e => {
      e.preventDefault();
      let bad = null;
      $$('input,select,textarea', qf).forEach(el => {
        el.classList.remove('bad'); if (el.disabled || el.closest('[hidden]') || el.name === '_hp' || el.closest('template')) return;
        let ok = true;
        if (el.type === 'radio') ok = !el.required || !!$(`[name="${el.name}"]:checked`, qf);
        else if (el.required && !el.value.trim()) ok = false;
        else if (el.value && el.hasAttribute('data-phone')) ok = phoneOk(el.value);
        if (!ok) { (el.type === 'radio' ? el.closest('.seg') : el).classList.add('bad'); bad = bad || el; }
      });
      if (bad) { qerr.textContent = bad.hasAttribute('data-phone') ? 'رقم الجوال غير صحيح — الصيغة الصحيحة 05xxxxxxxx' : 'يرجى تعبئة الحقول المطلوبة المعلّمة'; qerr.hidden = false; bad.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); return; }
      qerr.hidden = true;
      if (qf.elements._hp.value) return;
      const ep = qf.dataset.endpoint;
      if (!ep) {
        // لا يوجد خادم استقبال بعد: يُرسل الطلب كاملاً برسالة واتساب جاهزة إلى رقم البرنامج
        const g = n => (qf.elements[n] && qf.elements[n].value || '').trim();
        const kind = ($('[name=kind]:checked', qf) || {}).value || '';
        const assoc = g('assoc') === '__other' ? g('assocOther') : g('assoc');
        const ts = cands().filter(c => c.name).map((c, i) => `${i + 1}) ${c.name}${c.phone ? ' — ' + normPhone(c.phone) : ''}`).join('\n');
        const msg = ['السلام عليكم، طلب تسجيل جهة جديدة في برنامج بيـان:', '',
          'الجمعية: ' + assoc, 'نوع الجهة: ' + kind, 'اسم الجهة: ' + g('entity'), 'المدينة: ' + (g('city') === '__other' ? g('cityOther') : g('city')) + ' — الحي: ' + g('hood'),
          'المسؤول: ' + g('name'), 'الجوال: ' + normPhone(g('phone')), '', 'المرشحون لركائز:', ts || '—']
          .concat(g('notes') ? ['', 'ملاحظات: ' + g('notes')] : []).join('\n');
        const wa = 'https://wa.me/966559550064?text=' + encodeURIComponent(msg);
        try { window.open(wa, '_blank', 'noopener'); } catch (x) {}
        try { localStorage.removeItem(QKEY); } catch (x) {}
        qf.hidden = true;
        const d = $('#jdone');
        $('h3', d).textContent = 'خطوة أخيرة: إرسال الطلب عبر واتساب';
        $('#refNo').parentElement.hidden = true;
        $('#doneMsg').innerHTML = 'فُتحت محادثة واتساب البرنامج وفيها بيانات الطلب كاملة، يكفي الضغط على «إرسال». إن لم تُفتح تلقائياً:<br><a class="btn terra" style="margin-top:14px" href="' + wa + '" target="_blank" rel="noopener noreferrer">إرسال الطلب عبر واتساب</a>';
        d.hidden = false; d.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
        return;
      }
      const o = { track: 'new' }; new FormData(qf).forEach((v, k) => { if (k !== '_hp') o[k] = String(v).trim(); });
      if (o.assoc === '__other') o.assoc = o.assocOther; delete o.assocOther;
      if (o.city === '__other') o.city = o.cityOther; delete o.cityOther;
      o.teachers = cands().filter(c => c.name).map(c => ({ name: c.name, phone: c.phone ? normPhone(c.phone) : '' }));
      o.phone = normPhone(o.phone);
      qsend.disabled = true; const label = qsend.innerHTML; qsend.textContent = 'جارٍ الإرسال…';
      try {
        const r = await fetch(ep, { method: 'POST', body: JSON.stringify(o) }); const j = await r.json();
        if (!j.ok) throw new Error(j.error || 'failed');
        try { localStorage.removeItem(QKEY); } catch (x) {}
        qf.hidden = true; $('#refNo').textContent = j.ref || ''; $('#nextStep').hidden = false;
        $('#jdone').hidden = false; $('#jdone').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      } catch (x) {
        qerr.innerHTML = 'تعذّر الإرسال، يمكن المحاولة بعد قليل أو التواصل عبر <a href="https://wa.me/966559550064" target="_blank" rel="noopener noreferrer">واتساب البرنامج</a>.'; qerr.hidden = false;
      } finally { qsend.disabled = false; qsend.innerHTML = label; }
    });
  }

  /* liquid glass: specular highlight follows the pointer */
  (() => {
    const els = document.querySelectorAll('.nav .bar, .tabs');
    els.forEach(el => {
      el.classList.add('lg');
    });
  })();

  /* enable refraction only where backdrop-filter:url() renders (Chromium) */
  try {
    const ua = navigator.userAgent;
    if (/Chrome\//.test(ua) && !/Firefox|FxiOS|CriOS/.test(ua) && !/iPhone|iPad/.test(ua) && !matchMedia('(prefers-reduced-transparency: reduce)').matches) document.documentElement.classList.add('lg-refract');
  } catch (e) {}

})();
/* nav-v2 */
(function(){
  var dds=document.querySelectorAll('.links .dd');
  function closeAll(ex){dds.forEach(function(d){if(d!==ex){d.classList.remove('open');var b=d.querySelector('.ddt');b&&b.setAttribute('aria-expanded','false')}})}
  dds.forEach(function(d){
    var b=d.querySelector('.ddt');
    b.addEventListener('click',function(e){e.stopPropagation();var o=!d.classList.contains('open');closeAll(d);d.classList.toggle('open',o);b.setAttribute('aria-expanded',String(o))});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'){d.classList.remove('open');b.setAttribute('aria-expanded','false');b.focus()}});
  });
  document.addEventListener('click',function(e){if(!e.target.closest('.dd'))closeAll()});
  /* close mobile menu after choosing a sub-page link on the same page */
  document.querySelectorAll('.ddm a').forEach(function(a){a.addEventListener('click',function(){closeAll();var l=document.getElementById('links'),m=document.getElementById('menuBtn');if(l&&l.classList.contains('open')&&m)m.click()})});
  /* portal tabs follow the hash when already on the page */
  var map={'#curriculum':'t-curr','#media':'t-media','#training':'t-train','#tahajji':'t-tah','#resources':'t-res'};
  window.addEventListener('hashchange',function(){var t=document.getElementById(map[location.hash]);if(t){t.click();var p=document.querySelector('.tabs');p&&p.scrollIntoView({behavior:'smooth',block:'start'})}});
})();
/* زر مسابقة فرسان بيان (أزرق) في شريط التنقل — الشعار يُقرأ من إعدادات المسابقة */
(function(){try{
  var cta=document.querySelector('.nav-cta');if(!cta||document.querySelector('.fursan-cta'))return;
  var API='https://script.google.com/macros/s/AKfycbwc8IeasAV_8CEhJXm-8qLUrhooXOKDV9DBhbrRRabn5IagkL2OmCiUYHU8m3hGWmK9aA/exec';
  var st=document.createElement('style');
  st.textContent='.fursan-cta{display:inline-flex;align-items:center;gap:.45rem;padding:.42rem .95rem .42rem .55rem;border-radius:999px;color:#fff!important;text-decoration:none;font-weight:700;font-size:.9rem;background:linear-gradient(135deg,#5A93A0,#427584 45%,#1E355E);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 18px -8px rgba(30,53,94,.55);transition:transform .35s cubic-bezier(.34,1.56,.64,1)}.fursan-cta:hover{transform:translateY(-1px) scale(1.03)}.fursan-cta .fx{width:28px;height:28px;border-radius:50%;background:#fff;display:grid;place-items:center;overflow:hidden;flex:none}.fursan-cta .fx img{width:100%;height:100%;object-fit:contain}.fursan-cta .fx img.fxh{width:100%;height:100%}.fursan-cta .fx:has(.fxh){background:none;overflow:visible;border-radius:0;width:34px}.fursan-cta .fx svg{width:17px;height:17px}@media (max-width:560px){.fursan-cta .btn-label{display:none}.fursan-cta{padding:.35rem}}';
  document.head.appendChild(st);
  var ic='<img class="fxh" src="assets/fursan-horse-w.webp" alt="">';
  var a=document.createElement('a');a.className='fursan-cta';a.href='fursan.html';a.title='مسابقة فرسان بيان';
  var lg='';try{lg=localStorage.getItem('fx_logo')||''}catch(e){}
  function paint(l){a.innerHTML='<span class="fx">'+(l?'<img src="'+l.replace(/"/g,'')+'" alt="">':ic)+'</span><span class="btn-label">فرسان بيان</span>'}
  paint(lg);cta.insertBefore(a,cta.firstChild);
  var K='fx_cfg_t';var t=0;try{t=+localStorage.getItem(K)||0}catch(e){}
  if(Date.now()-t>36e5)fetch(API+'?action=cfg').then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)return;try{localStorage.setItem('fx_logo',j.logo||'');localStorage.setItem(K,String(Date.now()))}catch(e){}if((j.logo||'')!==lg)paint(j.logo||'')}).catch(function(){});
}catch(e){}})();
/* زر الوضع الليلي: يتبع إعداد الجهاز أول مرة، ثم يتذكّر اختيار المستخدم */
(function(){try{
  var KEY='bayan-theme',H=document.documentElement;
  function saved(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function sys(){return !!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)}
  function isDark(){return H.getAttribute('data-theme')==='dark'}
  function apply(d,anim){
    if(anim){H.classList.add('theme-anim');clearTimeout(apply.t);apply.t=setTimeout(function(){H.classList.remove('theme-anim')},450)}
    if(d)H.setAttribute('data-theme','dark');else H.removeAttribute('data-theme');
    var m=document.querySelector('meta[name="theme-color"]');if(m){m.dataset.l=m.dataset.l||m.content;m.content=d?'#0E1729':m.dataset.l}
    document.querySelectorAll('.theme-tg').forEach(function(b){b.setAttribute('aria-pressed',String(d));b.title=d?'الوضع النهاري':'الوضع الليلي';b.setAttribute('aria-label',b.title)});
    try{window.dispatchEvent(new CustomEvent('bayan-theme',{detail:{dark:d}}))}catch(e){}
  }
  var s=saved();apply(s?s==='dark':sys(),false);
  if(window.matchMedia){var mq=matchMedia('(prefers-color-scheme: dark)');var on=function(e){if(!saved())apply(e.matches,true)};mq.addEventListener?mq.addEventListener('change',on):mq.addListener&&mq.addListener(on)}
  window.addEventListener('storage',function(e){if(e.key===KEY)apply(e.newValue?e.newValue==='dark':sys(),true)});
  var ICON='<svg class="tg-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>'+
    '<svg class="tg-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.3 14.6A8.5 8.5 0 0 1 9.4 3.7a8.5 8.5 0 1 0 10.9 10.9z"/></svg>';
  window.bayanThemeButton=function(extra){
    var b=document.createElement('button');b.type='button';b.className='theme-tg'+(extra?' '+extra:'');b.innerHTML=ICON;
    b.addEventListener('click',function(){var d=!isDark();try{localStorage.setItem(KEY,d?'dark':'light')}catch(e){}apply(d,true)});
    apply(isDark(),false);return b;
  };
  var cta=document.querySelector('.nav-cta');
  if(cta&&!cta.querySelector('.theme-tg')){var b=window.bayanThemeButton();cta.insertBefore(b,cta.firstChild);apply(isDark(),false)}
}catch(e){}})();

/* قوائم الشريط: عند المرور على قائمة تُغلق القائمة المفتوحة الأخرى */
(function(){try{
  if(!matchMedia('(hover:hover) and (min-width:1061px)').matches)return;
  var dds=[].slice.call(document.querySelectorAll('.links .dd'));
  dds.forEach(function(d){
    d.addEventListener('mouseenter',function(){
      dds.forEach(function(o){if(o!==d){o.classList.remove('open');var b=o.querySelector('.ddt');b&&b.setAttribute('aria-expanded','false');if(o.contains(document.activeElement))document.activeElement.blur()}});
    });
    d.addEventListener('mouseleave',function(){
      if(d.classList.contains('open')){d.classList.remove('open');var b=d.querySelector('.ddt');b&&b.setAttribute('aria-expanded','false')}
      if(d.contains(document.activeElement)&&!document.activeElement.matches(':focus-visible'))document.activeElement.blur();
    });
  });
}catch(e){}})();

/* خلفية الفيديو: إيقافها عند توفير البيانات */
(function(){var v=document.querySelector('.hero-bg .hv');if(!v)return;var c=navigator.connection;
var off=(c&&c.saveData)||matchMedia('(prefers-reduced-motion: reduce)').matches;
/* نسخة بمقاس الشاشة: طولية للجوال، 3:4 للآيباد، عرضية للكمبيوتر */
var cur='';function pick(){var bx=v.parentElement.getBoundingClientRect(),r=(bx.width||innerWidth)/(bx.height||innerHeight),k=r<.66?'p':(r<1.2?'t':'');if(k===cur&&v.dataset.set)return;cur=k;v.dataset.set=1;
var b='assets/hero-bg'+(k?'-'+k:'');v.poster=b+'.jpg?v=3';if(off){v.removeAttribute('src');return}v.src=b+'.mp4?v=3';v.load();var p=v.play();if(p&&p.catch)p.catch(function(){})}
if(off){v.removeAttribute('autoplay');v.pause();v.preload='none';}
v.querySelectorAll('source').forEach(function(s){s.remove()});pick();
var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(pick,300)});})();

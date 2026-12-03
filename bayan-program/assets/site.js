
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
  const tabs = $$('.tab');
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
  const grid = $('#suras');
  if (grid) {
  grid.innerHTML = SURAS.map((s, i) => `<button type="button" class="sura${i === 0 ? ' first' : ''}" data-sura="${i}" data-norm="${s}"><small>${SURA_NO[i]}</small>${s}</button>`).join('');
  const norm = s => s.replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/^ال/, '').trim();
  const q = $('#suraQ'), cnt = $('#suraN'), empty = $('#suraEmpty');
  q.addEventListener('input', () => {
    const v = norm(q.value); let n = 0;
    $$('.sura', grid).forEach(b => { const ok = !v || norm(b.dataset.norm).includes(v) || b.querySelector('small').textContent === q.value.trim(); b.hidden = !ok; if (ok) n++; });
    cnt.textContent = n + ' سورة'; empty.hidden = n > 0;
  });
  grid.addEventListener('click', e => {
    const b = e.target.closest('.sura'); if (!b) return;
    const i = +b.dataset.sura;
    openModal(`<span class="dia terra" style="--s:64px"><svg class="ico"><use href="#i-head"/></svg></span>
      <h3 id="mTitle">تسجيل تهجي سورة ${SURAS[i]}</h3>
      <p>${i === 0 ? 'سورة الفاتحة' : 'من سور جزء عمّ'} — رقم السورة في المصحف: ${SURA_NO[i]}. لكل سورة من السور الـ 38 تسجيل تهجٍّ مستقل محفوظ في مجلد التهجي على Google Drive.</p>
      <div class="acts"><a class="btn terra" href="https://drive.google.com/drive/folders/1_q4KVPBtTyzGSUFzHEEoYG_1rLvush53?usp=sharing" ${EXT}><svg class="ico"><use href="#i-folder"/></svg>افتح مجلد التهجي</a><button class="btn ghost" type="button" data-close>إغلاق</button></div>`);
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
      <div class="acts" style="justify-content:center;margin:.8rem 0 .2rem"><a class="btn brick sm" href="https://www.youtube.com/watch?v=${id}" ${EXT}><svg class="ico"><use href="#i-yt"/></svg>افتح على يوتيوب</a></div>`, true);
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
      <div class="acts">${acts}<button class="btn ghost sm" type="button" data-close>إغلاق</button></div>`);
  }));
  /* partners directory */
  const pd = $('#pdata');
  if (pd) {
    const data = JSON.parse(pd.textContent), pg = $('#pgrid'), pq = $('#pq'), ph = $('#ph'), pn = $('#pn'), pe = $('#pempty'), more = $('#pmore');
    const STEP = 12; let g = '', limit = STEP;
    [...new Set(data.map(r => r.h))].sort((a, b) => a.localeCompare(b, 'ar')).forEach(h => { const o = document.createElement('option'); o.value = o.textContent = h; ph.appendChild(o); });
    const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    pg.innerHTML = data.map((r, i) => `<div class="pc ${r.g}" data-i="${i}"><span class="pi"><svg class="ico"><use href="#${r.n.startsWith('مدرسة') || r.n.startsWith('دار') ? 'i-school' : 'i-quran'}"/></svg></span><span class="pt"><b>${esc(r.n)}</b><small>حي ${esc(r.h)}<i>${r.g === 'f' ? 'بنات' : 'بنين'}</i></small></span><a class="map" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer" aria-label="موقع ${esc(r.n)} على الخرائط" title="الموقع على الخرائط"><svg class="ico"><use href="#i-pin"/></svg></a></div>`).join('');
    const cards = $$('.pc', pg);
    const nz = s => s.replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
    const apply = () => {
      const q = nz(pq.value.trim()), h = ph.value; let n = 0;
      cards.forEach(c => { const r = data[+c.dataset.i]; const ok = (!g || r.g === g) && (!h || r.h === h) && (!q || nz(r.n + ' ' + r.h).includes(q)); c.hidden = !ok || n >= limit; if (ok) n++; const mk = markers[+c.dataset.i]; if (mk && map) { if (ok && !map.hasLayer(mk)) mk.addTo(map); if (!ok && map.hasLayer(mk)) map.removeLayer(mk); } });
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
        const m = L.marker(r.c, { icon, title: r.n, keyboard: true }).bindPopup(`<b>${esc(r.n)}</b><small>حي ${esc(r.h)} · ${r.g === 'f' ? 'بنات' : 'بنين'}</small><br><a class="btn sm" href="${esc(r.u)}" target="_blank" rel="noopener noreferrer">افتح في خرائط Google</a>`);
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
    $$('.chip').forEach(c => c.addEventListener('click', () => { $$('.chip').forEach(x => x.classList.toggle('on', x === c)); g = c.dataset.g; reset(); apply(); }));
    apply();
  }

})();

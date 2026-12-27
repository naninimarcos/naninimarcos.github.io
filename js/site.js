/* =========================================================
   Marcos Nanini · sitio personal
   Idioma ES/EN, vistas por sección (#inicio, #tesis…), cubo 3D,
   presentación de la tesis con gráficos, filtros y detalles.
   ========================================================= */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- idioma ---------- */
  var LANG_KEY = 'mn-lang';
  function readLang() {
    var p = new URLSearchParams(location.search).get('lang');
    if (p === 'en' || p === 'es') return p;
    try { var s = localStorage.getItem(LANG_KEY); if (s === 'en' || s === 'es') return s; } catch (e) {}
    return 'es';
  }
  function lang() { return root.lang === 'en' ? 'en' : 'es'; }
  function applyLang(l) {
    root.lang = l;
    $$('[data-l]').forEach(function (el) { el.hidden = el.getAttribute('data-l') !== l; });
    ['aria-label', 'alt', 'title'].forEach(function (a) {
      $$('[data-en-' + a + ']').forEach(function (el) {
        if (!el.hasAttribute('data-es-' + a)) el.setAttribute('data-es-' + a, el.getAttribute(a) || '');
        el.setAttribute(a, el.getAttribute('data-' + l + '-' + a));
      });
    });
    $$('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === l ? 'true' : 'false'); });
    document.title = root.getAttribute('data-title-' + l) || document.title;
    try { localStorage.setItem(LANG_KEY, l); } catch (e) {}
    renderCharts();
  }
  $$('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-set-lang')); });
  });

  /* ---------- vistas ---------- */
  var VIEWS = $$('.view').map(function (v) { return v.getAttribute('data-view'); });
  var LEGACY = { 'sobre-mi': 'inicio', 'about': 'inicio', 'home': 'inicio', 'trayectoria': 'experiencia', 'cv': 'experiencia', 'habilidades': 'experiencia', 'experience': 'experiencia', 'innovacion': 'proyectos', 'projects': 'proyectos', 'thesis': 'tesis', 'services': 'servicios', 'contact': 'contacto', 'aprende': 'laboratorio', 'lab': 'laboratorio', 'wacc': 'tesis' };
  var ACC = { inicio: '#667eea', experiencia: '#4facfe', tesis: '#764ba2', proyectos: '#43e97b', servicios: '#fa709a', laboratorio: '#21d4fd', contacto: '#f093fb' };
  var current = null;
  function toTop() { try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } }
  function viewFromHash() {
    var h = decodeURIComponent(location.hash.replace('#', ''));
    if (LEGACY[h]) h = LEGACY[h];
    return VIEWS.indexOf(h) > -1 ? h : 'inicio';
  }
  function show(id, focus) {
    if (id === current) return;
    current = id;
    $$('.view').forEach(function (v) { v.classList.toggle('is-on', v.getAttribute('data-view') === id); });
    $$('[data-go]').forEach(function (a) {
      var on = a.getAttribute('data-go') === id && (a.classList.contains('tab') || a.classList.contains('menu__t'));
      a.classList.toggle('is-on', on);
      if (a.classList.contains('tab') || a.classList.contains('menu__t')) { if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
    });
    document.body.setAttribute('data-view', id);
    root.style.setProperty('--acc', ACC[id] || '#667eea');
    toTop();
    closeMenu();
    if (id === 'tesis') { deckRender(); }
    if (focus) { var m = $('#main'); if (m) m.focus({ preventScroll: true }); }
  }
  window.addEventListener('hashchange', function () { show(viewFromHash(), true); });

  /* ---------- menú celular ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function closeMenu() { if (!menu) return; menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); }
  if (burger) burger.addEventListener('click', function () {
    var open = menu.hidden; menu.hidden = !open; burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeToc(); } });

  /* ---------- cubo ---------- */
  var scene = $('#scene'), cube = $('#cube');
  if (scene && cube) {
    var rx = -22, ry = -30, vx = 0, vy = 0, hover = false, drag = false, moved = 0, lx = 0, ly = 0, last = 0;
    var auto = !reduce;
    var set = function () { cube.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)'; };
    var tick = function (t) {
      var dt = last ? Math.min(50, t - last) : 16; last = t;
      if (!drag) {
        if (Math.abs(vx) > .01 || Math.abs(vy) > .01) { ry += vx; rx -= vy; vx *= .94; vy *= .94; rx = Math.max(-80, Math.min(80, rx)); }
        else if (auto && !hover && document.visibilityState === 'visible') { ry += dt * 0.018; rx += (Math.sin(t / 3200) * 20 - rx) * 0.01; }
        set();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    scene.addEventListener('mouseenter', function () { hover = true; });
    scene.addEventListener('mouseleave', function () { hover = false; });
    scene.addEventListener('pointerdown', function (e) {
      drag = true; moved = 0; lx = e.clientX; ly = e.clientY; vx = vy = 0; scene.classList.add('is-drag');
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      ry += dx * .45; rx -= dy * .45; rx = Math.max(-80, Math.min(80, rx)); vx = dx * .45; vy = dy * .45; set();
    });
    window.addEventListener('pointerup', function () { if (drag) { drag = false; scene.classList.remove('is-drag'); } });
    // si se arrastró, el clic no navega
    $$('.face', cube).forEach(function (f) {
      f.addEventListener('click', function (e) { if (moved > 8) { e.preventDefault(); e.stopImmediatePropagation(); } });
      f.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
  }

  /* ---------- efecto 3D en tarjetas ---------- */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
      });
      el.addEventListener('mouseleave', function () { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
    });
  }

  /* ---------- experiencia ---------- */
  $$('[data-seg]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-seg');
      $$('[data-seg]').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
      $$('[data-segp]').forEach(function (p) { p.hidden = p.getAttribute('data-segp') !== k; });
    });
  });
  $$('[data-seg-go]').forEach(function (b) { b.addEventListener('click', function () { var t = $('[data-seg="' + b.getAttribute('data-seg-go') + '"]'); if (t) { t.click(); toTop(); } }); });
  var roles = $$('.role');
  function pickRole(b, focus) {
    roles.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; });
    $$('.rp').forEach(function (p) { p.hidden = p.id !== b.getAttribute('aria-controls'); });
    if (focus) b.focus();
  }
  roles.forEach(function (b, i) {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', function () { pickRole(b); });
    b.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (d) { e.preventDefault(); pickRole(roles[(i + d + roles.length) % roles.length], true); }
    });
  });
  // logos: si falta el archivo, se ve el espacio marcado
  $$('.logo[data-logo] img').forEach(function (img) {
    var box = img.parentNode;
    var miss = function () { box.classList.add('is-missing'); };
    if (img.complete && !img.naturalWidth) miss();
    img.addEventListener('error', miss);
  });

  /* ---------- proyectos ---------- */
  $$('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      $$('[data-filter]').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('.pt').forEach(function (p) { p.classList.toggle('is-out', f !== 'todos' && p.getAttribute('data-cat') !== f); });
    });
  });

  /* ---------- copiar email ---------- */
  var toast = $('#toast');
  function say(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('on'); }, 1800); }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      var done = function () { say(lang() === 'en' ? 'Email copied' : 'Email copiado'); };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () { location.href = 'mailto:' + v; });
      else location.href = 'mailto:' + v;
    });
  });

  /* ---------- presentación de la tesis ---------- */
  var deck = $('#deck'), slides = $$('.slide'), N = slides.length, idx = 0, prevIdx = 0;
  var dots = $$('.dot'), count = $('#count'), bar = $('#progbar');
  var toc = $('#toc'), tocBtn = $('#tocbtn'), fsBtn = $('#fsbtn');
  function deckRender() {
    slides.forEach(function (s, i) {
      var on = i === idx; s.hidden = !on;
      if (on) { s.classList.toggle('from-left', idx < prevIdx); s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; }
    });
    dots.forEach(function (d, i) { d.classList.toggle('is-on', i === idx); if (i === idx) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
    $$('.toc [data-goto]').forEach(function (d, i) { d.classList.toggle('is-on', i === idx); });
    if (count) count.textContent = (idx + 1) + ' / ' + N;
    if (bar) bar.style.width = ((idx + 1) / N * 100) + '%';
    renderCharts(slides[idx]);
  }
  function go(i) { prevIdx = idx; idx = (i + N) % N; deckRender(); closeToc(); }
  $$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { go(idx + Number(b.getAttribute('data-step'))); }); });
  $$('[data-goto]').forEach(function (b) { b.addEventListener('click', function () { go(Number(b.getAttribute('data-goto'))); }); });
  function closeToc() { if (toc && !toc.hidden) { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); } }
  if (tocBtn) tocBtn.addEventListener('click', function () { var open = toc.hidden; toc.hidden = !open; tocBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  document.addEventListener('keydown', function (e) {
    if (current !== 'tesis') return;
    var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(idx + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(idx - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(N - 1); }
  });
  var stage = $('#stage'), sx = 0, sy = 0, st = 0;
  if (stage) {
    stage.addEventListener('touchstart', function (e) { var p = e.touches[0]; sx = p.clientX; sy = p.clientY; st = Date.now(); }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      var p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3 && Date.now() - st < 800) go(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
  if (fsBtn) fsBtn.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (deck.requestFullscreen) deck.requestFullscreen().catch(function () {});
  });

  /* ---------- gráficos (SVG propio, sin librerías) ---------- */
  var tip = $('#tip');
  function fmt(n, d) { d = d == null ? 2 : d; return n.toLocaleString(lang() === 'en' ? 'en-US' : 'es-AR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function L(es, en) { return lang() === 'en' ? en : es; }
  function showTip(e, html) {
    tip.innerHTML = html; tip.hidden = false;
    var x = e.clientX + 14, y = e.clientY + 14, w = tip.offsetWidth, h = tip.offsetHeight;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    if (y + h > innerHeight - 8) y = e.clientY - h - 14;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { tip.hidden = true; }
  function bind(box) {
    $$('.hit', box).forEach(function (el) {
      var on = function (e) {
        box.classList.add('is-hl'); $$('.hit', box).forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-k') === el.getAttribute('data-k')); });
        $$('[data-k]', box.parentNode.parentNode).forEach(function (x) { if (x.tagName === 'BUTTON') x.classList.toggle('on', x.getAttribute('data-k') === el.getAttribute('data-k')); });
        if (e && e.clientX != null) showTip(e, el.getAttribute('data-tip'));
      };
      el.addEventListener('mousemove', on);
      el.addEventListener('click', on);
      el.addEventListener('mouseleave', function () { box.classList.remove('is-hl'); hideTip(); $$('.on', box.parentNode.parentNode).forEach(function (x) { x.classList.remove('on'); }); });
    });
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  var C = {
    waffle: function () {
      var cols = 21, rows = 10, sz = 20, g = 4, w = cols * (sz + g), h = rows * (sz + g), out = '';
      for (var i = 0; i < 205; i++) {
        var c = i % cols, r = Math.floor(i / cols), epec = i === 204;
        out += '<rect class="hit" data-k="' + (epec ? 'e' : 'c') + '" data-tip="' + (epec ? '<b>EPEC</b><br>' + L('Empresa provincial: vende la energía a las cooperativas', 'Provincial company: sells energy to the cooperatives') : '<b>' + L('Cooperativa', 'Cooperative') + ' ' + (i + 1) + ' / 204</b><br>' + L('Monopolio regulado en su área de concesión', 'Regulated monopoly in its concession area')) + '" x="' + c * (sz + g) + '" y="' + r * (sz + g) + '" width="' + sz + '" height="' + sz + '" rx="5" fill="' + (epec ? '#ffd700' : '#4facfe') + '" opacity="' + (epec ? 1 : .85) + '" style="animation:pop .4s ' + (i * 3) + 'ms both"/>';
      }
      return '<svg viewBox="-2 -2 ' + (w + 2) + ' ' + (h + 2) + '"><style>@keyframes pop{from{opacity:0;transform:scale(.3)}}rect{transform-box:fill-box;transform-origin:center}</style>' + out + '</svg>';
    },
    funnel: function () {
      var d = [[204, L('cooperativas con datos', 'cooperatives with data'), '#4facfe'], [20, L('cooperativas testigo', 'benchmark cooperatives'), '#ffd700'], [16, L('testigo sin valores atípicos', 'benchmarks without outliers'), '#43e97b']];
      var W = 460, out = '';
      d.forEach(function (x, i) {
        var bw = Math.max(46, W * x[0] / 204), y = i * 70;
        out += '<g class="hit" data-k="' + i + '" data-tip="<b>' + x[0] + '</b> ' + esc(x[1]) + '">' +
          '<text x="0" y="' + (y + 16) + '" class="val" style="font-size:20px;fill:' + x[2] + '">' + x[0] + '</text><text x="' + (x[0] > 99 ? 46 : 32) + '" y="' + (y + 16) + '" class="lab">' + esc(x[1]) + '</text>' +
          '<rect x="0" y="' + (y + 26) + '" width="' + W + '" height="26" rx="8" fill="rgba(255,255,255,.06)"/>' +
          '<rect x="0" y="' + (y + 26) + '" width="' + bw + '" height="26" rx="8" fill="' + x[2] + '" style="animation:grow .7s ' + (i * 150) + 'ms both"/></g>';
        if (i < d.length - 1) out += '<path d="M' + (Math.max(46, W * d[i + 1][0] / 204) / 2) + ' ' + (y + 54) + ' v10" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="3 3"/>';
      });
      return '<svg viewBox="0 -4 ' + W + ' 214"><style>@keyframes grow{from{transform:scaleX(0)}}rect{transform-box:fill-box;transform-origin:left}</style>' + out + '</svg>';
    },
    mono: function (box) {
      var tot = 239.33, vad = 135.18, comp = 104.15, n = box.clientWidth < 560;
      var W = n ? 440 : 900, x0 = n ? 0 : 210, bw = W - x0 - (n ? 56 : 70), rh = n ? 46 : 34, top = n ? 104 : 88;
      var items = [[L('Personal', 'Staff'), 76.69, '#4facfe'], [L('Operación y mantenimiento', 'Operation & maintenance'), 22.80, '#43e97b'], [L('Otros gastos', 'Other expenses'), 16.10, '#a8edea'], [L('Rentabilidad', 'Return'), 9.11, '#f093fb'], [L('Amortizaciones', 'Depreciation'), 5.43, '#fa709a'], [L('Impuestos', 'Taxes'), 5.43, '#fee140']];
      var sc = bw / tot, out = '', by = n ? 26 : 8;
      out += '<text x="0" y="' + (n ? 16 : 26) + '" class="lab">' + L('Monómico aplicable', 'Applicable single-rate') + (n ? ' · <tspan style="fill:#ffd700;font-weight:800">' + fmt(tot) + '</tspan>' : '') + '</text>';
      out += '<g class="hit" data-k="vad" data-tip="<b>' + L('Valor agregado de distribución', 'Distribution added value') + '</b><br>' + fmt(vad) + ' ARS/kWh"><rect x="' + x0 + '" y="' + by + '" width="' + vad * sc + '" height="30" rx="8" fill="#667eea"/><text x="' + (x0 + 10) + '" y="' + (by + 20) + '" class="val">VAD ' + fmt(vad) + '</text></g>';
      out += '<g class="hit" data-k="comp" data-tip="<b>' + L('Compra de energía', 'Energy purchase') + '</b><br>' + fmt(comp) + ' ARS/kWh"><rect x="' + (x0 + vad * sc + 3) + '" y="' + by + '" width="' + (comp * sc - 3) + '" height="30" rx="8" fill="#ffd700"/><text x="' + (x0 + vad * sc + 13) + '" y="' + (by + 20) + '" class="val" style="fill:#14162b">' + (n ? '' : L('Compra', 'Purchase') + ' ') + fmt(comp) + '</text></g>';
      if (!n) out += '<text x="' + (x0 + bw + 8) + '" y="28" class="val" style="fill:#ffd700;font-size:16px">' + fmt(tot) + '</text>';
      out += '<text x="0" y="' + (top - 14) + '" class="lab" style="fill:#aeb6d0;font-size:12px;letter-spacing:.08em">' + L('RUBROS DEL VAD', 'VAD COMPONENTS') + '</text>';
      items.forEach(function (it, i) {
        var y = top + i * rh, ly = n ? y + 12 : y + 18, ry = n ? y + 18 : y + 2;
        var sc2 = (bw - 50) / 80;
        out += '<g class="hit" data-k="r' + i + '" data-tip="<b>' + esc(it[0]) + '</b><br>' + fmt(it[1]) + ' ARS/kWh"><text x="0" y="' + ly + '" class="lab">' + esc(it[0]) + '</text>' +
          '<rect x="' + x0 + '" y="' + ry + '" width="' + bw + '" height="22" rx="6" fill="rgba(255,255,255,.06)"/>' +
          '<rect x="' + x0 + '" y="' + ry + '" width="' + Math.max(4, it[1] * sc2) + '" height="22" rx="6" fill="' + it[2] + '" style="animation:grow .6s ' + (i * 70) + 'ms both"/>' +
          '<text x="' + (x0 + it[1] * sc2 + 8) + '" y="' + (ry + 16) + '" class="val">' + fmt(it[1]) + '</text></g>';
      });
      return '<svg viewBox="0 0 ' + W + ' ' + (top + items.length * rh) + '" preserveAspectRatio="xMidYMid meet"><style>@keyframes grow{from{transform:scaleX(0)}}rect{transform-box:fill-box;transform-origin:left}</style>' + out + '</svg>';
    },
    vad: function (box) {
      var items = [[L('Personal', 'Staff'), 76.69, '#4facfe'], [L('Operación y mantenimiento', 'Operation & maintenance'), 22.80, '#43e97b'], [L('Otros gastos', 'Other expenses'), 16.10, '#a8edea'], [L('Rentabilidad', 'Return'), 9.11, '#f093fb'], [L('Amortizaciones', 'Depreciation'), 5.43, '#fa709a'], [L('Impuestos', 'Taxes'), 5.43, '#fee140']];
      var sum = items.reduce(function (a, b) { return a + b[1]; }, 0), R = 100, r = 62, cx = 120, cy = 120, a = -Math.PI / 2, out = '';
      items.forEach(function (it, i) {
        var a2 = a + it[1] / sum * Math.PI * 2, big = a2 - a > Math.PI ? 1 : 0, g = .012;
        var p = function (rad, ang) { return (cx + rad * Math.cos(ang)).toFixed(2) + ' ' + (cy + rad * Math.sin(ang)).toFixed(2); };
        out += '<path class="hit" data-k="r' + i + '" data-tip="<b>' + esc(it[0]) + '</b><br>' + fmt(it[1]) + ' ARS/kWh" fill="' + it[2] + '" d="M' + p(R, a + g) + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + p(R, a2 - g) + ' L' + p(r, a2 - g) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + p(r, a + g) + 'Z"/>';
        a = a2;
      });
      out += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="big">' + fmt(135.18) + '</text><text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="lab" style="font-size:12px;fill:#aeb6d0">VAD · ARS/kWh</text>';
      var lg = $('[data-legend="vad"]');
      if (lg) {
        lg.innerHTML = items.map(function (it, i) { return '<button type="button" data-k="r' + i + '"><i style="background:' + it[2] + '"></i>' + esc(it[0]) + '<b>' + fmt(it[1]) + '</b></button>'; }).join('');
        $$('button', lg).forEach(function (b) {
          var k = b.getAttribute('data-k');
          var hl = function () { box.classList.add('is-hl'); $$('.hit', box).forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-k') === k); }); $$('button', lg).forEach(function (x) { x.classList.toggle('on', x === b); }); };
          b.addEventListener('mouseenter', hl); b.addEventListener('focus', hl); b.addEventListener('click', hl);
          b.addEventListener('mouseleave', function () { box.classList.remove('is-hl'); b.classList.remove('on'); });
        });
      }
      return '<svg viewBox="0 0 240 240">' + out + '</svg>';
    },
    dif: function () {
      var d = [[L('Monómico por ingresos requeridos', 'Revenue-requirement tariff'), 222.39, '#ffd700'], [L('Tarifa promedio ERSeP', 'ERSeP average tariff'), 206.85, '#4facfe']];
      var H = 230, base = 250, top = 20, mx = 240, out = '';
      [0, 80, 160, 240].forEach(function (v) { var y = base - v / mx * H; out += '<line x1="40" x2="420" y1="' + y + '" y2="' + y + '" stroke="rgba(255,255,255,.1)"/><text x="32" y="' + (y + 4) + '" text-anchor="end" class="lab" style="font-size:11px;fill:#aeb6d0">' + v + '</text>'; });
      d.forEach(function (x, i) {
        var h = x[1] / mx * H, bx = 90 + i * 180;
        out += '<g class="hit" data-k="' + i + '" data-tip="<b>' + esc(x[0]) + '</b><br>' + fmt(x[1]) + ' ARS/kWh"><rect x="' + bx + '" y="' + (base - h) + '" width="110" height="' + h + '" rx="10" fill="' + x[2] + '" style="animation:up .7s ' + (i * 120) + 'ms both"/>' +
          '<text x="' + (bx + 55) + '" y="' + (base - h - 10) + '" text-anchor="middle" class="val" style="font-size:16px">' + fmt(x[1]) + '</text></g>' +
          '<text x="' + (bx + 55) + '" y="' + (base + 20) + '" text-anchor="middle" class="lab" style="font-size:12px">' + esc(x[0].length > 26 ? x[0].slice(0, 24) + '…' : x[0]) + '</text>';
      });
      var y1 = base - 222.39 / mx * H, y2 = base - 206.85 / mx * H;
      out += '<path d="M205 ' + y1 + ' H 262 M262 ' + y1 + ' V ' + y2 + ' M262 ' + y2 + ' H 270" stroke="#f093fb" stroke-width="2" fill="none" stroke-dasharray="4 3"/>';
      out += '<text x="230" y="' + (y1 - 26) + '" text-anchor="middle" class="val" style="fill:#f093fb;font-size:15px">+7,51%</text>';
      return '<svg viewBox="0 ' + (top - 10) + ' 440 ' + (base - top + 40) + '"><style>@keyframes up{from{transform:scaleY(0)}}rect{transform-box:fill-box;transform-origin:bottom}</style>' + out + '</svg>';
    },
    ente: function (box) {
      var cats = [[L('Mano de obra', 'Labour'), 56.19, 44.45], [L('Comercialización y administración', 'Sales and administration'), 22.41, 34.74], [L('Amortizaciones', 'Depreciation'), 8.30, 14.57], [L('Impuestos', 'Taxes'), 6.93, 3.71], [L('Insumos', 'Supplies'), 6.16, 2.53]];
      var n = box.clientWidth < 560, W = n ? 440 : 690, x0 = n ? 0 : 230, bw = W - x0 - 80, mx = 60, rh = n ? 62 : 52, out = '';
      out += '<g><rect x="' + x0 + '" y="0" width="12" height="12" rx="3" fill="#667eea"/><text x="' + (x0 + 18) + '" y="11" class="lab" style="font-size:12px">' + L('Ente', 'Regulator') + '</text><rect x="' + (x0 + 100) + '" y="0" width="12" height="12" rx="3" fill="#ffd700"/><text x="' + (x0 + 118) + '" y="11" class="lab" style="font-size:12px">' + L('Recálculo (tesis)', 'Recalculation (thesis)') + '</text></g>';
      cats.forEach(function (c, i) {
        var y = 28 + i * rh, by = n ? y + 16 : y;
        out += '<g class="hit" data-k="' + i + '" data-tip="<b>' + esc(c[0]) + '</b><br>' + L('Ente', 'Regulator') + ': ' + fmt(c[1]) + '%<br>' + L('Recálculo', 'Recalculation') + ': ' + fmt(c[2]) + '%">' +
          (n ? '<text x="0" y="' + (y + 10) + '" class="lab">' + esc(c[0]) + '</text>' : '<text x="' + (x0 - 10) + '" y="' + (y + 25) + '" text-anchor="end" class="lab">' + esc(c[0].length > 28 ? c[0].slice(0, 26) + '…' : c[0]) + '</text>') +
          '<rect x="' + x0 + '" y="' + by + '" width="' + c[1] / mx * bw + '" height="18" rx="5" fill="#667eea" style="animation:grow .6s both"/><text x="' + (x0 + c[1] / mx * bw + 6) + '" y="' + (by + 14) + '" class="val" style="font-size:12px">' + fmt(c[1]) + '%</text>' +
          '<rect x="' + x0 + '" y="' + (by + 21) + '" width="' + c[2] / mx * bw + '" height="18" rx="5" fill="#ffd700" style="animation:grow .6s 120ms both"/><text x="' + (x0 + c[2] / mx * bw + 6) + '" y="' + (by + 35) + '" class="val" style="font-size:12px">' + fmt(c[2]) + '%</text></g>';
      });
      return '<svg viewBox="0 0 ' + W + ' ' + (28 + cats.length * rh) + '"><style>@keyframes grow{from{transform:scaleX(0)}}rect{transform-box:fill-box;transform-origin:left}</style>' + out + '</svg>';
    },
    prec: function () {
      var x0 = 70, W = 360, out = '';
      out += '<rect x="' + x0 + '" y="10" width="' + W / 2 + '" height="150" fill="rgba(245,87,108,.10)"/>';
      out += '<line x1="' + (x0 + W / 2) + '" x2="' + (x0 + W / 2) + '" y1="4" y2="166" stroke="#ffd700" stroke-width="2" stroke-dasharray="5 4"/>';
      out += '<text x="' + (x0 + W / 2) + '" y="186" text-anchor="middle" class="val" style="fill:#ffd700">50%</text>';
      out += '<text x="' + x0 + '" y="186" text-anchor="middle" class="lab" style="font-size:11px;fill:#aeb6d0">0%</text><text x="' + (x0 + W) + '" y="186" text-anchor="middle" class="lab" style="font-size:11px;fill:#aeb6d0">100%</text>';
      [['IR', L('Ingresos requeridos', 'Revenue requirement')], ['VNR', L('Valor Nuevo de Reemplazo', 'Replacement value')]].forEach(function (m, i) {
        var y = 30 + i * 70;
        out += '<g class="hit" data-k="' + i + '" data-tip="<b>' + m[0] + ' · ' + esc(m[1]) + '</b><br>' + L('Precisión inferior al 50%', 'Accuracy below 50%') + '">' +
          '<text x="' + (x0 - 12) + '" y="' + (y + 26) + '" text-anchor="end" class="val" style="font-size:16px">' + m[0] + '</text>' +
          '<rect x="' + x0 + '" y="' + y + '" width="' + W + '" height="40" rx="10" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.12)"/>' +
          '<rect x="' + x0 + '" y="' + y + '" width="' + W / 2 + '" height="40" rx="10" fill="url(#hatch)"/>' +
          '<text x="' + (x0 + 14) + '" y="' + (y + 26) + '" class="val">&lt; 50%</text></g>';
      });
      return '<svg viewBox="0 0 450 196"><defs><pattern id="hatch" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="rgba(245,87,108,.35)"/><line x1="0" y1="0" x2="0" y2="10" stroke="#f5576c" stroke-width="5"/></pattern></defs>' + out + '</svg>';
    }
  };
  function renderCharts(scope) {
    $$('.chart[data-chart]', scope || document).forEach(function (box) {
      if (box.closest('.slide') && box.closest('.slide').hidden) return;
      var f = C[box.getAttribute('data-chart')]; if (!f || !box.clientWidth) return;
      box.innerHTML = f(box); box.classList.remove('is-hl'); bind(box);
    });
  }

  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (current === 'tesis') renderCharts(slides[idx]); }, 200); });

  /* ---------- arranque ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  applyLang(readLang());
  show(viewFromHash(), false);
  window.addEventListener('load', function () { setTimeout(function () { toTop(); }, 0); setTimeout(function () { toTop(); }, 150); });
  $$('a[data-go]').forEach(function (a) {
    a.addEventListener('click', function () { if (a.getAttribute('href') === '#' + current) { show(current); toTop(); } });
  });
})();

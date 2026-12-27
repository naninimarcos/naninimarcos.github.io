/* =========================================================
   Marcos Nanini · Portfolio — comportamiento compartido
   - Idioma (español por defecto, inglés como traducción)
   - Tema claro / oscuro
   - Menú para celular
   - Sección activa en el menú y links directos (/#cv, /#tesis…)
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* ---------- Idioma ---------- */
  // El HTML está escrito en español. Los textos en inglés van en pares:
  //   <span data-l="es">Hola</span><span data-l="en" hidden>Hello</span>
  // y los atributos con data-en-aria-label / data-en-title / data-en-placeholder.
  var LANG_KEY = 'mn-lang';

  function readLang() {
    var p = new URLSearchParams(location.search).get('lang');
    if (p === 'en' || p === 'es') return p;
    try { var s = localStorage.getItem(LANG_KEY); if (s === 'en' || s === 'es') return s; } catch (e) {}
    return 'es';
  }

  function applyLang(lang) {
    root.lang = lang;
    document.querySelectorAll('[data-l]').forEach(function (el) {
      el.hidden = el.getAttribute('data-l') !== lang;
    });
    ['aria-label', 'title', 'placeholder', 'content'].forEach(function (attr) {
      document.querySelectorAll('[data-en-' + attr + ']').forEach(function (el) {
        var esKey = 'data-es-' + attr;
        if (!el.hasAttribute(esKey)) el.setAttribute(esKey, el.getAttribute(attr) || '');
        el.setAttribute(attr, el.getAttribute((lang === 'en' ? 'data-en-' : 'data-es-') + attr));
      });
    });
    var t = root.getAttribute('data-title-' + lang);
    if (t) document.title = t;
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      b.textContent = lang === 'es' ? 'EN' : 'ES';
      b.setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español');
    });
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }

  window.MN = window.MN || {};
  window.MN.lang = function () { return root.lang === 'en' ? 'en' : 'es'; };

  applyLang(readLang());
  document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = window.MN.lang() === 'es' ? 'en' : 'es';
      applyLang(next);
      var url = new URL(location.href);
      if (url.searchParams.has('lang')) { url.searchParams.set('lang', next); history.replaceState(null, '', url); }
    });
  });

  /* ---------- Tema ---------- */
  var THEME_KEY = 'mn-theme';
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }
  document.querySelectorAll('[data-theme-btn]').forEach(function (b) {
    b.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
  });

  /* ---------- Menú para celular ---------- */
  var nav = document.querySelector('.site-nav');
  var menuBtn = document.querySelector('[data-menu-btn]');
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('open');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', window.MN.lang() === 'en' ? 'Open menu' : 'Abrir menú');
      var u = menuBtn.querySelector('use'); if (u) u.setAttribute('href', u.getAttribute('href').replace('#i-close', '#i-menu'));
    }
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var en = window.MN.lang() === 'en';
      menuBtn.setAttribute('aria-label', open ? (en ? 'Close menu' : 'Cerrar menú') : (en ? 'Open menu' : 'Abrir menú'));
      var u = menuBtn.querySelector('use');
      if (u) u.setAttribute('href', u.getAttribute('href').replace(open ? '#i-menu' : '#i-close', open ? '#i-close' : '#i-menu'));
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- Links viejos (#home, #code…) a las secciones nuevas ---------- */
  var LEGACY = {
    home: '#inicio', about: '#sobre-mi', code: '#proyectos', 'code-gallery': '#proyectos',
    observatory: '#innovacion', contact: '#contacto', services: '#contacto',
    energy: 'aprende.html', regulation: 'aprende.html#regulacion'
  };
  function handleLegacyHash() {
    var h = location.hash.replace('#', '');
    if (!LEGACY[h] || !document.getElementById('inicio')) return;
    var target = LEGACY[h];
    if (target.charAt(0) === '#') {
      history.replaceState(null, '', target);
      var el = document.querySelector(target);
      if (el) el.scrollIntoView();
    } else {
      location.replace(target);
    }
  }
  handleLegacyHash();
  window.addEventListener('hashchange', handleLegacyHash);

  /* ---------- Sección activa en el menú ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
          map[en.target.id].classList.add('active');
          map[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Aparición suave ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Año del pie ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Aviso ---------- */
  var toastEl;
  window.MN.toast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  };

  /* ---------- Copiar email ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var ok = function () { window.MN.toast(window.MN.lang() === 'en' ? 'Email copied' : 'Email copiado'); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, function () {});
    });
  });

  /* ---------- Imprimir / guardar el CV en PDF ---------- */
  document.querySelectorAll('[data-print-cv]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.body.classList.add('print-cv');
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
      window.print();
    });
  });
  window.addEventListener('afterprint', function () { document.body.classList.remove('print-cv'); });
})();

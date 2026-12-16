/* Secret de Paris : socle commun (réservation, bandeau, menu, portes, révélations). La langue vient de <html lang>. */
(function () {
  'use strict';

  var d = document;
  var html = d.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* stockage indisponible */ } }
  };

  /* Textes produits par JavaScript : un fichier par langue (assets/js/textes/<code>.js), la langue est celle de <html lang> */
  var SDP = window.SDP = window.SDP || {};
  var T = window.SDP_T || {};
  SDP.lang = (html.getAttribute('lang') || 'fr').toLowerCase();
  SDP.store = store;
  SDP.reduced = function () { return reduced.matches; };
  SDP.t = function (k) { return Object.prototype.hasOwnProperty.call(T, k) ? T[k] : k; };
  SDP.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  /* Code de langue du moteur de réservation (fr-FR, en-US…), posé sur <html> par la construction */
  SDP.mewsLang = function () { return html.getAttribute('data-mews') || 'fr-FR'; };

  /* ---------- Réservation (Mews, lien profond) ---------- */
  var MEWS = 'https://app.mews.com/distributor/e223385c-05c2-42a1-bad6-a8c5513d0bc2';
  function getStay() {
    var s = {};
    try { s = JSON.parse(store.get('sdp-stay') || '{}') || {}; } catch (e) { s = {}; }
    var today = isoDay(new Date());
    if (s.start && s.start < today) { s.start = ''; s.end = ''; }
    if (s.end && s.start && s.end <= s.start) { s.end = ''; }
    s.adults = Math.min(4, Math.max(1, parseInt(s.adults, 10) || 2));
    return s;
  }
  SDP.getStay = getStay;
  function isoDay(dt) {
    var m = dt.getMonth() + 1;
    var j = dt.getDate();
    return dt.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (j < 10 ? '0' : '') + j;
  }
  function addDays(iso, n) {
    var p = iso.split('-');
    var dt = new Date(+p[0], +p[1] - 1, +p[2] + n);
    return isoDay(dt);
  }
  SDP.mewsUrl = function () {
    var s = getStay();
    var q = new URLSearchParams();
    q.set('language', SDP.mewsLang());
    q.set('currency', 'EUR');
    if (s.start) { q.set('mewsStart', s.start); }
    if (s.end) { q.set('mewsEnd', s.end); }
    /* Les deux dates choisies : le moteur s'ouvre directement sur les chambres disponibles */
    if (s.start && s.end) { q.set('mewsRoute', 'rooms'); }
    q.set('mewsAdultCount', String(s.adults));
    return MEWS + '?' + q.toString();
  };
  SDP.formatDay = function (iso) {
    if (!iso) { return ''; }
    var p = iso.split('-');
    var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    try { return new Intl.DateTimeFormat(SDP.lang, { day: 'numeric', month: 'short' }).format(dt); }
    catch (e) { return iso; }
  };

  function refreshBooking() {
    var s = getStay();
    d.querySelectorAll('a[data-mews]').forEach(function (a) { a.href = SDP.mewsUrl(); });
    var form = d.getElementById('booking');
    if (!form) { return; }
    var lang = form.querySelector('input[name="language"]');
    if (lang) { lang.value = SDP.mewsLang(); }
    var start = form.querySelector('[name="mewsStart"]');
    var end = form.querySelector('[name="mewsEnd"]');
    var ad = form.querySelector('[name="mewsAdultCount"]');
    var today = isoDay(new Date());
    if (start) { start.min = today; if (d.activeElement !== start) { start.value = s.start || ''; } }
    if (end) { end.min = s.start ? addDays(s.start, 1) : addDays(today, 1); if (d.activeElement !== end) { end.value = s.end || ''; } }
    if (ad) { ad.value = String(s.adults); }
    var sum = form.querySelector('.booking__toggle span');
    if (sum) {
      var people = s.adults + ' ' + SDP.t(s.adults > 1 ? 'js.adults' : 'js.adult');
      sum.textContent = s.start
        ? SDP.formatDay(s.start) + (s.end ? ' → ' + SDP.formatDay(s.end) : '') + ' · ' + people
        : SDP.t('js.datesPick') + ' · ' + people;
    }
    var strong = form.querySelector('.booking__toggle strong');
    if (strong) { strong.textContent = SDP.t('js.dates'); }
    d.dispatchEvent(new CustomEvent('sdp:stay'));
  }
  SDP.refreshBooking = refreshBooking;

  function initBooking() {
    var form = d.getElementById('booking');
    if (!form) { refreshBooking(); return; }
    var start = form.querySelector('[name="mewsStart"]');
    var end = form.querySelector('[name="mewsEnd"]');
    var ad = form.querySelector('[name="mewsAdultCount"]');
    function save() {
      var s = { start: start.value, end: end.value, adults: ad.value };
      if (s.start && (!s.end || s.end <= s.start)) { s.end = addDays(s.start, 1); end.value = s.end; }
      store.set('sdp-stay', JSON.stringify(s));
      refreshBooking();
    }
    [start, end, ad].forEach(function (el) { if (el) { el.addEventListener('change', save); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      save();
      /* Un vrai lien : avec 'noopener', window.open rend toujours null, on ne peut pas s'en servir pour un repli */
      var a = d.createElement('a');
      a.href = SDP.mewsUrl();
      a.target = '_blank';
      a.rel = 'noopener';
      d.body.appendChild(a);
      a.click();
      a.remove();
    });
    var toggle = form.querySelector('.booking__toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        var open = !form.classList.contains('is-open');
        form.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        if (open && start) { start.focus(); }
      });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && form.classList.contains('is-open')) {
          form.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      });
    }
    refreshBooking();
  }

  /* ---------- Bandeau « concept » ---------- */
  function initBanner() {
    var b = d.getElementById('concept-close');
    if (!b) { return; }
    b.addEventListener('click', function () {
      html.classList.add('concept-ok');
      store.set('sdp-concept-ok', '1');
      var main = d.getElementById('contenu');
      if (main) { main.focus({ preventScroll: true }); }
    });
  }

  /* ---------- Menu (Popover, avec repli) ---------- */
  function initMenu() {
    var panel = d.getElementById('menu');
    if (!panel) { return; }
    var supports = typeof HTMLElement !== 'undefined' && Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');
    if (supports) { return; }
    panel.removeAttribute('popover');
    d.querySelectorAll('[popovertarget="menu"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var open = !panel.classList.contains('is-open');
        panel.classList.toggle('is-open', open);
        panel.style.position = 'fixed';
        panel.style.zIndex = '60';
        d.querySelectorAll('.menu-btn').forEach(function (m) { m.setAttribute('aria-expanded', String(open)); });
        if (open) { var a = panel.querySelector('a'); if (a) { a.focus(); } }
      });
    });
  }

  /* ---------- Portes : on pousse, la page s'ouvre ---------- */
  function initDoors() {
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.door, a[data-door]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
      if (reduced.matches) { return; }
      e.preventDefault();
      a.classList.add('is-open');
      d.querySelectorAll('[data-vt-photo]').forEach(function (el) { el.style.viewTransitionName = 'none'; });
      var img = a.querySelector('.door__room img, img');
      if (img) { img.style.viewTransitionName = 'room-photo'; }
      window.setTimeout(function () { window.location.href = a.href; }, 480);
    });
    window.addEventListener('pageshow', function () {
      d.querySelectorAll('[data-vt-photo]').forEach(function (el) { el.style.viewTransitionName = ''; });
      d.querySelectorAll('.is-open').forEach(function (a) {
        if (a.classList.contains('door') || a.hasAttribute('data-door')) {
          a.classList.remove('is-open');
          var img = a.querySelector('img');
          if (img) { img.style.viewTransitionName = ''; }
        }
      });
    });
  }

  /* ---------- Révélations au scroll (repli IntersectionObserver) ---------- */
  function initReveal() {
    var sda = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
    if (sda) { return; }
    html.classList.add('no-sda');
    var els = d.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduced.matches) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en2) {
        if (en2.isIntersecting) { en2.target.classList.add('is-in'); io.unobserve(en2.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Photos décoratives (portes, jeu) : chargées quand on s'en approche ---------- */
  SDP.photo = function (el) {
    if (!el || el.querySelector('img') || !el.getAttribute('data-photo')) { return; }
    var img = d.createElement('img');
    img.src = el.getAttribute('data-photo');
    img.srcset = el.getAttribute('data-srcset');
    img.sizes = el.getAttribute('data-sizes');
    img.width = +el.getAttribute('data-w');
    img.height = +el.getAttribute('data-h');
    img.alt = el.getAttribute('data-alt') || '';
    if (el.getAttribute('data-pos')) { img.style.objectPosition = el.getAttribute('data-pos'); }
    img.decoding = 'async';
    el.appendChild(img);
  };
  function initPhotos() {
    var els = d.querySelectorAll('[data-photo]');
    if (!('IntersectionObserver' in window)) { els.forEach(SDP.photo); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { SDP.photo(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '500px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Démarrage ---------- */
  function init() {
    initBanner();
    initMenu();
    initBooking();
    initDoors();
    initReveal();
    initPhotos();
    /* Carte sur téléphone : on ouvre le cadre centré sur l'hôtel (à 61 % de la largeur du plan) */
    d.querySelectorAll('.map-wrap').forEach(function (w) {
      if (w.scrollWidth > w.clientWidth) { w.scrollLeft = Math.max(0, w.scrollWidth * 0.61 - w.clientWidth / 2); }
    });
    refreshBooking();
    var y = d.querySelectorAll('[data-year]');
    y.forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  if (d.readyState === 'loading') { d.addEventListener('DOMContentLoaded', init); } else { init(); }
})();

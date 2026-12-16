/* Fiche chambre : la page est complète sans JavaScript ; le script ajoute la galerie plein écran (clavier et doigt). */
(function () {
  'use strict';
  var d = document;
  var SDP = window.SDP;
  var links = Array.prototype.slice.call(d.querySelectorAll('#gallery a[data-full]'));
  var lb = d.getElementById('lightbox');
  if (!links.length || !lb || typeof lb.showModal !== 'function') { return; }
  var lbImg = d.getElementById('lb-img');
  var lbCap = d.getElementById('lb-cap');
  var current = 0;
  var opener = null;

  function show(i) {
    current = (i + links.length) % links.length;
    var a = links[current];
    var alt = a.getAttribute('data-alt') || (a.querySelector('img') ? a.querySelector('img').alt : '');
    lbImg.src = a.getAttribute('data-full');
    lbImg.width = +a.getAttribute('data-w');
    lbImg.height = +a.getAttribute('data-h');
    lbImg.alt = alt;
    lbCap.textContent = SDP.t('js.photo') + ' ' + (current + 1) + ' ' + SDP.t('js.of') + ' ' + links.length + (alt ? ' · ' + alt : '');
    lb.querySelectorAll('[data-lb="prev"],[data-lb="next"]').forEach(function (b) { b.hidden = links.length < 2; });
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (ev) {
      if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) { return; }
      ev.preventDefault();
      opener = a;
      show(i);
      lb.showModal();
    });
  });
  lb.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-lb]');
    if (b) {
      var act = b.getAttribute('data-lb');
      if (act === 'close') { lb.close(); }
      if (act === 'prev') { show(current - 1); }
      if (act === 'next') { show(current + 1); }
    } else if (ev.target === lb) { lb.close(); }
  });
  lb.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); show(current - 1); }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); show(current + 1); }
  });
  var x0 = null;
  var stage = lb.querySelector('.lightbox__stage');
  stage.addEventListener('pointerdown', function (ev) { x0 = ev.clientX; });
  stage.addEventListener('pointerup', function (ev) {
    if (x0 === null) { return; }
    var dx = ev.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) { show(current + (dx < 0 ? 1 : -1)); }
  });
  lb.addEventListener('close', function () { if (opener) { opener.focus(); } });
})();

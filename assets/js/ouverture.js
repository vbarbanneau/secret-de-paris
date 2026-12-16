/* Ouverture de l'accueil, état 3 : une courte vidéo muette en boucle se fond sur la photo.
   Ajoutée par JavaScript une fois la serrure ouverte (vers 3 s) : elle commence par le tête-à-tête du couple.
   Pas de vidéo si la personne demande moins de mouvement, économise ses données ou a une connexion lente. */
(function () {
  'use strict';
  var d = document;
  var SDP = window.SDP || { t: function (k) { return k; }, reduced: function () { return false; } };
  var o = d.querySelector('.ouv');
  if (!o) { return; }
  var img = o.querySelector('.ouv__img');
  var conn = navigator.connection || {};
  if (SDP.reduced() || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')) { return; }
  var mobile = window.matchMedia('(max-width: 859px)').matches;
  var src = mobile ? o.getAttribute('data-video-mobile') : o.getAttribute('data-video');
  if (!src || !img) { return; }

  /* Début du fondu : la serrure a fini de s'ouvrir (0,9 s + 1,4 s après le premier affichage). La photo reste
     l'élément principal mesuré par les outils de vitesse : la vidéo arrive à opacité nulle, à la même taille. */
  var DELAI = 3000;
  var video = null;
  var btn = null;
  var userPaused = false;

  function icon(id) {
    var u = d.querySelector('use[href*="icones.svg"]');
    var base = u ? u.getAttribute('href').replace(/#.*$/, '') : 'assets/img/icones.svg';
    return '<svg class="ico" aria-hidden="true"><use href="' + base + '#' + id + '"></use></svg>';
  }
  function label(playing) {
    btn.setAttribute('aria-label', SDP.t(playing ? 'js.video.pause' : 'js.video.play'));
    btn.innerHTML = icon(playing ? 'pause' : 'lecture');
  }
  function drop() {
    if (video) { video.remove(); video = null; }
    if (btn) { btn.remove(); btn = null; }
  }

  function start() {
    video = d.createElement('video');
    video.className = 'ouv__video';
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');
    video.setAttribute('disablepictureinpicture', '');
    video.preload = 'auto';
    video.src = src;
    img.insertAdjacentElement('afterend', video);

    btn = d.createElement('button');
    btn.type = 'button';
    btn.className = 'ouv__pause';
    label(true);
    o.appendChild(btn);
    btn.addEventListener('click', function () {
      if (!video) { return; }
      if (video.paused) { userPaused = false; video.play(); } else { userPaused = true; video.pause(); }
    });

    video.addEventListener('playing', function () { video.classList.add('is-on'); btn.classList.add('is-on'); label(true); });
    video.addEventListener('pause', function () { if (btn) { label(false); } });
    var p = video.play();
    if (p && p.catch) { p.catch(drop); }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        if (!video) { return; }
        if (e[0].isIntersecting) { if (!userPaused && video.paused) { video.play().catch(function () {}); } }
        else if (!video.paused) { video.pause(); }
      }, { threshold: 0.15 }).observe(o);
    }
    d.addEventListener('visibilitychange', function () {
      if (!video) { return; }
      if (d.hidden) { video.pause(); } else if (!userPaused) { video.play().catch(function () {}); }
    });
  }

  function afterLoad() {
    window.setTimeout(start, Math.max(0, DELAI - window.performance.now()));
  }
  if (d.readyState === 'complete') { afterLoad(); } else { window.addEventListener('load', afterLoad, { once: true }); }
})();

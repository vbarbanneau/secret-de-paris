/* Accueil : le jeu « Quel Paris est le vôtre ? ». Les résultats sont des <template> déjà écrits dans la page (dans la langue de la page). */
(function () {
  'use strict';
  var d = document;
  var SDP = window.SDP;

  var form = d.getElementById('quiz');
  var out = d.getElementById('quiz-result');
  if (!form || !out) { return; }
  var ids = Array.prototype.slice.call(d.querySelectorAll('template[id^="res-"]')).map(function (t) { return t.id.slice(4); });
  var sets = Array.prototype.slice.call(form.querySelectorAll('fieldset'));
  var status = d.getElementById('quiz-status');
  var door = d.getElementById('quiz-door');
  var doorRoom = door ? door.querySelector('.quiz-door__room') : null;

  function card(id) {
    var t = d.getElementById('res-' + id);
    return t ? t.content.cloneNode(true) : null;
  }

  /* La grande porte : la serrure s'élargit à chaque réponse, puis la porte s'ouvre sur la chambre gagnante */
  function setDoor(step, id) {
    if (!door) { return; }
    door.setAttribute('data-step', String(step));
    if (id) {
      var c = card(id);
      var img = c && c.querySelector('img');
      if (img && doorRoom) {
        img.setAttribute('sizes', '(min-width: 860px) 340px, 200px');
        img.setAttribute('data-quiz', '1');
        doorRoom.innerHTML = '';
        doorRoom.appendChild(img);
      }
      door.setAttribute('data-monde', id);
      window.requestAnimationFrame(function () { door.classList.add('is-open'); });
    } else {
      door.classList.remove('is-open');
      door.removeAttribute('data-monde');
      if (doorRoom && doorRoom.querySelector('img') && doorRoom.getAttribute('data-photo') !== null) {
        var cur = doorRoom.querySelector('img');
        if (cur.getAttribute('data-quiz')) { doorRoom.innerHTML = ''; SDP.photo(doorRoom); }
      }
    }
  }

  function scores() {
    var total = {};
    var tie = null;
    ids.forEach(function (id) { total[id] = 0; });
    sets.forEach(function (fs, i) {
      var c = fs.querySelector('input:checked');
      if (!c) { return; }
      (c.getAttribute('data-scores') || '').split(',').forEach(function (pair) {
        var p = pair.split(':');
        if (Object.prototype.hasOwnProperty.call(total, p[0])) { total[p[0]] += parseInt(p[1], 10) || 0; }
      });
      if (i === 1) { tie = (c.getAttribute('data-scores') || '').split(':')[0]; }
    });
    var best = null;
    ids.forEach(function (id) {
      if (best === null || total[id] > total[best] || (total[id] === total[best] && id === tie)) { best = id; }
    });
    return best;
  }

  function renderResult(id) {
    var c = card(id);
    out.innerHTML = '';
    if (!c) { return; }
    var img = c.querySelector('.peephole img');
    if (img) { img.removeAttribute('loading'); }
    out.appendChild(c);
    var again = out.querySelector('[data-quiz-again]');
    if (again) { again.addEventListener('click', reset); }
    return out.querySelector('h3') ? out.querySelector('h3').textContent : '';
  }

  function reset() {
    form.reset();
    sets.forEach(function (fs, i) { fs.hidden = i > 0; });
    out.innerHTML = '';
    setDoor(0);
    status.textContent = '';
    var first = form.querySelector('input');
    if (first) { first.focus(); }
  }

  form.addEventListener('change', function (ev) {
    var fs = ev.target.closest('fieldset');
    var i = sets.indexOf(fs);
    if (i < sets.length - 1) {
      sets[i + 1].hidden = false;
      status.textContent = SDP.t(i === 0 ? 'js.quiz.more2' : 'js.quiz.more');
      if (i === 0 && window.matchMedia('(max-width: 859px)').matches) {
        sets[i + 1].scrollIntoView({ behavior: SDP.reduced() ? 'auto' : 'smooth', block: 'center' });
      }
    }
    var answered = sets.filter(function (s) { return s.querySelector('input:checked'); }).length;
    if (answered < sets.length) { setDoor(answered); return; }
    var id = scores();
    setDoor(answered, id);
    var name = renderResult(id);
    status.textContent = SDP.t('js.quiz.announce') + name;
    out.scrollIntoView({ behavior: SDP.reduced() ? 'auto' : 'smooth', block: 'nearest' });
  });
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
})();

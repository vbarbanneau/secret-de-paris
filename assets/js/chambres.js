/* Page « Les chambres » : la grille et le tableau sont déjà dans la page ; le script ajoute le filtre par salle de bain. */
(function () {
  'use strict';
  var d = document;
  var SDP = window.SDP;

  var grid = d.getElementById('room-grid');
  var body = d.getElementById('cmp-body');
  var filters = d.getElementById('filters');
  var status = d.getElementById('filter-status');
  if (!grid || !body || !filters) { return; }
  filters.hidden = false;

  function apply() {
    var on = Array.prototype.slice.call(filters.querySelectorAll('input:checked')).map(function (i) { return i.value; });
    var shown = 0;
    grid.querySelectorAll('.room-card').forEach(function (li) {
      var has = li.getAttribute('data-baths').split(' ');
      var ok = !on.length || on.some(function (b) { return has.indexOf(b) > -1; });
      li.hidden = !ok;
      if (ok) { shown++; }
    });
    body.querySelectorAll('tr').forEach(function (tr) {
      tr.hidden = on.length > 0 && on.indexOf(tr.getAttribute('data-bath')) < 0;
    });
    status.textContent = !on.length ? SDP.t('js.rooms.all') : shown + ' ' + SDP.t(shown > 1 ? 'js.rooms.countN' : 'js.rooms.count1');
  }

  filters.addEventListener('change', apply);
})();

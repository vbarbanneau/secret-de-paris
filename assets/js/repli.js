/* Ancienne adresse chambre.html?m=… : renvoie vers la fiche de la chambre. */
(function () {
  'use strict';
  var fiches = {
    'orsay': 'chambre-musee-orsay.html',
    'atelier': 'chambre-atelier-artiste.html',
    'opera': 'chambre-opera-garnier.html',
    'trocadero': 'chambre-trocadero.html',
    'tour-eiffel': 'chambre-tour-eiffel.html',
    'moulin-rouge': 'chambre-moulin-rouge.html'
  };
  var m = new URLSearchParams(window.location.search).get('m');
  if (m && Object.prototype.hasOwnProperty.call(fiches, m)) { window.location.replace(fiches[m]); }
})();

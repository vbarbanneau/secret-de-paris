/* Offres : « Préparer la surprise ». Aucune donnée n'est envoyée par la page : le message s'ouvre chez le client. */
(function () {
  'use strict';
  var d = document;
  var SDP = window.SDP;

  var form = d.getElementById('surprise-form');
  if (!form) { return; }
  var msg = d.getElementById('surprise-msg');
  var wa = d.getElementById('send-wa');
  var mail = d.getElementById('send-mail');
  var copy = d.getElementById('copy-msg');
  var copied = d.getElementById('copy-status');

  function compose() {
    var s = SDP.getStay();
    var picks = Array.prototype.slice.call(form.querySelectorAll('input[name="att"]:checked')).map(function (i) {
      var b = i.parentNode.querySelector('b');
      return '– ' + (b ? b.textContent.trim() : i.value);
    });
    var when = '';
    if (s.start && s.end) { when = ' ' + SDP.t('js.sur.from') + ' ' + SDP.formatDay(s.start) + ' ' + SDP.t('js.sur.to') + ' ' + SDP.formatDay(s.end); }
    var text = SDP.t('js.sur.hello') + '\n\n' + SDP.t('js.sur.intro') + when + '. ' + SDP.t('js.sur.ask') + '\n' +
      (picks.length ? picks.join('\n') : SDP.t('js.sur.none')) + '\n\n' + SDP.t('js.sur.secret') + '\n' + SDP.t('js.sur.sign');
    msg.textContent = text;
    wa.href = 'https://wa.me/33153163333?text=' + encodeURIComponent(text);
    mail.href = 'mailto:hotel@secretdeparis.com?subject=' + encodeURIComponent(SDP.t('js.sur.subject')) + '&body=' + encodeURIComponent(text);
    return text;
  }

  form.addEventListener('change', compose);
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  copy.addEventListener('click', function () {
    var text = compose();
    function done(ok) { copied.textContent = SDP.t(ok ? 'js.copied' : 'js.copyFail'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else { done(false); }
  });
  d.addEventListener('sdp:stay', compose);
  compose();
})();

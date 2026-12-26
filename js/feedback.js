// Feedback button. Nothing is sent by the site: Send opens the visitor's own email app with the message filled in.
// FEEDBACK_EMAIL is the address that receives it.
var FEEDBACK_EMAIL = 'feedback@makermakers.net';
var FEEDBACK_MAX = 500;

(function () {
  var dlg = null;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  function currentTarget() {
    var h = location.hash || '';
    var m = h.match(/#\/generator\/(SLOT-\d+)/);
    if (m) return m[1];
    if (h.indexOf('#/workshop') === 0) return 'workshop';
    if (h.indexOf('#/map') === 0) return 'map';
    return 'general';
  }

  function build() {
    var opts = '<option value="general">General (whole site)</option>' +
      '<option value="workshop">Workshop</option><option value="map">Printer map</option>';
    var list = (typeof GENERATORS !== 'undefined' ? GENERATORS : []).slice().sort(function (a, b) {
      return String(a.title).localeCompare(String(b.title));
    });
    list.forEach(function (g) {
      var id = 'SLOT-' + (g.slot < 10 ? '0' : '') + g.slot;
      opts += '<option value="' + esc(id) + '">' + esc(g.title) + '</option>';
    });
    dlg = document.createElement('dialog');
    dlg.className = 'feedback-dialog';
    dlg.setAttribute('aria-label', 'Send feedback');
    dlg.innerHTML =
      '<form method="dialog" class="feedback-form">' +
      '<h2>Send feedback</h2>' +
      '<label for="fb-target">What is it about?</label>' +
      '<select id="fb-target" class="bp-input">' + opts + '</select>' +
      '<label for="fb-text">Your feedback</label>' +
      '<textarea id="fb-text" class="bp-input" rows="6" maxlength="' + FEEDBACK_MAX + '" placeholder="What worked, what broke, what you would like to see."></textarea>' +
      '<div class="feedback-count" id="fb-count" aria-live="polite">0 / ' + FEEDBACK_MAX + '</div>' +
      '<p class="feedback-note">Send opens your own email app with this message ready. Nothing is sent from this site, and we do not see it until you send the email.</p>' +
      '<div class="feedback-actions"><button class="btn" type="button" id="fb-cancel">Cancel</button>' +
      '<button class="btn btn-green" type="button" id="fb-send" disabled>Open email</button></div>' +
      '</form>';
    document.body.appendChild(dlg);
    var text = dlg.querySelector('#fb-text');
    var send = dlg.querySelector('#fb-send');
    text.addEventListener('input', function () {
      dlg.querySelector('#fb-count').textContent = text.value.length + ' / ' + FEEDBACK_MAX;
      send.disabled = !text.value.trim();
    });
    dlg.querySelector('#fb-cancel').addEventListener('click', function () { dlg.close(); });
    send.addEventListener('click', function () {
      var sel = dlg.querySelector('#fb-target');
      var label = sel.options[sel.selectedIndex].text;
      var subject = 'Maker Makers feedback: ' + label;
      var body = text.value.trim().slice(0, FEEDBACK_MAX) + '\n\n(About: ' + label + ' [' + sel.value + '])';
      location.href = 'mailto:' + FEEDBACK_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      dlg.close();
    });
  }

  window.openFeedback = function () {
    if (!dlg) build();
    dlg.querySelector('#fb-target').value = currentTarget();
    if (!dlg.querySelector('#fb-target').value) dlg.querySelector('#fb-target').value = 'general';
    if (typeof dlg.showModal === 'function') dlg.showModal();
  };
})();

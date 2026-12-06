// Interest form («Επικοινωνία»), on the home page and on the landing pages (kataskevi-*, istoselida-gia-*).
// Sent to Web3Forms with fetch so the visitor stays on the page.
// Without JS the form still posts normally and Web3Forms redirects back (redirect field).
(function () {
  var form = document.querySelector('.cform');
  if (!form) return;

  // Links from the service pages arrive as /?paketo=…#epikoinonia and preselect that choice.
  var wanted = new URLSearchParams(window.location.search).get('paketo');
  if (wanted) form.querySelectorAll('input[name="Πακέτο"]').forEach(function (r) { if (r.value === wanted) r.checked = true; });

  // "Θέλω το Βασικό / Πλήρες" preselect the package in the form.
  document.querySelectorAll('[data-paketo]').forEach(function (a) {
    a.addEventListener('click', function () {
      form.querySelectorAll('input[name="Πακέτο"]').forEach(function (r) { r.checked = r.value === a.dataset.paketo; });
    });
  });

  if (!window.fetch) return;
  var send = form.querySelector('.cform__send');
  var status = form.querySelector('.cform__status');
  var label = send.textContent;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (send.disabled) return;
    var data = {};
    new FormData(form).forEach(function (value, key) {
      if (key !== 'redirect' && String(value).trim() !== '') data[key] = value;
    });
    send.disabled = true;
    send.textContent = 'Αποστολή…';
    status.textContent = '';
    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.success !== true) throw new Error(res.message || 'not sent');
        var done = form.querySelector('.cform__done');
        form.classList.add('is-sent');
        done.hidden = false;
        // Google Ads «lead» conversion: only here, after Web3Forms answered success (see assets/tags.js).
        if (typeof window.siteTrack === 'function') window.siteTrack('lead');
        done.focus();
      })
      .catch(function (err) {
        if (window.console) console.warn('Form not sent:', err && err.message);
        status.textContent = 'Κάτι πήγε στραβά και το μήνυμα δεν στάλθηκε. Δοκιμάστε ξανά ή πάρτε μας τηλέφωνο στο 211 218 6538.';
      })
      .then(function () { send.disabled = false; send.textContent = label; });
  });
})();

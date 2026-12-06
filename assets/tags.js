// Cookie banner (Consent Mode v2) and Google Ads conversions.
//
// The Google tag itself is at the top of the <head> of every page (scripts/google-tag.html,
// added by `npm run tag`), with ad_storage, ad_user_data, ad_personalization and
// analytics_storage set to 'denied' before its config call. This file:
//   - asks for consent and updates it to 'granted' (or keeps it 'denied');
//   - sends the conversions: lead (from main.js, after the form is really sent) and call
//     (any tap on a tel: link, through one listener on document).
// Every gtag call is guarded, so nothing breaks if an ad blocker removes it.
// After editing this file run `npm run bust` so browsers fetch the new version.
(function () {
  var ADS_ID = 'AW-18576739572';
  var LABELS = {
    lead: 'mJKcCPzb_LgdEPSZippF',   // «Φόρμα ενδιαφέροντος»: the interest form was sent
    call: 'EC0LCP_b_LgdEPSZippF'    // «Πάτημα στο τηλέφωνο»: tap on a phone number
  };
  var KEY = 'istoselidakias-consent';   // the same key the <head> snippet reads

  function consent(state) {
    return { ad_storage: state, ad_user_data: state, ad_personalization: state, analytics_storage: state };
  }

  // Sends one conversion. main.js calls siteTrack('lead') only after Web3Forms confirms the form was sent.
  window.siteTrack = function (name) {
    if (!LABELS[name] || typeof gtag !== 'function') return;
    gtag('event', 'conversion', { send_to: ADS_ID + '/' + LABELS[name] });
  };

  // Phone taps: one delegated listener, so tel: links added later or rendered by scripts also count.
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('a[href^="tel:"]')) window.siteTrack('call');
  });

  function stored() { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(value) { try { window.localStorage.setItem(KEY, value); } catch (e) { /* private mode */ } }

  var banner = null;
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }
  function choose(value) {
    store(value);
    hideBanner();
    if (typeof gtag === 'function') gtag('consent', 'update', consent(value === 'granted' ? 'granted' : 'denied'));
  }
  function showBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookies');
    banner.innerHTML =
      '<p>Με τη συγκατάθεσή σας, χρησιμοποιούμε cookies της Google για να μετράμε την απόδοση των διαφημίσεών μας. ' +
      '<a href="/politiki-aporritou">Πολιτική απορρήτου</a></p>' +
      '<div class="consent__actions">' +
      '<button class="btn btn--ink btn--sm" type="button" data-consent="granted">Αποδοχή</button>' +
      '<button class="btn btn--ink btn--sm" type="button" data-consent="denied">Απόρριψη</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]');
      if (b) choose(b.getAttribute('data-consent'));
    });
    document.body.appendChild(banner);
  }

  function init() {
    document.querySelectorAll('.foot__cookies').forEach(function (b) {
      b.hidden = false;
      b.addEventListener('click', showBanner);
    });
    var saved = stored();
    if (saved !== 'granted' && saved !== 'denied') showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

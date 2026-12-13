/* Cookie consent, Google Analytics, and cookieless EU PostHog for handbook.nursingcitizendevelopment.com
   Analytics only load after the visitor clicks "Accept analytics cookies".
   Until then no analytics cookies are set and nothing is sent to Google or PostHog. */
(function () {
  var GA_ID = 'G-NNVRRR8ZN8';
  var PH_KEY = 'phc_nKQEQLoe8RivHBLHn3qMW2SLsKHD97UYeJQTrxrgDEYu';
  var PH_HOST = 'https://eu.i.posthog.com';
  var KEY = 'ncd-handbook-consent'; // 'granted' or 'denied'
  var loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  function getChoice() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function saveChoice(value) {
    try { window.localStorage.setItem(KEY, value); } catch (e) { /* private mode: ask again next visit */ }
  }

  function loadPostHog() {
    if (window.posthog && window.posthog.__SV) {
      if (typeof window.posthog.opt_in_capturing === 'function') window.posthog.opt_in_capturing();
      return;
    }
    !function (t, e) {
      var o, n, p, r;
      e.__SV || (window.posthog = e, e._i = [], e.init = function (i, s, a) {
        function g(t, e) {
          var o = e.split('.');
          2 == o.length && (t = t[o[0]], e = o[1]), t[e] = function () {
            t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
          };
        }
        (p = t.createElement('script')).type = 'text/javascript';
        p.crossOrigin = 'anonymous';
        p.async = !0;
        p.src = s.api_host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
        (r = t.getElementsByTagName('script')[0]).parentNode.insertBefore(p, r);
        var u = e;
        for (void 0 !== a ? u = e[a] = [] : a = 'posthog', u.people = u.people || [], u.toString = function (t) {
          var e = 'posthog';
          return 'posthog' !== a && (e += '.' + a), t || (e += ' (stub)'), e;
        }, u.people.toString = function () { return u.toString(1) + '.people (stub)'; }, o = 'init capture register register_once unregister opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing reset'.split(' '), n = 0; n < o.length; n++) g(u, o[n]);
        e._i.push([i, s, a]);
      }, e.__SV = 1);
    }(document, window.posthog || []);

    window.posthog.init(PH_KEY, {
      api_host: PH_HOST,
      ui_host: 'https://eu.posthog.com',
      persistence: 'memory',
      person_profiles: 'identified_only',
      capture_pageview: true,
      capture_pageleave: true,
      session_recording: { maskAllInputs: true }
    });
    window.posthog.register({ ncd_site: 'handbook.nursingcitizendevelopment.com' });
  }

  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    loadPostHog();
  }

  function removeGaCookies() {
    var host = window.location.hostname;
    var parts = host.split('.');
    var domains = ['', host];
    for (var i = 1; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') === 0) {
        domains.forEach(function (d) {
          document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  function hideBanner() {
    var b = document.getElementById('consent-banner');
    if (b) b.remove();
  }

  function showBanner() {
    if (document.getElementById('consent-banner')) return;
    var b = document.createElement('div');
    b.id = 'consent-banner';
    b.className = 'consent';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Cookie choice');
    b.innerHTML =
      '<div class="wrap">' +
      '<p><strong>Can we use analytics cookies?</strong> We\'d like to use Google Analytics cookies to count visits and see which pages help people. ' +
      'We won\'t set them unless you accept. <a href="privacy.html#cookies">How we use cookies</a></p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="btn btn-dark" data-consent="granted">Accept analytics cookies</button>' +
      '<button type="button" class="btn btn-dark" data-consent="denied">Reject analytics cookies</button>' +
      '</div></div>';
    b.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent]');
      if (!btn) return;
      var value = btn.getAttribute('data-consent');
      saveChoice(value);
      hideBanner();
      if (value === 'granted') {
        loadAnalytics();
      } else {
        if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
        if (window.posthog && typeof window.posthog.opt_out_capturing === 'function') {
          window.posthog.opt_out_capturing();
        }
        removeGaCookies();
      }
    });
    document.body.appendChild(b);
  }

  // "Cookie settings" links reopen the banner
  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-cookie-settings]');
    if (!link) return;
    e.preventDefault();
    showBanner();
    var first = document.querySelector('#consent-banner button');
    if (first) first.focus();
  });

  // Record handbook & sample downloads (only sent if analytics was accepted)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-download], a[href*="drive.google.com"], a[href$=".pdf"]');
    if (!a || !loaded) return;
    var isSample = (a.getAttribute('href') || '').toLowerCase().indexOf('sample') !== -1;
    var fileName = isSample ? 'The_Nursing_Copilot_Handbook_Sample' : 'The_Nursing_Copilot_Handbook';
    gtag('event', 'file_download', { file_name: fileName, link_url: a.href, transport_type: 'beacon' });
    if (window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture('handbook_download', { file_name: fileName, is_sample: isSample, link_url: a.href });
    }
  });

  function start() {
    var choice = getChoice();
    if (choice === 'granted') loadAnalytics();
    else if (choice !== 'denied') showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

// ---------------------------------------------------------------------------
// pt-app.js: PalaTrack inside the iPhone app (loaded by smooth.js only when the page runs in the app).
//  - Nothing about plans or payments: the app is free, people can't buy anything in it. Links and buttons to
//    plans, pricing, upgrades and checkout are hidden, and the plans pages send you back.
//  - No Google sign-up in the app (email and password only), so no third-party sign-in inside the app.
//  - Push notifications: after signing in, a calm in-app question first ("Get notified…"), then iPhone's own
//    question. The iPhone's push address is saved to your account, so everything that rings the bell in
//    PalaTrack (a call booked, a task assigned, a post published…) also arrives on your phone.
//    Tapping a notification opens the right page.
//  - A focused app: Home, Lead boards, Tasks, Calendar, Team chat, notifications and your account. Everything you
//    build or set up at a desk (email, LinkedIn, Instagram, landing pages, the library…) stays on palatrack.com;
//    links to it are hidden in the app, and opening one goes to Home.
//  - Links to other websites open in a browser sheet on top of the app.
//  - Phone polish: no zoom on tap, no text callouts, the bottom of the screen kept free of the home bar.
// ---------------------------------------------------------------------------
(function () {
  'use strict';
  if (window.__ptApp) return; window.__ptApp = true;
  var C = window.Capacitor, P = (C && C.Plugins) || {};
  var html = document.documentElement; html.classList.add('pt-app');
  var FN = 'https://us-central1-lead-tracker-c5c3a.cloudfunctions.net/';

  // ---------- 1. no buying in the app ----------
  var path = location.pathname.split('/').pop() || '';
  if (/^(billing|pricing|blackfriday|blackfriday-deal)(\.html)?$/i.test(path)) { location.replace('account.html'); return; }
  if (/^signup(\.html)?$/i.test(path) && /[?&]plan=/.test(location.search)) { location.replace('signup.html'); return; }
  // the pages that are part of the app; any other PalaTrack page goes to Home
  var APP = /^(|home|index|boards|dashboard|tasks|calendar|chat|account|notification-settings|help-center|feedback|privacy-policy|terms-of-service|cookie-notice|signup|join|auth-action|verify-email)$/i;
  var pageOf = function (p) { return String(p || '').split(/[?#]/)[0].split('/').pop().replace(/\.html$/i, '').toLowerCase(); };
  if (!APP.test(pageOf(path))) { location.replace('home.html'); return; }
  var st = document.createElement('style');
  st.textContent = [
    'html.pt-app a[href*="billing.html"],html.pt-app a[href*="pricing.html"],html.pt-app a[href="billing"],html.pt-app a[href="pricing"],html.pt-app a[href$="/billing"],html.pt-app a[href$="/pricing"],html.pt-app a[href*="blackfriday"],html.pt-app [data-upgrade],',
    'html.pt-app .upgrade-btn,html.pt-app .plan-badge-upgrade,html.pt-app #googleSignupBtn,html.pt-app .login-divider,html.pt-app .pt-app-hide{display:none !important}',
    // phone polish
    'html.pt-app{-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent}',
    'html.pt-app a,html.pt-app button,html.pt-app img{-webkit-touch-callout:none}',
    'html.pt-app body{padding-bottom:env(safe-area-inset-bottom)}',
    // the notifications question
    '.pt-pushask{position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000;background:#fff;border:1px solid rgba(12,14,19,.08);',
    '  border-radius:18px;padding:20px 20px 16px;box-shadow:0 24px 60px -18px rgba(12,14,19,.45);font-family:Inter,-apple-system,sans-serif;color:#0C0E13;',
    '  transform:translateY(24px);opacity:0;transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .25s ease;max-width:460px;margin:0 auto}',
    '.pt-pushask.on{transform:none;opacity:1}',
    '.pt-pushask h4{margin:0 0 6px;font:600 17px/1.3 "Inter Tight",Inter,-apple-system,sans-serif;letter-spacing:-.015em}',
    '.pt-pushask p{margin:0;font-size:14px;line-height:1.5;color:#5B606B}',
    '.pt-pushask div{display:flex;gap:10px;margin-top:18px}',
    '.pt-pushask button{flex:1;height:44px;border-radius:12px;font:600 15px Inter,-apple-system,sans-serif;border:1px solid #E3E1DC;background:#fff;color:#0C0E13}',
    '.pt-pushask button.go{background:#0C0E13;border-color:#0C0E13;color:#fff}',
    'html[data-theme="dark"] .pt-pushask{background:#1A1A1D;border-color:rgba(255,255,255,.1);color:#EDEDEF}',
    'html[data-theme="dark"] .pt-pushask p{color:#A1A1AA}',
    'html[data-theme="dark"] .pt-pushask button{background:#232327;border-color:rgba(255,255,255,.12);color:#EDEDEF}',
    'html[data-theme="dark"] .pt-pushask button.go{background:#EDEDEF;border-color:#EDEDEF;color:#0C0E13}'
  ].join('\n');
  (document.head || html).appendChild(st);

  // buttons that lead to buying, whatever they look like (text on the button)
  var BUY_TXT = /^(upgrade( now| plan| to [a-z]+)?|see plans|view plans|choose (a )?plan|compare plans|buy now|subscribe|start (your )?(free )?trial|get premium|go premium|unlock( all)?( features)?)$/i;
  function sweep(root) {
    try {
      (root || document).querySelectorAll('button,a,[role="button"]').forEach(function (b) {
        if (b.__ptChecked) return; b.__ptChecked = true;
        var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
        if (t && t.length < 40 && BUY_TXT.test(t)) b.classList.add('pt-app-hide');
        var hr = b.tagName === 'A' ? (b.getAttribute('href') || '') : '';
        if (hr && !/^(#|mailto:|tel:|javascript:)/i.test(hr)) {
          try { var u0 = new URL(hr, location.href); if (u0.origin === location.origin && !APP.test(pageOf(u0.pathname))) b.classList.add('pt-app-hide'); } catch (x) {}
        }
        var oc = b.getAttribute('onclick') || '';
        if (/billing\.html|pricing\.html|createCheckoutSession/.test(oc)) b.classList.add('pt-app-hide');
      });
    } catch (e) {}
  }
  // side panel groups that end up empty disappear too
  function tidyPanel() {
    try {
      document.querySelectorAll('.pts-host .pts-grp-h').forEach(function (h) {
        var body = document.querySelector('.pts-host [data-grp-body="' + h.getAttribute('data-grp') + '"]');
        var any = body && [].some.call(body.querySelectorAll('a[href]'), function (a) { return !a.classList.contains('pt-app-hide'); });
        h.classList.toggle('pt-app-hide', !any); if (body) body.classList.toggle('pt-app-hide', !any);
      });
    } catch (e) {}
  }
  function startSweep() {
    sweep(); tidyPanel();
    try { new MutationObserver(function () { clearTimeout(startSweep.t); startSweep.t = setTimeout(function () { sweep(); tidyPanel(); }, 80); }).observe(document.body, {childList: true, subtree: true}); } catch (e) {}
  }
  if (document.body) startSweep(); else document.addEventListener('DOMContentLoaded', startSweep);
  // a click that would still lead to a plans page goes nowhere
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/(^|\/)(billing|pricing)(\.html)?([?#]|$)|blackfriday/i.test(href)) { e.preventDefault(); e.stopPropagation(); return; }
    // ---------- links to other websites: a browser sheet on top of the app ----------
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (!/^https?:$/.test(u.protocol)) return;               // mailto:, tel: … iPhone handles those
    if (/(^|\.)palatrack\.com$/i.test(u.hostname)) return;
    if (P.Browser && P.Browser.open) { e.preventDefault(); P.Browser.open({url: u.href, presentationStyle: 'popover'}); }
  }, true);
  var openWin = window.open;
  window.open = function (url) {
    try {
      var u = new URL(String(url || ''), location.href);
      if (/^https?:$/.test(u.protocol) && !/(^|\.)palatrack\.com$/i.test(u.hostname) && P.Browser && P.Browser.open) { P.Browser.open({url: u.href}); return null; }
      if (/(^|\.)palatrack\.com$/i.test(u.hostname) && u.href !== location.href) { location.href = u.href; return null; }   // one window in the app
    } catch (e) {}
    return openWin.apply(window, arguments);
  };

  // ---------- 2. push notifications ----------
  var Push = P.PushNotifications;
  if (!Push) return;
  var KEY = 'ptPushAsked';
  function auth() { try { return window.firebase && firebase.auth && firebase.auth(); } catch (e) { return null; } }
  function call(name, data) {
    var a = auth(), u = a && a.currentUser; if (!u) return Promise.resolve();
    return u.getIdToken().then(function (tok) {
      return fetch(FN + name, {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + tok}, body: JSON.stringify({data: data || {}})});
    }).catch(function () {});
  }
  var token = '';
  Push.addListener('registration', function (t) { token = t && t.value || ''; if (token) { try { localStorage.setItem('ptPushToken', token); } catch (e) {} call('registerPushDevice', {token: token, platform: 'ios'}); } });
  Push.addListener('registrationError', function () {});
  // tapping a notification: open the page it's about
  Push.addListener('pushNotificationActionPerformed', function (ev) {
    var d = (ev && ev.notification && ev.notification.data) || {}, link = String(d.link || '');
    if (link && !/^(javascript|data):/i.test(link)) { try { var u = new URL(link, 'https://www.palatrack.com/'); if (/(^|\.)palatrack\.com$/i.test(u.hostname)) location.href = u.href; } catch (e) {} }
  });
  function register() { Push.register().catch(function () {}); }
  function ask() {
    if (document.querySelector('.pt-pushask')) return;
    var el = document.createElement('div'); el.className = 'pt-pushask'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<h4>Stay on top of your leads</h4><p>Get a notification when a call is booked, a task is assigned to you or your post goes live.</p>' +
      '<div><button type="button" class="no">Not now</button><button type="button" class="go">Turn on</button></div>';
    document.body.appendChild(el); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
    function close() { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 350); }
    el.querySelector('.no').onclick = function () { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} close(); };
    el.querySelector('.go').onclick = function () {
      try { localStorage.setItem(KEY, 'yes'); } catch (e) {} close();
      Push.requestPermissions().then(function (r) { if (r && r.receive === 'granted') register(); }).catch(function () {});
    };
  }
  // only when nothing else is open: the welcome, the tour, the "confirm your email" bar, a dialog or a tip
  var BUSY = '#ptVerify,#ptTour,#onboardingOverlay,.onboarding-overlay,.welcome-overlay.open,.pt-tip,.pt-tip-bg,.modal.open,.modal-overlay.open,.overlay.open,[role="dialog"]:not(.pt-pushask),[aria-modal="true"]';
  function busy() { try { return [].some.call(document.querySelectorAll(BUSY), function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }); } catch (e) { return false; } }
  function askWhenFree(n) { setTimeout(function () { if (busy()) { if (n < 150) askWhenFree(n + 1); return; } ask(); }, n ? 4000 : 3000); }
  function whenSignedIn(u) {
    if (!u) return;
    Push.checkPermissions().then(function (r) {
      var s = r && r.receive;
      if (s === 'granted') { register(); return; }
      if (s === 'denied') return;                                   // they said no on iPhone's own question: never nag
      var asked = ''; try { asked = localStorage.getItem(KEY) || ''; } catch (e) {}
      if (asked === 'yes') return;
      if (asked && Date.now() - Number(asked) < 7 * 86400000) return; // "Not now": ask again after a week at the earliest
      askWhenFree(0);                                               // after the page has settled, never on top of anything else
    }).catch(function () {});
  }
  // signing out: this iPhone stops getting that account's notifications
  function hookAuth() {
    var a = auth(); if (!a || a.__ptAppHooked) return !!a; a.__ptAppHooked = true;
    var prev = null;
    a.onAuthStateChanged(function (u) {
      if (prev && !u) { var t = ''; try { t = localStorage.getItem('ptPushToken') || ''; } catch (e) {}
        if (t) fetch(FN + 'unregisterPushDevice', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({data: {token: t}})}).catch(function () {}); }
      prev = u; whenSignedIn(u);
    });
    return true;
  }
  var tries = 0; (function wait() { if (hookAuth() || ++tries > 40) return; setTimeout(wait, 250); })();
})();

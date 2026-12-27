// ---------- phones: pages that don't have the side panel still get the tab bar and the slide-in menu ----------
// (the lead board, statistics, team, trash, settings pages…). sidebar.js builds them; on a computer nothing shows.
(function () {
  try {
    var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '').toLowerCase();
    var NOSIDE = /^(dashboard|boards|boards-trash|statistics|trash|team|email-settings|notification-settings|help-center|feedback|email-history|shared-history)$/;
    if (!NOSIDE.test(page) || !(window.matchMedia && matchMedia('(max-width: 820px)').matches)) return;   // only on a phone screen
    function add() {
      if (document.querySelector('[data-pt-sidebar],.pts-host')) return;
      var h = document.createElement('div'); h.setAttribute('data-pt-sidebar', ''); h.className = 'pts-phone-only'; document.body.appendChild(h);
      var s = document.createElement('script'); s.src = 'sidebar.js'; document.body.appendChild(s);
    }
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  } catch (e) {}
})();

// ---------- inside the PalaTrack iPhone app: load pt-app.js (no buying in the app, push notifications, phone polish) ----------
(function () {
  try {
    if (!/PalaTrackApp\//.test(navigator.userAgent || '') && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return;
    document.documentElement.classList.add('pt-app');
    // hidden straight away, before anything shows: everything about plans and payments
    var c = document.createElement('style');
    c.textContent = 'html.pt-app a[href*="billing.html"],html.pt-app a[href*="pricing.html"],html.pt-app a[href="billing"],html.pt-app a[href="pricing"],html.pt-app a[href$="/billing"],html.pt-app a[href$="/pricing"],html.pt-app a[href*="blackfriday"],html.pt-app [data-upgrade],html.pt-app #googleSignupBtn,html.pt-app .login-divider{display:none !important}';
    (document.head || document.documentElement).appendChild(c);
    var s = document.createElement('script'); s.src = 'pt-app.js?v=1'; (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

// ---------- loading your workspace: never give up on the first hiccup ----------
// Right after a page opens (or after your laptop wakes up), the first database reads can fail for a moment while
// your sign-in is refreshed. Those reads (your workspace, its members, which workspace is yours) now quietly try again
// a few times, with a fresh sign-in, before a page says "Could not load your workspace".
(function () {
  var WS = /^(userDirectory\/[^\/]+|workspaces\/[^\/]+(\/members(\/[^\/]+)?)?)$/;
  var CODES = ['unavailable', 'permission-denied', 'deadline-exceeded', 'internal', 'unauthenticated', 'unknown', 'aborted', 'resource-exhausted'];
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function freshSignIn() {
    try {
      var a = window.firebase && firebase.auth && firebase.auth();
      if (!a) return Promise.resolve();
      if (a.currentUser) return a.currentUser.getIdToken(true).catch(function () {});
      return new Promise(function (r) { var off = a.onAuthStateChanged(function () { off(); r(); }); setTimeout(r, 3000); });
    } catch (e) { return Promise.resolve(); }
  }
  function withRetry(run, path) {
    var tries = 0;
    function go() {
      return run().catch(function (err) {
        var code = err && err.code ? String(err.code).replace(/^firestore\//, '') : '';
        if (tries >= 3 || CODES.indexOf(code) < 0) throw err;
        tries++;
        console.warn('PalaTrack: reading ' + path + ' failed (' + code + '), trying again (' + tries + '/3)');
        return wait(tries === 1 ? 350 : tries === 2 ? 1000 : 2200).then(freshSignIn).then(go);
      });
    }
    return go();
  }
  function patch() {
    try {
      var fs = window.firebase && firebase.firestore;
      if (!fs || !fs.DocumentReference || !fs.Query) return false;
      if (fs.DocumentReference.prototype.__ptRetry) return true;
      var dget = fs.DocumentReference.prototype.get;
      fs.DocumentReference.prototype.get = function (o) { var ref = this; return WS.test(ref.path || '') ? withRetry(function () { return dget.call(ref, o); }, ref.path) : dget.call(ref, o); };
      var qget = fs.Query.prototype.get;
      fs.Query.prototype.get = function (o) { var q = this, path = q.path || ''; return WS.test(path) ? withRetry(function () { return qget.call(q, o); }, path) : qget.call(q, o); };
      fs.DocumentReference.prototype.__ptRetry = true;
      return true;
    } catch (e) { return true; }
  }
  if (!patch()) { var n = 0, t = setInterval(function () { if (patch() || ++n > 1500) clearInterval(t); }, 10); document.addEventListener('DOMContentLoaded', patch); }
})();

// ---------- one look on every app page: loads pt-design.js (headings, buttons, tabs, no emojis in the interface) ----------
(function () {
  var APP = ['account', 'billing', 'boards', 'boards-trash', 'booking-analytics', 'booking-pages', 'calendar', 'call-pages', 'campaigns', 'chat', 'client-processes', 'content-writer',
    'dashboard', 'email-history', 'email-settings', 'feedback', 'help-center', 'home', 'instagram-analytics', 'instagram-dm-log', 'landing-pages', 'library', 'linkedin-dm-log',
    'linkedin-post-composer', 'notification-settings', 'offer-doc', 'scheduled-emails', 'sequence-builder', 'sequences', 'statistics', 'tasks', 'team', 'timer', 'trash', 'vsl-pages', 'whiteboard'];
  var p = (location.pathname.split('/').pop() || 'index').replace(/\.html$/i, '');
  if (APP.indexOf(p) < 0 || document.getElementById('ptDesignJs')) return;
  var s = document.createElement('script'); s.id = 'ptDesignJs'; s.src = 'pt-design.js?v=1'; (document.head || document.documentElement).appendChild(s);
})();
// ---------- in-app dialogs: PalaTrack's own window instead of the browser's "www.palatrack.com says…" ----------
// ptDialog.confirm(message, {ok, cancel, danger, title}) → Promise<true|false>
// ptDialog.alert(message, {title}) → Promise
// ptDialog.prompt(message, value, {ok, title}) → Promise<text|null>
// ptDialog.copy(message, text) → shows the text, ready to copy
(function () {
  if (window.ptDialog) return;
  var css = '.ptd-bg{position:fixed !important;top:0 !important;left:0 !important;right:auto !important;bottom:auto !important;width:100vw !important;height:100vh !important;max-height:none !important;margin:0 !important;box-sizing:border-box;z-index:2147483600;background:rgba(12,14,19,.38);display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;transition:opacity .16s ease}' +
    '.ptd-bg.in{opacity:1}' +
    '.ptd{width:min(420px,100%);background:#fff;color:#0C0E13;border-radius:18px;padding:24px 24px 20px;box-shadow:0 0 0 1px rgba(12,14,19,.06),0 30px 70px -24px rgba(12,14,19,.45);font:14.5px/1.55 Inter,system-ui,sans-serif;transform:translateY(8px) scale(.98);transition:transform .2s cubic-bezier(.2,.8,.2,1)}' +
    '.ptd-bg.in .ptd{transform:none}' +
    '.ptd h3{margin:0 0 6px;font:700 18px/1.3 "Inter Tight",Inter,sans-serif;letter-spacing:-.02em}' +
    '.ptd p{margin:0;color:#3D414C;white-space:pre-line}' +
    '.ptd input{width:100%;margin-top:14px;height:42px;padding:0 12px;border:1px solid #E8E6E1;border-radius:11px;font:14.5px Inter,sans-serif;color:#0C0E13;background:#fff;outline:none;box-sizing:border-box}' +
    '.ptd input:focus{border-color:#3730B3;box-shadow:0 0 0 3px rgba(55,48,179,.12)}' +
    '.ptd-b{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}' +
    '.ptd-b button{height:40px;padding:0 16px;border-radius:11px;font:600 14px Inter,sans-serif;cursor:pointer;border:1px solid #E8E6E1;background:#fff;color:#0C0E13}' +
    '.ptd-b button:hover{background:#F6F5F2}' +
    '.ptd-b .ok{background:#3730B3;border-color:#3730B3;color:#fff}.ptd-b .ok:hover{background:#2A2494}' +
    '.ptd-b .ok.danger{background:#C2453D;border-color:#C2453D}.ptd-b .ok.danger:hover{background:#A93A33}' +
    'html[data-theme="dark"] .ptd{background:#14151C;color:#F2F3F5;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 30px 70px -24px rgba(0,0,0,.7)}' +
    'html[data-theme="dark"] .ptd p{color:#A6A9B3}' +
    'html[data-theme="dark"] .ptd input,html[data-theme="dark"] .ptd-b button:not(.ok){background:#1A1B23;border-color:rgba(255,255,255,.1);color:#F2F3F5}';
  function open(o) {
    return new Promise(function (resolve) {
      if (!document.getElementById('ptdCss')) { var st = document.createElement('style'); st.id = 'ptdCss'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
      var bg = document.createElement('div'); bg.className = 'ptd-bg';
      var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
      bg.innerHTML = '<div class="ptd" role="' + (o.kind === 'alert' ? 'alertdialog' : 'dialog') + '" aria-modal="true">' + (o.title ? '<h3>' + esc(o.title) + '</h3>' : '') +
        '<p>' + esc(o.message) + '</p>' + (o.input != null ? '<input type="text" value="' + esc(o.input) + '"' + (o.readonly ? ' readonly' : '') + '>' : '') +
        '<div class="ptd-b">' + (o.cancel !== false ? '<button type="button" class="no">' + esc(o.cancel || 'Cancel') + '</button>' : '') +
        '<button type="button" class="ok' + (o.danger ? ' danger' : '') + '">' + esc(o.ok || 'OK') + '</button></div></div>';
      document.body.appendChild(bg); requestAnimationFrame(function () { bg.classList.add('in'); });
      var inp = bg.querySelector('input'), ok = bg.querySelector('.ok'), last = document.activeElement;
      setTimeout(function () { if (inp) { inp.focus(); inp.select(); } else ok.focus(); }, 30);
      function done(v) { document.removeEventListener('keydown', key, true); bg.classList.remove('in'); setTimeout(function () { bg.remove(); }, 160); try { last && last.focus && last.focus(); } catch (e) {} resolve(v); }
      function key(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(o.kind === 'prompt' ? null : false); } else if (e.key === 'Enter' && (inp ? document.activeElement === inp : true)) { e.preventDefault(); e.stopPropagation(); ok.click(); } }
      document.addEventListener('keydown', key, true);
      ok.addEventListener('click', function () { if (o.kind === 'copy' && inp) { try { navigator.clipboard.writeText(inp.value); } catch (e) {} } done(o.kind === 'prompt' ? (inp ? inp.value : '') : true); });
      var no = bg.querySelector('.no'); if (no) no.addEventListener('click', function () { done(o.kind === 'prompt' ? null : false); });
      bg.addEventListener('mousedown', function (e) { if (e.target === bg) done(o.kind === 'prompt' ? null : false); });
    });
  }
  window.ptDialog = {
    confirm: function (m, o) { o = o || {}; return open({kind: 'confirm', message: m, title: o.title, ok: o.ok || 'OK', cancel: o.cancel, danger: o.danger}); },
    alert: function (m, o) { o = o || {}; return open({kind: 'alert', message: m, title: o.title, ok: o.ok || 'OK', cancel: false}); },
    prompt: function (m, v, o) { o = o || {}; return open({kind: 'prompt', message: m, title: o.title, input: v || '', ok: o.ok || 'OK'}); },
    copy: function (m, t) { return open({kind: 'copy', message: m, input: t, readonly: true, ok: 'Copy', cancel: 'Close'}); }
  };
})();


// ---------- headings: Inter Tight everywhere (replaces Sora, which looked heavy and generic) ----------
// Rewrites every page's styles as they load (and styles that scripts add later): Sora becomes Inter Tight, the heaviest
// heading weight (800) becomes 700, and Inter Tight is loaded instead of Sora.
(function () {
  if (window.__ptFontSwap) return; window.__ptFontSwap = true;
  var NEW = "'Inter Tight'", URL_NEW = 'family=Inter+Tight:wght@500;600;700;800';
  // the declarations of one rule: Sora becomes Inter Tight; its heaviest weight (800) becomes 700
  function FIXDECL(body) {
    if (!/\bSora\b/.test(body)) return body;
    return body.replace(/font-weight\s*:\s*800/g, 'font-weight:700')
               .replace(/font\s*:\s*800(\s+[^;{}]*?)(['"]?)\bSora\b\2/gi, 'font:700$1' + NEW)
               .replace(/(['"]?)\bSora\b\1/g, NEW);
  }
  // rule by rule, skipping your call pages (there Sora is a font you chose yourself)
  var CALLPAGE = /\.cpv\b|cp-f-|--cp-font/;
  function FIX(css) {
    return css.replace(/([^{}]*)\{([^{}]*)\}/g, function (all, sel, body) { return CALLPAGE.test(sel + body) ? all : sel + '{' + FIXDECL(body) + '}'; });
  }
  function fixStyle(el) { var t = el.textContent; if (!t || !/\bSora\b/.test(t)) return; var n = FIX(t); if (n !== t) el.textContent = n; }   // only when it changes (no endless rewriting)
  function fixLink(l) { var h = l.getAttribute('href') || '';
    if (/family=Sora:wght@400;600;700;800/.test(h) && !/&family=/.test(h)) return;      // a call page's chosen font
    if (/fonts\.googleapis\.com/.test(h) && /family=Sora/.test(h)) l.setAttribute('href', h.replace(/family=Sora(:[^&]*)?/, URL_NEW)); }
  function fixEl(e) { var st = e.getAttribute && e.getAttribute('style');
    if (!st || !/\bSora\b/.test(st) || CALLPAGE.test(st) || (e.closest && e.closest('.cpv'))) return;
    var n = FIXDECL(st); if (n !== st) e.setAttribute('style', n); }
  function scan(root) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll('style, link[rel="stylesheet"], [style*="Sora"]').forEach(function (n) {
      if (n.tagName === 'STYLE') fixStyle(n); else if (n.tagName === 'LINK') fixLink(n); else fixEl(n); });
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') { fixEl(m.target); return; }
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 3) { if (n.parentNode && n.parentNode.tagName === 'STYLE') fixStyle(n.parentNode); return; }
        if (n.nodeType !== 1) return;
        if (n.tagName === 'STYLE') fixStyle(n); else if (n.tagName === 'LINK') fixLink(n); else { fixEl(n); scan(n); }
      });
    });
  }).observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['style']});
  scan(document);
  function ensureFont() {
    if (document.querySelector('link[href*="Inter+Tight"]')) return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + URL_NEW + '&display=swap';
    (document.head || document.documentElement).appendChild(l);
  }
  document.addEventListener('DOMContentLoaded', function () { document.querySelectorAll('style').forEach(fixStyle); scan(document); ensureFont(); });
})();
/* PalaTrack \u00B7 smooth.js
   One shared file, loaded at the top of every page, that makes the whole tracker feel smoother:
   1. faster loading   - Firebase keeps a copy of your data in the browser, and pages are fetched ahead
                         when you point at a link, so opening them feels instant;
   2. soft transitions - going to another page fades softly instead of flashing white, and the
                         side panel stays still (in browsers that support it; others work as before);
   3. calm interactions - subtle press feedback, clear keyboard focus, dialogs and the page itself
                         appear softly, and the loading spinner only shows when loading actually takes a moment.
   Everything here is low-priority styling (the pages' own styles always win), and people who have turned
   animations off on their device get almost no motion. */
(function () {
  'use strict';
  var calm = false;
  try { calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignore */ }

  // ---------- 2 + 3. styles ----------
  var css = [
    // soft page-to-page transitions (cross-document view transitions)
    '@view-transition { navigation: auto; }',
    '::view-transition-old(root), ::view-transition-new(root) { animation-duration: ' + (calm ? '0.01s' : '0.22s') + '; animation-timing-function: cubic-bezier(.2,.8,.2,1); }',
    // the side panel stays in place while the page changes
    '[data-pt-sidebar] { view-transition-name: pt-sidebar; }',
    '::view-transition-group(pt-sidebar) { animation-duration: 0s; }',
    // the page appears softly once it has loaded; the spinner only shows if loading takes a moment
    // (no @starting-style on #appRoot: during a page-to-page transition Chrome could leave the page invisible)
    '#pageLoader { animation: ptLoaderIn .2s ease .3s both; }',
    '@keyframes ptLoaderIn { from { opacity: 0; } to { opacity: 1; } }',
    // dialogs and pop-ups open softly
    ':where([role="dialog"], [role="menu"], dialog[open]) { transition: opacity .18s ease, translate .18s ease; }',
    '@starting-style { :where([role="dialog"], [role="menu"], dialog[open]) { opacity: 0; translate: 0 6px; } }',
    // subtle press feedback on buttons (uses "scale", so it never disturbs a button's own transform)
    ':where(button, .btn, [role="button"], a.button) { transition-property: scale, background-color, border-color, color, box-shadow, opacity; transition-duration: .15s; }',
    ':where(button, .btn, [role="button"], a.button):not(:disabled):active { scale: .98; }',
    // clear focus for keyboard users (pages that style their own focus keep theirs)
    ':where(a, button, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #5B4BE6; outline-offset: 2px; }',
    // no grey flash when tapping on phones, smooth scrolling to anchors
    'html { -webkit-tap-highlight-color: transparent; }',
    calm ? '' : 'html { scroll-behavior: smooth; }',
    // images keep their shape while loading, so text doesn't jump
    ':where(img) { max-width: 100%; height: auto; }',
    calm ? '*, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }' : ''
  ].join('\n');
  try {
    var st = document.createElement('style'); st.id = 'pt-smooth'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { /* ignore */ }

  // ---------- 1a. Firebase's copy in the browser ----------
  // When a page starts Firebase, the browser copy is switched on right away (before the page reads anything).
  // Only for the current Firebase version, so pages on an older version never conflict with it.
  function patchFirebase(fb) {
    try {
      if (!fb || fb.__ptSmooth || typeof fb.initializeApp !== 'function') return;
      fb.__ptSmooth = true;
      var init = fb.initializeApp;
      fb.initializeApp = function () {
        var app = init.apply(this, arguments);
        try {
          if (String(fb.SDK_VERSION || '').indexOf('10.') === 0 && typeof fb.firestore === 'function' && !window.__ptNoCache) {
            var p = fb.firestore().enablePersistence({ synchronizeTabs: true });
            if (p && p.catch) p.catch(function () { /* another tab or an unsupported browser: it simply reads from the server */ });
          }
        } catch (e) { /* ignore */ }
        return app;
      };
    } catch (e) { /* ignore */ }
  }
  try {
    if (window.firebase) patchFirebase(window.firebase);
    else {
      var fbVal;
      Object.defineProperty(window, 'firebase', {
        configurable: true,
        get: function () { return fbVal; },
        set: function (v) { fbVal = v; patchFirebase(v); }
      });
    }
  } catch (e) { /* ignore */ }

  // ---------- 1b. fetch the next page ahead, when you point at a link ----------
  var fetched = {};
  function prefetch(a) {
    try {
      if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname || /^(mailto|tel|javascript):/i.test(a.href)) return;
      if (!/(\.html$|\/[a-z0-9-]+$|\/$)/i.test(u.pathname)) return;
      var key = u.pathname + u.search; if (fetched[key]) return; fetched[key] = 1;
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = u.pathname + u.search; l.as = 'document';
      document.head.appendChild(l);
    } catch (e) { /* ignore */ }
  }
  var hoverTimer = null;
  document.addEventListener('mouseover', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    clearTimeout(hoverTimer); hoverTimer = setTimeout(function () { prefetch(a); }, 65);
  }, { passive: true });
  document.addEventListener('touchstart', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a) prefetch(a);
  }, { passive: true });

  // ---------- 4. email links that always work ----------
  // A plain "mailto:" link does nothing on computers without an email app set up (most Gmail users),
  // so clicking one opens a small menu: Gmail, Outlook, your email app, or copy the address.
  (function () {
    if (window.__ptMailMenu) return; window.__ptMailMenu = true;
    var mcss = '.pt-mail-menu{position:fixed;z-index:2147483000;min-width:230px;padding:6px;border-radius:14px;background:#fff;color:#16202C;border:1px solid #E3E8F1;box-shadow:0 18px 40px -14px rgba(16,24,40,.35);font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;animation:ptMmIn .14s ease-out}' +
      '@keyframes ptMmIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}' +
      '.pt-mail-menu a,.pt-mail-menu button{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:0;border-radius:10px;background:none;font:600 14px Inter,system-ui,sans-serif;color:inherit;text-decoration:none;cursor:pointer;text-align:left}' +
      '.pt-mail-menu a:hover,.pt-mail-menu button:hover{background:#EEF0FD;color:#3B49C9}' +
      '.pt-mail-menu small{display:block;padding:6px 12px 4px;font-size:12px;color:#6B7689;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.pt-mail-menu i{width:22px;height:22px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;flex-shrink:0;background:#EEF0FD}' +
      'html[data-theme="dark"] .pt-mail-menu{background:#1A2430;color:#EAF0F8;border-color:#2C3A4A} html[data-theme="dark"] .pt-mail-menu i{background:#243042} html[data-theme="dark"] .pt-mail-menu a:hover,html[data-theme="dark"] .pt-mail-menu button:hover{background:#243042;color:#A5B4FC}';
    try { var ms = document.createElement('style'); ms.textContent = mcss; (document.head || document.documentElement).appendChild(ms); } catch (e) { /* ignore */ }
    var menu = null;
    function close() { if (menu) { menu.remove(); menu = null; } }
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href^="mailto:"]');
      if (!a) { if (menu && !(e.target.closest && e.target.closest('.pt-mail-menu'))) close(); return; }
      if (a.hasAttribute('data-pt-direct')) return;                 // a link that should open the email app directly
      e.preventDefault(); close();
      var raw = a.getAttribute('href').slice(7), to = decodeURIComponent(raw.split('?')[0]), params = new URLSearchParams(raw.split('?')[1] || '');
      var subject = params.get('subject') || (/@palatrack\.com$/i.test(to) ? 'Question about PalaTrack' : ''), body = params.get('body') || '';
      var q = encodeURIComponent(to), su = encodeURIComponent(subject), bo = encodeURIComponent(body);
      var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); };
      menu = document.createElement('div'); menu.className = 'pt-mail-menu'; menu.setAttribute('role', 'menu');
      menu.innerHTML = '<small>Email ' + esc(to) + ' with\u2026</small>' +
        '<a role="menuitem" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + q + (su ? '&su=' + su : '') + (bo ? '&body=' + bo : '') + '"><i>\u2709\ufe0f</i>Gmail</a>' +
        '<a role="menuitem" target="_blank" rel="noopener" href="https://outlook.live.com/mail/0/deeplink/compose?to=' + q + (su ? '&subject=' + su : '') + (bo ? '&body=' + bo : '') + '"><i>\ud83d\udce8</i>Outlook</a>' +
        '<a role="menuitem" data-app="1" href="mailto:' + esc(to) + (su || bo ? '?' + [su ? 'subject=' + su : '', bo ? 'body=' + bo : ''].filter(Boolean).join('&') : '') + '"><i>\ud83d\udcbb</i>Your email app</a>' +
        '<button role="menuitem" type="button" data-copy="1"><i>\ud83d\udccb</i>Copy address</button>';
      document.body.appendChild(menu);
      var r = a.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
      var left = Math.min(Math.max(8, r.left), innerWidth - w - 8), top = r.bottom + 8;
      if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 8);
      menu.style.left = left + 'px'; menu.style.top = top + 'px';
      menu.addEventListener('click', function (ev) {
        var c = ev.target.closest('[data-copy]'), app = ev.target.closest('[data-app]');
        if (c) { var done = function () { c.innerHTML = '<i>\u2713</i>Copied!'; setTimeout(close, 900); };
          if (navigator.clipboard) navigator.clipboard.writeText(to).then(done, function () { close(); window.ptDialog.copy('Copy this address:', to); }); else { close(); window.ptDialog.copy('Copy this address:', to); } return; }
        if (app) { ev.preventDefault(); ev.stopPropagation(); location.href = app.getAttribute('href'); setTimeout(close, 300); return; }
        setTimeout(close, 100);
      });
    }, true);
    addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    addEventListener('scroll', close, {passive: true, capture: true});
  })();
  // ---------- 4b. Undo: one way to take back a delete, on every page ----------
  // window.ptUndo.offer(message, undo, {commit}) shows "message \u00B7 Undo" at the bottom and lets Ctrl+Z (Cmd+Z) take it
  // back for 8 seconds. commit (optional) runs when the time is up, for deletes that can only happen later. Leaving the
  // page commits right away. While you're typing in a field, Ctrl+Z keeps undoing your typing.
  (function () {
    if (window.ptUndo) return;
    var ucss = '.pt-undo{position:fixed;left:50%;bottom:24px;z-index:2147483000;transform:translate(-50%,12px);opacity:0;display:flex;align-items:center;gap:14px;' +
      'padding:11px 12px 11px 18px;border-radius:14px;background:#16202C;color:#fff;font:600 14px Inter,system-ui,-apple-system,"Segoe UI",sans-serif;' +
      'box-shadow:0 18px 40px -14px rgba(16,24,40,.55);transition:opacity .2s ease,transform .2s ease;pointer-events:none;max-width:calc(100vw - 32px);}' +
      '.pt-undo.show{opacity:1;transform:translate(-50%,0);pointer-events:auto;}' +
      '.pt-undo button{border:0;border-radius:9px;padding:7px 12px;background:rgba(255,255,255,.12);color:#C7D2FE;font:700 13px inherit;font-family:inherit;cursor:pointer;}' +
      '.pt-undo button:hover{background:rgba(255,255,255,.2);color:#fff;}' +
      '.pt-undo kbd{font:600 11px inherit;font-family:inherit;opacity:.6;margin-left:6px;}' +
      'html[data-theme="dark"] .pt-undo{background:#EAF0F8;color:#16202C;} html[data-theme="dark"] .pt-undo button{background:rgba(22,32,44,.08);color:#3B49C9;}';
    try { var us = document.createElement('style'); us.textContent = ucss; (document.head || document.documentElement).appendChild(us); } catch (e) { return; }
    var cur = null, box = null;
    function hide() { if (box) box.classList.remove('show'); }
    function settle() { if (!cur) return; var c = cur; cur = null; clearTimeout(c.timer); if (c.commit) { try { c.commit(); } catch (e) { console.error(e); } } }
    function run() {
      if (!cur) return; var c = cur; cur = null; clearTimeout(c.timer); hide();
      Promise.resolve().then(c.undo).catch(function (e) { console.error(e); alertBox('Couldn\u2019t undo that. Please try again.'); });
    }
    function alertBox(msg) { ensure(); box.firstChild.textContent = msg; box.lastChild.style.display = 'none'; box.classList.add('show'); setTimeout(hide, 3500); }
    function ensure() {
      if (box && box.isConnected) return;
      box = document.createElement('div'); box.className = 'pt-undo'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
      box.innerHTML = '<span></span><button type="button">Undo<kbd>Ctrl+Z</kbd></button>';
      box.lastChild.addEventListener('click', run); document.body.appendChild(box);
    }
    window.ptUndo = {
      offer: function (msg, undo, opts) {
        settle(); ensure();
        box.firstChild.textContent = msg; box.lastChild.style.display = '';
        if (/Mac|iPhone|iPad/.test(navigator.platform || '')) box.querySelector('kbd').textContent = '\u2318Z';
        box.classList.add('show');
        var c = {undo: undo, commit: opts && opts.commit};
        c.timer = setTimeout(function () { if (cur === c) { hide(); settle(); } }, 8000);
        cur = c;
      },
      run: run
    };
    document.addEventListener('keydown', function (e) {
      if (!cur || e.defaultPrevented || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || String(e.key).toLowerCase() !== 'z') return;
      var a = document.activeElement;
      if (a && (a.isContentEditable || /^(INPUT|TEXTAREA)$/.test(a.tagName)) && String(a.value || a.textContent || '').trim()) return;
      e.preventDefault(); run();
    });
    addEventListener('pagehide', settle);
  })();
  // ---------- 5. looping animations rest while they're off screen ----------
  // A pulsing dot or a shimmer far down the page still costs work on every frame, even when nobody can see it. Each part
  // of the page with a never-ending animation is watched, and its animations pause while it's out of view (they carry
  // on where they were when it scrolls back in). Fixed things (the snow, a loader, a toast) are never paused.
  (function () {
    if (!('IntersectionObserver' in window) || !window.getComputedStyle) return;
    try { var ps = document.createElement('style'); ps.textContent = '.pt-offscreen,.pt-offscreen *,.pt-offscreen *::before,.pt-offscreen *::after{animation-play-state:paused!important;}'; (document.head || document.documentElement).appendChild(ps); } catch (e) { return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { en.target.classList.toggle('pt-offscreen', !en.isIntersecting); });
    }, {rootMargin: '150px 0px'});
    var watched = new WeakSet();
    function zoneOf(el) {
      for (var n = el; n && n !== document.body; n = n.parentElement) {
        var pos = getComputedStyle(n).position; if (pos === 'fixed' || pos === 'sticky') return null;      // on screen whatever the scroll
      }
      var z = el.closest('section,header,footer,article,aside,li,[data-pt-zone]') || el;
      return z === document.body || z === document.documentElement ? null : z;
    }
    // the browser lists the animations that are running: only the never-ending ones are looked at (a handful)
    function scan() {
      if (!document.getAnimations) return;
      var list = document.getAnimations();
      for (var i = 0; i < list.length; i++) {
        var an = list[i], t = an.effect && an.effect.target, timing = an.effect && an.effect.getTiming && an.effect.getTiming();
        if (!t || !timing || timing.iterations !== Infinity || watched.has(t)) continue;
        watched.add(t);
        if (t.closest('#ptXmas,#ptHalloween,dialog,[role="dialog"]')) continue;
        try { var z = zoneOf(t); if (z && !watched.has(z)) { watched.add(z); io.observe(z); } } catch (e) { /* ignore */ }
      }
    }
    function start() {
      scan();
      // parts added later (the app builds most of its page after loading) are checked too, a little after they appear
      var t = null;
      try { new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { (window.requestIdleCallback || setTimeout)(scan); }, 1000); }).observe(document.body, {childList: true, subtree: true}); } catch (e) { /* fine */ }
    }
    if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', function () { setTimeout(start, 300); });
  })();
  // ---------- 6. smooth scrolling: the page's background on its own fixed layer ----------
  // Pages give <body> a soft gradient with "background-attachment: fixed". Browsers repaint such a background on every
  // frame while scrolling (across the whole screen), which makes scrolling lag on big screens. Here the same background
  // goes onto its own fixed layer behind the page: painted once, it stays put while the page slides over it. It looks the
  // same, and follows the light/dark switch.
  (function () {
    var busy = false;
    function apply() {
      var b = document.body; if (!b || busy) return; busy = true;
      try {
        var layer = document.getElementById('ptBgLayer');
        // read the page's own background (without what we set before)
        ['background-image', 'background-color', 'background-attachment'].forEach(function (k) { b.style.removeProperty(k); });
        var cs = getComputedStyle(b);
        if (String(cs.backgroundAttachment).indexOf('fixed') < 0) { if (layer) layer.remove(); return; }
        if (!layer) { layer = document.createElement('div'); layer.id = 'ptBgLayer'; layer.setAttribute('aria-hidden', 'true'); b.insertBefore(layer, b.firstChild); }
        layer.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;contain:strict;transform:translateZ(0);' +
          'background-image:' + cs.backgroundImage + ';background-color:' + cs.backgroundColor + ';background-size:' + cs.backgroundSize +
          ';background-position:' + cs.backgroundPosition + ';background-repeat:' + cs.backgroundRepeat + ';';
        b.style.setProperty('background-image', 'none', 'important');
        b.style.setProperty('background-color', 'transparent', 'important');
        b.style.setProperty('background-attachment', 'scroll', 'important');
      } catch (e) { /* the page keeps its own background */ }
      finally { busy = false; }
    }
    var t = null; function soon() { clearTimeout(t); t = setTimeout(apply, 30); }
    function start() {
      apply();
      // the light/dark switch (and pages that change their look) update the layer
      try {
        var mo = new MutationObserver(soon);
        mo.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'class']});
        mo.observe(document.body, {attributes: true, attributeFilter: ['data-theme', 'class']});
      } catch (e) { /* fine */ }
      addEventListener('load', soon);
      try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', soon); } catch (e) { /* fine */ }
    }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();
})();

// ---------- the "Content writer" menu item gets its icon (a pen with a small sparkle), like the other items ----------
(function () {
  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/><path d="M19 13.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" fill="currentColor" stroke="none"/></svg>';
  function fix() {
    var links = document.querySelectorAll('a[href*="content-writer"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i]; if (!a.closest('.seq-sidebar-nav, nav, aside')) continue;
      var ic = a.querySelector('.icon');
      if (ic && ic.querySelector('svg, img')) continue;                     // it already has one
      if (!ic) {                                                             // match the other items: <span class="icon">\u2026</span> label
        ic = document.createElement('span'); ic.className = 'icon';
        var label = a.querySelector('.pts-label');
        if (!label) { label = document.createElement('span'); label.className = 'pts-label'; while (a.firstChild) label.appendChild(a.firstChild); a.appendChild(label); }
        a.insertBefore(ic, a.firstChild); a.insertBefore(document.createTextNode(' '), ic.nextSibling);
      }
      ic.innerHTML = SVG;
    }
  }
  function start() {
    fix();
    try { var mo = new MutationObserver(function () { fix(); }); mo.observe(document.body, {childList: true, subtree: true}); setTimeout(function () { mo.disconnect(); }, 15000); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// ---------- new accounts: a reminder to confirm their email, on every PalaTrack page, until they do ----------
// For accounts made with email and password after this went live whose email isn't confirmed yet. It stays on screen
// (it can't be closed), offers to send the email again, and disappears by itself as soon as the link has been clicked.
// Google sign-ups and older accounts never see it.
(function () {
  var SINCE = Date.UTC(2026, 10, 26), tries = 0, timer = null;
  function appPage() { return !!document.querySelector('script[src*="sidebar.js"], #sidebar, .seq-sidebar, .seq-sidebar-nav'); }
  function css() {
    if (document.getElementById('ptVerifyCss')) return;
    var st = document.createElement('style'); st.id = 'ptVerifyCss';
    st.textContent =
      '#ptVerify{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483600;font:500 13.5px/1.5 Inter,system-ui,sans-serif;color:#0C0E13;animation:ptVin .45s cubic-bezier(.2,.8,.2,1) both}' +
      '@keyframes ptVin{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}' +
      '#ptVerify .pv-full{width:min(640px,calc(100vw - 28px));display:flex;align-items:center;gap:14px;padding:14px 14px 14px 16px;background:#fff;border:1px solid #E8E6E1;border-radius:16px;' +
        'box-shadow:0 1px 2px rgba(12,14,19,.05),0 24px 48px -20px rgba(12,14,19,.28);position:relative;overflow:hidden}' +
      '#ptVerify .pv-full::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:#3730B3}' +
      '#ptVerify .ic{flex-shrink:0;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#EEEDFB;color:#3730B3}' +
      '#ptVerify .tx{flex:1;min-width:0} #ptVerify .tx b{display:block;font:650 14.5px/1.3 "Inter Tight",Inter,sans-serif;letter-spacing:-.01em;margin-bottom:2px} #ptVerify .tx span{color:#5B6170} #ptVerify .tx strong{color:#0C0E13;font-weight:600}' +
      '#ptVerify .pv-acts{display:flex;align-items:center;gap:8px;flex-shrink:0}' +
      '#ptVerify .pv-acts button{border-radius:10px;padding:9px 14px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}' +
      '#ptVerify .again{background:#fff;color:#0C0E13;border:1px solid #E8E6E1} #ptVerify .again:hover{border-color:#C9C6EE;color:#3730B3}' +
      '#ptVerify .done{background:#3730B3;color:#fff;border:1px solid #3730B3} #ptVerify .done:hover{background:#2A2494}' +
      '#ptVerify button:disabled{opacity:.55;cursor:default}' +
      '#ptVerify .min{width:32px;height:32px;padding:0 !important;display:flex;align-items:center;justify-content:center;background:none;border:0;color:#8B909C} #ptVerify .min:hover{background:#F3F2EF;color:#0C0E13}' +
      '#ptVerify .pv-mini{display:none;align-items:center;gap:10px;border:1px solid #E8E6E1;background:#fff;border-radius:999px;padding:9px 16px 9px 12px;cursor:pointer;font:600 13px Inter,system-ui,sans-serif;color:#0C0E13;' +
        'box-shadow:0 1px 2px rgba(12,14,19,.05),0 14px 30px -14px rgba(12,14,19,.3);transition:border-color .15s}' +
      '#ptVerify .pv-mini:hover{border-color:#C9C6EE} #ptVerify .pv-mini i{width:8px;height:8px;border-radius:50%;background:#3730B3;box-shadow:0 0 0 4px rgba(55,48,179,.14);animation:ptVdot 2s ease-in-out infinite}' +
      '#ptVerify .pv-mini em{font-style:normal;color:#3730B3}' +
      '@keyframes ptVdot{50%{box-shadow:0 0 0 7px rgba(55,48,179,.05)}}' +
      '#ptVerify.is-min .pv-full{display:none} #ptVerify.is-min .pv-mini{display:inline-flex}' +
      '#ptVerify.ok .pv-full::before{background:#16A34A} #ptVerify.ok .ic{background:#E7F7EE;color:#0F7A45}' +
      'html[data-theme="dark"] #ptVerify{color:#EDEDEF} html[data-theme="dark"] #ptVerify .pv-full,html[data-theme="dark"] #ptVerify .pv-mini{background:#141416;border-color:#2C2C30;color:#EDEDEF;box-shadow:0 24px 48px -20px rgba(0,0,0,.7)}' +
      'html[data-theme="dark"] #ptVerify .ic{background:rgba(124,116,230,.18);color:#C9C5F7} html[data-theme="dark"] #ptVerify .tx span{color:#A1A1AA} html[data-theme="dark"] #ptVerify .tx strong{color:#EDEDEF}' +
      'html[data-theme="dark"] #ptVerify .again{background:transparent;color:#EDEDEF;border-color:#2C2C30} html[data-theme="dark"] #ptVerify .min:hover{background:#1E1E21;color:#EDEDEF} html[data-theme="dark"] #ptVerify .pv-mini em{color:#B9B3F5}' +
      '@media (max-width:640px){#ptVerify{bottom:12px} #ptVerify .pv-full{flex-wrap:wrap} #ptVerify .tx{flex-basis:calc(100% - 100px)} #ptVerify .pv-acts{flex-basis:100%} #ptVerify .pv-acts .again,#ptVerify .pv-acts .done{flex:1}}' +
      '@media (prefers-reduced-motion:reduce){#ptVerify,#ptVerify .pv-mini i{animation:none}}';
    document.head.appendChild(st);
  }
  // The box waits its turn: first the welcome, the tour of the side panel and the Christmas intro,
  // then (once the screen has been calm for a moment) the request to confirm the email address.
  var welcomed = false, quiet = 0, waiting = null;
  window.addEventListener('pt-welcome-dismissed', function () { welcomed = true; });
  function vis(id) { var e = document.getElementById(id); return !!(e && e.offsetParent !== null && getComputedStyle(e).display !== 'none'); }
  function busy() {
    if (document.querySelector('#ptTour, #ptUnOv, .xc-ov, .xi-hatfly, .welcome-overlay.open')) return true;
    if (vis('onboardingOverlay')) return true;
    if (/home\.html$|\/$/.test(location.pathname)) {
      if (!window.ptHomeChecked && document.getElementById('welcomeOverlay') && performance.now() < 15000) return true;   // still deciding on the welcome
      if (window.ptWelcomePending && !welcomed) return true;                       // the welcome or the tour is on its way
      if (welcomed && window.ptChristmasIntro && window.ptChristmasIntro.pending && window.ptChristmasIntro.pending()) return true;
    }
    return false;
  }
  function show(u) {
    if (document.getElementById('ptVerify') || waiting) return;
    quiet = 0;
    waiting = setInterval(function () {
      quiet = busy() ? 0 : quiet + 1;
      if (quiet >= 6 && performance.now() > 3000) { clearInterval(waiting); waiting = null; reallyShow(u); }   // 3 calm seconds in a row
    }, 500);
  }
  function reallyShow(u) {
    if (document.getElementById('ptVerify') || u.emailVerified) return;
    css();
    var bar = document.createElement('div'); bar.id = 'ptVerify'; bar.setAttribute('role', 'status');
    var MAIL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>';
    bar.innerHTML = '<div class="pv-full"><div class="ic" aria-hidden="true">' + MAIL + '</div><div class="tx"><b>Confirm your email address</b><span>We sent a link to <strong></strong>. Click it to confirm your account.</span></div>' +
      '<div class="pv-acts"><button type="button" class="again">Send again</button><button type="button" class="done">I’ve confirmed</button>' +
      '<button type="button" class="min" aria-label="Minimise" title="Minimise"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 12h12"/></svg></button></div></div>' +
      '<button type="button" class="pv-mini" aria-label="Confirm your email address: open"><i aria-hidden="true"></i>Confirm your email <em>Open</em></button>';
    bar.querySelector('strong').textContent = u.email || 'your email';
    // it can be made small, but never closed: it stays until the address is confirmed
    var MINK = 'ptVerifyMin';
    function setMin(on) { bar.classList.toggle('is-min', on); try { on ? sessionStorage.setItem(MINK, '1') : sessionStorage.removeItem(MINK); } catch (e) {} }
    try { if (sessionStorage.getItem(MINK)) bar.classList.add('is-min'); } catch (e) {}
    bar.querySelector('.min').onclick = function () { setMin(true); };
    bar.querySelector('.pv-mini').onclick = function () { setMin(false); };
    document.body.appendChild(bar);
    var say = function (t) { bar.querySelector('.tx span').textContent = t; };
    bar.querySelector('.again').onclick = function (e) { var b = e.currentTarget; b.disabled = true;
      u.sendEmailVerification().then(function () { say('A new link is on its way to ' + (u.email || 'your inbox') + '. Check your spam folder too.'); },
        function () { say('We just sent one. Please wait a minute before asking again.'); });
      setTimeout(function () { b.disabled = false; }, 45000); };
    bar.querySelector('.done').onclick = function () { check(u, true); };
    clearInterval(timer); timer = setInterval(function () { check(u, false); }, 8000);   // goes away by itself once confirmed
  }
  function check(u, asked) {
    u.reload().then(function () {
      var bar = document.getElementById('ptVerify'); if (!bar) return;
      if (u.emailVerified) {
        clearInterval(timer); u.getIdToken(true).catch(function () {});
        bar.className = 'ok'; bar.querySelector('.tx').innerHTML = '<b>Email confirmed. Thank you!</b><span>Your account is all set.</span>';
        bar.querySelector('.ic').innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
        bar.querySelectorAll('.pv-acts').forEach(function (b) { b.remove(); });
        try { sessionStorage.removeItem('ptVerifyMin'); } catch (e) {}
        setTimeout(function () { bar.remove(); }, 2600);
      } else if (asked) { bar.querySelector('.tx span').textContent = 'Not confirmed yet. Click the link in the email first (it can take a minute to arrive).'; }
    }, function () { /* offline for a moment */ });
  }
  function start() {
    if (/verify-email\.html|signup\.html|login\.html|auth-action\.html/.test(location.pathname) || !appPage()) return;
    (function wait() {
      var fb = window.firebase, inst = null;
      try { if (fb && fb.apps && fb.apps.length && fb.auth) inst = fb.auth(); } catch (e) { inst = null; }
      if (!inst) { if (++tries < 120) setTimeout(wait, 250); return; }
      inst.onAuthStateChanged(function (u) {
        if (!u || u.emailVerified) { clearInterval(waiting); waiting = null; var b = document.getElementById('ptVerify'); if (b) b.remove(); return; }
        var viaPassword = (u.providerData || []).some(function (p) { return p && p.providerId === 'password'; });
        var made = Date.parse((u.metadata && u.metadata.creationTime) || '') || 0;
        if (viaPassword && made >= SINCE) show(u);
      });
    })();
  }
  // the page is read fully first (the menu's script comes after this one: checking too early skipped everything before)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// ---------- a page never stays blank ----------
// The loader is gone, but neither the page nor the sign-in screen is showing (or the page is stuck invisible):
// first make it visible; if there's truly nothing on screen for 2 seconds, load the page again once,
// which is what pressing Enter in the address bar did.
(function () {
  function shown(e) { if (!e) return false; var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden'; }
  var blank = 0, ticks = 0;
  function tick() {
    var loader = document.getElementById('pageLoader'), app = document.getElementById('appRoot'), login = document.getElementById('loginScreen');
    if (!loader || !app || ++ticks > 60) return;                                  // only app pages, for the first 30 seconds
    if (shown(app) && parseFloat(getComputedStyle(app).opacity) < 0.05) { app.style.animation = 'none'; app.style.opacity = '1'; }
    var nothing = !shown(loader) && !shown(app) && !shown(login);
    blank = nothing ? blank + 1 : 0;
    if (blank >= 4) {
      var key = 'ptBlankReload:' + location.pathname, last = 0;
      try { last = +sessionStorage.getItem(key) || 0; } catch (e) {}
      if (Date.now() - last > 30000) {
        try { sessionStorage.setItem(key, String(Date.now())); sessionStorage.removeItem('ptJustLoggedIn'); } catch (e) {}
        location.reload(); return;
      }
    }
    setTimeout(tick, 500);
  }
  function go() { setTimeout(tick, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

// ---------- account emails in PalaTrack's own design ----------
// Every page that asks Firebase for a password reset or an email confirmation gets PalaTrack's designed email
// (sent by the sendAccountEmail function) instead of Firebase's plain one. If that fails for any reason, Firebase's
// own email goes out, so nobody is ever left without one.
(function () {
  var FN = 'https://us-central1-lead-tracker-c5c3a.cloudfunctions.net/sendAccountEmail', tries = 0;
  // if the designed email can't be sent, a small note says exactly why (Firebase's plain email still goes out)
  function why(msg) {
    try { console.warn('PalaTrack email:', msg);
      var n = document.createElement('div'); n.setAttribute('role', 'status');
      n.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;max-width:min(560px,92vw);padding:10px 14px;border-radius:12px;background:#1E1B4B;color:#fff;font:500 12.5px/1.45 Inter,system-ui,sans-serif;box-shadow:0 12px 30px -12px rgba(0,0,0,.5)';
      n.textContent = 'Sent with Firebase\u2019s standard email instead (reason: ' + msg + ')'; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 12000); } catch (e) { /* ignore */ }
  }
  function call(data, token) {
    var h = {'Content-Type': 'application/json'}; if (token) h.Authorization = 'Bearer ' + token;
    return fetch(FN, {method: 'POST', headers: h, body: JSON.stringify({data: data})})
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) { /* not JSON */ }
        if (!r.ok || !(j && j.result && j.result.ok)) throw new Error('HTTP ' + r.status + (j && j.error ? ' ' + (j.error.status || '') + ' ' + (j.error.message || '') : ' ' + t.slice(0, 120)));
      }); }, function (e) { throw new Error('could not reach the server: ' + (e && e.message || e)); })
      .catch(function (e) { why(String(e && e.message || e)); throw e; });
  }
  (function wait() {
    // Firebase doesn't expose its Auth class, so the hook goes on the sign-in object the page itself uses
    var fb = window.firebase, inst = null;
    try { if (fb && fb.auth && fb.apps && fb.apps.length) inst = fb.auth(); } catch (e) { inst = null; }
    if (!inst) { if (++tries < 240) setTimeout(wait, 250); return; }
    var A = Object.getPrototypeOf(inst);
    if (A.__ptMail) return; A.__ptMail = true;
    var reset = A.sendPasswordResetEmail;
    if (reset) A.sendPasswordResetEmail = function (email, settings) { var self = this;
      return call({kind: 'reset', email: email}).catch(function () { return reset.call(self, email, settings); }); };
    // the confirmation email: attached to the signed-in user itself (Firebase has no shared User class to hook into)
    function patchUser(u) {
      var P = u && Object.getPrototypeOf(u); if (!P || P.__ptMail || typeof P.sendEmailVerification !== 'function') return;
      P.__ptMail = true; var verify = P.sendEmailVerification;
      P.sendEmailVerification = function (settings) { var me = this;
        return me.getIdToken().then(function (t) { return call({kind: 'verify'}, t); }).catch(function () { return verify.call(me, settings); }); };
    }
    // invitations from the Team page: PalaTrack's designed invite instead of Firebase's plain sign-in email
    var invite = A.sendSignInLinkToEmail;
    if (invite) A.sendSignInLinkToEmail = function (email, settings) { var self = this, u = self.currentUser;
      if (!u || !settings || !settings.url) return invite.call(self, email, settings);
      return u.getIdToken().then(function (t) { return call({kind: 'invite', email: email, continueUrl: settings.url}, t); })
        .catch(function () { return invite.call(self, email, settings); }); };
    var create = A.createUserWithEmailAndPassword;                       // right after a new account is made
    if (create) A.createUserWithEmailAndPassword = function () {
      return create.apply(this, arguments).then(function (cred) { if (cred && cred.user) patchUser(cred.user); return cred; }); };
    var n = 0, iv = setInterval(function () {                             // and whoever is signed in on this page
      try { if (fb.apps && fb.apps.length && fb.auth().currentUser) { patchUser(fb.auth().currentUser); clearInterval(iv); } } catch (e) { /* not ready */ }
      if (++n > 120) clearInterval(iv);
    }, 250);
  })();
})();

// ---------- sign-in: say exactly what's wrong (the email or the password) ----------
// Firebase gives one combined error; when a sign-in fails, PalaTrack asks the checkSignInEmail function whether an
// account exists for the email and how it signs in, then shows the exact reason in the sign-in screen's message spot.
(function () {
  var FN = 'https://us-central1-lead-tracker-c5c3a.cloudfunctions.net/checkSignInEmail', tries = 0;
  var M = {
    en: {noAccount: 'There\u2019s no PalaTrack account with this email address. Check it for typos, or create an account.',
      badPassword: 'That password is incorrect. Try again, or use \u201cForgot password?\u201d to choose a new one.',
      google: 'This account signs in with Google. Use \u201cSign in with Google\u201d instead of a password.',
      badEmail: 'That doesn\u2019t look like a valid email address. Check it and try again.',
      tooMany: 'Too many attempts. Please wait a few minutes, or use \u201cForgot password?\u201d.',
      disabled: 'This account has been switched off. Contact info@palatrack.com for help.',
      offline: 'No internet connection. Check your connection and try again.'},
    nl: {noAccount: 'Er bestaat geen PalaTrack-account met dit e-mailadres. Controleer het op typfouten, of maak een account aan.',
      badPassword: 'Dat wachtwoord klopt niet. Probeer het opnieuw, of gebruik \u201cWachtwoord vergeten?\u201d om een nieuw te kiezen.',
      google: 'Dit account meldt zich aan met Google. Gebruik \u201cAanmelden met Google\u201d in plaats van een wachtwoord.',
      badEmail: 'Dat lijkt geen geldig e-mailadres. Controleer het en probeer opnieuw.',
      tooMany: 'Te veel pogingen. Wacht enkele minuten, of gebruik \u201cWachtwoord vergeten?\u201d.',
      disabled: 'Dit account is uitgeschakeld. Neem contact op via info@palatrack.com.',
      offline: 'Geen internetverbinding. Controleer je verbinding en probeer opnieuw.'}
  };
  function msg(k) { var l = ''; try { l = (localStorage.getItem('preferredLanguage') || document.documentElement.lang || 'en').slice(0, 2).toLowerCase(); } catch (e) { /* ignore */ }
    return (M[l] || M.en)[k]; }
  // The exact message is ready BEFORE the page reacts to the failed sign-in. The moment the page writes its own general
  // message, it's swapped for the exact one in the same instant (before the screen is drawn), so the general one never shows.
  var pending = '', until = 0;
  function put() { var el = document.getElementById('loginError');
    if (!el || !pending || Date.now() > until) return;
    if (el.textContent !== pending) el.textContent = pending; el.classList.add('show'); el.style.display = ''; }
  try { new MutationObserver(function () { if (pending && Date.now() <= until) put(); })
    .observe(document.documentElement, {childList: true, subtree: true, characterData: true}); } catch (e) { /* old browser: the timers below still do it */ }
  function show(text) { pending = text; until = Date.now() + 1500; Promise.resolve().then(put); setTimeout(put, 0); setTimeout(put, 60); }
  function why(email, err) {
    var c = String(err && err.code || '');
    if (c === 'auth/invalid-email') return Promise.resolve('badEmail');
    if (c === 'auth/user-not-found') return Promise.resolve('noAccount');
    if (c === 'auth/wrong-password') return Promise.resolve('badPassword');
    if (c === 'auth/too-many-requests') return Promise.resolve('tooMany');
    if (c === 'auth/user-disabled') return Promise.resolve('disabled');
    if (c === 'auth/network-request-failed') return Promise.resolve('offline');
    if (!/invalid-credential|invalid-login-credentials|internal-error/.test(c)) return Promise.resolve('');
    return fetch(FN, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({data: {email: String(email || '')}})})
      .then(function (r) { return r.json(); }).then(function (j) { var d = j && j.result || {};
        if (d.valid === false) return 'badEmail';
        if (d.limited) return '';
        if (d.exists === false) return 'noAccount';
        if (d.disabled) return 'disabled';
        if (d.google && !d.password) return 'google';
        return d.exists ? 'badPassword' : ''; }, function () { return ''; });
  }
  (function wait() {
    var fb = window.firebase, inst = null;
    try { if (fb && fb.auth && fb.apps && fb.apps.length) inst = fb.auth(); } catch (e) { inst = null; }
    if (!inst) { if (++tries < 240) setTimeout(wait, 250); return; }
    var A = Object.getPrototypeOf(inst); if (A.__ptSignIn) return; A.__ptSignIn = true;
    var signIn = A.signInWithEmailAndPassword; if (!signIn) return;
    A.signInWithEmailAndPassword = function (email) {
      return signIn.apply(this, arguments).catch(function (err) {
        // first find out exactly what's wrong (the button keeps saying "Signing in" for that moment), then let the page react
        return why(email, err).then(function (k) { if (k) show(msg(k)); else pending = ''; throw err; });
      });
    };
  })();
})();


/* ---------- timer sounds: the sound you pick plays on the Timer page and in the "Time's up" bell on every page ----------
   All made in the browser (Web Audio), nothing to download. Your choice and volume are kept in this browser
   (ptTimerSound / ptTimerVol) and in your account, so every PalaTrack page uses the same sound. */
(function () {
  if (window.ptSounds) return;
  var KEY = 'ptTimerSound', VKEY = 'ptTimerVol';
  function env(a, g, at, peak, attack, len) { g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len); }
  function tone(a, out, type, f, at, len, peak, attack) { var o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(out); env(a, g, at, peak, attack || 0.01, len); o.start(at); o.stop(at + len + 0.05); return o; }
  // a struck bell: a few slightly out-of-tune partials that fade at different speeds
  function bell(a, out, f, at, len, v) { [[1, 1], [2.01, .45], [2.76, .3], [4.07, .16], [5.4, .08]].forEach(function (p, i) { tone(a, out, 'sine', f * p[0], at, len / (1 + i * .55), v * p[1], 0.004); }); }
  var LIST = [
    {id: 'chime', name: 'Bright chime', desc: 'Rising and cheerful', every: 2600, play: function (a, o, t) {
      [[784, 0], [988, .14], [1175, .28], [988, .42], [1319, .56], [1175, .78]].forEach(function (n) { for (var r = 0; r < 2; r++) { tone(a, o, 'sine', n[0], t + r + n[1], .32, .32); tone(a, o, 'triangle', n[0] * 2, t + r + n[1], .25, .05); } }); }},
    {id: 'bells', name: 'Soft bells', desc: 'Warm and gentle', every: 3400, play: function (a, o, t) {
      [[659, 0], [784, .45], [988, .9], [784, 1.6]].forEach(function (n) { bell(a, o, n[0], t + n[1], 2.2, .22); }); }},
    {id: 'marimba', name: 'Marimba', desc: 'Wooden and playful', every: 2200, play: function (a, o, t) {
      [[523, 0], [659, .13], [784, .26], [1047, .39], [784, .6], [1047, .73]].forEach(function (n) { tone(a, o, 'sine', n[0], t + n[1], .35, .42, .003); tone(a, o, 'sine', n[0] * 4, t + n[1], .06, .09, .002); }); }},
    {id: 'digital', name: 'Digital', desc: 'The classic beep-beep', every: 1800, play: function (a, o, t) {
      for (var r = 0; r < 2; r++) for (var i = 0; i < 4; i++) tone(a, o, 'square', 2000, t + r * .8 + i * .11, .07, .07, .003); }},
    {id: 'bowl', name: 'Singing bowl', desc: 'Calm, long and deep', every: 5200, play: function (a, o, t) {
      bell(a, o, 220, t, 4.6, .3); bell(a, o, 330.5, t + .02, 3.8, .12); }},
    {id: 'harp', name: 'Harp', desc: 'A soft rising sweep', every: 3000, play: function (a, o, t) {
      [392, 494, 587, 698, 784, 988, 1175, 1397].forEach(function (f, i) { tone(a, o, 'triangle', f, t + i * .07, 1.1, .2, .004); tone(a, o, 'sine', f * 2, t + i * .07, .6, .04, .004); }); }},
    {id: 'alarm', name: 'Wake up', desc: 'Loud and hard to miss', every: 1400, play: function (a, o, t) {
      for (var i = 0; i < 4; i++) { tone(a, o, 'sawtooth', i % 2 ? 880 : 1175, t + i * .16, .13, .12, .004); } }},
    {id: 'none', name: 'No sound', desc: 'Only the window and notification', every: 0, play: function () {}}
  ];
  function get() { try { var v = localStorage.getItem(KEY); return LIST.some(function (x) { return x.id === v; }) ? v : 'chime'; } catch (e) { return 'chime'; } }
  function vol() { try { var v = parseFloat(localStorage.getItem(VKEY)); return isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8; } catch (e) { return 0.8; } }
  var ctx = null;
  function audio() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* ignore */ } } return ctx; }
  // plays a sound once (id: a sound, or your choice); returns false when the browser doesn't allow sound yet
  function play(id, a, v) {
    a = a || audio(); if (!a || a.state !== 'running') return false;
    var s = LIST.filter(function (x) { return x.id === (id || get()); })[0] || LIST[0], out = a.createGain();
    out.gain.value = (v == null ? vol() : v) * 1.1; out.connect(a.destination); s.play(a, out, a.currentTime + .03);
    setTimeout(function () { try { out.disconnect(); } catch (e) { /* ignore */ } }, 7000); return true;
  }
  window.ptSounds = {list: LIST, get: get, vol: vol, play: play, audio: audio,
    set: function (id, v) { try { if (id) localStorage.setItem(KEY, id); if (v != null) localStorage.setItem(VKEY, String(v)); } catch (e) { /* ignore */ } },
    every: function (id) { var s = LIST.filter(function (x) { return x.id === (id || get()); })[0]; return s ? s.every : 2600; }};
})();

/* ---------- the timer bell: your PalaTrack timer rings on every PalaTrack page, not only on the Timer page ----------
   The Timer page rings by itself. On any other PalaTrack page this rings when the time is up: the same chime, a
   "Time's up" window (Stop, +5 min, Open timer) and a desktop notification. Only one page rings (a shared mark in the
   browser). The finished session is noted in the browser, and the Timer page saves it to your account when it opens. */
(function () {
  if (window.__ptBell) return; window.__ptBell = 1;
  // ---- the "Time's up" desktop notification, in PalaTrack's design (used by the Timer page too) ----
  // Windows draws the frame; we choose the icon (your PalaTrack logo), the words and a branded picture inside it.
  function fmtDur(sec) { sec = Math.max(0, Math.round(sec || 0)); var h = Math.floor(sec / 3600), m = Math.round(sec % 3600 / 60); if (m === 60) { h++; m = 0; } return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : Math.max(1, m) + ' min'; }
  function noticeArt(label, sec) {
    try {
      var W = 728, H = 364, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2F3BB8'); g.addColorStop(1, '#6D3BDB'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(255,255,255,.06)'; for (var i = 0; i < W; i += 28) for (var j = 0; j < H; j += 28) { x.beginPath(); x.arc(i + 14, j + 14, 1.4, 0, 7); x.fill(); }   // fine dot grid
      // the finished ring, with a check in the middle
      var cx = W - 120, cy = H / 2, r = 74;
      x.lineWidth = 14; x.strokeStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5); x.stroke();
      x.lineWidth = 12; x.beginPath(); x.moveTo(cx - 30, cy + 2); x.lineTo(cx - 8, cy + 24); x.lineTo(cx + 32, cy - 22); x.stroke();
      var F = '"Inter Tight", Inter, "Segoe UI", system-ui, sans-serif';
      x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '700 20px ' + F; x.fillText('PALATRACK · FOCUS SESSION', 48, 78);
      x.fillStyle = '#ffffff'; x.font = '800 58px ' + F; x.fillText('Time’s up', 48, 150);
      // what you worked on (shortened to fit)
      var t = String(label || 'Focus session'); x.font = '600 28px ' + F;
      if (x.measureText(t).width > W - 300) { var base = t; var n = base.length; while (n > 1 && x.measureText(base.slice(0, n).trim() + '…').width > W - 300) n--; t = base.slice(0, n).trim() + '…'; }
      x.fillStyle = 'rgba(255,255,255,.92)'; x.fillText(t, 48, 202);
      // the duration as a pill
      var d = fmtDur(sec) + ' of focus done'; x.font = '700 22px ' + F; var pw = x.measureText(d).width + 40;
      x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); if (x.roundRect) x.roundRect(48, 238, pw, 46, 23); else x.rect(48, 238, pw, 46); x.fill();
      x.fillStyle = '#ffffff'; x.fillText(d, 68, 269);
      return c.toDataURL('image/png');
    } catch (e) { return ''; }
  }
  window.ptTimeUpNotice = function (label, sec, onClick) {
    try {
      if (!window.Notification || Notification.permission !== 'granted') return null;
      var opts = {body: (label ? '“' + label + '” · ' : '') + fmtDur(sec) + ' of focus done. Click to log what you did.',
        icon: 'favicon-192x192.png', badge: 'favicon-96x96.png', tag: 'pt-timer', renotify: true, requireInteraction: true};
      var art = noticeArt(label, sec); if (art) opts.image = art;
      var n = new Notification('⏰ Time’s up', opts);
      n.onclick = function () { window.focus(); if (onClick) onClick(); n.close(); };
      return n;
    } catch (e) { return null; }
  };
  if (/\/timer(\.html)?$/i.test(location.pathname)) return;             // the Timer page rings itself
  var KEY = 'ptTimerState', RUNG = 'ptTimerRung';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }
  function running(s) { return !!(s && s.mode === 'timer' && s.endAt); }
  // the sound: Chrome only allows it on a page you've clicked or typed on, so it's made ready at your first click
  var actx = null, ringT = null, timer = 0, open = null, deferred = false;
  function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
    if (actx && actx.state === 'suspended') { try { actx.resume(); } catch (e) { /* ignore */ } } return actx; }
  function prime() { if (running(load()) || open) audio(); if (open && !ringT) ring(); }
  ['pointerdown', 'keydown'].forEach(function (t) { addEventListener(t, prime, {capture: true, passive: true}); });
  function note(a, f, at, len, vol) {
    var o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), g2 = a.createGain(); g2.gain.value = 0.18;
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(a.destination);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.start(at); o2.start(at); o.stop(at + len + 0.05); o2.stop(at + len + 0.05);
  }
  function chime() { var a = audio(); if (!a || a.state !== 'running') return false; return window.ptSounds ? window.ptSounds.play(null, a) : false; }
  function ring() { stopRing(); var every = window.ptSounds ? window.ptSounds.every() : 2600; if (!every) return; if (chime()) ringT = setInterval(chime, every); }
  function stopRing() { clearInterval(ringT); ringT = null; }
  function schedule() {
    clearTimeout(timer); deferred = false; var s = load(); if (!running(s)) return;
    timer = setTimeout(fire, Math.max(0, Math.min(s.endAt - Date.now(), 2147000000)));   // one timer, not a repeating one: on time in a background tab too
  }
  function fire() {
    var s = load(); if (!running(s)) return;
    if (Date.now() < s.endAt - 300) { schedule(); return; }
    if (localStorage.getItem(RUNG) === String(s.endAt)) return;          // another page already rang for this timer
    // the Timer page is on screen in another tab: it rings there (this page only steps in if it hasn't after 3 seconds)
    if (!deferred && Date.now() - (Number(localStorage.getItem('ptTimerPageAt')) || 0) < 3500) { deferred = true; clearTimeout(timer); timer = setTimeout(fire, 3000); return; }
    try { localStorage.setItem(RUNG, String(s.endAt)); } catch (e) { /* ignore */ }
    var p = {sec: s.total, label: s.label || '', taskId: s.taskId || '', startedAt: s.startedAt || (s.endAt - s.total * 1000), endedAt: s.endAt, id: 'b' + s.endAt};
    s.pending = (s.pending || []).concat([p]).slice(-20); s.endAt = null; s.left = 0; save(s);
    if (Date.now() - p.endedAt > 120000) return;                         // ended a while ago (you weren't on PalaTrack): only noted, no ringing now
    try { window.postMessage({source: 'palatrack-page', type: 'PT_TIMER_RANG', data: {endAt: p.endedAt}, requestId: 'bell' + p.endedAt}, location.origin); } catch (e) { /* ignore */ }
    show(s, p);
  }
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? h + 'h' + (m ? ' ' + m + 'm' : '') : m + ' min'; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  var title0 = '', flashT = 0;
  function show(s, p) {
    if (open) open.remove();
    if (!document.getElementById('ptBellCss')) { var st = document.createElement('style'); st.id = 'ptBellCss';
      st.textContent = '#ptBell{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,18,35,.45);font-family:Inter,system-ui,sans-serif;animation:ptbIn .18s ease;}'
        + '@keyframes ptbIn{from{opacity:0}to{opacity:1}}'
        + '#ptBell .b{width:min(420px,100%);background:#fff;border-radius:22px;padding:28px 26px 22px;text-align:center;box-shadow:0 30px 70px -20px rgba(20,22,60,.55);color:#16202C;}'
        + '#ptBell .i{font-size:42px;line-height:1;margin-bottom:10px;display:inline-block;animation:ptbShake 1.3s ease-in-out infinite;transform-origin:50% 20%;}'
        + '@keyframes ptbShake{0%,60%,100%{transform:rotate(0)}10%,30%,50%{transform:rotate(-12deg)}20%,40%{transform:rotate(12deg)}}'
        + '#ptBell h2{margin:0 0 6px;font:700 24px "Inter Tight",Inter,system-ui,sans-serif;letter-spacing:-.02em;color:#16202C;}'
        + '#ptBell p{margin:0 0 16px;color:#5B6576;font-size:14.5px;line-height:1.5;}'
        + '#ptBell textarea{width:100%;box-sizing:border-box;min-height:64px;resize:vertical;border:1px solid #E3E7EF;border-radius:12px;padding:10px 12px;font:500 14px Inter,system-ui,sans-serif;color:#16202C;background:#F8FAFC;margin:0 0 14px;outline:none;}'
        + '#ptBell textarea:focus{border-color:#A5B4FC;background:#fff;}'
        + '#ptBell .row{display:flex;gap:8px;} #ptBell button{flex:1;height:44px;border-radius:12px;border:1px solid #E3E7EF;background:#fff;font:700 14px Inter,system-ui,sans-serif;color:#16202C;cursor:pointer;}'
        + '#ptBell button.go{border:0;color:#fff;background:linear-gradient(135deg,#3B49C9,#6D3BDB);box-shadow:0 12px 24px -12px rgba(91,63,214,.8);}'
        + '#ptBell .snd{margin:10px 0 0;font-size:12.5px;color:#7A8496;}';
      document.head.appendChild(st); }
    open = document.createElement('div'); open.id = 'ptBell'; open.setAttribute('role', 'alertdialog'); open.setAttribute('aria-label', 'Time’s up');
    open.innerHTML = '<div class="b"><div class="i">⏰</div><h2>Time’s up</h2><p>' + (p.label ? '“' + esc(p.label) + '” · ' : '') + esc(fmt(p.sec)) + ' of focus done. Nice work.</p>'
      + '<textarea placeholder="What did you get done? (optional)" maxlength="2000"></textarea>'
      + '<div class="row"><button type="button" class="go" data-a="stop">Stop</button><button type="button" data-a="snooze">+5 min</button><button type="button" data-a="timer">Open timer</button></div>'
      + '<div class="snd" hidden>Click anywhere to hear the alarm.</div></div>';
    document.body.appendChild(open);
    ring(); if (!ringT && (!window.ptSounds || window.ptSounds.every())) open.querySelector('.snd').hidden = false;      // no click on this page yet: Chrome keeps it silent until you click
    window.ptTimeUpNotice(p.label, p.sec);
    title0 = document.title; var on = false; clearInterval(flashT); flashT = setInterval(function () { on = !on; document.title = on ? '⏰ Time’s up' : title0; }, 1000);
    open.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) { if (!ringT) ring(); return; }
      var did = open.querySelector('textarea').value.trim(), s2 = load() || {};
      (s2.pending || []).forEach(function (x) { if (x.id === p.id && did) x.note = did.slice(0, 2000); });
      if (b.dataset.a === 'snooze') { var now = Date.now(); s2.total = 300; s2.left = 300; s2.startedAt = now; s2.endAt = now + 300000; }
      else { s2.left = s2.total; s2.startedAt = null; }
      save(s2); close();
      // the toolbar timer in the extension follows (+5 min, or stopped)
      try { window.postMessage({source: 'palatrack-page', type: 'PT_TIMER', data: {mode: 'timer', until: s2.endAt || 0, startAt: 0, label: s2.label || ''}, requestId: 'bellT' + Date.now()}, location.origin); } catch (er) { /* ignore */ }
      if (b.dataset.a === 'snooze') schedule();
      if (b.dataset.a === 'timer') location.href = 'timer.html';
    });
  }
  function close() { stopRing(); clearInterval(flashT); if (title0) document.title = title0; if (open) open.remove(); open = null; }
  addEventListener('storage', function (e) { if (e.key === KEY) { var s = load(); if (open && running(s)) close(); schedule(); } });   // started, paused or stopped in another tab
  schedule();
})();

// ---------- one calm, consistent look on every tracker page: pt-polish.js (not on the website or your clients' pages) ----------
(function () {
  if (document.getElementById('ptPolishJs')) return;
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
  var APP = /^(home|dashboard|boards|boards-trash|trash|statistics|team|tasks|calendar|timer|account|billing|chat|library|sequences|sequence-builder|campaigns|scheduled-emails|email-history|email-settings|notification-settings|shared-history|feedback|linkedin-dm-log|linkedin-post-composer|content-writer|client-processes|call-pages|offer-doc|instagram-dm-log|instagram-analytics|booking-pages|booking-analytics|landing-pages|vsl-pages|whiteboard)$/;
  if (!APP.test(page)) return;
  var me = document.currentScript, base = (me && me.src) ? me.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  var src = base + 'pt-polish.js?v=2026-12-21-lux';
  // while the page is still loading, the look is loaded right here, before anything is drawn (no flash of emojis or the old look)
  if (document.readyState === 'loading' && !document.body) { document.write('<script id="ptPolishJs" src="' + src + '"><\/script>'); return; }
  var s = document.createElement('script'); s.id = 'ptPolishJs'; s.src = src;
  (document.head || document.documentElement).appendChild(s);
})();

// ---------- form checks inside PalaTrack, not the browser's own bubble ----------
// When a required field is empty or an email isn't valid, browsers show their own grey pop-up, in the computer's
// language ("Vul dit veld in."). Instead, PalaTrack shows a calm line under the field, in the language the person chose.
(function () {
  if (window.__ptValid) return; window.__ptValid = true;
  var T = {
    en: {req: 'Please fill this in.', email: 'Enter a valid email address, like name@company.com.', check: 'Please tick this box to continue.', bad: 'Please check this field.', short: 'This is too short.'},
    nl: {req: 'Vul dit in.', email: 'Vul een geldig e-mailadres in, zoals naam@bedrijf.com.', check: 'Vink dit vakje aan om verder te gaan.', bad: 'Controleer dit veld.', short: 'Dit is te kort.'},
    fr: {req: 'Veuillez remplir ce champ.', email: 'Saisissez une adresse e-mail valide, comme nom@entreprise.com.', check: 'Cochez cette case pour continuer.', bad: 'Vérifiez ce champ.', short: 'C’est trop court.'},
    de: {req: 'Bitte ausfüllen.', email: 'Gib eine gültige E-Mail-Adresse ein, z. B. name@firma.com.', check: 'Bitte setze hier ein Häkchen, um fortzufahren.', bad: 'Bitte prüfe dieses Feld.', short: 'Das ist zu kurz.'},
    es: {req: 'Rellena este campo.', email: 'Introduce un correo válido, como nombre@empresa.com.', check: 'Marca esta casilla para continuar.', bad: 'Revisa este campo.', short: 'Es demasiado corto.'},
    it: {req: 'Compila questo campo.', email: 'Inserisci un’email valida, ad esempio nome@azienda.com.', check: 'Spunta questa casella per continuare.', bad: 'Controlla questo campo.', short: 'È troppo corto.'},
    pt: {req: 'Preencha este campo.', email: 'Introduza um e-mail válido, como nome@empresa.com.', check: 'Marque esta caixa para continuar.', bad: 'Verifique este campo.', short: 'É demasiado curto.'},
    pl: {req: 'Uzupełnij to pole.', email: 'Wpisz poprawny adres e-mail, np. imie@firma.com.', check: 'Zaznacz to pole, aby kontynuować.', bad: 'Sprawdź to pole.', short: 'To za krótkie.'},
    zh: {req: '请填写此项。', email: '请输入有效的电子邮箱，例如 name@company.com。', check: '请勾选此项以继续。', bad: '请检查此项。', short: '内容太短。'}
  };
  function lang() {
    var l = '';
    try { l = localStorage.getItem('preferredLanguage') || ''; } catch (e) {}
    var sel = document.querySelector('select#languageSelect, select#langSelect, select[data-lang-select]');
    if (sel && T[sel.value]) l = sel.value;
    return T[l] ? l : 'en';
  }
  var css = document.createElement('style');
  css.textContent = '.pt-vmsg{display:flex;align-items:center;gap:6px;margin:6px 0 0;font:500 12.5px/1.4 Inter,system-ui,sans-serif;color:#B42318;text-align:left;animation:ptVin .18s ease-out;}' +
    '.pt-vmsg::before{content:"";flex:none;width:14px;height:14px;border-radius:50%;background:#B42318 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 14 14%27%3E%3Cpath d=%27M7 3.6v4.2%27 stroke=%27white%27 stroke-width=%271.6%27 stroke-linecap=%27round%27/%3E%3Ccircle cx=%277%27 cy=%2710.2%27 r=%27.95%27 fill=%27white%27/%3E%3C/svg%3E") center/14px no-repeat;}' +
    '.pt-vbad{border-color:#E5484D !important;box-shadow:0 0 0 3px rgba(229,72,77,.12) !important;}' +
    'html[data-theme="dark"] .pt-vmsg{color:#FF8A8F;} html[data-theme="dark"] .pt-vmsg::before{background-color:#E5484D;}' +
    '@keyframes ptVin{from{opacity:0;transform:translateY(-3px);}to{opacity:1;transform:none;}}';
  (document.head || document.documentElement).appendChild(css);
  var firstAt = 0;
  function where(el) {      // under the field (or under its wrapper, when the field has an eye button or icon inside)
    if (el.type === 'checkbox' || el.type === 'radio') return el.closest('label') || el.parentElement;
    var w = el.parentElement;
    return w && w !== el.form && w.children.length <= 3 && getComputedStyle(w).position === 'relative' ? w : el;
  }
  function clear(el) {
    el.classList.remove('pt-vbad');
    var m = el.__ptMsg; if (m && m.parentNode) m.parentNode.removeChild(m); el.__ptMsg = null;
  }
  document.addEventListener('invalid', function (e) {
    var el = e.target; if (!el || !el.validity) return;
    e.preventDefault();                                   // no browser bubble
    var t = T[lang()], v = el.validity;
    var text = v.valueMissing ? (el.type === 'checkbox' ? t.check : t.req) : v.typeMismatch && el.type === 'email' ? t.email : v.tooShort ? t.short : (el.title && v.patternMismatch ? el.title : t.bad);
    clear(el);
    var m = document.createElement('div'); m.className = 'pt-vmsg'; m.setAttribute('role', 'alert'); m.textContent = text;
    var at = where(el); at.insertAdjacentElement('afterend', m); el.__ptMsg = m;
    if (el.type !== 'checkbox' && el.type !== 'radio') el.classList.add('pt-vbad');
    // only the first wrong field of this try gets the focus
    var now = Date.now(); if (now - firstAt > 400) { firstAt = now; try { el.focus({preventScroll: false}); } catch (err) {} }
  }, true);
  ['input', 'change'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { var el = e.target; if (el && el.__ptMsg && el.checkValidity && el.checkValidity()) clear(el); }, true);
  });
})();

// ---------- "Signing in…", "Saving…", "Sending…": the three dots bounce while it works ----------
// Any button whose text ends in "…" or "..." gets three small dots that bounce one after the other, like someone typing.
// The page's own script changes the text back as usual when it's done.
(function () {
  if (window.__ptDots) return; window.__ptDots = true;
  var css = document.createElement('style');
  css.textContent = '.pt-ldots{display:inline-flex;align-items:flex-end;gap:3px;margin-left:4px;height:.62em;vertical-align:baseline;}' +
    '.pt-ldots i{width:.24em;height:.24em;min-width:3px;min-height:3px;border-radius:50%;background:currentColor;opacity:.5;animation:ptLdot 1.05s ease-in-out infinite;}' +
    '.pt-ldots i:nth-child(2){animation-delay:.14s;} .pt-ldots i:nth-child(3){animation-delay:.28s;}' +
    '@keyframes ptLdot{0%,60%,100%{transform:translateY(0);opacity:.5;}30%{transform:translateY(-.28em);opacity:1;}}' +
    '@media (prefers-reduced-motion: reduce){.pt-ldots i{animation:none;opacity:.85;}}';
  (document.head || document.documentElement).appendChild(css);
  var DOTS = /\s*(…|\.\.\.)\s*$/;
  function fix(btn) {
    if (!btn || btn.querySelector('.pt-ldots')) return;
    // only the last text piece of the button, and only short "busy" labels
    var walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT, null), last = null, n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) last = n;
    if (!last || !DOTS.test(last.nodeValue) || btn.textContent.trim().length > 40) return;
    last.nodeValue = last.nodeValue.replace(DOTS, '');
    var s = document.createElement('span'); s.className = 'pt-ldots'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<i></i><i></i><i></i>';
    last.parentNode.insertBefore(s, last.nextSibling);
  }
  var SEL = 'button, .btn, [role="button"], input[type="submit"] + *';
  function scan(node) {
    var el = node.nodeType === 3 ? node.parentElement : node;
    if (!el || !el.closest) return;
    var b = el.closest('button, .btn, [role="button"]'); if (b) fix(b);
  }
  function start() {
    new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === 'characterData') scan(r.target);
        else if (r.addedNodes.length) { scan(r.target); }
      }
    }).observe(document.body, {subtree: true, childList: true, characterData: true});
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

/* ---------- Light / dark: one premium transition on every page ----------
   A calm cross-dissolve: the old look softly blurs away while the new one comes into focus,
   with one deep, clean sub-bass hit (follows the speaker button: localStorage ptThemeSound).
   It replaces each page's own older effects (aurora, stars, sunrise). */
(function () {
  if (window.__ptThemeFx) return; window.__ptThemeFx = true;
  var SOUND_KEY = 'ptThemeSound';
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var soundOn = function () { try { return localStorage.getItem(SOUND_KEY) !== 'off'; } catch (e) { return true; } };

  // ----- the sound: one deep, clean sub-bass hit with a short room around it (no beeps, no chords) -----
  var ac = null, verb = null;
  function ctx() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
  function room(a) {   // a soft, dark room tail, made once
    if (verb) return verb;
    var len = Math.floor(a.sampleRate * 2.6), ir = a.createBuffer(2, len, a.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch), lp = 0; for (var i = 0; i < len; i++) { lp = lp * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = lp * Math.pow(1 - i / len, 3.2); } }
    verb = a.createConvolver(); verb.buffer = ir; return verb;
  }
  function play(toDark) {
    var a = ctx(); if (!a) return; var t = a.currentTime + 0.015;
    var shelf = a.createBiquadFilter(); shelf.type = 'lowshelf'; shelf.frequency.value = 95; shelf.gain.value = 7;
    var lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = 0.5;
    var comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 3.5; comp.attack.value = 0.003; comp.release.value = 0.3;
    var out = a.createGain(); out.gain.value = 0.9;
    var wet = a.createGain(), rv = room(a); wet.gain.value = 0.22;
    shelf.connect(lp); lp.connect(comp); comp.connect(out); out.connect(a.destination);
    lp.connect(rv); rv.connect(wet); wet.connect(out);
    var hit = function (type, f0, f1, glide, peak, dec, delay) {
      var o = a.createOscillator(), g = a.createGain(), s = t + (delay || 0); o.type = type;
      o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f1, s + glide);
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(peak, s + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, s + dec);
      o.connect(g); g.connect(shelf); o.start(s); o.stop(s + dec + 0.05);
    };
    if (toDark) {   // going dark: a deep drop that settles
      hit('sine', 82, 38, 0.9, 0.62, 2.8);
      hit('sine', 164, 76, 0.7, 0.1, 1.2);
    } else {        // going light: the same weight, lifting up
      hit('sine', 46, 66, 0.8, 0.5, 2.4);
      hit('sine', 92, 132, 0.6, 0.09, 1.0);
      hit('sine', 256, 256, 0.01, 0.018, 1.2, 0.05);   // a faint, airy top so light feels open
    }
    // definition: a tiny soft transient at the start
    var n = a.createBuffer(1, Math.floor(a.sampleRate * 0.03), a.sampleRate), nd = n.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nd.length, 4);
    var ns = a.createBufferSource(), nf = a.createBiquadFilter(), ng = a.createGain(); ns.buffer = n; nf.type = 'lowpass'; nf.frequency.value = 900; ng.gain.value = 0.08;
    ns.connect(nf); nf.connect(ng); ng.connect(shelf); ns.start(t);
    setTimeout(function () { try { out.disconnect(); } catch (e) {} }, 5000);
  }

  // ----- the visual: a calm cross-dissolve, the old look softly blurs away as the new one comes into focus -----
  var css = document.createElement('style');
  css.textContent =
    'html.pt-fx::view-transition-old(root),html.pt-fx::view-transition-new(root){animation:none;mix-blend-mode:normal;}' +
    'html.pt-fx::view-transition-group(root){animation-duration:0s;}' +
    '.pt-fx-veil{position:fixed;inset:0;z-index:2147483646;pointer-events:none;opacity:0;}' +
    /* dark mode: plain near-black, no coloured glows behind the page */
    'html[data-theme="dark"] body{background-image:none !important;background-color:#0B0B0C !important;}';
  (document.head || document.documentElement).appendChild(css);
  var busy = false;
  function transition(toDark, apply) {
    if (busy) return; busy = true;
    var done = function () { busy = false; };
    var DUR = 720, EASE = 'cubic-bezier(.22,1,.36,1)', root = document.documentElement;
    if (document.startViewTransition) {
      root.classList.add('pt-fx');
      var vt = document.startViewTransition(apply);
      vt.ready.then(function () {
        root.animate({opacity: [1, 0], filter: ['blur(0px)', 'blur(10px)'], transform: ['scale(1)', 'scale(1.012)']},
          {duration: DUR, easing: EASE, fill: 'forwards', pseudoElement: '::view-transition-old(root)'});
        root.animate({opacity: [0, 1], filter: ['blur(12px)', 'blur(0px)'], transform: ['scale(.992)', 'scale(1)']},
          {duration: DUR, easing: EASE, fill: 'forwards', pseudoElement: '::view-transition-new(root)'});
      }).catch(function () {});
      var end = function () { root.classList.remove('pt-fx'); done(); };
      vt.finished.then(end, end);
    } else {   // older browsers: a soft veil in the new background colour
      var v = document.createElement('div'); v.className = 'pt-fx-veil'; v.style.background = toDark ? '#0F1117' : '#F5F4F0'; document.body.appendChild(v);
      v.animate({opacity: [0, 1]}, {duration: 240, easing: 'ease-out', fill: 'forwards'}).onfinish = function () {
        apply(); v.animate({opacity: [1, 0]}, {duration: 420, easing: EASE, fill: 'forwards'}).onfinish = function () { v.remove(); done(); };
      };
    }
  }

  window.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest && e.target.closest('#themeDarkBtn,#themeLightBtn');
    if (!btn || btn.__ptReplay) return;
    var toDark = btn.id === 'themeDarkBtn', isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (toDark === isDark) return;                       // already in this theme: nothing to do
    e.stopImmediatePropagation(); e.preventDefault();     // the pages' older effects never run
    if (busy) return;
    var replay = function () { btn.__ptReplay = true; try { btn.click(); } finally { btn.__ptReplay = false; } };
    if (soundOn()) try { play(toDark); } catch (err) {}
    if (reduced()) { replay(); return; }
    transition(toDark, replay);
  }, true);

  // the speaker button next to Light / Dark, on pages that don't add their own
  function addSound() {
    var light = document.getElementById('themeLightBtn'); if (!light) return;
    if (document.getElementById('ptSoundBtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'ptSoundBtn';
    b.className = (light.className || '').replace(/\bactive\b/g, '').trim() + ' pt-sound-btn';
    var on = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
    var off = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
    function render() { var s = soundOn(); b.innerHTML = s ? on : off; b.setAttribute('aria-pressed', s ? 'true' : 'false'); b.title = s ? 'Transition sound on (click to mute)' : 'Transition sound off (click to turn on)'; b.setAttribute('aria-label', b.title); }
    b.addEventListener('click', function (e) { e.stopPropagation(); try { localStorage.setItem(SOUND_KEY, soundOn() ? 'off' : 'on'); } catch (err) {} render(); });
    render();
    (document.getElementById('themeDarkBtn') || light).insertAdjacentElement('afterend', b);
  }
  var tries = 0; (function wait() { addSound(); if (!document.getElementById('ptSoundBtn') && ++tries < 40) setTimeout(wait, 250); })();
})();

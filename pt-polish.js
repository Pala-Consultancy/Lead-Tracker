/* PalaTrack · pt-polish.js
   One calm, consistent look on every tracker page (not the website, not your clients' pages). Loaded by smooth.js.
   What it does, on top of each page's own styles:
     - buttons: one flat, solid colour instead of gradients with a coloured glow
     - icons: emojis used as icons become one set of clean line icons (people's own messages, notes and reactions are left alone)
     - labels: the small CAPITAL labels become quiet, normal labels; the ones that only repeat the heading above are hidden
     - cards: a thin outline and a soft shadow instead of big, blurry shadows; underlined action links lose the underline
     - Christmas: no snow on the cards (the rest of the Christmas theme stays)
   Add ?polish=off to any page to see it without these changes. */
(function () {
  'use strict';
  if (window.__ptPolish) return; window.__ptPolish = true;
  try { if (/[?&]polish=off\b/.test(location.search)) return; } catch (e) {}
  var html = document.documentElement; html.classList.add('pt-polish');
  // the page stays out of sight until the new look is on (no flash of emojis or the old design); at most 1.2 seconds
  var hold = document.createElement('style'); hold.id = 'ptHoldCss';
  hold.textContent = 'html.pt-hold{background:var(--paper,#FAF9F7) !important;}html.pt-hold:not([data-theme="dark"]){background:#FAF9F7 !important;}html.pt-hold body{opacity:0 !important;}html.pt-shown body{transition:opacity .16s ease;}';
  if (!document.body || document.readyState === 'loading') { html.classList.add('pt-hold'); (document.head || html).appendChild(hold); }
  var held = true;
  function show() { if (!held) return; held = false; html.classList.add('pt-shown'); html.classList.remove('pt-hold'); setTimeout(function () { html.classList.remove('pt-shown'); }, 400); }
  setTimeout(show, 1200);

  // ---------- the styles ----------
  var ACC = '#3730B3', ACC_D = '#2A2494';   // the brand indigo (the same as the website)
  var css = [
    // ---------- premium: warm paper, near-black ink, one indigo, quiet lines (light mode; dark mode keeps its own colours) ----------
    'html.pt-polish:not([data-theme="dark"]){--paper:#FAF9F7;--panel:#FFFFFF;--panel-alt:#F6F5F2;--border:#E8E6E1;--border-soft:#EFEEEA;--ink:#0C0E13;--slate:#5E6470;--slate-light:#8A8F99;--teal:#3730B3;--teal-dark:#2A2494;--teal-deep:#1E1A7A;--pt-line:rgba(12,14,19,.08);}',
    'html.pt-polish:not([data-theme="dark"]),html.pt-polish:not([data-theme="dark"]) body{background:#FAF9F7 !important;background-image:none !important;}',
    'html.pt-polish:not([data-theme="dark"]) body::before,html.pt-polish:not([data-theme="dark"]) body::after{background-image:none !important;}',
    'html.pt-polish body{-webkit-font-smoothing:antialiased;}',
    // headings: Inter Tight, tight and calm
    'html.pt-polish h1,html.pt-polish h2{font-family:"Inter Tight","Inter",sans-serif !important;letter-spacing:-.018em !important;}',
    'html.pt-polish h1{letter-spacing:-.024em !important;}',
    'html.pt-polish:not([data-theme="dark"]) h1,html.pt-polish:not([data-theme="dark"]) h2{color:#0C0E13;}',
    'html.pt-polish h1{font-weight:600 !important;}',
    // explanations stay available but quiet: the (?) icons only stand out when you point at them
    'html.pt-polish .hq{opacity:.38;transition:opacity .15s;} html.pt-polish :hover > .hq,html.pt-polish .hq:hover,html.pt-polish .hq:focus-visible{opacity:1;}',
    // numbers line up and read calmly
    'html.pt-polish b,html.pt-polish strong{font-variant-numeric:tabular-nums;}',
    // the side panel: quiet, with one clear current page
    'html.pt-polish:not([data-theme="dark"]) .pts-host{background:#FBFBFA !important;border-right:1px solid var(--pt-line) !important;--pts-soft:#F1F0ED;}',
    'html.pt-polish .pts-host .pts-word{font-family:"Inter Tight","Inter",sans-serif !important;font-weight:700 !important;}',
    'html.pt-polish .pts-host .pts-logo{box-shadow:none !important;}',
    'html.pt-polish .pts-host .seq-sidebar-label{font:600 11px Inter,sans-serif !important;letter-spacing:.08em !important;padding:16px 10px 5px !important;}',
    'html.pt-polish:not([data-theme="dark"]) .pts-host .seq-sidebar-label{color:#9A9FA8 !important;}',
    'html.pt-polish .pts-host .seq-sidebar-link{font-weight:500 !important;}',
    'html.pt-polish:not([data-theme="dark"]) .pts-host .seq-sidebar-link:not(.active):not(.pts-signout){color:#4A4F5A !important;}',
    'html.pt-polish .pts-host .seq-sidebar-link .icon{opacity:.75;}',
    'html.pt-polish:not([data-theme="dark"]) .pts-host .seq-sidebar-link:not(.active):hover{background:#F1F0ED !important;color:#0C0E13 !important;}',
    'html.pt-polish:not([data-theme="dark"]) .pts-host .seq-sidebar-link.active{background:#fff !important;color:#3730B3 !important;font-weight:600 !important;box-shadow:0 0 0 1px var(--pt-line),0 1px 2px rgba(12,14,19,.06) !important;}',
    'html.pt-polish .pts-host .seq-sidebar-link.active .icon{opacity:1;}',
    'html.pt-polish:not([data-theme="dark"]) .pts-host .pts-user{background:#fff !important;box-shadow:0 0 0 1px var(--pt-line);}',
    // the older page headers (Statistics, Team chat, Team, Billing…): no big logo tile, a calm title
    'html.pt-polish .title-row > .logo-badge,html.pt-polish .title-row > .title-divider,html.pt-polish .title-text > .eyebrow{display:none !important;}',
    'html.pt-polish:not([data-theme="dark"]) #appRoot > header,html.pt-polish:not([data-theme="dark"]) .app > header{background:transparent !important;border-bottom-color:var(--pt-line) !important;box-shadow:none !important;backdrop-filter:none !important;}',
    'html.pt-polish .title-text h1{font-size:clamp(24px,2.4vw,30px) !important;}',
    // the sign-in screen: no floating colour blobs, dots or cursor glow; one calm card
    'html.pt-polish .login-bg-orb,html.pt-polish .login-orb-parallax,html.pt-polish .login-cursor-glow,html.pt-polish .login-bg-dotgrid,html.pt-polish .login-eyebrow{display:none !important;}',
    'html.pt-polish .login-title{font-family:"Inter Tight","Inter",sans-serif !important;font-weight:700 !important;letter-spacing:-.03em;font-size:24px !important;}',
    'html.pt-polish .login-logo-circle{box-shadow:none !important;}',
    // the sign-in screen sits right on the page: no box, no shadow, calm and spacious
    'html.pt-polish #loginScreen{align-items:flex-start !important;padding:clamp(72px,16vh,160px) 24px 48px !important;}',
    'html.pt-polish:not([data-theme="dark"]) #loginScreen{background:#FAF9F7 !important;}',
    'html.pt-polish[data-theme="dark"] #loginScreen{background:var(--paper) !important;background-image:none !important;}',
    'html.pt-polish .login-card,html.pt-polish .login-card:hover{background:transparent !important;border:0 !important;box-shadow:none !important;border-radius:0 !important;max-width:372px !important;overflow:visible !important;padding:0 !important;}',
    'html.pt-polish .login-brand{align-items:flex-start !important;text-align:left !important;padding:0 !important;}',
    'html.pt-polish .login-logo-circle{width:40px !important;height:40px !important;border-radius:11px !important;margin-bottom:28px !important;animation:none !important;}',
    'html.pt-polish .login-card .login-title{font-size:34px !important;line-height:1.08 !important;letter-spacing:-.04em !important;color:#0C0E13;}',
    'html.pt-polish[data-theme="dark"] .login-card .login-title{color:var(--ink);}',
    'html.pt-polish .login-card .login-sub{font-size:15.5px !important;margin-top:10px !important;color:#646978;}',
    'html.pt-polish #loginForm,html.pt-polish #resetForm,html.pt-polish #emailTwoStepChallengeForm{padding:36px 0 0 !important;}',
    'html.pt-polish .login-error{margin:24px 0 0 !important;border-radius:10px !important;}',
    'html.pt-polish #loginForm .field,html.pt-polish #resetForm .field{margin-bottom:18px !important;gap:8px !important;}',
    'html.pt-polish #loginForm label,html.pt-polish #resetForm label{text-transform:none !important;letter-spacing:0 !important;font-size:13.5px !important;font-weight:500 !important;color:#2B2F38 !important;}',
    'html.pt-polish[data-theme="dark"] #loginForm label,html.pt-polish[data-theme="dark"] #resetForm label{color:var(--slate) !important;}',
    'html.pt-polish #loginForm input,html.pt-polish #resetForm input{height:48px !important;padding:0 15px !important;border-radius:11px !important;font-size:15px !important;transition:border-color .15s,box-shadow .15s !important;}',
    'html.pt-polish:not([data-theme="dark"]) #loginForm input,html.pt-polish:not([data-theme="dark"]) #resetForm input{background:#fff !important;border:1px solid #E2E0DA !important;color:#0C0E13 !important;}',
    'html.pt-polish:not([data-theme="dark"]) #loginForm input:hover,html.pt-polish:not([data-theme="dark"]) #resetForm input:hover{border-color:#CFCCC5 !important;}',
    'html.pt-polish #loginForm input:focus,html.pt-polish #resetForm input:focus{border-color:#3730B3 !important;box-shadow:0 0 0 4px rgba(55,48,179,.1) !important;}',
    'html.pt-polish #loginForm input::placeholder,html.pt-polish #resetForm input::placeholder{color:#A3A6B1 !important;}',
    'html.pt-polish .login-forgot-row{margin:-6px 0 22px !important;}',
    'html.pt-polish .login-card .login-forgot-link{text-decoration:none !important;font-weight:500 !important;font-size:13.5px !important;color:#646978 !important;}',
    'html.pt-polish .login-card .login-forgot-link:hover{color:#3730B3 !important;opacity:1 !important;}',
    'html.pt-polish #loginForm .btn-primary,html.pt-polish #resetForm .btn-primary,html.pt-polish #emailTwoStepChallengeForm .btn-primary{height:48px !important;padding:0 !important;margin-top:0 !important;border-radius:11px !important;background:#3730B3 !important;background-image:none !important;border-color:#3730B3 !important;box-shadow:none !important;font-size:15px !important;font-weight:600 !important;transform:none !important;transition:background .15s !important;}',
    'html.pt-polish #loginForm .btn-primary:hover,html.pt-polish #resetForm .btn-primary:hover,html.pt-polish #emailTwoStepChallengeForm .btn-primary:hover{background:#2A2494 !important;}',
    'html.pt-polish .login-footer-note{text-align:left !important;margin-top:28px !important;padding:24px 0 0 !important;border-top:1px solid #E8E6E1;font-size:14px !important;color:#646978 !important;}',
    'html.pt-polish[data-theme="dark"] .login-footer-note{border-top-color:var(--border);}',
    'html.pt-polish .login-footer-note .login-forgot-link{color:#3730B3 !important;font-weight:600 !important;font-size:14px !important;}',
    'html.pt-polish .login-footer-note .login-forgot-link:hover{color:#2A2494 !important;}',
    // the closed settings drawer no longer casts a grey shadow along the right edge
    'html.pt-polish .settings-panel:not(.open){visibility:hidden;transition:transform .25s ease,visibility 0s linear .25s !important;}',
    'html.pt-polish .settings-panel.open{visibility:visible;transition:transform .25s ease,visibility 0s !important;}',
    // the way home and the language: quietly in the page corners
    'html.pt-polish .login-back-home{position:fixed !important;top:24px !important;left:28px !important;background:transparent !important;border:0 !important;box-shadow:none !important;padding:8px 10px !important;font-size:14px !important;font-weight:500 !important;color:#646978 !important;border-radius:9px !important;z-index:5;}',
    'html.pt-polish .login-back-home:hover{background:rgba(12,14,19,.04) !important;color:#0C0E13 !important;}',
    'html.pt-polish .login-lang-switcher{position:fixed !important;top:24px !important;right:28px !important;left:auto !important;z-index:5;}',
    'html.pt-polish .login-lang-switcher select{background-color:transparent !important;border:1px solid transparent !important;box-shadow:none !important;font-size:14px !important;font-weight:500 !important;color:#646978 !important;border-radius:9px !important;cursor:pointer;}',
    'html.pt-polish .login-lang-switcher select:hover{background-color:rgba(12,14,19,.04) !important;color:#0C0E13 !important;}',
    '@media (max-width:520px){html.pt-polish #loginScreen{padding-top:96px !important;}html.pt-polish .login-back-home{left:14px !important;top:16px !important;}html.pt-polish .login-lang-switcher{right:14px !important;top:16px !important;}html.pt-polish .login-card .login-title{font-size:30px !important;}}',
    'html.pt-polish:not([data-theme="dark"]) #loginScreen{background-image:none !important;}',
    'html.pt-polish .login-card::before,html.pt-polish .login-card::after{display:none !important;}',
    // notification counts: one small, calm indigo pill (no red bubble, no glow, no pulsing)
    'html.pt-polish .pt-li-badge,html.pt-polish .tk-bell-badge,html.pt-polish .notif-badge,html.pt-polish .nw-badge,html.pt-polish .attention-count-badge,html.pt-polish .home-quick-badge{background:#3730B3 !important;background-image:none !important;color:#fff !important;min-width:18px !important;height:18px !important;line-height:18px !important;padding:0 5px !important;border-radius:999px !important;font:600 10.5px/18px Inter,sans-serif !important;letter-spacing:0 !important;box-shadow:0 0 0 2px var(--panel,#fff) !important;animation:none !important;text-shadow:none !important;}',
    'html.pt-polish [data-li-badge],html.pt-polish [data-tasks-badge]{overflow:visible !important;}',
    'html.pt-polish [data-li-badge] > .pt-li-badge,html.pt-polish [data-tasks-badge] > .pt-li-badge{position:absolute !important;top:-9px !important;right:-9px !important;bottom:auto !important;left:auto !important;margin:0 !important;transform:none !important;min-width:22px !important;height:22px !important;line-height:22px !important;font-size:11.5px !important;padding:0 7px !important;z-index:3 !important;box-shadow:0 0 0 3px var(--paper,#FAF9F7) !important;}',
    'html.pt-polish .home-quick-card .home-quick-badge{box-shadow:0 0 0 2px #fff !important;}',
    'html.pt-polish[data-theme="dark"] .pt-li-badge,html.pt-polish[data-theme="dark"] .tk-bell-badge,html.pt-polish[data-theme="dark"] .notif-badge{background:#6D67E8 !important;box-shadow:0 0 0 2px var(--panel,#14151C) !important;}',
    'html.pt-polish .chat-unread-dot{width:7px !important;height:7px !important;background:#3730B3 !important;box-shadow:none !important;}',
    // the "Welcome back" message: calm and refined (the logo instead of a waving hand, no confetti)
    'html.pt-polish .welcome-overlay{background:rgba(12,14,19,.32) !important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}',
    'html.pt-polish .welcome-confetti{display:none !important;}',
    'html.pt-polish .welcome-card{max-width:420px !important;padding:40px 40px 34px !important;border-radius:24px !important;border:1px solid rgba(12,14,19,.08) !important;box-shadow:0 40px 90px -30px rgba(12,14,19,.4) !important;background:#fff !important;}',
    'html.pt-polish .welcome-emoji{font-size:0 !important;width:48px !important;height:48px !important;margin:0 auto 22px !important;border-radius:13px !important;background:url("palatrack-logo.png?v=2026-12-06") center/cover no-repeat !important;animation:none !important;box-shadow:none !important;filter:none !important;opacity:1 !important;transform:none !important;display:block !important;}',
    'html.pt-polish .welcome-emoji::before,html.pt-polish .welcome-emoji::after{display:none !important;}',
    'html.pt-polish .welcome-title{font:700 28px/1.15 "Inter Tight","Inter",sans-serif !important;letter-spacing:-.035em !important;color:#0C0E13 !important;margin:0 0 10px !important;}',
    'html.pt-polish .welcome-name{color:#3730B3 !important;background:none !important;-webkit-text-fill-color:#3730B3 !important;}',
    'html.pt-polish .welcome-sub{font:400 15.5px/1.55 Inter,sans-serif !important;color:#5E6470 !important;margin:0 0 28px !important;}',
    'html.pt-polish .welcome-cta{display:inline-flex !important;align-items:center;justify-content:center;gap:10px;width:100% !important;height:48px !important;padding:0 22px !important;border-radius:12px !important;background:#3730B3 !important;background-image:none !important;color:#fff !important;font:600 15px Inter,sans-serif !important;box-shadow:0 10px 24px -12px rgba(55,48,179,.7) !important;}',
    'html.pt-polish .welcome-cta:hover{background:#2A2494 !important;}',
    'html.pt-polish[data-theme="dark"] .welcome-card{background:#14151C !important;border-color:rgba(255,255,255,.08) !important;}',
    'html.pt-polish[data-theme="dark"] .welcome-title{color:#F2F3F5 !important;} html.pt-polish[data-theme="dark"] .welcome-name{color:#A9A5FF !important;-webkit-text-fill-color:#A9A5FF !important;}',
    // the tour's first and last card: the logo instead of an emoji
    'html.pt-polish #ptTour .tt-emoji{font-size:0 !important;width:44px !important;height:44px !important;margin:0 auto 16px !important;border-radius:12px !important;background:url("palatrack-logo.png?v=2026-12-06") center/cover no-repeat !important;}',
    'html.pt-polish #ptTour .tt-emoji > *{display:none !important;}',   // only the logo: the icon underneath stays hidden
    // cards: white, a thin warm line, almost no shadow
    'html.pt-polish:not([data-theme="dark"]) .pt-card{border-color:var(--pt-line) !important;box-shadow:0 1px 2px rgba(12,14,19,.04) !important;}',
    // inputs: calm, indigo focus ring
    'html.pt-polish:not([data-theme="dark"]) input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),html.pt-polish:not([data-theme="dark"]) select,html.pt-polish:not([data-theme="dark"]) textarea{border-color:#E3E1DC;}',
    'html.pt-polish input:focus-visible,html.pt-polish select:focus-visible,html.pt-polish textarea:focus-visible{outline:none;border-color:#3730B3 !important;box-shadow:0 0 0 3px rgba(55,48,179,.14) !important;}',
    // flat, solid buttons
    'html.pt-polish .pt-solid{background:' + ACC + ' !important;background-image:none !important;border-color:' + ACC + ' !important;box-shadow:none !important;text-shadow:none !important;}',
    'html.pt-polish .pt-solid:hover:not(:disabled){background:' + ACC_D + ' !important;border-color:' + ACC_D + ' !important;}',
    'html.pt-polish .pt-solid:focus-visible{outline:2px solid ' + ACC + ';outline-offset:2px;}',
    'html.pt-polish .pt-solid.pt-red{background:#DC2626 !important;border-color:#DC2626 !important;} html.pt-polish .pt-solid.pt-red:hover:not(:disabled){background:#B91C1C !important;border-color:#B91C1C !important;}',
    'html.pt-polish .pt-solid.pt-green{background:#059669 !important;border-color:#059669 !important;} html.pt-polish .pt-solid.pt-green:hover:not(:disabled){background:#047857 !important;border-color:#047857 !important;}',
    // icon tiles (the coloured squares behind an icon): one quiet tint
    'html.pt-polish .pt-tile{background:#EEF0FF !important;background-image:none !important;color:' + ACC + ' !important;box-shadow:none !important;}',
    'html.pt-polish .pt-tile svg{color:' + ACC + ' !important;stroke:currentColor;}',
    'html.pt-polish .pt-tile svg [fill]:not([fill="none"]){fill:currentColor;}',
    // no glow under other buttons
    'html.pt-polish .pt-noglow{box-shadow:none !important;}',
    // cards: outline + soft shadow
    'html.pt-polish .pt-card{box-shadow:0 0 0 1px rgba(16,24,40,.07),0 1px 2px rgba(16,24,40,.05) !important;}',
    'html.pt-polish[data-theme="dark"] .pt-card{box-shadow:0 0 0 1px rgba(255,255,255,.08) !important;}',
    // labels
    'html.pt-polish .pt-label{text-transform:none !important;letter-spacing:0 !important;font-weight:600 !important;}',
    'html.pt-polish .pt-label.pt-small{font-size:12.5px !important;}',
    'html.pt-polish .pt-eyebrow{display:none !important;}',
    // links that are really buttons
    'html.pt-polish .pt-nounder{text-decoration:none !important;font-weight:600;}',
    'html.pt-polish .pt-nounder:hover{text-decoration:underline !important;text-underline-offset:3px;}',
    // the icons that replace emojis
    'html.pt-polish .pt-ico{display:inline-block;width:1.1em;height:1.1em;vertical-align:-.18em;flex-shrink:0;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
    'html.pt-polish .pt-ico.pt-solo{width:1em;height:1em;}',
    'html.pt-polish .pt-ico-gap{margin-right:.4em;}',
    // Home · Quick access: compact rows in one quiet colour, instead of tall, mostly empty tiles in six colours
    'html.pt-polish .home-quick-grid{grid-template-columns:repeat(auto-fill,minmax(210px,1fr)) !important;gap:10px !important;}',
    'html.pt-polish .home-quick-card{display:grid !important;grid-template-columns:36px minmax(0,1fr);column-gap:12px;row-gap:1px;align-items:center;align-content:center;text-align:left !important;padding:12px 14px !important;min-height:62px;position:relative;box-shadow:none !important;}',
    'html.pt-polish .home-quick-card:hover{transform:none !important;border-color:#C7CBF3 !important;background:#FAFAFF !important;}',
    'html.pt-polish[data-theme="dark"] .home-quick-card:hover{background:rgba(255,255,255,.04) !important;border-color:rgba(255,255,255,.16) !important;}',
    'html.pt-polish .home-quick-icon{grid-row:span 2;width:36px !important;height:36px !important;border-radius:10px !important;background:#F2F3F8 !important;color:#3F4659 !important;}',
    'html.pt-polish[data-theme="dark"] .home-quick-icon{background:rgba(255,255,255,.07) !important;color:#D5DAE6 !important;}',
    'html.pt-polish .home-quick-card .home-quick-label-text{font-size:13.5px !important;}',
    'html.pt-polish .home-quick-icon svg [stroke]:not([stroke="none"]){stroke:currentColor;}',
    'html.pt-polish .home-quick-card .home-quick-sub{margin:0 !important;grid-column:2;}',
    'html.pt-polish .home-quick-card:has(.home-quick-sub) .home-quick-icon{grid-row:1 / span 2;}',
    'html.pt-polish .home-quick-card:not(:has(.home-quick-sub)) .home-quick-icon{grid-row:auto;}',
    'html.pt-polish .home-quick-card.pt-onb .home-quick-icon{background:#EEF0FF !important;color:#4F46E5 !important;}',
    'html.pt-polish[data-theme="dark"] .home-quick-card.pt-onb .home-quick-icon{background:rgba(99,102,241,.2) !important;color:#A5B4FC !important;}',
    'html.pt-polish[data-theme="dark"] .pt-tile{background:rgba(99,102,241,.18) !important;color:#A5B4FC !important;} html.pt-polish[data-theme="dark"] .pt-tile svg{color:#A5B4FC !important;}',
    // Home · the two big cards: no coloured glow behind their icons
    'html.pt-polish .home-hub-icon{box-shadow:none !important;}',
    // Christmas: no snow on the cards
    'html.pt-polish.pt-xm-on .home-hub-card::after,html.pt-polish.pt-xm-on .home-quick-card::after,html.pt-polish.pt-xm-on .attention-card::after{display:none !important;}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'ptPolishCss'; st.textContent = css;

  // no Sora anywhere in the tracker: every style rule that asks for Sora gets Inter Tight instead (done once the page's
  // styles are in, and again when a page adds styles later)
  var swapped = new WeakSet();
  function noSora() {
    [].forEach.call(document.styleSheets, function (sh) {
      if (swapped.has(sh)) return; var rules; try { rules = sh.cssRules; } catch (e) { return; }   // other sites' sheets can't be read
      if (!rules) return; swapped.add(sh);
      (function walk(list) { [].forEach.call(list, function (r) {
        if (r.cssRules && !r.style) return walk(r.cssRules);
        if (r.style && /sora/i.test(r.style.fontFamily || '')) r.style.setProperty('font-family', r.style.fontFamily.replace(/['"]?Sora['"]?/gi, "'Inter Tight'"), r.style.getPropertyPriority('font-family'));
        if (r.cssRules) walk(r.cssRules);
      }); })(rules);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', noSora); else noSora();
  addEventListener('load', noSora); setTimeout(noSora, 2500);
  (document.head || html).appendChild(st);

  // ---------- the line icons (24×24, drawn with lines) ----------
  var P = {
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    check: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.2 1.2 1.1 2.7 2.5 2.7z"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a6 6 0 0 1 7.4-.9l.5.3a3 3 0 0 0 2 .4L21 4"/><path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    clip: '<path d="m21.4 11-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>',
    hourglass: '<path d="M5 22h14M5 2h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/>',
    palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1.1 0-.9.7-1.6 1.6-1.6H16a6 6 0 0 0 6-6C22 6 17.5 2 12 2z"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18M7 6h1v4M16.7 13.9l.7.7-2.8 2.8"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    xcircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    phone2: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    laptop: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 20h20"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
    alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/>',
    party: '<path d="M5.8 11.3 2 22l10.7-3.8M4 3h.01M22 8h.01M15 2h.01M22 20h.01M22 2l-2.2.8a2.9 2.9 0 0 0-1.9 3.2c.1.9-.6 1.6-1.4 1.6h-.4c-.9 0-1.6.7-1.8 1.5L14 10"/><path d="m22 13-.8-.3a2.9 2.9 0 0 0-3.3 1.4c-.4.8-1.4 1.1-2.2.7L14 14M11 2l.3.8a2.9 2.9 0 0 1-1.4 3.3c-.8.4-1.1 1.4-.7 2.2L10 10"/><path d="M11 13c1.9 1.9 2.8 4.2 2 5-.8.8-3.1-.1-5-2s-2.8-4.2-2-5c.8-.8 3.1.1 5 2z"/>',
    puzzle: '<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 2v2M10 2v2M14 2v2"/>',
    wand: '<path d="m15 4-1 1M19 8l1-1M18 3v2M21 6h-2M14.5 9.5 3 21M17 13l1 1M11 7l-1-1"/>',
    bot: '<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4M8 16h.01M16 16h.01"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    home: '<path d="m3 9.5 9-6.5 9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'
  };
  // which emoji becomes which icon (only emojis that work as icons; faces, hearts, flags and hands stay emojis)
  var MAP = {
    '🔒': 'lock', '🔐': 'lock', '🔓': 'unlock', '📅': 'calendar', '🗓': 'calendar', '📆': 'calendar',
    '📝': 'pen', '✍': 'pen', '✏': 'pen', '🖊': 'pen', '💬': 'chat', '🗨': 'chat', '🔔': 'bell',
    '✅': 'check', '☑': 'check', '🔥': 'flame', '📄': 'file', '📋': 'file', '🧾': 'file', '📃': 'file', '📑': 'file',
    '📌': 'pin', '📍': 'pin', '💡': 'bulb', '🧠': 'bulb', '🏆': 'trophy', '🥇': 'trophy', '⚡': 'zap', '🤝': 'handshake',
    '🗑': 'trash', '👥': 'users', '👤': 'users', '🎯': 'target', '🎬': 'video', '🎥': 'video', '📹': 'video',
    '📧': 'mail', '✉': 'mail', '📨': 'mail', '📩': 'mail', '🚀': 'rocket', '📎': 'clip', '💼': 'briefcase', '🧳': 'briefcase',
    '🖼': 'image', '📷': 'image', '📸': 'image', '📞': 'phone', '☎': 'phone', '📈': 'trend', '📊': 'chart', '📉': 'chart',
    '⏳': 'hourglass', '⌛': 'hourglass', '⏰': 'clock', '⏱': 'clock', '🕒': 'clock', '🎨': 'palette', '🔊': 'volume', '🔔️': 'bell',
    '📤': 'upload', '📥': 'inbox', '💰': 'coins', '💶': 'coins', '💵': 'coins', '💸': 'coins', '🎤': 'mic', '🎙': 'mic',
    '🌐': 'globe', '🌍': 'globe', '🌎': 'globe', '❓': 'help', '❔': 'help', '❌': 'xcircle', '🚫': 'ban', '⛔': 'ban',
    '🔗': 'link', '📱': 'phone2', '📣': 'megaphone', '📢': 'megaphone', '📚': 'book', '📖': 'book', '📘': 'book',
    '💤': 'moon', '🛠': 'wrench', '🔧': 'wrench', '🔀': 'shuffle', '💻': 'laptop', '🖥': 'laptop', '🏢': 'building',
    '🧭': 'compass', '🐢': 'clock', '🧊': 'moon', '⚠': 'alert', '🎉': 'party', '🥳': 'party', '🎊': 'party', '🧩': 'puzzle', '👀': 'eye', '👁': 'eye',
    '☕': 'coffee', '✨': 'wand', '🪄': 'wand', '🤖': 'bot', '🔑': 'key', '🔍': 'search', '🔎': 'search', '⭐': 'star', '🌟': 'star',
    '⚙': 'gear', '🏠': 'home', '📁': 'folder', '📂': 'folder', '🗂': 'folder', '☀': 'sun', '🔄': 'refresh', '🔁': 'refresh'
  };
  var NS = 'http://www.w3.org/2000/svg';
  function icon(name, solo) {
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('class', 'pt-ico' + (solo ? ' pt-solo' : ' pt-ico-gap')); s.innerHTML = P[name]; return s;
  }
  // one emoji at the start of a text: the emoji (with its variation mark) and the space after it
  var LEAD = /^\s*([☀-➿⬀-⯿⌀-⏿]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD00-\uDFFF])(️)?(\s*)/;
  // where emojis are people's own words: messages, notes, comments, reactions, pickers, anything editable
  var KEEP = '[contenteditable],textarea,input,select,option,script,style,svg,code,pre,#ptXmas,[class*="pt-xm"],[class*="xm-"],[class*="emoji" i],[class*="react" i],[class*="picker" i],[class*="bubble" i],[class*="msg" i],[class*="message" i],[class*="comment" i],[class*="note" i],[class*="chat-" i],[class*="dm-text" i],[class*="post-body" i],[class*="preview" i],[data-user],[data-no-polish]';
  function iconize(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) { var v = n.nodeValue; if (v && v.length < 400 && LEAD.test(v)) list.push(n); }
    list.forEach(function (t) {
      var p = t.parentElement; if (!p) return; var k = p.closest(KEEP); if (k && k !== html && k !== document.body) return;
      // only when the emoji starts the element's text (an icon in front of a label), not in the middle of a sentence
      var first = p.firstChild; while (first && first.nodeType === 3 && !first.nodeValue.trim()) first = first.nextSibling;
      if (first !== t) return;
      var m = t.nodeValue.match(LEAD), name = m && MAP[m[1]]; if (!name) return;
      var rest = t.nodeValue.slice(m[0].length), solo = !rest.trim() && !t.nextSibling;
      var ic = icon(name, solo); p.insertBefore(ic, t); t.nodeValue = rest;
      if (!p.getAttribute('aria-label') && solo && !p.title) p.title = '';
    });
  }

  // ---------- buttons, tiles, cards, labels ----------
  var done = new WeakSet(), doneL = new WeakSet();
  function grad(cs) { return /gradient\(/.test(cs.backgroundImage); }
  // a strong gradient (a coloured button), not a light tint behind something (a selected menu item, a soft panel)
  function strongGrad(img) {
    var cols = img.match(/rgba?\([^)]+\)/g) || []; if (!cols.length) return false;
    return cols.every(function (c) { var m = c.match(/[\d.]+/g).map(Number), a = m.length > 3 ? m[3] : 1;
      var L = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; return a > .6 && L < .62; });
  }
  function inFloating(el) { for (var e = el, i = 0; e && i < 12; e = e.parentElement, i++) { var p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return true; } return false; }
  function hueOf(img) {   // red or green gradients stay red or green (delete buttons, success buttons)
    var m = img.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (!m) return '';
    var r = +m[1], g = +m[2], b = +m[3];
    if (r > 180 && g < 110 && b < 120) return 'pt-red'; if (g > 140 && r < 120 && b < 150) return 'pt-green'; return '';
  }
  function bigBlur(sh) { if (!sh || sh === 'none' || /inset/.test(sh)) return false;   // any of its shadows soft and wide
    var re = /(-?\d+(?:\.\d+)?)px\s+(-?\d+(?:\.\d+)?)px\s+(\d+(?:\.\d+)?)px/g, m, big = false; while ((m = re.exec(sh))) if (+m[3] >= 14) big = true; return big; }
  function colourGlow(sh) { if (!sh || sh === 'none') return false;
    var c = sh.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (!c) return false; var r = +c[1], g = +c[2], b = +c[3];
    return Math.max(r, g, b) - Math.min(r, g, b) > 40; }
  function polishEl(el) {
    if (done.has(el)) return; done.add(el);
    var tag = el.tagName, cs = getComputedStyle(el);
    if (cs.display === 'none') { done.delete(el); return; }
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) { done.delete(el); return; }   // not on screen yet (a closed dialog, another tab): checked when it shows
    var btn = tag === 'BUTTON' || (tag === 'A' && (el.className || '').toString().length) || el.getAttribute('role') === 'button' || (tag === 'INPUT' && /submit|button/.test(el.type)) || tag === 'LABEL';
    // gradient buttons → flat
    if (btn && grad(cs) && strongGrad(cs.backgroundImage) && !el.closest('nav, aside, [class*="sidebar" i], [class*="pts-"]') && r.height <= 70 && r.width <= 460 && r.width > 0) { el.classList.add('pt-solid'); var h = hueOf(cs.backgroundImage); if (h) el.classList.add(h); return; }
    if (btn && colourGlow(cs.boxShadow)) el.classList.add('pt-noglow');
    // icon tiles: a small coloured square holding an icon, no words
    if (!btn && grad(cs) && strongGrad(cs.backgroundImage) && r.width >= 24 && r.width <= 76 && Math.abs(r.width - r.height) < 6 && el.querySelector('svg') && !el.textContent.trim() && !el.querySelector('img') && !/logo|avatar|brand/i.test((el.className || '').toString() + ' ' + (el.parentElement && el.parentElement.className || ''))) {
      el.classList.add('pt-tile'); return; }
    // cards: big, blurry shadows → outline + soft shadow (not for things that float: menus, pop-ups, toasts)
    if ((!btn || r.height > 80) && r.width > 120 && r.height > 40 && bigBlur(cs.boxShadow) && !inFloating(el) && parseFloat(cs.borderTopLeftRadius) >= 6) el.classList.add('pt-card');
    // underlined links that act as buttons (not links inside a sentence)
    if ((tag === 'A' || tag === 'BUTTON') && /underline/.test(cs.textDecorationLine) && !(el.parentElement && /^(P|LI|SPAN|SMALL|EM|TD)$/.test(el.parentElement.tagName) && el.parentElement.textContent.trim().length > el.textContent.trim().length + 25)) el.classList.add('pt-nounder');
  }
  // small CAPITAL labels → quiet labels; the ones right above a heading (they only repeat it) → hidden
  function polishLabel(el) {
    if (doneL.has(el)) return;
    var t = el.textContent.trim(); if (!t || t.length > 42 || el.children.length > 2) return;
    var cs = getComputedStyle(el); if (cs.textTransform !== 'uppercase') return;
    var fs = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0; if (fs > 14 || ls / fs < 0.04) return;
    if (el.closest('th, thead, table, [role="columnheader"], .pt-solid, button, [class*="badge" i], [class*="pill" i], [class*="chip" i], [class*="tag" i], #ptXmas')) return;
    if (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) return;   // a coloured pill (LIVE, NEW): keep
    doneL.add(el);
    var nx = el.nextElementSibling;
    if (nx && /^H[1-3]$/.test(nx.tagName) && parseFloat(getComputedStyle(nx).fontSize) >= 18) { el.classList.add('pt-eyebrow'); return; }
    el.classList.add('pt-label'); if (fs <= 12) el.classList.add('pt-small');
  }
  var SEL_EL = 'button,a,[role="button"],input[type="submit"],input[type="button"],label,section,article,[class*="card" i],[class*="panel" i],[class*="box" i],[class*="tile" i],[class*="icon" i],[class*="badge" i]';
  var SEL_LBL = 'div,span,p,small,h4,h5,h6,label,b,strong,em,i,li,dt';
  var idle = window.requestIdleCallback || function (f) { return setTimeout(function () { f({timeRemaining: function () { return 8; }}); }, 30); };
  function onScreen(e) { try { var r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight ? 1 : 0; } catch (x) { return 0; } }
  function run(root, now) {
    if (!root || !root.querySelectorAll) return;
    try { iconize(root); } catch (e) {}
    var work = [].slice.call(root.querySelectorAll(SEL_EL)).map(function (e) { return [polishEl, e]; })
      .concat([].slice.call(root.querySelectorAll(SEL_LBL)).filter(function (e) { return e.childElementCount <= 2 && e.textContent.length <= 60; }).map(function (e) { return [polishLabel, e]; }));
    if (work.length < 250) { work.forEach(function (w) { try { w[0](w[1]); } catch (e) {} }); return; }
    // the first time: what's on screen first, all at once (up to 1,200 things); a very long page finishes the rest in the background
    var i = 0;
    if (now === 'screen') { work = work.map(function (w) { return [w[0], w[1], onScreen(w[1])]; }).sort(function (a, b) { return b[2] - a[2]; });
      for (; i < work.length && work[i][2]; i++) { try { work[i][0](work[i][1]); } catch (e) {} } if (i >= work.length) return; }   // what you can see: now, before the screen is drawn
    else if (now) { work.sort(function (a, b) { return onScreen(b[1]) - onScreen(a[1]); }); for (; i < Math.min(work.length, 1200); i++) { try { work[i][0](work[i][1]); } catch (e) {} } if (i >= work.length) return; } (function step(dl) { var t = Date.now();
      while (i < work.length && (dl && dl.timeRemaining ? dl.timeRemaining() > 2 : Date.now() - t < 8)) { try { work[i][0](work[i][1]); } catch (e) {} i++; }
      if (i < work.length) idle(step, {timeout: 400}); })();
  }
  // animations that repaint the page on every frame for ever (a pulsing glow, a moving background) are stopped:
  // they keep the computer busy and make scrolling and typing feel slow. Moving and fading (the cheap kind) stay.
  var CHEAP = {transform: 1, opacity: 1, translate: 1, scale: 1, rotate: 1, offset: 1, easing: 1, composite: 1, computedOffset: 1};
  function calm() {
    if (!document.getAnimations) return;
    document.getAnimations().forEach(function (a) { try {
      var e = a.effect; if (!e || !e.getTiming || e.getTiming().iterations !== Infinity) return;
      var heavy = e.getKeyframes().some(function (k) { return Object.keys(k).some(function (p) { return !CHEAP[p]; }); });
      if (heavy) { a.pause(); if (e.target && e.target.style) e.target.style.animationPlayState = 'paused'; }
    } catch (x) {} });
  }
  // whole page once it's there, then only what changes (gathered, a few times a second at most)
  var pending = new Set(), timer = 0;
  function flush() { timer = 0; var roots = Array.from(pending); pending.clear(); roots.forEach(function (r) { if (r.isConnected) run(r); }); calm(); }
  function start() {
    try { run(document.body, true); } catch (e) {}
    requestAnimationFrame(show);
    new MutationObserver(function (ms) {
      // emojis become icons right away, before the screen is drawn, so they never flash for a moment
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { try { if (n.nodeType === 1 && n.id !== 'ptPolishCss') iconize(n); else if (n.nodeType === 3 && n.parentElement) iconize(n.parentElement); } catch (e) {} }); });
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.id !== 'ptPolishCss') pending.add(n); else if (n.nodeType === 3 && n.parentElement) pending.add(n.parentElement); }); });
      // new things on the page get the new look before they're drawn (a big batch waits a moment, so the page stays fast)
      var small = 0; pending.forEach(function (r) { small += r.getElementsByTagName ? r.getElementsByTagName('*').length + 1 : 1; });
      if (pending.size && small < 300) { clearTimeout(timer); timer = 0; var rs = Array.from(pending); pending.clear(); rs.forEach(function (r) { if (r.isConnected) run(r); }); }
      // a big batch (a calendar or a list drawn again): what's on screen gets the new look right away, so the old look never flashes; the rest follows when the page is idle
      else if (pending.size) { clearTimeout(timer); timer = 0; var rb = Array.from(pending); pending.clear(); rb.forEach(function (r) { if (r.isConnected) run(r, 'screen'); }); }
    }).observe(document.body, {childList: true, subtree: true});
    // things that were hidden at first (tabs, dialogs) are checked when they show
    calm(); setTimeout(function () { run(document.body); calm(); }, 1500); setTimeout(calm, 5000);
    // a window that opens after a click (it was in the page but hidden): only those are checked, so clicks stay fast
    var again = 0;
    document.addEventListener('click', function () { clearTimeout(again); again = setTimeout(function () { idle(function () {
      document.querySelectorAll('dialog,[role="dialog"],[class*="modal" i],[class*="dlg" i],[class*="overlay" i],[class*="popup" i],[class*="drawer" i],[class*="sheet" i]').forEach(function (d) { if (d.offsetParent || getComputedStyle(d).position === 'fixed') run(d); });
    }); }, 300); }, true);
  }
  if (document.body) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start(); }
  else document.addEventListener('DOMContentLoaded', start);
})();

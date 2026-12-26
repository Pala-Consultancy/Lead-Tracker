/* PalaTrack · vslpage.js
   Draws a VSL page (video sales letter): a headline, one video, a call to action, and the sections that build trust.
   Used by the public page (watch.html) and by the live preview in the editor (vsl-pages.html), so both look exactly the same.
   Everything is scoped under .vsl, so it never clashes with the app's styles.

   VslPage.render(page, root, opts)
     opts.preview   true in the editor: the delayed button shows straight away (with a note), nothing is tracked
     opts.variant   'a' or 'b' (A/B test of the headline)
     opts.onEvent   (type, data) → 'play' | 'progress' {buckets: [0..19]} | 'cta' | 'reveal' | 'booked' (a call booked in Calendly on the page)
     opts.onSubmit  (answers) → Promise: the application form (the server saves the lead)
     opts.slug      used to remember where someone stopped watching */
(function () {
  'use strict';
  var esc = function (s) { return (s == null ? '' : String(s)).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var nl2br = function (s) { return esc(s).replace(/\n/g, '<br>'); };

  // ---------- formatted text: bold, italic, underline, highlight, colour and size ----------
  // Stored as a small, safe piece of HTML (only <b> <i> <u> <mark> <span> <br>, and only colour, background and size styles).
  // Plain text (everything saved before) shows exactly as before.
  var unent = function (s) { return String(s).replace(/&(lt|gt|amp|quot|#39);/g, function (m, e) { return {lt: '<', gt: '>', amp: '&', quot: '"', '#39': "'"}[e]; }); };
  var toHex = function (c) {
    c = String(c || '').trim(); if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase(); if (/^#[0-9a-f]{3}$/i.test(c)) return ('#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]).toLowerCase();
    var m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(c); if (!m || (m[4] != null && +m[4] === 0)) return '';
    return '#' + [m[1], m[2], m[3]].map(function (x) { return ('0' + Math.min(255, +x).toString(16)).slice(-2); }).join('');
  };
  var cleanStyle = function (st) {
    var out = [];
    String(st || '').split(';').forEach(function (d) {
      var i = d.indexOf(':'); if (i < 0) return; var k = d.slice(0, i).trim().toLowerCase(), v = d.slice(i + 1).trim();
      if (k === 'color' || k === 'background-color' || k === 'background') { var h = toHex(v); if (h) out.push((k === 'color' ? 'color' : 'background-color') + ':' + h); }
      if (k === 'font-size') { var n = parseFloat(v); if (/em$/.test(v) && n >= 0.5 && n <= 4) out.push('font-size:' + n + 'em'); }
    });
    return out.join(';');
  };
  function rich(s) {
    s = String(s == null ? '' : s);
    var re = /<(\/?)(b|i|u|mark|span|br)(?:\s+style="([^"<>]*)")?\s*\/?>/gi, out = '', last = 0, m, stack = [];
    var txt = function (t) { return esc(unent(t)).replace(/\n/g, '<br>'); };
    while ((m = re.exec(s))) {
      out += txt(s.slice(last, m.index)); last = re.lastIndex;
      var tag = m[2].toLowerCase();
      if (tag === 'br') { out += '<br>'; continue; }
      if (m[1]) { var at = stack.lastIndexOf(tag); if (at >= 0) { while (stack.length > at) out += '</' + stack.pop() + '>'; } continue; }
      var st = tag === 'span' || tag === 'mark' ? cleanStyle(m[3]) : '';
      stack.push(tag); out += '<' + tag + (st ? ' style="' + st + '"' : '') + '>';
    }
    out += txt(s.slice(last)); while (stack.length) out += '</' + stack.pop() + '>';
    return out;
  }
  var plain = function (s) { return unent(String(s == null ? '' : s).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '')); };
  var hasFmt = function (s) { return /<(b|i|u|mark|span)\b/i.test(String(s || '')); };
  // what someone typed and formatted in an editable box → the stored format (block lines become new lines)
  function toRich(el, paras) {
    var walk = function (node) {
      var o = '';
      [].forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) { o += esc(n.data).replace(/\u00a0/g, ' '); return; }
        if (n.nodeType !== 1) return;
        var t = n.tagName;
        if (t === 'BR') { o += '\n'; return; }
        var inner = walk(n), st = n.style || {}, blk = t === 'DIV' || t === 'P';
        if (blk) { if (o && !/\n$/.test(o)) o += paras && t === 'P' ? '\n\n' : '\n'; else if (o && paras && t === 'P' && !/\n\n$/.test(o)) o += '\n'; }
        var css = [], col = toHex(st.color || (t === 'FONT' ? n.getAttribute('color') : '')), bg = toHex(st.backgroundColor), fs = String(st.fontSize || '');
        if (col) css.push('color:' + col);
        if (/em$/.test(fs) && parseFloat(fs) >= 0.5 && parseFloat(fs) <= 4) css.push('font-size:' + parseFloat(fs) + 'em');
        if (t === 'MARK' || bg) inner = '<mark' + (bg ? ' style="background-color:' + bg + '"' : '') + '>' + inner + '</mark>';
        if (css.length) inner = '<span style="' + css.join(';') + '">' + inner + '</span>';
        if (t === 'U' || /underline/.test(st.textDecoration || st.textDecorationLine || '')) inner = '<u>' + inner + '</u>';
        if (t === 'I' || t === 'EM' || st.fontStyle === 'italic') inner = '<i>' + inner + '</i>';
        if (t === 'B' || t === 'STRONG' || st.fontWeight === 'bold' || +st.fontWeight >= 600) inner = '<b>' + inner + '</b>';
        o += inner;
      });
      return o;
    };
    return walk(el).replace(/\n+$/, '').replace(/<(b|i|u|mark|span)( [^>]*)?><\/\1>/g, '');
  }

  // ---------- the formatting bar: shows above selected text in any [data-ed] or [data-rich] box ----------
  var FMT_COLORS = ['#0C0E13', '#475569', '#3730B3', '#2563EB', '#0F766E', '#15803D', '#B45309', '#DC2626', '#BE185D', '#FFFFFF'];
  var FMT_MARKS = ['#FEF08A', '#FDE68A', '#BBF7D0', '#BFDBFE', '#FBCFE8', '#E9D5FF'];
  var FMT_SIZES = [['0.85', 'Small'], ['', 'Normal'], ['1.25', 'Large'], ['1.6', 'Huge']];
  var FMT_CSS = '.pt-fmt{position:fixed;z-index:2147483600;display:none;align-items:center;gap:2px;background:#0F1115;color:#fff;border-radius:12px;padding:5px;box-shadow:0 14px 40px -10px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.06);font:500 13px Inter,system-ui,sans-serif;user-select:none;}' +
    '.pt-fmt.on{display:flex;} .pt-fmt>button,.pt-fmt .pt-fd>button{height:32px;min-width:32px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:#E8EAF0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;}' +
    '.pt-fmt>button:hover,.pt-fmt .pt-fd>button:hover,.pt-fmt .open>button{background:rgba(255,255,255,.1);color:#fff;} .pt-fmt b,.pt-fmt i,.pt-fmt u{font-size:14px;} .pt-fmt .sep{width:1px;height:18px;background:rgba(255,255,255,.14);margin:0 3px;}' +
    '.pt-fd{position:relative;} .pt-fpop{position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);display:none;background:#0F1115;border-radius:12px;padding:8px;box-shadow:0 14px 40px -10px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.06);} .pt-fd.open .pt-fpop{display:grid;}' +
    '.pt-fpop.sw{grid-template-columns:repeat(5,24px);gap:6px;} .pt-fpop.sw button{width:24px;height:24px;border-radius:50%;border:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18);} .pt-fpop.sw button:hover{transform:scale(1.12);}' +
    '.pt-fpop.sz{gap:2px;min-width:120px;} .pt-fpop.sz button{border:0;background:transparent;color:#E8EAF0;text-align:left;padding:7px 10px;border-radius:7px;cursor:pointer;font:inherit;} .pt-fpop.sz button:hover{background:rgba(255,255,255,.1);}' +
    '.pt-fmt .dot{width:14px;height:14px;border-radius:4px;display:inline-block;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25);} .pt-fmt svg{width:16px;height:16px;}';
  function fmtBar(doc) {
    doc = doc || document; if (doc.__ptFmt) return doc.__ptFmt;
    var stl = doc.createElement('style'); stl.textContent = FMT_CSS; doc.head.appendChild(stl);
    var bar = doc.createElement('div'); bar.className = 'pt-fmt'; bar.setAttribute('role', 'toolbar');
    var sw = function (list, cmd) { return list.map(function (c) { return '<button type="button" data-f="' + cmd + '" data-v="' + c + '" style="background:' + c + '" title="' + c + '"></button>'; }).join(''); };
    bar.innerHTML = '<button type="button" data-f="bold" title="Bold"><b>B</b></button><button type="button" data-f="italic" title="Italic"><i>I</i></button><button type="button" data-f="underline" title="Underline"><u>U</u></button><span class="sep"></span>' +
      '<span class="pt-fd"><button type="button" data-open title="Highlight"><span class="dot" style="background:#FEF08A"></span>Highlight</button><span class="pt-fpop sw">' + sw(FMT_MARKS, 'mark') + '<button type="button" data-f="mark" data-v="" title="No highlight" style="background:transparent;box-shadow:inset 0 0 0 1px rgba(255,255,255,.4)"></button></span></span>' +
      '<span class="pt-fd"><button type="button" data-open title="Text colour"><span class="dot" style="background:conic-gradient(#DC2626,#B45309,#15803D,#2563EB,#BE185D,#DC2626)"></span>Colour</button><span class="pt-fpop sw">' + sw(FMT_COLORS, 'color') + '</span></span>' +
      '<span class="pt-fd"><button type="button" data-open title="Text size">Size</button><span class="pt-fpop sz">' + FMT_SIZES.map(function (z) { return '<button type="button" data-f="size" data-v="' + z[0] + '" style="font-size:' + (z[0] ? Math.min(1.35, +z[0]) : 1) + 'em">' + z[1] + '</button>'; }).join('') + '</span></span><span class="sep"></span>' +
      '<button type="button" data-f="clear" title="Remove formatting"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 4h12M12 4l-3 16M4 20l16-16"/></svg></button>';
    doc.body.appendChild(bar);
    var box = null;
    var target = function () { var s = doc.getSelection(); if (!s || !s.rangeCount || s.isCollapsed) return null; var n = s.anchorNode; n = n && (n.nodeType === 1 ? n : n.parentNode); return n && n.closest ? n.closest('[data-ed],[data-rich]') : null; };
    var place = function () {
      var t = target(); box = t;
      if (!t) { bar.classList.remove('on'); bar.querySelectorAll('.open').forEach(function (x) { x.classList.remove('open'); }); return; }
      var r = doc.getSelection().getRangeAt(0).getBoundingClientRect(); bar.classList.add('on');
      var w = bar.offsetWidth, x = Math.max(8, Math.min(doc.documentElement.clientWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.top - bar.offsetHeight - 10;
      if (y < 8) y = r.bottom + 10; bar.style.left = x + 'px'; bar.style.top = y + 'px';
    };
    doc.addEventListener('selectionchange', function () { clearTimeout(bar.__t); bar.__t = setTimeout(place, 60); });
    doc.addEventListener('scroll', function () { if (bar.classList.contains('on')) place(); }, true);
    bar.addEventListener('mousedown', function (e) { e.preventDefault(); });   // keep the selection
    bar.addEventListener('click', function (e) {
      var o = e.target.closest('[data-open]'); if (o) { var fd = o.parentNode, was = fd.classList.contains('open'); bar.querySelectorAll('.open').forEach(function (x) { x.classList.remove('open'); }); if (!was) fd.classList.add('open'); return; }
      var b = e.target.closest('[data-f]'); if (!b || !box) return;
      var f = b.dataset.f, v = b.dataset.v, el = box;
      try { doc.execCommand('styleWithCSS', false, true); } catch (er) {}
      if (f === 'bold' || f === 'italic' || f === 'underline') doc.execCommand(f);
      else if (f === 'color') doc.execCommand('foreColor', false, v);
      else if (f === 'mark') { if (v) doc.execCommand('hiliteColor', false, v); else { doc.execCommand('hiliteColor', false, 'transparent'); } }
      else if (f === 'size') {
        doc.execCommand('fontSize', false, '7');
        el.querySelectorAll('font[size="7"],[style*="xxx-large"],[style*="-webkit-xxx-large"]').forEach(function (n) {
          if (n.tagName === 'FONT') { var sp = doc.createElement('span'); while (n.firstChild) sp.appendChild(n.firstChild); n.parentNode.replaceChild(sp, n); n = sp; }
          n.style.fontSize = v ? v + 'em' : '';
        });
      } else if (f === 'clear') { doc.execCommand('removeFormat'); doc.execCommand('hiliteColor', false, 'transparent'); }
      bar.querySelectorAll('.open').forEach(function (x) { x.classList.remove('open'); });
      el.dispatchEvent(new Event('input', {bubbles: true}));
      setTimeout(place, 0);
    });
    doc.__ptFmt = bar; return bar;
  }
  var safeUrl = function (u) { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { var x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
  var get = function (o, path) { return String(path).split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); };
  var hex = function (c, d) { return /^#[0-9a-fA-F]{6}$/.test(c || '') ? c : d; };

  // ---------- video links ----------
  function parseVideo(raw) {
    var url = String(raw || '').trim(); if (!url) return null;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    var u; try { u = new URL(url); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\.|^m\./, ''), p = u.pathname, m;
    if (h === 'youtu.be') { m = p.match(/^\/([\w-]{6,})/); if (m) return {kind: 'youtube', id: m[1], thumb: 'https://i.ytimg.com/vi/' + m[1] + '/hqdefault.jpg'}; }
    if (/(^|\.)youtube(-nocookie)?\.com$/.test(h)) {
      var id = u.searchParams.get('v') || ((p.match(/^\/(?:embed|shorts|live|v)\/([\w-]{6,})/) || [])[1]);
      if (id) return {kind: 'youtube', id: id, thumb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'};
    }
    if (/(^|\.)vimeo\.com$/.test(h)) { m = p.match(/(?:\/video)?\/(\d{5,})(?:\/([\w]+))?/); if (m) return {kind: 'vimeo', id: m[1], hash: u.searchParams.get('h') || m[2] || ''}; }
    if (/(^|\.)loom\.com$/.test(h)) { m = p.match(/\/(?:share|embed)\/([\w]+)/); if (m) return {kind: 'iframe', label: 'Loom', src: 'https://www.loom.com/embed/' + m[1] + '?hide_owner=true&hide_share=true&hide_title=true'}; }
    if (/(^|\.)(wistia\.com|wistia\.net)$/.test(h)) { m = p.match(/\/(?:medias|embed\/iframe|iframe)\/([\w]+)/); if (m) return {kind: 'iframe', label: 'Wistia', src: 'https://fast.wistia.net/embed/iframe/' + m[1] + '?videoFoam=true'}; }
    if (h === 'drive.google.com') { m = p.match(/\/file\/d\/([\w-]+)/); if (m) return {kind: 'iframe', label: 'Google Drive', src: 'https://drive.google.com/file/d/' + m[1] + '/preview'}; }
    if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(p) || /firebasestorage\.googleapis\.com$/.test(h)) return {kind: 'file', src: u.href};
    return null;
  }
  // which video services give watch-time stats
  var TRACKABLE = {youtube: 1, vimeo: 1, file: 1};

  // ---------- small helpers ----------
  function loadScript(src, ready) {
    if (ready()) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.querySelector('script[src="' + src + '"]');
      if (!s) { s = document.createElement('script'); s.src = src; s.async = true; document.head.appendChild(s); }
      var t0 = Date.now(); (function wait() { if (ready()) return res(); if (Date.now() - t0 > 15000) return rej(new Error('load')); setTimeout(wait, 80); })();
    });
  }
  function fmtTime(s) { s = Math.max(0, Math.round(s || 0)); var m = Math.floor(s / 60), x = s % 60; return m + ':' + (x < 10 ? '0' : '') + x; }
  var ICON = {
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
    full: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };

  // ---------- styles (once) ----------
  var CSS = [
    '.vsl{--hf:"Inter Tight";--acc:#3730B3;--acc-ink:#fff;--bg:#FAF9F7;--sheet:#fff;--ink:#0C0E13;--mut:#5C6170;--line:#E8E6E1;--soft:#F3F2EF;font-family:Inter,system-ui,sans-serif;color:var(--ink);background:var(--bg);min-height:100%;-webkit-font-smoothing:antialiased;line-height:1.5;}',
    '.vsl.dark{--bg:#0C0E13;--sheet:#15171E;--ink:#F4F4F6;--mut:#A2A6B3;--line:#262935;--soft:#1B1E27;}',
    '.vsl *{box-sizing:border-box;} .vsl a{color:inherit;}',
    '.vsl .v-wrap{max-width:980px;margin:0 auto;padding-left:24px;padding-right:24px;}',
    '.vsl .v-top{display:flex;align-items:center;justify-content:center;gap:10px;padding-top:26px;font:700 17px var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.02em;}',
    '.vsl .v-top img{height:34px;width:auto;max-width:180px;object-fit:contain;}',
    '.vsl .v-hero{text-align:center;padding-top:42px;padding-bottom:30px;}',
    '.vsl .v-eb{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:color-mix(in srgb,var(--acc) 10%,transparent);color:var(--acc);font:600 12.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;}',
    '.vsl.dark .v-eb{color:color-mix(in srgb,var(--acc) 45%,#fff);}',
    '.vsl h1{font:700 clamp(30px,4.6vw,52px)/1.06 var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.04em;margin:18px auto 0;max-width:880px;}',
    '.vsl .v-sub{margin:18px auto 0;max-width:680px;color:var(--mut);font-size:clamp(16px,1.6vw,19px);line-height:1.55;}',
    // the player
    '.vsl .v-player{position:relative;margin:0 auto;max-width:900px;border-radius:18px;overflow:hidden;background:#000;aspect-ratio:16/9;box-shadow:0 40px 80px -40px rgba(12,14,19,.55),0 0 0 1px rgba(12,14,19,.06);}',
    '.vsl .v-player > .v-media,.vsl .v-player iframe,.vsl .v-player video{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;object-fit:contain;background:#000;}',
    '.vsl .v-player .v-media iframe{pointer-events:none;}',
    '.vsl .v-player.v-free .v-media iframe{pointer-events:auto;}',
    '.vsl .v-ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;cursor:pointer;background:transparent;border:0;padding:0;color:#fff;font:inherit;}',
    '.vsl .v-poster{position:absolute;inset:0;background:#0C0E13 center/cover no-repeat;}',
    '.vsl .v-poster::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,.35));}',
    '.vsl .v-big{position:relative;z-index:1;width:88px;height:88px;border-radius:50%;background:var(--acc);color:var(--acc-ink);display:flex;align-items:center;justify-content:center;box-shadow:0 18px 40px -10px rgba(0,0,0,.5);transition:transform .2s;}',
    '.vsl .v-ov:hover .v-big{transform:scale(1.06);}',
    '.vsl .v-big svg{margin-left:4px;}',
    '.vsl .v-unmute{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:12px;padding:22px 30px;border-radius:18px;background:color-mix(in srgb,var(--acc) 92%,#000);color:var(--acc-ink);text-align:center;box-shadow:0 20px 50px -12px rgba(0,0,0,.6);animation:vslPulse 2.2s ease-in-out infinite;}',
    '.vsl .v-unmute b{font:700 18px var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.01em;} .vsl .v-unmute small{font-size:13.5px;opacity:.85;}',
    '@keyframes vslPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}',
    '.vsl .v-paused{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:14px;}',
    '.vsl .v-paused span{padding:8px 14px;border-radius:999px;background:rgba(0,0,0,.55);font:600 13.5px Inter,sans-serif;}',
    '.vsl .v-bar{position:absolute;left:0;right:0;bottom:0;height:6px;background:rgba(255,255,255,.18);z-index:2;pointer-events:none;}',
    '.vsl .v-bar i{display:block;height:100%;width:0;background:var(--acc);transition:width .25s linear;}',
    '.vsl .v-ctrl{position:absolute;right:12px;bottom:16px;z-index:3;display:flex;gap:8px;opacity:0;transition:opacity .2s;}',
    '.vsl .v-player:hover .v-ctrl,.vsl .v-player.v-show-ctrl .v-ctrl{opacity:1;}',
    '.vsl .v-ctrl button{width:36px;height:36px;border-radius:10px;border:0;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;}',
    '.vsl .v-resume{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;background:rgba(8,9,14,.72);backdrop-filter:blur(2px);}',
    '.vsl .v-resume div{background:var(--sheet);color:var(--ink);border-radius:16px;padding:22px 24px;text-align:center;max-width:340px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);}',
    '.vsl .v-resume b{display:block;font:700 18px var(--hf,"Inter Tight"),Inter,sans-serif;} .vsl .v-resume p{margin:6px 0 16px;color:var(--mut);font-size:14px;}',
    '.vsl .v-resume .v-row{display:flex;gap:8px;justify-content:center;}',
    // the button
    '.vsl .v-cta{text-align:center;padding-top:34px;padding-bottom:10px;}',
    '.vsl .v-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:62px;padding:0 34px;border-radius:14px;border:0;background:var(--acc);color:var(--acc-ink);font:700 18px var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.01em;text-decoration:none;cursor:pointer;box-shadow:0 18px 40px -16px color-mix(in srgb,var(--acc) 80%,transparent);transition:transform .15s,box-shadow .15s;}',
    '.vsl .v-btn:hover{transform:translateY(-1px);box-shadow:0 22px 44px -14px color-mix(in srgb,var(--acc) 85%,transparent);}',
    '.vsl .v-btn.sm{min-height:46px;padding:0 20px;font-size:15px;border-radius:12px;}',
    '.vsl .v-btn.ghost{background:transparent;color:var(--ink);box-shadow:none;border:1px solid var(--line);}',
    '.vsl .v-note{margin-top:12px;color:var(--mut);font-size:14px;}',
    '.vsl .v-later{display:inline-flex;align-items:center;gap:8px;margin-top:12px;padding:6px 12px;border-radius:999px;background:var(--soft);color:var(--mut);font:600 12.5px Inter,sans-serif;}',
    '.vsl .v-hide{display:none !important;}',
    '.vsl .v-appear{animation:vslIn .6s cubic-bezier(.2,.8,.2,1) both;}',
    '@keyframes vslIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
    // sections
    '.vsl .v-sec{padding-top:64px;}',
    '.vsl .v-sec h2{font:700 clamp(24px,3vw,34px)/1.12 var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.035em;margin:0 0 26px;text-align:center;}',
    '.vsl .v-bul{list-style:none;margin:0 auto;padding:0;max-width:720px;display:flex;flex-direction:column;gap:12px;}',
    '.vsl .v-bul li{display:flex;gap:14px;align-items:flex-start;padding:16px 18px;border-radius:14px;background:var(--sheet);border:1px solid var(--line);font-size:16px;}',
    '.vsl .v-bul li i{flex:none;width:26px;height:26px;border-radius:8px;background:var(--acc);color:var(--acc-ink);display:flex;align-items:center;justify-content:center;margin-top:-1px;}',
    '.vsl .v-proof{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;}',
    '.vsl .v-q{display:flex;flex-direction:column;padding:22px;border-radius:16px;background:var(--sheet);border:1px solid var(--line);}',
    '.vsl .v-q .r{align-self:flex-start;padding:5px 10px;border-radius:8px;background:color-mix(in srgb,var(--acc) 10%,transparent);color:var(--acc);font:700 13px Inter,sans-serif;margin-bottom:12px;}',
    '.vsl.dark .v-q .r{color:color-mix(in srgb,var(--acc) 45%,#fff);}',
    '.vsl .v-q p{margin:0;font-size:15.5px;line-height:1.6;flex:1;}',
    '.vsl .v-who{display:flex;align-items:center;gap:12px;margin-top:18px;}',
    '.vsl .v-who img,.vsl .v-who .ini{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none;background:var(--soft);display:flex;align-items:center;justify-content:center;font:700 15px Inter,sans-serif;color:var(--mut);}',
    '.vsl .v-who b{display:block;font-size:14.5px;} .vsl .v-who small{display:block;color:var(--mut);font-size:13px;}',
    '.vsl .v-host{display:flex;gap:28px;align-items:center;max-width:820px;margin:0 auto;padding:28px;border-radius:20px;background:var(--sheet);border:1px solid var(--line);}',
    '.vsl .v-host img{width:150px;height:150px;border-radius:18px;object-fit:cover;flex:none;}',
    '.vsl .v-host h3{margin:0;font:700 22px var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.02em;} .vsl .v-host .ro{color:var(--acc);font-weight:600;font-size:14px;margin-top:2px;}',
    '.vsl.dark .v-host .ro{color:color-mix(in srgb,var(--acc) 45%,#fff);}',
    '.vsl .v-host p{margin:12px 0 0;color:var(--mut);font-size:15.5px;line-height:1.65;}',
    '.vsl .v-faq{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:10px;}',
    '.vsl .v-faq details{border-radius:14px;background:var(--sheet);border:1px solid var(--line);padding:0 20px;}',
    '.vsl .v-faq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;gap:16px;align-items:center;padding:18px 0;font:600 16px Inter,sans-serif;}',
    '.vsl .v-faq summary::-webkit-details-marker{display:none;}',
    '.vsl .v-faq summary svg{flex:none;transition:transform .2s;color:var(--mut);} .vsl .v-faq details[open] summary svg{transform:rotate(45deg);}',
    '.vsl .v-faq details p{margin:0 0 18px;color:var(--mut);font-size:15px;line-height:1.65;}',
    // the application form
    '.vsl .v-form{max-width:620px;margin:0 auto;padding:30px;border-radius:20px;background:var(--sheet);border:1px solid var(--line);box-shadow:0 30px 60px -40px rgba(12,14,19,.35);}',
    '.vsl .v-form h2{margin-bottom:8px;} .vsl .v-form .fs{text-align:center;color:var(--mut);margin:0 0 22px;}',
    '.vsl .v-f{margin-bottom:14px;} .vsl .v-f label{display:block;font:600 13.5px Inter,sans-serif;margin-bottom:6px;}',
    '.vsl .v-f input,.vsl .v-f textarea,.vsl .v-f select{width:100%;min-height:48px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:400 15.5px Inter,sans-serif;}',
    '.vsl .v-f textarea{min-height:90px;resize:vertical;}',
    '.vsl .v-f input:focus,.vsl .v-f textarea:focus,.vsl .v-f select:focus{outline:none;border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 18%,transparent);}',
    '.vsl .v-chs{display:flex;flex-wrap:wrap;gap:8px;} .vsl .v-chs label{display:inline-flex;align-items:center;gap:8px;margin:0;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);font-weight:500;cursor:pointer;}',
    '.vsl .v-chs input{width:auto;min-height:0;accent-color:var(--acc);} .vsl .v-chs label:has(input:checked){border-color:var(--acc);background:color-mix(in srgb,var(--acc) 8%,var(--bg));}',
    '.vsl .v-form .v-btn{width:100%;margin-top:8px;}',
    '.vsl .v-err{color:#C2373C;font-size:13.5px;margin-top:10px;text-align:center;}',
    '.vsl .v-thanks{text-align:center;padding:10px 0;} .vsl .v-thanks i{width:56px;height:56px;border-radius:50%;background:var(--acc);color:var(--acc-ink);display:inline-flex;align-items:center;justify-content:center;}',
    '.vsl .v-thanks h2{margin:16px 0 6px;} .vsl .v-thanks p{color:var(--mut);margin:0;}',
    '.vsl .m-ok{text-align:center;padding:6px 0 2px;container-type:inline-size;}',
    '.vsl .m-ok>*{animation:vslIn .55s cubic-bezier(.2,.8,.2,1) both;}',
    '.vsl .m-ok>*:nth-child(2){animation-delay:.12s} .vsl .m-ok>*:nth-child(3){animation-delay:.18s} .vsl .m-ok>*:nth-child(4){animation-delay:.26s} .vsl .m-ok>*:nth-child(5){animation-delay:.34s} .vsl .m-ok>*:nth-child(6){animation-delay:.42s} .vsl .m-ok>*:nth-child(7){animation-delay:.5s}',
    '.vsl .m-seal{position:relative;width:64px;height:64px;margin:0 auto;}',
    '.vsl .m-seal svg{position:absolute;inset:0;width:64px;height:64px;}',
    '.vsl .m-seal .m-ring{fill:var(--acc);transform-origin:50% 50%;animation:mPop .5s cubic-bezier(.2,1.3,.4,1) .05s both;}',
    '.vsl .m-seal .m-halo{fill:none;stroke:var(--acc);stroke-width:1.5;opacity:0;transform-origin:50% 50%;animation:mHalo 1.1s ease-out .35s both;}',
    '.vsl .m-seal .m-tick{fill:none;stroke:var(--acc-ink);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;animation:mDraw .45s cubic-bezier(.65,0,.35,1) .4s forwards;}',
    '@keyframes mPop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}',
    '@keyframes mHalo{0%{opacity:.45;transform:scale(1)}100%{opacity:0;transform:scale(1.55)}}',
    '@keyframes mDraw{to{stroke-dashoffset:0}}',
    '.vsl .m-ok h2{margin:18px 0 8px;}',
    '.vsl .m-ok>p{color:var(--mut);margin:0 auto;max-width:440px;}',
    '.vsl .m-to{display:inline-flex;align-items:center;gap:10px;max-width:100%;margin:18px auto 0;padding:7px 8px 7px 14px;border:1px solid var(--line);border-radius:999px;font-size:14px;color:var(--ink);background:color-mix(in srgb,var(--ink) 3%,transparent);}',
    '.vsl .m-to span{min-width:0;overflow-wrap:anywhere;text-align:left} .vsl .m-to b{font-weight:600}',
    '.vsl .m-fix{flex:none;border:0;background:transparent;color:var(--mut);font:500 13px Inter,sans-serif;padding:4px 10px;border-radius:999px;cursor:pointer;transition:background-color .15s ease,color .15s ease;}',
    '.vsl .m-fix:hover{background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink);}',
    '.vsl .m-go{margin-top:22px;} .vsl .m-go .v-btn svg{transition:transform .2s ease} .vsl .m-go .v-btn:hover svg{transform:translateX(3px)}',
    '.vsl .m-steps{list-style:none;margin:26px 0 0;padding:20px 0 0;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr;gap:2px;text-align:left;}',
    '@container (min-width:620px){.vsl .m-steps{grid-template-columns:repeat(3,1fr);gap:12px;}}',
    '.vsl .m-steps li{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;line-height:1.45;color:var(--mut);padding:10px;border-radius:12px;transition:background-color .2s ease,transform .2s ease;}',
    '@media (hover:hover){.vsl .m-steps li:hover{background:color-mix(in srgb,var(--ink) 4%,transparent);transform:translateY(-1px);}}',
    '.vsl .m-steps li b{display:block;color:var(--ink);font-weight:600;font-size:14px;margin-bottom:2px;}',
    '.vsl .m-steps em{flex:none;width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font:600 12px Inter,sans-serif;font-style:normal;color:var(--ink);border:1px solid var(--line);}',
    '.vsl .m-steps li.on em{background:var(--acc);border-color:var(--acc);color:var(--acc-ink);}',
    '.vsl .m-note{margin:16px 0 0;font-size:12.5px;color:var(--mut);}',
    '@media (max-width:640px){.vsl .m-to{font-size:13px;border-radius:16px;}}',
    '@media (prefers-reduced-motion:reduce){.vsl .m-ok>*,.vsl .m-seal .m-ring{animation:none} .vsl .m-seal .m-halo{display:none} .vsl .m-seal .m-tick{animation:none;stroke-dashoffset:0}}',
    '.vsl .v-priv{text-align:center;color:var(--mut);font-size:12.5px;margin-top:12px;}',
    '.vsl .v-foot{margin-top:80px;padding-top:30px;padding-bottom:40px;border-top:1px solid var(--line);text-align:center;color:var(--mut);font-size:12.5px;line-height:1.6;}',
    '.vsl .v-foot a{color:var(--mut);}',
    // sticky bar
    '.vsl .v-sticky{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;align-items:center;justify-content:center;gap:18px;padding:12px 20px calc(12px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--sheet) 94%,transparent);backdrop-filter:blur(10px);border-top:1px solid var(--line);transform:translateY(110%);transition:transform .3s ease;}',
    '.vsl .v-sticky.on{transform:none;} .vsl .v-sticky b{font:600 15px Inter,sans-serif;}',
    '.vsl.v-prev .v-sticky{position:sticky;} .vsl.v-ed .v-sticky{transform:none;} .vsl.v-ed .v-sticky:hover{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--acc) 40%,transparent);} .vsl .v-sticky > .v-tools.v-tools-st{top:-40px;} .vsl .v-sticky:hover > .v-tools{opacity:1;pointer-events:auto;}',
    // calendar modal
    '.vsl-modal{position:fixed;inset:0;z-index:9999;background:rgba(8,9,14,.66);display:flex;align-items:center;justify-content:center;padding:20px;animation:vslIn .25s ease both;}',
    '.vsl-modal .box{position:relative;width:min(1000px,100%);height:min(760px,92vh);border-radius:18px;overflow:hidden;background:#fff;}',
    '.vsl-modal iframe{width:100%;height:100%;border:0;}',
    '.vsl-modal .cls{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;border:0;background:#0C0E13;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2;}',
    '@media (max-width:640px){.vsl .v-wrap{padding-left:16px;padding-right:16px;} .vsl .v-hero{padding-top:28px;padding-bottom:22px;} .vsl .v-sec{padding-top:48px;} .vsl .v-sec h2{font-size:24px;} .vsl .v-sub{font-size:16px;} .vsl .v-player{border-radius:12px;margin:0 -4px;} .vsl .v-big{width:72px;height:72px;} .vsl .v-btn{width:100%;padding:0 18px;font-size:17px;} .vsl .v-host{flex-direction:column;text-align:center;padding:22px;} .vsl .v-host img{width:120px;height:120px;} .vsl .v-form{padding:22px 18px;} .vsl .v-sticky b{display:none;} .vsl .v-sticky .v-btn{width:100%;}}',
    '.vsl.v-phone .v-wrap{padding-left:16px;padding-right:16px;} .vsl.v-phone .v-hero{padding-top:28px;padding-bottom:22px;} .vsl.v-phone h1{font-size:30px;} .vsl.v-phone .v-sec{padding-top:48px;} .vsl.v-phone .v-sec h2{font-size:24px;} .vsl.v-phone .v-sub{font-size:16px;} .vsl.v-phone .v-proof{grid-template-columns:1fr;} .vsl.v-phone .v-form{padding:22px 18px;} .vsl.v-phone .v-player{border-radius:12px;} .vsl.v-phone .v-btn{width:100%;padding:0 18px;font-size:17px;} .vsl.v-phone .v-host{flex-direction:column;text-align:center;} .vsl.v-phone .v-sticky b{display:none;} .vsl.v-phone .v-sticky .v-btn{width:100%;}',
      // layouts
    '.vsl .v-hero.v-left{text-align:left;} .vsl .v-hero.v-left h1,.vsl .v-hero.v-left .v-sub{margin-left:0;}',
    '.vsl .v-hero.v-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:44px;align-items:center;text-align:left;max-width:1200px;}',
    '.vsl .v-split h1{font-size:clamp(26px,2.6vw,40px);margin-left:0;} .vsl .v-split .v-sub{margin-left:0;}',
    '.vsl.v-phone .v-hero.v-split{grid-template-columns:1fr;gap:22px;text-align:center;} .vsl.v-phone .v-split h1,.vsl.v-phone .v-split .v-sub{margin-left:auto;}',
    '@media (max-width:820px){.vsl .v-hero.v-split{grid-template-columns:1fr;gap:22px;text-align:center;} .vsl .v-split h1,.vsl .v-split .v-sub{margin-left:auto;}}',
    '.vsl .v-vw{margin:0 auto;} .vsl .v-vw-medium{max-width:720px;} .vsl .v-vw-large{max-width:900px;} .vsl .v-vw-full{max-width:1200px;} .vsl .v-vw .v-player{max-width:none;}',
    '.vsl .v-text{max-width:760px;} .vsl .v-text h2{text-align:left;} .vsl .v-al-center .v-text,.vsl .v-al-center .v-text h2{text-align:center;} .vsl .v-text p{font-size:17px;line-height:1.7;color:var(--mut);margin:0;} .vsl .v-text h2{margin-bottom:14px;}',
    '.vsl .v-img{text-align:center;} .vsl .v-img img{max-width:100%;border-radius:16px;display:block;margin:0 auto;} .vsl .v-img-medium img{max-width:620px;} .vsl .v-img-small img{max-width:380px;}',
    '.vsl .v-cap{margin-top:10px;color:var(--mut);font-size:13.5px;}',
    '.vsl .v-space-small{height:24px;} .vsl .v-space-medium{height:56px;} .vsl .v-space-large{height:110px;}',
    // block backgrounds and alignment
    '.vsl .v-blk{position:relative;}',
    '.vsl .v-bg-dark{background:#0B1120;color:#F4F5F8;--ink:#F4F5F8;--mut:rgba(244,245,248,.66);--sheet:rgba(255,255,255,.05);--line:rgba(255,255,255,.1);--soft:#111a2e;--bg:#0B1120;padding:8px 0 72px;margin-top:64px;}',
    '.vsl .v-bg-dark > section,.vsl .v-bg-dark > header,.vsl .v-bg-dark > div > section{padding-top:64px;} .vsl .v-bg-dark .v-mi{border-color:rgba(255,255,255,.1);box-shadow:0 18px 40px -20px rgba(0,0,0,.8);} .vsl .v-bg-dark .v-gb-0 .v-mi img,.vsl .v-bg-dark .v-gb-0 .v-gi img{mix-blend-mode:normal;}',
    '.vsl .v-bg-dark .v-q{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);} .vsl .v-bg-dark .v-eb{background:rgba(255,255,255,.1);color:#fff;} .vsl .v-bg-dark .v-additem,.vsl .v-bg-dark .v-gadd{color:#fff;border-color:rgba(255,255,255,.25);}',
    '.vsl .v-bg-soft{background:var(--soft);padding:8px 0 64px;margin-top:48px;} .vsl .v-bg-soft > .v-sec:first-of-type,.vsl .v-bg-soft > section{padding-top:56px;}',
    '.vsl .v-bg-accent{background:var(--acc);color:var(--acc-ink);--ink:var(--acc-ink);--mut:color-mix(in srgb,var(--acc-ink) 78%,transparent);--sheet:color-mix(in srgb,var(--acc-ink) 8%,transparent);--line:color-mix(in srgb,var(--acc-ink) 18%,transparent);--soft:color-mix(in srgb,var(--acc-ink) 10%,transparent);padding:8px 0 64px;margin-top:48px;}',
    '.vsl .v-bg-accent > section,.vsl .v-bg-accent > header{padding-top:56px;} .vsl .v-bg-accent .v-btn{background:var(--acc-ink);color:var(--acc);} .vsl .v-bg-accent .v-eb,.vsl .v-bg-accent .v-q .r,.vsl .v-bg-accent .ro{color:var(--acc-ink);background:color-mix(in srgb,var(--acc-ink) 14%,transparent);}',
    '.vsl .v-bg-accent .v-additem{color:var(--acc-ink);} .vsl .v-bg-accent .v-bul li i{background:var(--acc-ink);color:var(--acc);} .vsl .v-bg-accent .v-f input,.vsl .v-bg-accent .v-f textarea{background:#fff;color:#0C0E13;}',
    '.vsl .v-al-left .v-sec h2,.vsl .v-al-left .v-hero,.vsl .v-al-left .v-cta,.vsl .v-al-left .v-img,.vsl .v-al-left .v-form h2,.vsl .v-al-left .fs{text-align:left;} .vsl .v-al-left h1,.vsl .v-al-left .v-sub,.vsl .v-al-left .v-bul,.vsl .v-al-left .v-faq,.vsl .v-al-left .v-text,.vsl .v-al-left .v-form{margin-left:0;}',
    '.vsl .v-al-left .v-wrap{max-width:980px;} .vsl .v-al-center .v-hero{text-align:center;}',
    // editing in the preview
    '.vsl.v-ed [data-ed]{outline:none;border-radius:6px;cursor:text;transition:box-shadow .12s;min-width:30px;display:inline-block;}',
    '.vsl.v-ed h1[data-ed],.vsl.v-ed h2[data-ed],.vsl.v-ed p[data-ed],.vsl.v-ed div[data-ed],.vsl.v-ed h3[data-ed]{display:block;}',
    '.vsl.v-ed [data-ed]:hover{box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 35%,transparent);} .vsl.v-ed [data-ed]:focus{box-shadow:0 0 0 2px var(--acc);background:color-mix(in srgb,var(--acc) 5%,transparent);}',
    '.vsl.v-ed [data-ed]:empty::before{content:attr(data-ph);opacity:.38;}',
    '.vsl.v-ed .v-blk:hover{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--acc) 40%,transparent);}',
    '.vsl .v-tools{position:absolute;top:8px;right:8px;z-index:20;display:flex;align-items:center;gap:2px;padding:4px;border-radius:10px;background:#0C0E13;color:#fff;opacity:0;pointer-events:none;transition:opacity .15s;box-shadow:0 10px 24px -10px rgba(0,0,0,.5);}',
    '.vsl .v-blk:hover > .v-tools{opacity:1;pointer-events:auto;}',
    '.vsl .v-tools .v-tl{font:600 11.5px Inter,sans-serif;padding:0 8px 0 6px;opacity:.85;white-space:nowrap;}',
    '.vsl .v-tools button{width:26px;height:26px;border:0;border-radius:7px;background:none;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;} .vsl .v-tools button:hover{background:rgba(255,255,255,.16);} .vsl .v-tools button:disabled{opacity:.3;cursor:default;}',
    '.vsl .v-tools .v-drag{cursor:grab;}',
    '.vsl.v-dragging .v-blk{opacity:.85;} .vsl.v-dragging .v-addbar{pointer-events:none;} .vsl .v-drop-b{box-shadow:inset 0 3px 0 var(--acc) !important;} .vsl .v-drop-a{box-shadow:inset 0 -3px 0 var(--acc) !important;}',
    '.vsl .v-addbar{position:relative;height:0;display:flex;justify-content:center;z-index:15;}',
    '.vsl .v-addbtn{position:absolute;top:-14px;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px 0 8px;border-radius:999px;border:0;background:var(--acc);color:var(--acc-ink);font:600 12px Inter,sans-serif;cursor:pointer;opacity:0;transition:opacity .15s;box-shadow:0 8px 20px -8px rgba(0,0,0,.4);}',
    '.vsl .v-addbtn svg{width:14px;height:14px;} .vsl .v-addbar:hover .v-addbtn,.vsl .v-addbar.open .v-addbtn,.vsl .v-blk:hover + .v-addbar .v-addbtn{opacity:1;}',
    '.vsl .v-addbar::before{content:"";position:absolute;left:0;right:0;top:-16px;height:32px;}',
    '.vsl .v-addmenu{position:absolute;top:18px;display:none;gap:4px;padding:5px;border-radius:12px;background:#0C0E13;box-shadow:0 14px 30px -10px rgba(0,0,0,.5);}',
    '.vsl .v-addbar.open .v-addmenu{display:flex;} .vsl .v-addmenu button{border:0;background:none;color:#fff;font:600 12.5px Inter,sans-serif;padding:7px 12px;border-radius:8px;cursor:pointer;} .vsl .v-addmenu button:hover{background:rgba(255,255,255,.16);}',
    '.vsl .v-additem{display:flex;align-items:center;justify-content:center;gap:6px;margin:12px auto 0;height:34px;padding:0 14px;border-radius:10px;border:1px dashed var(--line);background:none;color:var(--acc);font:600 13px Inter,sans-serif;cursor:pointer;}',
    '.vsl .v-additem svg{width:14px;height:14px;} .vsl .v-additem:hover{border-color:var(--acc);}',
    '.vsl .v-delit{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:7px;border:0;background:var(--soft);color:var(--mut);display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:0;padding:0;} .vsl .v-delit svg{width:13px;height:13px;}',
    '.vsl .v-optw{position:relative;} .vsl .v-optw-in{display:block;}',
    '.vsl .v-optx{position:absolute;top:50%;right:10px;transform:translateY(-50%) scale(.92);width:28px;height:28px;border-radius:999px;border:1px solid rgba(12,14,19,.1);background:#fff;color:#55565C;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;opacity:0;pointer-events:none;box-shadow:0 4px 14px -6px rgba(12,14,19,.28);transition:opacity .18s,transform .18s,color .15s,border-color .15s;z-index:3;}',
    '.vsl .v-optx svg{width:12px;height:12px;} .vsl .v-optw:hover > .v-optx,.vsl .v-optw:focus-within > .v-optx{opacity:1;pointer-events:auto;transform:translateY(-50%) scale(1);} .vsl .v-optx:hover{color:#C2373C;border-color:rgba(194,55,60,.35);}',
    '.vsl .v-optw-in > .v-optx{position:static;display:inline-flex;vertical-align:middle;margin-left:10px;transform:scale(.92);} .vsl .v-optw-in:hover > .v-optx,.vsl .v-optw-in:focus-within > .v-optx{transform:scale(1);}',
    '.vsl .v-optback{display:flex;justify-content:center;margin:4px 0 12px;} .vsl .v-al-left .v-optback,.vsl.m-page .m-hero .v-optback,.vsl.m-page .v-blk[data-blk="stats"] .v-optback,.vsl.m-page .v-blk[data-blk="bullets"] .v-optback{justify-content:flex-start;} .vsl.m-page .v-blk[data-blk="stats"] .v-optback{max-width:1040px;margin-left:auto;margin-right:auto;}',
    '.vsl .v-optback button{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 12px;border-radius:999px;border:1px dashed rgba(12,14,19,.2);background:transparent;color:#71717A;font:600 12px Inter,system-ui,sans-serif;cursor:pointer;opacity:.0;transition:opacity .18s,color .15s,border-color .15s;}',
    '.vsl .v-optback button svg{width:11px;height:11px;} .vsl .v-blk:hover .v-optback button,.vsl .v-foot:hover .v-optback button,.vsl .v-optback button:focus-visible{opacity:1;} .vsl .v-optback button:hover{color:#0C0E13;border-color:rgba(12,14,19,.45);}',
    '.vsl.dark .v-optx,.vsl .v-bg-dark .v-optx,.vsl .v-bg-cdark .v-optx{background:#1A1A1D;border-color:rgba(255,255,255,.14);color:#C9C9CF;} .vsl.dark .v-optback button,.vsl .v-bg-dark .v-optback button,.vsl .v-bg-cdark .v-optback button{color:#A1A1AA;border-color:rgba(255,255,255,.22);}',
    '.vsl .v-bul li,.vsl .v-q,.vsl .v-faq-ed{position:relative;} .vsl .v-bul li:hover .v-delit,.vsl .v-q:hover .v-delit,.vsl .v-faq-ed:hover .v-delit{opacity:1;} .vsl .v-delit:hover{color:#C2373C;}',
    '.vsl .v-faq-ed{border-radius:14px;background:var(--sheet);border:1px solid var(--line);padding:16px 20px;} .vsl .v-faq-ed .q{font:600 16px Inter,sans-serif;} .vsl .v-faq-ed p{margin:8px 0 0;color:var(--mut);font-size:15px;line-height:1.65;}',
    '.vsl .v-pick{border:0;background:none;padding:0;cursor:pointer;position:relative;border-radius:inherit;display:inline-block;} .vsl .v-pick:hover{outline:2px solid var(--acc);outline-offset:2px;}',
    '.vsl .v-pick-host{border-radius:18px;flex:none;} .vsl .v-pick-av{border-radius:50%;} .vsl .v-pick-img{display:block;width:100%;border-radius:16px;}',
    '.vsl .v-photo-empty{display:flex;align-items:center;justify-content:center;width:150px;height:150px;border-radius:18px;border:2px dashed var(--line);color:var(--mut);font:600 13px Inter,sans-serif;text-align:center;padding:10px;}',
    '.vsl .v-pick-img .v-photo-empty{width:100%;height:220px;}',
    '.vsl .v-ghost{padding:18px;border:1.5px dashed var(--line);border-radius:14px;color:var(--mut);font-size:13.5px;text-align:center;margin-top:16px;}',
    '.vsl .v-space span{display:none;} .vsl.v-ed .v-space{display:flex;align-items:center;justify-content:center;} .vsl.v-ed .v-space span{display:block;font:600 11px Inter,sans-serif;color:var(--mut);opacity:.6;letter-spacing:.08em;text-transform:uppercase;}'
  ].join('\n');
  CSS += '\n' + [
    // case study: the client strip, the results, the story, the big quote
    '.vsl .c-client{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 34px;padding:18px 24px;border-radius:18px;background:var(--sheet);border:1px solid var(--line);max-width:860px;margin:0 auto;}',
    '.vsl .c-logo{display:flex;align-items:center;justify-content:center;height:44px;min-width:44px;} .vsl .c-logo img{max-height:44px;max-width:150px;object-fit:contain;display:block;}',
    '.vsl .c-fact{display:flex;flex-direction:column;gap:2px;min-width:0;} .vsl .c-fact small{font:600 11px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);} .vsl .c-fact b{font:600 15px Inter,sans-serif;color:var(--ink);}',
    '.vsl .c-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;max-width:900px;margin:0 auto;}',
    '.vsl .c-stat{position:relative;padding:26px 24px 22px;border-radius:18px;background:var(--sheet);border:1px solid var(--line);text-align:left;}',
    '.vsl .c-stat .n{display:block;font:700 clamp(34px,4.4vw,48px)/1 var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.045em;color:var(--acc);}',
    '.vsl.dark .c-stat .n{color:color-mix(in srgb,var(--acc) 45%,#fff);}',
    '.vsl .c-stat .l{display:block;margin-top:10px;font-size:15px;line-height:1.45;color:var(--mut);}',
    '.vsl .c-story{max-width:860px;margin:0 auto;display:flex;flex-direction:column;}',
    '.vsl .c-part{position:relative;display:grid;grid-template-columns:200px minmax(0,1fr);gap:28px;padding:30px 0;border-top:1px solid var(--line);}',
    '.vsl .c-part:first-child{border-top:0;padding-top:0;}',
    '.vsl .c-part .k{display:flex;flex-direction:column;gap:6px;} .vsl .c-part .k i{font:600 13px Inter,sans-serif;font-style:normal;color:var(--acc);font-variant-numeric:tabular-nums;}',
    '.vsl .c-part .k h3{margin:0;font:700 21px/1.2 var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.025em;}',
    '.vsl .c-part p{margin:0;font-size:17px;line-height:1.7;color:color-mix(in srgb,var(--ink) 82%,var(--bg));white-space:normal;}',
    '.vsl .c-quote{max-width:820px;margin:0 auto;text-align:center;}',
    '.vsl .c-quote blockquote{margin:0;font:600 clamp(22px,2.8vw,30px)/1.35 var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.025em;color:var(--ink);}',
    '.vsl .c-quote .mk{display:block;font:700 64px/0.6 Georgia,serif;color:var(--acc);margin-bottom:14px;opacity:.9;}',
    '.vsl .c-quote figcaption{display:inline-flex;align-items:center;gap:12px;margin-top:26px;text-align:left;}',
    '.vsl .c-quote figcaption img,.vsl .c-quote .ini{width:48px;height:48px;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;background:var(--soft);font:600 15px Inter,sans-serif;color:var(--mut);}',
    '.vsl .c-quote figcaption b{display:block;font-size:15.5px;} .vsl .c-quote figcaption small{display:block;color:var(--mut);font-size:14px;}',
    '.vsl .c-read{position:fixed;left:0;top:0;height:3px;width:100%;background:var(--acc);transform-origin:0 50%;transform:scaleX(0);z-index:40;pointer-events:none;}',
    '@media (max-width:640px){.vsl .c-part{grid-template-columns:1fr;gap:10px;padding:24px 0;} .vsl .c-client{justify-content:flex-start;gap:12px 22px;} .vsl .c-stat{padding:20px;}}',
    '.vsl.v-phone .c-part{grid-template-columns:1fr;gap:10px;padding:24px 0;} .vsl.v-phone .c-client{justify-content:flex-start;gap:12px 22px;}',
    '.vsl .c-stat:hover .v-delit,.vsl .c-part:hover .v-delit{opacity:1;pointer-events:auto;}',
    '.vsl .c-quote figcaption b,.vsl .c-quote figcaption small,.vsl .c-fact b{display:block;}',
    '.vsl .c-logo .v-photo-empty{width:96px;height:44px;border-radius:10px;}',
    // lead magnet: the guide's cover next to the headline, the sign-up card, the download screen
    '.vsl .m-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:56px;align-items:center;text-align:left;max-width:1100px;padding-top:56px;padding-bottom:36px;}',
    '.vsl .m-hero h1{margin-left:0;font-size:clamp(32px,3.6vw,52px);} .vsl .m-hero .v-sub{margin-left:0;}',
    '.vsl .m-hero.m-center{grid-template-columns:1fr;text-align:center;gap:34px;max-width:860px;} .vsl .m-hero.m-center h1,.vsl .m-hero.m-center .v-sub{margin-left:auto;} .vsl .m-hero.m-center .m-cover-w{max-width:300px;margin:0 auto;}',
    '.vsl .m-cover-w{display:flex;justify-content:center;} .vsl .m-cover-w .v-pick{display:block;width:100%;max-width:340px;}',
    /* the cover as a premium hardcover: true A4 proportions (nothing cut off), a spine crease on the left, a thin paper edge, soft studio shadows */
    '.vsl .m-cover-w{position:relative;padding:6px 30px 18px 8px;flex-direction:column;align-items:center;}',
    /* the page block: a stack of paper behind the cover, visible on the right and bottom edge */
    '.vsl .m-bk{position:relative;display:block;width:100%;max-width:340px;transition:transform .35s cubic-bezier(.2,.7,.2,1);}',
    '.vsl .m-bk::before{content:"";position:absolute;top:4px;bottom:-5px;left:8px;right:-6px;border-radius:2px 6px 6px 2px;z-index:0;',
    '  background:linear-gradient(180deg,rgba(0,0,0,0) 96%,rgba(12,14,19,.10) 100%),repeating-linear-gradient(90deg,#F6F3EC 0 1px,#E2DDD2 1px 2px);',
    '  box-shadow:0 1px 1px rgba(12,14,19,.10),0 18px 30px -14px rgba(12,14,19,.42),0 46px 80px -36px rgba(12,14,19,.50),26px 54px 90px -44px rgba(12,14,19,.38);}',
    /* the ground shadow under the book */
    '.vsl .m-bk::after{content:"";position:absolute;left:6%;right:-2%;bottom:-20px;height:26px;border-radius:50%;z-index:-1;background:radial-gradient(closest-side,rgba(12,14,19,.30),rgba(12,14,19,0));filter:blur(5px);}',
    '.vsl .m-cover{display:block;width:100%;aspect-ratio:210/297;border-radius:2px 6px 6px 2px;position:relative;z-index:1;overflow:hidden;background:#0D1526;box-shadow:0 1px 2px rgba(12,14,19,.25);}',
    '.vsl .m-cover img{width:100%;height:100%;object-fit:cover;object-position:center;display:block;}',
    /* the spine: a hinge crease near the left edge, with a soft highlight */
    '.vsl .m-cover::before{content:"";position:absolute;left:0;top:0;bottom:0;width:7%;z-index:2;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.50) 0%,rgba(0,0,0,.18) 18%,rgba(255,255,255,.20) 34%,rgba(255,255,255,.04) 48%,rgba(0,0,0,.26) 62%,rgba(0,0,0,.06) 80%,rgba(0,0,0,0) 100%);}',
    /* a soft light falling across the cover, and a fine edge */
    '.vsl .m-cover::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;border-radius:inherit;background:linear-gradient(118deg,rgba(255,255,255,.13) 0%,rgba(255,255,255,.04) 30%,rgba(255,255,255,0) 46%),linear-gradient(180deg,rgba(255,255,255,0) 78%,rgba(0,0,0,.16) 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),inset -1px 0 0 rgba(0,0,0,.3);}',
    '.vsl .m-bk.m-open{cursor:pointer;} .vsl .m-bk.m-open:hover{transform:translateY(-4px);}',
    /* every picture is shown whole, at its own shape (nothing cut off) */
    '.vsl .v-gal-g{display:block;columns:3;column-gap:16px;margin-top:10px;}',
    '.vsl .v-gs-s .v-gal-g{columns:4;column-gap:14px;} .vsl .v-gs-l .v-gal-g{columns:2;} .vsl .v-gs-xl .v-gal-g{columns:1;max-width:760px;margin-left:auto;margin-right:auto;}',
    '.vsl .v-gi{position:relative;margin:0 0 16px;break-inside:avoid;-webkit-column-break-inside:avoid;display:block;border-radius:14px;overflow:hidden;background:rgba(12,14,19,.04);box-shadow:0 1px 2px rgba(12,14,19,.06),0 12px 30px -16px rgba(12,14,19,.28);transition:transform .25s ease,box-shadow .25s ease;}',
    '.vsl .v-gi:hover{transform:translateY(-2px);box-shadow:0 1px 2px rgba(12,14,19,.06),0 18px 40px -16px rgba(12,14,19,.34);}',
    '.vsl .v-gi img{width:100%;height:auto;display:block;cursor:zoom-in;}',
    '.vsl .v-gal-g .v-gadd{break-inside:avoid;width:100%;}',
    /* the chooser above the pictures (editor only) */
    '.vsl .v-galmode{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 8px;width:fit-content;max-width:100%;box-sizing:border-box;margin:14px auto 0;padding:4px 5px;border-radius:12px;background:#0F1115;box-shadow:0 10px 28px -12px rgba(0,0,0,.45);font:500 12.5px Inter,system-ui,sans-serif;}',
    '.vsl .v-gm-g{display:inline-flex;align-items:center;gap:2px;} .vsl .v-gm-g+.v-gm-g{padding-left:8px;border-left:1px solid rgba(255,255,255,.12);}',
    '.vsl .v-galmode em{font-style:normal;color:rgba(255,255,255,.5);padding:0 6px 0 4px;} .vsl .v-galmode button{border:0;background:transparent;color:#E8EAF0;font:inherit;padding:6px 9px;border-radius:7px;cursor:pointer;} .vsl .v-galmode button:hover{background:rgba(255,255,255,.1);} .vsl .v-galmode button.on{background:#fff;color:#0C0E13;font-weight:600;}',
    /* no box: the pictures sit straight on the page (logos: side by side, centred, white backgrounds blend away) */
    '.vsl .v-gl-grid.v-gb-0 .v-gal-g{columns:auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:28px 48px;margin-top:22px;max-width:none;}',
    '.vsl .v-gb-0 .v-gi{margin:0;background:none;box-shadow:none;border-radius:0;overflow:visible;break-inside:auto;} .vsl .v-gb-0 .v-gi:hover{transform:none;box-shadow:none;}',
    '.vsl .v-gl-grid.v-gb-0 .v-gi img{width:auto;height:auto;cursor:default;mix-blend-mode:multiply;}',
    '.vsl .v-gl-grid.v-gb-0.v-gs-s .v-gi img{max-height:40px;max-width:120px;} .vsl .v-gl-grid.v-gb-0.v-gs-m .v-gi img{max-height:58px;max-width:170px;}',
    '.vsl .v-gl-grid.v-gb-0.v-gs-l .v-gi img{max-height:82px;max-width:230px;} .vsl .v-gl-grid.v-gb-0.v-gs-xl .v-gi img{max-height:120px;max-width:330px;}',
    '.vsl.dark .v-gb-0 .v-gi img,.vsl.dark .v-gb-0 .v-mi img{mix-blend-mode:normal;}',
    '.vsl .v-gl-grid.v-gb-0 .v-gadd{width:auto;aspect-ratio:auto;flex-direction:row;padding:12px 16px;}',
    /* corners */
    '.vsl .v-gr-0 .v-gi,.vsl .v-gr-0 .v-mi,.vsl .v-gr-0 .v-gi img,.vsl .v-gr-0 .v-mi img{border-radius:0 !important;}',
    '.vsl .v-gb-0.v-gr-1 .v-gi img,.vsl .v-gb-0.v-gr-1 .v-mi img{border-radius:12px;}',
    '.vsl .v-mq{position:relative;display:grid;gap:16px;margin:16px -24px 0;}',
    '.vsl:not(.v-prev){overflow-x:clip;} .vsl:not(.v-prev) .v-mq{margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);}',   /* on the live page the wall runs edge to edge */
    '.vsl .v-mq-r{overflow:hidden;contain:paint;padding:4px 0 10px;}',
    '.vsl .v-mq-t{display:flex;align-items:center;gap:16px;width:max-content;animation:vmq 40s linear infinite;will-change:transform;backface-visibility:hidden;}',
    '.vsl .v-mq-r.rev .v-mq-t{animation-direction:reverse;} .vsl .v-mq-r:hover .v-mq-t,.vsl .v-mq.v-off .v-mq-t{animation-play-state:paused;}',
    '@keyframes vmq{from{transform:translateX(0)}to{transform:translateX(calc(-50% - 8px))}}',
    '.vsl .v-mi{position:relative;margin:0;flex:0 0 auto;line-height:0;border-radius:14px;overflow:hidden;border:1px solid rgba(12,14,19,.08);background:#0D0F14;box-shadow:0 1px 2px rgba(12,14,19,.06),0 12px 28px -16px rgba(12,14,19,.35);}',
    '.vsl.dark .v-mi{border-color:rgba(255,255,255,.08);}',
    '.vsl .v-mi img{display:block;width:auto;height:auto;max-height:260px;max-width:min(520px,82vw);cursor:zoom-in;}',
    '.vsl .v-gs-s .v-mi img{max-height:150px;max-width:300px;} .vsl .v-gs-l .v-mi img{max-height:340px;max-width:min(680px,86vw);} .vsl .v-gs-xl .v-mi img{max-height:440px;max-width:min(860px,88vw);}',
    '.vsl .v-gb-0 .v-mi{border:0;background:none;box-shadow:none;} .vsl .v-gb-0 .v-mi img{mix-blend-mode:multiply;}',
    '.vsl .v-mi:hover .v-gdel{opacity:1;} .vsl .v-gadd-row{aspect-ratio:auto;width:100%;flex-direction:row;padding:14px;margin-top:12px;}',
    '.vsl.v-phone .v-mq{margin:14px -16px 0;gap:12px;} .vsl.v-phone .v-mq-t{gap:12px;} .vsl.v-phone .v-mi img{max-height:170px;max-width:300px;}',
    '@media (max-width:640px){.vsl .v-mq{margin:14px -16px 0;gap:12px;} .vsl .v-mq-t{gap:12px;} .vsl .v-mi img{max-height:170px;max-width:300px;}}',
    '@media (prefers-reduced-motion:reduce){.vsl .v-mq-r{overflow-x:auto;} .vsl .v-mq-t{animation:none;} .vsl .v-mi[aria-hidden]{display:none;}}',
    '.vsl .v-gdel{position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(12,14,19,.72);color:#fff;font:600 17px/28px Inter,sans-serif;cursor:pointer;opacity:0;transition:opacity .15s;} .vsl .v-gi:hover .v-gdel{opacity:1;}',
    '.vsl .v-gadd{aspect-ratio:4/3;border:1.5px dashed rgba(12,14,19,.18);border-radius:12px;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:600 14px Inter,sans-serif;color:var(--acc);cursor:pointer;} .vsl .v-gadd small{font:500 12px Inter,sans-serif;color:var(--mut);} .vsl .v-gadd:hover{border-color:var(--acc);}',
    '.vsl.v-phone .v-gal-g{columns:1 !important;} .vsl.v-phone .v-gs-s .v-gal-g{columns:2 !important;} .vsl.v-phone .v-gi{margin-bottom:12px;}',
    '@media (max-width:640px){.vsl .v-gal-g{columns:1 !important;} .vsl .v-gs-s .v-gal-g{columns:2 !important;} .vsl .v-gi{margin-bottom:12px;}}',
    '.vsl.v-phone .v-gl-grid.v-gb-0 .v-gal-g{gap:18px 28px;} .vsl.v-phone .v-gl-grid.v-gb-0 .v-gi img{max-height:56px !important;max-width:150px !important;}',
    '@media (max-width:640px){.vsl .v-gl-grid.v-gb-0 .v-gal-g{gap:18px 28px;} .vsl .v-gl-grid.v-gb-0 .v-gi img{max-height:56px !important;max-width:150px !important;}}',
    '.vsl mark{background:#FEF08A;color:inherit;padding:0 .1em;border-radius:3px;-webkit-box-decoration-break:clone;box-decoration-break:clone;} .vsl u{text-decoration-thickness:.07em;text-underline-offset:.14em;}',
    '.vsl .m-peekw{position:relative;display:flex;flex-direction:column;align-items:center;width:100%;max-width:340px;}',
    '.vsl .m-peek{position:relative;z-index:3;margin-top:40px;display:inline-flex;align-items:center;gap:9px;border:1px solid rgba(12,14,19,.12);cursor:pointer;background:#fff;color:#0C0E13;font:600 13.5px Inter,system-ui,sans-serif;padding:11px 18px;border-radius:999px;box-shadow:0 1px 2px rgba(12,14,19,.06),0 8px 22px -12px rgba(12,14,19,.25);transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease;white-space:nowrap;}',
    '.vsl .m-peek em{font-style:normal;font-weight:500;color:#6B7180;padding-left:9px;border-left:1px solid rgba(12,14,19,.12);}',
    '.vsl .m-peek:hover{transform:translateY(-1px);border-color:rgba(12,14,19,.22);box-shadow:0 1px 2px rgba(12,14,19,.06),0 12px 26px -12px rgba(12,14,19,.32);} .vsl .m-peek svg{width:16px;height:16px;}',
    '.m-pk{position:fixed;inset:0;z-index:2147483000;background:rgba(10,11,15,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:28px;animation:mpkIn .25s ease;}',
    '@keyframes mpkIn{from{opacity:0}to{opacity:1}}',
    '.m-pk-in{position:relative;width:100%;max-width:1060px;max-height:100%;display:flex;flex-direction:column;align-items:center;gap:18px;}',
    '.m-pk-h{text-align:center;color:#fff;} .m-pk-h small{display:block;font:600 11px Inter,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.6);} .m-pk-h b{display:block;margin-top:6px;font:700 20px/1.25 "Inter Tight",Inter,system-ui,sans-serif;letter-spacing:-.01em;}',
    '.m-pk-sp{display:flex;justify-content:center;gap:4px;min-height:0;max-width:100%;}',
    '.m-pk-sp figure{margin:0;background:#fff;box-shadow:0 30px 70px -20px rgba(0,0,0,.6);} .m-pk-sp figure:first-child{border-radius:4px 0 0 4px;} .m-pk-sp figure:last-child{border-radius:0 4px 4px 0;} .m-pk-sp figure:only-child{border-radius:4px;}',
    '.m-pk-sp img{display:block;height:min(68vh,760px);width:auto;max-width:46vw;object-fit:contain;-webkit-user-drag:none;user-select:none;pointer-events:none;}',
    '.m-pk-f{display:flex;align-items:center;gap:16px;background:#fff;border-radius:14px;padding:12px 12px 12px 20px;box-shadow:0 20px 50px -20px rgba(0,0,0,.5);} .m-pk-f p{margin:0;font:500 14.5px Inter,system-ui,sans-serif;color:#2A2D36;}',
    '.m-pk-go{border:0;cursor:pointer;background:var(--acc,#3730B3);color:#fff;font:600 14px Inter,system-ui,sans-serif;padding:11px 18px;border-radius:10px;white-space:nowrap;}',
    '.m-pk-x{position:absolute;top:-6px;right:0;width:40px;height:40px;border-radius:50%;border:0;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;display:flex;align-items:center;justify-content:center;} .m-pk-x:hover{background:rgba(255,255,255,.24);} .m-pk-x svg{width:18px;height:18px;}',
    '@media (max-width:720px){.m-pk{padding:16px;align-items:flex-start;overflow:auto;} .m-pk-in{gap:14px;padding-top:6px;max-height:none;} .m-pk-sp,.m-pk-sp figure{flex:none;} .m-pk-sp{flex-direction:column;gap:12px;} .m-pk-sp figure,.m-pk-sp figure:first-child,.m-pk-sp figure:last-child{border-radius:4px;} .m-pk-sp img{height:auto;width:100%;max-width:100%;} .m-pk-f{flex-direction:column;align-items:stretch;text-align:center;padding:16px;position:sticky;bottom:0;width:100%;} .m-pk-x{position:fixed;top:12px;right:12px;}}',
    '.v-lb{position:fixed;inset:0;z-index:2147483000;background:rgba(8,9,12,.9);display:flex;align-items:center;justify-content:center;padding:40px;}',
    '.v-lb img{max-width:92vw;max-height:86vh;border-radius:10px;box-shadow:0 30px 80px -20px rgba(0,0,0,.6);}',
    '.v-lb button{position:absolute;border:0;background:rgba(255,255,255,.12);color:#fff;width:46px;height:46px;border-radius:50%;font:400 28px/46px Inter,sans-serif;cursor:pointer;} .v-lb button:hover{background:rgba(255,255,255,.22);}',
    '.v-lb .v-lb-x{top:20px;right:20px;} .v-lb .v-lb-p{left:20px;top:50%;margin-top:-23px;} .v-lb .v-lb-n{right:20px;top:50%;margin-top:-23px;}',
    '.v-lb .v-lb-c{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,.75);font:500 13px Inter,sans-serif;}',
    '.vsl .v-opt{font-weight:400;color:var(--mut);font-size:.92em;}',
    '.vsl .v-chs input[type=checkbox]{border-radius:5px;}',
    '.vsl .m-gen{display:flex;flex-direction:column;justify-content:space-between;padding:30px 28px;background:var(--acc);color:var(--acc-ink);text-align:left;}',
    '.vsl .m-gen small{font:600 11px Inter,sans-serif;letter-spacing:.18em;text-transform:uppercase;opacity:.75;}',
    '.vsl .m-gen b{display:block;font:700 clamp(22px,2.4vw,28px)/1.12 var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.03em;margin-top:14px;}',
    '.vsl .m-gen span{font:500 13px Inter,sans-serif;opacity:.8;}',
    '.vsl .m-form{max-width:520px;} .vsl .m-form h2{font-size:clamp(22px,2.4vw,28px);} .vsl .m-form .v-btn{width:100%;justify-content:center;}',
    /* lead magnet pages: one column width for everything (the moving wall is the only thing that runs wider), even spacing */
    '.vsl.m-page .m-hero{max-width:1040px;padding-top:64px;padding-bottom:40px;gap:64px;} .vsl.m-page .v-sec{padding-top:88px;}',
    '.vsl.m-page .v-form,.vsl.m-page .m-form,.vsl.m-page .v-bul,.vsl.m-page .v-text,.vsl.m-page .v-faq,.vsl.m-page .v-proof{max-width:720px;margin-left:auto;margin-right:auto;}',
    '.vsl.m-page .v-sec h2,.vsl.m-page .v-form h2,.vsl.m-page .m-form h2{font-size:clamp(26px,3vw,36px);text-wrap:balance;}',
    '.vsl.m-page .v-text p{text-align:inherit;} .vsl.m-page .v-gl-grid.v-gb-0 .v-gal-g{max-width:820px;margin-left:auto;margin-right:auto;gap:34px 60px;justify-content:center !important;}',
    /* a title (text block) right above a set of pictures reads as one section: no big gap between them */
    '.vsl.m-page .v-blk:has(> .v-text) + .v-blk > .v-gal{padding-top:30px;} .vsl.m-page .v-blk:has(> .v-text) + .v-blk > .v-gal > .v-gal-g{margin-top:0;}',
    '.vsl.m-page .m-cover-w .m-bk,.vsl.m-page .m-peekw{max-width:370px;}',
    '.vsl .m-hcta{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:30px;} .vsl .m-center .m-hcta{justify-content:center;}',
    '.vsl .m-hcta span{display:inline-flex;align-items:center;gap:7px;font-size:13.5px;color:var(--mut);} .vsl .m-hcta span svg{width:15px;height:15px;color:var(--acc);}',
    '.vsl .m-end{display:flex;align-items:center;justify-content:center;gap:44px;text-align:left;max-width:860px;padding-top:72px;padding-bottom:24px;}',
    '.vsl .m-end-cv{flex:none;width:150px;aspect-ratio:210/297;border-radius:2px 6px 6px 2px;overflow:hidden;box-shadow:0 24px 50px -20px rgba(12,14,19,.5),0 2px 6px rgba(12,14,19,.12);transform:rotate(-3deg);} .vsl .m-end-cv img{width:100%;height:100%;object-fit:cover;display:block;}',
    '.vsl .m-end-t h2{font:700 clamp(26px,3vw,36px)/1.12 var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.035em;margin:0 0 10px;text-wrap:balance;} .vsl .m-end-t .v-note{margin:0 0 22px;font-size:15.5px;}',
    '@media (max-width:720px){.vsl .m-end{flex-direction:column;text-align:center;gap:26px;} .vsl .m-end-cv{width:120px;} .vsl.m-page .v-sec{padding-top:64px;}}',
    '@media (max-width:720px){.vsl .m-hcta{justify-content:center;} .vsl.m-page .v-gl-grid.v-gb-0 .v-gal-g{gap:22px 30px;}} .vsl.v-phone.m-page .v-gl-grid.v-gb-0 .v-gal-g{gap:22px 30px;}',
    '.vsl.v-phone .m-end{flex-direction:column;text-align:center;gap:26px;} .vsl.v-phone .m-end-cv{width:120px;} .vsl.v-phone.m-page .v-sec{padding-top:64px;} .vsl.v-phone .m-hcta{justify-content:center;}',
    '.vsl .m-dl{margin-top:22px;} .vsl .m-dl .v-btn{display:inline-flex;}',
    '.vsl .m-trust{display:flex;justify-content:center;gap:18px;flex-wrap:wrap;margin-top:12px;font-size:12.5px;color:var(--mut);}',
    /* ===== lead magnet pages, high-end: a dark hero band with the book, the form card resting on its edge, a numbered list, a dark closing card ===== */
    '.vsl.m-dh{position:relative;}',
    '.vsl.m-dh > .v-top{position:absolute;left:0;right:0;top:0;z-index:5;justify-content:space-between;max-width:1040px;padding-top:28px;color:#fff;}',
    '.vsl.m-dh > .v-top img{filter:brightness(0) invert(1);opacity:.92;}',
    '.vsl .m-topcta{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);color:#fff;font:600 13px Inter,sans-serif;letter-spacing:0;height:38px;padding:0 16px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:background .2s ease,border-color .2s ease;}',
    '.vsl .m-topcta:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.3);} .vsl .m-topcta svg{width:14px;height:14px;}',
    '.vsl.m-dh .v-blk[data-blk="hero"]{position:relative;background-color:#0B1120;color:#F4F5F8;--ink:#F4F5F8;--mut:rgba(244,245,248,.64);overflow:hidden;',
    '  background-image:radial-gradient(90% 70% at 50% -10%,rgba(255,255,255,.07),rgba(255,255,255,0) 60%);}',
    /* the grid fades out towards the edges and the bottom */
    '.vsl.m-dh .v-blk[data-blk="hero"]::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.14),rgba(255,255,255,0));}',
    '.vsl.m-dh .m-hero{position:relative;z-index:1;padding-top:150px;padding-bottom:150px;}',
    '.vsl.m-dh .m-hero h1{color:#fff;font-size:clamp(36px,3.8vw,54px);line-height:1.06;letter-spacing:-.032em;font-weight:650;}',
    '.vsl.m-dh .m-hero h1:has(mark){color:rgba(255,255,255,.7);}',
    '.vsl.m-dh .m-hero .v-sub{color:rgba(244,245,248,.66);font-size:18px;line-height:1.6;max-width:540px;}',
    '.vsl.m-dh .m-hero .v-eb{background:rgba(255,255,255,.06);color:rgba(255,255,255,.86);border:1px solid rgba(255,255,255,.12);letter-spacing:.14em;font-size:11.5px;}',
    /* a highlight in the headline shows as coloured words on the dark band, in the colour you picked */
    '.vsl.m-dh .m-hero h1 mark{background:none !important;color:#fff;padding:0;}',
    '.vsl.m-dh .m-hcta{margin-top:40px;} .vsl.m-dh .m-hcta .v-btn{background:#fff;color:#0B1120;box-shadow:none;border-radius:12px;} .vsl.m-dh .m-hcta .v-btn:hover{background:#EDEFF4;}',
    '.vsl.m-dh .m-hcta span{color:rgba(244,245,248,.55);} .vsl.m-dh .m-hcta span svg{color:rgba(244,245,248,.55);}',
    /* the book on the dark band: a faint floor light under it */
    '.vsl.m-dh .m-bk::after{background:radial-gradient(closest-side,rgba(0,0,0,.7),rgba(0,0,0,0));bottom:-24px;height:30px;}',
    '.vsl.m-dh .m-cover-w{padding-bottom:8px;} .vsl.m-dh .m-peek{margin-top:44px;background:rgba(255,255,255,.06);color:#fff;border-color:rgba(255,255,255,.16);box-shadow:none;backdrop-filter:blur(8px);}',
    '.vsl.m-dh .m-peek:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.28);} .vsl.m-dh .m-peek em{color:rgba(255,255,255,.55);border-left-color:rgba(255,255,255,.16);}',
    /* the form card rests on the edge of the dark band */
    '.vsl.m-dh .v-blk[data-blk="hero"] + .v-blk[data-blk="form"] > .v-sec,.vsl.m-dh .v-blk[data-blk="hero"] + .v-addbar + .v-blk[data-blk="form"] > .v-sec{padding-top:0;margin-top:-84px;position:relative;z-index:2;}',
    '.vsl.m-page .m-form{max-width:560px;padding:40px 40px 32px;border-radius:22px;box-shadow:0 1px 2px rgba(12,14,19,.04),0 40px 80px -40px rgba(12,14,19,.45),0 0 0 1px rgba(12,14,19,.02);}',
    '.vsl.m-page .m-form h2{font-size:clamp(24px,2.4vw,30px);letter-spacing:-.035em;} .vsl.m-page .m-form .fs{margin-bottom:26px;}',
    '.vsl.m-page .m-form .v-f{margin-bottom:16px;} .vsl.m-page .m-form .v-f label{font-size:13px;font-weight:600;margin-bottom:8px;display:block;}',
    '.vsl.m-page .m-form .v-btn{min-height:56px;margin-top:10px;border-radius:14px;}',
    /* what is inside: a numbered, editorial list in two columns */
    '.vsl.m-page .v-blk[data-blk="bullets"] .v-sec{max-width:1040px;} .vsl.m-page .v-blk[data-blk="bullets"] .v-sec > h2{margin-bottom:40px;}',
    '.vsl.m-page .v-bul{max-width:960px;display:grid;grid-template-columns:1fr 1fr;gap:0 56px;counter-reset:mb;}',
    '.vsl.m-page .v-bul li{counter-increment:mb;display:grid;grid-template-columns:56px 1fr;gap:0;align-items:start;padding:26px 0 28px;border:0;border-top:1px solid var(--line);border-radius:0;background:none;font-size:16px;line-height:1.6;color:var(--ink);}',
    '.vsl.m-page .v-bul li::before{content:counter(mb,decimal-leading-zero);font:500 15px/1.6 var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:.02em;color:var(--acc);font-variant-numeric:tabular-nums;}',
    '.vsl.m-page .v-bul li > i{display:none;} .vsl.m-page .v-bul li > .v-delit{top:22px;}',
    /* logos: calm and even, in colour when you point at them */
    '.vsl.m-page .v-gl-grid.v-gb-0 .v-gi img{filter:grayscale(1);opacity:.62;transition:filter .3s ease,opacity .3s ease;} .vsl.m-page .v-gl-grid.v-gb-0 .v-gi:hover img{filter:none;opacity:1;}',
    /* the closing card: dark, with the book standing straight */
    '.vsl.m-page .m-end{max-width:1000px;margin-top:40px;padding:64px 72px;gap:64px;border-radius:28px;background-color:#0B1120;color:#F4F5F8;--ink:#F4F5F8;--mut:rgba(244,245,248,.64);position:relative;overflow:hidden;',
    '  background-image:radial-gradient(60% 80% at 18% 50%,rgba(255,255,255,.07),rgba(255,255,255,0) 70%),linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:auto,56px 56px,56px 56px;}',
    '.vsl.m-page .m-end > *{position:relative;z-index:1;} .vsl.m-page .m-end::before{content:"";position:absolute;inset:0;background:radial-gradient(100% 100% at 30% 50%,rgba(11,17,32,0) 40%,#0B1120 90%);pointer-events:none;}',
    '.vsl.m-page .m-end-cv{width:170px;transform:none;box-shadow:0 30px 60px -20px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.06);}',
    '.vsl.m-page .m-end-t h2{color:#fff;font-size:clamp(28px,3.2vw,40px);} .vsl.m-page .m-end-t .v-note{color:rgba(244,245,248,.64);}',
    '.vsl.m-page .v-blk[data-blk="cta"].v-bg-soft{background:none;}',
    /* a highlight in a section title shows as words in your accent colour (no marker box); on a dark band in the colour you picked */
    '.vsl.m-page .v-sec h2 mark,.vsl.m-page .m-end h2 mark{background:none !important;color:var(--acc);padding:0;}',
    '.vsl.m-page .v-bg-dark .v-sec h2 mark{color:var(--mk,#FDE68A);}',
    /* a title right under the payments wall belongs to it: less space in between */
    '.vsl.m-page .v-blk[data-blk="proof"] + .v-blk > .v-text,.vsl.m-page .v-blk[data-blk="proof"] + .v-addbar + .v-blk > .v-text{padding-top:56px;}',
    '.vsl.m-page .v-text h2{font-size:clamp(28px,3.4vw,44px);letter-spacing:-.04em;line-height:1.08;}',
    /* what is inside, editorial: the title on the left, the numbered points on the right */
    '.vsl.m-page .v-blk[data-blk="bullets"] .v-sec{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.5fr);gap:64px;align-items:start;max-width:1040px;}',
    '.vsl.m-page .v-blk[data-blk="bullets"] .v-sec > h2{text-align:left;margin:0;position:sticky;top:40px;font-size:clamp(30px,3.4vw,44px);letter-spacing:-.04em;line-height:1.05;}',
    '.vsl.m-page .v-blk[data-blk="bullets"] .v-bul{grid-template-columns:1fr;max-width:none;margin:0;}',
    '.vsl.m-page .v-blk[data-blk="bullets"] .v-bul li:last-child{border-bottom:1px solid var(--line);}',
    '.vsl.m-page .v-blk[data-blk="bullets"] .v-additem{grid-column:2;}',
    /* the payments wall: every picture at the same height, whole, in an even row */
    '.vsl.m-page .v-mi{display:flex;align-items:center;justify-content:center;height:var(--mh,170px);border-radius:12px;}',
    '.vsl.m-page .v-mi img{height:100%;width:auto;max-height:none;max-width:none;}',
    '.vsl.m-page .v-gs-s{--mh:150px;} .vsl.m-page .v-gs-m{--mh:200px;} .vsl.m-page .v-gs-l{--mh:270px;} .vsl.m-page .v-gs-xl{--mh:360px;}',
    '.vsl.m-page .v-gb-0 .v-mi{height:auto;} .vsl.m-page .v-gb-0 .v-mi img{height:auto;max-height:var(--mh,170px);max-width:min(520px,82vw);}',
    '.vsl.m-page .v-bg-dark{margin-top:96px;padding-bottom:96px;} .vsl.m-page .v-bg-dark .v-sec h2{color:#fff;}',
    /* the book: a little more light behind it, so it stands out from the dark band */
    '.vsl.m-dh .m-cover-w::before{content:"";position:absolute;left:50%;top:44%;width:110%;height:80%;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(255,255,255,.06),rgba(255,255,255,0));pointer-events:none;z-index:0;}',
    '.vsl.m-dh .m-cover{box-shadow:0 0 0 1px rgba(255,255,255,.10),0 1px 0 rgba(255,255,255,.18) inset;}',
    '@media (max-width:820px){.vsl.m-page .v-blk[data-blk="bullets"] .v-sec{grid-template-columns:1fr;gap:26px;} .vsl.m-page .v-blk[data-blk="bullets"] .v-sec > h2{position:static;text-align:center;} .vsl.m-page .v-blk[data-blk="bullets"] .v-additem{grid-column:1;} .vsl.m-page .v-gs-s,.vsl.m-page .v-gs-m{--mh:130px;} .vsl.m-page .v-gs-l,.vsl.m-page .v-gs-xl{--mh:180px;}}',
    '.vsl.v-phone.m-page .v-blk[data-blk="bullets"] .v-sec{grid-template-columns:1fr;gap:26px;} .vsl.v-phone.m-page .v-blk[data-blk="bullets"] .v-sec > h2{position:static;text-align:center;} .vsl.v-phone.m-page .v-gs-s,.vsl.v-phone.m-page .v-gs-m{--mh:130px;}',
    /* a title right after the dark payments wall becomes its closing line, inside the same dark band */
    '.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"]:has(+ .v-blk > .v-text),.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"]:has(+ .v-addbar + .v-blk > .v-text){padding-bottom:8px;}',
    '.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-blk:has(> .v-text),.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-addbar + .v-blk:has(> .v-text){background:#0B1120;color:#F4F5F8;--ink:#F4F5F8;--mut:rgba(244,245,248,.64);margin-top:0;padding-bottom:104px;}',
    '.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-blk > .v-text,.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-addbar + .v-blk > .v-text{padding-top:64px;}',
    '.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-blk > .v-text h2,.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-addbar + .v-blk > .v-text h2{color:#fff;margin-bottom:0;}',
    '.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-blk > .v-text h2:has(mark){color:rgba(255,255,255,.7);}',
    '.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-blk > .v-text h2 mark,.vsl.m-page .v-blk.v-bg-dark[data-blk="proof"] + .v-addbar + .v-blk > .v-text h2 mark{color:#fff;}',
    /* a title right above a row of logos is a quiet caption, not a big heading */
    '.vsl.m-page .v-blk:has(> .v-text):has(+ .v-blk .v-gl-grid.v-gb-0) .v-text h2,.vsl.m-page .v-blk:has(> .v-text):has(+ .v-addbar + .v-blk .v-gl-grid.v-gb-0) .v-text h2{font-size:clamp(20px,2vw,26px);letter-spacing:-.025em;line-height:1.25;margin-bottom:10px;}',
    '.vsl.m-page .v-blk:has(> .v-text):has(+ .v-blk .v-gl-grid.v-gb-0) .v-text p{font-size:15px;}',
    '.vsl.m-page .v-foot{margin-top:48px;padding-top:26px;padding-bottom:34px;}',
    '.vsl.m-dh .m-bk::before{background:linear-gradient(180deg,rgba(0,0,0,0) 96%,rgba(0,0,0,.3) 100%),repeating-linear-gradient(90deg,#C9CCD3 0 1px,#9DA2AD 1px 2px);top:3px;bottom:-4px;right:-5px;}',
    '.vsl.m-dh .m-topcta{background:none;}',
    /* the closing card: plain navy, no grid */
    '.vsl.m-page .m-end{background-image:radial-gradient(70% 90% at 20% 50%,rgba(255,255,255,.06),rgba(255,255,255,0) 70%);} .vsl.m-page .m-end::before{display:none;}',
    '.vsl.m-page .m-end .v-btn{background:#fff;color:#0B1120;box-shadow:none;} .vsl.m-page .m-end .v-btn:hover{background:#EDEFF4;}',
    /* results on a guide page: big numbers in an even row, with fine lines, like the guide's cover */
    '.vsl.m-page .c-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0;max-width:1040px;border-top:1px solid var(--ink);}',
    '.vsl.m-page .c-stat{background:none;border:0;border-radius:0;padding:28px 28px 6px 0;}',
    '.vsl.m-page .c-stat + .c-stat{padding-left:28px;border-left:1px solid var(--line);}',
    '.vsl.m-page .c-stat .n{color:var(--ink);font-size:clamp(34px,4vw,52px);letter-spacing:-.045em;}',
    '.vsl.m-page .c-stat .l{font-size:15px;margin-top:12px;}',
    '.vsl.m-page .v-blk[data-blk="stats"] .v-sec{padding-top:72px;padding-bottom:8px;} .vsl.m-page .v-blk[data-blk="stats"] .v-sec > h2{text-align:left;max-width:1040px;margin-left:auto;margin-right:auto;} .vsl.m-page .v-blk[data-blk="stats"] .v-sec > .v-optw > h2{text-align:left;max-width:1040px;margin-left:auto;margin-right:auto;}',
    '@media (max-width:640px){.vsl.m-page .c-stats{grid-template-columns:1fr;} .vsl.m-page .c-stat,.vsl.m-page .c-stat + .c-stat{padding:22px 0 18px;border-left:0;border-bottom:1px solid var(--line);}}',
    '.vsl.v-phone.m-page .c-stats{grid-template-columns:1fr;} .vsl.v-phone.m-page .c-stat,.vsl.v-phone.m-page .c-stat + .c-stat{padding:22px 0 18px;border-left:0;border-bottom:1px solid var(--line);}',
    '@media (max-width:820px){.vsl.m-dh .m-hero{padding-top:104px;padding-bottom:120px;} .vsl.m-dh .m-hero .v-sub{margin-left:auto;margin-right:auto;} .vsl.m-page .v-bul{grid-template-columns:1fr;} .vsl.m-page .m-end{padding:44px 26px;margin-left:16px;margin-right:16px;border-radius:22px;} .vsl.m-dh > .v-top{padding-top:20px;} .vsl.m-page .m-cover-w .m-bk,.vsl.m-page .m-peekw{max-width:240px;}}',
    '@media (max-width:640px){.vsl.m-dh .m-hero h1{font-size:34px;} .vsl.m-page .m-form{padding:28px 20px 22px;} .vsl .m-topcta{height:34px;padding:0 12px;font-size:12px;}}',
    '.vsl.v-phone.m-dh .m-hero{padding-top:104px;padding-bottom:120px;} .vsl.v-phone.m-dh .m-hero h1{font-size:34px;} .vsl.v-phone.m-page .v-bul{grid-template-columns:1fr;} .vsl.v-phone.m-page .m-cover-w .m-bk,.vsl.v-phone.m-page .m-peekw{max-width:240px;} .vsl.v-phone.m-page .m-end{padding:44px 26px;margin-left:16px;margin-right:16px;} .vsl.v-phone.m-page .m-form{padding:28px 20px 22px;} .vsl.v-phone .m-topcta{height:34px;padding:0 12px;font-size:12px;}',
    '@media (max-width:820px){.vsl .m-hero{grid-template-columns:1fr;text-align:center;gap:30px;padding-top:32px;} .vsl .m-hero h1,.vsl .m-hero .v-sub{margin-left:auto;} .vsl .m-cover-w .v-pick,.vsl .m-bk,.vsl .m-peekw{max-width:220px;margin:0 auto;}}',
    '.vsl.v-phone .m-hero{grid-template-columns:1fr;text-align:center;gap:26px;padding-top:30px;} .vsl.v-phone .m-hero h1{font-size:30px;margin-left:auto;} .vsl.v-phone .m-hero .v-sub{margin-left:auto;} .vsl.v-phone .m-cover-w .v-pick,.vsl.v-phone .m-bk,.vsl.v-phone .m-peekw{max-width:210px;margin:0 auto;}',
    /* ===== lead magnet pages, premium pass: warm off-white, neutral black, Inter Tight, black buttons, no grid or glows (the same look as the booking page) ===== */
    '.vsl.m-page{--bg:#F5F4F0;--sheet:#FFFFFF;--ink:#0E0F12;--mut:#5E6068;--line:rgba(14,15,18,.09);--soft:#EFEEE9;}',
    '.vsl.m-page h1,.vsl.m-page h2,.vsl.m-page h3{font-family:"Inter Tight",Inter,sans-serif !important;font-weight:600 !important;}',
    '.vsl.m-dh .v-blk[data-blk="hero"]{background-color:#0E0F12 !important;background-image:linear-gradient(180deg,#141416 0%,#0B0B0C 100%) !important;}',
    '.vsl.m-dh .m-hero h1{font-weight:600 !important;letter-spacing:-.042em !important;line-height:1.02 !important;font-size:clamp(40px,4.4vw,62px) !important;}',
    '.vsl.m-dh .m-hero .v-eb{background:none !important;border:0 !important;padding:0 !important;gap:12px;color:rgba(255,255,255,.55) !important;font-size:11px !important;letter-spacing:.24em !important;}',
    '.vsl.m-dh .m-hero .v-eb::before{content:"";width:28px;height:1px;background:rgba(255,255,255,.35);}',
    '.vsl.m-dh .m-hcta .v-btn{border-radius:999px !important;height:54px;padding:0 26px;font-weight:600;}',
    '.vsl.m-dh .m-topcta{border-radius:999px;}',
    /* the cover we draw when there is no cover image: a black book with white type */
    '.vsl.m-page .m-gen{background:linear-gradient(135deg,#1C1C20 0%,#0B0B0C 100%) !important;color:#fff !important;border:1px solid rgba(255,255,255,.08);}',
    '.vsl.m-page .m-gen small{opacity:.55 !important;letter-spacing:.24em !important;}',
    '.vsl.m-page .m-gen b{font-weight:600 !important;letter-spacing:-.035em !important;}',
    /* the form: a quiet white card, black button */
    '.vsl.m-page .m-form{border:1px solid rgba(14,15,18,.08) !important;box-shadow:0 1px 2px rgba(14,15,18,.03),0 40px 80px -48px rgba(14,15,18,.45) !important;border-radius:24px !important;}',
    '.vsl.m-page .m-form input,.vsl.m-page .m-form textarea,.vsl.m-page .m-form select{background:#FAFAF8 !important;border:1px solid rgba(14,15,18,.10) !important;border-radius:12px !important;}',
    '.vsl.m-page .m-form input:focus,.vsl.m-page .m-form textarea:focus{border-color:#0E0F12 !important;box-shadow:0 0 0 3px rgba(14,15,18,.06) !important;}',
    '.vsl.m-page .m-form .v-btn,.vsl.m-page .v-form .v-btn{background:#0E0F12 !important;color:#fff !important;border-radius:999px !important;box-shadow:none !important;}',
    '.vsl.m-page .m-form .v-btn:hover,.vsl.m-page .v-form .v-btn:hover{background:#26272C !important;}',
    /* numbers and the list: calm grey numbering, Inter Tight figures */
    '.vsl.m-page .c-stat b,.vsl.m-page .c-stat strong{font-family:"Inter Tight",Inter,sans-serif !important;font-weight:600 !important;letter-spacing:-.045em !important;}',
    '.vsl.m-page .v-bul li::before{color:#A1A2A8 !important;}',
    /* questions: a clean list with fine lines instead of boxes */
    '.vsl.m-page .v-faq{gap:0 !important;border-top:1px solid var(--line);}',
    '.vsl.m-page .v-faq details{background:none !important;border:0 !important;border-bottom:1px solid var(--line) !important;border-radius:0 !important;padding:0 4px !important;}',
    '.vsl.m-page .v-faq summary{font-family:"Inter Tight",Inter,sans-serif !important;font-weight:600 !important;font-size:17px !important;letter-spacing:-.015em;padding:22px 0 !important;}',
    /* the closing card: plain near-black, no grid lines or glows */
    '.vsl.m-page .m-end{background-color:#0E0F12 !important;background-image:none !important;border:1px solid rgba(255,255,255,.06);}',
    '.vsl.m-page .m-end::before{display:none !important;}',
    '.vsl.m-page .m-end .v-btn{background:#fff !important;color:#0E0F12 !important;border-radius:999px !important;box-shadow:none !important;}',
    '.vsl.m-page .m-end .v-btn:hover{background:#EDEDEA !important;}',
    /* the cover: shown flat and whole, like a product shot, with a soft realistic shadow (no fake spine, page edges or gloss) */
    '.vsl.m-page .m-bk::before{display:none !important;}',
    '.vsl.m-page .m-cover::before{display:none !important;}',
    '.vsl.m-page .m-cover::after{background:none !important;box-shadow:inset 0 0 0 1px rgba(14,15,18,.06) !important;}',
    '.vsl.m-page .m-cover{border-radius:6px !important;box-shadow:0 1px 1px rgba(0,0,0,.08),0 4px 8px -2px rgba(0,0,0,.10),0 24px 40px -16px rgba(0,0,0,.30),0 60px 90px -40px rgba(0,0,0,.40) !important;}',
    '.vsl.m-dh .m-cover{box-shadow:0 0 0 1px rgba(255,255,255,.06),0 2px 4px rgba(0,0,0,.4),0 30px 60px -20px rgba(0,0,0,.75),0 80px 120px -50px rgba(0,0,0,.8) !important;}',
    '.vsl.m-page .m-bk::after{left:10% !important;right:10% !important;bottom:-26px !important;height:22px !important;filter:blur(10px) !important;background:radial-gradient(closest-side,rgba(0,0,0,.35),rgba(0,0,0,0)) !important;}',
    '.vsl.m-dh .m-bk::after{background:radial-gradient(closest-side,rgba(0,0,0,.85),rgba(0,0,0,0)) !important;}',
    '.vsl.m-page .m-cover-w{padding:6px 8px 28px !important;}',
    '.vsl.m-page .m-end-cv{border-radius:6px !important;transform:none !important;box-shadow:0 0 0 1px rgba(255,255,255,.06),0 30px 60px -24px rgba(0,0,0,.8) !important;}'
  ].join('\n');

  // ---------- free design: sections where everything sits where you put it (like Wix), and free backgrounds ----------
  CSS += '\n' + [
    /* any block can have its own colour, gradient or picture as background */
    '.vsl .v-bg-custom{position:relative;padding:8px 0 64px;margin-top:0;background-size:cover;background-position:center;}',
    '.vsl .v-bg-custom > *{position:relative;z-index:1;} .vsl .v-bg-custom > .v-bgov{position:absolute;inset:0;z-index:0;pointer-events:none;}',
    '.vsl .v-bg-custom > .v-sec:first-of-type,.vsl .v-bg-custom > section{padding-top:56px;}',
    '.vsl .v-bg-cdark{color:#F4F5F8;--ink:#F4F5F8;--mut:rgba(244,245,248,.7);--sheet:rgba(255,255,255,.06);--line:rgba(255,255,255,.14);--soft:rgba(255,255,255,.06);}',
    '.vsl .v-bg-cdark .v-sec h2{color:#fff;}',
    /* cards keep their own light look on a dark background */
    '.vsl .v-bg-cdark .m-form,.vsl .v-bg-cdark .v-form{--ink:#0C0E13;--mut:#5B6170;--sheet:#fff;--line:rgba(12,14,19,.1);--soft:#F4F3EF;color:#0C0E13;background:#fff;}',
    '.vsl .v-bg-cdark .m-form h2,.vsl .v-bg-cdark .v-form h2{color:#0C0E13;}',
    /* a free section has no padding of its own: its stage is the whole section */
    '.vsl .v-blk.v-has-free{padding:0 !important;margin-top:0 !important;}',
    '.vsl .v-blk.v-has-free > section.v-free{padding:0 !important;}',
    '.vsl .v-free{position:relative;width:100%;}',
    '.vsl .v-fs{position:relative;width:100%;max-width:1200px;margin:0 auto;container-type:inline-size;isolation:isolate;}',
    '.vsl .fe{position:absolute;box-sizing:border-box;min-width:4px;transform:rotate(var(--rot,0deg));}',
    '.vsl .fe-v{overflow:hidden;background:#0C0E13;} .vsl .fe-v iframe,.vsl .fe-v video{width:100%;height:100%;border:0;display:block;background:#0C0E13;}',
    '.vsl .fe-vprev{display:flex;align-items:center;justify-content:center;} .vsl .fe-vprev img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75;}',
    '.vsl .fe-play{position:relative;width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.94);color:#0C0E13;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 30px -10px rgba(0,0,0,.6);} .vsl .fe-play svg{width:26px;height:26px;margin-left:3px;}',
    '.vsl .fe-vh{position:absolute;left:12px;bottom:12px;font:600 11px Inter,sans-serif;color:#fff;background:rgba(12,14,19,.7);border-radius:6px;padding:3px 8px;}',
    '.vsl .fe-t{font-size:calc(var(--fs,18) * 100cqw / 1200);line-height:var(--lh,1.45);color:var(--ink);overflow-wrap:break-word;white-space:pre-wrap;}',
    '.vsl .fe-t.fe-h{font-family:var(--hf,"Inter Tight"),Inter,sans-serif;letter-spacing:-.03em;line-height:var(--lh,1.08);}',
    '.vsl .fe-t mark{padding:0 .08em;border-radius:.15em;color:#0C0E13;}',
    '.vsl .fe-i{overflow:hidden;} .vsl .fe-i img{width:100%;height:100%;display:block;}',
    '.vsl .fe-b{display:flex;align-items:center;justify-content:center;gap:.5em;text-align:center;text-decoration:none;cursor:pointer;border:0;font:600 calc(var(--fs,16) * 100cqw / 1200) Inter,sans-serif;background:var(--acc);color:var(--acc-ink);padding:0 1em;transition:filter .2s ease,transform .2s ease;}',
    '.vsl .fe-b:hover{filter:brightness(1.07);} .vsl .fe-b svg{width:1em;height:1em;flex:none;}',
    '.vsl .fe-x{background:var(--soft);} .vsl .fe-l{background:var(--ink);}',
    '.vsl .fe-sh{box-shadow:0 30px 60px -30px rgba(12,14,19,.45),0 1px 2px rgba(12,14,19,.08);}',
    '.vsl .fe-empty{display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(45deg,var(--soft) 0 10px,transparent 10px 20px);border:1.5px dashed var(--line);color:var(--mut);font:600 12px Inter,sans-serif;text-align:center;padding:8px;}',
    /* phones: everything stacks from top to bottom, in the order it sits on the page */
    '@media (max-width:700px){.vsl .v-fs{aspect-ratio:auto !important;display:flex;flex-direction:column;align-items:stretch;gap:14px;padding:44px 22px;}',
    '  .vsl .fe{position:relative;left:auto !important;top:auto !important;width:auto !important;height:auto !important;order:var(--o,0);transform:none;} .vsl .fe-mh{display:none !important;}',
    '  .vsl .fe-t{font-size:var(--mfz,min(44px,max(15px,calc(var(--fs,18) * .62px))));} .vsl .fe-b{font-size:16px;min-height:52px;align-self:var(--ba,center);width:auto !important;padding:0 26px;}',
    '  .vsl .fe-i,.vsl .fe-v{aspect-ratio:var(--ar,16/9);} .vsl .fe-i{max-width:min(100%,var(--pw,100%));align-self:center;width:100% !important;} .vsl .fe-l{height:2px !important;}}',
    '.vsl.v-phone .v-fs{aspect-ratio:auto !important;display:flex;flex-direction:column;align-items:stretch;gap:14px;padding:44px 22px;}',
    '.vsl.v-phone .fe{position:relative;left:auto !important;top:auto !important;width:auto !important;height:auto !important;order:var(--o,0);transform:none;} .vsl.v-phone .fe-mh{display:none !important;}',
    '.vsl.v-phone .fe-t{font-size:var(--mfz,min(44px,max(15px,calc(var(--fs,18) * .62px))));} .vsl.v-phone .fe-b{font-size:16px;min-height:52px;align-self:var(--ba,center);width:auto !important;padding:0 26px;}',
    '.vsl.v-phone .fe-i,.vsl.v-phone .fe-v{aspect-ratio:var(--ar,16/9);} .vsl.v-phone .fe-i{max-width:min(100%,var(--pw,100%));align-self:center;width:100% !important;} .vsl.v-phone .fe-l{height:2px !important;}',
    /* ----- the editor ----- */
    '.vsl.v-ed .fe{cursor:move;user-select:none;} .vsl.v-ed .fe:hover{outline:1px solid color-mix(in srgb,var(--acc) 60%,transparent);outline-offset:2px;}',
    '.vsl.v-ed .fe-t[contenteditable="true"]{cursor:text;user-select:text;outline:2px solid var(--acc) !important;outline-offset:3px;}',
    '.vsl.v-ed .fe-t:empty::before{content:attr(data-ph);opacity:.45;}',
    '.vsl.v-ed .v-fs{outline:1px dashed color-mix(in srgb,var(--ink) 14%,transparent);outline-offset:-1px;}',
    '.vsl.v-phone.v-ed .fe{cursor:pointer;}',
    '.vsl .fz-sel.fz-many{border-style:solid;border-width:1.5px;box-shadow:0 0 0 1px rgba(255,255,255,.7),0 0 0 4px color-mix(in srgb,var(--acc) 18%,transparent);}',
    '.vsl .fz-rot{position:absolute;left:50%;top:-30px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#fff;border:1.5px solid var(--acc);pointer-events:auto;cursor:grab;box-shadow:0 1px 3px rgba(0,0,0,.25);}',
    '.vsl .fz-rot::after{content:"";position:absolute;left:50%;top:100%;width:1.5px;height:16px;margin-left:-.75px;background:var(--acc);}',
    '.vsl .fz-band{position:absolute;z-index:9992;pointer-events:none;border:1px solid var(--acc);background:color-mix(in srgb,var(--acc) 10%,transparent);border-radius:2px;}',
    '.vsl .v-blk.fz-on > .v-tools{opacity:0 !important;pointer-events:none !important;}',
    '.vsl .fz-tb .cnt{padding:0 8px 0 6px;opacity:.75;font:600 11.5px Inter,sans-serif;}',
    '.vsl.v-phone .fz-tb{max-width:calc(100% - 8px);overflow-x:auto;}',
    '.vsl .fz-sel{position:absolute;z-index:9990;pointer-events:none;border:1.5px solid var(--acc);box-shadow:0 0 0 1px rgba(255,255,255,.7);}',
    '.vsl .fz-h{position:absolute;width:11px;height:11px;margin:-6px 0 0 -6px;border-radius:3px;background:#fff;border:1.5px solid var(--acc);pointer-events:auto;box-shadow:0 1px 3px rgba(0,0,0,.25);}',
    '.vsl .fz-h[data-h=nw],.vsl .fz-h[data-h=se]{cursor:nwse-resize;} .vsl .fz-h[data-h=ne],.vsl .fz-h[data-h=sw]{cursor:nesw-resize;} .vsl .fz-h[data-h=n],.vsl .fz-h[data-h=s]{cursor:ns-resize;} .vsl .fz-h[data-h=e],.vsl .fz-h[data-h=w]{cursor:ew-resize;}',
    '.vsl .fz-g{position:absolute;z-index:9989;pointer-events:none;background:#F43F5E;} .vsl .fz-g.v{width:1px;top:0;bottom:0;} .vsl .fz-g.h{height:1px;left:0;right:0;}',
    '.vsl .fz-tip{position:absolute;z-index:9991;pointer-events:none;font:600 11px Inter,sans-serif;color:#fff;background:#0C0E13;border-radius:6px;padding:3px 7px;white-space:nowrap;}',
    /* the toolbar of the selected element */
    '.vsl .fz-tb{position:absolute;z-index:9995;display:flex;align-items:center;gap:2px;padding:5px;border-radius:12px;background:#0C0E13;color:#fff;box-shadow:0 14px 34px -12px rgba(0,0,0,.55);font:600 12px Inter,sans-serif;white-space:nowrap;}',
    '.vsl .fz-tb button,.vsl .fz-tb label{height:30px;min-width:30px;border:0;border-radius:8px;background:none;color:#fff;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:0 7px;cursor:pointer;font:600 12px Inter,sans-serif;position:relative;}',
    '.vsl .fz-tb button:hover,.vsl .fz-tb label:hover{background:rgba(255,255,255,.14);} .vsl .fz-tb button.on{background:rgba(255,255,255,.2);}',
    '.vsl .fz-tb .sep{width:1px;height:18px;background:rgba(255,255,255,.18);margin:0 3px;}',
    '.vsl .fz-tb .num{min-width:34px;text-align:center;font-variant-numeric:tabular-nums;opacity:.9;}',
    '.vsl .fz-tb .sw{width:16px;height:16px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.5);display:block;}',
    '.vsl .fz-tb input[type=color]{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%;}',
    '.vsl .fz-tb svg{width:15px;height:15px;}',
    '.vsl .fz-pop{position:absolute;top:calc(100% + 6px);left:0;z-index:2;background:#0C0E13;border-radius:12px;padding:10px;box-shadow:0 14px 34px -12px rgba(0,0,0,.55);display:none;min-width:230px;}',
    '.vsl .fz-pop.open{display:block;} .vsl .fz-pop input[type=text]{width:100%;height:34px;border-radius:8px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;padding:0 10px;font:500 12.5px Inter,sans-serif;box-sizing:border-box;}',
    '.vsl .fz-pop small{display:block;color:rgba(255,255,255,.6);font:500 11.5px/1.45 Inter,sans-serif;margin-top:8px;white-space:normal;}',
    /* the section bar: add things, height */
    '.vsl .fz-bar{position:absolute;left:12px;bottom:9px;z-index:9980;display:flex;align-items:center;gap:2px;padding:4px;border-radius:12px;background:#0C0E13;color:#fff;opacity:0;transition:opacity .15s;box-shadow:0 10px 24px -10px rgba(0,0,0,.5);}',
    '.vsl .fz-bar{opacity:1 !important;}',
    '.vsl.v-ed .v-free{padding-bottom:52px !important;background:linear-gradient(to top,color-mix(in srgb,var(--ink) 5%,transparent) 52px,transparent 52px);}',
    '.vsl .fz-bar button{height:28px;border:0;border-radius:8px;background:none;color:#fff;display:inline-flex;align-items:center;gap:6px;padding:0 9px;cursor:pointer;font:600 12px Inter,sans-serif;} .vsl .fz-bar button:hover{background:rgba(255,255,255,.14);}',
    '.vsl .fz-bar svg{width:14px;height:14px;} .vsl .fz-bar .t{opacity:.7;padding:0 6px 0 4px;font:600 11.5px Inter,sans-serif;}',
    '.vsl .fz-hh{position:absolute;right:12px;bottom:43px;z-index:9981;height:18px;padding:0 12px;border-radius:99px;background:#0C0E13;color:#fff;font:600 10.5px/18px Inter,sans-serif;cursor:ns-resize;opacity:0;transition:opacity .15s;white-space:nowrap;}',
    '.vsl .v-blk:hover .fz-hh{opacity:1;}',
    '.vsl.v-phone .fz-bar,.vsl.v-phone .fz-hh{display:none;}',
    /* the background chooser, for every block */
    '.vsl .v-bgpop{position:absolute;z-index:9999;width:292px;background:#0C0E13;color:#fff;border-radius:14px;padding:14px;box-shadow:0 20px 44px -14px rgba(0,0,0,.6);font:500 12px Inter,sans-serif;}',
    '.vsl .v-bgpop h6{margin:0 0 8px;font:600 11px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.6);}',
    '.vsl .v-bgpop .row{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:14px;}',
    '.vsl .v-bgpop .row button{width:30px;height:30px;border-radius:8px;border:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);padding:0;position:relative;}',
    '.vsl .v-bgpop .row button.on{box-shadow:0 0 0 2px #0C0E13,0 0 0 4px #fff;}',
    '.vsl .v-bgpop .row label{width:30px;height:30px;border-radius:8px;cursor:pointer;position:relative;display:block;background:conic-gradient(#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7,#ef4444);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);}',
    '.vsl .v-bgpop .row label input{position:absolute;inset:0;opacity:0;cursor:pointer;}',
    '.vsl .v-bgpop .wide{display:flex;gap:8px;} .vsl .v-bgpop .wide button{flex:1;height:34px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font:600 12px Inter,sans-serif;cursor:pointer;}',
    '.vsl .v-bgpop .wide button:hover{background:rgba(255,255,255,.12);}',
    '.vsl .v-bgpop input[type=range]{width:100%;accent-color:#fff;margin:6px 0 4px;}',
    '.vsl .v-bgpop .x{position:absolute;top:10px;right:10px;width:26px;height:26px;border-radius:7px;border:0;background:none;color:#fff;cursor:pointer;opacity:.7;} .vsl .v-bgpop .x:hover{opacity:1;background:rgba(255,255,255,.12);}'
  ].join('\n');
  function css() { if (document.getElementById('vslCss')) return; var s = document.createElement('style'); s.id = 'vslCss'; s.textContent = CSS; document.head.appendChild(s); }

  // ---------- defaults ----------
  var BUILT_ORDER = ['hero', 'video', 'cta', 'bullets', 'proof', 'host', 'faq', 'form'];
  // a case study: one client's story, told as a page (the same editor, tracking and alerts as a VSL page)
  var CASE_ORDER = ['hero', 'client', 'stats', 'video', 'story', 'quote', 'cta', 'form'];
  function caseDefaults() {
    var d = vslDefaults();
    d.kind = 'case';
    d.hero = {layout: 'center', eyebrow: 'Case study', headline: '', headlineB: '', sub: ''};
    d.client = {on: true, name: '', industry: '', size: '', location: '', logo: ''};
    d.stats = {on: true, items: [{value: '', label: ''}, {value: '', label: ''}, {value: '', label: ''}]};
    d.story = {on: true, items: [{title: 'The challenge', body: ''}, {title: 'What we did', body: ''}, {title: 'The result', body: ''}]};
    d.quote = {on: true, text: '', name: '', role: '', photo: ''};
    d.video = {url: '', poster: '', size: 'large', autoplay: false, noSkip: false, smartBar: false, resume: false};
    d.cta = {text: 'Get results like these', note: 'Book a free call to see if we can do the same for you.', action: 'link', url: '', newTab: false, delay: 0, hideBelow: false, sticky: false};
    d.form.title = 'Want results like these?'; d.form.sub = 'Answer a few short questions and pick a time to talk.';
    d.order = CASE_ORDER.slice();
    d.hidden = {form: true};   // the button already closes the page: the application form shows once you choose it under Button
    return d;
  }
  // a lead magnet: a free guide in exchange for a name and email (they go onto a lead board and into follow-up emails)
  var MAG_ORDER = ['hero', 'form', 'stats', 'proof', 'bullets', 'host', 'faq', 'cta'];
  function magDefaults() {
    var d = vslDefaults();
    d.kind = 'magnet';
    d.hero = {layout: 'split', eyebrow: 'Free guide', headline: '', headlineB: '', sub: ''};
    d.magnet = {guide: '', cover: '', file: '', thanksTitle: 'Check your inbox', thanksText: 'We just sent the guide to your email. You can also download it right now.', delivery: 'download', maxDevices: '3', replyTo: '', emailDesign: 'card', sender: '',
      emailSubject: 'Your free guide: {guide}', emailBody: 'Hi {first_name},\n\nThanks for asking for {guide}. You can download it with the button below.\n\nEnjoy the read, and just reply to this email if you have a question.',
      followups: [{wait: 2, subject: 'Did you get a chance to read it?', body: 'Hi {first_name},\n\nDid you get a chance to look at {guide}? I’m curious what stood out to you.\n\nJust reply to this email, I read every answer.'}]};
    d.bullets = {on: true, title: 'What’s inside', items: ['', '', '']};
    d.stats = {on: false, title: '', items: [{value: '', label: ''}, {value: '', label: ''}, {value: '', label: ''}]};
    d.proof.title = 'What readers say';
    d.faq = {on: false, title: 'Questions', items: []};
    d.host.on = false;
    d.cta = {text: 'Get the free guide', note: '', action: 'form', url: '', newTab: false, delay: 0, hideBelow: false, sticky: false};
    d.form = {title: 'Get the free guide', sub: 'Enter your name and email and it lands in your inbox in a minute.', phone: false, company: false, questions: [], button: 'Send me the guide', after: 'message', bookingUrl: '', thanks: '', boardId: ''};
    d.order = MAG_ORDER.slice();
    return d;
  }
  function defaults(kind) { return kind === 'case' ? caseDefaults() : kind === 'magnet' ? magDefaults() : vslDefaults(); }
  function vslDefaults() {
    return {
      style: {accent: '#3730B3', theme: 'light', logo: '', brand: '', font: 'tight'},
      hero: {layout: 'center', eyebrow: 'Free training', headline: 'How we help B2B founders sign 3–5 new clients a month from LinkedIn', headlineB: '', sub: 'Watch the short video below to see the exact system, step by step.'},
      ab: {on: false},
      video: {url: '', poster: '', size: 'large', autoplay: true, noSkip: false, smartBar: true, resume: true},
      cta: {text: 'Book your free strategy call', note: 'Free 30-minute call. No obligation.', action: 'link', url: '', newTab: false, delay: 0, hideBelow: false, sticky: true},
      bullets: {on: true, title: 'What you’ll see in this video', items: ['Why most LinkedIn content gets likes but no clients', 'The 3 posts that turn followers into booked calls', 'How to start conversations that lead to sales, without being salesy']},
      proof: {on: true, title: 'What our clients say', items: []},   // empty: only real client stories go here
      host: {on: true, name: '', role: '', bio: '', photo: ''},
      faq: {on: true, title: 'Questions you might have', items: [{q: 'Who is this for?', a: 'For founders and consultants who sell high-ticket services and want a steady flow of clients from LinkedIn.'}, {q: 'How long does it take to see results?', a: 'Most clients book their first calls within the first 30 days.'}]},
      form: {title: 'Apply for your free call', sub: 'Answer a few short questions so we can prepare for your call.', phone: false, company: true, questions: [{label: 'What’s your biggest challenge right now?', type: 'text', options: []}], button: 'Send my application', after: 'booking', bookingUrl: '', thanks: 'Thanks! We’ll be in touch within 24 hours.', boardId: ''},
      footer: {text: '', privacy: ''},
      seo: {title: '', description: '', image: ''},
      pixels: {meta: '', ga4: '', linkedin: ''},
      order: BUILT_ORDER.slice(), blocks: {}, hidden: {}, look: {}
    };
  }
  function merge(page) {
    var p = page || {}, d = defaults(p.kind);
    Object.keys(d).forEach(function (k) { if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k]) && !Array.isArray(d[k])) d[k] = Object.assign(d[k], p[k]); });
    if (Array.isArray(p.order)) d.order = p.order.slice();
    d.off = p.off && typeof p.off === 'object' && !Array.isArray(p.off) ? Object.assign({}, p.off) : {};
    return d;
  }

  // ---------- the player ----------
  // One small interface over YouTube, Vimeo and video files: play, pause, mute, time, duration.
  function makePlayer(box, v, onReady) {
    var api = {ready: false, kind: v.kind};
    if (v.kind === 'file') {
      var el = document.createElement('video'); el.className = 'v-media'; el.src = v.src; el.playsInline = true; el.preload = 'metadata'; el.setAttribute('playsinline', ''); box.prepend(el);
      api.play = function () { var r = el.play(); if (r && r.catch) r.catch(function () {}); }; api.pause = function () { el.pause(); };
      api.mute = function (m) { el.muted = m; }; api.time = function () { return el.currentTime || 0; }; api.dur = function () { return el.duration || 0; };
      api.seek = function (s) { try { el.currentTime = s; } catch (e) {} }; api.paused = function () { return el.paused; };
      api.onEnd = null; el.addEventListener('ended', function () { if (api.onEnd) api.onEnd(); });
      el.addEventListener('loadedmetadata', function () { api.ready = true; onReady(api); });
      api.el = el; return api;
    }
    if (v.kind === 'youtube') {
      var holder = document.createElement('div'); holder.className = 'v-media'; var inner = document.createElement('div'); holder.appendChild(inner); box.prepend(holder);
      var yp = null, state = -1;
      loadScript('https://www.youtube.com/iframe_api', function () { return window.YT && window.YT.Player; }).then(function () {
        yp = new YT.Player(inner, {videoId: v.id, width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com',
          playerVars: {controls: 0, modestbranding: 1, rel: 0, playsinline: 1, disablekb: 1, fs: 0, iv_load_policy: 3, cc_load_policy: 0},
          events: {onReady: function () { api.ready = true; onReady(api); }, onStateChange: function (e) { state = e.data; if (e.data === 0 && api.onEnd) api.onEnd(); }}});
      }).catch(function () { holder.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(v.id) + '" allow="autoplay; fullscreen" allowfullscreen></iframe>'; box.classList.add('v-free'); });
      api.play = function () { if (yp && yp.playVideo) yp.playVideo(); }; api.pause = function () { if (yp && yp.pauseVideo) yp.pauseVideo(); };
      api.mute = function (m) { if (yp && yp.mute) { if (m) yp.mute(); else { yp.unMute(); yp.setVolume(100); } } };
      api.time = function () { return yp && yp.getCurrentTime ? yp.getCurrentTime() || 0 : 0; }; api.dur = function () { return yp && yp.getDuration ? yp.getDuration() || 0 : 0; };
      api.seek = function (s) { if (yp && yp.seekTo) yp.seekTo(s, true); }; api.paused = function () { return state !== 1 && state !== 3; };
      return api;
    }
    if (v.kind === 'vimeo') {
      var fr = document.createElement('iframe'); fr.className = 'v-media'; fr.allow = 'autoplay; fullscreen; picture-in-picture';
      fr.src = 'https://player.vimeo.com/video/' + encodeURIComponent(v.id) + '?' + (v.hash ? 'h=' + encodeURIComponent(v.hash) + '&' : '') + 'controls=0&title=0&byline=0&portrait=0&playsinline=1&dnt=1';
      box.prepend(fr);
      var vp = null, t = 0, d = 0, pz = true;
      loadScript('https://player.vimeo.com/api/player.js', function () { return window.Vimeo && window.Vimeo.Player; }).then(function () {
        vp = new Vimeo.Player(fr);
        vp.on('timeupdate', function (x) { t = x.seconds; d = x.duration; }); vp.on('play', function () { pz = false; }); vp.on('pause', function () { pz = true; });
        vp.on('ended', function () { pz = true; if (api.onEnd) api.onEnd(); });
        vp.getDuration().then(function (x) { d = x; api.ready = true; onReady(api); });
      }).catch(function () { box.classList.add('v-free'); });
      api.play = function () { if (vp) vp.play().catch(function () {}); }; api.pause = function () { if (vp) vp.pause().catch(function () {}); };
      api.mute = function (m) { if (vp) { vp.setMuted(m).catch(function () {}); if (!m) vp.setVolume(1).catch(function () {}); } };
      api.time = function () { return t; }; api.dur = function () { return d; }; api.seek = function (s) { if (vp) vp.setCurrentTime(s).catch(function () {}); t = s; };
      api.paused = function () { return pz; };
      return api;
    }
    return null;
  }

  // ---------- render ----------
  // The page is a list of blocks in an order you choose. The fixed ones, and the ones you add (text, image, button, space).
  var BUILT = ['hero', 'video', 'cta', 'bullets', 'proof', 'host', 'faq', 'form'];
  var builtOf = function (P) { return P.kind === 'case' ? CASE_ORDER : P.kind === 'magnet' ? MAG_ORDER : BUILT; };
  var LABEL = {client: 'The client', stats: 'Results', story: 'The story', quote: 'Client quote', hero: 'Headline', video: 'Video', cta: 'Button', bullets: 'What they’ll learn', proof: 'Client stories', host: 'About you', faq: 'Questions', form: 'Application form', text: 'Text', image: 'Image', gallery: 'Photos', button: 'Button', spacer: 'Space', free: 'Free design'};
  var TOGGLED = {bullets: 1, proof: 1, host: 1, faq: 1, client: 1, stats: 1, story: 1, quote: 1};
  var FONTS = {tight: ['"Inter Tight"', ''], serif: ['"DM Serif Display"', 'DM+Serif+Display'], playfair: ['"Playfair Display"', 'Playfair+Display:wght@600;700'], grotesk: ['"Space Grotesk"', 'Space+Grotesk:wght@600;700']};
  function shown(P, k) { if (TOGGLED[k]) return P[k].on !== false; if (P.blocks[k]) return !P.blocks[k].hidden; return !P.hidden[k]; }
  function orderOf(P) {
    var B = builtOf(P);
    var o = (Array.isArray(P.order) ? P.order : []).filter(function (k, i, a) { return a.indexOf(k) === i && (B.indexOf(k) >= 0 || P.blocks[k]); });
    B.forEach(function (k, i) { if (o.indexOf(k) >= 0) return; var at = -1; for (var j = i - 1; j >= 0 && at < 0; j--) at = o.indexOf(B[j]); o.splice(at + 1, 0, k); });
    Object.keys(P.blocks).forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); });
    return o;
  }
  function labelOf(P, k) { return P.blocks[k] ? LABEL[P.blocks[k].type] || 'Block' : k === 'form' && P.cta.action !== 'form' ? 'Closing button' : k === 'video' && P.kind === 'case' ? 'Client video' : P.kind === 'magnet' && k === 'form' ? 'Sign-up form' : P.kind === 'magnet' && k === 'bullets' ? 'What’s inside' : P.kind === 'magnet' && k === 'cta' ? 'Closing button' : P.kind === 'magnet' && k === 'proof' ? 'Social proof' : LABEL[k] || k; }
  var TI = {   // the small toolbar icons in the editor's preview
    drag: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    bg: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    align: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h14"/></svg>',
    edit: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    hide: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.6M6.6 6.6A17 17 0 0 0 2.5 12S6 18 12 18a9.7 9.7 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    del: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
  };

  // ---------- free design helpers ----------
  var FREE_W = 1200;   // a free section is designed on a 1200-wide canvas and scales with the screen
  var GRADS = {
    night: ['linear-gradient(160deg,#0B1120 0%,#1B2440 100%)', 1], ink: ['linear-gradient(180deg,#0C0E13 0%,#1F2430 100%)', 1],
    dusk: ['linear-gradient(135deg,#1E1B4B 0%,#4C1D95 100%)', 1], forest: ['linear-gradient(160deg,#052E22 0%,#0F513B 100%)', 1],
    sand: ['linear-gradient(180deg,#FBF8F2 0%,#EFE8DB 100%)', 0], mist: ['linear-gradient(180deg,#F8FAFC 0%,#E2E8F0 100%)', 0],
    peach: ['linear-gradient(135deg,#FFF1E6 0%,#FDE2D0 100%)', 0], sky: ['linear-gradient(135deg,#EEF2FF 0%,#DBE4FF 100%)', 0]
  };
  var BG_COLORS = ['#FFFFFF', '#FBFAF7', '#F3EFE7', '#EEF2FF', '#0B1120', '#0C0E13', '#1E1B4B', '#052E22', '#3B0A0A'];
  var lumOf = function (c) { c = hex(c, ''); if (!c) return 1; var r = [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); return (0.299 * r[0] + 0.587 * r[1] + 0.114 * r[2]) / 255; };
  // a block's own background: colour, gradient or picture (with a darkening layer)
  function customBg(lk) {
    if (!lk) return null;
    var img = safeUrl(lk.bgi), g = GRADS[lk.bgg], c = hex(lk.bgc, '');
    if (!img && !g && !c) return null;
    var ov = Math.max(0, Math.min(85, +lk.ov || 0)), st = '';
    if (c) st += 'background-color:' + c + ';';
    if (g && !img) st += 'background-image:' + g[0] + ';';
    if (img) st += 'background-image:url(&quot;' + esc(img).replace(/[()]/g, encodeURIComponent) + '&quot;);';
    var dk = img ? (ov >= 30 || (c && lumOf(c) < .45)) : g ? g[1] === 1 : lumOf(c) < .45;
    return {style: st, dark: dk, ov: img && ov ? '<span class="v-bgov" style="background:rgba(8,10,16,' + (ov / 100) + ')"></span>' : ''};
  }
  // a video link → how to show it (YouTube, Vimeo, Loom, or a video file)
  function vidInfo(u) {
    u = safeUrl(u); if (!u) return null; var m;
    if ((m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/.exec(u))) return {embed: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0&modestbranding=1', thumb: 'https://i.ytimg.com/vi/' + m[1] + '/hqdefault.jpg', label: 'YouTube'};
    if ((m = /vimeo\.com\/(?:video\/)?(\d{5,12})/.exec(u))) return {embed: 'https://player.vimeo.com/video/' + m[1] + '?dnt=1', label: 'Vimeo'};
    if ((m = /loom\.com\/(?:share|embed)\/([a-f0-9]{16,40})/i.exec(u))) return {embed: 'https://www.loom.com/embed/' + m[1] + '?hideEmbedTopBar=true', label: 'Loom'};
    if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u) || /firebasestorage\.googleapis\.com/.test(u)) return {file: u, label: 'Video file'};
    return null;
  }
  var num = function (v, d, lo, hi) { v = +v; if (!isFinite(v)) v = d; return Math.max(lo, Math.min(hi, v)); };
  function render(page, root, opts) {
    css(); opts = opts || {};
    // drawing again (the editor's live preview): stop the timers and listeners of the last time
    if (root.__vslKill) try { root.__vslKill(); } catch (e) {}
    var timers = [], offs = [];
    var every = function (fn, ms) { timers.push(setInterval(fn, ms)); };
    var on = function (tgt, type, fn, o) { tgt.addEventListener(type, fn, o); offs.push(function () { tgt.removeEventListener(type, fn, o); }); };
    root.__vslKill = function () { timers.forEach(clearInterval); offs.forEach(function (f) { f(); }); timers = []; offs = []; document.querySelectorAll('.vsl-modal').forEach(function (m) { m.remove(); }); };
    var P = merge(page), acc = hex(P.style.accent, '#3730B3'), dark = P.style.theme === 'dark';
    var ED = !!(opts.preview && opts.editable), CASE = P.kind === 'case', MAG = P.kind === 'magnet';
    if (MAG) P.cta.action = 'form';
    var variant = opts.variant === 'b' && P.ab.on && P.hero.headlineB ? 'b' : 'a';
    var hPath = variant === 'b' ? 'hero.headlineB' : 'hero.headline', headline = get(P, hPath);
    var ev = function (type, data) { if (!opts.preview && opts.onEvent) try { opts.onEvent(type, data || {}); } catch (e) {} };
    var v = parseVideo(P.video.url), delay = Math.max(0, parseInt(P.cta.delay, 10) || 0);
    var gated = delay > 0 && !opts.preview && v && TRACKABLE[v.kind];
    // light text on the button when the colour is dark enough
    var rgb = [1, 3, 5].map(function (i) { return parseInt(acc.substr(i, 2), 16); }), lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    var font = FONTS[P.style.font] || FONTS.tight;
    if (font[1] && !document.querySelector('link[data-vslfont="' + font[1] + '"]')) { var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=' + font[1] + '&display=swap'; fl.setAttribute('data-vslfont', font[1]); document.head.appendChild(fl); }
    root.className = 'vsl' + (dark ? ' dark' : '') + (MAG ? ' m-page' : '') + (opts.preview ? ' v-prev' : '') + (opts.phone ? ' v-phone' : '') + (ED ? ' v-ed' : '');
    root.style.setProperty('--acc', acc); root.style.setProperty('--acc-ink', lum > 0.7 ? '#0C0E13' : '#fff'); root.style.setProperty('--hf', font[0]);

    // a piece of text: plain on the page, editable in the editor's preview
    function T(path, tag, cls, ph, ml) {
      var text = get(P, path) || '', a = cls ? ' class="' + cls + '"' : '';
      if (!ED) return text ? '<' + tag + a + '>' + rich(text) + '</' + tag + '>' : '';
      return '<' + tag + a + ' data-ed="' + path + '"' + (ml ? ' data-ml="1"' : '') + ' data-ph="' + esc(ph || '') + '" contenteditable="true" spellcheck="true">' + rich(text) + '</' + tag + '>';
    }
    // an optional piece of text: in the editor it gets an × to remove the box, and a small "+ Title" to bring it back
    var OFF = P.off && typeof P.off === 'object' ? P.off : {};
    var optName = function (path) {
      var k = String(path).split('.').pop();
      return path === 'hero.eyebrow' ? 'Line above the headline' : path === 'footer.text' ? 'Small print' : k === 'title' ? 'Title' : k === 'caption' ? 'Caption' : k === 'note' ? 'Line under the button' : k === 'sub' ? 'Line under the title' : 'Text';
    };
    function O(path, tag, cls, ph, ml, fb) {
      if (typeof ml === 'string') { fb = ml; ml = false; }
      if (OFF[path]) return ED ? '<div class="v-optback" contenteditable="false"><button type="button" data-opton="' + esc(path) + '" title="Bring this box back">' + ICON.plus + esc(optName(path)) + '</button></div>' : '';
      if (!ED) return T(path, tag, cls, ph, ml) || fb || '';
      return '<div class="v-optw' + (tag === 'span' ? ' v-optw-in' : '') + '">' + T(path, tag, cls, ph, ml) + '<button type="button" class="v-optx" data-optoff="' + esc(path) + '" title="Remove this box" aria-label="Remove this box" contenteditable="false">' + ICON.x + '</button></div>';
    }
    var btnHTML = function (cls, path) {
      path = path || 'cta.text';
      var label = ED ? '<span data-ed="' + path + '" data-ph="Button text" contenteditable="plaintext-only">' + esc(get(P, path) || '') + '</span>' : esc(get(P, path) || P.cta.text || 'Book a call');
      var url = safeUrl(P.cta.url);
      if (P.cta.action === 'link' && url) return '<a class="v-btn ' + (cls || '') + '" data-cta href="' + esc(url) + '"' + (P.cta.newTab ? ' target="_blank" rel="noopener"' : '') + '>' + label + ICON.arrow + '</a>';
      return '<button type="button" class="v-btn ' + (cls || '') + '" data-cta>' + label + ICON.arrow + '</button>';
    };
    var ini = function (n) { var w = String(n || '').trim().split(/\s+/); return esc(((w[0] || '?')[0] || '?') + (w[1] ? w[1][0] : '')).toUpperCase(); };
    var img = function (u) { u = safeUrl(u); return u; };
    var pick = function (path, cls, inner) { return ED ? '<button type="button" class="v-pick ' + (cls || '') + '" data-pick="' + path + '" title="Change the picture">' + inner + '</button>' : inner; };
    var delItem = function (path, i) { return ED ? '<button type="button" class="v-delit" data-delitem="' + path + '" data-i="' + i + '" title="Remove" contenteditable="false">' + ICON.x + '</button>' : ''; };
    var addItem = function (path, label) { return ED ? '<button type="button" class="v-additem" data-additem="' + path + '">' + ICON.plus + label + '</button>' : ''; };

    function playerHTML(cls) {
      var h = '<div class="v-player ' + (cls || '') + '" data-player>';
      var pst = safeUrl(P.video.poster);
      if (!v) h += '<div class="v-poster" style="background:' + (pst ? 'url(&quot;' + esc(pst) + '&quot;) center/cover' : 'linear-gradient(135deg,' + acc + ',#0C0E13)') + '"></div><div class="v-ov" style="cursor:default"><span class="v-paused"><span class="v-big">' + ICON.play + '</span><span' + (pst && !ED ? ' hidden' : '') + '>' + (opts.preview ? (CASE ? 'Optional: paste a video of your client under Client video. Without one, this block doesn’t show.' : 'Paste your video link under Video') : 'Video coming soon') + '</span></span></div>';
      else if (v.kind === 'iframe') h += '<iframe class="v-media" src="' + esc(v.src) + '" allow="autoplay; fullscreen" allowfullscreen></iframe>';
      return h + '</div>';
    }
    var split = P.hero.layout === 'split';
    var BLK = {
      hero: function () {
        if (MAG) {
          var M = P.magnet, cov = img(M.cover);
          var gen = '<span class="m-cover m-gen"><span><small>' + esc(plain(P.hero.eyebrow) || 'Free guide') + '</small><b>' + esc(M.guide || plain(P.hero.headline) || 'Your guide') + '</b></span><span>' + esc(P.style.brand || '') + '</span></span>';
          var peek = M.peek && Array.isArray(M.peekPages) && M.peekPages.filter(safeUrl).length, np = peek ? Math.min(2, M.peekPages.filter(safeUrl).length) : 0;
          var cover = '<span class="m-bk' + (peek && !ED ? ' m-open" data-peek title="Look inside' : '') + '">' + (cov ? '<span class="m-cover"><img src="' + esc(cov) + '" alt="' + esc(M.guide || '') + '" fetchpriority="high" decoding="async"></span>' : gen) + '</span>';
          if (peek) cover = '<span class="m-peekw">' + cover + '<button type="button" class="m-peek" data-peek>' + ICON.eye + '<span>Look inside</span><em>' + (np === 1 ? 'First page' : 'First ' + np + ' pages') + '</em></button></span>';
          var mt = O('hero.eyebrow', 'span', 'v-eb', 'Small line above the headline') + T(hPath, 'h1', '', 'The result your guide helps people get', true) + T('hero.sub', 'p', 'v-sub', 'Who it’s for, and what they’ll be able to do after reading it', true);
          var heroBtn = keys.indexOf('form') >= 0 ? '<div class="m-hcta"><button type="button" class="v-btn" data-cta>' + esc(plain(P.cta.text) || 'Get the free guide') + ICON.arrow + '</button><span>' + ICON.check + 'Straight to your inbox</span></div>' : '';
          return '<header class="v-wrap m-hero' + (P.hero.layout === 'center' ? ' m-center' : '') + '"><div>' + mt + heroBtn + '</div><div class="m-cover-w">' + (ED ? pick('magnet.cover', '', cover) : cover) + '</div></header>';
        }
        var txt = O('hero.eyebrow', 'span', 'v-eb', 'Small line above the headline') + T(hPath, 'h1', '', CASE ? 'How [client] got [result] in [time]' : 'Your headline', true) + T('hero.sub', 'p', 'v-sub', CASE ? 'One line on who they are and what changed' : 'A line under the headline', true);
        if (split) return '<header class="v-wrap v-hero v-split"><div class="v-split-t">' + txt + '</div><div class="v-split-v">' + playerHTML() + '</div></header>';
        return '<header class="v-wrap v-hero' + (P.hero.layout === 'left' ? ' v-left' : '') + '">' + txt + '</header>';
      },
      video: function () { if (CASE && !v && !ED) return ''; return split ? (ED ? '<div class="v-wrap v-ghost">The video is next to the headline. Change this under Layout.</div>' : '') : '<div class="v-wrap"><div class="v-vw v-vw-' + (P.video.size || 'large') + '">' + playerHTML() + '</div></div>'; },
      cta: function () {
        if (MAG) {
          var M2 = P.magnet, cv = img(M2.cover);
          return '<div class="v-wrap v-cta m-end">' + (cv ? '<span class="m-end-cv"><img src="' + esc(cv) + '" alt=""></span>' : '') + '<div class="m-end-t"><h2>' + (M2.guide ? 'Get ' + esc(M2.guide) + ' free' : 'Get the free guide') + '</h2>' +
            O('cta.note', 'div', 'v-note', 'A small line under the button (optional)', '<div class="v-note">It lands in your inbox in a minute.</div>') + btnHTML() + '</div></div>';
        }
        return '<div class="v-wrap v-cta" data-ctablock>' + btnHTML() + O('cta.note', 'div', 'v-note', 'A small line under the button') +
          (opts.preview && delay > 0 ? '<div><span class="v-later">Visitors see this button at ' + fmtTime(delay) + ' in the video</span></div>' : '') + '</div>';
      },
      bullets: function () {
        var items = P.bullets.items || [], li = items.map(function (x, i) { return {x: x, i: i}; }).filter(function (o) { return ED || String(o.x || '').trim(); });
        if (!li.length && !ED) return '';
        return '<section class="v-wrap v-sec">' + T('bullets.title', 'h2', '', 'Title') + '<ul class="v-bul">' + li.map(function (o) { return '<li><i>' + ICON.check + '</i>' + T('bullets.items.' + o.i, 'span', '', 'A point') + delItem('bullets.items', o.i) + '</li>'; }).join('') + '</ul>' + addItem('bullets.items', 'Add a point') + '</section>';
      },
      proof: function () {
        var items = (P.proof.items || []).map(function (x, i) { return {x: x, i: i}; }).filter(function (o) { return ED || (o.x && (o.x.quote || o.x.name)); });
        var pims = (P.proof.images || []).map(img).filter(Boolean);
        if (!items.length && !pims.length && !ED) return '';
        return '<section class="v-wrap v-sec">' + T('proof.title', 'h2', '', 'Title') + (items.length ? '<div class="v-proof">' + items.map(function (o) {
          var x = o.x, b = 'proof.items.' + o.i + '.';
          return '<figure class="v-q" style="margin:0">' + delItem('proof.items', o.i) + (x.result || ED ? T(b + 'result', 'span', 'r', 'Their result') : '') + '<p>' + (ED ? '' : '“') + T(b + 'quote', 'span', '', 'What they said', true) + (ED ? '' : '”') + '</p><figcaption class="v-who">' +
            pick(b + 'photo', 'v-pick-av', img(x.photo) ? '<img src="' + esc(img(x.photo)) + '" alt="">' : '<span class="ini">' + ini(x.name) + '</span>') + '<span>' + T(b + 'name', 'b', '', 'Name') + T(b + 'role', 'small', '', 'Role, company') + '</span></figcaption></figure>';
        }).join('') + '</div>' : '') + (ED ? addItem('proof.items', MAG ? 'Add a story' : 'Add a client story') : '') +
          (pims.length || ED ? '<div class="' + galCls(P.proof, 'cols') + '" style="margin-top:22px">' + galGrid(pims, '__proof', P.proof, 'cols') + '</div>' : '') + '</section>';
      },
      host: function () {
        if (!ED && !(P.host.name || P.host.bio)) return '';
        var ph = img(P.host.photo) ? '<img src="' + esc(img(P.host.photo)) + '" alt="">' : (ED ? '<span class="v-photo-empty">Add your photo</span>' : '');
        return '<section class="v-wrap v-sec"><div class="v-host">' + (ph ? pick('host.photo', 'v-pick-host', ph) : '') + '<div>' + T('host.name', 'h3', '', 'Your name') + T('host.role', 'div', 'ro', 'Your role') + T('host.bio', 'p', '', 'A few lines about you', true) + '</div></div></section>';
      },
      faq: function () {
        var items = (P.faq.items || []).map(function (x, i) { return {x: x, i: i}; }).filter(function (o) { return ED || (o.x && o.x.q); });
        if (!items.length && !ED) return '';
        return '<section class="v-wrap v-sec">' + T('faq.title', 'h2', '', 'Title') + '<div class="v-faq">' + items.map(function (o) {
          var b = 'faq.items.' + o.i + '.';
          if (ED) return '<div class="v-faq-ed">' + delItem('faq.items', o.i) + T(b + 'q', 'div', 'q', 'A question') + T(b + 'a', 'p', '', 'The answer', true) + '</div>';
          return '<details><summary>' + esc(o.x.q) + ICON.plus + '</summary><p>' + nl2br(o.x.a) + '</p></details>';
        }).join('') + '</div>' + addItem('faq.items', 'Add a question') + '</section>';
      },
      client: function () {
        var C = P.client, facts = [['name', 'Client', 'Company name'], ['industry', 'Industry', 'Their industry'], ['size', 'Size', '25 employees'], ['location', 'Based in', 'City, country']];
        var has = facts.some(function (f) { return String(C[f[0]] || '').trim(); }) || img(C.logo);
        if (!has && !ED) return '';
        var logo = img(C.logo) ? '<img src="' + esc(img(C.logo)) + '" alt="' + esc(C.name || '') + '">' : (ED ? '<span class="v-photo-empty" style="font-size:12px">Logo</span>' : '');
        return '<div class="v-wrap"><div class="c-client">' + (logo ? '<span class="c-logo">' + pick('client.logo', 'v-pick-logo', logo) + '</span>' : '') +
          facts.map(function (f) { return (C[f[0]] || ED) ? '<div class="c-fact"><small>' + f[1] + '</small>' + T('client.' + f[0], 'b', '', f[2]) + '</div>' : ''; }).join('') + '</div></div>';
      },
      stats: function () {
        var items = (P.stats.items || []).map(function (x, i) { return {x: x || {}, i: i}; }).filter(function (o) { return ED || String(o.x.value || '').trim(); });
        if (!items.length && !ED) return '';
        var ph = ['+212%', '11', '€48k', '3 weeks'];
        return '<section class="v-wrap v-sec">' + O('stats.title', 'h2', '', 'A title (optional), like “The results”') + '<div class="c-stats">' + items.map(function (o) {
          var b = 'stats.items.' + o.i + '.';
          return '<div class="c-stat">' + delItem('stats.items', o.i) + T(b + 'value', 'span', 'n', ph[o.i % 4]) + T(b + 'label', 'span', 'l', 'What the number means') + '</div>';
        }).join('') + '</div>' + ((P.stats.items || []).length < 6 ? addItem('stats.items', 'Add a result') : '') + '</section>';
      },
      story: function () {
        var items = (P.story.items || []).map(function (x, i) { return {x: x || {}, i: i}; }).filter(function (o) { return ED || String(o.x.body || '').trim(); });
        if (!items.length && !ED) return '';
        var ph = ['Where were they before they worked with you? What wasn’t working, and what was it costing them?', 'What did you change, step by step? Keep it concrete.', 'What changed for them, in numbers and in their day-to-day?'];
        return '<section class="v-wrap v-sec">' + O('story.title', 'h2', '', 'A title (optional), like “Their story”') + '<div class="c-story">' + items.map(function (o, n) {
          var b = 'story.items.' + o.i + '.';
          return '<div class="c-part">' + delItem('story.items', o.i) + '<div class="k"><i>' + String(n + 1).padStart(2, '0') + '</i>' + T(b + 'title', 'h3', '', 'Part title') + '</div>' + T(b + 'body', 'p', '', ph[o.i] || 'Tell this part of the story', true) + '</div>';
        }).join('') + '</div>' + addItem('story.items', 'Add a part') + '</section>';
      },
      quote: function () {
        var Qd = P.quote; if (!ED && !String(Qd.text || '').trim()) return '';
        var av = img(Qd.photo) ? '<img src="' + esc(img(Qd.photo)) + '" alt="">' : '<span class="ini">' + ini(Qd.name) + '</span>';
        return '<section class="v-wrap v-sec"><figure class="c-quote" style="margin:0 auto"><span class="mk" aria-hidden="true">“</span><blockquote>' + T('quote.text', 'span', '', 'What your client said about working with you, in their own words', true) + '</blockquote>' +
          '<figcaption>' + pick('quote.photo', 'v-pick-av', av) + '<span>' + T('quote.name', 'b', '', 'Their name') + T('quote.role', 'small', '', 'Their role, company') + '</span></figcaption></figure></section>';
      },
      form: function () {
        if (P.cta.action !== 'form') return '<div class="v-wrap v-cta" data-ctablock2>' + btnHTML() + '</div>';
        var F = P.form, qs = (F.questions || []).filter(function (q) { return q && q.label; }).slice(0, 15), RQ = F.req || {};
        var opt = function (on) { return on ? '' : ' <span class="v-opt">(optional)</span>'; };
        var std = function (k, label, type, ac, max) { return F[k] ? '<div class="v-f"><label for="vf-' + k + '">' + label + opt(RQ[k]) + '</label><input id="vf-' + k + '" name="' + k + '" type="' + type + '"' + (ac ? ' autocomplete="' + ac + '"' : '') + ' maxlength="' + max + '"' + (RQ[k] ? ' data-req' : '') + '></div>' : ''; };
        return '<section class="v-wrap v-sec" id="apply"><form class="v-form' + (MAG ? ' m-form' : '') + '" data-form novalidate>' + T('form.title', 'h2', '', 'Title') + O('form.sub', 'p', 'fs', 'A line under the title') +
          '<div class="v-f"><label for="vf-name">Your name</label><input id="vf-name" name="name" autocomplete="name" required maxlength="120"></div>' +
          '<div class="v-f"><label for="vf-email">Your email</label><input id="vf-email" name="email" type="email" autocomplete="email" required maxlength="200"></div>' +
          std('phone', 'Your phone number', 'tel', 'tel', 40) + std('company', 'Your company', 'text', 'organization', 120) + std('site', 'Your website', 'url', 'url', 200) +
          std('linkedin', 'Your LinkedIn profile', 'url', '', 200) + std('jobTitle', 'Your job title', 'text', 'organization-title', 120) +
          qs.map(function (q, i) {
            var o2 = (q.options || []).filter(function (o) { return String(o || '').trim(); }), t = q.type === 'text' ? 'long' : (q.type || 'short'), rq = q.required ? ' data-req' : '';
            if ((t === 'choice' || t === 'multi') && o2.length) return '<div class="v-f" data-grp="q' + i + '"' + rq + '><label>' + esc(q.label) + opt(q.required) + '</label><div class="v-chs">' + o2.map(function (o) { return '<label><input type="' + (t === 'multi' ? 'checkbox' : 'radio') + '" name="q' + i + '" value="' + esc(o) + '">' + esc(o) + '</label>'; }).join('') + '</div></div>';
            if (t === 'long') return '<div class="v-f"><label for="vf-q' + i + '">' + esc(q.label) + opt(q.required) + '</label><textarea id="vf-q' + i + '" name="q' + i + '" maxlength="1500"' + rq + '></textarea></div>';
            return '<div class="v-f"><label for="vf-q' + i + '">' + esc(q.label) + opt(q.required) + '</label><input id="vf-q' + i + '" name="q' + i + '" type="' + (t === 'number' ? 'number' : t === 'url' ? 'url' : 'text') + '" maxlength="300"' + rq + '></div>';
          }).join('') +
          '<input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
          '<button class="v-btn" type="submit">' + (ED ? '<span data-ed="form.button" data-ph="Button text" contenteditable="plaintext-only">' + esc(F.button || '') + '</span>' : esc(F.button || 'Send')) + ICON.arrow + '</button><div class="v-err" data-err hidden></div>' +
          '<div class="v-priv">' + (MAG ? 'The guide goes straight to your inbox. Your details are saved as you fill them in. No spam.' : 'Your details are only used to prepare your call.') + (safeUrl(P.footer.privacy) ? ' <a href="' + esc(safeUrl(P.footer.privacy)) + '" target="_blank" rel="noopener">Privacy policy</a>' : '') + '</div></form></section>';
      }
    };
    // how a set of pictures shows: layout (grid or sliding), with or without a box, round or square corners, and a size.
    // Pages made before keep their look: "2/3/4 per row" become sizes, "Sliding" stays sliding, "Logos" is a grid without a box.
    function galCfg(o, prop) {
      o = o || {}; var old = String(o[prop] || '');
      var layout = o.galLayout === 'slide' || o.galLayout === 'grid' ? o.galLayout : old === 'slide' ? 'slide' : 'grid';
      var box = typeof o.galBox === 'boolean' ? o.galBox : old !== 'logos';
      var round = typeof o.galRound === 'boolean' ? o.galRound : true;
      var size = ['s', 'm', 'l', 'xl'].indexOf(o.galSize) >= 0 ? o.galSize : ({'4': 's', '3': 'm', '2': 'l'}[old] || 'm');
      return {layout: layout, box: box, round: round, size: size};
    }
    function galCls(o, prop) { var c = galCfg(o, prop); return 'v-gal v-gl-' + c.layout + ' v-gb-' + (c.box ? 1 : 0) + ' v-gr-' + (c.round ? 1 : 0) + ' v-gs-' + c.size; }
    // in the editor: right above the pictures, choose how they show
    function galMode(key, c) {
      if (!ED) return '';
      var grp = function (label, p, opts) { return '<span class="v-gm-g"><em>' + label + '</em>' + opts.map(function (o) { return '<button type="button" data-galset="' + key + '" data-p="' + p + '" data-v="' + o[0] + '"' + (o[2] ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</span>'; };
      return '<div class="v-galmode" contenteditable="false">' +
        grp('Layout', 'galLayout', [['grid', 'Grid', c.layout === 'grid'], ['slide', 'Sliding', c.layout === 'slide']]) +
        grp('Box', 'galBox', [['1', 'Box', c.box], ['0', 'No box', !c.box]]) +
        grp('Corners', 'galRound', [['1', 'Round', c.round], ['0', 'Square', !c.round]]) +
        grp('Size', 'galSize', [['s', 'S', c.size === 's'], ['m', 'M', c.size === 'm'], ['l', 'L', c.size === 'l'], ['xl', 'XL', c.size === 'xl']]) + '</div>';
    }
    function galGrid(ims, key, o, prop) { var c = galCfg(o, prop); return galMode(key, c) + galGrid2(ims, key, c.layout); }
    function galGrid2(ims, key, mode) {
      // "Sliding": a moving wall like the call pages: up to 3 rows (at least 4 pictures each, repeated if needed), rows going
      // opposite ways, every picture whole at the same height; hover a row to pause it, and a wall off screen stands still
      if (mode === 'slide' && ims.length) {
        var rows = Math.min(3, Math.max(1, Math.ceil(ims.length / 4))), per = Math.ceil(ims.length / rows), rs = '';
        var idx = ims.map(function (u, i) { return i; });
        for (var r = 0; r < rows; r++) {
          var set = idx.slice(r * per, r * per + per), extra = idx.filter(function (x) { return set.indexOf(x) < 0; });
          while (set.length < 4 && extra.length) set.push(extra.shift());
          while (set.length < 4) set = set.concat(idx.slice(0, 4 - set.length));
          var base = set.slice(); while (set.length < 8) set = set.concat(base);   // one round always wider than the screen, so the loop never shows a gap
          var cells = function (dup) { return set.map(function (i, j) { return '<figure class="v-mi"' + (dup ? ' aria-hidden="true"' : '') + '><img src="' + esc(ims[i]) + '" alt="" decoding="async" data-gal="' + i + '">' + (ED && !dup && r === Math.floor(i / per) ? '<button type="button" class="v-gdel" data-galdel="' + key + '" data-i="' + i + '" title="Remove this picture" contenteditable="false">×</button>' : '') + '</figure>'; }).join(''); };
          rs += '<div class="v-mq-r' + (r % 2 ? ' rev' : '') + '"><div class="v-mq-t" style="animation-duration:' + (28 + set.length * 5) + 's">' + cells(false) + cells(true) + '</div></div>';
        }
        return '<div class="v-mq">' + rs + '</div>' +
          (ED ? '<button type="button" class="v-gadd v-gadd-row" data-galadd="' + key + '" contenteditable="false">' + ICON.plus + '<span>Add more pictures</span></button>' : '');
      }
      return '<div class="v-gal-g">' + ims.map(function (u, i) { return '<figure class="v-gi"><img src="' + esc(u) + '" alt="" loading="lazy" data-gal="' + i + '">' + (ED ? '<button type="button" class="v-gdel" data-galdel="' + key + '" data-i="' + i + '" title="Remove this picture" contenteditable="false">×</button>' : '') + '</figure>'; }).join('') +
        (ED ? '<button type="button" class="v-gadd" data-galadd="' + key + '" contenteditable="false">' + ICON.plus + '<span>' + (ims.length ? 'Add more pictures' : 'Add pictures') + '</span><small>Pick as many as you like at once</small></button>' : '') + '</div>';
    }

    // a free design section: every element sits exactly where it was put, on a 1200-wide canvas that scales with the screen
    function freeHTML(k, b) {
      var H = num(b.h, 560, 120, 4000), els = Array.isArray(b.els) ? b.els : [], p = 'blocks.' + k + '.els.';
      // the order on phones: row by row from the top; things side by side go left to right
      // the order on phones: cut the design into bands and columns at its clear gaps (the widest gap first), and read each top to bottom, left to right
      var ord = {}, n0 = 0, mord = Array.isArray(b.mord) ? b.mord.filter(function (id) { return els.some(function (e) { return e && e.id === id; }); }) : [];
      mord.forEach(function (id) { ord[id] = ++n0; });
      // (things hidden on phones don't count)
      var items = els.filter(function (e) { return e && e.id && !(e.mh != null ? e.mh : (e.t === 'box' || e.t === 'line')); }).map(function (e) { var x = +e.x || 0, y = +e.y || 0; return {id: e.id, x: x, y: y, r: x + Math.max(8, +e.w || 200), b: y + Math.max(20, +e.h || 60)}; });
      var gapCut = function (list, lo, hi) {   // the widest empty stretch along one axis
        var s2 = list.slice().sort(function (p1, p2) { return p1[lo] - p2[lo]; }), end = -Infinity, best = null;
        s2.forEach(function (it, j) { if (j && it[lo] > end && (!best || it[lo] - end > best.g)) best = {g: it[lo] - end, at: it[lo]}; end = Math.max(end, it[hi]); });
        return best;
      };
      var walk = function (list) {
        if (list.length < 2) { list.forEach(function (it) { if (!ord[it.id]) ord[it.id] = ++n0; }); return; }
        var hc = gapCut(list, 'y', 'b'), vc = gapCut(list, 'x', 'r');
        if (vc && (!hc || vc.g > hc.g)) { walk(list.filter(function (it) { return it.x < vc.at; })); walk(list.filter(function (it) { return it.x >= vc.at; })); return; }
        if (hc) { walk(list.filter(function (it) { return it.y < hc.at; })); walk(list.filter(function (it) { return it.y >= hc.at; })); return; }
        list.slice().sort(function (p1, p2) { return p1.y - p2.y || p1.x - p2.x; }).forEach(function (it) { if (!ord[it.id]) ord[it.id] = ++n0; });
      };
      walk(items);
      var inner = els.map(function (e, i) {
        if (!e || !e.id) return '';
        var x = num(e.x, 0, -600, FREE_W), y = num(e.y, 0, -400, H + 400), w = num(e.w, 200, 8, 2400), hh = num(e.h, 60, 2, 3000), t = e.t;
        var mh = e.mh != null ? !!e.mh : (t === 'box' || t === 'line');
        var st = 'left:' + (x / FREE_W * 100) + '%;top:' + (y / H * 100) + '%;width:' + (w / FREE_W * 100) + '%;' + (t === 'text' ? '' : 'height:' + (hh / H * 100) + '%;') + 'z-index:' + (i + 1) + ';--o:' + (ord[e.id] || 0) + ';';
        var rad = num(e.rad, 0, 0, 999), col = hex(e.c, ''), fill = hex(e.bg, ''), op = num(e.op, 100, 5, 100);
        var cls = 'fe' + (mh ? ' fe-mh' : '') + (e.sh ? ' fe-sh' : ''), attrs = ED ? ' data-fe="' + esc(e.id) + '"' : '';
        if (op < 100) st += 'opacity:' + (op / 100) + ';';
        var rot = num(e.rot, 0, -360, 360); if (rot) st += '--rot:' + rot + 'deg;';
        if (t === 'text') {
          st += '--fs:' + num(e.fs, 18, 8, 200) + ';text-align:' + ({left: 'left', center: 'center', right: 'right'}[e.al] || 'left') + ';font-weight:' + num(e.fw, e.ff === 'h' ? 700 : 400, 300, 900) + ';' + (col ? 'color:' + col + ';' : '') + (e.lh ? '--lh:' + num(e.lh, 1.4, .8, 2.5) + ';' : '') + (e.mfs ? '--mfz:' + num(e.mfs, 16, 10, 80) + 'px;' : '');
          var tx = ED ? ' data-ed="' + p + i + '.text" data-ml="1" data-ph="Type here" contenteditable="false"' : '';
          return '<div class="' + cls + ' fe-t' + (e.ff === 'h' ? ' fe-h' : '') + '"' + attrs + tx + ' style="' + st + '">' + rich(e.text || '') + '</div>';
        }
        if (t === 'img') {
          var u = safeUrl(e.src); st += '--ar:' + (w / hh).toFixed(4) + ';border-radius:' + rad + 'px;--pw:' + Math.round(w) + 'px;';
          if (!u) return ED ? '<div class="' + cls + ' fe-i fe-empty"' + attrs + ' style="' + st + '">Double-click to add a picture</div>' : '';
          return '<div class="' + cls + ' fe-i"' + attrs + ' style="' + st + '"><img src="' + esc(u) + '" alt="' + esc(e.alt || '') + '" draggable="false" style="object-fit:' + (e.fit === 'contain' ? 'contain' : 'cover') + '"></div>';
        }
        if (t === 'btn') {
          st += '--fs:' + num(e.fs, 16, 10, 40) + ';border-radius:' + rad + 'px;' + (fill ? 'background:' + fill + ';' : '') + (col ? 'color:' + col + ';' : '') + '--ba:' + ({left: 'flex-start', right: 'flex-end'}[e.al] || 'center') + ';';
          var lab = esc(plain(e.text || '') || 'Button') + (e.arrow === false ? '' : ICON.arrow), href = safeUrl(e.href);
          if (ED) return '<div class="' + cls + ' fe-b"' + attrs + ' style="' + st + '"><span data-ed="' + p + i + '.text" data-ph="Button text" contenteditable="false">' + esc(plain(e.text || '')) + '</span>' + (e.arrow === false ? '' : ICON.arrow) + '</div>';
          return href ? '<a class="' + cls + ' fe-b" href="' + esc(href) + '"' + (e.nt ? ' target="_blank" rel="noopener"' : '') + ' style="' + st + '">' + lab + '</a>' : '<button type="button" class="' + cls + ' fe-b" data-cta style="' + st + '">' + lab + '</button>';
        }
        if (t === 'video') {
          var vi = vidInfo(e.src); st += '--ar:' + (w / hh).toFixed(4) + ';border-radius:' + rad + 'px;';
          if (!vi) return ED ? '<div class="' + cls + ' fe-v fe-empty"' + attrs + ' style="' + st + '">Double-click to add a video link<br>(YouTube, Vimeo, Loom or an .mp4 link)</div>' : '';
          if (ED) return '<div class="' + cls + ' fe-v fe-vprev"' + attrs + ' style="' + st + '">' + (vi.thumb ? '<img src="' + esc(vi.thumb) + '" alt="" draggable="false" onerror="this.remove()">' : '') + '<span class="fe-play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="fe-vh">' + esc(vi.label) + '</span></div>';
          return '<div class="' + cls + ' fe-v"' + attrs + ' style="' + st + '">' + (vi.file ? '<video src="' + esc(vi.file) + '" controls playsinline preload="metadata"></video>'
            : '<iframe src="' + esc(vi.embed) + '" title="Video" loading="lazy" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>') + '</div>';
        }
        if (t === 'box') { st += 'border-radius:' + rad + 'px;' + (fill ? 'background:' + fill + ';' : '') + (hex(e.bd, '') ? 'border:1px solid ' + e.bd + ';' : ''); return '<div class="' + cls + ' fe-x"' + attrs + ' style="' + st + '"></div>'; }
        if (t === 'line') { st += (fill ? 'background:' + fill + ';' : '') + 'border-radius:99px;'; return '<div class="' + cls + ' fe-l"' + attrs + ' style="' + st + '"></div>'; }
        return '';
      }).join('');
      var bar = ED ? '<div class="fz-bar" contenteditable="false"><span class="t">Add</span>' +
        [['heading', 'Heading'], ['text', 'Text'], ['img', 'Picture'], ['video', 'Video'], ['btn', 'Button'], ['box', 'Shape'], ['line', 'Line']].map(function (a) { return '<button type="button" data-fadd="' + a[0] + '">' + ICON.plus + a[1] + '</button>'; }).join('') + '</div>' +
        '<div class="fz-hh" data-fzh contenteditable="false">Drag to change the height</div>' : '';
      return '<section class="v-free"><div class="v-fs" data-free="' + k + '" style="aspect-ratio:' + FREE_W + '/' + H + '">' + inner + '</div>' + bar + '</section>';
    }
    function custom(k) {
      var b = P.blocks[k], p = 'blocks.' + k + '.';
      if (b.type === 'free') return freeHTML(k, b);
      if (b.type === 'text') { if (!ED && !b.title && !b.body) return ''; return '<section class="v-wrap v-sec v-text">' + O(p + 'title', 'h2', '', 'A title (optional)') + T(p + 'body', 'p', '', 'Your text', true) + '</section>'; }
      if (b.type === 'image') {
        var u = img(b.image); if (!u && !ED) return '';
        return '<section class="v-wrap v-sec v-img v-img-' + (b.size || 'large') + '">' + pick(p + 'image', 'v-pick-img', u ? '<img src="' + esc(u) + '" alt="' + esc(b.caption || '') + '">' : '<span class="v-photo-empty">Click to add an image</span>') + O(p + 'caption', 'div', 'v-cap', 'A caption (optional)') + '</section>';
      }
      if (b.type === 'gallery') {
        var ims = (b.images || []).map(img).filter(Boolean); if (!ims.length && !ED) return '';
        return '<section class="v-wrap v-sec ' + galCls(b, 'size') + '">' + O(p + 'title', 'h2', '', 'A title (optional)') + galGrid(ims, k, b, 'size') + O(p + 'caption', 'div', 'v-cap', 'A caption (optional)') + '</section>';
      }
      if (b.type === 'button') return '<div class="v-wrap v-cta">' + btnHTML('', p + 'text') + O(p + 'note', 'div', 'v-note', 'A small line under the button') + '</div>';
      if (b.type === 'spacer') return '<div class="v-space v-space-' + (b.size || 'medium') + '">' + (ED ? '<span>Space</span>' : '') + '</div>';
      return '';
    }
    function tools(k, i, n) {
      if (!ED) return '';
      var bt = function (a, icon, title, dis) { return '<button type="button" data-act="' + a + '" title="' + title + '"' + (dis ? ' disabled' : '') + '>' + icon + '</button>'; };
      return '<div class="v-tools" contenteditable="false"><span class="v-tl">' + esc(labelOf(P, k)) + '</span>' +
        '<button type="button" data-act="drag" draggable="true" title="Drag to move" class="v-drag">' + TI.drag + '</button>' + bt('up', TI.up, 'Move up', i === 0) + bt('down', TI.down, 'Move down', i === n - 1) +
        bt('bg', TI.bg, 'Background') + bt('align', TI.align, 'Align left or centre') + bt('edit', TI.edit, 'More options') + bt('hide', TI.hide, 'Hide this block') + (P.blocks[k] ? bt('del', TI.del, 'Delete this block') : '') + '</div>';
    }
    var addBar = function (after) {
      return ED ? '<div class="v-addbar" data-addafter="' + after + '" contenteditable="false"><button type="button" class="v-addbtn" data-openadd>' + ICON.plus + 'Add a block</button><span class="v-addmenu">' +
        ['free', 'text', 'image', 'gallery', 'button', 'spacer'].map(function (t) { return '<button type="button" data-addtype="' + t + '">' + LABEL[t] + '</button>'; }).join('') + '</span></div>' : '';
    };

    // the blocks, in your order
    var keys = orderOf(P).filter(function (k) { return shown(P, k); });
    var ctaAt = keys.indexOf('cta');
    var h = '';
    var darkHero = MAG && keys[0] === 'hero', topBtn = darkHero && keys.indexOf('form') >= 0 ? '<button type="button" class="m-topcta" data-cta>' + esc(plain(P.cta.text) || 'Get the free guide') + ICON.arrow + '</button>' : '';
    if (img(P.style.logo) || P.style.brand) h += '<div class="v-wrap v-top">' + (img(P.style.logo) ? pick('style.logo', 'v-pick-logo', '<img src="' + esc(img(P.style.logo)) + '" alt="' + esc(P.style.brand || '') + '">') : T('style.brand', 'span', '', 'Your brand')) + topBtn + '</div>';
    else if (topBtn) h += '<div class="v-wrap v-top"><span></span>' + topBtn + '</div>';
    h += addBar('__top');
    keys.forEach(function (k, i) {
      var inner = P.blocks[k] ? custom(k) : BLK[k] ? BLK[k]() : '';
      if (!inner && !ED) return;
      var lk = P.look[k] || {}, gate = gated && (k === 'cta' || (P.cta.hideBelow && ctaAt >= 0 && i > ctaAt));
      var gobj = k === 'proof' ? P.proof : P.blocks[k] && P.blocks[k].type === 'gallery' ? P.blocks[k] : null, gc = gobj && galCfg(gobj, k === 'proof' ? 'cols' : 'size');
      var autoBg = MAG && (!lk.bg || lk.bg === 'soft') && gc && gc.layout === 'slide' && gc.box && ((k === 'proof' ? P.proof.images : gobj.images) || []).length ? 'dark' : '';
      var cb = customBg(lk), isFree = !!(P.blocks[k] && P.blocks[k].type === 'free');
      h += '<div class="v-blk ' + (cb ? 'v-bg-custom' + (cb.dark ? ' v-bg-cdark' : '') : 'v-bg-' + (autoBg || lk.bg || 'none')) + (isFree ? ' v-has-free' : '') + (lk.align === 'left' ? ' v-al-left' : lk.align === 'center' ? ' v-al-center' : '') + (gate ? ' v-hide' : '') + '" data-blk="' + k + '"' + (gate ? ' data-gate' : '') + (cb ? ' style="' + cb.style + '"' : '') + '>' + (cb ? cb.ov : '') + tools(k, i, keys.length) + (inner || '<div class="v-wrap v-ghost">' + esc(labelOf(P, k)) + ': nothing to show yet.</div>') + '</div>' + addBar(k);
    });
    h += '<footer class="v-wrap v-foot">' + O('footer.text', 'div', '', 'Small print (optional)', true) + (safeUrl(P.footer.privacy) ? '<div><a href="' + esc(safeUrl(P.footer.privacy)) + '" target="_blank" rel="noopener">Privacy policy</a></div>' : '') + '</footer>';
    // the sticky bar: its own line of text (or the line under the button), and the same button
    var stickyTxt = P.cta.stickyText || P.cta.note || P.cta.text;
    if (P.cta.sticky && ctaAt >= 0) h += '<div class="v-sticky" data-sticky>' + (ED ? '<div class="v-tools v-tools-st" contenteditable="false"><span class="v-tl">Sticky bar</span><button type="button" data-sact="edit" title="More options">' + TI.edit + '</button><button type="button" data-sact="hide" title="Turn the sticky bar off">' + TI.hide + '</button></div>' +
      '<b data-ed="cta.stickyText" data-ph="' + esc(P.cta.note || P.cta.text || 'A short line') + '" contenteditable="plaintext-only">' + esc(P.cta.stickyText || '') + '</b>' : '<b>' + esc(stickyTxt) + '</b>') + btnHTML('sm') + '</div>';
    root.innerHTML = h;
    root.classList.toggle('m-dh', darkHero);
    // a highlight in the hero headline: keep its colour for the dark band
    Array.prototype.forEach.call(root.querySelectorAll('.m-hero h1 mark, .v-sec h2 mark'), function (m) { if (m.style.backgroundColor) m.style.setProperty('--mk', m.style.backgroundColor); });
    var reveal = !gated || ctaAt < 0;

    // ----- editing in the preview: text, pictures, moving and hiding blocks, adding blocks -----
    if (ED) {
      var act = function () { if (opts.onAction) opts.onAction.apply(null, arguments); };
      fmtBar(root.ownerDocument);
      on(root, 'input', function (e) { var t = e.target.closest && e.target.closest('[data-ed]'); if (!t || !opts.onEdit) return; opts.onEdit(t.getAttribute('data-ed'), t.isContentEditable && t.getAttribute('contenteditable') === 'true' ? toRich(t) : t.innerText.replace(/\n$/, '')); });
      on(root, 'paste', function (e) { var t = e.target.closest && e.target.closest('[data-ed]'); if (!t) return; e.preventDefault(); var tx = (e.clipboardData || window.clipboardData).getData('text/plain') || ''; if (!t.hasAttribute('data-ml')) tx = tx.replace(/\s*\n\s*/g, ' '); root.ownerDocument.execCommand('insertText', false, tx); });
      on(root, 'keydown', function (e) { var t = e.target.closest('[data-ed]'); if (t && e.key === 'Enter' && !t.hasAttribute('data-ml')) { e.preventDefault(); t.blur(); } if (t && e.key === ' ' && t.closest('button')) { e.stopPropagation(); } });
      on(root, 'keyup', function (e) { if (e.key === ' ' && e.target.closest('[data-ed]') && e.target.closest('button')) e.preventDefault(); });
      on(root, 'focusout', function (e) { if (e.target.closest && e.target.closest('[data-ed]') && opts.onEditDone) opts.onEditDone(); });
      on(root, 'click', function (e) {
        if (e.target.closest('[data-ed]') && !(e.target.closest('[data-fe]') && e.target.closest('[data-ed]').getAttribute('contenteditable') === 'false')) { e.preventDefault(); return; }
        var sa = e.target.closest('[data-sact]'); if (sa) { e.preventDefault(); act(sa.dataset.sact === 'hide' ? 'stickyOff' : 'edit', 'cta'); return; }
        var a = e.target.closest('[data-act]'); if (a) { e.preventDefault(); if (a.dataset.act === 'bg') { root.__bgPop(a.closest('[data-blk]').dataset.blk, a); return; } if (a.dataset.act !== 'drag') act(a.dataset.act, a.closest('[data-blk]').dataset.blk); return; }
        var pk = e.target.closest('[data-pick]'); if (pk) { e.preventDefault(); act('pick', pk.dataset.pick); return; }
        var ai = e.target.closest('[data-additem]'); if (ai) { act('addItem', ai.dataset.additem); return; }
        var ox = e.target.closest('[data-optoff]'); if (ox) { e.preventDefault(); e.stopPropagation(); act('optOff', ox.dataset.optoff); return; }
        var oo = e.target.closest('[data-opton]'); if (oo) { e.preventDefault(); e.stopPropagation(); act('optOn', oo.dataset.opton); return; }
        var di = e.target.closest('[data-delitem]'); if (di) { e.preventDefault(); e.stopPropagation(); act('delItem', di.dataset.delitem, +di.dataset.i); return; }
        var oa = e.target.closest('[data-openadd]'); if (oa) { var bar = oa.parentElement, was = bar.classList.contains('open'); root.querySelectorAll('.v-addbar.open').forEach(function (x) { x.classList.remove('open'); }); bar.classList.toggle('open', !was); return; }
        var at = e.target.closest('[data-addtype]'); if (at) { act('addBlock', at.closest('[data-addafter]').dataset.addafter, at.dataset.addtype); return; }
        var gm = e.target.closest('[data-galset]'); if (gm) { e.preventDefault(); e.stopPropagation(); act('galSet', gm.dataset.galset, {p: gm.dataset.p, v: gm.dataset.v}); return; }
        var ga = e.target.closest('[data-galadd]'); if (ga) { e.preventDefault(); act('galAdd', ga.dataset.galadd); return; }
        var gd = e.target.closest('[data-galdel]'); if (gd) { e.preventDefault(); e.stopPropagation(); act('galDel', gd.dataset.galdel, +gd.dataset.i); return; }
      }, true);
      // drag a block by its handle
      var dragKey = '';
      on(root, 'dragstart', function (e) { var d = e.target.closest && e.target.closest('[data-act=drag]'); if (!d) return; dragKey = d.closest('[data-blk]').dataset.blk; try { e.dataTransfer.setData('text/plain', dragKey); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setDragImage(d.closest('[data-blk]'), 30, 20); } catch (x) {} root.classList.add('v-dragging'); });
      var clearDrop = function () { root.querySelectorAll('.v-drop-b,.v-drop-a').forEach(function (x) { x.classList.remove('v-drop-b', 'v-drop-a'); }); };
      on(root, 'dragover', function (e) { if (!dragKey) return; var b = e.target.closest && e.target.closest('[data-blk]'); if (!b) return; e.preventDefault(); var r = b.getBoundingClientRect(); clearDrop(); b.classList.add(e.clientY > r.top + r.height / 2 ? 'v-drop-a' : 'v-drop-b'); });
      on(root, 'drop', function (e) { if (!dragKey) return; var b = e.target.closest && e.target.closest('[data-blk]'); e.preventDefault(); var after = b && b.classList.contains('v-drop-a'), to = b && b.dataset.blk; clearDrop(); root.classList.remove('v-dragging'); var k = dragKey; dragKey = ''; if (to && to !== k) act('move', k, {to: to, after: after}); });
      on(root, 'dragend', function () { dragKey = ''; clearDrop(); root.classList.remove('v-dragging'); });

      // ===== free design: select (one or several), move, resize, rotate, type, style, copy and paste =====
      var FZ = root.__fz = root.__fz || {sel: null};   // the selection survives a redraw: {k, ids, id (the one clicked last)}
      var doc = root.ownerDocument;
      var stageOf = function (k) { return root.querySelector('.v-fs[data-free="' + k + '"]'); };
      var fblock = function (k) { return P.blocks[k] && P.blocks[k].type === 'free' ? P.blocks[k] : null; };
      var felOf = function (k, id) { var b = fblock(k); if (!b) return null; for (var i = 0; i < (b.els || []).length; i++) if (b.els[i] && b.els[i].id === id) return {e: b.els[i], i: i}; return null; };
      var scaleOf = function (st) { return st.getBoundingClientRect().width / FREE_W; };
      var newId = function () { return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
      var IC2 = {
        minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
        plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
        al: function (a) { var l = {left: 'M4 6h16M4 12h10M4 18h14', center: 'M4 6h16M7 12h10M5 18h14', right: 'M4 6h16M10 12h10M6 18h14'}[a]; return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="' + l + '"/></svg>'; },
        // aligning several things: a line and two bars
        ax: function (a) { var d = {l: 'M4 3v18M8 7h12M8 15h7', c: 'M12 3v18M5 7h14M8 15h8', r: 'M20 3v18M4 7h12M9 15h7', t: 'M3 4h18M7 8v12M15 8v7', m: 'M3 12h18M7 5v14M15 8v8', b: 'M3 20h18M7 4v12M15 9v7', dh: 'M3 4v16M21 4v16M9 8v8M15 8v8', dv: 'M4 3h16M4 21h16M8 9h8M8 15h8'}[a]; return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="' + d + '"/></svg>'; },
        front: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2" fill="currentColor"/><path d="M15 5V4H4v11h1"/></svg>',
        back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="11" height="11" rx="2" fill="currentColor"/><path d="M9 19v1h11V9h-1"/></svg>',
        dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
        del: TI.del, phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
        link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
        img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
        vid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></svg>',
        sh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="13" height="13" rx="2"/><path d="M20 8v10a2 2 0 0 1-2 2H8" opacity=".55"/></svg>',
        up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
        down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
        rot0: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/></svg>'
      };
      var PH = !!opts.phone;
      var selIds = function () { return FZ.sel ? FZ.sel.ids.slice() : []; };
      var isSel = function (id) { return !!(FZ.sel && FZ.sel.ids.indexOf(id) >= 0); };
      var setEl = function (k, id, patch) { act('freeSet', k, {id: id, patch: patch}); };
      var setMany = function (k, patches) { act('freeSet', k, {patches: patches}); };
      function clearSel() { root.querySelectorAll('.fz-sel,.fz-tb,.fz-g,.fz-tip,.fz-band').forEach(function (x) { x.remove(); }); root.querySelectorAll('.fz-on').forEach(function (x) { x.classList.remove('fz-on'); }); }
      function select(k, ids, add) {
        if (!k || !ids || !ids.length) FZ.sel = null;
        else if (add && FZ.sel && FZ.sel.k === k) { var cur2 = FZ.sel.ids.slice(); ids.forEach(function (id) { var j = cur2.indexOf(id); if (j >= 0) cur2.splice(j, 1); else cur2.push(id); }); FZ.sel = cur2.length ? {k: k, ids: cur2, id: cur2[cur2.length - 1]} : null; }
        else FZ.sel = {k: k, ids: ids.slice(), id: ids[ids.length - 1]};
        drawSel();
      }
      // the box around a set of elements, in design units
      function bboxOf(k, ids) {
        var st = stageOf(k); if (!st) return null; var sc = scaleOf(st), r = null;
        ids.forEach(function (id) { var f = felOf(k, id), n = st.querySelector('[data-fe="' + id + '"]'); if (!f || !n) return;
          var x = num(f.e.x, 0, -600, FREE_W), y = num(f.e.y, 0, -400, 9999), w = num(f.e.w, 200, 8, 2400), h = n.offsetHeight / sc;
          r = r ? {x: Math.min(r.x, x), y: Math.min(r.y, y), r: Math.max(r.r, x + w), b: Math.max(r.b, y + h)} : {x: x, y: y, r: x + w, b: y + h}; });
        return r;
      }
      function drawSel() {
        clearSel();
        var S = FZ.sel; if (!S) return;
        var st = stageOf(S.k); if (!st) { FZ.sel = null; return; }
        S.ids = S.ids.filter(function (id) { return felOf(S.k, id) && st.querySelector('[data-fe="' + id + '"]'); }); if (!S.ids.length) { FZ.sel = null; return; }
        if (S.ids.indexOf(S.id) < 0) S.id = S.ids[S.ids.length - 1];
        var many = S.ids.length > 1;
        S.ids.forEach(function (id) {
          var node = st.querySelector('[data-fe="' + id + '"]'), e = felOf(S.k, id).e, box = doc.createElement('div'); box.className = 'fz-sel' + (many ? ' fz-many' : '');
          placeBox(box, node);
          if (!many && !PH) {
            var hs = e.t === 'text' || e.t === 'line' ? ['e', 'w'] : ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
            box.innerHTML = hs.map(function (h) { var pos = {nw: [0, 0], n: [50, 0], ne: [100, 0], e: [100, 50], se: [100, 100], s: [50, 100], sw: [0, 100], w: [0, 50]}[h]; return '<span class="fz-h" data-h="' + h + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%"></span>'; }).join('') +
              '<span class="fz-rot" data-rot title="Drag to turn (Shift: steps of 15°)"></span>';
          }
          st.appendChild(box);
        });
        var anchor = st.querySelector('[data-fe="' + S.id + '"]'), blk = st.closest('[data-blk]'); if (blk) blk.classList.add('fz-on');
        st.appendChild(PH ? phoneBar(S.k, S.ids, anchor, st) : many ? manyBar(S.k, S.ids, st) : toolbar(S.k, felOf(S.k, S.id).e, anchor, st));
      }
      function placeBox(box, node) {
        box.style.left = node.offsetLeft + 'px'; box.style.top = node.offsetTop + 'px'; box.style.width = node.offsetWidth + 'px'; box.style.height = node.offsetHeight + 'px';
        var tr = node.style.getPropertyValue('--rot'); if (tr && !PH) box.style.transform = 'rotate(' + tr + ')';
      }
      function placeBar(tb, st, left, top, bottom) {
        var off = PH || (FZ.sel && FZ.sel.ids.length > 1) ? 46 : 62; tb.style.top = (top - off < -40 ? bottom + 10 : top - off) + 'px';
        tb.style.left = Math.max(0, Math.min(left, st.clientWidth - 40)) + 'px';
        setTimeout(function () { var r = tb.getBoundingClientRect(), sr = root.getBoundingClientRect(); if (r.right > sr.right - 8) tb.style.left = Math.max(-st.offsetLeft + 8, tb.offsetLeft - (r.right - sr.right + 8)) + 'px'; }, 0);
      }
      var B = function (a, inner, title, on) { return '<button type="button" data-fz="' + a + '" title="' + title + '"' + (on ? ' class="on"' : '') + '>' + inner + '</button>'; };
      var SEP = '<span class="sep"></span>';
      function toolbar(k, e, node, st) {
        var tb = doc.createElement('div'); tb.className = 'fz-tb'; tb.setAttribute('contenteditable', 'false');
        var colour = function (a, val, title) { return '<label title="' + title + '"><span class="sw" style="background:' + (val || 'transparent') + '"></span><input type="color" data-fzc="' + a + '" value="' + (hex(val, '') || '#0C0E13') + '"></label>'; };
        var linkPop = function (a, label, val, ph, help) { return '<span style="position:relative">' + B(a, label, help) + '<div class="fz-pop" data-fzpop="' + a + '"><input type="text" data-fzlink="' + a + '" placeholder="' + ph + '" value="' + esc(val || '') + '"><small>' + help + ' Press Enter to save.</small></div></span>'; };
        var t = e.t, h = '';
        if (t === 'text') {
          h += B('fs-', IC2.minus, 'Smaller') + '<span class="num">' + num(e.fs, 18, 8, 200) + '</span>' + B('fs+', IC2.plus, 'Bigger') + SEP;
          h += B('bold', '<b>B</b>', 'Bold', num(e.fw, e.ff === 'h' ? 700 : 400, 300, 900) >= 600) + B('font', e.ff === 'h' ? 'Heading' : 'Body', 'Heading or body font') + colour('c', e.c || '', 'Text colour') + SEP;
          h += ['left', 'center', 'right'].map(function (a) { return B('al:' + a, IC2.al(a), 'Align ' + a, (e.al || 'left') === a); }).join('') + SEP + B('edit', 'Edit text', 'Double-click also works');
        } else if (t === 'img') {
          h += B('pick', IC2.img + 'Replace', 'Pick another picture') + B('fit', e.fit === 'contain' ? 'Whole' : 'Fill', 'Fill the frame, or show the whole picture') + SEP;
          h += B('rad', 'Corners ' + num(e.rad, 0, 0, 999), 'Round the corners') + B('sh', IC2.sh, 'Shadow', !!e.sh);
        } else if (t === 'video') {
          h += linkPop('vlink', IC2.vid + (vidInfo(e.src) ? 'Change video' : 'Add video link'), e.src, 'https://youtube.com/…, vimeo.com/…, loom.com/… or .mp4', 'Paste a YouTube, Vimeo or Loom link, or a link to an .mp4 file.') + SEP;
          h += B('rad', 'Corners ' + num(e.rad, 0, 0, 999), 'Round the corners') + B('sh', IC2.sh, 'Shadow', !!e.sh);
        } else if (t === 'btn') {
          h += B('fs-', IC2.minus, 'Smaller') + '<span class="num">' + num(e.fs, 16, 10, 40) + '</span>' + B('fs+', IC2.plus, 'Bigger') + SEP + colour('bg', e.bg || acc, 'Button colour') + colour('c', e.c || (lum > 0.7 ? '#0C0E13' : '#FFFFFF'), 'Text colour') + B('rad', 'Corners ' + num(e.rad, 0, 0, 999), 'Round the corners') + SEP;
          h += linkPop('link', IC2.link + (safeUrl(e.href) ? 'Link' : 'Main action'), e.href, 'https://… (empty: your page’s main action)', 'Leave it empty and the button does what your page’s main button does: ' + (P.cta.action === 'form' ? 'it goes to your form.' : P.cta.action === 'calendar' ? 'it opens your booking calendar.' : 'it opens your link.'));
          h += B('edit', 'Edit text', 'Double-click also works');
        } else if (t === 'box') {
          h += colour('bg', e.bg || '', 'Fill colour') + B('rad', 'Corners ' + num(e.rad, 0, 0, 999), 'Round the corners') + B('op', 'Opacity ' + num(e.op, 100, 5, 100) + '%', 'See-through') + B('sh', IC2.sh, 'Shadow', !!e.sh);
        } else if (t === 'line') {
          h += colour('bg', e.bg || '', 'Line colour') + B('thick', 'Thickness ' + num(e.h, 2, 1, 40), 'Thicker');
        }
        var mh = e.mh != null ? !!e.mh : (t === 'box' || t === 'line');
        h += SEP + B('cx', IC2.ax('c'), 'Centre on the page') + (num(e.rot, 0, -360, 360) ? B('rot0', IC2.rot0, 'Turn it straight again') : '') + B('front', IC2.front, 'Bring to front') + B('back', IC2.back, 'Send to back') + B('mh', IC2.phone, mh ? 'Hidden on phones: click to show' : 'Shown on phones: click to hide', mh) + B('dup', IC2.dup, 'Duplicate (Ctrl+D)') + B('del', IC2.del, 'Delete (Del)');
        tb.innerHTML = h;
        placeBar(tb, st, node.offsetLeft, node.offsetTop, node.offsetTop + node.offsetHeight);
        return tb;
      }
      // several things selected: line them up, spread them out, copy or delete them together
      function manyBar(k, ids, st) {
        var tb = doc.createElement('div'); tb.className = 'fz-tb'; tb.setAttribute('contenteditable', 'false');
        tb.innerHTML = '<span class="cnt">' + ids.length + ' selected</span>' + SEP +
          B('ax:l', IC2.ax('l'), 'Align left edges') + B('ax:c', IC2.ax('c'), 'Align centres') + B('ax:r', IC2.ax('r'), 'Align right edges') + SEP +
          B('ax:t', IC2.ax('t'), 'Align tops') + B('ax:m', IC2.ax('m'), 'Align middles') + B('ax:b', IC2.ax('b'), 'Align bottoms') +
          (ids.length > 2 ? SEP + B('ax:dh', IC2.ax('dh'), 'Spread evenly side to side') + B('ax:dv', IC2.ax('dv'), 'Spread evenly top to bottom') : '') + SEP +
          B('dup', IC2.dup, 'Duplicate (Ctrl+D)') + B('del', IC2.del, 'Delete (Del)');
        var bb = bboxOf(k, ids), sc = scaleOf(st);
        placeBar(tb, st, bb.x * sc, bb.y * sc, bb.b * sc);
        return tb;
      }
      // Phone view: what can change for phones only
      function phoneBar(k, ids, node, st) {
        var tb = doc.createElement('div'); tb.className = 'fz-tb'; tb.setAttribute('contenteditable', 'false');
        var e = felOf(k, ids[ids.length - 1]).e, mh = e.mh != null ? !!e.mh : (e.t === 'box' || e.t === 'line'), h = '<span class="cnt">On phones</span>' + SEP;
        if (e.t === 'text') { var cur2 = e.mfs || Math.round(Math.min(44, Math.max(15, num(e.fs, 18, 8, 200) * .62))); h += B('mfs-', IC2.minus, 'Smaller on phones') + '<span class="num">' + cur2 + '</span>' + B('mfs+', IC2.plus, 'Bigger on phones') + SEP; }
        h += B('mup', IC2.up, 'Move up on phones') + B('mdown', IC2.down, 'Move down on phones') + SEP + B('mh', IC2.phone + (mh ? 'Show' : 'Hide'), mh ? 'Show it on phones again' : 'Hide it on phones', mh);
        tb.innerHTML = h;
        placeBar(tb, st, node.offsetLeft, node.offsetTop, node.offsetTop + node.offsetHeight);
        return tb;
      }
      function startEditText(node) {
        var ed = node.matches('[data-ed]') ? node : node.querySelector('[data-ed]'); if (!ed) return;
        act('snap');   // so Ctrl+Z can undo the typing
        ed.setAttribute('contenteditable', node.classList.contains('fe-b') ? 'plaintext-only' : 'true'); ed.focus();
        var r = doc.createRange(); r.selectNodeContents(ed); var s = doc.getSelection(); s.removeAllRanges(); s.addRange(r);
        clearSel();
      }
      function openPop(a) { var tb = root.querySelector('.fz-tb'); if (!tb) return; var pop = tb.querySelector('[data-fzpop="' + a + '"]'); if (!pop) return; pop.classList.add('open'); var inp = pop.querySelector('input'); setTimeout(function () { inp.focus(); inp.select(); }, 0); }
      // the phone order of a section, as the page shows it now
      function phoneOrder(k) {
        var st = stageOf(k); if (!st) return [];
        return [].slice.call(st.querySelectorAll('[data-fe]')).filter(function (n) { return getComputedStyle(n).display !== 'none'; })
          .sort(function (a1, a2) { return (+a1.style.getPropertyValue('--o') || 0) - (+a2.style.getPropertyValue('--o') || 0); }).map(function (n) { return n.dataset.fe; });
      }
      function alignMany(k, ids, how) {
        var st = stageOf(k), sc = scaleOf(st), bb = bboxOf(k, ids), patches = {};
        var items = ids.map(function (id) { var f = felOf(k, id), n = st.querySelector('[data-fe="' + id + '"]'); return {id: id, x: num(f.e.x, 0, -600, FREE_W), y: num(f.e.y, 0, -400, 9999), w: num(f.e.w, 200, 8, 2400), h: n.offsetHeight / sc}; });
        if (how === 'dh' || how === 'dv') {
          var hz = how === 'dh', sorted = items.slice().sort(function (a1, a2) { return hz ? a1.x - a2.x : a1.y - a2.y; });
          var total = sorted.reduce(function (s2, it) { return s2 + (hz ? it.w : it.h); }, 0), span = hz ? bb.r - bb.x : bb.b - bb.y, gap = (span - total) / (sorted.length - 1), pos = hz ? bb.x : bb.y;
          sorted.forEach(function (it) { patches[it.id] = hz ? {x: Math.round(pos)} : {y: Math.round(pos)}; pos += (hz ? it.w : it.h) + gap; });
        } else items.forEach(function (it) {
          var p2 = {l: {x: bb.x}, c: {x: (bb.x + bb.r) / 2 - it.w / 2}, r: {x: bb.r - it.w}, t: {y: bb.y}, m: {y: (bb.y + bb.b) / 2 - it.h / 2}, b: {y: bb.b - it.h}}[how];
          Object.keys(p2).forEach(function (q) { p2[q] = Math.round(p2[q]); }); patches[it.id] = p2; });
        setMany(k, patches);
      }
      // toolbar clicks
      on(root, 'click', function (ev2) {
        var tbb = ev2.target.closest && ev2.target.closest('[data-fz]'); if (!tbb || !FZ.sel) return;
        ev2.preventDefault(); ev2.stopPropagation();
        var S = FZ.sel, a = tbb.dataset.fz, ids = selIds();
        if (a.indexOf('ax:') === 0) { alignMany(S.k, ids, a.slice(3)); return; }
        if (a === 'dup') { var nids = ids.map(function () { return newId(); }); FZ.sel = {k: S.k, ids: nids, id: nids[nids.length - 1]}; act('freeDup', S.k, {ids: ids, nids: nids}); return; }
        if (a === 'del') { FZ.sel = null; act('freeDel', S.k, {ids: ids}); return; }
        var f = felOf(S.k, S.id); if (!f) return; var e = f.e, node = root.querySelector('[data-fe="' + S.id + '"]');
        if (a === 'mup' || a === 'mdown') { var o = phoneOrder(S.k), j = o.indexOf(S.id), to = j + (a === 'mup' ? -1 : 1); if (j < 0 || to < 0 || to >= o.length) return; o.splice(j, 1); o.splice(to, 0, S.id); act('freeSec', S.k, {mord: o}); return; }
        if (a === 'mfs-' || a === 'mfs+') { var c0 = e.mfs || Math.round(Math.min(44, Math.max(15, num(e.fs, 18, 8, 200) * .62))); setEl(S.k, S.id, {mfs: Math.max(10, Math.min(80, c0 + (a === 'mfs+' ? 2 : -2)))}); return; }
        if (a === 'fs-' || a === 'fs+') { var cur3 = num(e.fs, e.t === 'btn' ? 16 : 18, 8, 200), steps = [8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96, 112, 128, 160, 200], j2 = steps.indexOf(cur3); if (j2 < 0) { j2 = 0; while (j2 < steps.length - 1 && steps[j2] < cur3) j2++; } var nv = steps[Math.max(0, Math.min(steps.length - 1, j2 + (a === 'fs+' ? 1 : -1)))]; if (e.t === 'btn') nv = Math.max(10, Math.min(40, nv)); setEl(S.k, S.id, {fs: nv}); return; }
        if (a === 'bold') { setEl(S.k, S.id, {fw: num(e.fw, e.ff === 'h' ? 700 : 400, 300, 900) >= 600 ? 400 : 700}); return; }
        if (a === 'font') { setEl(S.k, S.id, {ff: e.ff === 'h' ? 'b' : 'h'}); return; }
        if (a.indexOf('al:') === 0) { setEl(S.k, S.id, {al: a.slice(3)}); return; }
        if (a === 'edit') { if (node) startEditText(node); return; }
        if (a === 'pick') { act('pick', 'blocks.' + S.k + '.els.' + f.i + '.src'); return; }
        if (a === 'fit') { setEl(S.k, S.id, {fit: e.fit === 'contain' ? 'cover' : 'contain'}); return; }
        if (a === 'rad') { var rs = [0, 8, 16, 24, 40, 999], ri = rs.indexOf(num(e.rad, 0, 0, 999)); setEl(S.k, S.id, {rad: rs[(ri + 1) % rs.length]}); return; }
        if (a === 'op') { var os = [100, 80, 60, 40, 20], oi = os.indexOf(num(e.op, 100, 5, 100)); setEl(S.k, S.id, {op: os[(oi + 1) % os.length]}); return; }
        if (a === 'thick') { var ts = [1, 2, 3, 4, 6], ti = ts.indexOf(num(e.h, 2, 1, 40)); setEl(S.k, S.id, {h: ts[(ti + 1) % ts.length]}); return; }
        if (a === 'sh') { setEl(S.k, S.id, {sh: !e.sh}); return; }
        if (a === 'rot0') { setEl(S.k, S.id, {rot: 0}); return; }
        if (a === 'cx') { setEl(S.k, S.id, {x: Math.round(FREE_W / 2 - num(e.w, 200, 8, 2400) / 2)}); return; }
        if (a === 'mh') { var mh0 = e.mh != null ? !!e.mh : (e.t === 'box' || e.t === 'line'); setEl(S.k, S.id, {mh: !mh0}); return; }
        if (a === 'link' || a === 'vlink') { var pop = tbb.parentElement.querySelector('[data-fzpop]'); if (pop.classList.contains('open')) pop.classList.remove('open'); else openPop(a); return; }
        if (a === 'front' || a === 'back') { act('free' + a.charAt(0).toUpperCase() + a.slice(1), S.k, {id: S.id}); return; }
      }, true);
      on(root, 'input', function (ev2) { var c = ev2.target.closest && ev2.target.closest('[data-fzc]'); if (!c || !FZ.sel) return; var sw = c.parentElement.querySelector('.sw'); if (sw) sw.style.background = c.value; var n = root.querySelector('[data-fe="' + FZ.sel.id + '"]'); if (n) { if (c.dataset.fzc === 'c') n.style.color = c.value; else n.style.background = c.value; } });
      on(root, 'change', function (ev2) { var c = ev2.target.closest && ev2.target.closest('[data-fzc]'); if (!c || !FZ.sel) return; var o = {}; o[c.dataset.fzc] = c.value; setEl(FZ.sel.k, FZ.sel.id, o); });
      on(root, 'keydown', function (ev2) {
        var li = ev2.target.closest && ev2.target.closest('[data-fzlink]'); if (!li || !FZ.sel) return; ev2.stopPropagation();
        if (ev2.key === 'Escape') { li.closest('.fz-pop').classList.remove('open'); return; }
        if (ev2.key !== 'Enter') return; ev2.preventDefault();
        var u = li.value.trim(), kind = li.dataset.fzlink;
        if (kind === 'vlink') { if (u && !vidInfo(u)) { li.style.borderColor = '#F43F5E'; li.nextElementSibling.textContent = 'That link isn’t a video PalaTrack can show. Use a YouTube, Vimeo or Loom link, or an .mp4 link.'; return; } setEl(FZ.sel.k, FZ.sel.id, {src: u ? safeUrl(u) : ''}); return; }
        if (u && !safeUrl(u)) { li.style.borderColor = '#F43F5E'; return; } setEl(FZ.sel.k, FZ.sel.id, {href: u ? safeUrl(u) : ''});
      }, true);
      // adding things to a free section
      on(root, 'click', function (ev2) {
        var fa = ev2.target.closest && ev2.target.closest('[data-fadd]'); if (!fa) return;
        ev2.preventDefault(); ev2.stopPropagation();
        var k = fa.closest('[data-blk]').dataset.blk, id = newId();
        FZ.sel = {k: k, ids: [id], id: id}; FZ.openPop = fa.dataset.fadd === 'video' ? 'vlink' : ''; act('freeAdd', k, {t: fa.dataset.fadd, id: id});
      }, true);
      // pointer: select (Shift: add), drag a box to select several, move, resize, turn, change the section height
      var drag = null;
      var guides = function (st, xs, ys, sc) { st.querySelectorAll('.fz-g').forEach(function (x) { x.remove(); }); xs.forEach(function (x) { var g = doc.createElement('div'); g.className = 'fz-g v'; g.style.left = (x * sc) + 'px'; st.appendChild(g); }); ys.forEach(function (y) { var g = doc.createElement('div'); g.className = 'fz-g h'; g.style.top = (y * sc) + 'px'; st.appendChild(g); }); };
      on(root, 'pointerdown', function (ev2) {
        if (ev2.button !== 0) return;
        if (ev2.target.closest('.fz-tb') || ev2.target.closest('.fz-bar') || ev2.target.closest('.v-bgpop') || ev2.target.closest('.v-tools')) return;
        var add = ev2.shiftKey || ev2.ctrlKey || ev2.metaKey;
        if (PH) {   // Phone view: pick something to change for phones; nothing moves
          var pn = ev2.target.closest('[data-fe]'); if (!pn) { if (FZ.sel) select(null); return; }
          select(pn.closest('[data-blk]').dataset.blk, [pn.dataset.fe]); return;
        }
        var hh = ev2.target.closest('[data-fzh]');
        if (hh) { var bk = hh.closest('[data-blk]').dataset.blk, st0 = stageOf(bk), b0 = fblock(bk); if (!st0 || !b0) return; ev2.preventDefault(); drag = {mode: 'height', k: bk, st: st0, sc: scaleOf(st0), y0: ev2.clientY, h0: num(b0.h, 560, 120, 4000)}; return; }
        var rt = ev2.target.closest('[data-rot]');
        var hd = ev2.target.closest('.fz-h'), node = ev2.target.closest('[data-fe]');
        if (!hd && !rt && node && node.querySelector('[contenteditable="true"],[contenteditable="plaintext-only"]')) return;
        if (!hd && !rt && node && node.getAttribute('contenteditable') === 'true') return;
        if ((hd || rt) && FZ.sel) node = root.querySelector('[data-fe="' + FZ.sel.id + '"]');
        if (!node) {
          var stE = ev2.target.closest('.v-fs');
          if (stE) {   // an empty spot: start a selection box
            ev2.preventDefault(); var kk = stE.dataset.free, rr = stE.getBoundingClientRect();
            drag = {mode: 'band', k: kk, st: stE, sc: scaleOf(stE), x0: ev2.clientX, y0: ev2.clientY, ox: rr.left, oy: rr.top, add: add, before: add && FZ.sel && FZ.sel.k === kk ? FZ.sel.ids.slice() : []};
            return;
          }
          if (FZ.sel) select(null); return;
        }
        var k = node.closest('[data-blk]').dataset.blk, id = node.dataset.fe, f = felOf(k, id), st = stageOf(k); if (!f || !st) return;
        ev2.preventDefault();
        if (add && !hd && !rt) { select(k, [id], true); return; }
        if (!isSel(id) || (FZ.sel && FZ.sel.k !== k)) select(k, [id]); else FZ.sel.id = id;
        var b = fblock(k), sc = scaleOf(st), H = num(b.h, 560, 120, 4000);
        if (rt) { var nr = node.getBoundingClientRect(); drag = {mode: 'rotate', k: k, id: id, node: node, st: st, cx: nr.left + nr.width / 2, cy: nr.top + nr.height / 2, moved: false}; return; }
        var ids = FZ.sel.ids, group = ids.map(function (gid) { var gf = felOf(k, gid), gn = st.querySelector('[data-fe="' + gid + '"]'); return {id: gid, node: gn, t: gf.e.t, x: num(gf.e.x, 0, -600, FREE_W), y: num(gf.e.y, 0, -400, 9999), w: num(gf.e.w, 200, 8, 2400), h: gf.e.t === 'text' ? gn.offsetHeight / sc : num(gf.e.h, 60, 2, 3000)}; });
        drag = {mode: hd ? 'resize' : 'move', h: hd && hd.dataset.h, k: k, id: id, node: node, st: st, sc: sc, x0: ev2.clientX, y0: ev2.clientY, H: H, group: group,
          r: {x: num(f.e.x, 0, -600, FREE_W), y: num(f.e.y, 0, -400, 9999), w: num(f.e.w, 200, 8, 2400), h: f.e.t === 'text' ? node.offsetHeight / sc : num(f.e.h, 60, 2, 3000)}, t: f.e.t, moved: false,
          others: (b.els || []).filter(function (o) { return o && ids.indexOf(o.id) < 0; }).map(function (o) { var on2 = st.querySelector('[data-fe="' + o.id + '"]'); return {x: num(o.x, 0, -600, FREE_W), y: num(o.y, 0, -400, 9999), w: num(o.w, 200, 8, 2400), h: on2 ? on2.offsetHeight / sc : num(o.h, 60, 2, 3000)}; })};
        if (group.length > 1) { var gb = {x: Infinity, y: Infinity, r: -Infinity, b: -Infinity}; group.forEach(function (g) { gb.x = Math.min(gb.x, g.x); gb.y = Math.min(gb.y, g.y); gb.r = Math.max(gb.r, g.x + g.w); gb.b = Math.max(gb.b, g.y + g.h); }); drag.gb = gb; }
      });
      on(doc, 'pointermove', function (ev2) {
        if (!drag) return;
        if (drag.mode === 'band') {
          var bx0 = Math.min(drag.x0, ev2.clientX) - drag.ox, by0 = Math.min(drag.y0, ev2.clientY) - drag.oy, bw = Math.abs(ev2.clientX - drag.x0), bh = Math.abs(ev2.clientY - drag.y0);
          if (bw + bh < 4) return; drag.moved = true;
          var band = drag.st.querySelector('.fz-band') || drag.st.appendChild(Object.assign(doc.createElement('div'), {className: 'fz-band'}));
          band.style.left = bx0 + 'px'; band.style.top = by0 + 'px'; band.style.width = bw + 'px'; band.style.height = bh + 'px';
          drag.band = {l: bx0, t: by0, r: bx0 + bw, b: by0 + bh}; return;
        }
        if (drag.mode === 'rotate') {
          var ang = Math.atan2(ev2.clientY - drag.cy, ev2.clientX - drag.cx) * 180 / Math.PI + 90; ang = ((ang + 540) % 360) - 180;
          if (ev2.shiftKey) ang = Math.round(ang / 15) * 15; else [0, 90, -90, 180, -180].forEach(function (s2) { if (Math.abs(ang - s2) < 4) ang = s2; });
          ang = Math.round(ang); drag.ang = ang; drag.moved = true; clearSel();
          drag.node.style.setProperty('--rot', ang + 'deg');
          var tip0 = drag.st.querySelector('.fz-tip') || drag.st.appendChild(Object.assign(doc.createElement('div'), {className: 'fz-tip'}));
          tip0.textContent = ang + '°'; tip0.style.left = drag.node.offsetLeft + 'px'; tip0.style.top = (drag.node.offsetTop - 30) + 'px'; return;
        }
        var dx = (ev2.clientX - drag.x0) / drag.sc, dy = (ev2.clientY - drag.y0) / drag.sc;
        if (drag.mode === 'height') { var nh = Math.round(Math.max(120, Math.min(4000, drag.h0 + dy))); drag.nh = nh; drag.st.style.aspectRatio = FREE_W + '/' + nh; return; }
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3 / drag.sc) return;
        drag.moved = true; clearSel();
        var thr = 6 / drag.sc, gx = [], gy = [], tip;
        if (drag.mode === 'move') {
          // the whole selection moves together; it snaps as one box
          var base = drag.gb || {x: drag.r.x, y: drag.r.y, r: drag.r.x + drag.r.w, b: drag.r.y + drag.r.h}, w0 = base.r - base.x, h0 = base.b - base.y;
          var nx = base.x + dx, ny = base.y + dy;
          if (!ev2.altKey) {
            var tx = [0, FREE_W / 2, FREE_W], ty = [0, drag.H / 2, drag.H];
            drag.others.forEach(function (o) { tx.push(o.x, o.x + o.w / 2, o.x + o.w); ty.push(o.y, o.y + o.h / 2, o.y + o.h); });
            var bx = null, by = null;
            [[nx, 0], [nx + w0 / 2, w0 / 2], [nx + w0, w0]].forEach(function (c) { tx.forEach(function (t2) { var d = Math.abs(c[0] - t2); if (d < thr && (!bx || d < bx.d)) bx = {d: d, x: t2 - c[1], g: t2}; }); });
            [[ny, 0], [ny + h0 / 2, h0 / 2], [ny + h0, h0]].forEach(function (c) { ty.forEach(function (t2) { var d = Math.abs(c[0] - t2); if (d < thr && (!by || d < by.d)) by = {d: d, y: t2 - c[1], g: t2}; }); });
            if (bx) { nx = bx.x; gx.push(bx.g); } if (by) { ny = by.y; gy.push(by.g); }
          }
          var ddx = Math.round(nx - base.x), ddy = Math.round(ny - base.y); drag.dd = [ddx, ddy];
          drag.group.forEach(function (g) { g.node.style.left = ((g.x + ddx) / FREE_W * 100) + '%'; g.node.style.top = ((g.y + ddy) / drag.H * 100) + '%'; });
          tip = 'x ' + Math.round(nx) + '  y ' + Math.round(ny);
        } else {
          var r = drag.r, n = {x: r.x, y: r.y, w: r.w, h: r.h}, hd = drag.h, keep = (drag.t === 'img' || drag.t === 'video') && hd.length === 2 && !ev2.shiftKey;
          if (hd.indexOf('e') >= 0) n.w = Math.max(16, r.w + dx);
          if (hd.indexOf('w') >= 0) { n.w = Math.max(16, r.w - dx); n.x = r.x + r.w - n.w; }
          if (hd.indexOf('s') >= 0) n.h = Math.max(4, r.h + dy);
          if (hd.indexOf('n') >= 0) { n.h = Math.max(4, r.h - dy); n.y = r.y + r.h - n.h; }
          if (keep) { var ar = r.w / r.h; if (Math.abs(dx) > Math.abs(dy)) { n.h = n.w / ar; if (hd.indexOf('n') >= 0) n.y = r.y + r.h - n.h; } else { n.w = n.h * ar; if (hd.indexOf('w') >= 0) n.x = r.x + r.w - n.w; } }
          if (!ev2.altKey) { [0, FREE_W / 2, FREE_W].concat(drag.others.map(function (o) { return o.x; }), drag.others.map(function (o) { return o.x + o.w; })).forEach(function (t2) { if (hd.indexOf('e') >= 0 && Math.abs(n.x + n.w - t2) < thr) { n.w = t2 - n.x; gx.push(t2); } if (hd.indexOf('w') >= 0 && Math.abs(n.x - t2) < thr) { n.w += n.x - t2; n.x = t2; gx.push(t2); } }); }
          n.x = Math.round(n.x); n.y = Math.round(n.y); n.w = Math.round(n.w); n.h = Math.round(n.h); drag.n = n;
          var s2 = drag.node.style; s2.left = (n.x / FREE_W * 100) + '%'; s2.top = (n.y / drag.H * 100) + '%'; s2.width = (n.w / FREE_W * 100) + '%'; if (drag.t !== 'text') s2.height = (n.h / drag.H * 100) + '%';
          tip = n.w + ' × ' + (drag.t === 'text' ? 'auto' : n.h);
        }
        guides(drag.st, gx, gy, drag.sc);
        var tipEl = drag.st.querySelector('.fz-tip') || drag.st.appendChild(Object.assign(doc.createElement('div'), {className: 'fz-tip'}));
        tipEl.textContent = tip; tipEl.style.left = (drag.node.offsetLeft) + 'px'; tipEl.style.top = (drag.node.offsetTop + drag.node.offsetHeight + 8) + 'px';
      });
      on(doc, 'pointerup', function () {
        if (!drag) return; var d = drag; drag = null;
        if (d.mode === 'height') { if (d.nh && d.nh !== d.h0) act('freeSec', d.k, {h: d.nh}); return; }
        d.st.querySelectorAll('.fz-g,.fz-tip,.fz-band').forEach(function (x) { x.remove(); });
        if (d.mode === 'band') {
          if (!d.moved || !d.band) { if (FZ.sel) select(null); return; }
          var hit = [].slice.call(d.st.querySelectorAll('[data-fe]')).filter(function (n) { var l = n.offsetLeft, t = n.offsetTop; return l >= d.band.l - 2 && l + n.offsetWidth <= d.band.r + 2 && t >= d.band.t - 2 && t + n.offsetHeight <= d.band.b + 2; }).map(function (n) { return n.dataset.fe; });
          var all = d.before.concat(hit.filter(function (id) { return d.before.indexOf(id) < 0; }));
          select(all.length ? d.k : null, all); return;
        }
        if (d.mode === 'rotate') { if (d.moved) setEl(d.k, d.id, {rot: d.ang || 0}); else drawSel(); return; }
        if (d.mode === 'move' && d.moved && d.dd) {
          var patches = {}; d.group.forEach(function (g) { patches[g.id] = {x: g.x + d.dd[0], y: g.y + d.dd[1]}; }); setMany(d.k, patches); return;
        }
        if (d.mode === 'move' && !d.moved && d.group.length > 1) { select(d.k, [d.id]); return; }   // a plain click inside a group picks just that one
        if (d.mode === 'resize' && d.moved && d.n) { var patch = {x: d.n.x, y: d.n.y, w: d.n.w}; if (d.t !== 'text') patch.h = d.n.h; setEl(d.k, d.id, patch); return; }
        drawSel();
      });
      on(root, 'dblclick', function (ev2) {
        var node = ev2.target.closest && ev2.target.closest('[data-fe]'); if (!node || PH) return;
        var k = node.closest('[data-blk]').dataset.blk, f = felOf(k, node.dataset.fe); if (!f) return;
        if (f.e.t === 'img') { act('pick', 'blocks.' + k + '.els.' + f.i + '.src'); return; }
        if (f.e.t === 'video') { select(k, [f.e.id]); openPop('vlink'); return; }
        if (f.e.t === 'text' || f.e.t === 'btn') { ev2.preventDefault(); startEditText(node); }
      });
      // after typing: back to the selection
      on(root, 'focusout', function (ev2) { var n = ev2.target.closest && ev2.target.closest('[data-fe] [data-ed], [data-fe][data-ed]'); if (n) { n.setAttribute('contenteditable', 'false'); } });
      // copy and paste (also between sections and pages, on this computer)
      var CLIP_KEY = 'ptFreeClip';
      function copySel() {
        if (!FZ.sel) return false; var k = FZ.sel.k, els = FZ.sel.ids.map(function (id) { var f = felOf(k, id); return f ? JSON.parse(JSON.stringify(f.e)) : null; }).filter(Boolean);
        if (!els.length) return false; FZ.clip = els; try { localStorage.setItem(CLIP_KEY, JSON.stringify({at: Date.now(), els: els})); } catch (x) {} return true;
      }
      function pasteInto(k) {
        var els = FZ.clip; if (!els) { try { var c = JSON.parse(localStorage.getItem(CLIP_KEY) || 'null'); els = c && c.els; } catch (x) {} }
        if (!els || !els.length || !fblock(k)) return false;
        var same = FZ.sel && FZ.sel.k === k, off = same || FZ.lastPasteK === k ? 24 : 0, out = els.map(function (e) { var c2 = JSON.parse(JSON.stringify(e)); c2.id = newId(); c2.x = (+c2.x || 0) + off; c2.y = (+c2.y || 0) + off; return c2; });
        FZ.clip = out; FZ.lastPasteK = k; FZ.sel = {k: k, ids: out.map(function (e) { return e.id; }), id: out[out.length - 1].id};
        act('freePaste', k, {els: out}); return true;
      }
      on(root, 'pointerover', function (ev2) { var st = ev2.target.closest && ev2.target.closest('.v-fs'); if (st) FZ.hoverK = st.dataset.free; });
      // keys: delete, nudge, duplicate, copy, paste, select all, deselect
      on(doc, 'keydown', function (ev2) {
        var tg = ev2.target, typing = tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)); if (typing) return;
        var mod = ev2.ctrlKey || ev2.metaKey, key = (ev2.key || '').toLowerCase();
        if (mod && key === 'v') { var into = (FZ.sel && FZ.sel.k) || FZ.hoverK; if (into && pasteInto(into)) ev2.preventDefault(); return; }
        if (!FZ.sel) return;
        var S = FZ.sel, ids = selIds();
        if (mod && key === 'c') { if (copySel()) ev2.preventDefault(); return; }
        if (mod && key === 'x') { if (copySel()) { ev2.preventDefault(); FZ.sel = null; act('freeDel', S.k, {ids: ids}); } return; }
        if (mod && key === 'a') { ev2.preventDefault(); var b = fblock(S.k); select(S.k, (b.els || []).map(function (e) { return e.id; })); return; }
        if (PH) { if (ev2.key === 'Escape') select(null); return; }
        if (ev2.key === 'Delete' || ev2.key === 'Backspace') { ev2.preventDefault(); FZ.sel = null; act('freeDel', S.k, {ids: ids}); return; }
        if (ev2.key === 'Escape') { select(null); return; }
        if (mod && key === 'd') { ev2.preventDefault(); var nids = ids.map(function () { return newId(); }); FZ.sel = {k: S.k, ids: nids, id: nids[nids.length - 1]}; act('freeDup', S.k, {ids: ids, nids: nids}); return; }
        var f = felOf(S.k, S.id); if (!f) return;
        if (ev2.key === 'Enter' && ids.length === 1 && (f.e.t === 'text' || f.e.t === 'btn')) { var nd = root.querySelector('[data-fe="' + S.id + '"]'); if (nd) { ev2.preventDefault(); startEditText(nd); } return; }
        var mv = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[ev2.key];
        if (mv) { ev2.preventDefault(); var st3 = ev2.shiftKey ? 10 : 1, patches = {}; ids.forEach(function (id) { var g = felOf(S.k, id); if (g) patches[id] = {x: num(g.e.x, 0, -600, FREE_W) + mv[0] * st3, y: num(g.e.y, 0, -400, 9999) + mv[1] * st3}; }); setMany(S.k, patches); }
      });
      if (FZ.sel && FZ.sel.id && !FZ.sel.ids) FZ.sel = {k: FZ.sel.k, ids: [FZ.sel.id], id: FZ.sel.id};   // from before this version
      if (FZ.sel) setTimeout(function () { drawSel(); if (FZ.openPop) { openPop(FZ.openPop); FZ.openPop = ''; } }, 0);
      on(window, 'resize', function () { if (FZ.sel) drawSel(); });

      // ===== the background chooser (every block) =====
      function bgPop(k, anchor) {
        root.querySelectorAll('.v-bgpop').forEach(function (x) { x.remove(); });
        var lk = P.look[k] || {}, free = !!fblock(k), cb = customBg(lk), cur2 = cb ? (lk.bgi ? 'img' : lk.bgg ? 'g:' + lk.bgg : 'c:' + (lk.bgc || '').toUpperCase()) : (lk.bg || 'none');
        var pop = doc.createElement('div'); pop.className = 'v-bgpop'; pop.setAttribute('contenteditable', 'false');
        var sw = function (val, style, title) { return '<button type="button" data-bgv="' + val + '" title="' + title + '" style="' + style + '"' + (cur2 === val ? ' class="on"' : '') + '></button>'; };
        pop.innerHTML = '<button type="button" class="x" data-bgx title="Close">' + ICON.x + '</button>' +
          '<h6>Style</h6><div class="row">' + sw('none', 'background:var(--bg,#fff)', 'No background') + sw('soft', 'background:var(--soft)', 'Soft') + sw('accent', 'background:var(--acc)', 'Your colour') + sw('dark', 'background:#0B1120', 'Dark') + '</div>' +
          '<h6>Colour</h6><div class="row">' + BG_COLORS.map(function (c) { return sw('c:' + c, 'background:' + c, c); }).join('') + '<label title="Any colour"><input type="color" data-bgcol value="' + (hex(lk.bgc, '') || '#3730B3') + '"></label></div>' +
          '<h6>Gradient</h6><div class="row">' + Object.keys(GRADS).map(function (g) { return sw('g:' + g, 'background:' + GRADS[g][0], g); }).join('') + '</div>' +
          '<h6>Picture</h6><div class="wide"><button type="button" data-bgimg>' + (lk.bgi ? 'Replace picture' : 'Add a picture') + '</button>' + (lk.bgi ? '<button type="button" data-bgimgx>Remove</button>' : '') + '</div>' +
          (lk.bgi ? '<h6 style="margin-top:14px">Darken the picture</h6><input type="range" min="0" max="85" step="5" value="' + num(lk.ov, 0, 0, 85) + '" data-bgov>' : '');
        var blk = root.querySelector('[data-blk="' + k + '"]'); blk.appendChild(pop);
        var ar = anchor.getBoundingClientRect(), br = blk.getBoundingClientRect();
        pop.style.top = Math.max(8, ar.bottom - br.top + 8) + 'px'; pop.style.right = Math.max(8, br.right - ar.right) + 'px';
        var send = function (patch) { act('bg', k, patch); };
        pop.addEventListener('click', function (e2) {
          e2.stopPropagation();
          if (e2.target.closest('[data-bgx]')) { pop.remove(); return; }
          var v = e2.target.closest('[data-bgv]'); if (v) { var val = v.dataset.bgv; if (val.indexOf('c:') === 0) send({bg: 'custom', bgc: val.slice(2), bgg: '', bgi: ''}); else if (val.indexOf('g:') === 0) send({bg: 'custom', bgg: val.slice(2), bgc: '', bgi: ''}); else send({bg: val, bgc: '', bgg: '', bgi: '', ov: 0}); return; }
          if (e2.target.closest('[data-bgimg]')) { pop.remove(); act('pick', 'look.' + k + '.bgi'); return; }
          if (e2.target.closest('[data-bgimgx]')) { send({bgi: '', ov: 0}); return; }
        });
        pop.addEventListener('change', function (e2) { if (e2.target.matches('[data-bgcol]')) send({bg: 'custom', bgc: e2.target.value, bgg: '', bgi: ''}); if (e2.target.matches('[data-bgov]')) send({ov: +e2.target.value}); });
        pop.addEventListener('input', function (e2) { if (e2.target.matches('[data-bgov]')) { var o = blk.querySelector('.v-bgov'); if (o) o.style.background = 'rgba(8,10,16,' + (e2.target.value / 100) + ')'; } });
        setTimeout(function () { var off = function (e3) { if (!pop.isConnected) { doc.removeEventListener('pointerdown', off, true); return; } if (!pop.contains(e3.target) && !e3.target.closest('[data-act=bg]')) { pop.remove(); doc.removeEventListener('pointerdown', off, true); } }; doc.addEventListener('pointerdown', off, true); }, 0);
      }
      root.__bgPop = bgPop;
    }

    // ----- "Look inside": the first 2 pages of the guide, then the way to get the rest -----
    if (MAG) on(root, 'click', function (e) {
      var b = e.target.closest && e.target.closest('[data-peek]'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      var pages = (P.magnet.peekPages || []).filter(safeUrl).slice(0, 2); if (!pages.length) return;
      ev('peek');
      var m = document.createElement('div'); m.className = 'm-pk'; if (/^#[0-9a-f]{6}$/i.test((P.style || {}).accent || '')) m.style.setProperty('--acc', P.style.accent);
      m.innerHTML = '<div class="m-pk-in"><button type="button" class="m-pk-x" aria-label="Close">' + ICON.x + '</button>' +
        '<div class="m-pk-h"><small>A look inside</small><b>' + esc(P.magnet.guide || 'The guide') + '</b></div>' +
        '<div class="m-pk-sp">' + pages.map(function (u, i) { return '<figure><img src="' + esc(safeUrl(u)) + '" alt="Page ' + (i + 1) + '"></figure>'; }).join('') + '</div>' +
        '<div class="m-pk-f"><p>That’s the first ' + (pages.length === 1 ? 'page' : pages.length + ' pages') + '. Get the whole guide free.</p><button type="button" class="m-pk-go">' + esc(P.form.button || 'Get the full guide') + '</button></div></div>';
      var close = function () { document.removeEventListener('keydown', key); document.documentElement.style.overflow = ''; m.remove(); };
      var key = function (ev2) { if (ev2.key === 'Escape') close(); };
      m.addEventListener('click', function (ev2) {
        if (ev2.target.closest('.m-pk-go')) { close(); var f = Q('#apply'); if (f) { f.scrollIntoView({behavior: 'smooth', block: 'start'}); setTimeout(function () { var i = Q('#vf-name'); if (i) i.focus({preventScroll: true}); }, 600); } return; }
        if (ev2.target === m || ev2.target.closest('.m-pk-x')) close();
      });
      m.addEventListener('contextmenu', function (ev2) { if (ev2.target.tagName === 'IMG') ev2.preventDefault(); });
      document.addEventListener('keydown', key); document.documentElement.style.overflow = 'hidden'; document.body.appendChild(m);
    }, true);

    // ----- moving picture walls stand still while they're off screen -----
    try {
      if (root.__vmqIO) root.__vmqIO.disconnect();
      if ('IntersectionObserver' in window && root.querySelector('.v-mq')) {
        root.__vmqIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('v-off', !e.isIntersecting); }); }, {rootMargin: '200px 0px'});
        root.querySelectorAll('.v-mq').forEach(function (w) { root.__vmqIO.observe(w); });
      }
    } catch (e) {}

    // ----- photos: click one to see it large (arrows and Esc work too) -----
    if (!ED) on(root, 'click', function (e) {
      var im = e.target.closest && e.target.closest('[data-gal]'); if (!im || im.closest('.v-gl-grid.v-gb-0')) return;
      var seen = {}, list = []; [].slice.call(im.closest('.v-gal-g, .v-mq').querySelectorAll('[data-gal]')).forEach(function (x) { var i = +x.dataset.gal; if (!seen[i]) { seen[i] = 1; list[i] = x.getAttribute('src'); } });
      list = list.filter(Boolean); var at = Math.min(+im.dataset.gal, list.length - 1);
      var lb = document.createElement('div'); lb.className = 'v-lb'; lb.innerHTML = '<img alt=""><button type="button" class="v-lb-x" aria-label="Close">×</button>' + (list.length > 1 ? '<button type="button" class="v-lb-p" aria-label="Previous">‹</button><button type="button" class="v-lb-n" aria-label="Next">›</button><span class="v-lb-c"></span>' : '');
      var show = function () { lb.querySelector('img').src = list[at]; var c = lb.querySelector('.v-lb-c'); if (c) c.textContent = (at + 1) + ' / ' + list.length; };
      var close = function () { document.removeEventListener('keydown', key); lb.remove(); };
      var key = function (ev) { if (ev.key === 'Escape') close(); if (ev.key === 'ArrowRight') { at = (at + 1) % list.length; show(); } if (ev.key === 'ArrowLeft') { at = (at - 1 + list.length) % list.length; show(); } };
      lb.addEventListener('click', function (ev) { if (ev.target.closest('.v-lb-n')) { at = (at + 1) % list.length; show(); return; } if (ev.target.closest('.v-lb-p')) { at = (at - 1 + list.length) % list.length; show(); return; } if (ev.target.tagName !== 'IMG') close(); });
      document.addEventListener('keydown', key); document.body.appendChild(lb); show();
    });

    // ----- the button(s) -----
    var Q = function (s) { return root.querySelector(s); };
    var calendar = function (url) {
      var m = document.createElement('div'); m.className = 'vsl-modal'; var u = safeUrl(url); if (!u) return;
      if (/calendly\.com/.test(u)) u += (u.indexOf('?') < 0 ? '?' : '&') + 'embed_domain=' + encodeURIComponent(location.hostname || 'palatrack.com') + '&embed_type=Inline&hide_gdpr_banner=1';
      m.innerHTML = '<div class="box"><button class="cls" type="button" aria-label="Close">' + ICON.x + '</button><iframe src="' + esc(u) + '" title="Book a call"></iframe></div>';
      m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.cls')) m.remove(); }); document.body.appendChild(m);
    };
    // a call booked in the Calendly calendar on this page: counted for the page, and in your Time management numbers
    if (!ED) { var bookedOnce = false; on(window, 'message', function (e) {
      var o = String(e.origin || ''); if (bookedOnce || !/^https:\/\/([a-z0-9-]+\.)*calendly\.com$/i.test(o)) return;
      if (e.data && e.data.event === 'calendly.event_scheduled') { bookedOnce = true; ev('booked'); }
    }); }
    on(root, 'click', function (e) {
      var b = e.target.closest('[data-cta]'); if (!b) return;
      if (e.target.closest('[data-ed]')) { e.preventDefault(); return; }
      ev('cta');
      if (P.cta.action === 'form') { e.preventDefault(); var f = Q('#apply'); if (f) { f.scrollIntoView({behavior: 'smooth', block: 'start'}); setTimeout(function () { var i = Q('#vf-name'); if (i) i.focus({preventScroll: true}); }, 600); } }
      else if (P.cta.action === 'calendar') { e.preventDefault(); if (opts.preview && !safeUrl(P.cta.url)) return; calendar(P.cta.url); }
      else if (opts.preview) e.preventDefault();
    });
    // ----- the application form -----
    var form = Q('[data-form]');
    // what they type is saved as they go (when the page asks for it), so you still have them if they leave without sending
    var draftSent = false, draftLast = '', draftT = 0, fixing = false;
    var draftNow = function (leaving) {
      if (!form || draftSent || ED || opts.preview || !opts.onDraft) return;
      var fd = new FormData(form), val = function (k) { return String(fd.get(k) || '').trim(); };
      var data = {name: val('name'), email: val('email').toLowerCase(), phone: val('phone'), company: val('company'), site: val('site'), linkedin: val('linkedin'), jobTitle: val('jobTitle'), website: String(fd.get('website') || '')};
      if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) return;
      var k = JSON.stringify(data); if (k === draftLast) return; draftLast = k;
      try { opts.onDraft(data, !!leaving); } catch (x) { /* ignore */ }
    };
    if (form && opts.onDraft && !ED && !opts.preview) {
      form.addEventListener('input', function () { clearTimeout(draftT); draftT = setTimeout(function () { draftNow(false); }, 1200); });
      form.addEventListener('focusout', function () { clearTimeout(draftT); draftNow(false); });
      on(document, 'visibilitychange', function () { if (document.visibilityState === 'hidden') { clearTimeout(draftT); draftNow(true); } });
      on(window, 'pagehide', function () { clearTimeout(draftT); draftNow(true); });
    }
    function mailBox(email) {
      var d = String(email.split('@')[1] || '').toLowerCase();
      if (/^(gmail|googlemail)\.com$/.test(d)) return {name: 'Gmail', url: 'https://mail.google.com/mail/u/0/#search/newer_than%3A1d'};
      if (/^(outlook|hotmail|live|msn)\.[a-z.]+$/.test(d)) return {name: 'Outlook', url: 'https://outlook.live.com/mail/0/'};
      if (/^(yahoo|ymail)\.[a-z.]+$/.test(d)) return {name: 'Yahoo Mail', url: 'https://mail.yahoo.com/'};
      if (/^(icloud|me|mac)\.com$/.test(d)) return {name: 'iCloud Mail', url: 'https://www.icloud.com/mail/'};
      if (/^proton(mail)?\.(me|com|ch)$/.test(d)) return {name: 'Proton Mail', url: 'https://mail.proton.me/'};
      return null;
    }
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); var err = Q('[data-err]'); err.hidden = true;
      var fd = new FormData(form), val = function (k) { return String(fd.get(k) || '').trim(); };
      var data = {name: val('name'), email: val('email'), phone: val('phone'), company: val('company'), site: val('site'), linkedin: val('linkedin'), jobTitle: val('jobTitle'), website: String(fd.get('website') || ''), answers: []};
      (P.form.questions || []).filter(function (q) { return q && q.label; }).slice(0, 15).forEach(function (q, i) { data.answers.push({q: q.label, a: fd.getAll('q' + i).map(function (x) { return String(x).trim(); }).filter(Boolean).join(', ')}); });
      if (!data.name) { err.textContent = 'Please fill in your name.'; err.hidden = false; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { err.textContent = 'Please fill in a valid email address.'; err.hidden = false; return; }
      var miss = [].slice.call(form.querySelectorAll('[data-req]')).filter(function (el) { return el.matches('[data-grp]') ? !el.querySelector('input:checked') : !String(el.value || '').trim(); })[0];
      if (miss) { var lb = (miss.matches('[data-grp]') ? miss : miss.closest('.v-f')).querySelector('label'); var nm = lb ? lb.childNodes[0].textContent.trim() : 'the required fields'; err.textContent = 'Please fill in: ' + nm + (/[?.!]$/.test(nm) ? '' : '.'); err.hidden = false; try { (miss.matches('[data-grp]') ? miss.querySelector('input') : miss).focus(); } catch (x) {} return; }
      if (fixing) data.fix = true;   // a corrected email: the same lead is updated, not a new one
      if (opts.preview) { err.textContent = MAG ? 'This is the preview: on your live page, this sends them the guide.' : 'This is the preview: on your live page, this sends the application.'; err.hidden = false; return; }
      var btn = form.querySelector('button[type=submit]'), lab = btn.innerHTML; btn.disabled = true; btn.textContent = 'Sending…'; draftSent = true; clearTimeout(draftT);
      Promise.resolve(opts.onSubmit ? opts.onSubmit(data) : null).then(function () {
        var book = safeUrl(P.form.bookingUrl);
        if (P.form.after === 'booking' && book) {
          var first = data.name.split(/\s+/)[0];
          var u = new URL(book); u.searchParams.set('name', data.name); u.searchParams.set('email', data.email); if (first) u.searchParams.set('first_name', first);
          form.innerHTML = '<div class="v-thanks"><i>' + ICON.check + '</i><h2>Thanks, ' + esc(first) + '!</h2><p>Now pick a time for your call.</p></div>';
          if (/calendly\.com/.test(book)) calendar(u.href); else location.href = u.href;
        } else if (MAG) {
          var RD = P.magnet.delivery === 'read', fileU = RD ? '' : safeUrl(P.magnet.file), DEF_T = 'We just sent the guide to your email. You can also download it right now.';
          var tt = RD && (!P.magnet.thanksText || P.magnet.thanksText === DEF_T) ? 'Your personal link to read the guide is on its way to your inbox. It opens right in your browser.' : (P.magnet.thanksText || '');
          var formHTML = form.innerHTML, first2 = data.name.split(/\s+/)[0], box = mailBox(data.email);
          var seal = '<div class="m-seal" aria-hidden="true"><svg viewBox="0 0 64 64"><circle class="m-halo" cx="32" cy="32" r="30"/><circle class="m-ring" cx="32" cy="32" r="30"/><path class="m-tick" d="M22 33.5l7 7 13.5-15"/></svg></div>';
          var steps = RD ? [['Open the email', 'From us, with your personal link.'], ['Read the guide', 'It opens right in your browser.'], ['Fill it in', 'Your answers are saved as you type.']]
                         : [['Open the email', 'It has your copy of the guide.'], ['Download it', 'Or use the button on this page.'], ['Put it to work', 'Fill in the exercises as you go.']];
          form.innerHTML = '<div class="m-ok" role="status">' + seal +
            '<h2>' + esc(P.magnet.thanksTitle || 'Check your inbox') + (first2 && (!P.magnet.thanksTitle || P.magnet.thanksTitle === 'Check your inbox') ? ', ' + esc(first2) : '') + '</h2><p>' + esc(tt) + '</p>' +
            '<div><div class="m-to"><span>Sent to <b>' + esc(data.email) + '</b></span><button type="button" class="m-fix" data-fix>Wrong email?</button></div></div>' +
            (box ? '<div class="m-go"><a class="v-btn" href="' + esc(box.url) + '" target="_blank" rel="noopener" data-box>Open ' + esc(box.name) + ICON.arrow + '</a></div>'
                 : (fileU ? '<div class="m-go"><a class="v-btn" href="' + esc(fileU) + '" target="_blank" rel="noopener" data-dl>Download the guide' + ICON.arrow + '</a></div>' : '')) +
            '<ol class="m-steps">' + steps.map(function (x, i) { return '<li' + (i === 0 ? ' class="on"' : '') + '><em>' + (i + 1) + '</em><span><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</span></li>'; }).join('') + '</ol>' +
            '<p class="m-note">Not there in a couple of minutes? Check your Promotions or spam folder.</p>' +
            (box && fileU ? '<p class="m-note"><a href="' + esc(fileU) + '" target="_blank" rel="noopener" data-dl style="color:inherit">Or download the guide right now</a></p>' : '') + '</div>';
          form.querySelectorAll('[data-dl]').forEach(function (dl) { dl.addEventListener('click', function () { ev('cta'); }); });
          var bx = form.querySelector('[data-box]'); if (bx) bx.addEventListener('click', function () { var li = form.querySelectorAll('.m-steps li'); if (li[1]) { li[0].classList.remove('on'); li[1].classList.add('on'); } });
          // wrong email: the form comes back with what they typed, so they can fix it and send again
          form.querySelector('[data-fix]').addEventListener('click', function () {
            form.innerHTML = formHTML; fixing = true;   // (no half-finished draft is saved while they fix it)
            ['name', 'email', 'phone', 'company', 'site', 'linkedin', 'jobTitle'].forEach(function (k) { var f = form.querySelector('[name="' + k + '"]'); if (f && data[k]) f.value = data[k]; });
            var b2 = form.querySelector('button[type=submit]'); if (b2) { b2.disabled = false; b2.innerHTML = lab; }
            var em = form.querySelector('[name="email"]'); if (em) { em.focus(); try { em.select(); } catch (x) {} }
          });
        } else form.innerHTML = '<div class="v-thanks"><i>' + ICON.check + '</i><h2>Application received</h2><p>' + esc(P.form.thanks || 'Thanks! We’ll be in touch soon.') + '</p></div>';
      }).catch(function () { draftSent = fixing; btn.disabled = false; btn.innerHTML = lab; err.textContent = 'Couldn’t send it. Please check your connection and try again.'; err.hidden = false; });
    });

    // ----- reveal the button (delayed call to action) -----
    var revealed = reveal;
    function doReveal() {
      if (revealed) return; revealed = true;
      root.querySelectorAll('[data-gate]').forEach(function (x) { x.classList.remove('v-hide'); x.classList.add('v-appear'); });
      ev('reveal');
    }
    // ----- sticky bar: once the main button has scrolled out of sight -----
    var sticky = Q('[data-sticky]'), main = Q('[data-ctablock]');
    if (sticky && main) {
      var check = function () {
        if (!revealed) { sticky.classList.remove('on'); return; }
        var r = main.getBoundingClientRect(), f = Q('#apply'), fr = f ? f.getBoundingClientRect() : null;
        var vh = opts.preview ? (root.parentElement ? root.parentElement.getBoundingClientRect().bottom : innerHeight) : innerHeight;
        var formIn = fr && fr.top < vh && fr.bottom > 0;
        sticky.classList.toggle('on', r.bottom < (opts.preview ? (root.parentElement ? root.parentElement.getBoundingClientRect().top : 0) : 0) && !formIn);
      };
      on(opts.scroller || window, 'scroll', check, {passive: true}); every(check, 800);
    }

    // ----- a case study: how far they read (the same 20 steps of 5% a video uses), with a thin reading line at the top -----
    if (CASE && !opts.preview) {
      var rMax = -1, rSent = {}, rPend = [], rSeen = [], rLast = -1, rOn = false, rQueued = false;
      var line = document.createElement('div'); line.className = 'c-read'; root.appendChild(line);
      var measure = function () {
        rQueued = false;
        var r = root.getBoundingClientRect(), vh = innerHeight, total = Math.max(1, r.height - vh);
        var p = Math.max(0, Math.min(1, -r.top / total));
        line.style.transform = 'scaleX(' + p.toFixed(4) + ')';
        if (!rOn) return;                                                        // the first screen only counts once they start reading
        var b = Math.min(19, Math.floor(p * 20));
        if (b > rMax) { for (var i = rMax + 1; i <= b; i++) if (!rSent[i]) { rSent[i] = 1; rPend.push(i); } rMax = b; }
        if (p > 0.97 && !rSent[19]) { rSent[19] = 1; rPend.push(19); }
        if (b !== rLast) { rSeen.push(b); rLast = b; }                           // every part they read, also when they scroll back to read it again
      };
      var onScroll = function () { rOn = true; if (!rQueued) { rQueued = true; requestAnimationFrame(measure); } };
      on(window, 'scroll', onScroll, {passive: true}); on(window, 'resize', onScroll);
      timers.push(setTimeout(function () { rOn = true; measure(); }, 4000));      // still on the page after 4 seconds: they're reading the top
      measure();
      var rFlush = function () { if (rPend.length || rSeen.length) { ev('progress', {buckets: rPend.slice(), seen: rSeen.slice()}); rPend.length = 0; rSeen.length = 0; } };
      every(rFlush, 5000);
      on(window, 'pagehide', rFlush); on(document, 'visibilitychange', function () { if (document.visibilityState === 'hidden') rFlush(); });
    }

    // ----- the video -----
    var box = Q('[data-player]');
    if (!box) return {variant: variant};
    if (!v || v.kind === 'iframe') {
      if (v) { var clicked = false; box.addEventListener('pointerdown', function () { if (!clicked) { clicked = true; ev('play'); } }); }
      if (gated) doReveal();
      return {variant: variant};
    }
    var poster = safeUrl(P.video.poster) || v.thumb || '';
    var bar = document.createElement('div'); bar.className = 'v-bar'; bar.innerHTML = '<i></i>'; if (P.video.smartBar === false) bar.style.display = 'none';
    var ov = document.createElement('button'); ov.type = 'button'; ov.className = 'v-ov'; ov.setAttribute('aria-label', 'Play the video');
    var ctrl = document.createElement('div'); ctrl.className = 'v-ctrl'; ctrl.innerHTML = '<button type="button" data-fs aria-label="Full screen">' + ICON.full + '</button>';
    box.appendChild(bar); box.appendChild(ov); box.appendChild(ctrl);
    var player = null, started = false, mutedIntro = false, ended = false, maxB = -1, sentB = {}, pending = [], seen = [], lastB = -1;
    var KEY = 'vslT:' + (opts.slug || 'preview');
    function showPoster() { ov.innerHTML = (poster ? '<span class="v-poster" style="background-image:url(' + esc(poster) + ')"></span>' : '<span class="v-poster"></span>') + '<span class="v-big">' + ICON.play + '</span>'; }
    function showUnmute() { ov.innerHTML = '<span class="v-unmute">' + ICON.sound + '<b>Your video is playing</b><small>Click to turn on the sound</small></span>'; }
    function showPaused() { ov.innerHTML = '<span class="v-paused"><span class="v-big">' + ICON.play + '</span><span>Continue watching</span></span>'; }
    function clearOv() { ov.innerHTML = ''; }
    showPoster();
    function startPlay(fromStart) {
      if (!player || !player.ready) return;
      mutedIntro = false; player.mute(false);
      if (fromStart) player.seek(0);
      player.play(); clearOv();
      if (!started) { started = true; ev('play'); }
    }
    ov.addEventListener('click', function () {
      if (!player || !player.ready) return;
      if (mutedIntro) { startPlay(true); return; }                       // the autoplay intro: sound on, from the start
      if (ended) { ended = false; startPlay(true); return; }
      if (!started) {
        var saved = 0; try { saved = parseFloat(localStorage.getItem(KEY) || '0') || 0; } catch (e) {}
        if (P.video.resume !== false && !opts.preview && saved > 15 && saved < player.dur() - 15) { askResume(saved); return; }
        startPlay(false); return;
      }
      if (player.paused()) { player.play(); clearOv(); } else { player.pause(); showPaused(); }
    });
    function askResume(saved) {
      var r = document.createElement('div'); r.className = 'v-resume';
      r.innerHTML = '<div><b>Welcome back</b><p>You already watched part of this video. Continue at ' + fmtTime(saved) + '?</p><div class="v-row"><button type="button" class="v-btn sm" data-r="go">Continue</button><button type="button" class="v-btn sm ghost" data-r="new">Start over</button></div></div>';
      box.appendChild(r);
      r.addEventListener('click', function (e) { var b = e.target.closest('[data-r]'); if (!b) return; r.remove(); if (b.dataset.r === 'go') { player.seek(saved); startPlay(false); } else startPlay(true); });
    }
    ctrl.addEventListener('click', function (e) {
      if (!e.target.closest('[data-fs]')) return;
      var el = box; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); else if (player && player.el && player.el.webkitEnterFullscreen) player.el.webkitEnterFullscreen();
    });
    player = makePlayer(box, v, function (pl) {
      pl.onEnd = function () { ended = true; try { localStorage.removeItem(KEY); } catch (e) {} showPaused(); ov.querySelector('.v-paused span:last-child').textContent = 'Watch again'; doReveal(); };
      if (P.video.autoplay !== false && !opts.preview) { mutedIntro = true; pl.mute(true); pl.play(); showUnmute(); }
    });
    if (!player) return {variant: variant};
    // the progress bar, the watch-time stats and the delayed button
    every(function () {
      if (!player.ready) return;
      var t = player.time(), d = player.dur(); if (!d) return;
      var p = Math.min(1, t / d);
      var shown = P.video.smartBar === false ? p : 1 - Math.pow(1 - p, 1.8);      // moves faster at the start, so the video feels short
      bar.firstChild.style.width = (shown * 100).toFixed(2) + '%';
      if (mutedIntro) return;                                                    // the silent intro isn't counted as watching
      if (P.video.resume !== false && t > 5) try { localStorage.setItem(KEY, String(Math.floor(t))); } catch (e) {}
      if (delay && t >= delay) doReveal();
      if (CASE) return;
      var b = Math.min(19, Math.floor(p * 20));
      if (!player.paused() && b > maxB) { for (var i = maxB + 1; i <= b; i++) if (!sentB[i]) { sentB[i] = 1; pending.push(i); } maxB = b; }
      if (p > 0.985 && !sentB[19]) { sentB[19] = 1; pending.push(19); }
      if (!player.paused() && b !== lastB) { seen.push(b); lastB = b; }              // every part they watch, also when they go back and watch it again
    }, 400);
    var flush = function () { if (pending.length || seen.length) { ev('progress', {buckets: pending.slice(), seen: seen.slice()}); pending.length = 0; seen.length = 0; } };
    every(flush, 5000);
    on(window, 'pagehide', flush); on(document, 'visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
    // no skipping: video files can't be moved forward
    if (P.video.noSkip && player.el) {
      var last = 0; player.el.addEventListener('timeupdate', function () { if (!player.el.seeking) last = Math.max(last, player.el.currentTime); });
      player.el.addEventListener('seeking', function () { if (player.el.currentTime > last + 1) player.el.currentTime = last; });
    }
    return {variant: variant};
  }

  window.VslPage = {rich: rich, plain: plain, hasFmt: hasFmt, toRich: toRich, fmtBar: fmtBar, render: render, parseVideo: parseVideo, defaults: defaults, merge: merge, TRACKABLE: TRACKABLE, orderOf: function (p) { return orderOf(merge(p)); }, labelOf: function (p, k) { return labelOf(merge(p), k); }, shown: function (p, k) { return shown(merge(p), k); }, LABEL: LABEL};
})();

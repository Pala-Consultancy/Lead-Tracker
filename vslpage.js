/* PalaTrack · vslpage.js
   Draws a VSL page (video sales letter): a headline, one video, a call to action, and the sections that build trust.
   Used by the public page (watch.html) and by the live preview in the editor (vsl-pages.html), so both look exactly the same.
   Everything is scoped under .vsl, so it never clashes with the app's styles.

   VslPage.render(page, root, opts)
     opts.preview   true in the editor: the delayed button shows straight away (with a note), nothing is tracked
     opts.variant   'a' or 'b' (A/B test of the headline)
     opts.onEvent   (type, data) → 'play' | 'progress' {buckets: [0..19]} | 'cta' | 'reveal'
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
    '@media (max-width:820px){.vsl.m-dh .m-hero{padding-top:104px;padding-bottom:120px;} .vsl.m-dh .m-hero .v-sub{margin-left:auto;margin-right:auto;} .vsl.m-page .v-bul{grid-template-columns:1fr;} .vsl.m-page .m-end{padding:44px 26px;margin-left:16px;margin-right:16px;border-radius:22px;} .vsl.m-dh > .v-top{padding-top:20px;} .vsl.m-page .m-cover-w .m-bk,.vsl.m-page .m-peekw{max-width:240px;}}',
    '@media (max-width:640px){.vsl.m-dh .m-hero h1{font-size:34px;} .vsl.m-page .m-form{padding:28px 20px 22px;} .vsl .m-topcta{height:34px;padding:0 12px;font-size:12px;}}',
    '.vsl.v-phone.m-dh .m-hero{padding-top:104px;padding-bottom:120px;} .vsl.v-phone.m-dh .m-hero h1{font-size:34px;} .vsl.v-phone.m-page .v-bul{grid-template-columns:1fr;} .vsl.v-phone.m-page .m-cover-w .m-bk,.vsl.v-phone.m-page .m-peekw{max-width:240px;} .vsl.v-phone.m-page .m-end{padding:44px 26px;margin-left:16px;margin-right:16px;} .vsl.v-phone.m-page .m-form{padding:28px 20px 22px;} .vsl.v-phone .m-topcta{height:34px;padding:0 12px;font-size:12px;}',
    '@media (max-width:820px){.vsl .m-hero{grid-template-columns:1fr;text-align:center;gap:30px;padding-top:32px;} .vsl .m-hero h1,.vsl .m-hero .v-sub{margin-left:auto;} .vsl .m-cover-w .v-pick,.vsl .m-bk,.vsl .m-peekw{max-width:220px;margin:0 auto;}}',
    '.vsl.v-phone .m-hero{grid-template-columns:1fr;text-align:center;gap:26px;padding-top:30px;} .vsl.v-phone .m-hero h1{font-size:30px;margin-left:auto;} .vsl.v-phone .m-hero .v-sub{margin-left:auto;} .vsl.v-phone .m-cover-w .v-pick,.vsl.v-phone .m-bk,.vsl.v-phone .m-peekw{max-width:210px;margin:0 auto;}'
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
  var MAG_ORDER = ['hero', 'form', 'bullets', 'host', 'proof', 'faq', 'cta'];
  function magDefaults() {
    var d = vslDefaults();
    d.kind = 'magnet';
    d.hero = {layout: 'split', eyebrow: 'Free guide', headline: '', headlineB: '', sub: ''};
    d.magnet = {guide: '', cover: '', file: '', thanksTitle: 'Check your inbox', thanksText: 'We just sent the guide to your email. You can also download it right now.', delivery: 'download', maxDevices: '3', replyTo: '', emailDesign: 'card', sender: '',
      emailSubject: 'Your free guide: {guide}', emailBody: 'Hi {first_name},\n\nThanks for asking for {guide}. You can download it with the button below.\n\nEnjoy the read, and just reply to this email if you have a question.',
      followups: [{wait: 2, subject: 'Did you get a chance to read it?', body: 'Hi {first_name},\n\nDid you get a chance to look at {guide}? I’m curious what stood out to you.\n\nJust reply to this email, I read every answer.'}]};
    d.bullets = {on: true, title: 'What’s inside', items: ['', '', '']};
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
  var LABEL = {client: 'The client', stats: 'Results', story: 'The story', quote: 'Client quote', hero: 'Headline', video: 'Video', cta: 'Button', bullets: 'What they’ll learn', proof: 'Client stories', host: 'About you', faq: 'Questions', form: 'Application form', text: 'Text', image: 'Image', gallery: 'Photos', button: 'Button', spacer: 'Space'};
  var TOGGLED = {bullets: 1, proof: 1, host: 1, faq: 1, client: 1, stats: 1, story: 1, quote: 1};
  var FONTS = {tight: ['"Inter Tight"', ''], serif: ['"DM Serif Display"', 'DM+Serif+Display'], playfair: ['"Playfair Display"', 'Playfair+Display:wght@600;700'], grotesk: ['"Space Grotesk"', 'Space+Grotesk:wght@600;700']};
  function shown(P, k) { if (TOGGLED[k]) return P[k].on !== false; if (P.blocks[k]) return !P.blocks[k].hidden; return !P.hidden[k]; }
  function orderOf(P) {
    var B = builtOf(P);
    var o = (Array.isArray(P.order) ? P.order : []).filter(function (k, i, a) { return a.indexOf(k) === i && (B.indexOf(k) >= 0 || P.blocks[k]); });
    B.forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); });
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
      if (!v) h += '<div class="v-poster" style="background:linear-gradient(135deg,' + acc + ',#0C0E13)"></div><div class="v-ov" style="cursor:default"><span class="v-paused"><span class="v-big">' + ICON.play + '</span><span>' + (opts.preview ? (CASE ? 'Optional: paste a video of your client under Client video. Without one, this block doesn’t show.' : 'Paste your video link under Video') : 'Video coming soon') + '</span></span></div>';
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
          var cover = '<span class="m-bk' + (peek && !ED ? ' m-open" data-peek title="Look inside' : '') + '">' + (cov ? '<span class="m-cover"><img src="' + esc(cov) + '" alt="' + esc(M.guide || '') + '"></span>' : gen) + '</span>';
          if (peek) cover = '<span class="m-peekw">' + cover + '<button type="button" class="m-peek" data-peek>' + ICON.eye + '<span>Look inside</span><em>' + (np === 1 ? 'First page' : 'First ' + np + ' pages') + '</em></button></span>';
          var mt = (P.hero.eyebrow || ED ? T('hero.eyebrow', 'span', 'v-eb', 'Small line above the headline') : '') + T(hPath, 'h1', '', 'The result your guide helps people get', true) + T('hero.sub', 'p', 'v-sub', 'Who it’s for, and what they’ll be able to do after reading it', true);
          var heroBtn = keys.indexOf('form') >= 0 ? '<div class="m-hcta"><button type="button" class="v-btn" data-cta>' + esc(plain(P.cta.text) || 'Get the free guide') + ICON.arrow + '</button><span>' + ICON.check + 'Free, straight to your inbox</span></div>' : '';
          return '<header class="v-wrap m-hero' + (P.hero.layout === 'center' ? ' m-center' : '') + '"><div>' + mt + heroBtn + '</div><div class="m-cover-w">' + (ED ? pick('magnet.cover', '', cover) : cover) + '</div></header>';
        }
        var txt = (P.hero.eyebrow || ED ? T('hero.eyebrow', 'span', 'v-eb', 'Small line above the headline') : '') + T(hPath, 'h1', '', CASE ? 'How [client] got [result] in [time]' : 'Your headline', true) + T('hero.sub', 'p', 'v-sub', CASE ? 'One line on who they are and what changed' : 'A line under the headline', true);
        if (split) return '<header class="v-wrap v-hero v-split"><div class="v-split-t">' + txt + '</div><div class="v-split-v">' + playerHTML() + '</div></header>';
        return '<header class="v-wrap v-hero' + (P.hero.layout === 'left' ? ' v-left' : '') + '">' + txt + '</header>';
      },
      video: function () { if (CASE && !v && !ED) return ''; return split ? (ED ? '<div class="v-wrap v-ghost">The video is next to the headline. Change this under Layout.</div>' : '') : '<div class="v-wrap"><div class="v-vw v-vw-' + (P.video.size || 'large') + '">' + playerHTML() + '</div></div>'; },
      cta: function () {
        if (MAG) {
          var M2 = P.magnet, cv = img(M2.cover);
          return '<div class="v-wrap v-cta m-end">' + (cv ? '<span class="m-end-cv"><img src="' + esc(cv) + '" alt=""></span>' : '') + '<div class="m-end-t"><h2>' + (M2.guide ? 'Get ' + esc(M2.guide) + ' free' : 'Get the free guide') + '</h2>' +
            (P.cta.note || ED ? T('cta.note', 'div', 'v-note', 'A small line under the button (optional)') : '<div class="v-note">It lands in your inbox in a minute.</div>') + btnHTML() + '</div></div>';
        }
        return '<div class="v-wrap v-cta" data-ctablock>' + btnHTML() + (P.cta.note || ED ? T('cta.note', 'div', 'v-note', 'A small line under the button') : '') +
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
        return '<section class="v-wrap v-sec">' + (P.stats.title || ED ? T('stats.title', 'h2', '', 'A title (optional), like “The results”') : '') + '<div class="c-stats">' + items.map(function (o) {
          var b = 'stats.items.' + o.i + '.';
          return '<div class="c-stat">' + delItem('stats.items', o.i) + T(b + 'value', 'span', 'n', ph[o.i % 4]) + T(b + 'label', 'span', 'l', 'What the number means') + '</div>';
        }).join('') + '</div>' + ((P.stats.items || []).length < 6 ? addItem('stats.items', 'Add a result') : '') + '</section>';
      },
      story: function () {
        var items = (P.story.items || []).map(function (x, i) { return {x: x || {}, i: i}; }).filter(function (o) { return ED || String(o.x.body || '').trim(); });
        if (!items.length && !ED) return '';
        var ph = ['Where were they before they worked with you? What wasn’t working, and what was it costing them?', 'What did you change, step by step? Keep it concrete.', 'What changed for them, in numbers and in their day-to-day?'];
        return '<section class="v-wrap v-sec">' + (P.story.title || ED ? T('story.title', 'h2', '', 'A title (optional), like “Their story”') : '') + '<div class="c-story">' + items.map(function (o, n) {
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
        return '<section class="v-wrap v-sec" id="apply"><form class="v-form' + (MAG ? ' m-form' : '') + '" data-form novalidate>' + T('form.title', 'h2', '', 'Title') + (F.sub || ED ? T('form.sub', 'p', 'fs', 'A line under the title') : '') +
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
          '<div class="v-priv">' + (MAG ? 'The guide goes straight to your inbox. No spam.' : 'Your details are only used to prepare your call.') + (safeUrl(P.footer.privacy) ? ' <a href="' + esc(safeUrl(P.footer.privacy)) + '" target="_blank" rel="noopener">Privacy policy</a>' : '') + '</div></form></section>';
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
    function custom(k) {
      var b = P.blocks[k], p = 'blocks.' + k + '.';
      if (b.type === 'text') { if (!ED && !b.title && !b.body) return ''; return '<section class="v-wrap v-sec v-text">' + (b.title || ED ? T(p + 'title', 'h2', '', 'A title (optional)') : '') + T(p + 'body', 'p', '', 'Your text', true) + '</section>'; }
      if (b.type === 'image') {
        var u = img(b.image); if (!u && !ED) return '';
        return '<section class="v-wrap v-sec v-img v-img-' + (b.size || 'large') + '">' + pick(p + 'image', 'v-pick-img', u ? '<img src="' + esc(u) + '" alt="' + esc(b.caption || '') + '">' : '<span class="v-photo-empty">Click to add an image</span>') + (b.caption || ED ? T(p + 'caption', 'div', 'v-cap', 'A caption (optional)') : '') + '</section>';
      }
      if (b.type === 'gallery') {
        var ims = (b.images || []).map(img).filter(Boolean); if (!ims.length && !ED) return '';
        return '<section class="v-wrap v-sec ' + galCls(b, 'size') + '">' + (b.title || ED ? T(p + 'title', 'h2', '', 'A title (optional)') : '') + galGrid(ims, k, b, 'size') + (b.caption || ED ? T(p + 'caption', 'div', 'v-cap', 'A caption (optional)') : '') + '</section>';
      }
      if (b.type === 'button') return '<div class="v-wrap v-cta">' + btnHTML('', p + 'text') + (b.note || ED ? T(p + 'note', 'div', 'v-note', 'A small line under the button') : '') + '</div>';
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
        ['text', 'image', 'gallery', 'button', 'spacer'].map(function (t) { return '<button type="button" data-addtype="' + t + '">' + LABEL[t] + '</button>'; }).join('') + '</span></div>' : '';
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
      h += '<div class="v-blk v-bg-' + (autoBg || lk.bg || 'none') + (lk.align === 'left' ? ' v-al-left' : lk.align === 'center' ? ' v-al-center' : '') + (gate ? ' v-hide' : '') + '" data-blk="' + k + '"' + (gate ? ' data-gate' : '') + '>' + tools(k, i, keys.length) + (inner || '<div class="v-wrap v-ghost">' + esc(labelOf(P, k)) + ': nothing to show yet.</div>') + '</div>' + addBar(k);
    });
    h += '<footer class="v-wrap v-foot">' + (P.footer.text || ED ? T('footer.text', 'div', '', 'Small print (optional)', true) : '') + (safeUrl(P.footer.privacy) ? '<div><a href="' + esc(safeUrl(P.footer.privacy)) + '" target="_blank" rel="noopener">Privacy policy</a></div>' : '') + '</footer>';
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
        if (e.target.closest('[data-ed]')) { e.preventDefault(); return; }
        var sa = e.target.closest('[data-sact]'); if (sa) { e.preventDefault(); act(sa.dataset.sact === 'hide' ? 'stickyOff' : 'edit', 'cta'); return; }
        var a = e.target.closest('[data-act]'); if (a) { e.preventDefault(); if (a.dataset.act !== 'drag') act(a.dataset.act, a.closest('[data-blk]').dataset.blk); return; }
        var pk = e.target.closest('[data-pick]'); if (pk) { e.preventDefault(); act('pick', pk.dataset.pick); return; }
        var ai = e.target.closest('[data-additem]'); if (ai) { act('addItem', ai.dataset.additem); return; }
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
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); var err = Q('[data-err]'); err.hidden = true;
      var fd = new FormData(form), val = function (k) { return String(fd.get(k) || '').trim(); };
      var data = {name: val('name'), email: val('email'), phone: val('phone'), company: val('company'), site: val('site'), linkedin: val('linkedin'), jobTitle: val('jobTitle'), website: String(fd.get('website') || ''), answers: []};
      (P.form.questions || []).filter(function (q) { return q && q.label; }).slice(0, 15).forEach(function (q, i) { data.answers.push({q: q.label, a: fd.getAll('q' + i).map(function (x) { return String(x).trim(); }).filter(Boolean).join(', ')}); });
      if (!data.name) { err.textContent = 'Please fill in your name.'; err.hidden = false; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { err.textContent = 'Please fill in a valid email address.'; err.hidden = false; return; }
      var miss = [].slice.call(form.querySelectorAll('[data-req]')).filter(function (el) { return el.matches('[data-grp]') ? !el.querySelector('input:checked') : !String(el.value || '').trim(); })[0];
      if (miss) { var lb = (miss.matches('[data-grp]') ? miss : miss.closest('.v-f')).querySelector('label'); var nm = lb ? lb.childNodes[0].textContent.trim() : 'the required fields'; err.textContent = 'Please fill in: ' + nm + (/[?.!]$/.test(nm) ? '' : '.'); err.hidden = false; try { (miss.matches('[data-grp]') ? miss.querySelector('input') : miss).focus(); } catch (x) {} return; }
      if (opts.preview) { err.textContent = MAG ? 'This is the preview: on your live page, this sends them the guide.' : 'This is the preview: on your live page, this sends the application.'; err.hidden = false; return; }
      var btn = form.querySelector('button[type=submit]'), lab = btn.innerHTML; btn.disabled = true; btn.textContent = 'Sending…';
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
          form.innerHTML = '<div class="v-thanks"><i>' + ICON.check + '</i><h2>' + esc(P.magnet.thanksTitle || 'Check your inbox') + '</h2><p>' + esc(tt) + '</p>' +
            (fileU ? '<div class="m-dl"><a class="v-btn" href="' + esc(fileU) + '" target="_blank" rel="noopener" data-dl>Download the guide' + ICON.arrow + '</a></div>' : '') + '</div>';
          var dl = form.querySelector('[data-dl]'); if (dl) dl.addEventListener('click', function () { ev('cta'); });
        } else form.innerHTML = '<div class="v-thanks"><i>' + ICON.check + '</i><h2>Application received</h2><p>' + esc(P.form.thanks || 'Thanks! We’ll be in touch soon.') + '</p></div>';
      }).catch(function () { btn.disabled = false; btn.innerHTML = lab; err.textContent = 'Couldn’t send it. Please check your connection and try again.'; err.hidden = false; });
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


/* ---------------------------------------------------------------------------
   PalaTrack design layer: one look on every app page (the Booking pages style).
   Runs on every page that loads sidebar.js. It doesn't need each page's class names:
   - headings in Inter Tight instead of Sora
   - primary buttons, selected tabs and filters in calm ink (black, or white in dark mode) instead of purple
   - emojis in the interface become clean line icons (never in chats, posts, editors or anything you type)
   --------------------------------------------------------------------------- */
(function () {
  'use strict';
  if (window.__ptDesign) return; window.__ptDesign = true;
  var doc = document;

  // ---------- 1. shared rules ----------
  var css = [
    'h1,h2,h3{font-family:"Inter Tight","Inter",system-ui,sans-serif;}',
    '.pt-ic{display:inline-block;width:1.05em;height:1.05em;vertical-align:-.16em;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none;}',
    'button .pt-ic,a .pt-ic{margin-right:.1em;}',
    '.pt-ink-btn{transition:opacity .15s,background .15s !important;}',
    '.pt-ink-btn:hover{opacity:.88;}',
    '@media (prefers-reduced-motion:reduce){.pt-ink-btn{transition:none !important;}}'
  ].join('\n');
  var st = doc.createElement('style'); st.id = 'ptDesign'; st.textContent = css; (doc.head || doc.documentElement).appendChild(st);

  // ---------- 2. restyle each page's own rules ----------
  var INTER = '"Inter Tight","Inter",system-ui,sans-serif';
  // the purple accent (light and dark mode), as the browser writes it back
  var PURPLE = /#3730b3|rgb\(55, 48, 179\)|#6a4ec4|rgb\(106, 78, 196\)|#4f46e5|rgb\(79, 70, 229\)|#4338ca|rgb\(67, 56, 202\)|#2e2896|#2c2690|#2f29a0|#312ba6|#6d65f6|rgb\(109, 101, 246\)|#5a52ee|rgb\(90, 82, 238\)|#4038c8|var\(--teal\)|var\(--teal-dark\)|var\(--teal-deep\)|var\(--accent\)|var\(--brand\)/i;
  // only things that act like buttons, selected tabs or filters
  var BUTTONISH = /(btn|button|-new\b|\bnew-|create|add-btn|save|submit|start|\.primary|\.pri\b|cta|\.on\b|\.active|\.sel\b|\.selected|aria-pressed|aria-selected|chip|seg|tab|pill|\.sw\b|switch|toggle)/i;
  // never: navigation, charts, progress, calendars' events, avatars, badges, icons, chat bubbles
  var NEVER = /(sidebar|seq-nav|\bnav\b|nav-|progress|\bbar\b|bar-|-bar|fill|track|ring|\bdot\b|-dot|badge|avatar|\bav\b|check|radio|knob|chart|graph|spark|meter|\bev\b|ev-|event|tooltip|scroll|range|thumb|loader|spin|logo|\.ic\b|icon|bubble|msg|message|me-|unread|count|notif|confetti|celebrat|ptTour|tour|welcome|onboard|timer-ring|tm-ring|dial|day\.today|\.today|cal-day|gc-today|mini-cal|swatch|color|colour)/i;
  var WHITE = /^(#fff|#ffffff|white|rgb\(255, 255, 255\)|var\(--panel\))$/i;

  // is this colour the purple accent? judged by the colour itself, so every page's own names and shades count
  var probe = null, varCache = {};
  // PalaTrack's older blue buttons count too (exact shades only, so LinkedIn's own blue stays)
  var OLD_BLUE = [[27, 89, 165], [28, 91, 158], [37, 99, 235], [29, 78, 216], [125, 183, 255], [169, 207, 255]];
  function isIndigo(r, g, b) {
    for (var k = 0; k < OLD_BLUE.length; k++) { var o = OLD_BLUE[k]; if (Math.abs(o[0] - r) < 4 && Math.abs(o[1] - g) < 4 && Math.abs(o[2] - b) < 4) return true; }
    r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (d < 0.12) return false; var sat = d / (1 - Math.abs(2 * l - 1)), h;
    if (mx === r) h = 60 * (((g - b) / d) % 6); else if (mx === g) h = 60 * ((b - r) / d + 2); else h = 60 * ((r - g) / d + 4); if (h < 0) h += 360;
    return h >= 228 && h <= 272 && sat > 0.38 && l > 0.22 && l < 0.74;
  }
  function varIsIndigo(name) {
    if (name in varCache) return varCache[name];
    if (!probe) { probe = doc.createElement('i'); probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'; doc.body.appendChild(probe); }
    probe.style.background = 'var(' + name + ')';
    var cs = getComputedStyle(probe), txt = cs.backgroundColor + ' ' + cs.backgroundImage, m, re = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g, hit = false;
    while ((m = re.exec(txt))) if ((m[4] == null || +m[4] > 0.6) && isIndigo(+m[1], +m[2], +m[3])) { hit = true; break; }
    return (varCache[name] = hit);
  }
  function hasIndigo(t) {
    if (!t) return false; var m, re = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g;
    while ((m = re.exec(t))) if ((m[4] == null || +m[4] > 0.6) && isIndigo(+m[1], +m[2], +m[3])) return true;
    var re2 = /#([0-9a-f]{6})\b/gi; while ((m = re2.exec(t))) { var n = parseInt(m[1], 16); if (isIndigo(n >> 16, (n >> 8) & 255, n & 255)) return true; }
    var re3 = /var\((--[\w-]+)/g; while ((m = re3.exec(t))) if (varIsIndigo(m[1])) return true;
    return false;
  }
  // the part of a rule's text for one property group
  function decl(txt, prop) { var re = new RegExp('(?:^|;)\\s*(' + prop + ')\\s*:\\s*([^;]*)', 'gi'), m, out = ''; while ((m = re.exec(txt))) out += ' ' + m[2]; return out; }
  function rule(r) {
    var s = r.style; if (!s) return;
    var sel = r.selectorText || '';
    // Inter Tight instead of Sora
    var ff = s.fontFamily;
    if (ff && /sora/i.test(ff)) { s.fontFamily = INTER; if (+s.fontWeight >= 800) s.fontWeight = '700'; }
    // no emojis in drawn content (::before/::after)
    var ct = s.content;
    if (ct && EMOJI_RE.test(ct)) { EMOJI_RE.lastIndex = 0; var t = ct.replace(EMOJI_RE, '').replace(/^"\s*/, '"').replace(/\s*"$/, '"'); s.content = /^"\s*"$/.test(t) ? 'none' : t; }
    EMOJI_RE.lastIndex = 0;
    if (!sel || !BUTTONISH.test(sel) || NEVER.test(sel)) return;
    var txt = s.cssText || '';
    var bgPurple = hasIndigo(decl(txt, 'background(?:-color|-image)?'));
    var pr = function (p) { return s.getPropertyPriority(p) || ''; };
    if (bgPurple) {
      var hover = /:hover|:focus/.test(sel), prio = pr('background') || pr('background-color') || pr('background-image');
      s.setProperty('background', hover ? 'color-mix(in srgb, var(--ink) 86%, var(--panel))' : 'var(--ink)', prio);
      if (!s.color || WHITE.test(s.color.trim())) s.setProperty('color', 'var(--panel)', pr('color'));
      if (hasIndigo(decl(txt, 'border(?:-color)?'))) s.setProperty('border-color', 'var(--ink)', pr('border-color'));
      if (s.boxShadow && /rgba?\((55, 48, 179|106, 78, 196|79, 70, 229|109, 101, 246|28, 91, 158)/.test(s.boxShadow)) s.setProperty('box-shadow', 'none', pr('box-shadow'));
      return;
    }
    // outline buttons and selected tabs with purple text: calm ink text, like Booking pages
    if (hasIndigo(decl(txt, 'color'))) {
      s.setProperty('color', 'var(--ink)', pr('color'));
      if (hasIndigo(decl(txt, 'border-bottom(?:-color)?'))) s.setProperty('border-bottom-color', 'var(--ink)', pr('border-bottom-color'));
      if (hasIndigo(decl(txt, 'border(?:-color)?'))) s.setProperty('border-color', 'var(--border)', pr('border-color'));
    }
  }
  function walk(list) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.__pt) continue;
      try { if (r.cssRules && !r.selectorText) walk(r.cssRules); else { r.__pt = 1; rule(r); } } catch (e) { /* ignore */ }
    }
  }
  function restyle() {
    for (var i = 0; i < doc.styleSheets.length; i++) {
      var sh = doc.styleSheets[i], rs; if (sh.ownerNode && sh.ownerNode.id === 'ptDesign') continue;
      try { rs = sh.cssRules; } catch (e) { continue; }   // other websites' styles can't be read
      if (rs) walk(rs);
    }
  }

  // ---------- 3. emojis in the interface → line icons ----------
  var P = {
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a6 6 0 0 0 6-6c0-4.9-4.5-8.6-10-8.6z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    pin: '<path d="M12 17v5M9 10.8V4h6v6.8l3 3.2H6z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    book: '<path d="M4 19.5V4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/>',
    film: '<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
    volLow: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>',
    vol: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    coffee: '<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 2v2M10 2v2M14 2v2"/>',
    wand: '<path d="m15 4 5 5M3 21 14.5 9.5M14 3v2M19 8h2M17.5 5.5 19 4"/><path d="m11 6 1 1M18 13l-1 1"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    thumbUp: '<path d="M7 10v12M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 8a2 2 0 0 1-2 1.7H7V10l4-8a3 3 0 0 1 3 3.9z"/>',
    thumbDown: '<path d="M17 14V2M9 18.1 10 14H4.2a2 2 0 0 1-2-2.3l1.4-8A2 2 0 0 1 5.6 2H17v12l-4 8a3 3 0 0 1-3-3.9z"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    trophy: '<path d="M6 9H4a2 2 0 0 1 0-4h2M18 9h2a2 2 0 0 0 0-4h-2M6 3h12v6a6 6 0 0 1-12 0zM9 21h6M12 15v6"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.4 1.3 1.4 2.2 2.5 2.7z"/>',
    cal2: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01"/>'
  };
  var MAP = {'🔒': 'lock', '🔐': 'lock', '👥': 'users', '🎨': 'palette', '📅': 'calendar', '📆': 'cal2', '🗓': 'calendar', '🔗': 'link', '👁': 'eye', '👀': 'eye', '🗑': 'trash', '🎯': 'target',
    '🚀': 'send', '💾': 'save', '📋': 'copy', '⚠': 'alert', '✉': 'mail', '📧': 'mail', '📨': 'mail', '⚡': 'zap', '💬': 'chat', '🔔': 'bell', '🕒': 'clock', '⏰': 'clock', '⏱': 'clock', '📌': 'pin',
    '🔍': 'search', '🔎': 'search', '📚': 'book', '📄': 'file', '📝': 'file', '⚙': 'settings', '🧠': 'bulb', '💡': 'bulb', '🎬': 'film', '🎥': 'video', '📹': 'video', '🎤': 'mic', '🔈': 'volLow', '🔊': 'vol',
    '☕': 'coffee', '⛓': 'link', '✨': 'wand', '✅': 'check', '😊': 'smile', '🙂': 'smile', '👍': 'thumbUp', '👎': 'thumbDown', '💼': 'briefcase', '⭐': 'star', '📞': 'phone', '☎': 'phone', '🏆': 'trophy',
    '🔥': 'flame', '🎉': 'check', '🎊': 'check'};
  var EMOJI_RE = /(?:[\u2600-\u27BF]|[\uD83C-\uD83E][\uDC00-\uDFFF])\uFE0F?/g;
  var DROP = {'👋': 1, '🙏': 1, '💰': 1};   // greetings: just leave them out
  // never touch: what people type or read as content
  var SKIP = 'textarea,input,select,option,[contenteditable],[contenteditable] *,script,style,code,pre,svg,' +
    '[class*="emoji"],[id*="emoji" i],[class*="chat-msg"],[class*="msg"],[class*="bubble"],[class*="preview"],[id*="preview" i],[class*="post-text"],[class*="post-body"],[class*="li-post"],[class*="pc-editor"],[class*="editor"],[class*="message-text"],[class*="msg-text"],' +
    '[class*="comment"],[class*="reply"],[class*="lib-editor"],[class*="confetti"],[class*="celebrat"],[class*="snippet"],[data-no-icons],.pt-keep';
  function icon(name) { return '<svg class="pt-ic" viewBox="0 0 24 24" aria-hidden="true">' + P[name] + '</svg>'; }
  function fixText(node) {
    var t = node.nodeValue; if (!t || !EMOJI_RE.test(t)) { EMOJI_RE.lastIndex = 0; return; }
    EMOJI_RE.lastIndex = 0;
    var el = node.parentElement; if (!el || el.closest(SKIP)) return;
    var html = '', last = 0, m, changed = false;
    var escT = function (s) { return s.replace(/[&<>]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]; }); };
    while ((m = EMOJI_RE.exec(t))) {
      var e = m[0].replace('\uFE0F', ''), name = MAP[e];
      if (!name && !DROP[e]) continue;
      html += escT(t.slice(last, m.index)) + (name ? icon(name) : '');
      last = m.index + m[0].length; changed = true;
      if (!name && t[last] === ' ') last++;
    }
    EMOJI_RE.lastIndex = 0;
    if (!changed) return;
    html += escT(t.slice(last));
    var span = doc.createElement('span'); span.className = 'pt-iconized'; span.innerHTML = html;
    node.parentNode.replaceChild(span, node);
  }
  function fixAttr(el) {   // titles and labels: just leave the emoji out
    ['title', 'aria-label', 'placeholder'].forEach(function (a) { var v = el.getAttribute && el.getAttribute(a); if (v && EMOJI_RE.test(v)) { EMOJI_RE.lastIndex = 0; el.setAttribute(a, v.replace(EMOJI_RE, '').trim()); } EMOJI_RE.lastIndex = 0; });
  }
  // buttons and links coloured right in the page (style="background:…")
  function inlineButtons(root) {
    var list = [].slice.call(root.querySelectorAll('a[style*="background"],button[style*="background"]'));
    if (root.matches && root.matches('a[style*="background"],button[style*="background"]')) list.push(root);
    list.forEach(function (el) {
      if (el.__ptInk || el.closest('.seq-sidebar,[data-no-icons]')) return; el.__ptInk = 1;
      var st = el.getAttribute('style') || '', bg = /background(?:-color)?\s*:\s*([^;]+)/i.exec(st);
      if (bg && hasIndigo(bg[1])) { el.style.background = 'var(--ink)'; if (!el.style.color || /#fff|white|255, 255, 255/i.test(el.style.color)) el.style.color = 'var(--panel)'; el.style.boxShadow = 'none'; }
    });
  }
  function scan(root) {
    if (!root || root.nodeType !== 1 && root.nodeType !== 3) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.closest && root.closest(SKIP)) return;
    var w = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) if (EMOJI_RE.test(n.nodeValue)) { EMOJI_RE.lastIndex = 0; list.push(n); } else EMOJI_RE.lastIndex = 0;
    list.forEach(fixText);
    if (root.querySelectorAll) { fixAttr(root); root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(fixAttr); inlineButtons(root); }
  }

  // ---------- run: now, as the page builds itself, and when new styles arrive ----------
  var queued = [], timer = 0, sheets = 0;
  function flush() {
    timer = 0;
    if (doc.styleSheets.length !== sheets) { sheets = doc.styleSheets.length; restyle(); }
    var q = queued; queued = []; q.forEach(scan);
  }
  function queue(n) { queued.push(n); if (!timer) timer = (window.requestAnimationFrame || setTimeout)(flush); }
  function start() {
    restyle(); sheets = doc.styleSheets.length; scan(doc.body);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'characterData') { queue(m.target); continue; }
        for (var j = 0; j < m.addedNodes.length; j++) { var a = m.addedNodes[j]; if (a.nodeName === 'STYLE' || a.nodeName === 'LINK') { sheets = -1; queue(doc.body); } else if (a.id !== 'ptDesign') queue(a); }
      }
    }).observe(doc.documentElement, {childList: true, subtree: true, characterData: true});
    // styles that finish loading later (fonts, linked files)
    [400, 1500, 4000].forEach(function (t) { setTimeout(function () { restyle(); }, t); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();

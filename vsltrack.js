/* PalaTrack · vsltrack.js
   Tracks your OWN video sales page (on your own website) with PalaTrack, as if it were a PalaTrack VSL page.
   Put this line on your page, with the link name of your VSL page in PalaTrack (Settings → Your own page):
     <script src="https://www.palatrack.com/vsltrack.js" data-page="your-link-name" defer></script>
   It measures: visits, where people come from, their device, play, how far they watch (and what they watch again),
   clicks on your buttons (any link or button with data-pt-cta, or that goes to Calendly or #book), and booked calls
   (Calendly embedded on the page). The video: Wistia, YouTube (with enablejsapi=1), Vimeo, or a <video>.
   A personal link from PalaTrack (…&w=…) tells PalaTrack who is watching. */
(function () {
  'use strict';
  var me = document.currentScript || document.querySelector('script[src*="vsltrack.js"]');
  var slug = ((me && me.getAttribute('data-page')) || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!slug || window.__ptTracking) return; window.__ptTracking = true;
  var FN = 'https://us-central1-lead-tracker-c5c3a.cloudfunctions.net/vslTrack';
  var st = {get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }};
  var qs = new URLSearchParams(location.search);
  var vid = st.get('vslVid'); if (!vid) { vid = Math.random().toString(36).slice(2) + Date.now().toString(36); st.set('vslVid', vid); }
  var who = (qs.get('w') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40) || st.get('vslWho:' + slug) || '';
  if (who) st.set('vslWho:' + slug, who);
  var today = new Date().toISOString().slice(0, 10), first = st.get('vslSeen:' + slug) !== today; st.set('vslSeen:' + slug, today);
  function source() {
    var u = (qs.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30), host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\.|^m\.|^l\./, '') : ''; } catch (e) {}
    if (/palatrack\.com$/.test(host) && !u) return 'direct';                        // came through the PalaTrack link
    var s = u || host; if (!s || host === location.hostname) return 'direct';
    if (/linkedin|lnkd/.test(s)) return 'linkedin'; if (/google/.test(s)) return 'google'; if (/facebook|^fb/.test(s)) return 'facebook';
    if (/instagram/.test(s)) return 'instagram'; if (/youtube|youtu\.be/.test(s)) return 'youtube'; if (/twitter|^x\.com|t\.co/.test(s)) return 'x';
    if (/mail|newsletter/.test(s)) return 'email';
    return s.replace(/\./g, '_').slice(0, 30);
  }
  var ua = navigator.userAgent || '', dev = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? 'tablet' : /Mobi|iPhone|Android/i.test(ua) ? 'mobile' : 'desktop';
  var tz = ''; try { tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').split('/').pop().replace(/[^A-Za-z_-]/g, '').slice(0, 30); } catch (e) {}
  function send(type, extra) {
    var body = JSON.stringify(Object.assign({p: slug, t: type, v: 'a', vid: vid}, who ? {w: who} : {}, extra || {}));
    try { if (navigator.sendBeacon && navigator.sendBeacon(FN, new Blob([body], {type: 'text/plain'}))) return; } catch (e) {}
    try { fetch(FN, {method: 'POST', body: body, keepalive: true, headers: {'Content-Type': 'text/plain'}}).catch(function () {}); } catch (e) {}
  }
  send('view', {first: first, src: source(), dev: dev, tz: tz});
  setInterval(function () { if (document.visibilityState === 'visible') send('live'); }, 30000);

  // ----- the video -----
  var api = null, started = false, maxB = -1, sentB = {}, pending = [], seen = [], lastB = -1;
  function flush() { if (pending.length || seen.length) { send('progress', {b: pending.slice(0, 20), r: seen.slice(0, 200)}); pending.length = 0; seen.length = 0; } }
  setInterval(function () {
    if (!api) return;
    var t = api.time(), d = api.dur(), playing = api.playing(), muted = api.muted(); if (!d) return;
    if (!playing || muted) return;                                           // the silent autoplay intro isn't counted as watching
    if (!started) { started = true; send('play'); }
    var p = Math.min(1, t / d), b = Math.min(19, Math.floor(p * 20));
    if (b > maxB) { for (var i = maxB + 1; i <= b; i++) if (!sentB[i]) { sentB[i] = 1; pending.push(i); } maxB = b; }
    if (p > 0.985 && !sentB[19]) { sentB[19] = 1; pending.push(19); }
    if (b !== lastB) { seen.push(b); lastB = b; }
  }, 400);
  setInterval(flush, 5000);
  addEventListener('pagehide', flush); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  function num(x) { x = typeof x === 'function' ? x() : x; return typeof x === 'number' && isFinite(x) ? x : 0; }
  function load(src, ready, cb) { if (ready()) return cb(); var s = document.createElement('script'); s.src = src; s.async = true; document.head.appendChild(s); var n = 0; (function w() { if (ready()) return cb(); if (n++ < 150) setTimeout(w, 100); })(); }
  function findVideo() {
    if (api) return;
    // Wistia: the new <wistia-player> element, or the classic embed (_wq)
    var wp = document.querySelector('wistia-player');
    if (wp) {
      var wq = null;
      window._wq = window._wq || []; window._wq.push({id: wp.getAttribute('media-id') || '_all', onReady: function (v) { wq = v; }});
      api = {time: function () { return wq ? num(wq.time()) : num(wp.currentTime); }, dur: function () { return wq ? num(wq.duration()) : num(wp.duration); },
        playing: function () { if (wq) return wq.state() === 'playing'; return wp.paused === false || wp.state === 'playing'; },
        muted: function () { if (wq && wq.isMuted) return !!wq.isMuted(); return wp.muted === true; }};
      return;
    }
    var cl = document.querySelector('.wistia_embed[class*="wistia_async_"]');
    if (cl) { var id = (cl.className.match(/wistia_async_(\w+)/) || [])[1], v0 = null; window._wq = window._wq || []; window._wq.push({id: id, onReady: function (v) { v0 = v; }});
      api = {time: function () { return v0 ? num(v0.time()) : 0; }, dur: function () { return v0 ? num(v0.duration()) : 0; }, playing: function () { return !!v0 && v0.state() === 'playing'; }, muted: function () { return !!(v0 && v0.isMuted && v0.isMuted()); }}; return; }
    var el = document.querySelector('[data-pt-video] video, video[data-pt-video], video');
    if (el) { api = {time: function () { return el.currentTime || 0; }, dur: function () { return el.duration || 0; }, playing: function () { return !el.paused && !el.ended; }, muted: function () { return el.muted && el.autoplay; }}; return; }
    var yt = document.querySelector('iframe[src*="youtube"][src*="enablejsapi=1"]');
    if (yt) { var state = -1, p = null; api = {time: function () { try { return p ? p.getCurrentTime() || 0 : 0; } catch (e) { return 0; } }, dur: function () { try { return p ? p.getDuration() || 0 : 0; } catch (e) { return 0; } }, playing: function () { return state === 1; }, muted: function () { try { return !!(p && p.isMuted()); } catch (e) { return false; } }};
      load('https://www.youtube.com/iframe_api', function () { return window.YT && window.YT.Player; }, function () { p = new YT.Player(yt, {events: {onStateChange: function (e) { state = e.data; }}}); }); return; }
    var vm = document.querySelector('iframe[src*="player.vimeo.com"]');
    if (vm) { var t = 0, d = 0, on = false, mu = false; api = {time: function () { return t; }, dur: function () { return d; }, playing: function () { return on; }, muted: function () { return mu; }};
      load('https://player.vimeo.com/api/player.js', function () { return window.Vimeo && window.Vimeo.Player; }, function () { var v = new Vimeo.Player(vm); v.on('timeupdate', function (x) { t = x.seconds; d = x.duration; on = true; }); v.on('pause', function () { on = false; }); v.on('ended', function () { on = false; }); v.on('volumechange', function (x) { mu = x.volume === 0; }); }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', findVideo); else findVideo();
  setTimeout(findVideo, 2500);

  // ----- clicks on your buttons, and calls booked in an embedded Calendly -----
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-pt-cta], a[href*="calendly.com"], a[href="#book"], a[href$="#book"]');
    if (a) send('cta');
  }, true);
  var booked = false;
  addEventListener('message', function (e) {
    if (booked || !/calendly\.com$/.test(String(e.origin).replace(/^https?:\/\//, '').replace(/^[^.]*\.(?=calendly)/, ''))) return;
    if (e.data && e.data.event === 'calendly.event_scheduled') { booked = true; flush(); send('booked'); }
  });
})();

/* PalaTrack · callstats.js
   Measures how people use a pre-call page (call.html): how far they watch the main video, what they watch again,
   which smaller videos they open, and which buttons they click. The same stats as the VSL pages (see vslPages.js).
   CallStats.start(root, send)   send(type, data) → 'play' | 'progress' {b, r} | 'cta' | 'mini' {lab} */
(function () {
  'use strict';
  function loadScript(src, ready) {
    if (ready()) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.querySelector('script[src="' + src + '"]');
      if (!s) { s = document.createElement('script'); s.src = src; s.async = true; document.head.appendChild(s); }
      var t0 = Date.now(); (function wait() { if (ready()) return res(); if (Date.now() - t0 > 15000) return rej(new Error('load')); setTimeout(wait, 100); })();
    });
  }
  function start(root, send) {
    var main = root.querySelector('.cp-main');
    var api = null, started = false, maxB = -1, sentB = {}, pending = [], seen = [], lastB = -1;
    function flush() { if (pending.length || seen.length) { send('progress', {b: pending.slice(0, 20), r: seen.slice(0, 200)}); pending.length = 0; seen.length = 0; } }
    function tick() {
      if (!api) return;
      var t = api.time(), d = api.dur(), playing = api.playing(); if (!d) return;
      if (playing && !started) { started = true; send('play'); }
      if (!playing) return;
      var p = Math.min(1, t / d), b = Math.min(19, Math.floor(p * 20));
      if (b > maxB) { for (var i = maxB + 1; i <= b; i++) if (!sentB[i]) { sentB[i] = 1; pending.push(i); } maxB = b; }
      if (p > 0.985 && !sentB[19]) { sentB[19] = 1; pending.push(19); }
      if (b !== lastB) { seen.push(b); lastB = b; }
    }
    setInterval(tick, 400); setInterval(flush, 5000);
    addEventListener('pagehide', flush); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });

    // the main video: a video file, YouTube (made when the cover is clicked) or Vimeo
    function hook(el) {
      if (api || !el) return;
      if (el.tagName === 'VIDEO') { api = {time: function () { return el.currentTime || 0; }, dur: function () { return el.duration || 0; }, playing: function () { return !el.paused && !el.ended; }}; return; }
      var src = el.getAttribute('src') || '';
      if (/youtube/.test(src)) {
        if (!/enablejsapi=1/.test(src)) { el.src = src + (src.indexOf('?') < 0 ? '?' : '&') + 'enablejsapi=1'; }
        api = {time: function () { return 0; }, dur: function () { return 0; }, playing: function () { return false; }};
        loadScript('https://www.youtube.com/iframe_api', function () { return window.YT && window.YT.Player; }).then(function () {
          var state = -1, p = new YT.Player(el, {events: {onStateChange: function (e) { state = e.data; }, onReady: function () { try { state = p.getPlayerState(); } catch (x) {} }}});
          api = {time: function () { try { return p.getCurrentTime() || 0; } catch (e) { return 0; } }, dur: function () { try { return p.getDuration() || 0; } catch (e) { return 0; } }, playing: function () { return state === 1; }};
        }).catch(function () {});
        return;
      }
      if (/vimeo/.test(src)) {
        var t = 0, d = 0, on = false;
        api = {time: function () { return t; }, dur: function () { return d; }, playing: function () { return on; }};
        loadScript('https://player.vimeo.com/api/player.js', function () { return window.Vimeo && window.Vimeo.Player; }).then(function () {
          var p = new Vimeo.Player(el);
          p.on('timeupdate', function (x) { t = x.seconds; d = x.duration; on = true; }); p.on('pause', function () { on = false; }); p.on('ended', function () { on = false; });
        }).catch(function () {});
        return;
      }
      // Loom, Wistia, Google Drive: only that they pressed play
      main.addEventListener('pointerdown', function once() { if (!started) { started = true; send('play'); } main.removeEventListener('pointerdown', once); });
    }
    if (main) {
      hook(main.querySelector('video, iframe'));
      new MutationObserver(function () { hook(main.querySelector('video, iframe')); }).observe(main, {childList: true, subtree: true});
    }
    // buttons and the smaller videos
    root.addEventListener('click', function (e) {
      var a = e.target.closest('.cp-cta a, .cp-cta button, a.cp-btn, .cp-btn'); if (a) { send('cta'); return; }
      var m = e.target.closest('.cp-mini-btn'); if (m) send('mini', {lab: (m.getAttribute('aria-label') || 'Video').replace(/^Play:\s*/, '')});
    }, true);
  }
  window.CallStats = {start: start};
})();

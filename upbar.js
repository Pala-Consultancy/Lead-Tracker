/* upbar.js: one progress card for uploads (landing pages, pre-call pages).
   const u = ptUpload.start('Uploading your guide', 'guide.pdf');
   u.set(0.42)            how far (0 to 1)
   u.busy('Preparing…')   working, without a percentage
   u.done('Uploaded')     a check mark, then it goes away
   u.hide()               gone (for example when an error message is shown)
   ptUpload.put(storageRef, file, metadata, onFraction)  → a Firebase Storage upload that reports how far it is
   ptUpload.post(url, body, headers, onFraction)          → a POST that reports how far the upload is ({status, json}) */
(function () {
  if (window.ptUpload) return;
  var css = ''
    + ':host{all:initial;position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:10050;pointer-events:none}'
    + '*,*::before,*::after{box-sizing:border-box}'
    + '.pt-up-stack{display:flex;flex-direction:column;gap:10px;align-items:center}'
    + '.pt-up{display:block;position:relative;pointer-events:auto;width:380px;max-width:calc(100vw - 32px);background:#fff;border:1px solid rgba(14,15,18,.08);border-radius:16px;padding:16px 18px 18px;'
    + 'box-shadow:0 1px 2px rgba(14,15,18,.06),0 18px 44px -18px rgba(14,15,18,.35);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0E0F12;'
    + 'opacity:0;transform:translateY(10px);transition:opacity .25s ease,transform .35s cubic-bezier(.22,1,.36,1)}'
    + '.pt-up.in{opacity:1;transform:none}'
    + '.pt-up-top{display:flex;align-items:center;gap:12px;margin:0}'
    + '.pt-up-ic{flex:none;width:34px;height:34px;border-radius:10px;background:#F2F1EC;display:flex;align-items:center;justify-content:center;color:#0E0F12}'
    + '.pt-up-ic svg{width:17px;height:17px}'
    + '.pt-up-tx{display:block;flex:1;min-width:0}'
    + '.pt-up-tx b{display:block;margin:0;font:600 14px/1.3 "Inter Tight",Inter,sans-serif;letter-spacing:-.01em}'
    + '.pt-up-tx small{display:block;margin-top:2px;font-size:12.5px;color:#71717A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.pt-up-pc{flex:none;font:600 13px Inter,sans-serif;font-variant-numeric:tabular-nums;color:#0E0F12;min-width:38px;text-align:right}'
    + '.pt-up-bar{display:block;margin-top:14px;height:5px;border-radius:999px;background:#EEEDE8;overflow:hidden;position:relative}'
    + '.pt-up-bar i{display:block;position:absolute;left:0;top:0;bottom:0;width:0;border-radius:999px;background:#0E0F12;transition:width .3s ease}'
    + '.pt-up.busy .pt-up-bar i{width:34%!important;animation:ptUpBusy 1.15s ease-in-out infinite}'
    + '@keyframes ptUpBusy{0%{left:-34%}100%{left:100%}}'
    + '.pt-up.ok .pt-up-ic{background:#E7F5EC;color:#15803D}'
    + '.pt-up.ok .pt-up-bar i{background:#15803D;width:100%!important}'
    + ':host(.dark) .pt-up{background:#1A1A1D;border-color:rgba(255,255,255,.1);color:#EDEDEF;box-shadow:0 18px 44px -18px rgba(0,0,0,.7)}'
    + ':host(.dark) .pt-up-ic{background:#2C2C30;color:#EDEDEF} :host(.dark) .pt-up-pc{color:#EDEDEF} :host(.dark) .pt-up-tx small{color:#A1A1AA}'
    + ':host(.dark) .pt-up-bar{background:#2C2C30} :host(.dark) .pt-up-bar i{background:#EDEDEF}'
    + ':host(.dark) .pt-up.ok .pt-up-ic{background:rgba(34,197,94,.14);color:#4ADE80} :host(.dark) .pt-up.ok .pt-up-bar i{background:#4ADE80}';
  var UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg>';
  var OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function stack() {
    // the cards live in their own shadow root, so no page style can move or squash them
    var host = document.getElementById('ptUpStack');
    if (!host) {
      host = document.createElement('div'); host.id = 'ptUpStack'; document.body.appendChild(host);
      var root = host.attachShadow ? host.attachShadow({mode: 'open'}) : host;
      var st = document.createElement('style'); st.textContent = css; root.appendChild(st);
      var s = document.createElement('div'); s.className = 'pt-up-stack'; s.setAttribute('aria-live', 'polite'); root.appendChild(s); host._s = s;
    }
    host.classList.toggle('dark', document.documentElement.getAttribute('data-theme') === 'dark');
    return host._s;
  }
  function start(title, sub) {
    var el = document.createElement('div'); el.className = 'pt-up'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="pt-up-top"><span class="pt-up-ic">' + UP + '</span><span class="pt-up-tx"><b>' + esc(title) + '</b><small>' + esc(sub || '') + '</small></span><span class="pt-up-pc">0%</span></div><div class="pt-up-bar"><i></i></div>';
    stack().appendChild(el); requestAnimationFrame(function () { el.classList.add('in'); });
    var pc = el.querySelector('.pt-up-pc'), bar = el.querySelector('.pt-up-bar i'), b = el.querySelector('.pt-up-tx b'), sm = el.querySelector('.pt-up-tx small'), gone = false;
    function hide() { if (gone) return; gone = true; el.classList.remove('in'); setTimeout(function () { el.remove(); }, 300); }
    return {
      set: function (f, text) { if (gone) return; el.classList.remove('busy'); f = Math.max(0, Math.min(1, +f || 0)); bar.style.width = (f * 100).toFixed(1) + '%'; pc.textContent = Math.round(f * 100) + '%'; if (text != null) sm.textContent = text; },
      busy: function (text, title2) { if (gone) return; el.classList.add('busy'); pc.textContent = ''; if (text != null) sm.textContent = text; if (title2) b.textContent = title2; },
      title: function (t) { if (!gone) b.textContent = t; },
      done: function (text) { if (gone) return; el.classList.remove('busy'); el.classList.add('ok'); el.querySelector('.pt-up-ic').innerHTML = OK; pc.textContent = '100%'; b.textContent = text || 'Uploaded'; sm.textContent = 'Done'; setTimeout(hide, 2200); },
      hide: hide
    };
  }
  // a Firebase Storage upload that reports how far it is
  function put(ref, file, meta, onFrac) {
    return new Promise(function (ok, no) {
      var task = ref.put(file, meta || {});
      task.on('state_changed', function (s) { if (onFrac && s.totalBytes) onFrac(s.bytesTransferred / s.totalBytes); }, no, function () { ok(task.snapshot); });
    });
  }
  // a POST that reports how far the upload is
  function post(url, body, headers, onFrac) {
    return new Promise(function (ok, no) {
      var x = new XMLHttpRequest(); x.open('POST', url);
      Object.keys(headers || {}).forEach(function (k) { x.setRequestHeader(k, headers[k]); });
      if (x.upload && onFrac) x.upload.onprogress = function (e) { if (e.lengthComputable) onFrac(e.loaded / e.total); };
      x.onload = function () { var j = {}; try { j = JSON.parse(x.responseText || '{}'); } catch (e) {} ok({status: x.status, ok: x.status >= 200 && x.status < 300, json: j}); };
      x.onerror = function () { no(new Error('network')); };
      x.send(body);
    });
  }
  window.ptUpload = {start: start, put: put, post: post};
})();

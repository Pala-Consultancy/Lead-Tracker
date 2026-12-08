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

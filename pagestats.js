/* PalaTrack · pagestats.js
   The analytics of a pre-call page (call-pages.html): the same numbers as the VSL pages.
   PageStats.open(ctx)  ctx = {db, wsId, pageId, name, live, alerts, onAlerts(alerts), onClose()}
   Data: vslStats/{pageId}/days, vslViewers/{pageId}/v, vslLive/{pageId} (written by the vslTrack function). */
(function () {
  'use strict';
  var esc = function (s) { return (s == null ? '' : String(s)).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var n0 = function (x) { return Number(x) || 0; };
  var pct = function (a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; };
  var fmt = function (n) { return Number(n || 0).toLocaleString('en-US'); };
  var ms = function (t) { return t && t.toMillis ? t.toMillis() : 0; };
  var dayAgo = function (n) { return new Date(Date.now() - (n - 1) * 864e5).toISOString().slice(0, 10); };
  var SRC = {direct: 'Direct / link', calendly: 'Booking (Calendly)', linkedin: 'LinkedIn', google: 'Google', facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube', x: 'X (Twitter)', email: 'Email'};
  var CSS = [
    '.pst-ov{position:fixed;inset:0;z-index:250;background:var(--paper,#FAF9F7);display:flex;flex-direction:column;animation:pstIn .25s ease both;font-family:Inter,sans-serif;color:var(--ink,#0C0E13);}',
    '@keyframes pstIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '.pst-top{display:flex;align-items:center;gap:12px;padding:14px 24px;border-bottom:1px solid var(--border,#E8E6E1);background:var(--panel,#fff);}',
    '.pst-top h2{margin:0;font:700 19px "Inter Tight",sans-serif;letter-spacing:-.02em;} .pst-top .sp{flex:1;}',
    '.pst-body{flex:1;overflow-y:auto;} .pst{max-width:1120px;margin:0 auto;padding:24px 28px 90px;}',
    '.pst .btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 13px;border-radius:9px;border:1px solid var(--border,#E8E6E1);background:var(--panel,#fff);font:600 13px Inter,sans-serif;color:inherit;cursor:pointer;}',
    '.pst-ov .xbtn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 13px;border-radius:9px;border:1px solid var(--border,#E8E6E1);background:var(--panel,#fff);font:600 13px Inter,sans-serif;color:inherit;cursor:pointer;}',
    '.pst .seg{display:inline-flex;padding:3px;border-radius:10px;background:var(--panel-alt,#F3F2EF);gap:2px;} .pst .seg button{border:0;background:none;padding:6px 12px;border-radius:8px;font:600 12.5px Inter,sans-serif;color:var(--slate,#646978);cursor:pointer;}',
    '.pst .seg button.on{background:var(--panel,#fff);color:var(--ink,#0C0E13);box-shadow:0 1px 3px rgba(0,0,0,.08);}',
    '.pst .liveb{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:#E8F5EF;color:#0E7A55;font:600 12.5px Inter,sans-serif;}',
    '.pst .liveb i{width:8px;height:8px;border-radius:50%;background:currentColor;animation:pstP 1.6s ease-in-out infinite;} @keyframes pstP{50%{opacity:.35}}',
    '.pst .kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-top:16px;}',
    '.pst .kpi{padding:16px;border-radius:14px;background:var(--panel,#fff);border:1px solid var(--border,#E8E6E1);} .pst .kpi small{display:block;font:600 12px Inter,sans-serif;color:var(--slate,#646978);}',
    '.pst .kpi b{display:block;font:700 26px/1.2 "Inter Tight",sans-serif;letter-spacing:-.03em;margin-top:6px;} .pst .kpi span{font-size:11.5px;color:var(--slate-light,#8A8E99);}',
    '.pst .cardx{padding:18px 20px;border-radius:16px;background:var(--panel,#fff);border:1px solid var(--border,#E8E6E1);margin-top:14px;}',
    '.pst .cardx h3{margin:0 0 4px;font:600 14.5px Inter,sans-serif;} .pst .sub{font-size:12.5px;color:var(--slate,#646978);margin-bottom:14px;line-height:1.5;}',
    '.pst .three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;} .pst .row{display:flex;gap:12px;align-items:center;}',
    '.pst .chart{display:flex;align-items:flex-end;gap:4px;height:160px;} .pst .chart .c{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;}',
    '.pst .chart .c i{display:block;border-radius:5px 5px 2px 2px;background:#3730B3;min-height:2px;} .pst .chart .c em{display:block;border-radius:3px;background:#8C87E6;margin-top:2px;}',
    '.pst .chart-x{display:flex;justify-content:space-between;font-size:11px;color:var(--slate-light,#8A8E99);margin-top:8px;}',
    '.pst .legend{display:flex;gap:14px;font-size:12px;color:var(--slate,#646978);} .pst .legend span{display:inline-flex;align-items:center;gap:6px;} .pst .legend i{width:10px;height:10px;border-radius:3px;display:inline-block;}',
    '.pst .hb-row{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:13px;} .pst .hb-row span{width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.pst .hb-row .tr{flex:1;height:8px;border-radius:4px;background:var(--panel-alt,#F3F2EF);overflow:hidden;} .pst .hb-row .tr i{display:block;height:100%;background:#3730B3;border-radius:4px;} .pst .hb-row b{width:52px;text-align:right;}',
    '.pst .vw{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border-soft,#EFEDE8);font-size:13.5px;} .pst .vw:last-child{border-bottom:0;}',
    '.pst .av{width:32px;height:32px;border-radius:50%;background:#EEEDFB;color:#3730B3;display:flex;align-items:center;justify-content:center;font:700 11.5px Inter,sans-serif;flex:none;} .pst .av.anon{background:var(--panel-alt,#F3F2EF);color:#8A8E99;}',
    '.pst .vw-m{flex:1;min-width:0;} .pst .vw-m small{color:var(--slate,#646978);}',
    '.pst .tg{display:inline-flex;margin-left:6px;padding:2px 8px;border-radius:999px;background:#EEEDFB;color:#3730B3;font:600 11px Inter,sans-serif;}',
    '.pst .vw-h{flex:none;width:250px;text-align:right;} .pst .vw-h small{font-size:11.5px;color:var(--slate,#646978);}',
    '.pst .heat{display:grid;grid-template-columns:repeat(20,1fr);gap:2px;margin-bottom:4px;} .pst .heat i{height:14px;border-radius:3px;background:var(--panel-alt,#F3F2EF);}',
    '.pst .note{padding:12px 14px;border-radius:12px;background:#EEEDFB;color:#231D86;font-size:13px;line-height:1.5;margin-top:14px;}',
    '.pst .chk{display:flex;align-items:flex-start;gap:10px;margin-top:10px;font-size:13.5px;cursor:pointer;} .pst .chk input{margin-top:2px;accent-color:#3730B3;width:16px;height:16px;}',
    '.pst .chk small{display:block;color:var(--slate,#646978);font-size:12px;}',
    'html[data-theme="dark"] .pst .heat i{background:#232850;} html[data-theme="dark"] .pst .av{background:rgba(140,135,240,.16);color:#B9B5F5;}',
    '@media (max-width:1100px){.pst .kpis{grid-template-columns:repeat(3,1fr);} .pst .three{grid-template-columns:1fr;} .pst .vw-h{width:150px;}}'
  ].join('\n');
  CSS += '\n' + [
    '.pst .cmp2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}',
    '.pst .cmp2 .cg{padding:18px;border-radius:14px;border:1px solid var(--border,#E8E6E1);background:var(--paper,#FAF9F7);} .pst .cmp2 .cg.hi{background:var(--tint,#EEEDFB);border-color:transparent;}',
    '.pst .cmp2 h4{margin:0 0 12px;font:600 13.5px Inter,sans-serif;} .pst .cmp2 h4 small{font-weight:500;color:var(--slate,#646978);margin-left:6px;}',
    '.pst .cmp2 .cr{display:flex;justify-content:space-between;align-items:baseline;padding:7px 0;border-top:1px solid var(--border,#E8E6E1);font-size:13.5px;} .pst .cmp2 .cr:first-of-type{border-top:0;}',
    '.pst .cmp2 .cr b{font:700 20px "Inter Tight",sans-serif;letter-spacing:-.02em;}',
    '.pst .cmp-say{margin:14px 0 0;padding:14px 16px;border-radius:12px;background:#3730B3;color:#fff;font-size:14.5px;line-height:1.5;}',
    '@media (max-width:820px){.pst .cmp2{grid-template-columns:1fr;}}',
    /* who's ready for their call */
    '.pst .rd-sum{display:flex;gap:10px;flex-wrap:wrap;margin:-4px 0 14px;} .pst .rd-pill{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;font:600 12.5px Inter,sans-serif;background:var(--panel-alt,#F3F2EF);color:var(--ink,#0C0E13);}',
    '.pst .rd-pill i{width:8px;height:8px;border-radius:50%;} .pst .rd-ok i{background:#16A34A;} .pst .rd-mid i{background:#D97706;} .pst .rd-no i{background:#DC2626;}',
    '.pst .rd{display:grid;grid-template-columns:150px minmax(0,1fr) 210px 262px;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid var(--border-soft,#EFEDE8);font-size:13.5px;} .pst .rd:last-child{border-bottom:0;}',
    '.pst .rd-when b{display:block;font:650 13.5px Inter,sans-serif;} .pst .rd-when small{color:var(--slate,#646978);font-size:12px;}',
    '.pst .rd-who{display:flex;align-items:center;gap:11px;min-width:0;} .pst .rd-who div{min-width:0;} .pst .rd-who b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;} .pst .rd-who small{display:block;color:var(--slate,#646978);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.pst .rd-st{display:flex;flex-direction:column;gap:6px;} .pst .rd-badge{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;font:600 11.5px Inter,sans-serif;}',
    '.pst .rd-badge.ok{background:#E7F7EE;color:#0F7A45;} .pst .rd-badge.mid{background:#FEF3E2;color:#B45309;} .pst .rd-badge.no{background:#FDECEC;color:#B42318;}',
    '.pst .rd-bar{height:6px;border-radius:3px;background:var(--panel-alt,#F3F2EF);overflow:hidden;} .pst .rd-bar i{display:block;height:100%;border-radius:3px;background:#3730B3;}',
    '.pst .rd-act{display:flex;gap:6px;justify-content:flex-end;} .pst .rd-act .btn{height:32px;font-size:12.5px;text-decoration:none;color:var(--ink,#0C0E13);} .pst .rd-act .btn:hover{border-color:#C9C6EE;color:#3730B3;}',
    '.pst .rd-soon{display:inline-flex;margin-left:6px;padding:1px 7px;border-radius:999px;background:#3730B3;color:#fff;font:600 10.5px Inter,sans-serif;vertical-align:1px;}',
    'html[data-theme="dark"] .pst .rd-badge.ok{background:rgba(22,163,74,.16);color:#6EE7A8;} html[data-theme="dark"] .pst .rd-badge.mid{background:rgba(217,119,6,.16);color:#FCC67A;} html[data-theme="dark"] .pst .rd-badge.no{background:rgba(220,38,38,.16);color:#FCA5A5;}',
    '@media (max-width:980px){.pst .rd{grid-template-columns:1fr;gap:8px;} .pst .rd-act{justify-content:flex-start;}}',
    '.pst .fun{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:6px;} .pst .fun .fs{padding:12px;border-radius:12px;background:var(--paper,#FAF9F7);border:1px solid var(--border,#E8E6E1);}',
    '.pst .fun .fl{display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--slate,#646978);} .pst .fun .fl b{font:700 20px "Inter Tight",sans-serif;color:var(--ink,#0C0E13);}',
    '.pst .fun .ft{height:6px;border-radius:3px;background:var(--panel-alt,#F3F2EF);margin:10px 0 6px;overflow:hidden;} .pst .fun .ft i{display:block;height:100%;background:#3730B3;border-radius:3px;} .pst .fun small{font-size:11px;color:var(--slate-light,#8A8E99);}',
    '.pst .four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;}',
    '.pst .four .hb-row span:first-child{width:auto;flex:0 0 44%;} .pst .four .hb-row b{min-width:42px;text-align:right;}',
    '@media (max-width:1100px){.pst .four{grid-template-columns:repeat(2,minmax(0,1fr));} .pst .fun{grid-template-columns:repeat(2,1fr);}}'
  ].join('\n');
  // the people who booked, matched to their lead (by email, else by name): did watching make a difference?
  var normName = function (n) { return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(); };
  function compareCard(viewers, leads) {
    if (!leads) return '<div class="cardx"><h3>Does watching make a difference?</h3><div class="sub" style="margin:0">Loading your lead boards…</div></div>';
    var byMail = {}, byName = {};
    leads.forEach(function (l) { if (l.email) byMail[String(l.email).toLowerCase()] = l; var nn = normName(l.name); if (nn) (byName[nn] = byName[nn] || []).push(l); });
    var seen = {}, pairs = [];
    viewers.filter(function (x) { return x.name || x.email; }).forEach(function (x) {
      var l = (x.email && byMail[String(x.email).toLowerCase()]) || ((byName[normName(x.name)] || []).length === 1 ? byName[normName(x.name)][0] : null);
      if (!l || seen[l.__path]) return; seen[l.__path] = 1; pairs.push({p: reachedPct(x.reached), l: l});
    });
    var grp = function (list) {
      var n = list.length, sh = list.filter(function (o) { return o.l.showedUp; }).length, ns = list.filter(function (o) { return o.l.noShow; }).length;
      var w = list.filter(function (o) { return /^won$/i.test(o.l.status || ''); }), rev = w.reduce(function (a, o) { return a + n0(o.l.revenue); }, 0);
      return {n: n, show: sh + ns ? pct(sh, sh + ns) : null, close: pct(w.length, n), won: w.length, avg: w.length ? rev / w.length : 0};
    };
    var A = grp(pairs.filter(function (o) { return o.p >= 50; })), B = grp(pairs.filter(function (o) { return o.p < 50; }));
    var money = function (n) { return n >= 1000 ? (Math.round(n / 100) / 10).toLocaleString('en-US') + 'k' : fmt(Math.round(n)); };
    var row = function (l, v) { return '<div class="cr"><span>' + l + '</span><b>' + v + '</b></div>'; };
    var col = function (G, t, hi) { return '<div class="cg' + (hi ? ' hi' : '') + '"><h4>' + t + '<small>' + fmt(G.n) + (G.n === 1 ? ' person' : ' people') + '</small></h4>' + row('Showed up to the call', G.show == null ? '–' : G.show + '%') + row('Became a client', G.n ? G.close + '%' : '–') + row('Average deal', G.won ? money(G.avg) : '–') + '</div>'; };
    var say = '';
    if (A.n >= 5 && B.n >= 5) {
      if (A.show != null && B.show != null && A.show > B.show) say = 'People who watched half or more showed up <b>' + A.show + '%</b> of the time, against <b>' + B.show + '%</b>. ';
      if (A.close > B.close) say += 'They became a client ' + (B.close > 0 ? '<b>' + (Math.round(A.close / B.close * 10) / 10).toLocaleString('en-US') + '× as often</b>' : 'more often') + ' (' + A.close + '% against ' + B.close + '%). Remind everyone who books to watch it.';
      else if (!say) say = 'So far, watching more doesn’t lead to more clients here (' + A.close + '% against ' + B.close + '%). Look at what’s in the video, or where people stop.';
    }
    return '<div class="cardx"><h3>Does watching make a difference?</h3><div class="sub">The people who booked and opened this page, found on your lead boards by their email or name, split by how much of the main video they watched. Show-ups and clients come from your lead boards.' + (pairs.length && (A.n < 5 || B.n < 5) ? ' With fewer than 5 people on either side, wait before drawing conclusions.' : '') + '</div>' +
      (pairs.length ? '<div class="cmp2">' + col(A, 'Watched half or more', true) + col(B, 'Watched less than half') + '</div>' + (say ? '<div class="cmp-say">' + say + '</div>' : '') : '<div class="sub" style="margin:0">Shows up once people who booked open this page and are on your lead boards (with the same email or name). Mark who showed up and who became a client there.</div>') + '</div>';
  }
  function css() { if (document.getElementById('pstCss')) return; var s = document.createElement('style'); s.id = 'pstCss'; s.textContent = CSS; document.head.appendChild(s); }
  function sum(days) {
    var t = {views: 0, visitors: 0, plays: 0, cta: 0, w: {}, src: {}, dev: {}, tz: {}, minis: {}, mlab: {}};
    days.forEach(function (d) {
      ['views', 'visitors', 'plays', 'cta'].forEach(function (k) { t[k] += n0(d[k]); });
      ['w', 'src', 'dev', 'tz', 'minis'].forEach(function (g) { Object.keys(d[g] || {}).forEach(function (k) { t[g][k] = (t[g][k] || 0) + n0(d[g][k]); }); });
      Object.assign(t.mlab, d.mlab || {});
    });
    return t;
  }
  function bars(obj, label) {
    var e = Object.keys(obj).map(function (k) { return [k, obj[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
    if (!e.length) return '<div class="sub" style="margin:0">No data yet.</div>';
    var T = e.reduce(function (a, x) { return a + x[1]; }, 0) || 1;
    return e.map(function (x) { return '<div class="hb-row"><span title="' + esc(label(x[0])) + '">' + esc(label(x[0])) + '</span><span class="tr"><i style="width:' + Math.max(2, x[1] / T * 100) + '%"></i></span><b>' + pct(x[1], T) + '%</b></div>'; }).join('');
  }
  function reachedPct(r) { var m = -1; Object.keys(r || {}).forEach(function (k) { var n = parseInt(k.slice(1), 10); if (r[k] && n > m) m = n; }); return m < 0 ? 0 : Math.min(100, (m + 1) * 5); }
  function ago(t) { var m = ms(t); if (!m) return ''; var s = (Date.now() - m) / 1000; return s < 90 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; }
  function when(iso) { try { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString([], {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}); } catch (e) { return ''; } }
  // ---------- who's ready for their call: the upcoming bookings, matched to who opened this page ----------
  function readyCard(st, mlab, url) {
    var bk = st.bookings;
    if (!bk) return '<div class="cardx"><h3>Who’s ready for their call</h3><div class="sub" style="margin:0">Loading your upcoming calls…</div></div>';
    var head = '<div class="cardx"><h3>Who’s ready for their call</h3><div class="sub">Your upcoming calls from Calendly, and whether each person opened this page and watched the video before the call.</div>';
    if (!bk.length) return head + '<div class="sub" style="margin:0">No upcoming calls for this page. Once someone books through Calendly, they show up here' + (st.calOn === false ? ' (connect Calendly under <b>Bookings &amp; reminders</b> first)' : '') + '.</div></div>';
    var vs = st.allViewers || st.viewers || [], byMail = {}, byName = {};
    vs.forEach(function (x) { if (x.email) byMail[String(x.email).toLowerCase()] = byMail[String(x.email).toLowerCase()] || x; var nn = normName(x.name); if (nn) byName[nn] = byName[nn] || x; });
    var rows = bk.map(function (b) {
      var v = (b.email && byMail[String(b.email).toLowerCase()]) || byName[normName(b.name)] || null;
      var p0 = v ? reachedPct(v.reached) : 0, lvl = !v ? 'no' : p0 >= 50 ? 'ok' : 'mid';
      return {b: b, v: v, p: p0, lvl: lvl};
    });
    var nOk = rows.filter(function (r) { return r.lvl === 'ok'; }).length, nMid = rows.filter(function (r) { return r.lvl === 'mid'; }).length, nNo = rows.length - nOk - nMid;
    var h = head + '<div class="rd-sum"><span class="rd-pill rd-ok"><i></i>' + nOk + ' ready</span><span class="rd-pill rd-mid"><i></i>' + nMid + ' started</span><span class="rd-pill rd-no"><i></i>' + nNo + (nNo === 1 ? ' hasn’t' : ' haven’t') + ' opened the page</span></div>';
    rows.forEach(function (r, i) {
      var b = r.b, v = r.v, t = Date.parse(b.start), d = new Date(t), hrs = (t - Date.now()) / 36e5;
      var day = hrs < 24 && d.getDate() === new Date().getDate() ? 'Today' : hrs < 48 && d.getDate() === new Date(Date.now() + 864e5).getDate() ? 'Tomorrow' : d.toLocaleDateString([], {weekday: 'short', day: 'numeric', month: 'short'});
      var tm = d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
      var nm = b.name || b.email || 'Someone', ini = esc(String(nm).split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase());
      var minis = v ? Object.keys(v.minis || {}).map(function (k) { return mlab[k] || k; }) : [];
      var badge = r.lvl === 'ok' ? '<span class="rd-badge ok">Ready · watched ' + r.p + '%</span>' : r.lvl === 'mid' ? '<span class="rd-badge mid">' + (v.played ? 'Watched ' + r.p + '%' : 'Opened, didn’t press play') + '</span>' : '<span class="rd-badge no">Hasn’t opened the page</span>';
      var info = v ? [n0(v.visits) > 1 ? n0(v.visits) + ' visits' : '', v.lastAt ? 'last seen ' + ago(v.lastAt) : '', minis.length ? 'opened: ' + minis.slice(0, 3).join(', ') + (minis.length > 3 ? '…' : '') : ''].filter(Boolean).join(' · ') : (b.email || '');
      var act = r.lvl === 'ok' ? '' : (b.email && url ? '<a class="btn" data-rdmail="' + i + '" href="' + esc(mailto(b, url)) + '">Send a nudge</a>' : '') + (url ? '<button type="button" class="btn" data-rdcopy="' + esc(url) + '">Copy page link</button>' : '');
      h += '<div class="rd"><div class="rd-when"><b>' + esc(day) + (hrs >= 0 && hrs < 2 ? '<span class="rd-soon">Soon</span>' : '') + '</b><small>' + esc(tm) + (b.eventName ? ' · ' + esc(b.eventName) : '') + '</small></div>' +
        '<div class="rd-who"><span class="av">' + ini + '</span><div><b>' + esc(nm) + '</b><small>' + esc(info) + '</small></div></div>' +
        '<div class="rd-st">' + badge + '<div class="rd-bar"><i style="width:' + (v ? Math.max(r.p, v.played ? 3 : 0) : 0) + '%"></i></div></div>' +
        '<div class="rd-act">' + act + '</div></div>';
    });
    return h + '</div>';
  }
  // from booking to client, for this page (all time)
  function funnelCard(st) {
    var bk = st.pageBookings, leads = st.leads;
    if (!bk || !leads) return '';
    var vs = st.allViewers || st.viewers || [], vMail = {}, vName = {}, lMail = {}, lName = {};
    vs.forEach(function (x) { if (x.email) vMail[String(x.email).toLowerCase()] = x; var nn = normName(x.name); if (nn) vName[nn] = vName[nn] || x; });
    leads.forEach(function (l) { if (l.email) lMail[String(l.email).toLowerCase()] = l; var nn = normName(l.name); if (nn) lName[nn] = lName[nn] || l; });
    var seen = {}, people = [];
    bk.forEach(function (b) { var k = String(b.email || b.name || '').toLowerCase(); if (!k || seen[k]) return; seen[k] = 1;
      people.push({v: (b.email && vMail[String(b.email).toLowerCase()]) || vName[normName(b.name)] || null, l: (b.email && lMail[String(b.email).toLowerCase()]) || lName[normName(b.name)] || null, past: Date.parse(b.start) < Date.now()}); });
    var opened = people.filter(function (x) { return x.v; }).length, half = people.filter(function (x) { return x.v && reachedPct(x.v.reached) >= 50; }).length;
    var showed = people.filter(function (x) { return x.l && x.l.showedUp; }).length, won = people.filter(function (x) { return x.l && /^won$/i.test(x.l.status || ''); });
    var rev = won.reduce(function (a, x) { return a + n0(x.l.revenue); }, 0);
    var steps = [['Booked a call', people.length], ['Opened the page', opened], ['Watched half or more', half], ['Showed up', showed], ['Became a client', won.length]], top = Math.max(1, steps[0][1]);
    return '<div class="cardx"><div class="row" style="align-items:flex-start"><div style="flex:1"><h3>From booking to client</h3><div class="sub">All time, for the people who booked a call with this page. Show-ups and clients come from your lead boards.</div></div>' +
      '<div style="flex:none;text-align:right"><div class="sub" style="margin:0">Revenue from these calls</div><b style="font:700 26px \'Inter Tight\',sans-serif;color:#3730B3">' + fmt(rev) + '</b></div></div>' +
      (people.length ? '<div class="fun">' + steps.map(function (s, i) { return '<div class="fs"><div class="fl"><span>' + s[0] + '</span><b>' + fmt(s[1]) + '</b></div><div class="ft"><i style="width:' + Math.max(1.5, s[1] / top * 100) + '%"></i></div><small>' + (i ? pct(s[1], steps[i - 1][1]) + '% of the step before' : '&nbsp;') + '</small></div>'; }).join('') + '</div>'
        : '<div class="sub" style="margin:0">Shows up once people book a call through Calendly.</div>') + '</div>';
  }
  function mailto(b, url) {
    var first = String(b.name || '').split(/\s+/)[0] || 'there', d = new Date(Date.parse(b.start));
    var when = d.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}) + ' at ' + d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'});
    var body = 'Hi ' + first + ',\n\nLooking forward to our call on ' + when + '.\n\nTo make the most of our time together, please watch the short video on your page before we talk:\n' + url + '\n\nSee you then!';
    return 'mailto:' + encodeURIComponent(b.email) + '?subject=' + encodeURIComponent('Before our call on ' + when) + '&body=' + encodeURIComponent(body);
  }
  function viewerRow(x, mlab) {
    var p0 = reachedPct(x.reached), heat = x.heat || {}, again = Object.keys(heat).some(function (k) { return heat[k] > 1; });
    var cells = ''; for (var i = 0; i < 20; i++) { var n = n0(heat['b' + i]), r = x.reached && x.reached['b' + i], o = n ? Math.min(1, 0.35 + 0.3 * (n - 1)) : r ? 0.28 : 0; cells += '<i style="' + (o ? 'background:rgba(55,48,179,' + o.toFixed(2) + ')' : '') + '" title="' + (i * 5) + '–' + (i * 5 + 5) + '%' + (n > 1 ? ': watched ' + n + ' times' : '') + '"></i>'; }
    var ini = x.name ? esc(x.name.split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase()) : '?';
    var minis = Object.keys(x.minis || {}).map(function (k) { return mlab[k] || k; });
    var meta = [SRC[x.src] || (x.src ? x.src.replace(/_/g, '.') : ''), {mobile: 'Phone', tablet: 'Tablet', desktop: 'Computer'}[x.dev] || '', (x.tz || '').replace(/_/g, ' ')].filter(Boolean).join(' · ');
    return '<div class="vw"><span class="av' + (x.name ? '' : ' anon') + '">' + ini + '</span><div class="vw-m"><div><b>' + (x.name ? esc(x.name) : 'Visitor') + '</b>' + (x.booking && when(x.booking) ? '<span class="tg">Call ' + esc(when(x.booking)) + '</span>' : '') +
      (n0(x.cta) ? '<span class="tg">Clicked a button</span>' : '') + (again ? '<span class="tg">Watched parts again</span>' : '') + '</div><small>' + esc(meta) + (n0(x.visits) > 1 ? ' · ' + n0(x.visits) + ' visits' : '') + ' · ' + ago(x.lastAt) +
      (minis.length ? ' · opened: ' + esc(minis.slice(0, 3).join(', ')) + (minis.length > 3 ? '…' : '') : '') + '</small></div><div class="vw-h"><div class="heat">' + cells + '</div><small>' + (x.played ? 'Watched ' + p0 + '% of the main video' : 'Didn’t press play') + '</small></div></div>';
  }

  var liveUnsub = null, liveTimer = null;
  function open(ctx) {
    css(); close();
    var ov = document.createElement('div'); ov.className = 'pst-ov'; ov.id = 'pstOv';
    ov.innerHTML = '<div class="pst-top"><button type="button" class="xbtn" data-x>← Back to the editor</button><h2>Analytics · ' + esc(ctx.name || 'Pre-call page') + '</h2><span class="sp"></span></div><div class="pst-body"><div class="pst" id="pstBox"></div></div>';
    document.body.appendChild(ov);
    var range = 30, vf = 'all', state = {};
    ov.addEventListener('click', function (e) {
      if (e.target.closest('[data-x]')) { close(); if (ctx.onClose) ctx.onClose(); return; }
      var r = e.target.closest('[data-r]'); if (r) { range = +r.dataset.r; paint(); return; }
      var v = e.target.closest('[data-vw]'); if (v) { vf = v.dataset.vw; paint(); return; }
      var a = e.target.closest('[data-at]'); if (a) { ctx.alerts.at = +a.dataset.at; ctx.onAlerts(ctx.alerts); paint(); }
      var cp = e.target.closest('[data-rdcopy]'); if (cp) { var u = cp.dataset.rdcopy; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy page link'; }, 1600); }, function () { cp.textContent = 'Couldn’t copy'; }); }
    });
    ov.addEventListener('change', function (e) { var k = e.target.dataset.al; if (!k) return; ctx.alerts[k] = e.target.checked; ctx.onAlerts(ctx.alerts); paint(); });
    var box = ov.querySelector('#pstBox');
    box.innerHTML = '<div style="padding:60px;text-align:center;color:#8A8E99">Loading…</div>';
    var db = ctx.db;
    Promise.all([
      db.collection('vslStats').doc(ctx.pageId).collection('days').where('workspaceId', '==', ctx.wsId).get().then(function (s) { return s.docs.map(function (d) { return d.data(); }); }).catch(function (e) { console.error(e); return []; }),
      db.collection('vslViewers').doc(ctx.pageId).collection('v').orderBy('lastAt', 'desc').limit(80).get().then(function (s) { return s.docs.map(function (d) { return d.data(); }); }).catch(function (e) { console.error(e); return []; })
    ]).then(function (r) { state.days = r[0]; state.viewers = r[1]; paint(); live(); loadLeads(); loadBookings(); });
    // the upcoming calls for this page (Calendly bookings), for "Who's ready for their call"
    function loadBookings() {
      Promise.all([
        db.collection('callBookings').where('wsId', '==', ctx.wsId).get().then(function (s) { return s.docs.map(function (d) { return d.data(); }); }).catch(function () { return []; }),
        db.doc('workspaces/' + ctx.wsId + '/callSettings/main').get().then(function (d) { return d.exists ? d.data() : {}; }).catch(function () { return {}; }),
        db.doc('workspaces/' + ctx.wsId + '/callSettings/calendly').get().then(function (d) { return d.exists; }).catch(function () { return null; })
      ]).then(function (r) {
        var set = r[1] || {}, ep = set.eventPages || {};
        var pageOf = function (b) { return b.pageId || ep[b.eventType] || ep[b.eventTypeUri] || ep[b.eventUri] || ep[b.event] || set.defaultPageId || ''; };
        state.calOn = r[2];
        state.pageBookings = r[0].filter(function (b) { var pg = pageOf(b); return !/cancel/i.test(b.status || '') && (!pg || pg === ctx.pageId); });
        state.bookings = r[0].filter(function (b) { var pg = pageOf(b); return b.status === 'scheduled' && Date.parse(b.start) > Date.now() - 3600e3 && (!pg || pg === ctx.pageId); })
          .sort(function (a, b) { return Date.parse(a.start) - Date.parse(b.start); }).slice(0, 25);
        if (document.getElementById('pstOv')) paint();
      });
    }
    // for "Does watching make a difference?": everyone who opened the page with a name, and the leads on your lead boards
    function loadLeads() {
      Promise.all([
        db.collection('vslViewers').doc(ctx.pageId).collection('v').orderBy('lastAt', 'desc').limit(500).get().then(function (s) { return s.docs.map(function (d) { return d.data(); }); }).catch(function () { return state.viewers || []; }),
        db.collection('workspaces').doc(ctx.wsId).collection('boards').get().then(function (bs) {
          return Promise.all(bs.docs.map(function (b) { return b.ref.collection('leads').get().then(function (s) { return s.docs.map(function (d) { var x = d.data(); x.__path = d.ref.path; return x; }); }).catch(function () { return []; }); }));
        }).then(function (all) { return [].concat.apply([], all).filter(function (l) { return !l.deleted; }); }).catch(function () { return []; })
      ]).then(function (r) { state.allViewers = r[0]; state.leads = r[1]; if (document.getElementById('pstOv')) paint(); });
    }

    function paint() {
      var days = state.days || [], viewers = state.viewers || [], A = ctx.alerts || {};
      var inR = days.filter(function (d) { return d.day >= dayAgo(range); }), T = sum(inR), ALL = sum(days);
      var series = []; for (var i = range - 1; i >= 0; i--) { var k = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); var d = inR.filter(function (x) { return x.day === k; })[0] || {}; series.push({k: k, v: n0(d.visitors), c: n0(d.cta)}); }
      var maxV = Math.max.apply(null, [1].concat(series.map(function (s) { return s.v; })));
      var base = Math.max(n0(T.w.b0), T.plays, 1), ret = []; for (var j = 0; j < 20; j++) ret.push(Math.min(100, n0(T.w['b' + j]) / base * 100));
      var avg = T.plays ? Math.round(ret.reduce(function (a, x) { return a + x; }, 0) / 20) : 0;
      var W = 1000, H = 190, path = ret.map(function (y, i) { return (i ? 'L' : 'M') + (i / 19 * W).toFixed(1) + ' ' + (H - y / 100 * H).toFixed(1); }).join(' ');
      var drop = -1, dv = 0; for (var q = 1; q < 20; q++) { var x = ret[q - 1] - ret[q]; if (x > dv) { dv = x; drop = q; } }
      var known = viewers.filter(function (x) { return x.name; });
      var h = '<div class="row"><span class="liveb"><i></i><span id="pstLive">0</span> watching right now</span><span style="flex:1"></span><div class="seg">' + [7, 30, 90].map(function (n) { return '<button type="button" data-r="' + n + '" class="' + (range === n ? 'on' : '') + '">' + n + ' days</button>'; }).join('') + '</div></div>';
      if (!ctx.live && !days.length) h += '<div class="note">This page isn’t live yet. Turn it on and put the link in your booking confirmation: visitors show up here within seconds.</div>';
      h += '<div class="kpis"><div class="kpi"><small>Visitors</small><b>' + fmt(T.visitors) + '</b><span>' + fmt(T.views) + ' page views</span></div>' +
        '<div class="kpi"><small>Pressed play</small><b>' + pct(T.plays, T.views) + '%</b><span>' + fmt(T.plays) + ' plays</span></div>' +
        '<div class="kpi"><small>Watched on average</small><b>' + avg + '%</b><span>of the main video</span></div>' +
        '<div class="kpi"><small>Finished the video</small><b>' + Math.round(ret[19]) + '%</b><span>of people who pressed play</span></div>' +
        '<div class="kpi"><small>Clicked a button</small><b>' + pct(T.cta, T.visitors) + '%</b><span>' + fmt(T.cta) + ' clicks</span></div>' +
        '<div class="kpi"><small>Smaller videos opened</small><b>' + fmt(Object.keys(T.minis).reduce(function (a, k) { return a + T.minis[k]; }, 0)) + '</b><span>questions and client stories</span></div></div>';
      h += readyCard(state, ALL.mlab, ctx.url || '');
      h += '<div class="cardx"><div class="row" style="align-items:flex-start"><div style="flex:1"><h3>Visitors per day</h3><div class="sub">Unique visitors, and how many clicked a button.</div></div><div class="legend"><span><i style="background:#3730B3"></i>Visitors</span><span><i style="background:#8C87E6"></i>Clicks</span></div></div>' +
        '<div class="chart">' + series.map(function (s) { return '<div class="c" title="' + s.k + ': ' + s.v + ' visitors, ' + s.c + ' clicks"><i style="height:' + (s.v / maxV * 100) + '%"></i><em style="height:' + (s.c / maxV * 100) + '%"></em></div>'; }).join('') + '</div>' +
        '<div class="chart-x"><span>' + series[0].k.slice(5) + '</span><span>' + series[Math.floor(series.length / 2)].k.slice(5) + '</span><span>Today</span></div></div>';
      h += '<div class="cardx"><h3>Audience retention · main video</h3><div class="sub">Of the people who pressed play, how many were still watching at each point.' + (drop > 0 && T.plays >= 10 ? ' The biggest drop is around <b>' + drop * 5 + '%</b> of the video.' : '') + ' Works with YouTube, Vimeo and video files.</div>' +
        '<svg viewBox="0 0 ' + W + ' ' + (H + 24) + '" style="width:100%;height:auto;display:block" preserveAspectRatio="none"><defs><linearGradient id="pstG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3730B3" stop-opacity=".22"/><stop offset="1" stop-color="#3730B3" stop-opacity="0"/></linearGradient></defs>' +
        [0, 25, 50, 75, 100].map(function (y) { return '<line x1="0" x2="' + W + '" y1="' + (H - y / 100 * H) + '" y2="' + (H - y / 100 * H) + '" stroke="currentColor" stroke-opacity=".08"/>'; }).join('') +
        (T.plays ? '<path d="' + path + ' L' + W + ' ' + H + ' L0 ' + H + 'Z" fill="url(#pstG)"/><path d="' + path + '" fill="none" stroke="#3730B3" stroke-width="3" vector-effect="non-scaling-stroke"/>' : '') +
        '<text x="0" y="' + (H + 18) + '" font-size="12" fill="currentColor" opacity=".5">Start</text><text x="' + W + '" y="' + (H + 18) + '" font-size="12" fill="currentColor" opacity=".5" text-anchor="end">End</text></svg>' + (T.plays ? '' : '<div class="sub" style="margin:0">Shows up once people press play.</div>') + '</div>';
      h += '<div class="four"><div class="cardx"><h3>Where they come from</h3><div class="sub">The booking confirmation, a reminder email, or a link.</div>' + bars(T.src, function (k) { return SRC[k] || k.replace(/_/g, '.'); }) + '</div>' +
        '<div class="cardx"><h3>Devices</h3><div class="sub">What they watched on.</div>' + bars(T.dev, function (k) { return {mobile: 'Phone', tablet: 'Tablet', desktop: 'Computer'}[k] || k; }) + '</div>' +
        '<div class="cardx"><h3>Locations</h3><div class="sub">From their time zone.</div>' + bars(T.tz, function (k) { return k.split('/').pop().replace(/_/g, ' '); }) + '</div>' +
        '<div class="cardx"><h3>Smaller videos</h3><div class="sub">Which question and client videos they opened.</div>' + bars(T.minis, function (k) { return ALL.mlab[k] || k; }) + '</div></div>';
      h += funnelCard(state);
      h += compareCard(state.allViewers || viewers, state.leads);
      h += '<div class="cardx"><div class="row" style="align-items:flex-start"><div style="flex:1"><h3>Who watched</h3><div class="sub">The latest ' + viewers.length + ' visitors. When someone comes from their booking, you see their name and the time of their call. Darker parts were watched more than once.</div></div>' +
        '<div class="seg"><button type="button" data-vw="all" class="' + (vf === 'all' ? 'on' : '') + '">Everyone</button><button type="button" data-vw="known" class="' + (vf === 'known' ? 'on' : '') + '">With a name (' + known.length + ')</button></div></div>' +
        ((vf === 'known' ? known : viewers).slice(0, 60).map(function (x) { return viewerRow(x, ALL.mlab); }).join('') || '<div class="sub" style="margin:0">Nobody yet.</div>') + '</div>';
      h += '<div class="cardx"><h3>Alerts</h3><div class="sub">An email to you when someone who booked watches your main video. At most once a day per person.</div>' +
        '<label class="chk"><input type="checkbox" data-al="watch"' + (A.watch !== false ? ' checked' : '') + '><span>Email me when someone who booked watches<small>Great to know before the call: did they watch, and which parts did they watch again?</small></span></label>' +
        (A.watch !== false ? '<div style="margin-top:12px"><div class="sub" style="margin:0 0 6px;font-weight:600;color:inherit">Send it when they</div><div class="seg">' + [[0, 'Start the video'], [25, 'Watch 25%'], [50, 'Watch half'], [90, 'Watch it all']].map(function (o) { return '<button type="button" data-at="' + o[0] + '" class="' + ((A.at == null ? 25 : +A.at) === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div></div>' : '') + '</div>';
      box.innerHTML = h; paintLive();
    }
    var liveS = {};
    function paintLive() { var el = document.getElementById('pstLive'); if (el) el.textContent = Object.keys(liveS).filter(function (k) { return Date.now() - liveS[k] < 75000; }).length; }
    function live() {
      liveUnsub = db.doc('vslLive/' + ctx.pageId).onSnapshot(function (d) { liveS = (d.exists && d.data().s) || {}; paintLive(); }, function () {});
      liveTimer = setInterval(paintLive, 10000);
    }
  }
  function close() {
    if (liveUnsub) { liveUnsub(); liveUnsub = null; } clearInterval(liveTimer);
    var o = document.getElementById('pstOv'); if (o) o.remove();
  }
  window.PageStats = {open: open, close: close};
})();

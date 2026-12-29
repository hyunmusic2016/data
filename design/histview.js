// 변경 기록을 시트로 보기 (구글시트 '버전 기록'처럼): 기록 하나를 고르면 그때의 출석부 전체를 그려서 보여 주고 바뀐 칸을 초록으로 표시.
// ① 원래 창: HistView.update(o) — 위 띠(날짜·사람·바뀐 칸 ∧ ∨)와 보이는 iframe(attendance.html?sheetfor=1&histv=1)
// ② iframe 창: 저장소를 '읽기만' 하고, 변경 기록(cellLog)을 거꾸로 되짚어 그 시점의 출결·수납·수업 변경·휴원으로 바꿔서 출석부가 스스로 그리게 함
// 안전: iframe 창은 localStorage 쓰기와 서버 쓰기를 모두 막음 → 지금 출석부는 절대 바뀌지 않음
(function () {
  var IN = window !== window.top && /[?&]histv=1/.test(location.search);
  var FONT = "'Paperlogy', 'Paperlogy 4 Regular', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  var dayOf = function (e) { return (e.rid === '_mk' || e.rid === '_ml') ? (/^(\d+)-/.exec(e.k || '') || [])[1] : (/(\d+)$/.exec(e.k || '') || [])[1]; };
  var ridOf = function (e) { return (e.rid === '_mk' || e.rid === '_ml') ? String(e.k || '').replace(/^\d+-/, '').replace(/^\d+-(?=[DX]\d)/, '') : String(e.rid || ''); };

  // ───────── ② 그때 모습을 그리는 창 ─────────
  if (IN) {
    var HV = null, comp = null, SP = Storage.prototype, get0 = SP.getItem, set0 = SP.setItem, del0 = SP.removeItem, C = {};
    var ok = function (st, k) { return st !== window.localStorage || /^sb-/.test(k); };   // 로그인 열쇠(sb-)만 쓸 수 있음
    SP.setItem = function (k, v) { if (ok(this, k)) set0.call(this, k, v); };
    SP.removeItem = function (k) { if (ok(this, k)) del0.call(this, k); };
    SP.clear = function () {};
    var f0 = window.fetch;
    window.fetch = function (u, o) {
      var m = String((o && o.method) || (u && u.method) || 'GET').toUpperCase(), s = String((u && u.url) || u);
      if (m !== 'GET' && m !== 'HEAD' && s.indexOf('/rest/v1/') >= 0 && !/\/rpc\/(is_owner|login_email)\b/.test(s)) return Promise.resolve(new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }));
      return f0.apply(window, arguments);
    };
    var P = function (s, d) { try { var v = JSON.parse(s || ''); return v == null ? d : v; } catch (e) { return d; } };
    var rewind = {
      'academy.attCells': function (raw) {
        var A = P(raw, {});
        HV.log.forEach(function (e) {   // 최근 것부터 거꾸로: 바꾸기 전 값으로
          if (e.k === 'EV' || !/^\d{4}-\d{2}$/.test(e.ym || '') || e.a === '[object Object]') return;
          var m = /^([DX]\d+)/.exec(ridOf(e)); if (!m) return;
          var y = A[e.ym] = A[e.ym] || {}, s = y[m[1]] = y[m[1]] || {}, r = s[e.rid] = s[e.rid] || {};
          if (e.a === '' || e.a == null || e.a === 'false') delete r[e.k]; else r[e.k] = e.a === 'true' ? true : e.a;
          if (!Object.keys(r).length) delete s[e.rid];
        });
        return JSON.stringify(A);
      },
      'academy.payments': function (raw) { return JSON.stringify(P(raw, []).filter(function (x) { return x && !(x.at > HV.t2); }).map(function (x) { if (!x.refund || !(x.refund.at > HV.t2)) return x; var y = Object.assign({}, x); delete y.refund; return y; })); },
      'academy.monthClose': function (raw) { var A = P(raw, {}); Object.keys(A).forEach(function (k) { if (A[k] && A[k].at > HV.t2) delete A[k]; }); return JSON.stringify(A); }
    };
    ['academy.lessonChanges', 'academy.statusChanges', 'academy.writeOffs'].forEach(function (k) { rewind[k] = function (raw) { return JSON.stringify(P(raw, []).filter(function (x) { return x && !(x.at > HV.t2); })); }; });
    SP.getItem = function (k) {
      var v = get0.call(this, k); if (!HV || this !== window.localStorage || !rewind[k] || v == null) return v;
      var c = C[k]; if (c && c.raw === v && c.hv === HV) return c.out;
      var out; try { out = rewind[k](v); } catch (e) { out = v; }
      C[k] = { raw: v, hv: HV, out: out }; return out;
    };
    document.documentElement.classList.add('hvw');
    var css = document.createElement('style');
    css.textContent = 'html.hvw,html.hvw body{overscroll-behavior:none}html.hvw header,html.hvw .noprint,html.hvw [role=tablist],html.hvw [role=dialog],html.hvw .pnote,html.hvw .cgrip,html.hvw .hpt,html.hvw #acUser,html.hvw #acToast,html.hvw .appver{display:none!important}'
      + 'html.hvw .shellmain{padding:0!important;gap:0!important}html.hvw .shellsec{border:none!important;border-radius:0!important;box-shadow:none!important}html.hvw button,html.hvw .qname{cursor:default!important}'
      + 'html.hvw button[data-cell].hvc{background:#BDEBC8!important;box-shadow:inset 0 0 0 2px #3FAE63!important}html.hvw button[data-cell].hvn{box-shadow:inset 0 0 0 3px #1E8E46!important}html.hvw .hvr{background:#E6F6EA!important}'
      + 'html.hvw .arow>*:not(.hvc):not(.hvp):not(:has(.hvc)),html.hvw .phead>*,html.hvw .hbar,html.hvw .grp>*:not(.arow):not(:has(.hvc,.hvp)){filter:grayscale(1)}' /* 바뀐 것만 색, 나머지는 회색톤 */
      + '@media (max-width:760px){html.hvw .hbar{display:none!important}html.hvw .phead>span:nth-of-type(3),html.hvw .arow>span:first-child{position:sticky!important;left:0;z-index:3;background-color:#FFFFFF}html.hvw .arow>span.hvr:first-child{background-color:#E6F6EA!important}}'
      + '#hvTip{position:fixed;z-index:99;padding:7px 11px;border-radius:10px;background:#17201C;color:#FFFFFF;font:600 13px ' + FONT + ';white-space:nowrap;pointer-events:none;box-shadow:0 8px 22px rgba(23,32,28,.28)}#hvTip s{color:#AEB7B2;font-weight:500}#hvTip i{font-style:normal;color:#8FE0A8}';
    (document.head || document.documentElement).appendChild(css);
    ['click', 'mousedown', 'mouseup', 'dblclick', 'contextmenu', 'pointerdown', 'pointerup', 'touchend'].forEach(function (t) { window.addEventListener(t, function (e) { e.stopPropagation(); if (e.cancelable && t !== 'touchend' && t.indexOf('pointer') < 0) e.preventDefault(); }, true); });
    window.addEventListener('keydown', function (e) { e.stopPropagation(); e.preventDefault(); try { window.parent.HistView.key(e.key); } catch (x) {} }, true);
    var tip = null, now = -1, over = null;
    var find = function (c) {
      var L = ((comp && comp._rowSids) || []).map(String), R = L.indexOf(c.rid);
      if (R < 0) { var b = (/^[DX]\d+(#\d+)?/.exec(c.rid) || [])[0]; if (b) R = L.findIndex(function (x) { return (/^[DX]\d+(#\d+)?/.exec(x) || [])[0] === b; }); }
      return R < 0 ? null : document.querySelector('button[data-cell="' + R + '-' + c.d + '"]');
    };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    var place = function () {
      var c = HV && HV.cells[over != null ? over : now], b = c && find(c);
      if (!b) { if (tip) tip.style.display = 'none'; return; }
      if (!tip) { tip = document.createElement('div'); tip.id = 'hvTip'; document.body.appendChild(tip); }
      tip.innerHTML = esc(c.name) + ' ' + HV.mon + '/' + c.d + '&nbsp; ' + c.ch.map(function (x) { return '<s>' + esc(x[0]) + '</s> → <i>' + esc(x[1]) + '</i>'; }).join(' · ');
      tip.style.display = 'block'; var r = b.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = (r.top - h - 7 > 4 ? r.top - h - 7 : r.bottom + 7) + 'px';
    };
    var mark = function () {
      if (!HV) return; document.querySelectorAll('.hvc,.hvn,.hvr,.hvp').forEach(function (x) { x.classList.remove('hvc', 'hvn', 'hvr', 'hvp'); });
      HV.cells.forEach(function (c, i) { var b = find(c); if (!b) return; b.classList.add('hvc'); if (i === now) b.classList.add('hvn'); var a = b.closest('.arow') || b.parentElement; if (a && a.firstElementChild) a.firstElementChild.classList.add('hvr'); });
      if (HV.names.length) document.querySelectorAll('.arow > span:first-child').forEach(function (s) { var t = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), n; while ((n = t.nextNode())) { var v = n.nodeValue.trim(); if (v) { if (HV.names.indexOf(v) >= 0) s.classList.add('hvr', 'hvp'); break; } } });
      place();
    };
    var mt = null; new MutationObserver(function (L) { if (L.every(function (m) { return m.target === document.body || (tip && tip.contains(m.target)); })) return; clearTimeout(mt); mt = setTimeout(mark, 30); }).observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('scroll', place, true); window.addEventListener('resize', place);
    window.addEventListener('mouseover', function (e) { var b = e.target.closest && e.target.closest('button.hvc'); var i = b && HV ? HV.cells.findIndex(function (c) { return find(c) === b; }) : -1; over = i >= 0 ? i : null; place(); }, true);
    window.HistView = {
      IN: true, mount: function (c) { comp = c; },
      hide: function (name) { return !!(HV && HV.hide.indexOf(name) >= 0); },
      had: function (name) { return !!HV && P(get0.call(window.localStorage, 'academy.statusChanges'), []).some(function (e) { return e && e.name === name; }); },   // 그 뒤에 휴원·퇴원한 원생 (그때는 재원)
      ready: function () { return !!(comp && window.academy && window.academy.data && comp.dbMode()); },
      set: function (js) {
        HV = JSON.parse(js); now = -1; over = null; var c = comp.cellsState(); comp._snap = null; comp._acRaw = null; comp._acStr = null;
        comp.setState({ ev: c.ev, evByMonth: c.evByMonth, mkTimes: c.mkTimes, mkLinks: c.mkLinks, shared: comp.readShared(), statusList: comp.readStatus() });
        mark();
      },
      step: function (i) {
        now = i; mark(); var c = HV && HV.cells[i], b = c && find(c);
        if (!b && HV) b = document.querySelector('.arow > .hvr');
        if (b) b.scrollIntoView({ block: 'center', inline: 'center' }); place(); return !!b;
      }
    };
    return;
  }

  // ───────── ① 원래 창 ─────────
  var box = null, fr = null, src = '', cur = null, sent = '', step = 0, O = null, tm = null;
  var mob = function () { return document.documentElement.classList.contains('mob'); };
  function close() { clearInterval(tm); tm = null; if (box) box.remove(); box = fr = cur = null; src = sent = ''; }
  function payload(o) {
    var v = o.v, by = {}, cells = [], names = [];
    v.list.forEach(function (e) {
      if (e.k === 'EV') { if (names.indexOf(e.name) < 0) names.push(e.name); return; }
      var d = dayOf(e), rid = ridOf(e); if (!d) return; var key = rid + '|' + d, c = by[key];
      if (!c) { c = by[key] = { rid: rid, d: +d, name: o.nameOf(e), ks: {} }; cells.push(c); }
      var q = c.ks[e.rid + e.k]; if (!q) c.ks[e.rid + e.k] = [e.k, e.a, e.b, e.rid]; else q[2] = e.b;
    });
    cells = cells.map(function (c) { c.ch = Object.keys(c.ks).map(function (k) { return c.ks[k]; }).filter(function (q) { return q[1] !== q[2]; }).map(function (q) { return o.what(q); }); delete c.ks; return c; }).filter(function (c) { return c.ch.length; });
    var after = o.log.filter(function (e) { return e.at > v.end; }).sort(function (a, b) { return b.at - a.at; });
    var nx = after.filter(function (e) { return e.k === 'EV'; }).map(function (e) { return e.at; }).pop() || Infinity;   // 수업 변경·휴원 기록은 서버 시각이라 조금 늦음 → 1분 여유 (다음 변경 전까지만)
    return { t: v.end, t2: Math.min(v.end + 60000, nx - 1), mon: +v.ym.slice(5), log: after.map(function (e) { return { rid: e.rid, k: e.k, a: e.a, ym: e.ym }; }), cells: cells, names: names,
      hide: after.filter(function (e) { return e.k === 'EV' && /^신규 등록/.test(e.b || ''); }).map(function (e) { return e.name; }) };
  }
  function push() {
    if (!fr || !O) return; var w = fr.contentWindow, H = null; try { if (w.location.href.indexOf(src) < 0) return; H = w.HistView; } catch (e) {} if (!H || !H.ready || !H.ready()) return;
    var key = O.v.id + '|' + O.v.end + '|' + O.log.length; if (sent === key) return;
    cur = payload(O); H.set(JSON.stringify(cur)); sent = key; step = 0; fr.style.opacity = '1'; box.querySelector('[data-hv-load]').style.display = 'none'; go(0); setTimeout(function () { if (sent === key) go(step); }, 250);
  }
  function go(i) {
    var n = cur ? cur.cells.length : 0; step = n ? (i + n) % n : 0;
    box.querySelector('[data-hv-n]').innerHTML = n ? '바뀐 칸 <b style="font-weight:600;color:#1E8E46">' + (step + 1) + '</b> / ' + n : cur && cur.names.length ? '원생 정보 변경' : '';
    box.querySelectorAll('[data-hv-s]').forEach(function (b) { b.style.visibility = n > 1 ? 'visible' : 'hidden'; });
    try { fr.contentWindow.HistView.step(n ? step : -1); } catch (e) {}
  }
  function build(m) {
    var bt = 'height: 34px; border-radius: 10px; border: 1px solid #DDE2DF; background: #FFFFFF; color: #3A4450; font-family: inherit; font-weight: 600; cursor: pointer; white-space: nowrap; flex: none';
    box = document.createElement('div'); box.id = 'histView'; box.className = 'noprint noexp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '그때 출석부'); box.setAttribute('data-nodrag', '1');
    box.style.cssText = 'position: fixed !important; inset: 0 !important; z-index: ' + (m ? 1003 : 1001) + ' !important; transform: none !important; margin: 0 !important; width: 100% !important; max-width: none !important; height: 100% !important; max-height: none !important; border-radius: 0 !important; padding: 0 !important; display: flex; flex-direction: column; background: #F3F5F4; font-family: ' + FONT + '; color: #17201C';
    box.innerHTML = '<div style="flex: none; display: flex; flex-wrap: ' + (m ? 'wrap' : 'nowrap') + '; align-items: center; gap: 8px ' + (m ? 7 : 12) + 'px; min-height: 52px; padding: ' + (m ? '8px 10px' : '0 14px') + '; box-sizing: border-box; background: #FFFFFF; border-bottom: 1px solid #DDE2DF">'
      + '<button type="button" data-hv-x aria-label="닫기" title="돌아가기" style="' + bt + '; width: 34px; font-size: 17px">‹</button>'
      + '<span data-hv-t style="font-size: ' + (m ? 15 : 17) + 'px; font-weight: 600; white-space: nowrap"></span><span data-hv-w style="font-size: 13px; color: #5E6873; white-space: nowrap"></span>'
      + '<span style="flex: 1 1 0"></span><span data-hv-n style="font-size: 13px; color: #3A4450; white-space: nowrap"></span>'
      + '<button type="button" data-hv-s="-1" aria-label="앞 칸" style="' + bt + '; width: 34px; font-size: 14px">∧</button><button type="button" data-hv-s="1" aria-label="다음 칸" style="' + bt + '; width: 34px; font-size: 14px">∨</button>'
      + (m ? '' : '<button type="button" data-hv-g style="' + bt + '; padding: 0 12px; font-size: 13px">지금 출석부에서 보기</button>') + '</div>'
      + '<div style="position: relative; flex: 1; min-height: 0; ' + (m ? '' : 'margin-right: 380px') + '"><iframe title="그때 출석부" style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: #FFFFFF; opacity: 0"></iframe><div data-hv-load style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; color: #8A949E">그때 출석부를 그리는 중…</div></div>';
    document.body.appendChild(box); fr = box.querySelector('iframe');
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-hv-x]')) { O.onClose(); return; }
      var s = e.target.closest('[data-hv-s]'); if (s) { go(step + +s.getAttribute('data-hv-s')); return; }
      if (e.target.closest('[data-hv-g]')) O.onLive();
    });
  }
  window.HistView = {
    // o = { v: 고른 기록, ti, ym, log: 변경 기록 모두, nameOf(e), what([k, a, b, rid]) → [전, 후], onClose, onLive }
    update: function (o) {
      if (!o || !o.v) { close(); return; } O = o; if (!box) build(mob());
      var d = new Date(o.v.start), p2 = function (n) { return String(n).padStart(2, '0'); };
      box.querySelector('[data-hv-t]').textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + '일월화수목금토'[d.getDay()] + ') ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + (mob() ? '' : ' 출석부'); if (o.v.none) box.querySelector('[data-hv-t]').textContent = o.v.none;
      box.querySelector('[data-hv-w]').textContent = mob() ? '' : o.v.none ? '기록 없음 · 보기 전용' : String(o.v.who || '').replace(/ · (되돌리기|다시 하기)$/, '') + ' 수정 · 보기 전용';
      var s = 'attendance.html?sheetfor=1&histv=1&teacher=' + o.ti + '&ym=' + o.ym + '&key=histv';
      if (s !== src) { src = s; sent = ''; fr.style.opacity = '0'; box.querySelector('[data-hv-load]').style.display = 'flex'; try { fr.contentWindow.location.replace(s); } catch (e) { fr.src = s; } }   /* replace: 휴대폰 '뒤로' 기록이 안 쌓이게 */
      clearInterval(tm); tm = setInterval(push, 200); push();
    },
    key: function (k) { if (!box) return; if (k === 'Escape') O.onClose(); else if (k === 'ArrowDown') go(step + 1); else if (k === 'ArrowUp') go(step - 1); },
    isOpen: function () { return !!box; }, close: close
  };
  window.addEventListener('keydown', function (e) { if (!box || /^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || '')) return; if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); window.HistView.key(e.key); } }, true);
})();

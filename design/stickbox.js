// 드럼스틱 보관함 (설정 › 수업 › 드럼스틱 보관함). settings.html의 #stickHost 안을 이 파일이 그림.
// 저장 'academy.stickBox' {slots: [[이름…] × 9], printed: 마지막 인쇄 때 slots JSON} / app_settings 'stickBox' (db.js)
// 표 크기는 가로 20.8cm × 세로 15.2cm 고정 (절대 바꾸지 않음)
(function () {
  var N = 9, CIR = '①②③④⑤⑥⑦⑧⑨', KEY = 'academy.stickBox';
  var past = [], fut = [], drag = null, host = null;
  var FONT = [3, 4, 5, 6, 7, 8].map(function (w) { return "@font-face{font-family:'Paperlogy';font-weight:" + w + "00;src:url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-" + w + ['', '', '', 'Light', 'Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold'][w] + ".woff2') format('woff2')}"; }).join('') || "@font-face{font-family:'Paperlogy';font-weight:400;src:url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2') format('woff2')}@font-face{font-family:'Paperlogy';font-weight:600;src:url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-6SemiBold.woff2') format('woff2')}";
  var CARD_CSS = '.sbcard{width:var(--cw,20.8cm);height:var(--ch,15.2cm);flex:none;box-sizing:border-box;background:#fff;padding:0;display:flex;flex-direction:column;font-family:Paperlogy,sans-serif;color:#111}' +
    '.sbframe{flex:1;box-sizing:border-box;border:3px solid #222;padding:.35cm;display:flex;flex-direction:column;min-height:0}' +
    '.sbgrid{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);border:1.5px solid #222;min-height:0}' +
    '.sbslot{border:1px solid #222;display:flex;flex-direction:column;min-height:0;min-width:0}' +
    '.sbnum{flex:none;border-bottom:1px solid #222;display:flex;align-items:center;justify-content:center;padding:.06cm 0;line-height:1.2;font-size:var(--nsz,17px);font-weight:var(--nwt,600)}' +
    '.sbnames{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;min-height:0}' +
    '.sbnm{font-size:var(--msz,22px);font-weight:var(--mwt,600);line-height:var(--mlh,1.25);letter-spacing:var(--mls,0);padding:1px 10px;border-radius:8px;white-space:nowrap}' +
    '.sbnote{flex:none;text-align:center;font-size:var(--tsz,15px);font-weight:var(--twt,400);padding-top:.25cm;letter-spacing:var(--tls,.3px);line-height:1.3;white-space:pre-wrap}';
  var CSS = CARD_CSS +
    '#stickHost .sbwrap{display:flex;gap:16px;align-items:flex-start;flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}#stickHost .sbwrap>:first-child{margin-left:auto}#stickHost .sbwrap>:last-child{margin-right:auto}' +
    '#stickHost .sbleft{display:flex;flex-direction:column;gap:10px}' +
    '#stickHost .sbbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px;color:#5E6873}' +
    '#stickHost .sbbar b{color:#17201C;font-weight:600}' +
    '#stickHost .sbchg{font-size:12px;font-weight:600;padding:3px 8px;border-radius:7px;background:#FFF4E0;color:#9A5B00}' +
    '#stickHost .sbok{font-size:12px;font-weight:600;padding:3px 8px;border-radius:7px;background:#E6F6F6;color:#007E82}' +
    '#stickHost .sbbtn{height:36px;padding:0 14px;border-radius:11px;border:1px solid #DDE2DF;background:#fff;font:600 13px Paperlogy,sans-serif;color:#3A4450;cursor:pointer;display:inline-flex;align-items:center;gap:6px}' +
    '#stickHost .sbbtn.pri{background:#00A6AB;border-color:#00A6AB;color:#fff}#stickHost .sbbtn:disabled{opacity:.45;cursor:default}' +
    '#stickHost .sbcard{box-shadow:0 2px 6px rgba(0,0,0,.08),0 12px 30px rgba(0,0,0,.08)}' +
    '#stickHost .sbslot.over .sbnames{background:#E6F6F6}' +
    '#stickHost .sbnm{cursor:grab;position:relative;user-select:none}#stickHost .sbnm:hover{background:#F1F4F2}' +
    '#stickHost .sbnm .sbx{display:none;position:absolute;right:-14px;top:50%;transform:translateY(-50%);width:20px;height:20px;border-radius:50%;border:0;background:#E5484D;color:#fff;font-size:12px;cursor:pointer;line-height:20px;padding:0}' +
    '#stickHost .sbnm:hover .sbx{display:block}' +
    '#stickHost .sbnm.bad{color:#B4332B;text-decoration:line-through;text-decoration-thickness:2px}' +
    '#stickHost .sbnm.soft{color:#B7791F}' +
    '#stickHost .sbnm .sbtag{position:absolute;top:-6px;right:-34px;font-size:10px;font-weight:600;background:#FCEBEA;color:#B4332B;border-radius:5px;padding:1px 5px;text-decoration:none;display:inline-block;letter-spacing:0;line-height:1.3}' +
    '#stickHost .sbnm.soft .sbtag{background:#FFF4E0;color:#9A5B00}' +
    '#stickHost .sbnm.dragging{opacity:.35}#stickHost .sbempty{font-size:13px;color:#C2C9C5}' +
    '#stickHost .sbright{width:220px;flex:none;display:flex;flex-direction:column;gap:12px}' +
    '#stickHost .sbbox{background:#fff;border:1px solid #E3E8E5;border-radius:18px;padding:16px}' +
    '#stickHost .sbbox h3{margin:0 0 12px;font-size:16px;font-weight:600;display:flex;align-items:center;gap:8px}' +
    '#stickHost .sbbox h3 small{font-size:12px;font-weight:600;color:#fff;background:#00A6AB;border-radius:999px;padding:1px 8px}' +
    '#stickHost .sbbox p{margin:0 0 10px;font-size:12.5px;color:#8A949E}' +
    '#stickHost .sbpool{display:flex;flex-direction:column;gap:4px}' +
    '#stickHost .sbpi{display:flex;align-items:center;gap:6px;height:32px;padding:0 10px;border-radius:9px;border:1px solid #E1E6E3;background:#fff;cursor:grab;font-size:13px;font-weight:600;user-select:none}' +
    '#stickHost .sbpi:hover{border-color:#00A6AB;background:#F2FBFB}#stickHost .sbpi .g{color:#AEB7B2;font-size:13px}' +
    '#stickHost .sbpi .t{margin-left:auto;font-size:12px;font-weight:400;color:#8A949E}' +
    '#stickHost .sbpi.placed{opacity:.5;cursor:default}#stickHost .sbpi.placed .t{color:#00A6AB;font-weight:600}' +
    '#stickHost .sbwi{display:flex;align-items:center;gap:8px;font-size:13px;padding:8px 10px;border-radius:10px;background:#FCEBEA;color:#7A1F18;margin-bottom:6px}' +
    '#stickHost .sbwi.soft{background:#FFF4E0;color:#7A4A00}' +
    '#stickHost .sbwi button{margin-left:auto;height:26px;padding:0 10px;border-radius:8px;border:0;background:#C8323C;color:#fff;font:600 12px Paperlogy,sans-serif;cursor:pointer}' +
    '#stickHost .sbwi.soft button{background:#B7791F}' +
    '#stickHost .sbst{display:grid;grid-template-columns:auto auto 112px auto 1fr;gap:8px 8px;align-items:center;font-size:13px;color:#5E6873}#stickHost .sbst .l{font-size:12px;color:#8A949E;white-space:nowrap}#stickHost .sbst-col{width:380px}#stickHost .sbst b{font-weight:600;color:#3A4450}' +
    '#stickHost .sbst input,#stickHost .sbst select{height:34px;box-sizing:border-box;border:1px solid #D5DBD8;border-radius:9px;background:#FAFBFA;font:400 14px Paperlogy,sans-serif;color:#17201C;padding:0 8px;min-width:0;width:100%}' +
    '#stickHost .sbst .full{grid-column:2 / 6}#stickHost .sbst .u{display:flex;align-items:center;gap:4px}#stickHost .sbst .u input{width:76px;flex:none}#stickHost .sbst .u i{font-style:normal;font-size:12px;color:#8A949E}' +
    '#stickHost .sbnone{font-size:13px;color:#8A949E;padding:6px 2px}';

  function jp(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  var DEF = { cw: 20.8, ch: 15.2, nsz: 17, nwt: 600, msz: 22, mwt: 600, mls: 0, mlh: 1.25, tsz: 15, twt: 400, tls: 0.3, note: '· 보관함 사용을 원하시면 원장 선생님께 문의 바랍니다 ·' };
  function sty(d) { return Object.assign({}, DEF, (d && d.style) || {}); }
  function vars(st) { return '--cw:' + st.cw + 'cm;--ch:' + st.ch + 'cm;--nsz:' + st.nsz + 'px;--nwt:' + st.nwt + ';--msz:' + st.msz + 'px;--mwt:' + st.mwt + ';--mls:' + st.mls + 'px;--mlh:' + st.mlh + ';--tsz:' + st.tsz + 'px;--twt:' + st.twt + ';--tls:' + st.tls + 'px'; }
  function data() { var d = jp(KEY, {}) || {}; var sl = Array.isArray(d.slots) ? d.slots : []; var out = []; for (var i = 0; i < N; i++) out.push((sl[i] || []).slice()); return { slots: out, printed: d.printed || '', style: d.style || {}, styleDef: d.styleDef || null }; }
  function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function setSlots(sl) { var d = data(); past.push(JSON.stringify(d.slots)); if (past.length > 50) past.shift(); fut = []; d.slots = sl; write(d); draw(); }
  function where(sl, n) { for (var i = 0; i < N; i++) if (sl[i].indexOf(n) >= 0) return i; return -1; }

  // 원생 정보: 수강생대장 자료(A.data) + 수업 변경(드럼스틱) + 휴원·퇴원 기록
  function students() {
    var A = window.academy, list = (A && A.data && A.data.students) || [];
    if (!list.length) { var c = jp('academy.cache', null); list = (c && c.data && c.data.students) || []; }
    var ch = jp('academy.lessonChanges', []) || [], st = jp('academy.statusChanges', []) || [], td = today();
    return list.map(function (r) {
      var stick = !!((r.extra || {}).stickBox);
      ch.filter(function (c) { return c && c.name === r.name && !(+c.line > 1) && c.stick !== undefined && (!c.from || c.from <= td); }).sort(function (a, b) { return (a.at || 0) - (b.at || 0); }).forEach(function (c) { stick = !!c.stick; });
      var last = null; st.forEach(function (e) { if (e && e.name === r.name && (!last || (e.at || 0) >= (last.at || 0))) last = e; });
      var stat = last && last.kind === 'rest' ? 'rest' : last && last.kind === 'out' ? 'out' : 'act';
      var nw = A && A.data && A.nowOf ? A.nowOf(r.name) : null;   // 지금 강사·요일
      return { name: r.name, stick: stick, stat: stat, teacher: nw ? nw.teacher : r.teacher || '', day: nw ? A.stuAt(r.name).day || '' : r.day || '' };
    });
  }

  function draw() {
    if (!host || !document.body.contains(host)) return;
    var d = data(), ST = sty(d), sl = d.slots, S = students(), by = {}; S.forEach(function (s) { by[s.name] = s; });
    var users = S.filter(function (s) { return s.stick && s.stat !== 'out'; });
    var issue = function (n) { var s = by[n]; if (!s) return ['bad', '원생 없음']; if (s.stat === 'out') return ['bad', '퇴원']; if (!s.stick) return ['bad', '사용 안 함']; return null; };
    var changed = d.printed !== JSON.stringify(sl), nChg = 0;
    if (changed) { var p0 = []; try { p0 = JSON.parse(d.printed || '[]'); } catch (e) {} var a = {}, b = {}; p0.forEach(function (L, i) { (L || []).forEach(function (n) { a[n] = i; }); }); sl.forEach(function (L, i) { L.forEach(function (n) { b[n] = i; }); }); Object.keys(Object.assign({}, a, b)).forEach(function (n) { if (a[n] !== b[n]) nChg++; }); if (!nChg) nChg = 1; }
    var h = '<style>' + CSS + '</style><div class="sbwrap"><div class="sbleft">' +
      '<div class="sbcard" id="sbCard" style="' + vars(ST) + '"><div class="sbframe"><div class="sbgrid">';
    sl.forEach(function (L, i) {
      h += '<div class="sbslot" data-i="' + i + '"><div class="sbnum">' + CIR[i] + '</div><div class="sbnames">';
      if (!L.length) h += '<span class="sbempty">빈 칸</span>';
      L.forEach(function (n) { var is = issue(n); h += '<div class="sbnm' + (is ? ' ' + is[0] : '') + '" draggable="true" data-n="' + esc(n) + '">' + esc(n) + (is ? '<span class="sbtag">' + is[1] + '</span>' : '') + '<button type="button" class="sbx" title="빼기" data-x="' + esc(n) + '">×</button></div>'; });
      h += '</div></div>';
    });
    h += '</div><div class="sbnote" id="sbNote">' + esc(ST.note) + '</div></div></div>' +
      '</div>';
    // 오른쪽
    h += '<div class="sbright">';
    var warns = []; sl.forEach(function (L, i) { L.forEach(function (n) { var is = issue(n); if (is) warns.push([n, i, is]); }); });
    if (warns.length) { h += '<div class="sbbox"><h3>정리할 사람</h3>'; warns.forEach(function (w) { h += '<div class="sbwi' + (w[2][0] === 'soft' ? ' soft' : '') + '"><b>' + esc(w[0]) + '</b> ' + w[2][1] + ' · ' + CIR[w[1]] + '번<button type="button" data-x="' + esc(w[0]) + '">빼기</button></div>'; }); h += '</div>'; }
    h += '<div class="sbbox"><h3>보관함 사용 원생 <small>' + users.length + '</small></h3><div class="sbpool">';
    if (!users.length) h += '<div class="sbnone">' + (S.length ? '보관함을 쓰는 재원생이 없어요' : '원생 정보를 불러오는 중이에요') + '</div>';
    var posOf = function (n) { var w = where(sl, n); return w < 0 ? [99, 0] : [w, sl[w].indexOf(n)]; };
    users.slice().sort(function (a, b) { var pa = posOf(a.name), pb = posOf(b.name); return pa[0] - pb[0] || pa[1] - pb[1] || a.name.localeCompare(b.name, 'ko'); }).forEach(function (u, k, arr) {
      var w = where(sl, u.name);
      if (w < 0 && k > 0 && where(sl, arr[k - 1].name) >= 0) h += '<div class="sbnone">칸에 아직 없는 원생</div>';
      h +='<div class="sbpi' + (w >= 0 ? ' placed' : '') + '"' + (w >= 0 ? '' : ' draggable="true"') + ' data-n="' + esc(u.name) + '"><span class="g">⋮⋮</span>' + esc(u.name) + '<span class="t">' + (w >= 0 ? CIR[w] + '번' : esc([u.teacher, u.day].filter(Boolean).join(' · '))) + (u.stat === 'rest' ? ' <b style="font-weight:600;color:#B7791F">휴원</b>' : '') + '</span></div>';
    });
    h += '</div></div></div>';
    var wsel = function (k) { return '<select data-st="' + k + '" aria-label="굵기">' + [[300, '가늘게'], [400, '보통'], [500, '조금 굵게'], [600, '굵게'], [700, '더 굵게'], [800, '아주 굵게']].map(function (o) { return '<option value="' + o[0] + '"' + (+ST[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    var num = function (k, u, mn, mx, stp) { return '<span class="u"><input type="number" min="' + mn + '" max="' + mx + '" step="' + stp + '" data-st="' + k + '" value="' + ST[k] + '" aria-label="' + k + '"><i>' + u + '</i></span>'; };
    var sz = function (k) { return num(k, 'px', 8, 60, 1); };
    h += '<div class="sbright sbst-col"><div class="sbbox"><h3>표 크기</h3><div class="sbst">' +
      '<span></span><span class="l">가로</span>' + num('cw', 'cm', 5, 40, 0.1) + '<span class="l">세로</span>' + num('ch', 'cm', 5, 40, 0.1) +
      '</div><h3 style="margin-top:18px;padding-top:16px;border-top:1px solid #EEF1F0">글자</h3><div class="sbst">' +
      '<b>번호</b><span class="l">크기</span>' + sz('nsz') + '<span class="l">굵기</span>' + wsel('nwt') +
      '<b>이름</b><span class="l">크기</span>' + sz('msz') + '<span class="l">굵기</span>' + wsel('mwt') +
      '<span></span><span class="l">자간</span>' + num('mls', 'px', -5, 20, 0.5) + '<span class="l">행간</span>' + num('mlh', '배', 0.8, 3, 0.05) +
      '<b>아래 글</b><span class="l">크기</span>' + sz('tsz') + '<span class="l">굵기</span>' + wsel('twt') +
      '<span></span><span class="l">자간</span>' + num('tls', 'px', -5, 20, 0.5) + '<span></span><span></span>' +
      '<span></span><input class="full" type="text" data-st="note" value="' + esc(ST.note) + '" aria-label="아래 글" data-noclear>' +
      '<span></span><span class="full" style="display:flex;gap:6px"><button type="button" class="sbbtn" data-reset="1" style="flex:1;height:32px;justify-content:center">기본으로</button><button type="button" class="sbbtn" data-setdef="1" style="flex:1;height:32px;justify-content:center">기본으로 저장</button></span></div></div></div>';
    h += '</div>';
    // 칸 안·칸 사이로 옮긴 이름이 미끄러지듯 제자리로 (FLIP, 0.22초, 동작 줄이기면 없음)
    var old = {}; host.querySelectorAll('.sbnm[data-n]').forEach(function (e) { var r = e.getBoundingClientRect(); old[e.getAttribute('data-n')] = [r.left, r.top]; });
    host.innerHTML = h;
    if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) host.querySelectorAll('.sbnm[data-n]').forEach(function (e) {
      var o = old[e.getAttribute('data-n')]; if (!o) return; var r = e.getBoundingClientRect(), dx = o[0] - r.left, dy = o[1] - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      e.style.transition = 'none'; e.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; e.style.zIndex = '2';
      requestAnimationFrame(function () { requestAnimationFrame(function () { e.style.transition = 'transform .22s cubic-bezier(.2,.8,.3,1)'; e.style.transform = ''; setTimeout(function () { e.style.transition = ''; e.style.zIndex = ''; }, 260); }); });
    });
  }

  var dragEl = null, ghost = null;
  function flipMove(fn) {
    var els = [].slice.call(host.querySelectorAll('.sbnm[data-n]')), old = els.map(function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top]; });
    fn();
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    els.forEach(function (e, k) {
      if (!e.isConnected) return; var r = e.getBoundingClientRect(), dx = old[k][0] - r.left, dy = old[k][1] - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      e.style.transition = 'none'; e.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      e.getBoundingClientRect(); e.style.transition = 'transform .18s cubic-bezier(.2,.8,.3,1)'; e.style.transform = '';
    });
  }
  function onDragStart(e) {
    var t = e.target.closest && e.target.closest('[data-n][draggable="true"]'); if (!t) return;
    drag = t.getAttribute('data-n'); dragEl = t.classList.contains('sbnm') ? t : null; ghost = null;
    try { e.dataTransfer.setData('text/plain', drag); e.dataTransfer.effectAllowed = 'move'; } catch (x) {}
    setTimeout(function () { t.classList.add('dragging'); }, 0);
  }
  // 끄는 동안 놓일 자리로 바로 옮겨 보여 줌 (다른 이름은 미끄러지듯 비켜 줌)
  function onDragOver(e) {
    var s = e.target.closest && e.target.closest('.sbslot'); if (!s || drag == null) return; e.preventDefault();
    host.querySelectorAll('.sbslot.over').forEach(function (x) { if (x !== s) x.classList.remove('over'); }); s.classList.add('over');
    var box = s.querySelector('.sbnames');
    var node = dragEl; if (!node) { if (!ghost) { ghost = document.createElement('div'); ghost.className = 'sbnm dragging'; ghost.setAttribute('data-n', drag); ghost.textContent = drag; } node = ghost; }
    var kids = [].slice.call(box.querySelectorAll('.sbnm')).filter(function (k) { return k !== node; }), pos = kids.length;
    for (var k = 0; k < kids.length; k++) { var r = kids[k].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { pos = k; break; } }
    var ref = kids[pos] || null;
    if (node.parentNode === box && (node.nextElementSibling === ref || (!ref && !node.nextElementSibling))) return;
    flipMove(function () { var em = box.querySelector('.sbempty'); if (em) em.style.display = 'none'; box.insertBefore(node, ref); });
  }
  function onDrop(e) {
    var s = e.target.closest && e.target.closest('.sbslot'); host.querySelectorAll('.sbslot.over').forEach(function (x) { x.classList.remove('over'); });
    if (!s || drag == null) return; e.preventDefault();
    var i = +s.getAttribute('data-i'), sl = data().slots, n = drag; drag = null; dragEl = null; ghost = null;
    var names = [].slice.call(s.querySelectorAll('.sbnm[data-n]')).map(function (k) { return k.getAttribute('data-n'); }).filter(function (x, q, a) { return a.indexOf(x) === q; });
    if (names.indexOf(n) < 0) names.push(n);
    for (var q = 0; q < N; q++) if (q !== i) sl[q] = sl[q].filter(function (x) { return x !== n; });
    sl[i] = names;
    setSlots(sl);
  }
  function onStyle(e) {
    var t = e.target; if (!t || !t.getAttribute || !t.hasAttribute('data-st')) return;
    var k = t.getAttribute('data-st'), d = data(), st = Object.assign({}, d.style);
    if (k === 'note') st.note = t.value; else { var v = parseFloat(t.value); if (isNaN(v)) return; if (k === 'cw' || k === 'ch') { if (!(v >= 5)) return; v = Math.min(40, Math.round(v * 10) / 10); } else if (/sz$/.test(k)) { if (!(v > 0)) return; v = Math.max(8, Math.min(60, Math.round(v))); } else if (/wt$/.test(k)) v = parseInt(v, 10); st[k] = v; }
    d.style = st; if (e.type === 'change') write(d);
    var c = document.getElementById('sbCard'), S2 = sty(d); if (c) c.setAttribute('style', vars(S2));
    var n = document.getElementById('sbNote'); if (n) n.textContent = S2.note;
  }
  function onClick(e) {
    if (e.target.closest('[data-reset]')) { var d0 = data(); d0.style = d0.styleDef ? JSON.parse(JSON.stringify(d0.styleDef)) : {}; write(d0); draw(); return; }
    var sd = e.target.closest('[data-setdef]'); if (sd) { var d1 = data(); d1.styleDef = sty(d1); write(d1); sd.textContent = '저장했어요'; setTimeout(function () { draw(); }, 1200); return; }
    var x = e.target.closest && e.target.closest('[data-x]');
    if (x) { var n = x.getAttribute('data-x'), sl = data().slots, w = where(sl, n); if (w >= 0) { sl[w] = sl[w].filter(function (y) { return y !== n; }); setSlots(sl); } return; }
    if (e.target.closest('[data-undo]')) { undo(); return; }
    if (e.target.closest('[data-print]')) { doPrint(); return; }
  }
  function undo() { if (!past.length) return; var d = data(); fut.push(JSON.stringify(d.slots)); d.slots = JSON.parse(past.pop()); write(d); draw(); }
  function redo() { if (!fut.length) return; var d = data(); past.push(JSON.stringify(d.slots)); d.slots = JSON.parse(fut.pop()); write(d); draw(); }
  function doPrint() {
    var d = data(), S3 = sty(d), h = '<div class="sbcard" style="' + vars(S3) + '"><div class="sbframe"><div class="sbgrid">';
    d.slots.forEach(function (L, i) { h += '<div class="sbslot"><div class="sbnum">' + CIR[i] + '</div><div class="sbnames">' + L.map(function (n) { return '<div class="sbnm">' + esc(n) + '</div>'; }).join('') + '</div></div>'; });
    h += '</div><div class="sbnote">' + esc(S3.note) + '</div></div></div>';
    var w = window.open('', '_blank'); if (!w) { alert('팝업이 막혀 있어요. 이 사이트의 팝업을 허용해 주세요.'); return; }
    w.document.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>드럼스틱 보관함</title><style>' + FONT + CARD_CSS +
      '@page{size:A4 landscape;margin:0}html,body{margin:0;height:100%}body{display:flex;align-items:center;justify-content:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sbcard{outline:none}</style></head><body>' + h +
      '<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){window.print();},200);});window.onafterprint=function(){window.close();};<\/script></body></html>');
    w.document.close();
    d.printed = JSON.stringify(d.slots); write(d); draw();
  }

  function mount() {
    var h = document.getElementById('stickHost');
    if (!h || h === host) return;
    host = h;
    host.addEventListener('dragstart', onDragStart); host.addEventListener('dragover', onDragOver); host.addEventListener('drop', onDrop);
    host.addEventListener('dragend', function () { drag = null; dragEl = null; ghost = null; draw(); }); host.addEventListener('click', onClick); host.addEventListener('input', onStyle); host.addEventListener('change', onStyle);
    draw();
  }
  document.addEventListener('keydown', function (e) {
    if (!host || !document.body.contains(host)) return;
    var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); undo(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y' || (e.shiftKey && (e.key === 'z' || e.key === 'Z')))) { e.preventDefault(); redo(); }
  });
  // 치는 중(글자 크기·아래 글 칸)에는 다시 그리기를 미룸
  var lateT = 0; function autoDraw() { clearTimeout(lateT); if (window.academy && window.academy.holding && window.academy.holding()) { lateT = setTimeout(autoDraw, 700); return; } draw(); }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === 'academy.lessonChanges' || e.key === 'academy.statusChanges' || e.key === 'academy.cache') autoDraw(); });
  document.addEventListener('academy:data', autoDraw);
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  window.StickBox = { draw: draw, print: doPrint };
})();

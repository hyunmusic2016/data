// 드럼스틱 보관함 (설정 › 수업 › 드럼스틱 보관함). settings.html의 #stickHost 안을 이 파일이 그림.
// 저장 'academy.stickBox' {slots: [[이름…] × 9], printed: 마지막 인쇄 때 slots JSON} / app_settings 'stickBox' (db.js)
// 표 크기는 가로 20.8cm × 세로 15.2cm 고정 (절대 바꾸지 않음)
(function () {
  var N = 9, CIR = '①②③④⑤⑥⑦⑧⑨', KEY = 'academy.stickBox';
  var past = [], fut = [], drag = null, host = null;
  var FONT = "@font-face{font-family:'Paperlogy';font-weight:400;src:url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2') format('woff2')}@font-face{font-family:'Paperlogy';font-weight:600;src:url('https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-6SemiBold.woff2') format('woff2')}";
  var CARD_CSS = '.sbcard{width:20.8cm;height:15.2cm;flex:none;box-sizing:border-box;background:#fff;padding:.55cm .55cm .35cm;display:flex;flex-direction:column;font-family:Paperlogy,sans-serif;color:#111}' +
    '.sbframe{flex:1;border:1.5px solid #222;padding:.35cm;display:flex;flex-direction:column;min-height:0}' +
    '.sbgrid{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);border:1.5px solid #222;min-height:0}' +
    '.sbslot{border:1px solid #222;display:flex;flex-direction:column;min-height:0;min-width:0}' +
    '.sbnum{height:.75cm;flex:none;border-bottom:1px solid #222;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:600}' +
    '.sbnames{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;min-height:0}' +
    '.sbnm{font-size:22px;font-weight:600;line-height:1.25;padding:1px 10px;border-radius:8px;white-space:nowrap}' +
    '.sbnote{flex:none;text-align:center;font-size:15px;padding-top:.25cm;letter-spacing:.02em}';
  var CSS = CARD_CSS +
    '#stickHost .sbwrap{display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap}' +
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
    '#stickHost .sbnm .sbtag{position:absolute;top:-6px;right:-34px;font-size:10px;font-weight:600;background:#FCEBEA;color:#B4332B;border-radius:5px;padding:1px 5px;text-decoration:none;display:inline-block}' +
    '#stickHost .sbnm.soft .sbtag{background:#FFF4E0;color:#9A5B00}' +
    '#stickHost .sbnm.dragging{opacity:.35}#stickHost .sbempty{font-size:13px;color:#C2C9C5}' +
    '#stickHost .sbright{width:320px;flex:none;display:flex;flex-direction:column;gap:12px}' +
    '#stickHost .sbbox{background:#fff;border:1px solid #E3E8E5;border-radius:18px;padding:16px}' +
    '#stickHost .sbbox h3{margin:0 0 4px;font-size:16px;font-weight:600;display:flex;align-items:center;gap:8px}' +
    '#stickHost .sbbox h3 small{font-size:12px;font-weight:600;color:#fff;background:#00A6AB;border-radius:999px;padding:1px 8px}' +
    '#stickHost .sbbox p{margin:0 0 10px;font-size:12.5px;color:#8A949E}' +
    '#stickHost .sbpool{display:flex;flex-direction:column;gap:6px}' +
    '#stickHost .sbpi{display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;border-radius:11px;border:1px solid #E1E6E3;background:#fff;cursor:grab;font-size:15px;font-weight:600;user-select:none}' +
    '#stickHost .sbpi:hover{border-color:#00A6AB;background:#F2FBFB}#stickHost .sbpi .g{color:#AEB7B2;font-size:13px}' +
    '#stickHost .sbpi .t{margin-left:auto;font-size:12px;font-weight:400;color:#8A949E}' +
    '#stickHost .sbpi.placed{opacity:.5;cursor:default}#stickHost .sbpi.placed .t{color:#00A6AB;font-weight:600}' +
    '#stickHost .sbwi{display:flex;align-items:center;gap:8px;font-size:13px;padding:8px 10px;border-radius:10px;background:#FCEBEA;color:#7A1F18;margin-bottom:6px}' +
    '#stickHost .sbwi.soft{background:#FFF4E0;color:#7A4A00}' +
    '#stickHost .sbwi button{margin-left:auto;height:26px;padding:0 10px;border-radius:8px;border:0;background:#C8323C;color:#fff;font:600 12px Paperlogy,sans-serif;cursor:pointer}' +
    '#stickHost .sbwi.soft button{background:#B7791F}' +
    '#stickHost .sbnone{font-size:13px;color:#8A949E;padding:6px 2px}';

  function jp(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  function data() { var d = jp(KEY, {}) || {}; var sl = Array.isArray(d.slots) ? d.slots : []; var out = []; for (var i = 0; i < N; i++) out.push((sl[i] || []).slice()); return { slots: out, printed: d.printed || '' }; }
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
      ch.filter(function (c) { return c && c.name === r.name && c.stick !== undefined && (!c.from || c.from <= td); }).sort(function (a, b) { return (a.at || 0) - (b.at || 0); }).forEach(function (c) { stick = !!c.stick; });
      var last = null; st.forEach(function (e) { if (e && e.name === r.name && (!last || (e.at || 0) >= (last.at || 0))) last = e; });
      var stat = last && last.kind === 'rest' ? 'rest' : last && last.kind === 'out' ? 'out' : 'act';
      return { name: r.name, stick: stick, stat: stat, teacher: r.teacher || '', day: r.day || '' };
    });
  }

  function draw() {
    if (!host || !document.body.contains(host)) return;
    var d = data(), sl = d.slots, S = students(), by = {}; S.forEach(function (s) { by[s.name] = s; });
    var users = S.filter(function (s) { return s.stick && s.stat !== 'out'; });
    var issue = function (n) { var s = by[n]; if (!s) return ['bad', '원생 없음']; if (s.stat === 'out') return ['bad', '퇴원']; if (!s.stick) return ['bad', '사용 안 함']; return null; };
    var changed = d.printed !== JSON.stringify(sl), nChg = 0;
    if (changed) { var p0 = []; try { p0 = JSON.parse(d.printed || '[]'); } catch (e) {} var a = {}, b = {}; p0.forEach(function (L, i) { (L || []).forEach(function (n) { a[n] = i; }); }); sl.forEach(function (L, i) { L.forEach(function (n) { b[n] = i; }); }); Object.keys(Object.assign({}, a, b)).forEach(function (n) { if (a[n] !== b[n]) nChg++; }); if (!nChg) nChg = 1; }
    var h = '<style>' + CSS + '</style><div class="sbwrap"><div class="sbleft"><div class="sbbar"><span>실제 크기 <b>20.8 × 15.2 cm</b> · 오른쪽 이름을 끌어 칸에 넣기 · 칸 안에서 위아래로 끌어 순서 바꾸기</span>' +
      (changed ? '<span class="sbchg">' + (d.printed ? '마지막 인쇄 뒤 바뀜 ' + nChg : '아직 인쇄 안 함') + '</span>' : '<span class="sbok">인쇄한 것과 같음</span>') + '</div>' +
      '<div class="sbcard"><div class="sbframe"><div class="sbgrid">';
    sl.forEach(function (L, i) {
      h += '<div class="sbslot" data-i="' + i + '"><div class="sbnum">' + CIR[i] + '</div><div class="sbnames">';
      if (!L.length) h += '<span class="sbempty">빈 칸</span>';
      L.forEach(function (n) { var is = issue(n); h += '<div class="sbnm' + (is ? ' ' + is[0] : '') + '" draggable="true" data-n="' + esc(n) + '">' + esc(n) + (is ? '<span class="sbtag">' + is[1] + '</span>' : '') + '<button type="button" class="sbx" title="빼기" data-x="' + esc(n) + '">×</button></div>'; });
      h += '</div></div>';
    });
    h += '</div><div class="sbnote">· 보관함 사용을 원하시면 원장 선생님께 문의 바랍니다 ·</div></div></div>' +
      '<div style="display:flex;gap:8px"><button type="button" class="sbbtn" data-undo="1"' + (past.length ? '' : ' disabled') + '>↶ 되돌리기</button><span style="flex:1"></span><button type="button" class="sbbtn pri" data-print="1">인쇄 (실제 크기)</button></div></div>';
    // 오른쪽
    h += '<div class="sbright">';
    var warns = []; sl.forEach(function (L, i) { L.forEach(function (n) { var is = issue(n); if (is) warns.push([n, i, is]); }); });
    if (warns.length) { h += '<div class="sbbox"><h3>정리할 사람</h3><p>보관함에 남아 있는데 지금은 쓰지 않는 원생</p>'; warns.forEach(function (w) { h += '<div class="sbwi' + (w[2][0] === 'soft' ? ' soft' : '') + '"><b>' + esc(w[0]) + '</b> ' + w[2][1] + ' · ' + CIR[w[1]] + '번<button type="button" data-x="' + esc(w[0]) + '">빼기</button></div>'; }); h += '</div>'; }
    h += '<div class="sbbox"><h3>보관함 사용 원생 <small>' + users.length + '</small></h3><p>수강생대장에서 \'드럼스틱 보관함 = 사용\'인 재원생·휴원생. 끌어서 왼쪽 칸에 놓으세요.</p><div class="sbpool">';
    if (!users.length) h += '<div class="sbnone">' + (S.length ? '보관함을 쓰는 재원생이 없어요' : '원생 정보를 불러오는 중이에요') + '</div>';
    users.slice().sort(function (a, b) { return (where(sl, a.name) >= 0) - (where(sl, b.name) >= 0) || a.name.localeCompare(b.name, 'ko'); }).forEach(function (u) {
      var w = where(sl, u.name);
      h += '<div class="sbpi' + (w >= 0 ? ' placed' : '') + '"' + (w >= 0 ? '' : ' draggable="true"') + ' data-n="' + esc(u.name) + '"><span class="g">⋮⋮</span>' + esc(u.name) + '<span class="t">' + (w >= 0 ? CIR[w] + '번' : esc([u.teacher, u.day].filter(Boolean).join(' · '))) + (u.stat === 'rest' ? ' <b style="font-weight:600;color:#B7791F">휴원</b>' : '') + '</span></div>';
    });
    h += '</div></div></div></div>';
    host.innerHTML = h;
  }

  function onDragStart(e) { var t = e.target.closest && e.target.closest('[data-n][draggable="true"]'); if (!t) return; drag = t.getAttribute('data-n'); try { e.dataTransfer.setData('text/plain', drag); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} setTimeout(function () { t.classList.add('dragging'); }, 0); }
  function onDragOver(e) { var s = e.target.closest && e.target.closest('.sbslot'); if (!s || drag == null) return; e.preventDefault(); host.querySelectorAll('.sbslot.over').forEach(function (x) { if (x !== s) x.classList.remove('over'); }); s.classList.add('over'); }
  function onDrop(e) {
    var s = e.target.closest && e.target.closest('.sbslot'); host.querySelectorAll('.sbslot.over').forEach(function (x) { x.classList.remove('over'); });
    if (!s || drag == null) return; e.preventDefault();
    var i = +s.getAttribute('data-i'), sl = data().slots, n = drag; drag = null;
    var kids = [].slice.call(s.querySelectorAll('.sbnm')).filter(function (k) { return k.getAttribute('data-n') !== n; }), pos = kids.length;
    for (var k = 0; k < kids.length; k++) { var r = kids[k].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { pos = k; break; } }
    var names = kids.map(function (k) { return k.getAttribute('data-n'); }); names.splice(pos, 0, n);
    var w = where(sl, n); if (w >= 0) sl[w] = sl[w].filter(function (x) { return x !== n; });
    sl[i] = names;
    setSlots(sl);
  }
  function onClick(e) {
    var x = e.target.closest && e.target.closest('[data-x]');
    if (x) { var n = x.getAttribute('data-x'), sl = data().slots, w = where(sl, n); if (w >= 0) { sl[w] = sl[w].filter(function (y) { return y !== n; }); setSlots(sl); } return; }
    if (e.target.closest('[data-undo]')) { undo(); return; }
    if (e.target.closest('[data-print]')) { doPrint(); return; }
  }
  function undo() { if (!past.length) return; var d = data(); fut.push(JSON.stringify(d.slots)); d.slots = JSON.parse(past.pop()); write(d); draw(); }
  function redo() { if (!fut.length) return; var d = data(); past.push(JSON.stringify(d.slots)); d.slots = JSON.parse(fut.pop()); write(d); draw(); }
  function doPrint() {
    var d = data(), h = '<div class="sbcard"><div class="sbframe"><div class="sbgrid">';
    d.slots.forEach(function (L, i) { h += '<div class="sbslot"><div class="sbnum">' + CIR[i] + '</div><div class="sbnames">' + L.map(function (n) { return '<div class="sbnm">' + esc(n) + '</div>'; }).join('') + '</div></div>'; });
    h += '</div><div class="sbnote">· 보관함 사용을 원하시면 원장 선생님께 문의 바랍니다 ·</div></div></div>';
    var w = window.open('', '_blank'); if (!w) { alert('팝업이 막혀 있어요. 이 사이트의 팝업을 허용해 주세요.'); return; }
    w.document.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>드럼스틱 보관함</title><style>' + FONT + CARD_CSS +
      '@page{size:A4 landscape;margin:0}html,body{margin:0;height:100%}body{display:flex;align-items:center;justify-content:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sbcard{outline:1px dashed #bbb}</style></head><body>' + h +
      '<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){window.print();},200);});window.onafterprint=function(){window.close();};<\/script></body></html>');
    w.document.close();
    d.printed = JSON.stringify(d.slots); write(d); draw();
  }

  function mount() {
    var h = document.getElementById('stickHost');
    if (!h || h === host) return;
    host = h;
    host.addEventListener('dragstart', onDragStart); host.addEventListener('dragover', onDragOver); host.addEventListener('drop', onDrop);
    host.addEventListener('dragend', function () { drag = null; draw(); }); host.addEventListener('click', onClick);
    draw();
  }
  document.addEventListener('keydown', function (e) {
    if (!host || !document.body.contains(host)) return;
    var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); undo(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y' || (e.shiftKey && (e.key === 'z' || e.key === 'Z')))) { e.preventDefault(); redo(); }
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === 'academy.lessonChanges' || e.key === 'academy.statusChanges' || e.key === 'academy.cache') draw(); });
  document.addEventListener('academy:data', function () { draw(); });
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  window.StickBox = { draw: draw };
})();

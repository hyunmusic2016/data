// 공휴일 운영 안내 (설정 › 수업). settings.html #holnHost 안을 그림.
// 공휴일 목록 = 설정 휴일(window.HolList(Y), settings.html이 넣어 줌). 고른 것·시간 = 'academy.holNotice'(이 브라우저).
(function () {
  var KEY = 'academy.holNotice', W = '일월화수목금토', KN = ['휴무', '단축운영', '정상운영'], KT = [['', ''], ['13', '19'], ['13', '22']];
  var host = null, tab = 'p';
  var CSS = '#holnHost{font-family:Paperlogy,sans-serif;color:#1A1D21}' +
    '.hn-wrap{display:flex;gap:18px;align-items:flex-start}.hn-left{width:380px;flex:none}.hn-right{flex:1;min-width:0}' +
    '.hn-mon{font-size:13px;color:#8A949E;margin:14px 0 6px;font-weight:600}.hn-mon:first-child{margin-top:0}' +
    '.hn-hol{display:flex;align-items:center;gap:8px;border:1.5px solid #E2E6E4;border-radius:12px;padding:7px 10px;margin-bottom:6px;cursor:pointer;background:#fff}' +
    '.hn-hol.on{border-color:#00A6AB;background:#F2FBFB}.hn-hol input{width:18px;height:18px;accent-color:#00A6AB;margin:0}' +
    '.hn-hol .d{width:70px;font-size:14px}.hn-hol .n{flex:1;font-size:14px;font-weight:600}.hn-hol .ac{font-size:11px;color:#8A949E;font-weight:500}' +
    '.hn-kind{display:flex;gap:3px}.hn-kind button{border:0;border-radius:8px;height:26px;padding:0 8px;font:inherit;font-size:12px;background:#F2F3F7;color:#6B7280;cursor:pointer}' +
    '.hn-kind .k0.on{background:#E5484D;color:#fff}.hn-kind .k1.on{background:#7B5CF5;color:#fff}.hn-kind .k2.on{background:#12A9AE;color:#fff}' +
    '.hn-times{display:flex;gap:6px;margin:0 0 8px 36px;font-size:12px;color:#6B7280;align-items:center}' +
    '.hn-times input{width:46px;height:24px;border:1px solid #D5DAD8;border-radius:6px;text-align:center;font:inherit;font-size:12px}' +
    '.hn-tabs{display:flex;gap:6px;margin-bottom:12px;align-items:center}.hn-tabs button{height:36px;padding:0 16px;border-radius:10px;border:1.5px solid #E2E6E4;background:#fff;font:inherit;font-size:14px;cursor:pointer}' +
    '.hn-tabs button.on{background:#00A6AB;border-color:#00A6AB;color:#fff}.hn-tabs .go{margin-left:auto;background:#00A6AB;border-color:#00A6AB;color:#fff}' +
    '.hn-pre{white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.6;background:#FAFBFA;border:1px solid #E2E6E4;border-radius:12px;padding:16px;margin:0;max-height:620px;overflow:auto}' +
    '.hn-tip{text-align:center;font-size:12px;color:#8A949E;margin-top:10px}.hn-tip button{margin-left:8px;height:26px;padding:0 10px;border-radius:8px;border:1px solid #DDE2DF;background:#fff;font:inherit;font-size:12px;cursor:pointer}' +
    '#holnHost [contenteditable]{outline:none;border-radius:4px;cursor:text}#holnHost [contenteditable]:hover{box-shadow:0 0 0 1.5px #9ED9DB}#holnHost [contenteditable]:focus{box-shadow:0 0 0 2px #00A6AB;background:rgba(255,255,255,.6)}' +
    '.hn-empty{font-size:13px;color:#8A949E;padding:20px}';
  var PCSS = '.pwrap{display:flex;justify-content:center}' +
    '.poster{width:420px;height:594px;background:#fff;position:relative;box-shadow:0 4px 18px rgba(0,0,0,.12);flex:none;font-family:Paperlogy,sans-serif;color:#1A1D21}' +
    '.pin{position:absolute;inset:22px 18px 22px 18px;background:#F5F7F2;display:flex;flex-direction:column;align-items:center}' +
    '.pbar{width:100%;background:#EF5050;color:#fff;font-weight:800;font-size:28px;text-align:center;height:58px;display:flex;align-items:center;justify-content:center;gap:28px}' +
    '.pbar i{width:10px;height:10px;border-radius:50%;background:#F5F7F2;display:inline-block}' +
    '.py{font-weight:800;font-size:24px;margin-top:16px}.pm{font-weight:800;font-size:34px;line-height:1.1}' +
    '.cols{display:flex;gap:10px;width:90%;margin-top:14px;flex:1;justify-content:center}' +
    '.col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;min-width:0}' +
    '.box{width:var(--bw);aspect-ratio:1/1.02;background:#fff;border:1px solid #888;display:flex;flex-direction:column;align-items:center;justify-content:center}' +
    '.box b{font-size:var(--nf);font-weight:800;line-height:1;color:#EF5050}.box span{font-size:var(--wf);font-weight:800;color:#EF5050;margin-top:6%}' +
    '.pn{min-height:2.4em;display:flex;flex-direction:column;justify-content:center;white-space:nowrap;font-size:var(--tf);font-weight:800;color:#EF5050;text-align:center;line-height:1.15}.pn small{display:block;font-size:.65em}' +
    '.pt{min-height:2.6em;display:flex;flex-direction:column;justify-content:center;white-space:nowrap;font-size:var(--hf);font-weight:800;text-align:center;line-height:1.15}.pt small{display:block;font-size:.8em;margin-top:2px}' +
    '.c0{color:#EF5050}.c1{color:#7B5CF5}.c2{color:#12A9AE}.logo{margin:8px 0 12px;line-height:0}.logo img{height:22px}';
  var SZ = ['', '--bw:54%;--nf:118px;--wf:30px;--tf:36px;--hf:44px', '--bw:90%;--nf:96px;--wf:24px;--tf:26px;--hf:32px', '--bw:100%;--nf:68px;--wf:19px;--tf:20px;--hf:24px', '--bw:100%;--nf:50px;--wf:15px;--tf:16px;--hf:19px'];
  function rd() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function wr(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // 오늘부터 1년 안의 공휴일·학원 휴일 (설정 휴일과 같은 목록, 휴일 종류 = 기본 고르기)
  function hols() {
    if (!window.HolList) return [];
    var t = today(), Y = +t.slice(0, 4), lim = (Y + 1) + t.slice(4), out = [];
    [Y, Y + 1].forEach(function (y) { (window.HolList(y) || []).forEach(function (h) { if (h.date >= t && h.date <= lim) out.push(h); }); });
    return out;
  }
  function dt(s) { var d = new Date(s + 'T00:00:00'); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), w: W[d.getDay()] }; }
  function defK(h) { return h.kind === 'short' ? 1 : h.kind === 'normal' ? 2 : 0; }
  function items() {
    var S = rd(); return hols().filter(function (h) { return S[h.date]; }).map(function (h) {
      var o = S[h.date], t = dt(h.date); return { n: h.name, y: t.y, m: t.m, d: t.d, w: t.w, k: o.k, a: o.a, b: o.b };
    });
  }
  function edSig() { return JSON.stringify(items()); }
  function clean(h) { return String(h || '').replace(/<(?!\/?(br|small)\b)[^>]*>/gi, '').replace(/&nbsp;/g, ' '); }
  function poster(edit) {
    var h0 = poster0(); if (h0.indexOf('poster') < 0) return h0;
    var S = rd(), ed = S._ed && S._ed.sig === edSig() ? S._ed.m || {} : {}, d = document.createElement('div'); d.innerHTML = h0;
    d.querySelectorAll('.pbar span,.py,.pm,.box b,.box span,.pn,.pt').forEach(function (el, i) { el.setAttribute('data-e', i); if (ed[i] != null) el.innerHTML = clean(ed[i]); if (edit) { el.setAttribute('contenteditable', 'true'); el.setAttribute('spellcheck', 'false'); } });
    return d.innerHTML;
  }
  function poster0() {
    var it = items(); if (!it.length) return '<div class="hn-empty">왼쪽에서 공휴일을 골라 주세요.</div>';
    var ms = {}; it.forEach(function (o) { ms[o.y + '-' + o.m] = 1; }); var one = Object.keys(ms).length === 1;
    var nm = function (n) { return esc(n).replace(/ ?\((대체휴일|대체공휴일)\)/, '<small>($1)</small>'); };
    return '<div class="pwrap"><div class="poster"><div class="pin"><div class="pbar"><i></i><span>공휴일 운영시간 안내</span><i></i></div>' +
      (one ? '<div class="py">' + it[0].y + '</div><div class="pm">' + it[0].m + '월</div>' : '') +
      '<div class="cols" style="' + SZ[Math.min(it.length, 4)] + '">' + it.map(function (o) {
        return '<div class="col">' + (one ? '' : '<div class="py" style="font-size:16px;margin:0">' + o.y + '</div><div class="pm" style="font-size:22px">' + o.m + '월</div>') +
          '<div class="box"><b>' + o.d + '</b><span>' + o.w + '요일</span></div><div class="pn">' + (it.length === 1 ? nm(o.n).replace(/^([^<]*)/, '· $1 ·') : nm(o.n)) + '</div>' +
          '<div class="pt c' + o.k + '">' + (o.k ? o.a + '시 ~' + (it.length < 2 ? ' ' : '<br>') + o.b + '시<small>' + KN[o.k] + '</small>' : '휴무') + '</div></div>';
      }).join('') + '</div><div class="logo"><img src="' + new URL('logo.webp', location.href).href + '" alt="현 music ACADEMY"></div></div></div></div>';
  }
  function tm(o, sp) { return o.k ? o.a + ':00' + (sp ? ' ~ ' : '~') + o.b + ':00' : '휴무'; }
  function kakao() {
    var it = items(); if (!it.length) return ''; var ms = []; it.forEach(function (o) { if (ms.indexOf(o.m + '월') < 0) ms.push(o.m + '월'); });
    return '[' + ms.join('·') + ' 공휴일 운영시간 안내]\n\n안녕하세요! 현실용음악학원 입니다.\n\n\n' + it.map(function (o, i) {
      return (i + 1) + '. ' + o.n + '\n  -날짜 : ' + o.m + '월 ' + o.d + '일 ' + o.w + '요일\n  *운영시간 : ' + tm(o);
    }).join('\n\n\n') + '\n\n\n * 기존과 같이 수업과 연습실 사용이 가능하며, 수업일정은 강사님과 조율 가능합니다.\n\n\n\n*문의 : 032-506-1073\n** 채팅으로도 문의 가능합니다.\n***원장님 및 강사님이 상시 수업중이라 답변이 늦어 질 수 있습니다. 확인 후 빨리 답변 드리겠습니다!';
  }
  function home() {
    var it = items(); if (!it.length) return '';
    return it.map(function (o) { return '- ' + o.n.replace(/[()]/g, '').replace(/\s+/g, ' ') + ' -\n\n날짜 : ' + o.y + '년 ' + o.m + '월 ' + o.d + '일 ' + o.w + '요일\n\n운영시간 : ' + tm(o, 1); }).join('\n\n\n\n\n\n\n') +
      '\n\n\n\n\n\n*\n\n수업일정은 강사님과 조율 가능합니다.';
  }
  function draw() {
    if (!host || !document.body.contains(host)) return;
    var S = rd(), L = hols(), h = '', pm = '';
    L.forEach(function (x) {
      var t = dt(x.date), k = t.y + '년 ' + t.m + '월', o = S[x.date];
      if (k !== pm) { h += '<div class="hn-mon">' + k + '</div>'; pm = k; }
      h += '<label class="hn-hol' + (o ? ' on' : '') + '"><input type="checkbox" data-s="' + x.date + '"' + (o ? ' checked' : '') + '><span class="d">' + t.m + '/' + t.d + ' (' + t.w + ')</span><span class="n">' + esc(x.name) + (x.kr ? '' : ' <span class="ac">학원</span>') + '</span>' +
        '<span class="hn-kind">' + KN.map(function (z, i) { return '<button type="button" class="k' + i + (o && o.k === i ? ' on' : '') + '" data-s="' + x.date + '" data-k="' + i + '">' + z.replace('운영', '') + '</button>'; }).join('') + '</span></label>';
      if (o && o.k > 0) h += '<div class="hn-times">운영시간 <input id="hn_a_' + x.date + '" data-noclear="1" data-s="' + x.date + '" data-f="a" value="' + esc(o.a) + '">시 ~ <input id="hn_b_' + x.date + '" data-noclear="1" data-s="' + x.date + '" data-f="b" value="' + esc(o.b) + '">시</div>';
    });
    if (!L.length) h = '<div class="hn-empty">앞으로 1년 안에 공휴일이 없어요.</div>';
    var body = tab === 'p' ? poster(1) + '<div class="hn-tip">게시물 글자를 눌러 바로 고칠 수 있어요 (Enter = 줄바꿈). ' + (rd()._ed && rd()._ed.sig === edSig() && Object.keys(rd()._ed.m || {}).length ? '<button type="button" data-reset="1">고친 글 원래대로</button>' : '') + '</div>' : '<pre class="hn-pre" id="hnTxt">' + esc(tab === 'k' ? kakao() : home()) + '</pre>';
    host.innerHTML = '<style>' + CSS + PCSS + '</style><div class="hn-wrap"><div class="hn-left">' + h + '</div><div class="hn-right"><div class="hn-tabs" role="tablist" aria-label="안내 종류">' +
      [['p', '학원 게시물 (A4)'], ['k', '카카오 알림톡'], ['h', '홈페이지']].map(function (x) { return '<button type="button" role="tab" aria-selected="' + (tab === x[0]) + '" class="' + (tab === x[0] ? 'on' : '') + '" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
      '<button type="button" class="go" data-go="1">' + (tab === 'p' ? '인쇄 (A4)' : '복사하기') + '</button></div>' + body + '</div></div>';
  }
  function doPrint() {
    var w = window.open('', '_blank'); if (!w) { alert('팝업이 막혀 있어요. 이 사이트의 팝업을 허용해 주세요.'); return; }
    var font = ''; document.querySelectorAll('style').forEach(function (s) { if (/Paperlogy/.test(s.textContent) && /@font-face/.test(s.textContent)) font += s.textContent; });
    w.document.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>공휴일 운영시간 안내</title><style>' + font + PCSS +
      '@page{size:A4 portrait;margin:0}html,body{margin:0}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pwrap{display:block}.poster{box-shadow:none;zoom:1.8897}</style></head><body>' + poster() +
      '<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){window.print();},200);});window.onafterprint=function(){window.close();};<\/script></body></html>');
    w.document.close();
  }
  function onClick(e) {
    var b = e.target.closest('button,input[type=checkbox]'); if (!b || !host.contains(b)) return;
    if (b.dataset.reset) { var Q = rd(); delete Q._ed; wr(Q); draw(); return; }
    if (b.dataset.t) { tab = b.dataset.t; draw(); return; }
    if (b.dataset.go) {
      if (tab === 'p') { doPrint(); return; }
      var t = (document.getElementById('hnTxt') || {}).textContent || ''; if (!t) return;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '복사했어요 ✓'; setTimeout(draw, 1200); }, function () { alert('복사하지 못했어요. 글을 직접 골라 복사해 주세요.'); });
      return;
    }
    var s = b.dataset.s; if (!s) return; var S = rd();
    if (b.dataset.k != null) { e.preventDefault(); var k = +b.dataset.k; S[s] = { k: k, a: KT[k][0], b: KT[k][1] }; wr(S); draw(); return; }
    if (b.type === 'checkbox') {
      if (b.checked) { var x = hols().filter(function (h) { return h.date === s; })[0], k2 = x ? defK(x) : 0; S[s] = { k: k2, a: KT[k2][0], b: KT[k2][1] }; } else delete S[s];
      wr(S); draw();
    }
  }
  function onChange(e) { var i = e.target; if (!i.dataset || !i.dataset.f || !host.contains(i)) return; var S = rd(); if (!S[i.dataset.s]) return; S[i.dataset.s][i.dataset.f] = i.value.replace(/\D/g, ''); wr(S); draw(); }
  function onEdit(e) {
    var el = e.target.closest && e.target.closest('[data-e]'); if (!el || !host.contains(el)) return;
    var S = rd(), sig = edSig(); if (!S._ed || S._ed.sig !== sig) S._ed = { sig: sig, m: {} };
    S._ed.m[el.getAttribute('data-e')] = clean(el.innerHTML); wr(S); setTimeout(function () { if (!host.querySelector('[data-e]:focus')) draw(); }, 0);
  }
  function onKey(e) { var el = e.target.closest && e.target.closest('[data-e]'); if (!el) return; if (e.key === 'Escape') { el.blur(); e.stopPropagation(); } else if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); } }
  function mount() {
    var h = document.getElementById('holnHost'); if (!h || h === host) return;
    host = h; host.addEventListener('click', onClick); host.addEventListener('change', onChange); host.addEventListener('focusout', onEdit); host.addEventListener('keydown', onKey); draw();
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === 'academy.holidays') draw(); });
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  window.HolNotice = { draw: draw, print: doPrint };
})();

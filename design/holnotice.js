// 공휴일 운영 안내 (설정 › 수업). settings.html #holnHost 안을 그림.
// 공휴일 목록 = 설정 휴일(window.HolList(Y), settings.html이 넣어 줌). 고른 것·시간 = 'academy.holNotice'(이 브라우저).
(function () {
  var KEY = 'academy.holNotice', W = '일월화수목금토', KN = ['휴무', '단축운영', '정상운영'], KT = [['', ''], ['13', '19'], ['13', '22']];
  var host = null, tab = 'p';
  var CSS = '#holnHost{font-family:Paperlogy,sans-serif;color:#1A1D21}' +
    '.hn-wrap{display:flex;gap:16px;align-items:stretch;height:calc(100vh - 230px);min-height:420px}.hn-left,.hn-right{border:1px solid #E2E6E4;border-radius:16px;background:#fff;overflow:auto;padding:14px}.hn-left{width:380px;flex:none;background:#FAFBFA}.hn-right{flex:1;min-width:0;padding-top:0}.hn-right .hn-tabs{position:sticky;top:0;background:#fff;z-index:6;padding-top:14px;padding-bottom:10px;margin-bottom:6px}' +
    '.hn-mon{font-size:13px;color:#8A949E;margin:14px 0 6px;font-weight:600}.hn-mon:first-child{margin-top:0}' +
    '.hn-hol{display:flex;align-items:center;gap:8px;border:1.5px solid #E2E6E4;border-radius:12px;padding:7px 10px;margin-bottom:6px;cursor:pointer;background:#fff}' +
    '.hn-hol.on{border-color:#00A6AB;background:#F2FBFB}.hn-hol input{width:18px;height:18px;accent-color:#00A6AB;margin:0}' +
    '.hn-hol .d{width:70px;font-size:14px}.hn-hol .n{flex:1;font-size:14px;font-weight:600}.hn-hol .ac{font-size:11px;color:#8A949E;font-weight:500}' +
    '.hn-kind{display:flex;gap:3px}.hn-kind button{border:0;border-radius:8px;height:26px;padding:0 8px;font:inherit;font-size:12px;background:#F2F3F7;color:#6B7280;cursor:pointer}' +
    '.hn-kind .k0.on{background:#E5484D;color:#fff}.hn-kind .k1.on{background:#7B5CF5;color:#fff}.hn-kind .k2.on{background:#12A9AE;color:#fff}' +
    '.hn-times{display:flex;gap:6px;margin:0 0 8px 36px;font-size:12px;color:#6B7280;align-items:center}' +
    '.hn-times input{width:46px;height:24px;border:1px solid #D5DAD8;border-radius:6px;text-align:center;font:inherit;font-size:12px}' +
    '.hn-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;align-items:center}.hn-tabs button{white-space:nowrap;flex:none;height:36px;padding:0 16px;border-radius:10px;border:1.5px solid #E2E6E4;background:#fff;font:inherit;font-size:14px;cursor:pointer}' +
    '.hn-tabs button.on{background:#00A6AB;border-color:#00A6AB;color:#fff}.hn-tabs .go{margin-left:auto;background:#00A6AB;border-color:#00A6AB;color:#fff}' +
    '.hn-pre{white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.6;background:#FAFBFA;border:1px solid #E2E6E4;border-radius:12px;padding:16px;margin:0;max-height:620px;overflow:auto}' +
    '.hn-tabs .gear{width:36px;padding:0;display:grid;place-items:center;color:#5E6873}' +
    '.hc-bg{position:fixed;inset:0;background:rgba(20,30,30,.25);z-index:40}.hc-dlg{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:560px;max-width:calc(100vw - 24px);max-height:calc(100vh - 40px);display:flex;flex-direction:column;background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.2);z-index:41}' +
    '.hc-hd{display:flex;align-items:center;padding:14px 18px 6px;font-size:17px}.hc-hd b{flex:1;font-weight:700}.hc-x{border:0;background:none;font-size:22px;cursor:pointer;color:#6B7280}' +
    '.hc-tabs{display:flex;gap:6px;padding:6px 18px 10px;border-bottom:1px solid #EEF0EF}.hc-tabs button{height:32px;padding:0 14px;border-radius:9px;border:1.5px solid #E2E6E4;background:#fff;font:inherit;font-size:13px;cursor:pointer}.hc-tabs button.on{background:#00A6AB;border-color:#00A6AB;color:#fff}' +
    '.hc-body{padding:12px 18px;overflow:auto}.hc-sub{font-size:12px;color:#8A949E;margin:12px 0 6px;font-weight:600}.hc-row{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13px}.hc-l{width:40px;font-size:13px;color:#5E6873}' +
    '.hc-body input[type=text],.hc-body input[type=number]{height:32px;border:1px solid #D5DAD8;border-radius:8px;padding:0 8px;font:inherit;font-size:13px}.hc-body textarea{width:100%;box-sizing:border-box;border:1px solid #D5DAD8;border-radius:8px;padding:8px;font:inherit;font-size:13px;line-height:1.5;resize:vertical}' +
    '.hc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.hc-c{display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;border:1px solid #EEF0EF;border-radius:8px;padding:4px 6px}.hc-c input{width:28px;height:24px;border:0;padding:0;background:none;cursor:pointer}' +
    '.hc-help{font-size:12px;color:#8A949E;margin-top:10px}.hc-ft{display:flex;gap:8px;padding:10px 18px 14px;border-top:1px solid #EEF0EF}.hc-ft button{height:34px;padding:0 14px;border-radius:9px;border:1px solid #DDE2DF;background:#fff;font:inherit;font-size:13px;cursor:pointer}.hc-ft .ok{background:#00A6AB;border-color:#00A6AB;color:#fff}' +
    '.hn-ht{display:flex;align-items:center;gap:6px;margin-bottom:8px}.hn-ht span{font-size:13px;font-weight:600;color:#5B6670}.hn-ht input{flex:1;height:32px;border:1px solid #DDE2DF;border-radius:8px;padding:0 10px;font:inherit;font-size:14px}.hn-ht button{height:32px;padding:0 12px;border-radius:8px;border:1px solid #DDE2DF;background:#fff;font:inherit;font-size:13px;cursor:pointer}.hn-tip{text-align:center;font-size:12px;color:#8A949E;margin-top:10px}.hn-tip button{margin-left:8px;height:26px;padding:0 10px;border-radius:8px;border:1px solid #DDE2DF;background:#fff;font:inherit;font-size:12px;cursor:pointer}' +
    '#holnHost .poster [data-e]{cursor:move;outline:none;position:relative;transform-origin:center}#holnHost .poster [data-e]:hover{box-shadow:0 0 0 1.5px #9ED9DB}#holnHost .poster .hn-sel{box-shadow:0 0 0 1.5px #00A6AB!important;z-index:2}' +
    '#holnHost .poster [contenteditable]{cursor:text;box-shadow:0 0 0 2px #00A6AB!important;background:rgba(255,255,255,.6)}' +
    '.hn-hd{position:absolute;right:-5px;bottom:-5px;width:9px;height:9px;background:#fff;border:2px solid #00A6AB;border-radius:50%;cursor:nwse-resize;z-index:3;font-style:normal}' +
    '.hn-zm{display:flex;flex:none;margin-left:auto;border:1.5px solid #E2E6E4;border-radius:10px;overflow:hidden}.hn-zm button{height:33px!important;border:0!important;border-radius:0!important;padding:0 10px!important;min-width:34px;font-size:15px!important}.hn-zm button[data-zm="0"]{font-size:12px!important;min-width:52px;border-left:1px solid #EEF0EF!important;border-right:1px solid #EEF0EF!important}.hn-zm+.go{margin-left:6px!important}.hn-right .pwrap,.hc-dlg .pwrap{width:max-content;min-width:100%}.hc-tabs .hn-zm button{height:29px!important}'+
    '.hn-empty{font-size:13px;color:#8A949E;padding:20px}'+
    '.hn-info{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:13px;color:#3B4540;background:#F6F8F7;border:1px solid #E2E6E4;border-radius:10px;padding:6px 10px;margin:0 0 8px;min-height:34px}.hn-info b{font-weight:600;color:#00A6AB}.hn-in0{color:#8A949E}.hn-al{display:flex;align-items:center;gap:4px;margin-left:auto}.hn-al button{height:28px!important;width:30px;padding:0!important;display:inline-grid;place-items:center;color:#3B4540;font-size:12px!important;border-radius:7px!important}.hn-al .sep{width:1px;height:18px;background:#D5DAD8;margin:0 2px}' +
    '.hn-mpre{outline:2px solid #00A6AB!important;outline-offset:2px;background-color:rgba(0,166,171,.08)!important}' +
    '.hc-tabs .sv{height:29px;padding:0 12px;margin-left:6px}.hc-tabs .sv.on{background:#E6F6F6;border-color:#00A6AB;color:#007E82}.hn-tabs .sv{height:33px!important;padding:0 12px!important;margin-left:6px}.hn-tabs .sv.on{background:#E6F6F6;border-color:#00A6AB;color:#007E82}' +
    '.hn-slbg{position:fixed;inset:0;z-index:60;background:rgba(20,30,28,.28);border:0;padding:0;cursor:default}.hn-sl{position:fixed;z-index:61;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100vw - 32px));max-height:70vh;overflow:auto;border-radius:16px;background:#fff;padding:16px 18px;box-shadow:0 18px 50px rgba(0,0,0,.22)}.hn-slh b{font-size:16px}.hn-slh{display:flex;align-items:center;margin-bottom:6px}.hn-slh b{font-weight:600;flex:1}.hn-slh button{border:0;background:none;font-size:18px;cursor:pointer;color:#8A949E}' +
    '.hn-sli{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid #EEF0EF}.hn-sli .t{flex:1;min-width:0}.hn-sli .t b{display:block;font-weight:600;font-size:14px}.hn-sli .t span{font-size:12px;color:#8A949E}.hn-sli button{height:30px;padding:0 12px;border:1.5px solid #E2E6E4;border-radius:8px;background:#fff;cursor:pointer;font:inherit;font-size:13px}.hn-sli .del{padding:0 9px;color:#D92D20}.hn-sle{font-size:13px;color:#8A949E;padding:6px 0}' +
    '.hn-ta{display:block;width:100%;box-sizing:border-box;min-height:360px;resize:vertical;field-sizing:content;border:1px solid #E2E6E4;border-radius:12px;font:inherit;outline:none}.hn-ta:focus{border-color:#00A6AB}' +
    '.hn-mq{position:fixed;z-index:60;border:1px solid #00A6AB;background:rgba(0,166,171,.1);pointer-events:none}' +
    '.hn-g{position:absolute;background:#FF2D8A;z-index:5;pointer-events:none}.hn-g.v{top:0;bottom:0;width:1px}.hn-g.h{left:0;right:0;height:1px}' +
    '.hc-dlg.pg{position:static;transform:none;width:auto;max-width:760px;max-height:none;margin:0 auto;box-shadow:none;border:1px solid #E2E6E4}.hc-dlg.pg.wide{width:auto}.hc-back{margin-left:auto;height:34px;padding:0 14px;border-radius:9px;border:1px solid #DDE2DF;background:#fff;font:inherit;font-size:13px;cursor:pointer}' +
    '.hc-dlg.wide{width:660px}.hc-tool{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px;font-size:13px;min-height:34px}.hc-tool b{font-weight:700;margin-right:4px}' +
    '#holnHost .hc-dlg .pin.hn-sel{box-shadow:inset 0 0 0 2px #00A6AB}';
  var PCSS = '.pwrap{display:flex;justify-content:center}' +
    '.poster{width:420px;height:594px;background:var(--paper,#fff);position:relative;box-shadow:0 4px 18px rgba(0,0,0,.12);flex:none;font-family:Paperlogy,sans-serif;color:#1A1D21}' +
    '.pin{position:absolute;inset:22px 18px 22px 18px;background:var(--bg,#F5F7F2);display:flex;flex-direction:column;align-items:center}' +
    '.pbar{flex:none;width:100%;background:var(--bar,#EF5050);color:var(--bart,#fff);font-weight:800;font-size:28px;text-align:center;height:58px;display:flex;align-items:center;justify-content:center;gap:28px}' +
    '.pbar i{width:10px;height:10px;border-radius:50%;background:var(--bg,#F5F7F2);display:inline-block}' +
    '.py,.pm{color:var(--yr,#1A1D21)}.py{font-weight:800;font-size:24px;margin-top:16px}.pm{font-weight:800;font-size:34px;line-height:1.1}' +
    '.cols{display:flex;gap:10px;width:90%;margin-top:14px;flex:1;justify-content:center}' +
    '.col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;min-width:0}' +
    '.box{width:var(--bw);aspect-ratio:1/1.02;background:var(--box,#fff);border:1px solid var(--boxl,#888);display:flex;flex-direction:column;align-items:center;justify-content:center}' +
    '.box b{font-size:var(--nf);font-weight:800;line-height:1;color:var(--day,#EF5050)}.box span{font-size:var(--wf);font-weight:800;color:var(--day,#EF5050);margin-top:6%}' +
    '.pn{text-box:trim-both cap alphabetic;margin:.25em 0;display:flex;flex-direction:column;justify-content:center;white-space:nowrap;font-size:var(--tf);font-weight:800;color:var(--nm,#EF5050);text-align:center;line-height:1.15}.pn small{display:block;font-size:.65em}' +
    '.pt{text-box:trim-both cap alphabetic;margin:.25em 0;display:flex;flex-direction:column;justify-content:center;white-space:nowrap;font-size:var(--hf);font-weight:800;text-align:center;line-height:1.15}.pt small{display:block;font-size:.8em;margin-top:2px}' +
    '.c0{color:var(--c0,#EF5050)}.c1{color:var(--c1,#7B5CF5)}.c2{color:var(--c2,#12A9AE)}.logo{margin:8px 0 12px;line-height:0}.logo img{height:22px}';
  var SZ = ['', '--bw:54%;--nf:118px;--wf:30px;--tf:36px;--hf:44px;--ptm:0;--pnm:0', '--bw:90%;--nf:96px;--wf:24px;--tf:26px;--hf:32px', '--bw:100%;--nf:68px;--wf:19px;--tf:20px;--hf:24px', '--bw:100%;--nf:50px;--wf:15px;--tf:16px;--hf:19px'];
  var CKEY = 'academy.holNoticeCfg';
  var DEF = {
    p: { title: '공휴일 운영시간 안내', bar: '#EF5050', barText: '#FFFFFF', bg: '#F5F7F2', paper: '#FFFFFF', box: '#FFFFFF', boxLine: '#888888', day: '#EF5050', name: '#EF5050', year: '#1A1D21', c0: '#EF5050', c1: '#7B5CF5', c2: '#12A9AE', logo: true },
    k: { head: '[{월목록} 공휴일 운영시간 안내]\n\n안녕하세요! 현실용음악학원 입니다.', item: '{번호}. {이름}\n  -날짜 : {월}월 {일}일 {요일}요일\n  *운영시간 : {시간}', gap: 2, foot: ' * 기존과 같이 수업과 연습실 사용이 가능하며, 수업일정은 강사님과 조율 가능합니다.\n\n\n\n*문의 : 032-506-1073\n** 채팅으로도 문의 가능합니다.\n***원장님 및 강사님이 상시 수업중이라 답변이 늦어 질 수 있습니다. 확인 후 빨리 답변 드리겠습니다!', off: '휴무' },
    h: { head: '', item: '- {이름} -\n\n날짜 : {연}년 {월}월 {일}일 {요일}요일\n\n운영시간 : {시간}', gap: 6, foot: '*\n\n수업일정은 강사님과 조율 가능합니다.', off: '휴무' }
  };
  var cfgTab = 'p', cfgOpen = false;
  function cfg() { var c = {}; try { c = JSON.parse(localStorage.getItem(CKEY) || '{}') || {}; } catch (e) {} var o = {}; ['p', 'k', 'h'].forEach(function (k) { o[k] = Object.assign({}, DEF[k], c[k] || {}); }); return o; }
  function cfgSet(k, f, v) { var c = {}; try { c = JSON.parse(localStorage.getItem(CKEY) || '{}') || {}; } catch (e) {} c[k] = c[k] || {}; if (v === null) delete c[k][f]; else c[k][f] = v; if (f === '*') delete c[k]; rec(); try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch (e) {} }
  function fill(t, o, i, ms, home) { return String(t).replace(/\{(번호|이름|연|월|일|요일|시간|월목록)\}/g, function (_, k) { return k === '번호' ? i + 1 : k === '이름' ? (home ? o.n.replace(/[()]/g, '').replace(/\s+/g, ' ') : o.n) : k === '연' ? o.y : k === '월' ? o.m : k === '일' ? o.d : k === '요일' ? o.w : k === '월목록' ? ms : (o.k ? o.a + ':00' + (home ? ' ~ ' : '~') + o.b + ':00' : o.off); }); }
  // 되돌리기 (Ctrl+Z / Ctrl+Y): 고른 공휴일·게시물 고침·기본 양식 모두
  var past = [], fut = [], hlock = false;
  function snap() { return [localStorage.getItem(KEY), localStorage.getItem(CKEY)]; }
  function rec() { if (hlock) return; past.push(snap()); if (past.length > 100) past.shift(); fut = []; }
  function put(a) { hlock = true; try { [KEY, CKEY].forEach(function (k, i) { if (localStorage.getItem(k) !== a[i]) { if (a[i] == null) localStorage.removeItem(k); else localStorage.setItem(k, a[i]); } }); } catch (e) {} hlock = false; }
  function step(back) { var A = back ? past : fut, B = back ? fut : past; if (!A.length) return; B.push(snap()); put(A.pop()); draw(); }
  function rd() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function wr(o) { rec(); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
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
  var SAMPLE = [{ n: '추석', y: 2026, m: 9, d: 25, w: '금', k: 0 }, { n: '개천절', y: 2026, m: 10, d: 3, w: '토', k: 1, a: '13', b: '19' }];
  var RN = { bar: '제목 띠', title: '제목 글자', year: '연도', month: '월', box: '날짜 상자', num: '날짜 숫자', wk: '요일', name: '공휴일 이름', time: '운영시간', logo: '로고', bg: '바탕' };
  var RC = { bar: [['bar', '띠 색']], title: [['barText', '글자 색']], year: [['year', '글자 색']], month: [['year', '글자 색']], box: [['box', '바탕'], ['boxLine', '테두리']], num: [['day', '글자 색']], wk: [['day', '글자 색']], name: [['name', '글자 색']], time: [['c0', '휴무'], ['c1', '단축'], ['c2', '정상']], bg: [['bg', '안쪽 바탕'], ['paper', '바깥 여백']] };
  function role(el) { var c = el.classList; return c.contains('pbar') ? 'bar' : el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('pbar') ? 'title' : c.contains('py') ? 'year' : c.contains('pm') ? 'month' : c.contains('box') ? 'box' : c.contains('pn') ? 'name' : c.contains('pt') ? 'time' : c.contains('logo') ? 'logo' : el.tagName === 'B' ? 'num' : 'wk'; }
  function lays() { return cfg().p.lay || {}; }
  // 모양 적용: 기본 레이아웃(L, 설정) + 이 게시물에서 고친 것(p)
  function look(el, L, p) {
    L = L || {}; p = p || {}; var x = (L.x || 0) + (p.x || 0), y = (L.y || 0) + (p.y || 0), sc = (L.s || 1) * (p.s || 1), w = p.w || L.w, h = p.h || L.h;
    el.style.transform = x || y || sc !== 1 ? 'translate(' + x + 'px,' + y + 'px) scale(' + sc + ')' : '';
    if (w) el.style.width = w + 'px'; if (h) { el.style.height = h + 'px'; el.style.aspectRatio = 'auto'; }
  }
  function poster(edit, cm) {
    var h0 = poster0(cm && !items().length ? SAMPLE : null); if (h0.indexOf('poster') < 0) return h0;
    var S = rd(), ok = !cm && S._ed && S._ed.sig === edSig(), ed = ok ? S._ed.m || {} : {}, d = document.createElement('div'); d.innerHTML = h0;
    var pos = ok ? S._ed.pos || {} : {}, LY = lays();
    var els = [].slice.call(d.querySelectorAll('.pbar span,.py,.pm,.box,.box b,.box span,.pn,.pt,.logo')).map(function (el, i) { return [el, String(i)]; });
    els.push([d.querySelector('.pbar'), 'bar']);
    els.forEach(function (a) {
      var el = a[0], i = a[1], r = role(el); el.setAttribute('data-e', i); el.setAttribute('data-r', r);
      var lg = r === 'logo' || r === 'box' || r === 'bar';
      if (ed[i] != null && !lg) el.innerHTML = clean(ed[i]);
      if (cm || FIX.test(r)) look(el, null, LY[r]); else { if (LY[r]) el.setAttribute('data-l', JSON.stringify(LY[r])); look(el, LY[r], pos[i]); }
      if (edit) { el.setAttribute('tabindex', '0'); if (lg || (cm && r !== 'title')) el.setAttribute('data-nt', '1'); }
    });
    return d.innerHTML;
  }
  function poster0(sm) {
    var it = sm || items(); if (!it.length) return '<div class="hn-empty">왼쪽에서 공휴일을 골라 주세요.</div>';
    var ms = {}; it.forEach(function (o) { ms[o.y + '-' + o.m] = 1; }); var one = Object.keys(ms).length === 1;
    // 운영 유형·시간이 모두 같으면 아래에 한 번만
    var same = it.length > 1 && it.every(function (o) { return o.k === it[0].k && (!o.k || (o.a === it[0].a && o.b === it[0].b)); }), o0 = it[0];
    var nm = function (n) { return esc(n).replace(/ ?\((대체휴일|대체공휴일)\)/, '<small>($1)</small>'); };
    var P = cfg().p, pv = '--paper:' + P.paper + ';--bg:' + P.bg + ';--bar:' + P.bar + ';--bart:' + P.barText + ';--box:' + P.box + ';--boxl:' + P.boxLine + ';--day:' + P.day + ';--nm:' + P.name + ';--yr:' + P.year + ';--c0:' + P.c0 + ';--c1:' + P.c1 + ';--c2:' + P.c2;
    return '<div class="pwrap"><div class="poster" style="' + pv + '"><div class="pin"><div class="pbar"><i></i><span>' + esc(P.title) + '</span><i></i></div>' +
      (one ? '<div class="py">' + it[0].y + '</div><div class="pm">' + it[0].m + '월</div>' : '') +
      '<div class="cols" style="' + SZ[Math.min(it.length, 4)] + '">' + it.map(function (o) {
        return '<div class="col">' + (one ? '' : '<div class="py" style="font-size:16px;margin:0">' + o.y + '</div><div class="pm" style="font-size:22px">' + o.m + '월</div>') +
          '<div class="box"><b>' + o.d + '</b><span>' + o.w + '요일</span></div><div class="pn">' + (it.length === 1 ? nm(o.n).replace(/^([^<]*)/, '· $1 ·') : nm(o.n)) + '</div>' +
          (same ? '' : '<div class="pt c' + o.k + '">' + (o.k ? o.a + '시 ~' + (it.length < 2 ? ' ' : '<br>') + o.b + '시<small>' + KN[o.k] + '</small>' : '휴무') + '</div>') + '</div>';
      }).join('') + '</div>' + (same ? '<div class="pt c' + o0.k + '" style="font-size:40px;margin:6px 0 4px">' + (o0.k ? o0.a + '시 ~ ' + o0.b + '시<small>' + KN[o0.k] + '</small>' : '휴무') + '</div>' : '') + (P.logo ? '<div class="logo"><img src="' + new URL('logo.webp', location.href).href + '" alt="현 music ACADEMY"></div>' : '<div style="height:20px"></div>') + '</div></div></div>';
  }
  function tm(o, sp) { return o.k ? o.a + ':00' + (sp ? ' ~ ' : '~') + o.b + ':00' : '휴무'; }
  function txt(kind) {
    var it = items(); if (!it.length) return ''; var C = cfg()[kind], ms = [];
    it.forEach(function (o) { o.off = C.off; if (ms.indexOf(o.m + '월') < 0) ms.push(o.m + '월'); }); ms = ms.join('·');
    var sep = '\n'.repeat(Math.max(0, +C.gap || 0) + 1), parts = [];
    if (C.head) parts.push(fill(C.head, it[0], 0, ms, kind === 'h'));
    parts.push(it.map(function (o, i) { return fill(C.item, o, i, ms, kind === 'h'); }).join(sep));
    if (C.foot) parts.push(fill(C.foot, it[0], 0, ms, kind === 'h'));
    return parts.join(sep);
  }
  function kakao() { return txt('k'); }
  function home() { return txt('h'); }
  function draw() {
    if (!host || !document.body.contains(host)) return;
    var sl = host.querySelector('.hn-left'), sr = host.querySelector('.hn-right'), st = [sl ? sl.scrollTop : 0, sr ? sr.scrollTop : 0, (host.querySelector('.hc-body') || {}).scrollTop || 0];
    draw0(); sl = host.querySelector('.hn-left'); sr = host.querySelector('.hn-right'); if (sl) sl.scrollTop = st[0]; if (sr) sr.scrollTop = st[1]; var cb = host.querySelector('.hc-body'); if (cb) cb.scrollTop = st[2];
  }
  function draw0() {
    var S = rd(), L = hols(), h = '', pm = '';
    L.forEach(function (x) {
      var t = dt(x.date), k = t.y + '년 ' + t.m + '월', o = S[x.date];
      if (k !== pm) { h += '<div class="hn-mon">' + k + '</div>'; pm = k; }
      h += '<label class="hn-hol' + (o ? ' on' : '') + '"><input type="checkbox" data-s="' + x.date + '"' + (o ? ' checked' : '') + '><span class="d">' + t.m + '/' + t.d + ' (' + t.w + ')</span><span class="n">' + esc(x.name) + (x.kr ? '' : ' <span class="ac">학원</span>') + '</span>' +
        '<span class="hn-kind">' + KN.map(function (z, i) { return '<button type="button" class="k' + i + (o && o.k === i ? ' on' : '') + '" data-s="' + x.date + '" data-k="' + i + '">' + z.replace('운영', '') + '</button>'; }).join('') + '</span></label>';
      if (o && o.k > 0) h += '<div class="hn-times">운영시간 <input id="hn_a_' + x.date + '" data-noclear="1" data-s="' + x.date + '" data-f="a" value="' + esc(o.a) + '">시 ~ <input id="hn_b_' + x.date + '" data-noclear="1" data-s="' + x.date + '" data-f="b" value="' + esc(o.b) + '">시</div>';
    });
    if (!L.length) h = '<div class="hn-empty">앞으로 1년 안에 공휴일이 없어요.</div>';
    var body = tab === 'p' ? slHtml() + poster(1) + '<div class="hn-tip">' + ((function () { var Q = rd()._ed; return Q && Q.sig === edSig() && (Object.keys(Q.m || {}).length || Object.keys(Q.pos || {}).length); })() ? '<button type="button" data-reset="1">고친 것 모두 원래대로</button>' : '')+'</div>' : slHtml() + txHtml();
    if (cfgOpen) { host.innerHTML = '<style>' + CSS + PCSS + '</style>' + cfgView(); afterDraw(); return; }
    host.innerHTML = '<style>' + CSS + PCSS + '</style><div class="hn-wrap"><div class="hn-left">' + h + '</div><div class="hn-right"><div class="hn-tabs" role="tablist" aria-label="안내 종류">' +
      [['p', '학원 게시물 (A4)'], ['k', '카카오 알림톡'], ['h', '홈페이지']].map(function (x) { return '<button type="button" role="tab" aria-selected="' + (tab === x[0]) + '" class="' + (tab === x[0] ? 'on' : '') + '" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
      (tab === 'p' ? zmHtml() : '<span style="margin-left:auto"></span>') + svHtml() + '<button type="button" class="go" data-go="1">' + (tab === 'p' ? '인쇄 (A4)' : '복사하기') + '</button><button type="button" class="gear" data-gear="1" aria-label="기본 양식 설정" title="기본 양식 설정"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg></button></div>' + body + '</div></div>' ; afterDraw();
  }
  function cfgView() {
    var C = cfg(), t = cfgTab, h = '';
    var col = function (f, lab) { return '<label class="hc-c"><input type="color" data-cf="' + f + '" value="' + C.p[f] + '"><span>' + lab + '</span></label>'; };
    if (t === 'p') {
      var r = csel === 'bg' ? 'bg' : csR;
      h = poster(1, 1) + '<div class="hc-tool">' + (r ? '<b>' + RN[r] + '</b>' + (RC[r] || []).map(function (x) { return col(x[0], x[1]); }).join('') : '<span style="color:#8A949E">요소를 눌러 고르면 색을 바꿀 수 있어요 (빈 바탕 = 바탕 색)</span>') +
        '<span style="flex:1"></span><label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-cf="logo"' + (C.p.logo ? ' checked' : '') + '> 로고</label></div>' +
        '<div class="hc-help">끌기 = 옮기기(가운데에 닿으면 붙음) · 점 끌기 = 크기(띠·상자는 가로·세로) · 제목 두 번 누르기 = 글 고치기 · 0 = 그 요소 처음대로. 여기서 정한 모양이 모든 게시물의 기본이 됩니다.</div>';
    } else {
      var X = C[t], ta = function (f, lab, rows) { return '<div class="hc-sub">' + lab + '</div><textarea id="hc_' + t + f + '" data-cf="' + f + '" rows="' + rows + '">' + esc(X[f]) + '</textarea>'; };
      h = ta('head', '맨 위 글 (머리말)', 3) + ta('item', '공휴일 한 개 양식 (공휴일마다 되풀이)', 4) +
        '<div class="hc-row"><span class="hc-l" style="width:auto">공휴일 사이 빈 줄</span><input id="hc_' + t + 'gap" type="number" min="0" max="10" data-cf="gap" value="' + X.gap + '" style="width:60px"><span class="hc-l" style="width:auto;margin-left:14px">휴무일 때 운영시간 글</span><input id="hc_' + t + 'off" type="text" data-noclear="1" data-cf="off" value="' + esc(X.off) + '" style="width:90px"></div>' +
        ta('foot', '맨 아래 글 (안내·문의)', 6) +
        '<div class="hc-help">넣을 수 있는 칸: {번호} {이름} {연} {월} {일} {요일} {시간} {월목록}(예: 10월·11월)</div>';
    }
    return '<div class="hc-dlg pg' + (t === 'p' ? ' wide' : '') + '"><div class="hc-hd"><b>기본 양식 설정</b><button type="button" class="hc-back" data-cfx="1">‹ 안내로 돌아가기</button></div>' +
      '<div class="hc-tabs" role="tablist" aria-label="양식 종류">' + [['p', '학원 게시물'], ['k', '카카오 알림톡'], ['h', '홈페이지']].map(function (x) { return '<button type="button" role="tab" aria-selected="' + (t === x[0]) + '" class="' + (t === x[0] ? 'on' : '') + '" data-ct="' + x[0] + '">' + x[1] + '</button>'; }).join('') + (t === 'p' ? zmHtml() : '<span style="margin-left:auto"></span>') + csvHtml() + '</div>' +
      '<div class="hc-body">' + cslHtml() + h + '</div><div class="hc-ft"><button type="button" data-creset="1">이 양식 처음대로</button><span style="flex:1"></span><button type="button" class="ok" data-cfx="1">끝내기</button></div></div>';
  }
  function afterDraw() { host.querySelectorAll('.hn-right .pwrap, .hc-dlg .pwrap').forEach(function (pw) { pw.style.zoom = zoomV; }); markSel(); }
  function doPrint() {
    var w = window.open('', '_blank'); if (!w) { alert('팝업이 막혀 있어요. 이 사이트의 팝업을 허용해 주세요.'); return; }
    var font = ''; document.querySelectorAll('style').forEach(function (s) { if (/Paperlogy/.test(s.textContent) && /@font-face/.test(s.textContent)) font += s.textContent; });
    w.document.write('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>공휴일 운영시간 안내</title><style>' + font + PCSS +
      '@page{size:A4 portrait;margin:0}html,body{margin:0}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pwrap{display:block}.poster{box-shadow:none;zoom:1.8897}</style></head><body>' + poster() +
      '<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){window.print();},200);});window.onafterprint=function(){window.close();};<\/script></body></html>');
    w.document.close();
  }
  function onClick(e) {
    var b = e.target.closest('button,input[type=checkbox],[data-gear],[data-cfx]'); if (!b || !host.contains(b)) return; if (b.dataset.cf) return;
    if (b.dataset.al || b.dataset.same) { var icm = !!b.closest('.hc-dlg'); alignDo(b.dataset.al || 'same', icm); var f4 = host.querySelector(icm ? '.hc-dlg .poster [data-e="' + csel + '"]' : '.hn-right .poster [data-e="' + sel + '"]'); if (f4) f4.focus({ preventScroll: true }); return; }
    var g = e.target.closest('[data-gear],[data-cfx],[data-ct],[data-creset]');
    if (g && host.contains(g)) {
      if (g.dataset.gear) cfgOpen = true; else if (g.dataset.cfx) { cfgOpen = false; csel = csR = null; cmsel = []; } else if (g.dataset.ct) cfgTab = g.dataset.ct;
      else if (g.dataset.creset && confirm('이 양식을 처음 값으로 되돌릴까요?')) { cfgSet(cfgTab, '*', null); csel = csR = null; cmsel = []; }
      if (g.dataset.ct && cfgTab !== 'p') tab = cfgTab; else if (g.dataset.ct) tab = 'p';
      draw(); return;
    }
    if (svDo(b)) return;
    if (b.dataset.htr) { var S9 = rd(); if (S9._ed && S9._ed.tx) { delete S9._ed.tx.ht; wr(S9); } draw(); return; }
    if (b.dataset.htc) { var hv2 = (document.getElementById('hnHt') || {}).value || ''; (navigator.clipboard ? navigator.clipboard.writeText(hv2) : Promise.reject()).then(function () { b.textContent = '복사했어요 ✓'; setTimeout(function () { b.textContent = '복사'; }, 1200); }, function () { alert('복사하지 못했어요.'); }); return; }
    if (b.dataset.url) { (navigator.clipboard ? navigator.clipboard.writeText('https://hyunmusic.com/') : Promise.reject()).then(function () { b.textContent = '복사했어요 ✓'; setTimeout(function () { b.textContent = '홈페이지 주소 복사'; }, 1200); }, function () { alert('복사하지 못했어요.'); }); return; }
    if (b.dataset.txr) { txSave(null); draw(); return; }
    if (b.dataset.zm) { setZoom(b.dataset.zm === '0' ? 1 : zoomV + (b.dataset.zm === '+' ? 0.1 : -0.1)); return; }
    if (b.dataset.reset) { var Q = rd(); delete Q._ed; wr(Q); draw(); return; }
    if (b.dataset.t) { tab = b.dataset.t; draw(); return; }
    if (b.dataset.go) {
      if (tab === 'p') { doPrint(); return; }
      var t = (document.getElementById('hnTxt') || {}).value || ''; if (!t) return;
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
  function onCfg(e) {
    var i = e.target; if (!i.dataset || !i.dataset.cf || !host.contains(i)) return;
    var v = i.type === 'checkbox' ? i.checked : i.type === 'number' ? Math.max(0, Math.min(10, +i.value || 0)) : i.value;
    cfgSet(cfgTab, i.dataset.cf, v);
    var r = host.querySelector('.hn-right'); if (!r) return;
    var dlgScroll = (host.querySelector('.hc-body') || {}).scrollTop || 0, fid = document.activeElement && document.activeElement.id;
    if (e.type === 'input' && i.tagName !== 'INPUT') { var pre = document.getElementById('hnTxt'); if (pre) pre.textContent = tab === 'k' ? kakao() : home(); return; }
    if (e.type === 'input' && i.type === 'text') { var pre2 = document.getElementById('hnTxt'); if (pre2) pre2.textContent = tab === 'k' ? kakao() : home(); return; }
    draw(); var bd = host.querySelector('.hc-body'); if (bd) bd.scrollTop = dlgScroll; if (fid && document.getElementById(fid)) document.getElementById(fid).focus();
  }
  function onChange(e) { if (e.target.id === 'hnHt') { var S8 = rd(), sg = edSig(); if (!S8._ed || S8._ed.sig !== sg) S8._ed = { sig: sg, m: {}, pos: {} }; S8._ed.tx = S8._ed.tx || {}; if (e.target.value === hTitle()) delete S8._ed.tx.ht; else S8._ed.tx.ht = e.target.value; wr(S8); draw(); return; } if (e.target.id === 'hnTxt') { var gen = tab === 'k' ? kakao() : home(); txSave(e.target.value === gen ? null : e.target.value); draw(); return; } if (e.target.dataset && e.target.dataset.cf) { onCfg(e); return; } var i = e.target; if (!i.dataset || !i.dataset.f || !host.contains(i)) return; var S = rd(); if (!S[i.dataset.s]) return; S[i.dataset.s][i.dataset.f] = i.value.replace(/\D/g, ''); wr(S); draw(); }
  var zoomV = (function () { try { return +localStorage.getItem('holNotice.zoom') || 1; } catch (e) { return 1; } })();
  var slOpen = false, DK = /^\d{4}-\d\d-\d\d$/;
  function stamp(t) { var z = function (n) { return (n < 10 ? '0' : '') + n; }; return t.getFullYear() + '. ' + (t.getMonth() + 1) + '. ' + t.getDate() + '. ' + z(t.getHours()) + ':' + z(t.getMinutes()) + ':' + z(t.getSeconds()); }
  var TN = { p: '포스터', k: '알림톡 글', h: '홈페이지 글' };
  function svList() { return (rd()._saved || []).filter(function (x) { return (x.tab || 'p') === tab; }); }
  function svHtml() { var n = svList().length; return '<button type="button" class="sv" data-sv="1" title="지금 포스터를 이름 붙여 저장">저장</button><button type="button" class="sv' + (slOpen ? ' on' : '') + '" data-sl="1">불러오기' + (n ? ' ' + n : '') + '</button>'; }
  function slHtml() {
    if (!slOpen) return ''; var L = svList();
    return '<button type="button" class="hn-slbg" data-sl="1" aria-label="닫기" tabindex="-1"></button><div class="hn-sl" role="dialog" aria-label="저장한 ' + TN[tab] + '"><div class="hn-slh"><b>저장한 ' + TN[tab] + '</b><button type="button" data-sl="1" aria-label="닫기">×</button></div>' +
      (L.length ? L.map(function (x) { var t = new Date(x.at), nm = Object.keys(x.sel || {}).sort().map(function (d) { return +d.slice(5, 7) + '/' + +d.slice(8); }).join(', ');
        return '<div class="hn-sli"><div class="t"><b>' + esc(x.name) + '</b><span>' + stamp(t) + ' 저장 · ' + (nm || '공휴일 없음') + (tab === 'p' && x.ed ? ' · 고친 내용 있음' : '') + '</span></div><button type="button" data-rn="' + x.id + '">이름 바꾸기</button><button type="button" data-ld="' + x.id + '">불러오기</button><button type="button" class="del" data-sdel="' + x.id + '" aria-label="지우기">×</button></div>'; }).join('')
        : '<div class="hn-sle">아직 저장한 ' + TN[tab] + '이 없어요.</div>') + '</div>';
  }
  var cslOpen = false;
  function csvList() { return (rd()._csaved || []).filter(function (x) { return (x.tab || 'p') === cfgTab; }); }
  function csvHtml() { var n = csvList().length; return '<button type="button" class="sv" data-csv="1" title="지금 기본 양식을 이름 붙여 저장">저장</button><button type="button" class="sv' + (cslOpen ? ' on' : '') + '" data-csl="1">불러오기' + (n ? ' ' + n : '') + '</button>'; }
  function cslHtml() {
    if (!cslOpen) return ''; var L = csvList();
    return '<button type="button" class="hn-slbg" data-csl="1" aria-label="닫기" tabindex="-1"></button><div class="hn-sl" role="dialog" aria-label="저장한 기본 양식"><div class="hn-slh"><b>저장한 기본 양식 · ' + { p: '학원 게시물', k: '카카오 알림톡', h: '홈페이지' }[cfgTab] + '</b><button type="button" data-csl="1" aria-label="닫기">×</button></div>' +
      (L.length ? L.map(function (x) { var t = new Date(x.at); return '<div class="hn-sli"><div class="t"><b>' + esc(x.name) + '</b><span>' + stamp(t) + ' 저장' + (x.tab ? '' : ' · 세 양식 모두') + '</span></div><button type="button" data-crn="' + x.id + '">이름 바꾸기</button><button type="button" data-cld="' + x.id + '">불러오기</button><button type="button" class="del" data-csdel="' + x.id + '" aria-label="지우기">×</button></div>'; }).join('')
        : '<div class="hn-sle">아직 저장한 기본 양식이 없어요.</div>') + '</div>';
  }
  function csvDo(b) {
    var S = rd();
    if (b.dataset.csl) { cslOpen = !cslOpen; draw(); return true; }
    if (b.dataset.csv) {
      var nm = prompt('저장할 양식 이름', '기본 양식'); if (nm == null || !nm.trim()) return true; var raw = {};
      try { raw = JSON.parse(localStorage.getItem(CKEY) || '{}') || {}; } catch (er) {}
      var L = (S._csaved || []).filter(function (x) { return !(x.name === nm.trim() && (x.tab || 'p') === cfgTab); }); L.unshift({ id: 'c' + Date.now().toString(36), tab: cfgTab, name: nm.trim(), at: Date.now(), cfg: raw[cfgTab] || {} }); S._csaved = L; wr(S); cslOpen = false; draw(); return true;
    }
    if (b.dataset.csdel) { if (!confirm('이 저장을 지울까요?')) return true; S._csaved = (S._csaved || []).filter(function (x) { return x.id !== b.dataset.csdel; }); wr(S); draw(); return true; }
    if (b.dataset.cld) {
      var x = (S._csaved || []).filter(function (y) { return y.id === b.dataset.cld; })[0]; if (!x) return true;
      if (!confirm('\'' + x.name + '\' 양식으로 바꿀까요? 지금 기본 양식은 바뀌어요. (Ctrl+Z로 되돌릴 수 있어요)')) return true;
      var cur = {}; try { cur = JSON.parse(localStorage.getItem(CKEY) || '{}') || {}; } catch (er) {}
      if (x.tab) { if (x.cfg && Object.keys(x.cfg).length) cur[x.tab] = x.cfg; else delete cur[x.tab]; } else cur = x.cfg || {};
      rec(); try { localStorage.setItem(CKEY, JSON.stringify(cur)); } catch (er) {} csel = csR = null; cmsel = []; cslOpen = false; draw(); return true;
    }
    return false;
  }
  function rnDo(b) {
    var id = b.dataset.rn || b.dataset.crn; if (!id) return false; var f = b.dataset.rn ? '_saved' : '_csaved', S = rd(), L = S[f] || [];
    var x = L.filter(function (y) { return y.id === id; })[0]; if (!x) return true;
    var nm = prompt('새 이름', x.name); if (nm == null || !nm.trim() || nm.trim() === x.name) return true; nm = nm.trim();
    if (L.some(function (y) { return y.id !== id && y.name === nm && (y.tab || 'p') === (x.tab || 'p'); })) { alert('같은 이름이 이미 있어요.'); return true; }
    x.name = nm; S[f] = L; wr(S); draw(); return true;
  }
  function svDo(b) {
    if (rnDo(b)) return true;
    if (csvDo(b)) return true;
    var S = rd();
    if (b.dataset.sl) { slOpen = !slOpen; draw(); return true; }
    if (b.dataset.sv) {
      var it = items(), nm = prompt('저장할 이름', it.length ? it.map(function (x) { return x.n; }).join('·') : '공휴일 안내'); if (nm == null || !nm.trim()) return true;
      var sel = {}; Object.keys(S).forEach(function (k) { if (DK.test(k)) sel[k] = S[k]; });
      var okE = S._ed && S._ed.sig === edSig(), ed = tab === 'p' ? (okE ? { m: S._ed.m || {}, pos: S._ed.pos || {} } : null) : null;
      var tx = tab !== 'p' ? ((document.getElementById('hnTxt') || {}).value || '') : null;
      var L = (S._saved || []).filter(function (x) { return !(x.name === nm.trim() && (x.tab || 'p') === tab); }); L.unshift({ id: 's' + Date.now().toString(36), tab: tab, name: nm.trim(), at: Date.now(), sel: sel, ed: ed, tx: tx }); S._saved = L; wr(S); slOpen = false; draw(); return true;
    }
    if (b.dataset.sdel) { if (!confirm('이 저장을 지울까요?')) return true; S._saved = (S._saved || []).filter(function (x) { return x.id !== b.dataset.sdel; }); wr(S); draw(); return true; }
    if (b.dataset.ld) {
      var x = (S._saved || []).filter(function (y) { return y.id === b.dataset.ld; })[0]; if (!x) return true;
      if ((x.tab || 'p') !== 'p') { var tv = x.tx || ''; txSave(tv); slOpen = false; draw(); return true; }
      Object.keys(S).forEach(function (k) { if (DK.test(k)) delete S[k]; }); Object.keys(x.sel || {}).forEach(function (k) { S[k] = x.sel[k]; }); delete S._ed;
      wr(S); if (x.ed) { var S2 = rd(); S2._ed = { sig: edSig(), m: x.ed.m || {}, pos: x.ed.pos || {}, tx: (x.ed.tx || {}) }; try { localStorage.setItem(KEY, JSON.stringify(S2)); } catch (er) {} }
      sel = null; msel = []; slOpen = false; draw(); return true;
    }
    return false;
  }
  function txGet() { var Q = rd()._ed; return Q && Q.sig === edSig() && Q.tx && Q.tx[tab] != null ? Q.tx[tab] : null; }
  function hTitle() {
    var it = items(); if (!it.length) return ''; var ys = {}, g = [];
    it.forEach(function (o) { var k = o.y + '년 ' + o.m + '월'; if (!ys[k]) { ys[k] = []; g.push(k); } ys[k].push("'" + o.n + "'"); });
    return '•' + g.map(function (k) { return k + ' : ' + ys[k].join(' , '); }).join(' / ') + ' 운영시간 안내';
  }
  function htGet() { var Q = rd()._ed; return Q && Q.sig === edSig() && Q.tx && Q.tx.ht != null ? Q.tx.ht : null; }
  function txHtml() {
    var o = txGet(), v = o != null ? o : tab === 'k' ? kakao() : home();
    var ht = htGet(), hv = ht != null ? ht : hTitle();
    return (tab === 'h' ? '<div class="hn-ht"><span>제목</span><input id="hnHt" data-noclear value="' + esc(hv) + '"><button type="button" data-htc="1">복사</button>' + (ht != null ? '<button type="button" data-htr="1">원래대로</button>' : '') + '</div>' : '') + '<textarea class="hn-pre hn-ta" id="hnTxt" spellcheck="false">' + esc(v) + '</textarea><div class="hn-tip"><button type="button" data-url="1">홈페이지 주소 복사</button>' + (o != null ? '<button type="button" data-txr="1">고친 글 원래대로</button>' : '') + '</div>';
  }
  function txSave(v) {
    var S = rd(), sig = edSig(); if (!S._ed || S._ed.sig !== sig) S._ed = { sig: sig, m: {}, pos: {} };
    S._ed.tx = S._ed.tx || {}; if (v == null) delete S._ed.tx[tab]; else S._ed.tx[tab] = v; wr(S);
  }
  function zmHtml() { return '<span class="hn-zm"><button type="button" data-zm="-" title="축소">−</button><button type="button" data-zm="0" title="100%로">' + Math.round(zoomV * 100) + '%</button><button type="button" data-zm="+" title="확대">+</button></span>'; }
  function setZoom(z) { zoomV = Math.max(0.5, Math.min(2.5, Math.round(z * 10) / 10)); try { localStorage.setItem('holNotice.zoom', zoomV); } catch (e) {} draw(); }
  var sel = null, drag = null, csel = null, csR = null, msel = [], cmsel = [];
  var FIX = /^(bar|title|logo)$/; // 제목 띠·제목·로고 = 어떤 게시물이든 기본 양식 그대로
  function useCfg(el) { return inCfg(el) || FIX.test(el.getAttribute('data-r') || ''); }
  function inCfg(el) { return !!(el.closest && el.closest('.hc-dlg')); }
  function posAll() { var S = rd(), sig = edSig(); if (!S._ed || S._ed.sig !== sig) S._ed = { sig: sig, m: {} }; S._ed.pos = S._ed.pos || {}; return S; }
  function getP(el) {
    var p; if (useCfg(el)) p = lays()[el.getAttribute('data-r')];
    else { var S = rd(), sig = edSig(); p = S._ed && S._ed.sig === sig && S._ed.pos ? S._ed.pos[el.getAttribute('data-e')] : null; }
    return Object.assign({ x: 0, y: 0, s: 1 }, p || {});
  }
  function applyP(el, p) { var L = null; try { L = JSON.parse(el.getAttribute('data-l') || 'null'); } catch (e) {} look(el, L, p); }
  function rnd(p) { var o = { x: Math.round(p.x), y: Math.round(p.y), s: Math.round(p.s * 100) / 100 }; if (p.w) o.w = Math.round(p.w); if (p.h) o.h = Math.round(p.h); return o; }
  function isZero(p) { return !p.x && !p.y && p.s === 1 && !p.w && !p.h; }
  function saveP(el, p) {
    if (useCfg(el)) { var Ly = Object.assign({}, lays()), r = el.getAttribute('data-r'); if (isZero(p)) delete Ly[r]; else Ly[r] = rnd(p); cfgSet('p', 'lay', Ly); draw(); return; }
    var S = posAll(), k = el.getAttribute('data-e'); if (isZero(p)) delete S._ed.pos[k]; else S._ed.pos[k] = rnd(p); wr(S);
  }
  function selEl() { return sel == null ? null : host.querySelector('.hn-right .poster [data-e="' + sel + '"]'); }
  function markSel() {
    host.querySelectorAll('.poster .hn-sel').forEach(function (x) { x.classList.remove('hn-sel'); });
    host.querySelectorAll('.hn-hd').forEach(function (x) { x.remove(); });
    var hd0 = function (el) { if (!el) return; el.classList.add('hn-sel'); if (el.classList.contains('pin')) return; var hd = document.createElement('i'); hd.className = 'hn-hd'; hd.setAttribute('data-hd', '1'); el.appendChild(hd); };
    var ms = msel.length ? msel : sel != null ? [sel] : [];
    ms.forEach(function (id) { var x = host.querySelector('.hn-right .poster [data-e="' + id + '"]'); if (x) hd0(x); });
    if (cmsel.length) cmsel.forEach(function (id) { hd0(host.querySelector('.hc-dlg .poster [data-e="' + id + '"]')); });
    else if (csel != null) hd0(host.querySelector('.hc-dlg ' + (csel === 'bg' ? '.pin' : '.poster [data-e="' + csel + '"]')));
    info(false); info(true);
  }
  function guides(pin, v, h) {
    pin.querySelectorAll('.hn-g').forEach(function (g) { g.remove(); });
    if (v != null && v !== false) pin.insertAdjacentHTML('beforeend', '<i class="hn-g v" style="left:' + v + 'px"></i>'); if (h != null && h !== false) pin.insertAdjacentHTML('beforeend', '<i class="hn-g h" style="top:' + h + 'px"></i>');
  }
  var RNI = { bar: '제목 띠', title: '제목 글자', year: '연도', month: '월', box: '날짜 상자', num: '날짜 숫자', wk: '요일', name: '공휴일 이름', time: '운영시간', logo: '로고' };
  function mselEls(cm) {
    var ms = cm ? (cmsel.length ? cmsel : csel != null && csel !== 'bg' ? [csel] : []) : (msel.length ? msel : sel != null ? [sel] : []), seen = {};
    return ms.map(function (k) { return host.querySelector((cm ? '.hc-dlg' : '.hn-right') + ' .poster [data-e="' + k + '"]'); }).filter(function (x) { if (!x) return false; if (!cm) return true; var r = x.getAttribute('data-r'); if (seen[r]) return false; seen[r] = 1; return true; });
  }
  function info(cm) {
    var P = cm ? '.hc-dlg' : '.hn-right', old = host.querySelector(P + ' .hn-info'); if (old) old.remove();
    var pw = host.querySelector(P + ' .pwrap'); if (!pw) return;
    var els = mselEls(cm), Z = zoomV, mm = function (v) { return (v / Z * 0.5).toFixed(1); }, h;
    if (!els.length) return;
    else if (els.length === 1) { var el = els[0], r = el.getBoundingClientRect(), p = getP(el); h = '<b>' + (RNI[el.getAttribute('data-r')] || '요소') + '</b> 가로 ' + mm(r.width) + 'mm × 세로 ' + mm(r.height) + 'mm' + (p.s !== 1 ? ' · 크기 ' + Math.round(p.s * 100) + '%' : ''); }
    else { var r0 = els[0].getBoundingClientRect(); h = '<b>' + els.length + '개</b> 기준 = 처음 고른 ' + (RNI[els[0].getAttribute('data-r')] || '요소') + ' (' + mm(r0.width) + '×' + mm(r0.height) + 'mm)' +
      '<span class="hn-al"><button type="button" data-al="top" title="위 맞추기" aria-label="위 맞추기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h16"/><rect x="6" y="7" width="4" height="12" rx="1"/><rect x="14" y="7" width="4" height="7" rx="1"/></svg></button><button type="button" data-al="mid" title="세로 가운데 맞추기" aria-label="세로 가운데 맞추기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18"/><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="8" width="4" height="8" rx="1"/></svg></button><button type="button" data-al="bot" title="아래 맞추기" aria-label="아래 맞추기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21h16"/><rect x="6" y="5" width="4" height="12" rx="1"/><rect x="14" y="10" width="4" height="7" rx="1"/></svg></button><span class="sep"></span><button type="button" data-al="left" title="왼쪽 맞추기" aria-label="왼쪽 맞추기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v16"/><rect x="7" y="6" width="12" height="4" rx="1"/><rect x="7" y="14" width="7" height="4" rx="1"/></svg></button><button type="button" data-al="cen" title="가로 가운데 맞추기" aria-label="가로 가운데 맞추기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><rect x="5" y="6" width="14" height="4" rx="1"/><rect x="8" y="14" width="8" height="4" rx="1"/></svg></button><button type="button" data-al="right" title="오른쪽 맞추기" aria-label="오른쪽 맞추기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4v16"/><rect x="5" y="6" width="12" height="4" rx="1"/><rect x="10" y="14" width="7" height="4" rx="1"/></svg></button><span class="sep"></span><button type="button" data-same="1" title="크기 같게 (글자 크기)" aria-label="크기 같게 (글자 크기)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="7" height="12" rx="1"/><rect x="14" y="6" width="7" height="12" rx="1"/><path d="M10 12h4"/></svg></button>' + (els.length > 2 ? '<span class="sep"></span><button type="button" data-al="dh" title="가로 간격 같게" aria-label="가로 간격 같게"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v16M21 4v16"/><rect x="9" y="7" width="6" height="10" rx="1"/></svg></button><button type="button" data-al="dv" title="세로 간격 같게" aria-label="세로 간격 같게"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h16M4 21h16"/><rect x="7" y="9" width="10" height="6" rx="1"/></svg></button>' : '') + '</span>'; }
    pw.insertAdjacentHTML('beforebegin', '<div class="hn-info">' + h + '</div>');
  }
  function alignDo(k, cm) {
    var els = mselEls(cm); if (els.length < 2) return; var Z = zoomV, r0 = els[0].getBoundingClientRect(), out = [];
    if (k === 'dh' || k === 'dv') { // 간격 같게: 양 끝은 그대로, 사이 간격을 똑같이
      if (els.length < 3) return; var H = k === 'dh', A = H ? 'left' : 'top', B = H ? 'right' : 'bottom';
      var it = els.map(function (el) { return [el, el.getBoundingClientRect()]; }).sort(function (a, b) { return a[1][A] - b[1][A]; });
      var tot = 0; it.forEach(function (a) { tot += a[1][B] - a[1][A]; });
      var gap = (it[it.length - 1][1][B] - it[0][1][A] - tot) / (it.length - 1), cur = it[0][1][B] + gap;
      it.slice(1, -1).forEach(function (a) { var d = (cur - a[1][A]) / Z, p = getP(a[0]); out.push([a[0], Object.assign({}, p, H ? { x: p.x + d } : { y: p.y + d })]); cur += a[1][B] - a[1][A] + gap; });
      rec(); hlock = true; out.forEach(function (a) { saveP(a[0], a[1]); }); hlock = false; draw(); return;
    }
    els.slice(1).forEach(function (el) {
      var r = el.getBoundingClientRect(), p = getP(el), q;
      if (k === 'same') {
        if (/^(bar|box)$/.test(el.getAttribute('data-r'))) { var L = {}; try { L = JSON.parse(el.getAttribute('data-l') || '{}') || {}; } catch (er) {} var w0 = p.w || L.w || el.offsetWidth, h0 = p.h || L.h || el.offsetHeight; q = Object.assign({}, p, { w: Math.round(w0 * r0.width / r.width), h: Math.round(h0 * r0.height / r.height) }); }
        else { var fs0 = parseFloat(getComputedStyle(els[0]).fontSize) || 1, fs = parseFloat(getComputedStyle(el).fontSize) || 1; var Ls = function (x) { try { return (JSON.parse(x.getAttribute('data-l') || '{}') || {}).s || 1; } catch (er) { return 1; } }; q = Object.assign({}, p, { s: Math.max(0.3, Math.min(4, getP(els[0]).s * Ls(els[0]) * fs0 / (fs * Ls(el)))) }); }
      } else {
        var dx = 0, dy = 0;
        if (k === 'top') dy = r0.top - r.top; else if (k === 'bot') dy = r0.bottom - r.bottom; else if (k === 'mid') dy = (r0.top + r0.bottom - r.top - r.bottom) / 2;
        else if (k === 'left') dx = r0.left - r.left; else if (k === 'right') dx = r0.right - r.right; else dx = (r0.left + r0.right - r.left - r.right) / 2;
        q = Object.assign({}, p, { x: p.x + dx / Z, y: p.y + dy / Z });
      }
      out.push([el, q]);
    });
    rec(); hlock = true; out.forEach(function (a) { saveP(a[0], a[1]); }); hlock = false; draw();
  }
  function onDown(e) {
    if (e.button !== 0) return;
    var el = e.target.closest && e.target.closest('.poster [data-e]');
    if (!el) {
      var area = e.target.closest && (e.target.closest('.hn-right') || e.target.closest('.hc-dlg'));
      if (!area || !host.contains(area) || e.target.closest('button,input,select,textarea,label,.hn-info,.hn-tabs,.hc-tabs,.hc-hd,.hc-side,.hc-ft,[contenteditable]')) return;
      var acm = area.classList.contains('hc-dlg'), mx0 = e.clientX, my0 = e.clientY, box = null, add = e.ctrlKey || e.metaKey, onPin = e.target.closest('.hc-dlg .pin');
      e.preventDefault();
      var mmv = function (ev) {
        if (!box && Math.abs(ev.clientX - mx0) + Math.abs(ev.clientY - my0) < 5) return;
        if (!box) { box = document.createElement('div'); box.className = 'hn-mq'; document.body.appendChild(box); }
        var l = Math.min(mx0, ev.clientX), t = Math.min(my0, ev.clientY);
        box.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + Math.abs(ev.clientX - mx0) + 'px;height:' + Math.abs(ev.clientY - my0) + 'px';
        var Rb = box.getBoundingClientRect(); // 끄는 동안 네모 안에 든 요소 미리 보이기
        area.querySelectorAll('.poster [data-e]').forEach(function (x) { var r = x.getBoundingClientRect(); x.classList.toggle('hn-mpre', !!r.width && r.left >= Rb.left && r.right <= Rb.right && r.top >= Rb.top && r.bottom <= Rb.bottom); });
      };
      var mup = function (ev) {
        document.removeEventListener('mousemove', mmv); document.removeEventListener('mouseup', mup);
        if (!box) { // 그냥 누르기
          if (acm) { if (onPin) { csel = 'bg'; csR = null; cmsel = []; draw(); } else if (csel != null || cmsel.length) { csel = csR = null; cmsel = []; draw(); } }
          else if (sel != null || msel.length) { sel = null; msel = []; markSel(); }
          return;
        }
        var R = box.getBoundingClientRect(); box.remove(); area.querySelectorAll('.hn-mpre').forEach(function (x) { x.classList.remove('hn-mpre'); });
        var hit = [].slice.call(area.querySelectorAll('.poster [data-e]')).filter(function (x) { var r = x.getBoundingClientRect(); return r.width && r.left >= R.left && r.right <= R.right && r.top >= R.top && r.bottom <= R.bottom; }).map(function (x) { return x.getAttribute('data-e'); });
        if (acm) {
          var base = add ? (cmsel.length ? cmsel.slice() : csel != null && csel !== 'bg' ? [csel] : []) : [];
          hit.forEach(function (k) { if (base.indexOf(k) < 0) base.push(k); }); cmsel = base.length > 1 ? base : [];
          csel = base.length ? base[0] : null; csR = csel != null ? area.querySelector('.poster [data-e="' + csel + '"]').getAttribute('data-r') : null; draw();
        } else {
          var b2 = add ? (msel.length ? msel.slice() : sel != null ? [sel] : []) : [];
          hit.forEach(function (k) { if (b2.indexOf(k) < 0) b2.push(k); }); msel = b2; sel = b2.length ? b2[b2.length - 1] : null; markSel();
          var f5 = selEl(); if (f5) f5.focus({ preventScroll: true });
        }
      };
      document.addEventListener('mousemove', mmv); document.addEventListener('mouseup', mup); return;
    }
    if (!host.contains(el) || el.isContentEditable) return;
    var cm = inCfg(el); e.stopPropagation();
    var hd = e.target.closest('[data-hd]'), p = getP(el), x0 = e.clientX, y0 = e.clientY, moved = false;
    if (cm && (e.ctrlKey || e.metaKey)) { var cid = el.getAttribute('data-e');
      if (!cmsel.length && csel != null && csel !== 'bg' && csel !== cid) cmsel = [csel];
      var cix = cmsel.indexOf(cid); if (cix < 0) cmsel.push(cid); else cmsel.splice(cix, 1);
      csel = cmsel.length ? cmsel[cmsel.length - 1] : null; csR = csel != null ? (host.querySelector('.hc-dlg .poster [data-e="' + csel + '"]') || el).getAttribute('data-r') : null; draw(); e.preventDefault(); return; }
    if (cm && cmsel.length > 1 && cmsel.indexOf(el.getAttribute('data-e')) >= 0) { csel = el.getAttribute('data-e'); csR = el.getAttribute('data-r'); }
    else if (cm) { cmsel = []; var nr = el.getAttribute('data-r'); if (csel !== el.getAttribute('data-e')) { csel = el.getAttribute('data-e'); csR = nr; draw(); el = host.querySelector('.hc-dlg .poster [data-e="' + csel + '"]'); hd = null; } }
    else {
      var id = el.getAttribute('data-e');
      if (e.ctrlKey || e.metaKey) { // 여러 개 고르기
        if (!msel.length && sel != null && sel !== id) msel = [sel];
        var ix = msel.indexOf(id); if (ix < 0) msel.push(id); else msel.splice(ix, 1);
        sel = msel.length ? msel[msel.length - 1] : null; markSel(); e.preventDefault(); return;
      }
      if (msel.indexOf(id) < 0) msel = [id]; sel = id; markSel();
    }
    var gids = cm ? (cmsel.length > 1 ? mselEls(true).map(function (x) { return x.getAttribute('data-e'); }) : []) : msel;
    var grp = gids.length > 1 ? gids.map(function (k) { var g = host.querySelector((cm ? '.hc-dlg' : '.hn-right') + ' .poster [data-e="' + k + '"]'); if (!g) return null; var gp = getP(g), gl = {}; try { gl = JSON.parse(g.getAttribute('data-l') || '{}') || {}; } catch (er) {} return [g, gp, gp.w || gl.w || g.offsetWidth, gp.h || gl.h || g.offsetHeight, /^(bar|box)$/.test(g.getAttribute('data-r'))]; }).filter(Boolean) : null, gd = [0, 0];
    // 여러 개 크기: 각 요소에 같은 비율·같은 늘림
    var gfit = function (a, dx, dy) { return hd ? (a[4] ? Object.assign({}, a[1], { w: Math.max(20, a[2] + dx * 2), h: Math.max(16, a[3] + dy) }) : Object.assign({}, a[1], { s: Math.max(0.3, Math.min(4, a[1].s * (1 + (dx + dy) / (el.offsetWidth || 1)))) })) : Object.assign({}, a[1], { x: a[1].x + dx, y: a[1].y + dy }); };
    el.focus({ preventScroll: true }); e.preventDefault();
    var w = el.offsetWidth || 1, wh = /^(bar|box)$/.test(el.getAttribute('data-r')), L = {};
    try { L = JSON.parse(el.getAttribute('data-l') || '{}') || {}; } catch (er) {}
    var w0 = p.w || L.w || el.offsetWidth, h0 = p.h || L.h || el.offsetHeight;
    var pin = el.closest('.pin'), pr = pin.getBoundingClientRect(), er0 = el.getBoundingClientRect();
    var Z = zoomV, SN = 6, TX = [pr.left + pr.width / 2], TY = [pr.top + pr.height / 2];
    pin.querySelectorAll('[data-e]').forEach(function (o) { if (o === el || o.contains(el) || el.contains(o) || !o.offsetWidth) return; var r = o.getBoundingClientRect(); TX.push(r.left, (r.left + r.right) / 2, r.right); TY.push(r.top, (r.top + r.bottom) / 2, r.bottom); });
    var snap1 = function (d, E, T) { var best = null; E.forEach(function (ee) { T.forEach(function (t) { var s = t - ee; if (Math.abs(s - d) < SN && (!best || Math.abs(s - d) < Math.abs(best[0] - d))) best = [s, t]; }); }); return best; };
    var mv = function (ev) {
      var dx = (ev.clientX - x0) / Z, dy = (ev.clientY - y0) / Z; if (Math.abs(dx) + Math.abs(dy) > 2) moved = true; if (!moved) return;
      var q, gv = false, gh = false;
      if (ev.shiftKey && !hd) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; } // Shift = 가로·세로 한 방향으로만
      if (grp) { gd = [dx, dy]; grp.forEach(function (a) { applyP(a[0], gfit(a, dx, dy)); }); return; }
      if (hd && wh) q = Object.assign({}, p, { w: Math.max(20, w0 + dx * 2), h: Math.max(16, h0 + dy) });
      else if (hd) q = Object.assign({}, p, { s: Math.max(0.3, Math.min(4, p.s * (1 + (dx + dy) / w))) });
      else {
        if (!ev.altKey) { var bx = snap1(dx * Z, [er0.left, (er0.left + er0.right) / 2, er0.right], TX), by = snap1(dy * Z, [er0.top, (er0.top + er0.bottom) / 2, er0.bottom], TY);
          if (bx && !(ev.shiftKey && dx === 0)) { dx = bx[0] / Z; gv = (bx[1] - pr.left) / Z; } if (by && !(ev.shiftKey && dy === 0)) { dy = by[0] / Z; gh = (by[1] - pr.top) / Z; } }
        q = Object.assign({}, p, { x: p.x + dx, y: p.y + dy });
      }
      guides(pin, gv, gh); applyP(el, q); drag = q;
    };
    var up = function () { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); guides(pin);
      if (grp) { if (moved) { rec(); hlock = true; grp.forEach(function (a) { saveP(a[0], gfit(a, gd[0], gd[1])); }); hlock = false; draw();  var f3 = host.querySelector(cm ? '.hc-dlg .poster [data-e="' + csel + '"]' : '.hn-right .poster [data-e="' + sel + '"]'); if (f3) f3.focus({ preventScroll: true }); } return; }
      if (moved && drag) { saveP(el, drag); if (!cm) { tipRefresh(); info(false); } else info(true); } drag = null; };
    document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
  }
  function onDbl(e) {
    var el = e.target.closest && e.target.closest('.poster [data-e]'); if (!el || el.hasAttribute('data-nt')) return;
    host.querySelectorAll('.hn-hd').forEach(function (x) { x.remove(); });
    el.setAttribute('contenteditable', 'true'); el.setAttribute('spellcheck', 'false'); el.focus();
    var r = document.createRange(); r.selectNodeContents(el); r.collapse(false); var g = getSelection(); g.removeAllRanges(); g.addRange(r);
  }
  function tipRefresh() { var t = host.querySelector('.hn-tip'); if (!t) return; var S = rd(), has = S._ed && S._ed.sig === edSig() && (Object.keys(S._ed.m || {}).length || Object.keys(S._ed.pos || {}).length); var b = t.querySelector('[data-reset]'); if (has && !b) t.insertAdjacentHTML('beforeend', '<button type="button" data-reset="1">고친 것 모두 원래대로</button>'); }
  function onEdit(e) {
    var el = e.target.closest && e.target.closest('[data-e]'); if (!el || !host.contains(el) || !el.isContentEditable) return;
    var S = rd(), sig = edSig(); if (!S._ed || S._ed.sig !== sig) S._ed = { sig: sig, m: {} };
    if (useCfg(el)) { cfgSet('p', 'title', el.textContent.trim() || DEF.p.title); setTimeout(draw, 0); return; }
    S._ed.m[el.getAttribute('data-e')] = clean(el.innerHTML); wr(S); setTimeout(function () { if (!host.querySelector('[data-e]:focus')) draw(); }, 0);
  }
  var lhT = 0;
  function lineHint(cm) { // 방향키로 옮긴 뒤 다른 요소와 같은 줄이면 분홍선 잠깐
    var els = mselEls(cm); if (!els.length) return; var pin = els[0].closest('.pin'); if (!pin) return;
    var pr = pin.getBoundingClientRect(), Z = zoomV, V = {}, H = {}, near = function (a, b) { return Math.abs(a - b) < 0.75; };
    var me = els.map(function (x) { return x.getBoundingClientRect(); });
    var TX = [pr.left + pr.width / 2], TY = [pr.top + pr.height / 2];
    pin.querySelectorAll('[data-e]').forEach(function (o) { if (!o.offsetWidth || els.some(function (x) { return x === o || x.contains(o) || o.contains(x); })) return; var r = o.getBoundingClientRect(); TX.push(r.left, (r.left + r.right) / 2, r.right); TY.push(r.top, (r.top + r.bottom) / 2, r.bottom); });
    me.forEach(function (r) {
      [r.left, (r.left + r.right) / 2, r.right].forEach(function (x) { TX.forEach(function (t) { if (near(x, t)) V[Math.round((t - pr.left) / Z * 2) / 2] = 1; }); });
      [r.top, (r.top + r.bottom) / 2, r.bottom].forEach(function (y) { TY.forEach(function (t) { if (near(y, t)) H[Math.round((t - pr.top) / Z * 2) / 2] = 1; }); });
    });
    pin.querySelectorAll('.hn-g').forEach(function (g) { g.remove(); });
    Object.keys(V).forEach(function (v) { pin.insertAdjacentHTML('beforeend', '<i class="hn-g v" style="left:' + v + 'px"></i>'); });
    Object.keys(H).forEach(function (h) { pin.insertAdjacentHTML('beforeend', '<i class="hn-g h" style="top:' + h + 'px"></i>'); });
    clearTimeout(lhT); lhT = setTimeout(function () { host.querySelectorAll('.hn-g').forEach(function (g) { g.remove(); }); }, 900);
  }
  function onKey(e) {
    var el = e.target.closest && e.target.closest('[data-e]'); if (!el) return;
    if (el.isContentEditable) { if (e.key === 'Escape') { el.blur(); e.stopPropagation(); } else if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); } return; }
    var p = getP(el), st = e.shiftKey ? 10 : 1, k = e.key;
    var icf = inCfg(el);
    if ((icf ? cmsel : msel).length > 1 && /^Arrow/.test(k)) {
      e.preventDefault(); var ddx = k === 'ArrowLeft' ? -st : k === 'ArrowRight' ? st : 0, ddy = k === 'ArrowUp' ? -st : k === 'ArrowDown' ? st : 0;
      var mv2 = mselEls(icf).map(function (g) { var q = getP(g); q.x += ddx; q.y += ddy; return [g, q]; });
      rec(); hlock = true; mv2.forEach(function (a) { saveP(a[0], a[1]); }); hlock = false; draw(); var f2 = host.querySelector(icf ? '.hc-dlg .poster [data-e="' + csel + '"]' : '.hn-right .poster [data-e="' + sel + '"]'); if (f2) f2.focus({ preventScroll: true }); lineHint(icf); return;
    }
    if (k === 'ArrowLeft') p.x -= st; else if (k === 'ArrowRight') p.x += st; else if (k === 'ArrowUp') p.y -= st; else if (k === 'ArrowDown') p.y += st;
    else if (k === '+' || k === '=') p.s = Math.min(4, p.s + 0.05); else if (k === '-' || k === '_') p.s = Math.max(0.3, p.s - 0.05);
    else if (k === '0' || k === 'Delete' || k === 'Backspace') p = { x: 0, y: 0, s: 1 };
    else if (k === 'Escape' && inCfg(el)) { csel = csR = null; cmsel = []; markSel(); el.blur(); e.stopPropagation(); return; }
    else if ((k === 'Enter' || k === 'F2') && !el.hasAttribute('data-nt')) { e.preventDefault(); onDbl({ target: el }); return; }
    else if (k === 'Escape') { sel = null; msel = []; markSel(); el.blur(); e.stopPropagation(); return; }
    else return;
    e.preventDefault(); var ic = inCfg(el), ek = el.getAttribute('data-e'); applyP(el, p); saveP(el, p); if (ic) { var ne = host.querySelector('.hc-dlg .poster [data-e="' + ek + '"]'); if (ne) ne.focus({ preventScroll: true }); } else tipRefresh(); if (/^Arrow/.test(k)) lineHint(ic);
  }
  function mount() {
    var h = document.getElementById('holnHost'); if (!h || h === host) return;
    host = h; host.addEventListener('click', onClick); host.addEventListener('change', onChange); host.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.cf && e.target.type !== 'color') onCfg(e); }); host.addEventListener('focusout', onEdit); host.addEventListener('mousedown', onDown); host.addEventListener('dblclick', onDbl); host.addEventListener('keydown', onKey); host.addEventListener('wheel', function (e) { if ((e.ctrlKey || e.metaKey) && e.target.closest && e.target.closest('.hn-right .pwrap, .hc-dlg .pwrap')) { e.preventDefault(); setZoom(zoomV + (e.deltaY < 0 ? 0.1 : -0.1)); } }, { passive: false }); draw();
  }
  document.addEventListener('keydown', function (e) {
    if (!host || !document.body.contains(host) || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.type !== 'checkbox')) return;
    if (document.querySelector('[role=dialog]:not([hidden])')) return;
    var k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); step(true); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); step(false); }
  });
  // 치는 중에는 다시 그리기를 미룸
  var lateT = 0; function autoDraw() { clearTimeout(lateT); if (host && host.querySelector('.hc-dlg')) return; if ((window.academy && window.academy.holding && window.academy.holding()) || (host && host.querySelector('[contenteditable]:focus'))) { lateT = setTimeout(autoDraw, 700); return; } draw(); }
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === CKEY || e.key === 'academy.holidays') autoDraw(); });
  document.addEventListener('academy:data', autoDraw);
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  window.HolNotice = { draw: draw, print: doPrint };
})();

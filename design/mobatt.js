// 모바일 출석부 (시안 D 모양). 휴대폰(폭 760px 이하)에서 출석부를 열면 이 화면이 데스크탑 표 위를 덮는다.
// 계산·저장·권한은 모두 데스크탑 출석부(comp)의 것을 그대로 쓴다: 출결은 칸을 고른 뒤 applyMark / clearPart('att'), 보강은 openPop('mk'),
// 이름 = 수업 정보 간단 수정(r.quick), 수강 = 수강 내역(r.tkClick), 레슨횟수 = ltInfo 창. 수납·휴원·퇴원·월 마감은 없음.
(function () {
  var Q = new URLSearchParams(location.search);
  function want() {
    if (Q.get('calc') || Q.get('sheetfor')) return false;
    if (Q.get('m') === '1') return true;
    if (Q.get('m') === '0') return false;
    var desk = ''; try { desk = localStorage.getItem('attendance.desk') || ''; } catch (e) {}
    return !desk && window.matchMedia && matchMedia('(max-width: 760px)').matches;
  }
  var ON = want(), S = { day: 0, k: 0, pop: null, scrollTo: false };
  var W = ['일', '월', '화', '수', '목', '금', '토'];
  var I = {
    l: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    r: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    rs: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    cal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    logo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16l2 2 4-4"/></svg>'
  };
  var CSS = '' +
    'html.mob,html.mob body{overflow:hidden!important;height:100%}' +
    'html.mob [role=dialog]{max-width:calc(100vw - 16px)!important;max-height:calc(100dvh - 24px)!important;overflow:auto}' +
    '#mobRoot{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;background:#F5F6F8;color:#1A1D21;font-family:Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;letter-spacing:-.01em;font-variant-numeric:tabular-nums;-webkit-tap-highlight-color:transparent}' +
    '#mobRoot button{font:inherit;color:inherit;cursor:pointer}' +
    '#mobRoot .top{flex:none;background:#fff;padding:12px 22px 8px;display:flex;flex-direction:column;gap:8px;box-shadow:0 1px 0 rgba(0,0,0,.04)}' +
    '#mobRoot .trow{display:flex;align-items:center;gap:8px}' +
    '#mobRoot .ticon{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;flex:none;color:#fff}' +
    '#mobRoot .ttl{font-size:17px;font-weight:800;letter-spacing:-.02em;white-space:nowrap}' +
    '#mobRoot .mon{margin-left:auto;font-size:13px;font-weight:600;color:#6B7280}' +
    '#mobRoot .stats{display:flex;gap:6px;align-items:center;min-width:0}' +
    '#mobRoot .st{border:0;background:#F3F4F6;border-radius:8px;height:30px;padding:0 9px;display:flex;align-items:center;gap:5px;white-space:nowrap}' +
    '#mobRoot .st small{font-size:11px;color:#9AA1AB;font-weight:600}#mobRoot .st strong{font-size:14px;font-weight:600}' +
    '#mobRoot .tch{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;min-width:0;overflow:hidden;white-space:nowrap}' +
    '#mobRoot .tch i{width:10px;height:10px;border-radius:50%;flex:none}' +
    '#mobRoot .dates{flex:none;background:#fff;padding:6px 12px 10px;box-shadow:0 6px 12px -10px rgba(0,0,0,.18);display:flex;gap:6px;align-items:center}' +
    '#mobRoot .dar{width:40px;height:40px;border:0;border-radius:12px;background:#F3F4F6;display:grid;place-items:center;flex:none}' +
    '#mobRoot .dar:disabled{opacity:.3}' +
    '#mobRoot .dmain{flex:1;min-width:0;height:40px;border:0;border-radius:12px;background:#F3F4F6;display:flex;align-items:center;justify-content:center;gap:8px;font-size:17px;font-weight:700;white-space:nowrap}' +
    '#mobRoot .dmain svg{color:#00A6AB;flex:none}' +
    '#mobRoot .tdy{height:22px;padding:0 8px;border-radius:11px;background:#00A6AB;color:#fff;font-size:12px;font-weight:600;display:inline-flex;align-items:center}' +
    '#mobRoot .gotd{height:40px;padding:0 10px;border:0;border-radius:12px;background:#E6F6F6;color:#00797D;font-size:13px;font-weight:600;flex:none}' +
    '#mobRoot .body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding-bottom:24px}' +
    '#mobRoot .grp{margin:14px 12px 0}' +
    '#mobRoot .gh{display:flex;align-items:center;gap:6px;padding:4px 4px 8px;font-size:13px;font-weight:600;color:#6B7280}' +
    '#mobRoot .grp.hl .gh{color:#00A6AB}' +
    '#mobRoot .wchip{height:20px;min-width:24px;padding:0 6px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;background:#ECEEF1;color:#4B5563}' +
    '#mobRoot .grp.hl .wchip{background:#00A6AB;color:#fff}' +
    '#mobRoot .sep{margin:26px 16px 0;font-size:12px;font-weight:600;color:#9AA1AB}' +
    '#mobRoot .cards{display:flex;flex-direction:column;gap:10px}' +
    '#mobRoot .card{background:#fff;border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:10px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 4px 14px rgba(16,24,40,.06)}' +
    '#mobRoot .grp.hl .card{box-shadow:0 0 0 1.5px rgba(0,166,171,.55),0 6px 18px rgba(0,166,171,.14)}' +
    '#mobRoot .card.flash{box-shadow:0 0 0 2px #3DBE6E,0 6px 18px rgba(61,190,110,.2)!important}' +
    '#mobRoot .chead{display:flex;align-items:stretch;gap:6px}' +
    '#mobRoot .cb{border:0;background:transparent;border-radius:10px;min-height:44px;display:flex;align-items:center;gap:6px;text-align:left;transition:background .15s;min-width:0}' +
    '#mobRoot .cb:active{background:#F1F4F2}#mobRoot .cb>svg{flex:none;opacity:.35;margin-left:auto}' +
    '#mobRoot .nm{flex:none;max-width:48%;padding:0 6px 0 8px}' +
    '#mobRoot .nmw{display:flex;flex-direction:column;gap:2px;align-items:flex-start;min-width:0}' +
    '#mobRoot .nm b{font-size:16px;font-weight:600;position:relative;white-space:nowrap;display:inline-flex;align-items:center;gap:4px}' +
    '#mobRoot .nm .dot{position:absolute;top:-1px;right:-8px;width:7px;height:7px;border-radius:50%;background:#F08A3C}' +
    '#mobRoot .nm small{font-size:11px;color:#9AA1AB;display:flex;gap:4px;align-items:center;white-space:nowrap}' +
    '#mobRoot .badge{height:17px;padding:0 5px;border-radius:6px;font-size:10px;font-weight:600;display:inline-flex;align-items:center}' +
    '#mobRoot .tk{flex:1;padding:0 8px 0 6px;gap:8px}' +
    '#mobRoot .dots{display:flex;flex-direction:column;gap:3px;flex:none}#mobRoot .dl{display:flex;gap:5px}#mobRoot .dg{display:flex;gap:2px}' +
    '#mobRoot .tkt{margin-left:auto;font-size:12px;text-align:right;line-height:1.25;min-width:0}' +
    '#mobRoot .acts{display:grid;grid-template-columns:repeat(4,1fr);background:#F3F4F6;border-radius:12px;padding:3px}' +
    '#mobRoot .ab{height:38px;border:0;background:transparent;border-radius:9px;font-size:14px;font-weight:600;color:#6B7280}' +
    '#mobRoot .ab:disabled{opacity:.35}' +
    '#mobRoot .ab.on{color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12)}' +
    '#mobRoot .ab.on.att{background:#00A6AB}#mobRoot .ab.on.abs{background:#D92D20}#mobRoot .ab.on.mkup{background:#5B86C9}#mobRoot .ab.on.pp{background:#8A949E}' +
    '#mobRoot .lock{font-size:12px;color:#9AA1AB;text-align:center;padding:8px 0 2px}' +
    '#mobRoot .memo{margin:24px 12px 0}#mobRoot .memo label{font-size:12px;font-weight:600;color:#6B7280;display:block;margin-bottom:6px}' +
    '#mobRoot .memo textarea{width:100%;box-sizing:border-box;min-height:96px;border:0;border-radius:14px;padding:12px;font:inherit;font-size:16px;resize:vertical;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.05)}' +
    '#mobRoot .foot{display:flex;justify-content:center;margin:18px 0 8px}#mobRoot .foot button{border:0;background:none;font-size:12px;color:#9AA1AB;text-decoration:underline}' +
    '#mobRoot .empty{margin:40px 16px;text-align:center;color:#9AA1AB;font-size:14px}' +
    '#mobRoot .scrim{position:fixed;inset:0;background:rgba(23,32,28,.35);z-index:31;display:flex;align-items:center;justify-content:center;padding:16px}' +
    '#mobRoot .pop{width:100%;max-width:360px;background:#fff;border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:14px;box-shadow:0 24px 60px rgba(23,32,28,.25)}' +
    '#mobRoot .ph{display:flex;align-items:center}#mobRoot .ph h3{margin:0;font-size:18px;font-weight:700}' +
    '#mobRoot .px{margin-left:auto;width:36px;height:36px;border:0;border-radius:50%;background:#F3F4F6;display:grid;place-items:center}' +
    '#mobRoot .ptx{font-size:16px;line-height:1.5;text-align:center;padding:6px 0;white-space:pre-line}' +
    '#mobRoot .btnrow{display:flex;gap:8px}#mobRoot .btn{flex:1;height:48px;border-radius:14px;border:0;background:#F3F4F6;font-size:15px;font-weight:600}' +
    '#mobRoot .btn.pri{background:#00A6AB;color:#fff}#mobRoot .btn.red{background:#D92D20;color:#fff}' +
    '#mobRoot .cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}' +
    '#mobRoot .cal .h{font-size:12px;font-weight:600;color:#9AA1AB;text-align:center;padding:4px 0}#mobRoot .cal .h.sun{color:#D92D20}#mobRoot .cal .h.sat{color:#3B6FC4}' +
    '#mobRoot .dt{height:44px;border-radius:12px;border:2px solid transparent;background:none;display:grid;place-items:center;font-size:16px;font-weight:600;position:relative}' +
    '#mobRoot .dt.sat{color:#3B6FC4}#mobRoot .dt.sun{color:#D92D20}#mobRoot .dt.on{border-color:#1A1D21}' +
    '#mobRoot .dt.today{background:#00A6AB;color:#fff}' +
    '#mobRoot .dt.today::after{content:"오늘";position:absolute;bottom:-7px;left:50%;transform:translateX(-50%);font-size:9px;font-weight:700;background:#fff;color:#00A6AB;border:1px solid #00A6AB;border-radius:6px;padding:0 4px;line-height:13px}';


  CSS += '' +
    '#mobRoot{background:#F2F3F7;user-select:none;-webkit-user-select:none}' +
    '#mobRoot textarea{user-select:text;-webkit-user-select:text}' +
    '#mobRoot .top{position:relative;z-index:2;background:rgba(255,255,255,.86);-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);padding:calc(env(safe-area-inset-top) + 10px) 20px 6px;box-shadow:none;gap:10px}' +
    '#mobRoot .trow{gap:10px}#mobRoot .ticon{display:none}' +
    '#mobRoot .ttl{font-size:28px;font-weight:800;letter-spacing:-.03em}' +
    '#mobRoot .mon{order:-1;width:100%;margin:0;font-size:13px;color:#8E8E93;font-weight:600}' +
    '#mobRoot .trow{flex-wrap:wrap;row-gap:0}' +
    '#mobRoot .av{margin-left:auto;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:15px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.15)}' +
    '#mobRoot .stats{gap:8px}#mobRoot .st{height:auto;padding:8px 12px;border-radius:14px;background:#fff;flex-direction:column;align-items:flex-start;gap:0;box-shadow:0 1px 2px rgba(0,0,0,.05);flex:1}' +
    '#mobRoot .st strong{font-size:20px;font-weight:700;letter-spacing:-.02em}#mobRoot .st small{font-size:11px}' +
    '#mobRoot .st.tchs{flex:1.4}#mobRoot .st.tchs strong{font-size:15px;line-height:24px;display:flex;align-items:center;gap:6px}#mobRoot .st.tchs i{width:9px;height:9px;border-radius:50%}' +
    '#mobRoot .tch{display:none}' +
    '#mobRoot .dates{position:relative;z-index:2;background:rgba(255,255,255,.86);-webkit-backdrop-filter:saturate(180%) blur(18px);backdrop-filter:saturate(180%) blur(18px);padding:4px 16px 12px;box-shadow:0 .5px 0 rgba(0,0,0,.12)}' +
    '#mobRoot .dar{border-radius:50%;width:38px;height:38px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.1)}' +
    '#mobRoot .dmain{border-radius:19px;height:38px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.1);font-size:16px}' +
    '#mobRoot .gotd{border-radius:19px;height:38px;padding:0 14px;background:#00A6AB;color:#fff}' +
    '#mobRoot .body{padding-bottom:calc(env(safe-area-inset-bottom) + 28px)}' +
    '#mobRoot .grp{margin:18px 16px 0}' +
    '#mobRoot .gh{position:sticky;top:0;z-index:1;padding:6px 4px;margin:0 -4px 4px;font-size:13px;text-transform:none;color:#8E8E93;background:#F2F3F7}' +
    '#mobRoot .cards{gap:0;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.04)}' +
    '#mobRoot .card{border-radius:0;box-shadow:none;padding:12px 14px 12px 14px;gap:10px;position:relative}' +
    '#mobRoot .card+.card::before{content:"";position:absolute;top:0;left:66px;right:0;height:.5px;background:#D1D1D6}' +
    '#mobRoot .grp.hl .cards{box-shadow:0 0 0 2px #00A6AB,0 8px 24px rgba(0,166,171,.16)}#mobRoot .grp.hl .card{box-shadow:none}' +
    '#mobRoot .card.flash{background:#EAF8EE}' +
    '#mobRoot .ini{width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:15px;font-weight:700;align-self:center}' +
    '#mobRoot .nm{padding:0 4px 0 0;gap:12px}#mobRoot .cb{transition:transform .12s,background .15s}#mobRoot .cb:active{transform:scale(.97);background:transparent}' +
    '#mobRoot .acts{margin-left:52px;border-radius:10px;padding:2px;background:#EEEEF0}' +
    '#mobRoot .ab{height:34px;border-radius:8px;font-size:14px;color:#3C3C43;transition:transform .12s}#mobRoot .ab:active{transform:scale(.94)}' +
    '#mobRoot .ab.on{box-shadow:0 3px 8px rgba(0,0,0,.12),0 1px 1px rgba(0,0,0,.08)}' +
    '#mobRoot .lock{margin-left:52px;text-align:left}' +
    '#mobRoot .memo{margin:28px 16px 0}#mobRoot .memo label{font-size:13px;color:#8E8E93;padding-left:4px}#mobRoot .memo textarea{border-radius:16px;box-shadow:none}' +
    '#mobRoot .sep{margin:30px 20px 0;color:#8E8E93}' +
    '#mobRoot .scrim{background:rgba(0,0,0,.32);animation:mfade .2s}#mobRoot .pop{border-radius:26px;animation:mpop .28s cubic-bezier(.2,1.3,.4,1)}' +
    '#mobRoot .btn{border-radius:14px}' +
    '@keyframes mfade{from{opacity:0}}@keyframes mpop{from{opacity:0;transform:scale(.9)}}' +
    '@media (prefers-reduced-motion:reduce){#mobRoot .scrim,#mobRoot .pop{animation:none}}';

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var KIND = [['수', '출석', 'att'], ['결', '결석', 'abs'], ['보', '보강', 'mkup'], ['연', '연기', 'pp']];
  function kName(k) { for (var i = 0; i < KIND.length; i++) if (KIND[i][0] === k) return KIND[i][1]; return k; }

  function ensure() {
    var root = document.getElementById('mobRoot');
    if (root) return root;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    if (!document.querySelector('link[href*="pretendard"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css'; document.head.appendChild(l); }
    document.documentElement.classList.add('mob');
    // 홈 화면에 추가하면 앱처럼 (주소창 없이 전체 화면)
    [['apple-mobile-web-app-capable', 'yes'], ['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-status-bar-style', 'default'], ['apple-mobile-web-app-title', '출석부'], ['theme-color', '#FFFFFF']].forEach(function (m) { if (!document.querySelector('meta[name="' + m[0] + '"]')) { var x = document.createElement('meta'); x.name = m[0]; x.content = m[1]; document.head.appendChild(x); } });
    var vp = document.querySelector('meta[name=viewport]'); if (vp && vp.content.indexOf('viewport-fit') < 0) vp.content += ', viewport-fit=cover';
    root = document.createElement('div'); root.id = 'mobRoot'; document.body.appendChild(root);
    root.addEventListener('click', onClick);
    root.addEventListener('focusout', function (e) { if (e.target && e.target.id === 'mobMemo' && C) { var me = (C.tKey() || '').replace(' 원장님', ''); C.saveAttMemo(me, e.target.value); } });
    return root;
  }
  var C = null;

  function sheetIdx(k) { var L = C.sheetList(); for (var i = 0; i < L.length; i++) if (L[i][1] === k) return i; return -1; }
  function curK() { var c = C.sheetList()[C.state.sheet] || []; return c[1] || 11; }
  function today() { var t = C.todayYmd(); return { k: C.kOf(t), d: +t.slice(8, 10) }; }

  function render(comp) {
    if (!ON) return;
    C = comp;
    var root = ensure();
    var K = curK(), Y = C.kY(K), M = C.kM(K), ND = new Date(Y, M, 0).getDate(), T = today();
    if (S.k !== K) { S.k = K; S.day = T.k === K ? T.d : (S.day > ND ? ND : (S.day || 1)); S.scrollTo = true; }
    if (S.day > ND) S.day = ND;
    var D = S.day, wd = W[new Date(Y, M - 1, D).getDay()], isToday = T.k === K && T.d === D;
    var meta = C._meta || {}, groups = C._pgList || [], tName = (C.tKey() || '').replace(' 원장님', ''), tCol = C.teacherColor ? C.teacherColor(tName) : ['#E6F6F6', '#00A6AB'];
    var hide = C._rowHide || [];
    var h = '';
    h += '<div class="top"><div class="trow"><span class="mon">현실용음악학원 · ' + Y + '년 ' + M + '월</span><span class="ttl">출석부</span><span class="av" style="background:' + esc(tCol[1] || '#00A6AB') + '">' + esc(tName.slice(0, 1)) + '</span></div>';
    var head = 0; groups.forEach(function (g) { if (['휴원', '퇴원', '이동'].indexOf(g.key) < 0) head += (g.rows || []).length; });
    h += '<div class="stats"><button class="st" data-lt="1"><small>레슨횟수</small><strong>' + (meta.lessons || 0) + '</strong></button><span class="st"><small>재원</small><strong>' + head + '</strong></span><span class="st tchs"><small>담당</small><strong><i style="background:' + esc(tCol[1] || '#00A6AB') + '"></i>' + esc(tName) + '</strong></span>' +
      '<span class="tch"><i style="background:' + esc(tCol[1] || '#00A6AB') + '"></i>' + esc(tName) + '</span></div></div>';
    h += '<div class="dates"><button class="dar" data-mv="-1" aria-label="전날"' + (D === 1 && sheetIdx(K - 1) < 0 ? ' disabled' : '') + '>' + I.l + '</button>' +
      '<button class="dmain" data-cal="1">' + I.cal + M + '월 ' + D + '일 (' + wd + ')' + (isToday ? '<span class="tdy">오늘</span>' : '') + '</button>' +
      '<button class="dar" data-mv="1" aria-label="다음날"' + (D === ND && sheetIdx(K + 1) < 0 ? ' disabled' : '') + '>' + I.r + '</button>' +
      (isToday ? '' : '<button class="gotd" data-today="1">오늘로</button>') + '</div>';
    h += '<div class="body" id="mobBody">';
    var any = false, sepDone = false;
    groups.forEach(function (g) {
      var rows = g.rows || [];
      if (!rows.length) return;
      any = true;
      var out = ['휴원', '퇴원', '이동'].indexOf(g.key) >= 0;
      if (out && !sepDone) { sepDone = true; h += '<div class="sep">휴원 · 퇴원 · 이동</div>'; }
      var lab = String(g.label || '').replace(/\n/g, ''), hl = lab === wd;
      h += '<section class="grp' + (hl ? ' hl' : '') + '"' + (hl ? ' id="mobHl"' : '') + '><div class="gh"><span class="wchip">' + esc(lab) + '</span>' + rows.length + '명' + (hl ? ' · ' + M + '/' + D + ' 수업' : '') + '</div><div class="cards">';
      rows.forEach(function (r, i) {
        var R = r.mR, cell = (r.cells || [])[D - 1] || {}, mk = cell.mk || '', locked = !!(hide[R] && hide[R](D));
        var bad = '';
        if (r.isNew) bad += '<span class="badge" style="background:#E3ECFD;color:#2952A3">신규</span>';
        if (r.flashTag) bad += '<span class="badge" style="background:#E6F6F6;color:#007E82">' + esc(r.flashTag) + '</span>';
        if (r.check) bad += '<span class="badge" style="' + esc(r.checkChip) + '">' + esc(r.check) + '</span>';
        var dots = '<span class="dots">' + (r.dotLines || []).map(function (l) { return '<span class="dl">' + l.groups.map(function (g2) { return '<span class="dg">' + g2.dots.map(function (d) { return '<span style="' + esc(d.style) + '"></span>'; }).join('') + '</span>'; }).join('') + '</span>'; }).join('') + '</span>';
        if (r.pool) dots = '<span class="dots">' + r.pool.lines.map(function (l) { return '<span class="dl">' + l.groups.map(function (g2) { return '<span class="dg">' + g2.dots.map(function (d) { return '<span style="' + esc(d.style) + '"></span>'; }).join('') + '</span>'; }).join('') + '</span>'; }).join('') + '</span>';
        var txt = (r.subParts || []).map(function (p) { return '<span style="' + esc(p.style) + '">' + esc(p.t) + '</span>'; }).join('') + (r.diffLine ? '<br><span style="' + esc(r.diffStyle) + '">' + esc(r.diffLine) + '</span>' : '');
        h += '<article class="card" data-card="' + esc(r.mSid) + '"><div class="chead">' +
          '<button class="cb nm" data-g="' + esc(g.key) + '" data-i="' + i + '" data-a="name"><span class="ini" style="' + (r.mPro ? 'background:#EDE6FA;color:#7A5FBF' : 'background:#E6F6F6;color:#00797D') + '">' + esc(String(r.name).replace(/^[A-Za-z]\)/, '').slice(0, 1)) + '</span><span class="nmw"><b>' + esc(r.name) + (r.chgTip ? '<span class="dot"></span>' : '') + '</b><small>' + (r.hasTime !== false && r.time ? esc(r.time) : '') + bad + (r.stTxt ? '<span style="' + esc(r.stStyle) + '">' + esc(r.stTxt) + '</span>' : '') + '</small></span>' + I.rs + '</button>' +
          '<button class="cb tk" data-g="' + esc(g.key) + '" data-i="' + i + '" data-a="tk">' + dots + '<span class="tkt">' + txt + '</span>' + I.rs + '</button></div>';
        if (locked) h += '<div class="lock">다른 강사 칸이에요</div>';
        else h += '<div class="acts">' + KIND.map(function (k) { return '<button class="ab ' + k[2] + (mk === k[0] ? ' on' : '') + '" data-g="' + esc(g.key) + '" data-i="' + i + '" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>';
        h += '</article>';
      });
      h += '</div></section>';
    });
    if (!any) h += '<div class="empty">이 달 출석부에 원생이 없어요</div>';
    var memo = (C.readAttMemo ? C.readAttMemo()[tName] : '') || '';
    var mEl = document.getElementById('mobMemo'), typing = mEl && document.activeElement === mEl;
    h += '<div class="memo"><label for="mobMemo">MEMO</label><textarea id="mobMemo">' + esc(typing ? mEl.value : memo) + '</textarea></div>';
    h += '<div class="foot"><button data-desk="1">데스크탑 화면으로 보기</button></div>';
    h += '</div>';
    h += popHtml(Y, M, ND, T, K);
    var body = document.getElementById('mobBody'), top = body ? body.scrollTop : 0;
    if (typing) { // 메모를 치는 중이면 다시 그리지 않음 (한글 조합 깨짐)
      return;
    }
    root.innerHTML = h;
    body = document.getElementById('mobBody');
    if (S.scrollTo) { S.scrollTo = false; var hl = document.getElementById('mobHl'); if (hl && body) body.scrollTop = Math.max(0, hl.offsetTop - body.offsetTop - 8); }
    else if (body) body.scrollTop = top;
    if (S.flash) { var c = root.querySelector('[data-card="' + S.flash + '"]'); S.flash = null; if (c) { c.classList.add('flash'); c.scrollIntoView({ block: 'center' }); setTimeout(function () { c.classList.remove('flash'); }, 1800); } }
  }

  function popHtml(Y, M, ND, T, K) {
    var P = S.pop;
    if (!P) return '';
    var hd = function (t) { return '<div class="ph"><h3>' + t + '</h3><button class="px" data-close="1" aria-label="닫기">' + I.x + '</button></div>'; };
    if (P.type === 'cal') {
      var first = new Date(Y, M - 1, 1).getDay(), c = '';
      W.forEach(function (w, i) { c += '<span class="h' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + w + '</span>'; });
      for (var i = 0; i < first; i++) c += '<span></span>';
      for (var d = 1; d <= ND; d++) { var w = new Date(Y, M - 1, d).getDay(); c += '<button class="dt' + (w === 6 ? ' sat' : '') + (w === 0 ? ' sun' : '') + (T.k === K && T.d === d ? ' today' : '') + (d === S.day ? ' on' : '') + '" data-day="' + d + '">' + d + '</button>'; }
      return '<div class="scrim" data-close="1"><div class="pop" role="dialog" aria-label="날짜 고르기">' + hd(Y + '년 ' + M + '월') + '<div class="cal">' + c + '</div>' + (T.k === K || sheetIdx(T.k) >= 0 ? '<div class="btnrow"><button class="btn pri" data-today="1">오늘로 가기</button></div>' : '') + '</div></div>';
    }
    if (P.type === 'cf') return '<div class="scrim" data-close="1"><div class="pop" role="dialog" aria-label="확인"><div class="ptx">' + esc(P.text) + '</div><div class="btnrow"><button class="btn" data-close="1">취소</button><button class="btn ' + (P.red ? 'red' : 'pri') + '" data-ok="1">' + esc(P.okTxt || '확인') + '</button></div></div></div>';
    return '';
  }

  function rowOf(gk, i) { var g = (C._pgList || []).filter(function (x) { return String(x.key) === gk; })[0]; return g ? g.rows[+i] : null; }
  function pick(r) { C.setState({ sel: { r1: r.mR, r2: r.mR, c1: S.day, c2: S.day }, pop: null }); }
  function redraw() { render(C); }
  function goDay(k, d) {
    if (k !== curK()) { var si = sheetIdx(k); if (si < 0) return; S.day = d; S.k = k; S.scrollTo = true; C.setState({ sheet: si, sel: null }); return; }
    S.day = d; S.scrollTo = true; redraw();
  }

  function onClick(e) {
    var t = e.target.closest('button,[data-close]');
    if (!t || !C) return;
    var ds = t.dataset;
    if (ds.close !== undefined && (t.tagName === 'BUTTON' || e.target === t)) { S.pop = null; redraw(); return; }
    if (ds.ok) { var f = S.pop && S.pop.ok; S.pop = null; redraw(); if (f) f(); return; }
    if (ds.cal) { S.pop = { type: 'cal' }; redraw(); return; }
    if (ds.day) { S.pop = null; goDay(curK(), +ds.day); return; }
    if (ds.today) { S.pop = null; var T = today(); goDay(T.k, T.d); return; }
    if (ds.mv) {
      var K = curK(), nd = new Date(C.kY(K), C.kM(K), 0).getDate(), d = S.day + (+ds.mv);
      if (d < 1) { var pk = K - 1; if (sheetIdx(pk) >= 0) goDay(pk, new Date(C.kY(pk), C.kM(pk), 0).getDate()); return; }
      if (d > nd) { if (sheetIdx(K + 1) >= 0) goDay(K + 1, 1); return; }
      goDay(K, d); return;
    }
    if (ds.lt) { C.setState({ ltInfo: true }); return; }
    if (ds.desk) { try { localStorage.setItem('attendance.desk', '1'); } catch (x) {} location.reload(); return; }
    if (ds.a || ds.k) {
      var r = rowOf(ds.g, ds.i); if (!r) return;
      if (ds.a === 'name') { r.quick(); return; }
      if (ds.a === 'tk') { r.tkClick(); return; }
      var cur = ((r.cells || [])[S.day - 1] || {}).mk || '', v = ds.k, nm = r.name, when = C.kM(curK()) + '/' + S.day;
      var run = function (fn) { pick(r); fn(); };
      if (v === '보') {
        if (cur && cur !== '보') { S.pop = { type: 'cf', text: nm + ' ' + when + '\n' + kName(cur) + '을(를) 보강으로 바꾸시겠습니까?', okTxt: '바꾸기', ok: function () { run(function () { C.clearPart('att'); pick(r); C.openPop('mk'); }); } }; redraw(); return; }
        run(function () { C.openPop('mk'); }); return;
      }
      if (!cur) { run(function () { C.applyMark(v); }); return; }
      if (cur === v) { S.pop = { type: 'cf', text: nm + ' ' + when + '\n' + kName(v) + '을(를) 지우시겠습니까?', okTxt: '지우기', red: true, ok: function () { run(function () { C.clearPart('att'); }); } }; redraw(); return; }
      S.pop = { type: 'cf', text: nm + ' ' + when + '\n' + kName(cur) + '을(를) ' + kName(v) + '(으)로 바꾸시겠습니까?', okTxt: '바꾸기', ok: function () { run(function () { C.applyMark(v); }); } }; redraw(); return;
    }
  }

  // 수강 내역 창에서 수업 칩을 누르면(goLesson/goCell) 그 날짜로 가서 그 원생 카드를 초록 테두리로
  window.MobAtt = {
    on: ON,
    render: render,
    goCell: function (comp, sid, k, d) { if (!ON) return false; C = comp; S.flash = sid; S.day = d; S.k = k; S.scrollTo = false; return true; }
  };
  document.addEventListener('keydown', function (e) { if (ON && e.key === 'Escape' && S.pop) { S.pop = null; redraw(); e.stopPropagation(); } }, true);
})();

// 모바일 출석부 (시안 D 모양). 휴대폰(폭 760px 이하)에서 출석부를 열면 이 화면이 데스크탑 표 위를 덮는다.
// 계산·저장·권한은 모두 데스크탑 출석부(comp)의 것을 그대로 쓴다: 출결은 칸을 고른 뒤 applyMark / clearPart('att'), 보강은 openPop('mk'),
// 이름 = 수업 정보 간단 수정(r.quick), 수강 = 수강 내역(r.tkClick), 레슨횟수 = ltInfo 창. 수납·휴원·퇴원·월 마감은 없음.
(function () {
  var Q = new URLSearchParams(location.search);
  function want() {
    if (Q.get('calc') || Q.get('sheetfor') || Q.get('lstat')) return false;
    if (Q.get('m') === '1') return true;
    if (Q.get('m') === '0') return false;
    var desk = ''; try { localStorage.removeItem('attendance.desk'); } catch (e) {}   // 데스크탑 보기는 '시트로 보기'로 바뀜
    return !desk && window.matchMedia && (matchMedia('(max-width: 760px)').matches || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 760));
  }
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  var CSS = '' + '.msroot{position:absolute;inset:0;display:flex;flex-direction:column;background:#fff}'+'html.msht #acUser{display:none!important}.msfoot{flex:none;display:flex;justify-content:center;padding:10px 0 calc(env(safe-area-inset-bottom) + 10px);border-top:1px solid #E3E7E5}.mstop{flex:none;height:50px;display:flex;align-items:center;gap:6px;justify-content:center;padding:0 10px;border-bottom:1px solid #E3E7E5}'+'.mstop b{font-size:16px;font-weight:600;min-width:40px;text-align:center}.msb{height:32px;min-width:32px;padding:0 9px;border:1px solid #DDE3E0;border-radius:9px;background:#fff;font:600 13px Paperlogy,sans-serif;color:#17201C}.msb:disabled{opacity:.35}'+'.mstop{position:relative}#mobRoot .mvb,.msfoot .mvb{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 16px;border:1px solid #DDE3E0!important;border-radius:17px;background:#fff!important;color:#3A4450!important;font:600 13px Paperlogy,sans-serif!important;text-decoration:none!important;box-shadow:0 1px 3px rgba(0,0,0,.06)}#mobRoot .mvb svg{color:#00A6AB}.msroot,.msroot button{font-family:Paperlogy,sans-serif}.mstop .mstch{position:absolute;right:10px;top:14px;border:0;height:22px;padding:0 8px;font-size:11px!important;font-weight:600!important}.mstpl{position:absolute;top:40px;right:8px;z-index:9;background:#fff;border:1px solid #E3E7E5;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.14);padding:8px;display:flex;flex-direction:column;gap:6px}.mstpl{gap:4px!important;padding:6px!important}.mstpl button{border:0;height:28px;padding:0 12px;border-radius:14px;font:600 12.5px Paperlogy,sans-serif!important;text-align:left}'+'.mstch{height:24px;padding:0 9px;border-radius:12px;font-size:12px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap}'+'.mssc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}.mssel{outline:2.5px solid #00A6AB;outline-offset:-2px;background:#E6F6F6!important}.mstb{border-collapse:separate;border-spacing:0;font-size:12px}'+'.mstb th,.mstb td{border-right:1px solid #EEF1F0;border-bottom:1px solid #EEF1F0;height:48px;min-width:38px;text-align:center;padding:0;background:#fff;white-space:nowrap}'+'.mstb thead th{position:sticky;top:0;z-index:3;background:#F6F8F7;height:42px;font-weight:600}.mstb th small{display:block;font-size:10px;font-weight:400;color:#8A949E}'+'.mstb .sat{color:#2F6BD8}.mstb .sun{color:#D92D20}.mstb th.mstd span{display:inline-block;background:#00A6AB;color:#fff;border-radius:8px;padding:2px 6px}.mstb th.mstd small{color:#fff}.mstb td.mstc{background:#F2FBFB}'+'.mstb .msn{position:sticky;left:34px;z-index:2;min-width:46px;max-width:46px;text-align:center;padding:0;border-left:1px solid #CFD6D3;box-shadow:4px 0 6px -4px rgba(0,0,0,.2)}.mstb thead .msn{z-index:4;padding-left:0}'+'.msn button{all:unset;display:block;width:100%;height:100%;text-align:center;padding:0 3px;box-sizing:border-box}.msn b{display:block;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis}.msn i{display:block;font-style:normal;color:#8A949E;font-size:11px}.mstb .msd{position:sticky;left:0;z-index:2;min-width:34px;max-width:34px;width:34px;box-sizing:border-box;background:#fff;border-right:0}.mstb thead .msd{z-index:4;background:#F6F8F7;font-size:11px}.mstb tr.msg1>td{border-top:2px solid #E3E7E5}.mstb .msd .msdy{width:20px;height:20px;border-radius:6px;font-size:10px;margin:0}'+'.msdy{display:inline-flex;width:20px;height:20px;border-radius:6px;font-size:11px;align-items:center;justify-content:center;margin-right:4px;vertical-align:1px}'+'.msc{width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;background:#00A6AB;color:#fff}.msc.ab{background:#E0605A}.msc.un{background:#fff;border:1.5px dashed #E0605A}'+'.mst{min-width:22px;height:22px;padding:0 4px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;background:#E3ECFD;color:#1E4FA8}.mst.y{background:#EEF1F0;color:#3A4450}.mst.m{font-size:10px}'+'.msx{display:inline-flex}.msmk{display:inline-flex;flex-direction:column;align-items:center;line-height:1.1;color:#2952A3;font-weight:600;font-size:9.5px}.msmk i{align-self:stretch;height:3px;margin-top:1px;border-radius:2px;background:#2952A3}.mstb td{position:relative}.mstb td.mslk{background:repeating-linear-gradient(45deg,#F4F5F5 0 4px,#fff 4px 8px)}'+'.mstb tr.msg td{height:26px;background:#F2F4F3;color:#5E6873;font-size:11px;font-weight:600;padding-left:10px}' +
    'html.mob,html.mob body{overflow:hidden!important;height:100%}' +
    'html.mob [role=dialog]{max-width:calc(100vw - 16px)!important;max-height:calc(100dvh - 24px)!important;overflow:auto}' +
    'html.mob,html.mob body,#mobRoot{-webkit-text-size-adjust:100%;text-size-adjust:100%}' +
    '#mobRoot{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;background:#F5F6F8;color:#1A1D21;font-family:Paperlogy,"Paperlogy 4 Regular","Apple SD Gothic Neo","Malgun Gothic",sans-serif;letter-spacing:-.01em;font-variant-numeric:tabular-nums;-webkit-tap-highlight-color:transparent}' +
    '#mobRoot button{font:inherit;color:inherit;cursor:pointer}' +
    '#mobRoot .top{flex:none;background:#fff;padding:12px 22px 8px;display:flex;flex-direction:column;gap:8px;box-shadow:0 1px 0 rgba(0,0,0,.04)}' +
    '#mobRoot .trow{display:flex;align-items:center;gap:8px}' +
    '#mobRoot .ticon{width:24px;height:24px;border-radius:7px;display:grid;place-items:center;flex:none;color:#fff}#mobRoot .ticon svg{width:15px;height:15px}' +
    '#mobRoot .ttl{font-size:20px;font-weight:800;letter-spacing:-.02em;white-space:nowrap}' +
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
    '#mobRoot .nl{display:flex;align-items:baseline;gap:8px;white-space:nowrap}#mobRoot .nl .tm{font-size:13px;color:#8A949E;font-weight:600}' +
    '#mobRoot .chead .nm{max-width:none}#mobRoot .chead .tk{flex:none}#mobRoot .chead .tk .tkt{margin-left:4px}' +
    '#mobRoot .vsep{width:1px;height:22px;background:#D5DBD8;align-self:center;flex:none}' +
    '#mobRoot .grp{margin:28px 12px 0}#mobRoot .grp:first-child{margin-top:16px}' +
    '#mobRoot .gh{font-size:14px;gap:8px;padding:0 4px 10px;margin-bottom:2px;border-bottom:2px solid #DDE3E0}' +
    '#mobRoot .grp.hl .gh{border-bottom-color:#00A6AB!important}' +
    '#mobRoot .wchip{height:28px;min-width:36px;padding:0 10px;border-radius:9px;font-size:15px}' +
    '#mobRoot .cards{padding-top:10px}' +
    '#mobRoot .ab{position:relative}#mobRoot .ab+.ab::before{content:"";position:absolute;left:0;top:50%;width:1px;height:16px;margin-top:-8px;background:#CDD3D0}' +
    '#mobRoot .ab.on::before,#mobRoot .ab.on+.ab::before{display:none}' +
    '#mobRoot .card.pro .nm b{background:linear-gradient(transparent 55%,#E3D9F7 55%,#E3D9F7 92%,transparent 92%);padding:0 2px;margin:0 -2px}#mobRoot .card.pro .ab.on.att{background:#7A5FBF}' +
    'html.mob .qmob .qe-ed{display:none!important}html.mob .qmob .qe-mobbtn{display:flex!important}html.mob .qmobed a[href^="tel:"]{display:none!important}' +
    '#mobRoot .cal .dt{height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1}' +
    '#mobRoot .cal .dt.today::after{position:static;transform:none;border:0;background:none;color:#fff;font-size:10px;font-weight:600;line-height:1;padding:0;white-space:nowrap}' +
    '#mobRoot .top,#mobRoot .dates{background:#F2F3F7;box-shadow:none}#mobRoot .dates{box-shadow:0 .5px 0 rgba(0,0,0,.1);padding:4px 12px 12px}' +
    '#mobRoot .stats{gap:8px}#mobRoot .st{height:auto;padding:8px 12px;border-radius:14px;background:#fff;flex-direction:column;align-items:flex-start;gap:0;box-shadow:0 1px 2px rgba(0,0,0,.05);flex:1;border:0}' +
    '#mobRoot .st strong{font-size:20px;font-weight:700;letter-spacing:-.02em}#mobRoot .st small{font-size:11px}' +
    '#mobRoot .st.tchs{flex:1.4;min-width:0}#mobRoot .st.tchs strong{font-size:15px;line-height:24px;display:flex;align-items:center;gap:6px;white-space:nowrap}#mobRoot .st.tchs i{width:9px;height:9px;border-radius:50%;flex:none}' +
    '#mobRoot .tch{display:none}' +
    '#mobRoot .dar{border-radius:50%;width:38px;height:38px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.1)}' +
    '#mobRoot .dmain{border-radius:19px;height:38px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.1);font-size:16px}' +
    '#mobRoot .gotd{border-radius:19px;height:38px;padding:0 14px;background:#00A6AB;color:#fff}' +
    '#mobRoot .st{flex-direction:row!important;align-items:center!important;justify-content:center;gap:6px!important;height:40px!important;padding:0 10px!important;white-space:nowrap}#mobRoot .st strong{font-size:17px!important}#mobRoot .st.tchs strong{font-size:14px!important}' +
    '@keyframes mIn{from{opacity:0;transform:translateY(10px)}}' +
    '@keyframes mInL{from{opacity:0;transform:translateX(-18px)}}@keyframes mInR{from{opacity:0;transform:translateX(18px)}}' +
    '@keyframes mPop{0%{transform:scale(.8)}55%{transform:scale(1.12)}100%{transform:scale(1)}}' +
    '@keyframes mGlow{0%{box-shadow:0 0 0 0 rgba(0,166,171,.45)}100%{box-shadow:0 0 0 10px rgba(0,166,171,0)}}' +
    '@keyframes mFade{from{opacity:0}}@keyframes mZoom{from{opacity:0;transform:scale(.92) translateY(8px)}}' +
    '@keyframes mDot{0%,100%{transform:scale(1)}50%{transform:scale(1.25)}}' +
    '#mobRoot .menter .card{animation:mIn .32s cubic-bezier(.2,.8,.3,1) both}' +
    '#mobRoot .menter .grp:nth-child(1) .card{animation-delay:0s}#mobRoot .menter .grp:nth-child(2) .card{animation-delay:.04s}#mobRoot .menter .grp:nth-child(3) .card{animation-delay:.08s}#mobRoot .menter .grp:nth-child(n+4) .card{animation-delay:.12s}' +
    '#mobRoot .menter .grp.hl .card{animation-name:mIn}' +
    '#mobRoot .mslide.from-l{animation:mInL .28s cubic-bezier(.2,.8,.3,1)}#mobRoot .mslide.from-r{animation:mInR .28s cubic-bezier(.2,.8,.3,1)}' +
    '#mobRoot .ab.mpop{animation:mPop .34s cubic-bezier(.3,1.5,.5,1)}#mobRoot .card.mglow{animation:mGlow .6s ease-out}' +
    'html.mob input,html.mob select,html.mob textarea{font-size:16px!important}' +
    '#mobRoot .st{height:32px!important;padding:0 8px!important;border-radius:10px!important;gap:5px!important}#mobRoot .st strong{font-size:14px!important}#mobRoot .st small{font-size:10px!important}#mobRoot .st.tchs strong{font-size:13px!important}#mobRoot .stats{gap:6px!important}' +
    '#mobRoot .nl{align-items:center!important}#mobRoot .nl .badge{align-self:center}' +
    '#mobRoot .chead .tk{flex:1!important;min-width:0}#mobRoot .chead .tk .dl{flex-wrap:nowrap}#mobRoot .chead .tk .tkt{margin-left:auto}' +
    '#mobRoot.lay2 .card{display:grid;grid-template-columns:minmax(0,1fr) 1px 148px;gap:0 10px;align-items:center;padding:8px 10px 8px 6px}' +
    '#mobRoot.lay2 .card::after{content:"";grid-column:2;grid-row:1;width:1px;height:70%;background:#D5DBD8;align-self:center}' +
    '#mobRoot.lay2 .chead{grid-column:1;grid-row:1;flex-direction:column;align-items:stretch;gap:0}#mobRoot.lay2 .chead .vsep{display:none}' +
    '#mobRoot.lay2 .cb{min-height:36px}#mobRoot.lay2 .chead .tk{flex:none!important;padding-left:8px}' +
    '#mobRoot.lay2 .acts,#mobRoot.lay2 .lock{grid-column:3;grid-row:1}#mobRoot.lay2 .acts{grid-template-columns:1fr 1fr;gap:2px}#mobRoot.lay2 .ab{height:36px}' +
    '#mobRoot.lay2 .ab:nth-child(3)::before{display:none}#mobRoot.lay2 .lock{margin:0;text-align:center}' +
    'html.mob [role=dialog][aria-label="변경 기록"].noexp.noprint{height:calc(100dvh - 32px)!important;z-index:1002!important}' +
    '#mobLsDim{position:fixed;inset:0;background:rgba(23,32,28,.25);z-index:1001}#mobLs{position:fixed;inset:0;margin:auto;width:calc(100vw - 24px);max-width:440px;height:calc(100dvh - 32px)!important;max-height:none!important;background:#fff;border-radius:24px;z-index:1002;box-shadow:0 24px 60px rgba(23,32,28,.28);font-family:Paperlogy,sans-serif;color:#17201C}' +
    '#mobLs .lsin{height:100%;display:flex;flex-direction:column;padding:0 8px;box-sizing:border-box}#mobLs button{font-family:inherit;cursor:pointer}' +
    '#mobLs .lsh{padding:18px 18px 10px;display:flex;align-items:center;gap:10px}#mobLs .lsh b{font-size:18px;font-weight:600;background:linear-gradient(transparent 55%,#BFEAEB 55%)}#mobLs .lsh span{font-size:13px;color:#5B6670}#mobLs .x{margin-left:auto;width:32px;height:32px;border:1px solid #DDE2DF;border-radius:10px;background:#fff;color:#5B6670;font-size:16px}' +
    '#mobLs .lsy{display:flex;align-items:center;justify-content:center;gap:12px;padding:0 18px 10px}#mobLs .lsy button{width:32px;height:32px;border:1px solid #DDE2DF;border-radius:10px;background:#fff;font-size:16px}#mobLs .lsy b{font-size:16px;font-weight:600}' +
    '#mobLs .lty .all{background:#17201C!important;color:#fff!important;opacity:.55}#mobLs .lty .all.on{opacity:1;box-shadow:0 0 0 2px #17201C!important}#mobLs .lty .ltsep{display:inline-block;width:1px;height:22px;background:#D9DEE3;margin:0 4px;vertical-align:middle;align-self:center}' +
    '#mobLs .lstab{display:flex;gap:4px;margin:16px 16px 0;padding:3px;background:#EEF1EF;border-radius:11px}#mobLs .lstab button{flex:1;height:34px;border:none;border-radius:9px;background:transparent;color:#5E6873;font-family:inherit;font-size:14px;font-weight:600}#mobLs .lstab .on{background:#fff;color:#007E82;box-shadow:0 1px 3px rgba(0,0,0,.08)}' +
    '#mobLs .lsh2 .lsy{padding:0;gap:8px}#mobLs .lsh2 .lsy b{background:none!important;font-size:17px!important;color:#17201C}#mobLs .lsh2 .lst{margin:0 0 0 auto;padding:6px 12px;gap:8px}#mobLs .lsh2 .lst b{margin-left:0;font-size:18px;background:none}#mobLs .lsh2 .x{margin-left:6px}#mobLs .lsg{display:flex;align-items:flex-end;gap:4px;height:110px;margin:0 16px 12px;padding:10px 10px 6px;border:1px solid #E6EAE8;border-radius:16px}#mobLs .lsg button{flex:1;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;border:none;background:none;padding:0;font-family:inherit;min-width:0}#mobLs .lsg .col{width:70%;max-width:34px;display:flex;flex-direction:column;border-radius:5px 5px 0 0;overflow:hidden;min-height:0;opacity:.85}#mobLs .lsg .col i{display:block;min-height:1px}#mobLs .lsg em{font-style:normal;font-size:10px;font-weight:600;color:#5E6873}#mobLs .lsg small{font-size:10px;color:#8A949E}#mobLs .lsg .cur .col{opacity:1;box-shadow:0 0 0 2px #00A6AB}#mobLs .lsg .cur small{color:#007E82;font-weight:700}#mobLs .lsg button:not([disabled]):hover .col{opacity:1}' +
    '#mobLs .lst{margin:0 16px 10px;background:#E6F6F6;border-radius:16px;padding:12px 14px;display:flex;align-items:center}#mobLs .lst small{font-size:12px;color:#007E82}#mobLs .lst b{margin-left:auto;font-size:24px;font-weight:600;color:#007E82}' +
    '#mobLs .lsl{flex:1;overflow:auto;padding:0 16px 16px}#mobLs .lse{text-align:center;color:#8A949E;font-size:14px;padding:40px 0}' +
    '#mobLs .lsm{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:#fff;border:1px solid #E1E6E3;border-radius:14px;padding:10px 12px;margin-bottom:8px}#mobLs .lsm.cur{border-color:#00A6AB;background:#F6FCFC}' +
    '#mobLs .lr{display:flex;align-items:center;gap:8px}#mobLs .mn{font-size:15px;font-weight:600;width:44px}#mobLs .bar{flex:1;height:8px;border-radius:4px;background:#EEF1F0;overflow:hidden;display:flex}#mobLs .bar i{display:block;height:100%}' +
    '#mobLs .n{font-size:17px;font-weight:600;min-width:44px;text-align:right}#mobLs .n small{font-size:11px;color:#8A949E;font-weight:400}' +
    '#mobLs .ch{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;padding-left:52px}#mobLs .ch span{font-size:11px;padding:2px 7px;border-radius:999px}' +
    '#mobLs .sub{font-size:11px;color:#8A949E;padding-left:52px;margin-top:3px}#mobLs .now{font-size:10px;background:#00A6AB;color:#fff;border-radius:999px;padding:1px 6px;margin-left:4px}' +
    '#mobLs .bk{width:32px;height:32px;border:1px solid #DDE2DF;border-radius:10px;background:#fff;color:#5B6670;font-size:16px}' +
    '#mobLs .lty{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}#mobLs .lty button{border:0;height:28px;padding:0 11px;border-radius:999px;font-size:13px;font-weight:600}' +
    '#mobLs .ldg,html.mob .ltg .ltgd{display:flex;align-items:center;gap:8px;margin:12px 0 6px}#mobLs .ldg span{font-size:13px;font-weight:600;padding:3px 10px;border-radius:8px}#mobLs .ldg i{flex:1;height:2px;border-radius:1px}' +
    '#mobLs .ldr{border:1px solid #E6EAE8;border-radius:14px;padding:10px 12px;margin-bottom:6px}#mobLs .ldt{display:flex;align-items:baseline;gap:6px}#mobLs .ldt b{font-size:16px;font-weight:600}#mobLs .ldt span{font-size:13px;color:#8A949E}#mobLs .ldt em{margin-left:auto;font-style:normal;font-size:16px;font-weight:600}#mobLs .ldt small{font-size:11px;color:#8A949E;font-weight:400}' +
    '#mobLs .ldc{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}#mobLs .ldc>span{cursor:pointer;display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px 0 3px;border-radius:999px;font-size:13px;font-weight:600}#mobLs .ldc>span>b{width:22px;height:22px;border-radius:50%;color:#fff;display:grid;place-items:center;font-size:12px}' +
    '#mobLs .ldr{display:grid!important;grid-template-columns:92px 1fr 36px;grid-template-areas:"b c e";align-items:center;column-gap:8px;border:0!important;border-bottom:1px solid #F0F2F1!important;border-radius:0!important;margin:0!important;padding:7px 2px!important;background:none!important}#mobLs .ldr{position:relative}#mobLs .ldt{grid-area:b;display:flex!important;flex-direction:column;gap:0!important;white-space:nowrap;overflow:hidden}#mobLs .ldt span{font-size:11px!important}#mobLs .ldt em{position:absolute;right:4px;top:50%;transform:translateY(-50%);text-align:right}#mobLs .ldr .ldc{grid-area:c;margin:0!important}#mobLs .ldg em{font-style:normal;font-size:12px;color:#8A949E}#mobLs .ldg i{background:#E6EAE8!important;height:1px!important}' +
    '#mobLs .lsdh{display:grid!important;grid-template-columns:1fr auto 1fr}#mobLs .lsdh{white-space:nowrap;gap:6px!important}#mobLs .lsdh .c{display:flex;align-items:center;gap:6px;color:#17201C}#mobLs .lsdh .mv,#mobLs .lsdh .bk{flex:none}html.mob #mobLs .lsdh b{font-size:16px}html.mob #mobLs .lsdh .mv{width:28px;height:28px}html.mob #mobLs .lsdh .lhn b{font-size:18px!important}html.mob #mobLs .lsdh .lhn{margin-right:6px}#mobLs .lsdh .r{display:flex;align-items:center;justify-content:flex-end}#mobLs .lsdh .mv{width:32px;height:32px;border:1px solid #DDE2DF;border-radius:10px;background:#fff;color:#5B6670;font-size:16px;font-family:inherit;cursor:pointer}#mobLs .lsdh .mv:disabled{opacity:.3;cursor:default}#mobLs .lhn{margin-left:auto;margin-right:10px;font-size:13px;color:#5E6873;font-weight:400!important}#mobLs .lhn b{background:none!important;font-size:22px!important;color:#17201C;font-weight:600;margin-right:2px}#mobLs .lsh:has(.lhn) .x{margin-left:0!important}' +
    '#mobLs .ldc .ab{background:#FDEEEE;color:#C0392B}#mobLs .ldc .ab>b{background:#E5534B}#mobLs .ldc small{font-size:11px}#mobLs .ldf{display:flex;justify-content:space-between;padding:10px 16px 16px;font-size:12px;color:#8A949E;border-top:1px solid #EEF1F0}' +
    'html.mob .ltr{grid-template-columns:92px 1fr 34px!important}html.mob .ltscr button{height:22px!important;font-size:11px!important;padding:0 7px 0 2px!important;gap:3px!important}html.mob .ltscr button>span:first-child,html.mob .ltscr button>b{min-width:17px!important;width:auto;height:17px!important;font-size:10px!important}html.mob #mobLs .ldc>span{height:22px!important;font-size:11px!important;padding:0 7px 0 2px!important;gap:3px!important}html.mob #mobLs .ldc>span>b{width:17px!important;height:17px!important;font-size:10px!important}html.mob #mobLs .ldc small,html.mob .ltscr button>span+span{font-size:9.5px!important}html.mob .ltr>span:nth-child(1){flex-direction:column;gap:0!important}html.mob .ltr>span:nth-child(1) b{font-size:15px!important}' +
    'html.mob #acUser{top:calc(env(safe-area-inset-top) + 13px);right:16px}#mobRoot .st{justify-content:center!important}' +
    'html.mob #thClStrip{gap:10px!important}html.mob #thClStrip>div{flex:0 0 84%!important;min-height:150px;padding:12px 14px!important;gap:8px!important;border-radius:12px!important}html.mob #thClStrip>div>span{font-size:15px!important;line-height:1.55!important}' +
    'html.mob #thClStrip{overflow-x:auto!important;scroll-snap-type:x mandatory!important;scrollbar-width:none;gap:0!important;padding-bottom:0!important}html.mob #thClStrip::-webkit-scrollbar{display:none}html.mob #thClStrip>div{flex:0 0 100%!important;scroll-snap-align:center!important;scroll-snap-stop:always}' +
    '#thClNav{display:flex;justify-content:center;gap:6px;padding-top:2px}#thClNav i{width:6px;height:6px;border-radius:3px;background:#BCD0EE;transition:width .2s,background .2s}#thClNav i.on{width:16px;background:#5B86C9}' +
    '#mobRoot .acts{background:transparent!important;padding:0!important;gap:6px!important}#mobRoot .ab{background:#F3F4F6;border-radius:10px!important}#mobRoot .ab+.ab::before{display:none!important}' +
    '#mobRoot .mrip{position:absolute;border-radius:50%;background:currentColor;opacity:.16;transform:scale(0);pointer-events:none;animation:mRip .55s ease-out forwards}' +
    '@keyframes mRip{to{transform:scale(1);opacity:0}}' +
    '#mobRoot .gh{position:relative}#mobRoot .grp.hl .gh::after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:2px;background:#00A6AB;transform-origin:left;animation:mLine .6s cubic-bezier(.2,.8,.3,1)}' +
    '@keyframes mLine{from{transform:scaleX(0)}}' +
    '#mobRoot .menter .grp.hl .wchip,#mobRoot .grp.hl .wchip{animation:mChip .5s cubic-bezier(.3,1.6,.5,1)}@keyframes mChip{0%{transform:scale(.7)}60%{transform:scale(1.15)}100%{transform:scale(1)}}' +
    '#mobRoot .st strong.mbump{display:inline-block;animation:mBump .45s cubic-bezier(.3,1.6,.5,1)}@keyframes mBump{40%{transform:translateY(-3px) scale(1.15);color:#00A6AB}}' +
    '#mobRoot .card .nm .dot{animation:mDot 1.6s ease-in-out 3}' +
    '#mobRoot .dt.today{animation:mGlow 1.8s ease-out 2}' +
    '#mobToast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 18px);transform:translate(-50%,140%);z-index:60;display:flex;align-items:center;gap:14px;max-width:calc(100vw - 32px);padding:10px 10px 10px 18px;border-radius:16px;background:#1F2A27;color:#fff;font:600 14px Paperlogy,"Apple SD Gothic Neo",sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);transition:transform .28s cubic-bezier(.2,1.2,.4,1);white-space:nowrap}' +
    '#mobToast.on{transform:translate(-50%,0)}#mobToast span{overflow:hidden;text-overflow:ellipsis}#mobToast button{flex:none;height:34px;padding:0 14px;border:0;border-radius:10px;background:#00A6AB;color:#fff;font:inherit}' +
    '#mobRoot .inst{display:flex;justify-content:center;margin:22px 0 0}#mobRoot .inst button{display:flex;align-items:center;gap:8px;border:1.5px solid #00A6AB;background:#E6F6F6;color:#00777B;font:inherit;font-size:15px;font-weight:600;border-radius:999px;padding:10px 22px}#instBox{position:fixed;inset:0;z-index:60;background:rgba(20,30,30,.45);display:flex;align-items:center;justify-content:center;font-family:Paperlogy,sans-serif}#instBox .bx{background:#fff;border-radius:24px;width:calc(100vw - 24px);max-width:400px;padding:22px 22px 18px;box-shadow:0 12px 40px rgba(0,0,0,.25)}#instBox h3{margin:0 0 14px;font-size:18px;font-weight:700}#instBox ol{margin:0;padding-left:22px;font-size:15px;line-height:1.9;color:#333}#instBox b{color:#00777B}#instBox .cl{display:block;margin:18px 0 0 auto;border:0;background:#00A6AB;color:#fff;font:inherit;font-size:15px;font-weight:600;border-radius:12px;padding:10px 26px}#mobRoot .foot{position:relative}#mobRoot .foot .ver{position:absolute;right:16px;top:50%;transform:translateY(-50%);font-size:11px;color:#9AA1AB}' +
    '#mobRoot .grp.hl .card[style*="--lc"]{box-shadow:0 0 0 1.5px var(--lc),0 6px 18px color-mix(in srgb,var(--lc) 18%,transparent)!important}' +
    '#mobRoot .card[style*="--lc"] .ab.att.on{background:var(--lc)!important}' +
    'html.mob .mkback{display:none!important}' +
    '#mobRoot .pop.mcf{position:relative;align-items:center;text-align:center;gap:10px;padding:26px 20px 18px}#mobRoot .mcf .px{position:absolute;top:12px;right:12px}' +
    '#mobRoot .mcf-ic{width:66px;height:66px;margin:14px 0 24px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--pc) 14%,#fff);color:var(--pc);box-shadow:0 0 0 6px color-mix(in srgb,var(--pc) 7%,#fff);font-size:24px}#mobRoot .mcf-ic b{font-weight:700;font-size:20px;letter-spacing:-.02em}' +
    '#mobRoot .mcf-t{font-size:20px;font-weight:700;color:#1A1D21;margin-top:6px}' +
    '#mobRoot .mcf-who{display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:12px;background:#F3F4F6}#mobRoot .mcf-who b{font-size:15px;font-weight:700}#mobRoot .mcf-who span{font-size:13px;color:#6B7280}' +
    '#mobRoot .mcf-warn{font-size:13px;font-weight:600;color:#9A5B00;background:#FFF4E0;border:1px solid #F0D4A4;padding:5px 12px;border-radius:10px}' +
    '#mobRoot .mcf-msg{font-size:15px;color:#4B5563;margin:2px 0 6px}#mobRoot .mcf .btnrow{width:100%}#mobRoot .mcf-ok{background:var(--pc)!important;color:#fff!important;flex:1.4}#mobRoot .mcf-alt{background:#E3ECFD!important;color:#2952A3!important;flex:1.4}' +
    '#mobRoot .pop{border-radius:26px}#mobRoot .ph h3{font-size:19px}#mobRoot .px{background:#F3F4F6}' +
    'html.mob [role=dialog]:not(.pop){border-radius:24px!important;box-shadow:0 24px 60px rgba(23,32,28,.28)!important;width:calc(100vw - 24px)!important;max-width:440px!important;box-sizing:border-box;left:0!important;right:0!important;top:0!important;bottom:0!important;margin:auto!important;height:fit-content!important;max-height:calc(100dvh - 32px)!important;transform:none!important;translate:none!important}' +
    '#mobRoot .mcf-ic{position:relative;animation:mIcIn .5s cubic-bezier(.3,1.6,.5,1) .08s both}' +
    '#mobRoot .mcf-ic::before,#mobRoot .mcf-ic::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid var(--pc);opacity:0;animation:mIcRing 2s ease-out .5s infinite}#mobRoot .mcf-ic::after{animation-delay:1.5s}' +
    '@keyframes mIcIn{0%{transform:scale(.3) rotate(-12deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}' +
    '@keyframes mIcRing{0%{transform:scale(1);opacity:.5}100%{transform:scale(1.6);opacity:0}}' +
    '#mobRoot .scrim{animation:mFade .18s ease-out}#mobRoot .scrim .pop{animation:mZoom .24s cubic-bezier(.2,1.2,.4,1)}#mobRoot .scrim.noanim,#mobRoot .scrim.noanim .pop{animation:none}' +
    '#mobRoot .cb,#mobRoot .dar,#mobRoot .dmain,#mobRoot .gotd,#mobRoot .st,#mobRoot .btn,#mobRoot .dt{transition:transform .12s ease,background-color .2s,color .2s,box-shadow .2s}' +
    '#mobRoot .cb:active,#mobRoot .dar:active,#mobRoot .dmain:active,#mobRoot .gotd:active,#mobRoot .st:active,#mobRoot .btn:active,#mobRoot .dt:active{transform:scale(.95)}' +
    '#mobRoot .tdy{animation:mDot 2.4s ease-in-out infinite}' +
    '#mobRoot .card{transition:box-shadow .3s,background-color .3s}' +
    '#mobRoot,#mobRoot button,#mobToast{touch-action:manipulation}' +
    '#mobRoot .acts .ab,#mobRoot .acts .ab:active{transition:none!important;transform:none!important}' +
    '#mobRoot .dmain.nottd{background:#FFF4E0!important;box-shadow:0 0 0 2px #F0B860!important;color:#7A4A00}#mobRoot .dmain.nottd svg{color:#E8770C}' +
    'html.mob .noMob{display:none!important}html.mob .mkfields[data-on="false"]{display:none!important}' +
    '#mobRoot .mkbar{width:calc(100% - 24px);display:flex;align-items:center;gap:10px;border:0;background:#fff;border-radius:14px;padding:8px 12px;margin:2px 12px 8px;box-shadow:0 0 0 1.5px #5B86C9;flex:none;text-align:left;font-family:inherit;color:#1A1D21}' +
    '#mobRoot .mkic{width:30px;height:30px;border-radius:50%;background:#5B86C9;color:#fff;display:grid;place-items:center;font-size:14px;font-weight:700;flex:none}' +
    '#mobRoot .mkw{display:flex;flex-direction:column;gap:2px;min-width:0}#mobRoot .mkw b{font-size:15px;font-weight:700}#mobRoot .mkw small{font-size:13px;color:#6B7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#mobRoot .mkgo{margin-left:auto;flex:none;font-size:13px;font-weight:700;color:#2952A3}' +
    '#mobRoot .mkc{align-self:flex-start;height:20px;padding:0 7px;border-radius:7px;background:#E3ECFD;color:#2952A3;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;margin-top:3px;white-space:nowrap}' +
    '#mobRoot .grp .card.mkd.mkd[class]{box-shadow:0 0 0 2px #5B86C9,0 6px 18px rgba(91,134,201,.2)!important}#mobRoot .grp .card.mkd.flash[class]{box-shadow:0 0 0 2px #3DBE6E,0 6px 18px rgba(61,190,110,.2)!important}' +
    '#mobRoot .alb{width:calc(100% - 24px);margin:2px 12px 8px;flex:none;display:flex;flex-direction:column;gap:6px}' +
    '#mobRoot .mkfut{grid-column:1/-1;width:calc(100% + 16px);border-left:0;border-right:0;border-bottom:0;font-family:inherit;cursor:pointer;margin:8px -10px -8px -6px;padding:5px 14px;background:#EAF1FD;border-top:1px solid #C9D7F0;border-radius:0 0 18px 18px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:600;color:#2952A3}#mobRoot .mkfut + .mkfut{margin-top:0;border-radius:0}#mobRoot .mkfut{position:relative}#mobRoot .mkfa{position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:11.5px;font-weight:600;color:#5B86C9}#mobRoot .mkfut:active{background:#DCE7FB}#mobRoot .mkfi{width:17px;height:17px;border-radius:5px;background:#5B86C9;color:#fff;display:grid;place-items:center;font-size:10.5px;font-weight:700}#mobRoot .tbs{color:var(--ac);opacity:.55;margin:0 8px;font-weight:400}#mobRoot .tbt{font-weight:600}#mobRoot .tbt svg{width:12px;height:12px;vertical-align:-1px;margin-right:3px}#mobRoot .grp.topbox{background:var(--ab);border:1.5px solid var(--ac);border-radius:18px;padding:7px 6px 8px;margin:16px 10px 0}#mobRoot .grp.topbox + .grp.topbox{margin-top:12px}#mobRoot .tbh{display:flex;align-items:center;gap:7px;margin:3px 4px 7px}#mobRoot .tbi{width:20px;height:20px;border-radius:6px;background:var(--ac);color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700}#mobRoot .tbh b{font-size:13.5px;font-weight:600;color:var(--af)}#mobRoot .tbn{margin-left:auto;font-size:11px;font-weight:600;color:var(--af);background:#fff;border-radius:999px;padding:2px 10px}#mobRoot .topbox .cards{padding-top:0;margin-top:0;gap:8px}#mobRoot .topbox .mkc{background:#5B86C9;color:#fff}#mobRoot .topbox .trc{background:#E8914A;color:#fff}' +
    '#mobRoot .cards>.grp.topbox{margin:0}#mobRoot .gpx{margin-left:6px;padding:1px 7px;border-radius:7px;font-size:12px;font-weight:700}#mobRoot .gpx.mk{background:#E3ECFD;color:#2952A3}#mobRoot .gpx.tr{background:#FDE7D2;color:#9A4A12}#mobRoot .aln{display:flex;align-items:flex-start;gap:8px;background:#fff;border-radius:14px;padding:7px 10px;box-shadow:0 0 0 1.5px var(--ac)}' +
    '#mobRoot .aln .mkic{width:26px;height:26px;font-size:13px;background:var(--ac)}#mobRoot .alw{font-size:13.5px;font-weight:700;white-space:nowrap;line-height:26px;color:var(--af)}' +
    '#mobRoot .alc{display:flex;flex-wrap:wrap;gap:5px;min-width:0;flex:1;max-height:26px;overflow:hidden}#mobRoot .aln.open .alc{max-height:none}' +
    '#mobRoot .alc button{height:26px;border:0;border-radius:8px;padding:0 8px;background:var(--ab);color:var(--af);font:inherit;font-size:12.5px;font-weight:700;white-space:nowrap}' +
    '#mobRoot .alm{height:26px;border:0;background:none;color:var(--af);font:inherit;font-size:12px;font-weight:700;white-space:nowrap;flex:none}' +
    '#mobRoot .trc{align-self:flex-start;height:20px;padding:0 7px;border-radius:7px;background:#FDE7D2;color:#9A4A12;font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;margin-top:3px;white-space:nowrap}' +
    '#mobRoot .grp .card.trd.trd[class]{box-shadow:0 0 0 2px #E8914A,0 6px 18px rgba(232,145,74,.2)!important}#mobRoot .grp .card.trd.flash[class]{box-shadow:0 0 0 2px #3DBE6E,0 6px 18px rgba(61,190,110,.2)!important}' +
    '@media (prefers-reduced-motion:reduce){#mobRoot *{animation:none!important;transition:none!important}}' +
    '#mobRoot .scrim{position:fixed;inset:0;background:rgba(23,32,28,.35);z-index:31;display:flex;align-items:center;justify-content:center;padding:16px}' +
    '#mobRoot .pop{width:100%;max-width:360px;background:#fff;border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:14px;box-shadow:0 24px 60px rgba(23,32,28,.25)}' +
    '#mobRoot .calnav{display:flex;align-items:center;gap:6px;flex:1}#mobRoot .calnav button{width:34px;height:34px;border:0;border-radius:50%;background:#F3F4F6;font:inherit;font-size:18px;color:#3A4450;display:grid;place-items:center;padding:0}#mobRoot .calnav h3{min-width:118px;text-align:center}' + '#mobRoot .calnav h3 .calt{border:0;background:none;font:inherit;font-size:18px;font-weight:700;color:#17201C;padding:4px 6px;border-radius:10px;width:auto;height:auto;display:inline}#mobRoot .calnav h3 .calt small{font-size:11px;color:#8A949E}#mobRoot .mpg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0 4px}#mobRoot .mpm{height:52px;border:1px solid #E6EAE8;border-radius:14px;background:#fff;font:inherit;font-size:16px;font-weight:600;color:#17201C}#mobRoot .mpm.now{border:2px solid #00A6AB;color:#007E82}#mobRoot .mpm.on{background:#00A6AB;color:#fff;border-color:#00A6AB}' + '#mobRoot .ph{display:flex;align-items:center}#mobRoot .ph h3{margin:0;font-size:18px;font-weight:700}' +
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

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // 요일 칩 색 = 데스크탑 출석부 요일 칸과 같음
  var DCOL = { '월': ['#FDE8E7', '#B4332B'], '화': ['#E3ECFD', '#2952A3'], '수': ['#FCF1C2', '#7A6200'], '목': ['#DFF2E4', '#2F6B43'], '금': ['#FDEBDC', '#9A4A12'], '토': ['#ECE4F8', '#5B4A8B'], 'R': ['#EEF1F0', '#3A4450'], '체험': ['#FFF4C2', '#7A6200'], '휴원': ['#FFF4E0', '#9A5B00'], '퇴원': ['#FCEBEA', '#B4332B'] };
  var KIND = [['수', '출석', 'att'], ['결', '결석', 'abs'], ['보', '보강', 'mkup'], ['연', '연기', 'pp']];
  function kName(k) { for (var i = 0; i < KIND.length; i++) if (KIND[i][0] === k) return KIND[i][1]; return k; }

  function ensure() {
    var root = document.getElementById('mobRoot');
    if (root) return root;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    document.documentElement.classList.add('mob');
    // 확대된 채로 시작하지 않게: 휴대폰 화면 폭에 딱 맞춤 (글 칸을 눌러도 저절로 확대 안 됨)
    var vpm = document.querySelector('meta[name=viewport]'); var vpSet = function () { if (!vpm) return; var L = window.matchMedia && matchMedia('(orientation: landscape)').matches, sw = screen.width || 410, sh = screen.height || 800, r = Math.max(sw, sh) / Math.min(sw, sh); var w = L ? Math.round(410 * r) : 410; var c = 'width=' + w + ', initial-scale=' + (Math.round((L ? Math.max(sw, sh) : Math.min(sw, sh)) / w * 1000) / 1000) + ', maximum-scale=' + (Math.round((L ? Math.max(sw, sh) : Math.min(sw, sh)) / w * 1000) / 1000) + ', user-scalable=no, viewport-fit=cover'; if (vpm.content !== c) vpm.content = c; }; vpSet(); var vpTop = function () { if (window.scrollX || window.scrollY) window.scrollTo(0, 0); }; window.addEventListener('orientationchange', function () { setTimeout(vpSet, 50); setTimeout(vpSet, 400); [100, 450, 800, 1200].forEach(function (t) { setTimeout(vpTop, t); }); }); window.addEventListener('resize', function () { setTimeout(vpSet, 50); setTimeout(vpTop, 120); setTimeout(vpTop, 500); }); window.addEventListener('scroll', function () { if (document.documentElement.classList.contains('mob')) vpTop(); }, { passive: true }); // 화면을 돌린 뒤 페이지가 조금 밀려 있으면 누른 곳과 눌리는 곳이 어긋남 → 맨 위로 // 브라우저마다 크기가 달라 보이지 않게 폭 390 기준으로 맞춤(사파리 크기)
    root = document.createElement('div'); root.id = 'mobRoot'; root.className = 'lay2'; document.body.appendChild(root);
    root.addEventListener('click', onClick);
    // 시트에서 연 데스크탑 출결 창: 출결 버튼을 누르면 카드와 같은 확인창으로 한 번 더 물음
    window.__mobAsk = function (v) { if (!S.sheet || !S.msel || !document.documentElement.classList.contains('mob')) return false; var sp = S.msel.split('|'); C.setState({ pop: null }); onClick({ target: { closest: function () { return { dataset: { g: sp[0], i: sp[1], k: v } }; } }, preventDefault: function () {} }); return true; };
    // 시트로 보기·카드로 보기: 누르는 사이 화면이 다시 그려져 click이 사라져도 손을 뗄 때 바로 실행
    var vdown = null, vdone = 0, VSEL = '[data-msheet],[data-msx],[data-msm],[data-mstp],[data-mstpi]';
    var eatClk = function () { var blk = function (ev) { if (ev.isTrusted) { ev.stopPropagation(); ev.preventDefault(); } }; document.addEventListener('click', blk, true); setTimeout(function () { document.removeEventListener('click', blk, true); }, 700); };
    var vhit = function (e) { var b = e.target && e.target.closest && e.target.closest(VSEL); if (b) return b; var L = root.querySelectorAll(VSEL); for (var q = 0; q < L.length; q++) { var R = L[q].getBoundingClientRect(); if (R.width && e.clientX >= R.left && e.clientX <= R.right && e.clientY >= R.top && e.clientY <= R.bottom) return L[q]; } return null; };
    root.addEventListener('pointerdown', function (e) { vdown = vhit(e) ? { x: e.clientX, y: e.clientY } : null; }, true);
    // 가로→세로로 돌린 뒤 click이 안 오는 경우가 있어 위·아래 버튼(달 옮기기·카드로 보기·강사 칩·목록)은 손을 뗄 때 바로 실행
    root.addEventListener('pointerup', function (e) { var v = vdown; vdown = null; if (!v || Math.abs(e.clientX - v.x) > 12 || Math.abs(e.clientY - v.y) > 12) return; var b = vhit(e); if (!b) return; vdone = Date.now(); e.preventDefault(); eatClk(); if (b.dataset.msheet) { S.sheet = true; S.pop = null; S.msel = null; var Tq = today(); goDay(Tq.k, Tq.d); } else onClick({ target: b, preventDefault: function () {}, clientX: e.clientX, clientY: e.clientY }); }, true);
    // 그래도 안 될 때(화면을 돌린 뒤 다른 것이 위를 덮거나 root까지 안 옴): 창 전체에서 손 뗀 자리로 버튼을 찾음
    var wdn = null;
    var wpt = function (e) { var t = e.changedTouches && e.changedTouches[0]; return t ? { x: t.clientX, y: t.clientY } : { x: e.clientX, y: e.clientY }; };
    var wdown = function (e) { wdn = wpt(e); };
    var wup = function (e) { var d = wdn; wdn = null; if (!d || !root.isConnected || Date.now() - vdone < 600) return; var p = wpt(e); if (Math.abs(p.x - d.x) > 12 || Math.abs(p.y - d.y) > 12) return; var b = vhit({ target: {}, clientX: p.x, clientY: p.y }); if (!b) return; var t0 = Date.now(); setTimeout(function () { if (vdone >= t0 || gclk >= t0) return; vdone = Date.now(); eatClk(); if (b.dataset.msheet) { S.sheet = true; S.pop = null; S.msel = null; var Tq = today(); goDay(Tq.k, Tq.d); } else onClick({ target: b, preventDefault: function () {}, clientX: p.x, clientY: p.y }); }, 120); };
    window.addEventListener('touchstart', wdown, { capture: true, passive: true }); window.addEventListener('touchend', wup, { capture: true, passive: true });
    // 카드 화면 등 다른 버튼: 손을 뗀 뒤 0.35초 안에 click이 안 오면(화면을 돌린 뒤 가끔) 직접 실행
    var gd = null, gclk = 0;
    root.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('button,[data-close],[data-sc]'); gd = b && !b.closest(VSEL) ? { b: b, x: e.clientX, y: e.clientY } : null; }, true);
    root.addEventListener('pointerup', function (e) { var g = gd; gd = null; if (!g || Math.abs(e.clientX - g.x) > 8 || Math.abs(e.clientY - g.y) > 8) return; var t0 = Date.now(); setTimeout(function () { if (gclk >= t0 || !g.b.isConnected) return; onClick({ target: g.b, preventDefault: function () {}, clientX: e.clientX, clientY: e.clientY }); }, 350); }, true);
    root.addEventListener('click', function () { gclk = Date.now(); }, true);
    root.addEventListener('click', function (e) { if (Date.now() - vdone < 600 && e.target.closest && e.target.closest(VSEL)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    var caretEnd = function (e) { var t = e.target; if (!t || (t.id !== 'mkHour' && t.id !== 'mkMin')) return; setTimeout(function () { try { var n = t.value.length; t.setSelectionRange(n, n); } catch (x) {} }, 0); };
    ['focusin', 'click', 'touchend', 'mouseup'].forEach(function (ev) { document.addEventListener(ev, caretEnd, true); });
    // 누른 자리에서 물결이 퍼짐
    root.addEventListener('pointerdown', function (e) {
      if (RM) return; var b = e.target.closest('.cb,.dmain,.dar,.gotd,.st,.btn,.dt'); if (!b || b.disabled) return;
      var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, w = document.createElement('span');
      w.className = 'mrip'; w.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.style.overflow = 'hidden'; b.appendChild(w); setTimeout(function () { w.remove(); }, 600);
    });
    root.addEventListener('focusout', function (e) { if (e.target && e.target.id === 'mobMemo' && C) { var me = (C.tKey() || '').replace(' 원장님', ''); C.saveAttMemo(me, e.target.value); } });
    return root;
  }
  var C = null;

  function sheetIdx(k) { var L = C.sheetList(); for (var i = 0; i < L.length; i++) if (L[i][1] === k) return i; return -1; }
  function curK() { var c = C.sheetList()[C.state.sheet] || []; return c[1] || 11; }
  function today() { var t = C.todayYmd(); return { k: C.kOf(t), d: +t.slice(8, 10) }; }

  // 레슨 통계 (톱니바퀴 메뉴): 숨은 출석부(lstat)가 센 'academy.lessonStats'를 달별로
  var LS = { y: 0, comp: null };
  function lsT(comp) { var TL = comp.teacherList(); return String((TL[comp.state.teacher || 0] || [''])[0] || '').replace(' 원장님', ''); }
  function lsData() { try { return JSON.parse(localStorage.getItem('academy.lessonStats') || '{}') || {}; } catch (e) { return {}; } }
  function lsDraw() {
    var box = document.getElementById('mobLs'); if (!box) return;
    if (LS.ym) return lsDet();
    var comp = LS.comp, t = lsT(comp), D = lsData(), now = new Date(), ny = now.getFullYear(), nm = now.getMonth() + 1;
    if (!LS.y) LS.y = ny;
    var ms = [], tot = 0, max = 1;
    for (var m = 12; m >= 1; m--) { var ym = LS.y + '-' + (m < 10 ? '0' : '') + m, r = D[t + '|' + ym]; if (r && (r.n || r.act)) { ms.push([m, r]); tot += r.n || 0; if ((r.n || 0) > max) max = r.n; } }
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var all = [], gmax = 1;
    for (var g = 1; g <= 12; g++) { var gy = LS.y + '-' + (g < 10 ? '0' : '') + g, gr = D[t + '|' + gy] || {}; all.push([g, gr, gy]); if ((gr.n || 0) > gmax) gmax = gr.n; }
    var gh = '<div class="lsg">' + all.map(function (x) { var r = x[1], by = r.by || {}, ks = Object.keys(by).filter(function (k) { return by[k].n; }).sort(function (a, b) { return (by[b].o || 0) - (by[a].o || 0); }), cur = LS.y === ny && x[0] === nm;
      return '<button type="button"' + (r.n ? ' data-ym="' + x[2] + '"' : ' disabled') + ' class="' + (cur ? 'cur' : '') + '" title="' + x[0] + '월 ' + (r.n || 0) + '회"><em>' + (r.n || '') + '</em><span class="col" style="height:' + ((r.n || 0) / gmax * 100) + '%">' + ks.map(function (k) { return '<i style="flex:' + by[k].n + ';background:' + (by[k].fg || '#00A6AB') + '"></i>'; }).join('') + '</span><small>' + x[0] + '월</small></button>'; }).join('') + '</div>';
    var h = '<div class="lstab" role="tablist"><button type="button" role="tab" aria-selected="false" data-tomon="1">' + (window.__lsMon || nm + '월') + '</button><button type="button" role="tab" aria-selected="true" class="on">레슨 통계</button></div>' +
      '<div class="lsh lsh2"><span class="lsy"><button type="button" data-y="-1" aria-label="앞 해">‹</button><b>' + LS.y + '년</b><button type="button" data-y="1" aria-label="다음 해">›</button></span><span class="lst"><small>레슨횟수</small><b>' + tot.toLocaleString() + '회</b></span><button type="button" class="x" aria-label="닫기">×</button></div>' + gh + '<div class="lsl">';
    if (!D._at) h += '<div class="lse">계산하고 있어요…</div>';
    else if (!ms.length) h += '<div class="lse">이 해에는 레슨 기록이 없어요.</div>';
    ms.forEach(function (x) {
      var m = x[0], r = x[1], by = r.by || {}, ks = Object.keys(by).filter(function (k) { return by[k].n; }).sort(function (a, b) { return (by[a].o || 0) - (by[b].o || 0); }), cur = LS.y === ny && m === nm;
      h += '<button type="button" data-ym="' + LS.y + '-' + (m < 10 ? '0' : '') + m + '" class="lsm' + (cur ? ' cur' : '') + '"><div class="lr"><span class="mn">' + m + '월</span><span class="bar">' +
        ks.map(function (k) { return '<i style="width:' + (by[k].n / max * 100) + '%;background:' + (by[k].fg || '#00A6AB') + '"></i>'; }).join('') +
        '</span><span class="n">' + (r.n || 0) + '<small>회</small></span></div><div class="sub">재원 ' + (r.act || 0) + '명' + (cur ? '<span class="now">이번 달 · ' + now.getDate() + '일까지</span>' : '') + '</div><div class="ch">' +
        ks.map(function (k) { return '<span style="background:' + (by[k].bg || '#E6F6F6') + ';color:' + (by[k].fg || '#007E82') + '">' + esc(String(by[k].name || '').replace(/ 레슨$/, '')) + ' ' + by[k].n + '</span>'; }).join('') + '</div></button>';
    });
    box.querySelector('.lsin').innerHTML = h + '</div>';
  }
  function lsDet() {
    var box = document.getElementById('mobLs'), r = lsData()[lsT(LS.comp) + '|' + LS.ym] || {}, by = r.by || {}, W = r.who || [];
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var nm = function (k) { return String((by[k] || {}).name || '').replace(/ 레슨$/, ''); };
    var ks = Object.keys(by).filter(function (k) { return by[k].n; }).sort(function (a, b) { return (by[a].o || 0) - (by[b].o || 0); });
    if (!LS.ty || (LS.ty !== '*' && ks.indexOf(LS.ty) < 0)) LS.ty = '*';
    var AL = LS.ty === '*', KN = {}; ks.forEach(function (k) { KN[nm(k)] = by[k]; });
    var K0 = by[LS.ty] || {}, K = K0, L = AL ? W.slice() : W.filter(function (w) { return w.y === nm(LS.ty); }), mo = +LS.ym.slice(5), tot = ks.reduce(function (a, k) { return a + by[k].n; }, 0);
    var mv = function (d) { var y = +LS.ym.slice(0, 4), m = mo + d; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } var k = y + '-' + (m < 10 ? '0' : '') + m, q = lsData()[lsT(LS.comp) + '|' + k]; return '<button type="button" class="mv"' + (q && q.n ? ' data-mv="' + k + '"' : ' disabled') + ' aria-label="' + (d < 0 ? '앞 달' : '다음 달') + '">' + (d < 0 ? '‹' : '›') + '</button>'; };
    var h = '<div class="lsh lsdh"><span class="l"><button type="button" class="bk" data-back="1" aria-label="뒤로">‹</button></span><span class="c">' + mv(-1) + '<b>' + (+LS.ym.slice(0, 4) !== new Date().getFullYear() ? LS.ym.slice(0, 4) + '년 ' : '') + mo + '월 레슨 내역</b>' + mv(1) + '</span><span class="r"><span class="lhn"><b>' + L.length + '</b>회 · ' + Object.keys(L.reduce(function (o, w) { o[w.n] = 1; return o; }, {})).length + '명</span><button type="button" class="x" aria-label="닫기">×</button></span></div>' +
      '<div class="lty"><button type="button" data-ty="*" class="all' + (AL ? ' on' : '') + '">전체 ' + tot + '</button><i class="ltsep"></i>' + ks.map(function (k) { return '<button type="button" data-ty="' + k + '" class="' + (k === LS.ty ? 'on' : '') + '" style="background:' + (by[k].bg || '#E6F6F6') + ';color:' + (by[k].fg || '#007E82') + (k === LS.ty ? ';box-shadow:0 0 0 2px ' + (by[k].fg || '#007E82') : '') + '">' + esc(nm(k)) + ' ' + by[k].n + '</button>'; }).join('') + '</div>' +
      '<div class="lsl">';
    var DW = ['월', '화', '수', '목', '금', '토', '일'], DC = { 월: ['#FCE8D9', '#B5622A'], 화: ['#FBE3E8', '#B5475F'], 수: ['#E3F0DA', '#4F7A35'], 목: ['#DDEBF7', '#3B6FC4'], 금: ['#ECE3F7', '#7A5FBF'], 토: ['#E6E9F2', '#4A5A80'], 일: ['#FDE2E4', '#C0392B'], R: ['#EEF1F0', '#5E6873'], 체험: ['#FFF4C2', '#7A6200'], 휴원: ['#FFF4E0', '#9A5B00'], 퇴원: ['#FCEBEA', '#B4332B'], 이동: ['#E3ECFD', '#2952A3'] }, OW = ['R', '체험', '휴원', '퇴원', '이동', '수업 종료'];   // 요일 아닌 묶음은 데스크탑 출석부 묶음 칸과 같은 색
    var gs = {}; L.forEach(function (w) { var g = w.og || (w.g === '퇴휴' ? '휴원·퇴원' : w.g) || '기타'; (gs[g] = gs[g] || {}); (gs[g][w.n] = gs[g][w.n] || { tm: w.tm, L: [] }).L.push(w); });
    var gk = Object.keys(gs).sort(function (a, b) { var ix = function (g) { var i = DW.indexOf(g), j = OW.indexOf(g); return i >= 0 ? i : j >= 0 ? 10 + j : 30; }; return ix(a) - ix(b); });
    if (!L.length) h += '<div class="lse">레슨 기록이 없어요.</div>';
    gk.forEach(function (g) {
      var c = DC[g] || ['#EEF1F0', '#5E6873'];
      var gn = Object.keys(gs[g]), gc = gn.reduce(function (a, n) { return a + gs[g][n].L.length; }, 0);
      h += '<div class="ldg"><span style="background:' + c[0] + ';color:' + c[1] + '">' + esc(g) + '</span><em>' + gn.length + '명 · ' + gc + '회</em><i></i></div>';
      Object.keys(gs[g]).sort(function (a, b) { return String(gs[g][a].tm).localeCompare(String(gs[g][b].tm)) || a.localeCompare(b); }).forEach(function (n) {
        var R0 = gs[g][n], tm = String(R0.tm || '').replace(/^(\d{1,2})(?=:)/, function (x) { return String(+x > 12 ? +x - 12 : +x); });
        R0.L.sort(function (a, b) { return a.d - b.d; });
        var KC = AL ? (KN[R0.L[R0.L.length - 1].y] || {}) : K0, tint = KC.bg && KC.fg && String(KC.fg).toUpperCase() !== '#007E82';   // 취미 기본(청록) 빼고 수업 유형 색으로 카드 바탕
        h += '<div class="ldr"' + '><div class="ldt"><b>' + esc(n) + '</b><span>' + esc(tm) + '</span><em>' + R0.L.length + '<small>회</small></em></div><div class="ldc">' +
          R0.L.map(function (w) { var ab = w.k === '결', K = AL ? (KN[w.y] || {}) : K0; return '<span' + (w.s != null ? ' role="button" data-go="' + esc(w.s) + '|' + w.d + '|' + esc(w.i != null ? w.i : w.s) + '"' : '') + ' class="' + (ab ? 'ab' : '') + '"' + (ab ? '' : ' style="background:' + (K.bg || '#E6F6F6') + '"') + '><b' + (ab ? '' : ' style="background:' + (K.fg || '#007E82') + '"') + '>' + (w.c || '·') + '</b>' + mo + '/' + w.d + (ab ? ' <small>결석</small>' : '') + '</span>'; }).join('') + '</div></div>';
      });
    });
    var na = L.filter(function (w) { return w.k === '결'; }).length;
    box.querySelector('.lsin').innerHTML = h + '</div><div class="ldf"><span>' + L.length + '회 · ' + Object.keys(L.reduce(function (o, w) { o[w.n] = 1; return o; }, {})).length + '명</span><span>출석 ' + (L.length - na) + ' · 결석 ' + na + '</span></div>';
  }
  function lsClose() { var a = document.getElementById('mobLs'), b = document.getElementById('mobLsDim'); if (a) a.remove(); if (b) b.remove(); }
  function lsOpen(comp) {
    LS.comp = comp; LS.y = 0; LS.ym = ''; lsClose();
    if (!ON && !document.getElementById('lsCss')) {
      var st = document.createElement('style'); st.id = 'lsCss';
      st.textContent = (CSS.match(/#mobLs[^{}]*\{[^}]*\}/g) || []).join('') +
        'html:not(.mob) #mobLs{width:960px;max-width:calc(100vw - 48px);height:min(820px,calc(100vh - 64px))!important;border-radius:22px}' +
        'html:not(.mob) #mobLs .lsh{padding:22px 26px 12px}html:not(.mob) #mobLs .lsh b{font-size:22px}' +
        'html:not(.mob) #mobLs .lsy{justify-content:flex-start;padding:0 26px 12px}' +
        'html:not(.mob) #mobLs .lst{margin:0 26px 14px;padding:14px 18px}html:not(.mob) #mobLs .lsh2 .lst{margin:0 0 0 auto;padding:8px 16px}html:not(.mob) #mobLs .lsh2 .lsy{padding:0;justify-content:flex-start}' +
        'html:not(.mob) #mobLs .lsin{padding:0 18px}' +
        'html:not(.mob) #mobLs .lsl:has(.ldr){gap:8px 18px!important}html:not(.mob) #mobLs .lsl .ldg{margin:20px 0 2px!important}html:not(.mob) #mobLs .lsl .ldg:first-child{margin-top:4px!important}html:not(.mob) #mobLs .ldg span{font-size:12px;padding:2px 9px}' +
        'html:not(.mob) #mobLs .ldr{padding:8px 11px;border-radius:12px}html:not(.mob) #mobLs .ldt b,html:not(.mob) #mobLs .ldt em{font-size:14px}html:not(.mob) #mobLs .ldt span{font-size:12px}html:not(.mob) #mobLs .ldc{gap:4px;margin-top:6px}html:not(.mob) #mobLs .ldc>span{height:24px;font-size:12px;gap:4px;padding:0 8px 0 3px}html:not(.mob) #mobLs .ldc>span>b{width:18px;height:18px;font-size:10.5px}html:not(.mob) #mobLs .lty button{height:26px;font-size:12px;padding:0 10px}' +
        'html:not(.mob) #mobLs .lstab{margin:20px 26px 0;max-width:320px}html:not(.mob) #mobLs .lsg{margin:0 26px 14px;height:130px;gap:10px;padding:14px 16px 8px}html:not(.mob) #mobLs .lsg em,html:not(.mob) #mobLs .lsg small{font-size:12px}' +
        'html:not(.mob) #mobLs .lsl{padding:0 26px 22px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-content:start}' +
        'html:not(.mob) #mobLs .lsl .lse{grid-column:1/-1}html:not(.mob) #mobLs .lsm{margin:0;transition:box-shadow .15s,transform .15s}html:not(.mob) #mobLs .lsm:hover{box-shadow:0 6px 18px rgba(23,32,28,.1);transform:translateY(-1px)}' +
        'html:not(.mob) #mobLs .lty{padding:0 26px 12px}html:not(.mob) #mobLs .ldg{grid-column:1/-1;margin:6px 0 0}html:not(.mob) #mobLs .ldr{margin:0}html:not(.mob) #mobLs .lsl:has(.ldr){display:block}html:not(.mob) #mobLs .ldr{grid-template-columns:130px 1fr 40px}html:not(.mob) #mobLs .ldt{flex-direction:row!important;align-items:baseline;gap:6px!important}html:not(.mob) #mobLs .ldt b{font-size:15px!important}' +
        'html:not(.mob) #mobLs .ldc>span:hover{filter:brightness(.95)}html:not(.mob) #mobLs .ldf{padding:12px 26px 18px}';
      document.head.appendChild(st);
    }
    var dim = document.createElement('div'); dim.id = 'mobLsDim'; dim.addEventListener('click', lsClose);
    var box = document.createElement('div'); box.id = 'mobLs'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '레슨 통계'); box.className = 'noexp noprint';
    box.innerHTML = '<div class="lsin"></div>';
    box.addEventListener('click', function (e) { var b = e.target.closest('button,[data-go]'); if (!b) return; if (b.classList.contains('x')) lsClose(); else if (b.dataset.mv) { LS.ym = b.dataset.mv; LS.y = +LS.ym.slice(0, 4); lsDraw(); } else if (b.dataset.go) { var p = b.dataset.go.split('|'), cp = LS.comp, kk = cp.kOf(LS.ym + '-01'); lsClose(); var raw = ON ? p[0] : (p[2] != null ? p[2] : p[0]), sid = isNaN(+raw) ? raw : +raw; cp.goCell(sid, kk, +p[1]); } else if (b.dataset.tomon) { var c2 = LS.comp; lsClose(); c2.setState({ ltInfo: true }); } else if (b.dataset.y) { LS.y += +b.dataset.y; lsDraw(); } else if (b.dataset.ym) { LS.ym = b.dataset.ym; LS.ty = ''; lsDraw(); } else if (b.dataset.back) { LS.ym = ''; lsDraw(); } else if (b.dataset.ty != null) { LS.ty = b.dataset.ty; lsDraw(); } });
    document.body.appendChild(dim); document.body.appendChild(box); lsDraw();
    lsFrame();
  }
  function lsFrame() {
    var f = document.getElementById('academy-lstat');
    if (!f) { f = document.createElement('iframe'); f.id = 'academy-lstat'; f.src = 'attendance.html?lstat=1'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1400px;height:900px;border:0;visibility:hidden;pointer-events:none'; document.body.appendChild(f); }
  }
  window.addEventListener('storage', function (e) { if (e.key === 'academy.lessonStats') lsDraw(); });
  // 시트로 보기: 모바일 출석부 안에서 달 전체를 표로 (이름 칸·날짜 줄 고정, 옆으로 밀어서 봄), 칸을 누르면 출결 고르기 → 카드와 같은 확인창
  function sheetView(root, groups, hide, K, Y, M, ND, T, tName, tCol) {
    var isCur = T.k === K, sc0 = document.getElementById('msSc'), keep = sc0 ? [sc0.scrollLeft, sc0.scrollTop] : null;
    var DC = { '월': ['#FBDDDA', '#C0392B'], '화': ['#E3EBFA', '#2952A3'], '수': ['#DDF2E5', '#1E7A45'], '목': ['#FFF0C9', '#8A6100'], '금': ['#EADFF7', '#6B4BA8'], '토': ['#E3F0FA', '#2F6BD8'], 'R': ['#EEF1F0', '#3A4450'] };
    var cellH = function (t) { t = String(t || '').replace('!', '');
      if (!t) return ''; if (/^\d+$/.test(t)) return '<span class="msc">' + t + '</span>'; if (/^결\d+$/.test(t)) return '<span class="msc ab">' + t.slice(1) + '</span>';
      if (t === '0') return '<span class="msc un"></span>'; if (t === 'M' || t.indexOf('보강') === 0) return '<span class="mst m">보강일</span>';
      if (t[0] === '연') return '<span class="mst y">연</span>'; if (t[0] === '보') return '<span class="mst">보</span>'; if (t[0] === '₩' || t === 'V') return '';
      return '<span class="mst y">' + esc(t.slice(0, 3)) + '</span>'; };
    var h = '<div class="mstop"><button class="msb" data-msm="-1"' + (sheetIdx(K - 1) < 0 ? ' disabled' : '') + '>‹</button><b>' + M + '월</b><button class="msb" data-msm="1"' + (sheetIdx(K + 1) < 0 ? ' disabled' : '') + '>›</button>' +
      (C.isOwner() ? '<button class="mstch" data-mstp="1" style="background:' + esc(tCol[0]) + ';color:' + esc(tCol[1]) + '">' + esc(String(tName).replace(' 원장님', '')) + ' ▾</button>' : '') + '</div>' + (S.tp && C.isOwner() ? '<div class="mstpl">' + C.teacherList().map(function (t, j) { var c = t[3] || ['#EEF1F0', '#3A4450']; return '<button data-mstpi="' + j + '" style="background:' + esc(c[0]) + ';color:' + esc(c[1]) + (j === (C.state.teacher || 0) ? ';box-shadow:inset 0 0 0 2px ' + esc(c[1]) : '') + '">' + esc(String(t[0]).replace(' 원장님', '')) + (t[2] ? ' (해임)' : '') + '</button>'; }).join('') + '</div>' : '') + '<div class="mssc" id="msSc"><table class="mstb"><thead><tr><th class="msd">요일</th><th class="msn">이름</th>';
    for (var d = 1; d <= ND; d++) { var w = new Date(Y, M - 1, d).getDay(); h += '<th class="' + (isCur && d === T.d ? 'mstd' : '') + '"><span class="' + (w === 6 ? 'sat' : w === 0 ? 'sun' : '') + '">' + d + '<small>' + W[w] + '</small></span></th>'; }
    h += '</tr></thead><tbody>';
    groups.forEach(function (g) {
      if (!/^[월화수목금토R]/.test(String(g.key))) h += '<tr class="msg"><td class="msd"></td><td class="msn">' + esc(g.label || g.key) + '</td><td colspan="' + ND + '"></td></tr>';
      (g.rows || []).forEach(function (r, i) {
        var dy = String(g.key)[0], c = DC[dy];
        h += '<tr' + (i === 0 && c ? ' class="msg1"' : '') + '>' + (c ? (i === 0 ? '<td class="msd" rowspan="' + g.rows.length + '"><span class="msdy" style="background:' + c[0] + ';color:' + c[1] + '">' + dy + '</span></td>' : '') : '<td class="msd"></td>') + '<td class="msn"><button data-g="' + esc(g.key) + '" data-i="' + i + '" data-a="tk"><b>' + esc(r.name) + '</b>' + (r.time ? '<i>' + esc(r.time) + '</i>' : '') + '</button></td>';
        for (var d = 1; d <= ND; d++) { var x = (r.cells || [])[d - 1] || {}, lk = !!(hide[r.mR] && hide[r.mR](d));
          h += '<td class="' + (lk ? 'mslk ' : '') + (x.pay || x.kind === 'V' ? 'mspay ' : '') + (isCur && d === T.d ? 'mstc ' : '') + (S.msel === g.key + '|' + i + '|' + d ? 'mssel' : '') + '"' + (lk ? '' : ' data-sc="' + esc(g.key) + '|' + i + '|' + d + '"') + (function () { var m = /background(?:-color)?:\s*([^;]+)/.exec(x.style || ''); return m && !lk ? ' style="background:' + esc(m[1]) + '"' : ''; })() + '><span class="msx">' + (x.mkb ? '<span class="msmk"><span>보강일</span>' + (x.mkbT ? '<span>' + esc(x.mkbT) + '</span>' : '') + '<i></i></span>' : '<span style="' + esc(x.chip || '') + '">' + esc(x.text || '') + '</span>') + (x.pdot ? '<span style="' + esc(x.pdot) + '"></span>' : '') + '</span></td>'; }
        h += '</tr>'; });
    });
    h += '</tbody></table></div>';
    h += popHtml(Y, M, ND, T, K);
    root.innerHTML = '<div class="msroot">' + h + '<div class="msfoot"><button class="mvb" data-msx="1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/></svg>카드로 보기</button></div></div>';
    var sc = document.getElementById('msSc');
    if (keep) { sc.scrollLeft = keep[0]; sc.scrollTop = keep[1]; } else if (isCur) sc.scrollLeft = Math.max(0, (T.d - 4) * 38);
  }
  function render(comp) {
    window.__mobLs = function () { lsOpen(comp); };
    // 레슨 통계를 미리 세어 둠(창을 열 때 기다리지 않게): 화면을 연 지 3초 뒤 숨은 출석부를 띄움
    if (!window.__lsPre && window === window.top && !Q.get('calc') && !Q.get('sheetfor') && !Q.get('lstat')) window.__lsPre = setTimeout(function () { try { lsFrame(); } catch (e) {} }, 3000);
    if (ON) window.__mobLog = function () { comp.setState({ hist: { open: true, scope: 'me' } }); };
    if (!ON) return;
    C = comp;
    var root = ensure();
    var K = curK(), Y = C.kY(K), M = C.kM(K), ND = new Date(Y, M, 0).getDate(), T = today();
    if (S.k !== K) { S.k = K; S.day = T.k === K ? T.d : 1; S.scrollTo = true; }
    if (S.day > ND) S.day = ND;
    // 켜 둔 채 날이 바뀌면: 어제의 '오늘'을 보고 있었을 때만 새 오늘로 옮김 (열린 창이 있으면 닫힌 뒤에)
    var tNow = T.k * 40 + T.d;
    if (S.ty !== tNow) {
      var wasToday = S.ty && K * 40 + S.day === S.ty, dlgOn = S.pop || document.querySelector('[role=dialog]:not([hidden])');
      if (!wasToday || !dlgOn) { S.ty = tNow; if (wasToday) { S.scrollTo = true; if (T.k === K) S.day = T.d; else setTimeout(function () { goDay(T.k, T.d); }, 0); } }
    }
    var D = S.day, wd = W[new Date(Y, M - 1, D).getDay()], isToday = T.k === K && T.d === D;
    var meta = C._meta || {}, groups = C._pgList || [], tName = (C.tKey() || '').replace(' 원장님', ''), tCol = C.teacherColor ? C.teacherColor(tName) : ['#E6F6F6', '#00A6AB'];
    var hide = C._rowHide || [];
    var h = '';
    document.documentElement.classList.toggle('msht', !!S.sheet); if (S.sheet) { sheetView(root, groups, hide, K, Y, M, ND, T, tName, tCol); return; }
    var offM = K !== T.k;
    h += '<div class="top"' + (offM ? ' style="background:#FFF8E1"' : '') + '><div class="trow"><span class="ticon" style="background:' + esc(tCol[0]) + ';color:' + esc(tCol[1]) + ';box-shadow:0 0 0 1px ' + esc(tCol[1]) + '22,0 4px 12px ' + esc(tCol[1]) + '2E">' + I.logo + '</span><span class="ttl" style="background-image:linear-gradient(transparent 62%,' + esc(tCol[0]) + ' 62%,' + esc(tCol[0]) + ' 92%,transparent 92%);padding:0 2px">현실용음악학원 출석부</span></div>';
    var headS = {}; groups.forEach(function (g) { if (['휴원', '퇴원', '이동', '종료'].indexOf(g.key) < 0) (g.rows || []).forEach(function (r) { if (!/^X/.test(String(r.mSid))) headS[r.mSid] = 1; }); }); var head = Object.keys(headS).length;
    h += '<div class="stats"><button class="st" data-lt="1"><small>레슨횟수</small><strong>' + (meta.lessons || 0) + '</strong></button><span class="st"><small>재원</small><strong>' + head + '</strong></span>' +
      '<span class="tch"><i style="background:' + esc(tCol[0]) + ';box-shadow:inset 0 0 0 1.5px ' + esc(tCol[1]) + '"></i>' + esc(tName) + '</span></div></div>';
    h += '<div class="dates"><button class="dar" data-mv="-1" aria-label="전날"' + (D === 1 && sheetIdx(K - 1) < 0 ? ' disabled' : '') + '>' + I.l + '</button>' +
      '<button class="dmain' + (isToday ? '' : ' nottd') + '" data-cal="1">' + I.cal + M + '월 ' + D + '일 (' + wd + ')' + (isToday ? '<span class="tdy">오늘</span>' : '') + (offM ? '<span style="margin-left:6px;font-size:11px;font-weight:600;padding:2px 7px;border-radius:999px;background:#FDE7B0;color:#8A5A00">' + (K < T.k ? '지난 달' : '다음 달') + '</span>' : '') + '</button>' +
      (isToday ? '' : '<button class="gotd" data-today="1">오늘로</button>') +
      '<button class="dar" data-mv="1" aria-label="다음날"' + (D === ND && sheetIdx(K + 1) < 0 ? ' disabled' : '') + '>' + I.r + '</button></div>';
    // 이 날 보강 (다른 날 보강으로 정해 둔 수업): 맨 위 알림 줄 + 원래 카드에 '보강' 칩
    var mkList = [];
    groups.forEach(function (g) { (g.rows || []).forEach(function (r) { var c = (r.cells || [])[D - 1] || {}; if (c.mk === 'M' && !(hide[r.mR] && hide[r.mR](D))) mkList.push({ sid: r.mSid, name: r.name, tm: /\d/.test(c.text || '') ? c.text : '', st: /· 출석/.test(c.title || '') ? '출석' : /· 결석/.test(c.title || '') ? '결석' : '' }); }); });
    var TBT = [];
    var WD = W[new Date(Y, M - 1, D).getDay()], mkWord = isToday ? '오늘 보강' : M + '/' + D + ' (' + WD + ') 보강';
    var trList = [], tmK = function (t) { var m = /(\d{1,2}):(\d{2})/.exec(t || ''); if (!m) return 9999; var hh = +m[1]; if (hh < 12) hh += 12; return hh * 60 + +m[2]; };
    groups.forEach(function (g) { (g.rows || []).forEach(function (r) { var ss = r.mTr && r.mTr(D); if (!ss) return; var c = (r.cells || [])[D - 1] || {}, tm = /^(\d{1,2}):(\d{2})$/.exec(ss.time || ''); trList.push({ sid: r.mSid, name: r.name, tm: tm ? ((+tm[1] % 12) || 12) + ':' + tm[2] : '', st: c.mk === '수' ? '출석' : c.mk === '결' ? '결석' : '' }); }); });
    S.trMap = {}; trList.forEach(function (x) { S.trMap[x.sid] = x; });
    var alLine = function (key, ic, word, list, ac, ab, af) { if (!list.length) return ''; list = list.slice().sort(function (a, b) { return tmK(a.tm) - tmK(b.tm); }); var op = S.alOpen && S.alOpen[key];
      return '<div class="aln' + (op ? ' open' : '') + '" data-al="' + key + '" style="--ac:' + ac + ';--ab:' + ab + ';--af:' + af + '"><span class="mkic">' + ic + '</span><span class="alw">' + word + ' ' + list.length + '명</span><span class="alc">' + list.map(function (x) { return '<button data-mkgo="' + esc(x.sid) + '">' + esc(x.name) + (x.tm ? ' ' + esc(x.tm) : '') + '</button>'; }).join('') + '</span><button class="alm" data-alx="' + key + '" style="display:none">' + (op ? '접기 ▴' : '') + '</button></div>'; };
    if (false) h += '<div class="alb">' + alLine('mk', '보', mkWord, mkList, '#5B86C9', '#E3ECFD', '#2952A3') + alLine('tr', '체', isToday ? '오늘 체험' : M + '/' + D + ' 체험', trList, '#E8914A', '#FDE7D2', '#9A4A12') + '</div>';
    h += '<div class="body" id="mobBody">';
    var any = false, sepDone = false;
    // 이 날 보강·체험 원생은 맨 위 상자로 옮기고 원래 요일 묶음에서는 뺌
    var mvSet = {}, mkR = [], trR = [];
    groups.forEach(function (g) { (g.rows || []).forEach(function (r, i) { if (hide[r.mR] && hide[r.mR](D)) return; var c = (r.cells || [])[D - 1] || {}; if (c.mk === 'M' || c.mkSame || c.mkWas) { mvSet[r.mR] = 1; mkR.push([g, r, i]); } else if (S.trMap[r.mSid] && r.mTr && r.mTr(D)) { mvSet[r.mR] = 1; trR.push([g, r, i]); } }); });
    var tmOf = function (x) { var c = (x[1].cells || [])[D - 1] || {}; return tmK(c.mkT ? c.mkT : c.mk === 'M' && /\d/.test(c.text || '') ? c.text : ((S.trMap[x[1].mSid] || {}).tm || x[1].time)); };
    mkR.sort(function (a, b) { return tmOf(a) - tmOf(b); }); trR.sort(function (a, b) { return tmOf(a) - tmOf(b); });
    var cardH = function (g, r, i, top) {
        var R = r.mR, cell = (r.cells || [])[D - 1] || {}, mk = cell.mk || '', locked = !!(hide[R] && hide[R](D));
        var bad = '';
        if (r.isNew) bad += '<span class="badge" style="background:#E3ECFD;color:#2952A3">신규</span>';
        if (r.flashTag) bad += '<span class="badge" style="background:#E6F6F6;color:#007E82">' + esc(r.flashTag) + '</span>';
        if (r.check) bad += '<span class="badge" style="' + esc(r.checkChip) + '">' + esc(r.check) + '</span>';
        var dots = '<span class="dots">' + (r.dotLines || []).map(function (l) { return '<span class="dl">' + l.groups.map(function (g2) { return '<span class="dg">' + g2.dots.map(function (d) { return '<span style="' + esc(d.style) + '"></span>'; }).join('') + '</span>'; }).join('') + '</span>'; }).join('') + '</span>';
        if (r.pool) dots = '<span class="dots">' + r.pool.lines.map(function (l) { return '<span class="dl">' + l.groups.map(function (g2) { return '<span class="dg">' + g2.dots.map(function (d) { return '<span style="' + esc(d.style) + '"></span>'; }).join('') + '</span>'; }).join('') + '</span>'; }).join('') + '</span>';
        var txt = (r.subParts || []).filter(function (p) { return !/\d+\/\d+|D[-+]|^[\s,()]*$/.test(p.t); }).map(function (p) { return '<span style="' + esc(p.style) + '">' + esc(p.t) + '</span>'; }).join('') + (r.diffLine ? '<br><span style="' + esc(r.diffStyle) + '">' + esc(r.diffLine) + '</span>' : '');
        var pro = !!(r.mProOn && r.mProOn(D));
        var lc = r.mLtC ? r.mLtC(D) : '';
        var mkc = (cell.mk === 'M' || cell.mkSame || cell.mkWas) && !locked ? '<span class="mkc">' + mkWord + (cell.mkT ? ' ' + esc(cell.mkT) : !cell.mkWas && /\d/.test(cell.text || '') ? ' ' + esc(cell.text) : '') + (cell.mkWas ? (cell.mk === '결' ? ' · 결석' : ' · 출석') : /· 출석/.test(cell.title || '') ? ' · 출석' : /· 결석/.test(cell.title || '') ? ' · 결석' : '') + '</span>' : '';
        if (top && mkc) { if (cell.mkT || (!cell.mkWas && /\d/.test(cell.text || ''))) TBT.push(cell.mkT || cell.text); mkc = ''; }
        var tx = !locked && S.trMap[r.mSid], trc = tx ? '<span class="trc">체험' + (tx.tm ? ' ' + esc(tx.tm) : '') + (tx.st ? ' · ' + tx.st : '') + '</span>' : '';
        if (top && trc) { if (tx.tm) TBT.push(tx.tm); trc = ''; }
        h += '<article class="card' + (pro ? ' pro' : '') + (mkc ? ' mkd' : trc ? ' trd' : '') + (top ? ' topc' : '') + '" data-card="' + esc(r.mSid) + '"' + (lc ? ' style="--lc:' + esc(lc) + '"' : '') + '><div class="chead">' +
          '<button class="cb nm" data-g="' + esc(g.key) + '" data-i="' + i + '" data-a="name"><span class="nmw"><span class="nl"><b>' + esc(r.name) + (r.chgTip ? '<span class="dot"></span>' : '') + '</b>' + (!top && r.hasTime !== false && r.time ? '<span class="tm">' + esc(r.time) + '</span>' : '') + bad + '</span>' + mkc + trc + (r.stTxt ? '<small><span style="' + esc(r.stStyle) + '">' + esc(r.stTxt) + '</span></small>' : '') + '</span>' + I.rs + '</button><span class="vsep"></span>' +
          '<button class="cb tk" data-g="' + esc(g.key) + '" data-i="' + i + '" data-a="tk">' + dots + '<span class="tkt">' + txt + '</span>' + I.rs + '</button></div>';
        if (locked) h += '<div class="lock">' + ((C._rowEnd || [])[R] && D > C._rowEnd[R] ? '수업 종료한 과목이에요' : '다른 강사 칸이에요') + '</div>';
        else h += '<div class="acts">' + KIND.map(function (k) { return '<button class="ab ' + k[2] + ((mk === 'M' ? (/· 출석/.test(cell.title || '') ? '수' : /· 결석/.test(cell.title || '') ? '결' : '') : cell.mkSame ? '' : mk) === k[0] ? ' on' : '') + '" data-g="' + esc(g.key) + '" data-i="' + i + '" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>';
        if (!locked && r.mId && C.mkTgt) { var ML = C.state.mkLinks || {}, here = K * 40 + D;
          Object.keys(ML).forEach(function (lk) { var q = /^(\d+)-(\d+)-(.+)$/.exec(lk); if (!q || q[3] !== r.mId) return;
            var m0 = +q[1], d0 = +q[2]; if (((C.monthEvents(m0) || {})[r.mId] || {})[d0] !== '보') return;
            var T = C.mkTgt(m0, ML[lk]); if (!T || here < m0 * 40 + d0 || here >= T.m * 40 + T.d) return;
            h += '<button type="button" class="mkfut" data-mkfix="' + esc(r.mId) + '|' + m0 + '|' + d0 + '"><span class="mkfi">보</span>' + C.kM(T.m) + '/' + T.d + ' (' + W[new Date(C.kY(T.m), C.kM(T.m) - 1, T.d).getDay()] + ')' + (T.t ? ' ' + esc(T.t) : '') + ' 보강 예정<span class="mkfa">수정 ›</span></button>'; }); }
        h += '</article>';
    };
    var boxH = function (L, ic, word, ac, ab, af) { if (!L.length) return; any = true;
      h += '<section class="grp topbox" style="--ac:' + ac + ';--ab:' + ab + ';--af:' + af + '"><div class="tbh"><span class="tbi">' + ic + '</span><b>' + word + '</b><span class="tbn">' + L.length + '명</span></div><div class="cards">';
      L.forEach(function (x) { cardH(x[0], x[1], x[2], 1); }); h += '</div></section>'; };
    // 이 날 보강·체험 원생은 그 날 요일 묶음의 시간 자리로 (원래 묶음에서는 뺌). 그 요일 묶음이 없으면 새로 만듦
    var WO = '월화수목금토일', mvL = mkR.concat(trR), hlDone = false;
    var gl0 = groups.slice();
    if (mvL.length && !groups.some(function (g) { return String(g.label || '').replace(/\n/g, '') === wd; })) {
      var at = gl0.length; for (var gi = 0; gi < gl0.length; gi++) { var lb = String(gl0[gi].label || '').replace(/\n/g, ''), wi = WO.indexOf(lb); if (lb.length !== 1 || wi < 0 || wi > WO.indexOf(wd)) { at = gi; break; } }
      gl0.splice(at, 0, { key: '__mv', label: wd, rows: [] });
    }
    gl0.forEach(function (g) {
      var rows = g.rows || [];
      var vis = []; rows.forEach(function (r, i) { if (!mvSet[r.mR]) vis.push([r, i]); });
      var lab0 = String(g.label || '').replace(/\n/g, ''), nMk = 0, nTr = 0;
      if (lab0 === wd && !hlDone && mvL.length) { hlDone = true;
        var all = vis.map(function (x) { return { g: g, r: x[0], i: x[1], t: tmK(x[0].time) }; });
        mkR.forEach(function (x) { nMk++; all.push({ g: x[0], r: x[1], i: x[2], t: tmOf(x) }); });
        trR.forEach(function (x) { nTr++; all.push({ g: x[0], r: x[1], i: x[2], t: tmOf(x) }); });
        all.forEach(function (x, j) { x.j = j; }); all.sort(function (a, b) { return a.t - b.t || a.j - b.j; });
        vis = all.map(function (x) { return [x.r, x.i, x.g, x.g === g && !mvSet[x.r.mR] ? '' : (mkR.some(function (y) { return y[1] === x.r; }) ? 'mk' : 'tr')]; });
      }
      if (!vis.length) return;
      any = true;
      var out = ['휴원', '퇴원', '이동', '종료'].indexOf(g.key) >= 0;
      if (out && !sepDone) { sepDone = true; h += '<div class="sep">휴원 · 퇴원 · 이동</div>'; }
      var lab = String(g.label || '').replace(/\n/g, ''), hl = lab === wd;
      h += '<section class="grp' + (hl ? ' hl' : '') + '"' + (hl ? ' id="mobHl"' : '') + '><div class="gh"' + (DCOL[lab] ? ' style="border-bottom-color:' + DCOL[lab][0] + '"' : '') + '><span class="wchip"' + (DCOL[lab] ? ' style="background:' + DCOL[lab][0] + ';color:' + DCOL[lab][1] + '"' : '') + '>' + esc(lab) + '</span>' + ((vis.length - nMk - nTr) ? (vis.length - nMk - nTr) + '명' : '') + (nMk ? '<span class="gpx mk">+ 보강 ' + nMk + '</span>' : '') + (nTr ? '<span class="gpx tr">+ 체험 ' + nTr + '</span>' : '') + (hl ? ' · ' + M + '/' + D + ' 수업' : '') + '</div><div class="cards">';
      var BX = { mk: ['보', mkWord, '#5B86C9', '#EAF1FD', '#2952A3'], tr: ['체', isToday ? '오늘 체험' : M + '/' + D + ' (' + WD + ') 체험', '#E8914A', '#FDF1E6', '#9A4A12'] };
      for (var vi = 0; vi < vis.length; vi++) { var x = vis[vi], kd = x[3];
        if (!kd) { cardH(x[2] || g, x[0], x[1]); continue; }
        var run = []; while (vi < vis.length && vis[vi][3] === kd) { run.push(vis[vi]); vi++; } vi--;
        var b = BX[kd], h0 = h; h = ''; TBT = [];
        run.forEach(function (y) { cardH(y[2] || g, y[0], y[1], 1); });
        var tt = TBT.filter(function (t, j) { return TBT.indexOf(t) === j; }).join(' · '), w = b[1].replace(/ (보강|체험)$/, '');
        h = h0 + '<section class="grp topbox" style="--ac:' + b[2] + ';--ab:' + b[3] + ';--af:' + b[4] + '"><div class="tbh"><span class="tbi">' + b[0] + '</span><b>' + esc(b[1]) + (tt ? '<span class="tbs">|</span><span class="tbt"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>' + esc(tt) + ' 수업</span>' : '') + '</b></div><div class="cards">' + h + '</div></section>'; }
      h += '</div></section>';
    });
    if (!any) h += '<div class="empty">이 달 출석부에 원생이 없어요</div>';
    var memo = (C.readAttMemo ? C.readAttMemo()[tName] : '') || '';
    var mEl = document.getElementById('mobMemo'), typing = mEl && document.activeElement === mEl;
    h += '<div class="memo"><label for="mobMemo">MEMO</label><textarea id="mobMemo">' + esc(typing ? mEl.value : memo) + '</textarea></div>';
    if (!S.ver) { var vs = Array.prototype.find.call(document.querySelectorAll('#app span, span'), function (x) { return /^v\d+\.\d+\.\d+$/.test((x.textContent || '').trim()); }); S.ver = vs ? vs.textContent.trim() : ''; }
    if (!instDone()) h += '<div class="inst"><button data-inst="1"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>앱으로 설치</button></div>';
    h += '<div class="foot"><button class="mvb" data-msheet="1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>시트로 보기</button>' + (S.ver ? '<span class="ver">' + esc(S.ver) + '</span>' : '') + '</div>';
    h += '</div>';
    h += popHtml(Y, M, ND, T, K);
    var body = document.getElementById('mobBody'), top = body ? body.scrollTop : 0;
    if (typing) { // 메모를 치는 중이면 다시 그리지 않음 (한글 조합 깨짐)
      return;
    }
    var prevOn = {}, sameDay = S._lastDay === S.k * 40 + S.day;
    root.querySelectorAll('.card').forEach(function (c) { var o = c.querySelector('.ab.on'); if (o) prevOn[c.dataset.card + '|' + c.querySelectorAll('.acts')[0].innerHTML.length] = 1; prevOn[c.dataset.card] = o ? o.dataset.k : ''; });
    var hadPop = !!root.querySelector('.scrim');
    clPager();
    root.innerHTML = h;
    alFit();
    S._lastDay = S.k * 40 + S.day;
    // 레슨횟수·재원 숫자가 바뀌면 굴러 올라가듯
    var prevSt = S._st; S._st = Array.prototype.map.call(root.querySelectorAll('.st strong'), function (el) { return +el.textContent; });
    if (!RM) root.querySelectorAll('.st strong').forEach(function (el, i) { var to = S._st[i], from = (prevSt || [])[i]; if (from != null && from !== to && !isNaN(to)) { var t0 = performance.now(); (function step(t) { var p = Math.min(1, (t - t0) / 450), v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); el.textContent = v; if (p < 1) requestAnimationFrame(step); })(t0); el.classList.add('mbump'); } });

    if (!RM) {
      if (sameDay) root.querySelectorAll('.card').forEach(function (c) { var o = c.querySelector('.ab.on'), was = prevOn[c.dataset.card]; if (o && was !== undefined && was !== o.dataset.k) { o.classList.add('mpop'); c.classList.add('mglow'); } });
      if (S.anim) { var b = document.getElementById('mobBody'), dm = root.querySelector('.dmain'); if (b) b.classList.add('menter', S.anim === 'l' ? 'from-l' : 'from-r'); if (dm) dm.classList.add('mslide', S.anim === 'l' ? 'from-l' : 'from-r'); S.anim = null; }
      var sc = root.querySelector('.scrim'); if (sc && hadPop) sc.classList.add('noanim');
    } else S.anim = null;
    body = document.getElementById('mobBody');
    if (S.scrollTo) { S.scrollTo = false; var hl = document.getElementById('mobHl'); if (hl && body) body.scrollTop = Math.max(0, hl.offsetTop - body.offsetTop - 8); }
    else if (body) body.scrollTop = top;
    if (S.flash) { var c = root.querySelector('[data-card="' + S.flash + '"]'); S.flash = null; if (c) { c.classList.add('flash'); c.scrollIntoView({ block: 'center' }); setTimeout(function () { c.classList.remove('flash'); }, 1800); } }
  }

  // 수강 내역 수업일지: 한 장씩, 손가락으로 옆으로 밀어 넘김 (아래 작은 점 = 몇 번째)
  function alFit() { Array.prototype.forEach.call(document.querySelectorAll('#mobRoot .aln'), function (ln) { var cs = ln.querySelectorAll('.alc button'), b = ln.querySelector('.alm'), op = ln.classList.contains('open'), n = 0; if (!cs.length) return; var t0 = cs[0].offsetTop; Array.prototype.forEach.call(cs, function (c) { if (c.offsetTop > t0 + 4) n++; }); if (op) { b.textContent = '접기 ▴'; b.style.display = n ? '' : 'none'; } else { b.textContent = '+' + n + '명 ▾'; b.style.display = n ? '' : 'none'; } }); }
  function clPager() {
    var st = document.getElementById('thClStrip');
    if (!st) return;
    var cards = Array.prototype.slice.call(st.children).filter(function (x) { return x.tagName === 'DIV'; }), n = cards.length;
    var nav = st.nextElementSibling && st.nextElementSibling.id === 'thClNav' ? st.nextElementSibling : null;
    if (n < 2) { if (nav) nav.remove(); return; }
    if (!nav) { nav = document.createElement('div'); nav.id = 'thClNav'; st.parentNode.insertBefore(nav, st.nextSibling); }
    var dots = function () { var k = Math.round(st.scrollLeft / Math.max(1, st.clientWidth)); nav.innerHTML = cards.map(function (c, i) { return '<i' + (i === k ? ' class="on"' : '') + '></i>'; }).join(''); };
    dots(); if (!st._mdots) { st._mdots = 1; st.addEventListener('scroll', function () { clearTimeout(st._mt); st._mt = setTimeout(dots, 60); }, { passive: true }); }
  }
  function popHtml(Y, M, ND, T, K) {
    var P = S.pop;
    if (!P) return '';
    var hd = function (t) { return '<div class="ph"><h3>' + t + '</h3><button class="px" data-close="1" aria-label="닫기">' + I.x + '</button></div>'; };
    if (P.type === 'sk') { var sr = rowOf(P.g, P.i); if (!sr) return '';
      return '<div class="scrim" data-close="1"><div class="pop" role="dialog" aria-label="출결 고르기"><div class="ptx" style="font-weight:600;margin-bottom:12px">' + esc(sr.name) + ' · ' + M + '월 ' + S.day + '일 (' + W[new Date(Y, M - 1, S.day).getDay()] + ')</div>' +
        '<div class="acts" style="margin-bottom:12px">' + KIND.map(function (k) { return '<button class="ab ' + k[2] + '" data-g="' + esc(P.g) + '" data-i="' + P.i + '" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div><div class="btnrow"><button class="btn" data-close="1">닫기</button></div></div></div>';
    }
    if (P.type === 'cal') {
      // 달력 ‹ › 로 달 넘기기 (P.k = 달력에 보이는 달)
      var PK = P.k || K; Y = C.kY(PK); M = C.kM(PK); ND = new Date(Y, M, 0).getDate();
      var first = new Date(Y, M - 1, 1).getDay(), c = '';
      W.forEach(function (w, i) { c += '<span class="h' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + w + '</span>'; });
      for (var i = 0; i < first; i++) c += '<span></span>';
      for (var d = 1; d <= ND; d++) { var w = new Date(Y, M - 1, d).getDay(), H = !(T.k === PK && T.d === d) && C.holidayOn ? C.holidayOn(PK, d) : null, HC = H ? (H.kind === 'off' ? ['#FBD3D0', '#D92D20'] : H.kind === 'short' ? ['#FDE9E7', '#E8766C'] : ['#E9ECEB', '#8A949E']) : null, hs = HC ? ' style="background:' + HC[0] + ';color:' + HC[1] + '"' : '', hn = H ? '<span style="font-size:9px;font-weight:600;line-height:1;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">' + esc(H.name) + '</span>' : ''; c += '<button class="dt' + (w === 6 ? ' sat' : '') + (w === 0 ? ' sun' : '') + (T.k === PK && T.d === d ? ' today' : '') + (PK === K && d === S.day ? ' on' : '') + '" data-day="' + d + '" data-dk="' + PK + '"' + hs + '>' + d + hn + '</button>'; }
      if (P.mp) {   // 제목을 누르면 달 고르기 (해 ‹ › + 1~12월)
        var mc = '', y0 = PK - M + 1;
        for (var mm = 1; mm <= 12; mm++) { var kk = y0 + mm - 1; mc += '<button class="mpm' + (kk === PK ? ' on' : '') + (kk === T.k ? ' now' : '') + '" data-calpk="' + kk + '">' + mm + '월</button>'; }
        return '<div class="scrim" data-close="1"><div class="pop" role="dialog" aria-label="달 고르기"><div class="ph"><span class="calnav"><button data-calmv="-12" aria-label="이전 해">‹</button><h3><button class="calt" data-calmp="0">' + Y + '년</button></h3><button data-calmv="12" aria-label="다음 해">›</button></span><button class="px" data-close="1" aria-label="닫기">' + I.x + '</button></div><div class="mpg">' + mc + '</div><div class="btnrow"><button class="btn pri" data-today="1">오늘로 가기</button></div></div></div>';
      }
      return '<div class="scrim" data-close="1"><div class="pop" role="dialog" aria-label="날짜 고르기">' + '<div class="ph"><span class="calnav"><button data-calmv="-1" aria-label="이전 달">‹</button><h3><button class="calt" data-calmp="1" aria-label="달 고르기">' + Y + '년 ' + M + '월</button></h3><button data-calmv="1" aria-label="다음 달">›</button></span><button class="px" data-close="1" aria-label="닫기">' + I.x + '</button></div>' + '<div class="cal">' + c + '</div>' + '<div class="btnrow"><button class="btn pri" data-today="1">오늘로 가기</button></div>' + '</div></div>';
    }
    if (P.type === 'cf') {
      if (!P.title) return '<div class="scrim" data-close="1"><div class="pop" role="dialog" aria-label="확인"><div class="ptx">' + esc(P.text) + '</div><div class="btnrow"><button class="btn" data-close="1">취소</button><button class="btn ' + (P.red ? 'red' : 'pri') + '" data-ok="1">' + esc(P.okTxt || '확인') + '</button></div></div></div>';
      var col = P.color || '#00A6AB', icon = P.del ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>' : '<b>' + esc(kName(P.mk || '')) + '</b>';
      return '<div class="scrim" data-close="1"><div class="pop mcf" role="dialog" aria-label="' + esc(P.title) + '" style="--pc:' + esc(col) + '">' +
        '<button class="px" data-close="1" aria-label="닫기">' + I.x + '</button>' +
        '<div class="mcf-ic">' + icon + '</div>' +
        '<div class="mcf-who"><b>' + esc(P.who) + '</b><span>' + esc(P.when) + '</span></div>' +
        (P.warn ? '<div class="mcf-warn">오늘이 아닌 날짜예요</div>' : '') +
        '<div class="mcf-msg">' + esc(P.msg) + '</div>' +
        '<div class="btnrow"><button class="btn" data-close="1">취소</button>' + (P.alt ? '<button class="btn mcf-alt" data-alt="1">' + esc(P.alt) + '</button>' : '') + '<button class="btn mcf-ok" data-ok="1">' + esc(P.okTxt) + '</button></div></div></div>';
    }
    return '';
  }

  function rowOf(gk, i) { var g = (C._pgList || []).filter(function (x) { return String(x.key) === gk; })[0]; return g ? g.rows[+i] : null; }
  // 칸을 고를 때는 줄 번호가 아니라 그 원생 줄로 (확인창이 떠 있는 동안 다른 기기에서 원생이 추가·이동돼 줄이 밀려도 옆 원생에게 찍히지 않게)
  function pick(r) {
    var R = (C._rowSids || []).findIndex(function (x) { return String(x) === String(r.mId); });
    if (R < 0) { var A0 = window.academy; if (A0 && A0.toast) A0.toast('원생 목록이 바뀌었습니다. 다시 눌러 주세요'); redraw(); return false; }
    C.setState({ sel: { r1: R, r2: R, c1: S.day, c2: S.day }, pop: null }); return true;
  }
  function redraw() { render(C); }
  function goDay(k, d) {
    S.anim = (k * 40 + d) < (curK() * 40 + S.day) ? 'l' : 'r';
    if (k !== curK()) { if (!(k > 0)) return; var si = sheetIdx(k);
      // 그 달 시트가 없으면 새로 만들고(데스크탑 + 와 같음), 숨긴 시트면 다시 보이게
      if (si < 0) { C.setState({ extra: (C.state.extra || []).concat([k]).sort(function (a, b) { return b - a; }) }); si = sheetIdx(k); if (si < 0) return; }
      S.day = d; S.k = k; S.scrollTo = true; C.setState({ sheet: si, sel: null }); return; }
    S.day = d; S.scrollTo = true; redraw();
  }

  // 스크롤하다 잘못 눌리지 않게: 화면이 움직이는 중·멈춘 지 0.3초 안·손가락이 미끄러진 누름은 출결·이름·수강 버튼으로 치지 않음
  var lastScroll = 0, downXY = null;
  document.addEventListener('scroll', function () { lastScroll = Date.now(); }, true);
  document.addEventListener('pointerdown', function (e) { downXY = [e.clientX, e.clientY, Date.now() - lastScroll]; }, true);
  function shaky(e) { if (Date.now() - lastScroll < 300 && (!downXY || downXY[2] < 300)) return true; return !!(downXY && (Math.abs(e.clientX - downXY[0]) > 8 || Math.abs(e.clientY - downXY[1]) > 8)); }
  // 출결을 넣거나 지우면 아래에 4초 동안 '되돌리기'
  // 출결 넣은 뒤 아래 '되돌리기' 띠는 쓰지 않음 (원장님 요청)
  function toast(msg) { return;
    var t = document.getElementById('mobToast');
    if (!t) { t = document.createElement('div'); t.id = 'mobToast'; t.className = 'noprint'; document.body.appendChild(t);
      t.addEventListener('click', function (e) { if (!e.target.closest('button') || !C) return; t.classList.remove('on'); C.undo(); }); }
    t.innerHTML = '<span>' + esc(msg) + '</span><button type="button">되돌리기</button>';
    t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 4000);
  }
  function onClick(e) {
    if (S.tp && !(e.target.closest && e.target.closest('.mstpl,[data-mstp]'))) { S.tp = false; redraw(); return; }
    var t = e.target.closest('button,[data-close],[data-sc]');
    if (!t || !C) return;
    var ds = t.dataset;
    if (ds.mkfix) { var fx = ds.mkfix.split('|'), fid = fx[0], fm = +fx[1], fd = +fx[2];
      var openFix = function () { var row = null; (C._pgList || []).forEach(function (g) { (g.rows || []).forEach(function (x) { if (!row && x.mId === fid) row = x; }); });
        if (!row) return; C.setState({ sel: { r1: row.mR, r2: row.mR, c1: fd, c2: fd }, pop: null }); C.openPop('mk'); if (C.state.pop) C.setState({ pop: Object.assign({}, C.state.pop, { mkOn: true }) }); };
      if (fm === curK()) openFix(); else { goDay(fm, fd); setTimeout(openFix, 120); }
      return; }
    if (ds.close !== undefined && (t.tagName === 'BUTTON' || e.target === t)) { S.pop = null; redraw(); return; }
    if (ds.alt) { var fa = S.pop && S.pop.altFn; S.pop = null; redraw(); if (fa) fa(); return; }
    if (ds.ok) { var f = S.pop && S.pop.ok; S.pop = null; redraw(); if (f) f(); return; }
    if (ds.cal) { S.pop = { type: 'cal' }; redraw(); return; }
    if (ds.calmv) { S.pop = { type: 'cal', k: ((S.pop && S.pop.k) || curK()) + +ds.calmv, mp: S.pop && S.pop.mp }; redraw(); return; }
    if (ds.calmp != null) { S.pop = { type: 'cal', k: (S.pop && S.pop.k) || curK(), mp: ds.calmp === '1' }; redraw(); return; }
    if (ds.calpk) { S.pop = { type: 'cal', k: +ds.calpk }; redraw(); return; }
    if (ds.day) { S.pop = null; goDay(+ds.dk || curK(), +ds.day); return; }
    if (ds.today) { S.pop = null; var T = today(); goDay(T.k, T.d); return; }
    if (ds.mv) {
      var K = curK(), nd = new Date(C.kY(K), C.kM(K), 0).getDate(), d = S.day + (+ds.mv);
      if (d < 1) { var pk = K - 1; if (sheetIdx(pk) >= 0) goDay(pk, new Date(C.kY(pk), C.kM(pk), 0).getDate()); return; }
      if (d > nd) { if (sheetIdx(K + 1) >= 0) goDay(K + 1, 1); return; }
      goDay(K, d); return;
    }
    if (ds.alx) { S.alOpen = S.alOpen || {}; S.alOpen[ds.alx] = !S.alOpen[ds.alx]; var ln = document.querySelector('#mobRoot [data-al="' + ds.alx + '"]'); if (ln) { ln.classList.toggle('open', S.alOpen[ds.alx]); alFit(); } return; }
    if (ds.mkgo) { var mc = document.querySelector('#mobRoot [data-card="' + ds.mkgo + '"]'); if (mc) { mc.scrollIntoView({ block: 'center', behavior: 'smooth' }); mc.classList.add('flash'); setTimeout(function () { mc.classList.remove('flash'); }, 1800); } return; }
    if (ds.lt) { C.setState({ ltInfo: true }); return; }
    if (ds.inst) { instGo(); return; }
    if (ds.sc) { if (shaky(e)) return; var sp = ds.sc.split('|'); S.day = +sp[2]; S.pop = null; var sr0 = rowOf(sp[0], +sp[1]); if (!sr0) return; S.msel = sp[0] + '|' + sp[1] + '|' + sp[2]; if (!pick(sr0)) return; C.openPop('main'); redraw(); return; }
    if (ds.msheet) { S.sheet = true; S.pop = null; S.msel = null; var Tq = today(); goDay(Tq.k, Tq.d); return; }
    if (ds.msx) { S.sheet = false; S.pop = null; S.tp = false; S.msel = null; try { var A0 = window.academy, me = A0 && A0.staff && A0.staff.name; if (me) { var ti = C.teacherList().findIndex(function (t) { return String(t[0]).replace(' 원장님', '') === me; }); if (ti >= 0 && ti !== (C.state.teacher || 0)) C.pickTeacher(ti); } } catch (x) {} var Tq2 = today(); goDay(Tq2.k, Tq2.d); return; }
    if (ds.mstp) { S.tp = !S.tp; redraw(); return; } if (ds.mstpi != null) { S.tp = false; S.msel = null; C.pickTeacher(+ds.mstpi); redraw(); return; } if (ds.msm) { var mk2 = curK() + +ds.msm; if (sheetIdx(mk2) >= 0) goDay(mk2, 1); return; }
    if (ds.desk) { try { localStorage.setItem('attendance.desk', '1'); } catch (x) {} location.reload(); return; }
    if ((ds.a || ds.k) && shaky(e)) return;
    if (ds.a || ds.k) {
      var r = rowOf(ds.g, ds.i); if (!r) return;
      if (ds.a === 'name') { r.quick(); return; }
      if (ds.a === 'tk') { r.tkClick(); return; }
      var cur = ((r.cells || [])[S.day - 1] || {}).mk || '', v = ds.k, nm = r.name, when = C.kM(curK()) + '/' + S.day;
      var run = function (fn, note) { if (!pick(r)) return; fn(); if (note !== false) toast(nm + ' ' + C.kM(curK()) + '/' + S.day + ' ' + (note || kName(v) + ' 입력')); };
      // 출결은 언제나 확인창을 거쳐 넣음 (오늘이 아닌 날짜면 노란 안내 띠)
      var Tt = today(), notToday = !(Tt.k === curK() && Tt.d === S.day), wdN = W[new Date(C.kY(curK()), C.kM(curK()) - 1, S.day).getDay()];
      var lc0 = (r.mLtC ? r.mLtC(S.day) : '') || '#00A6AB';
      var KC = { '수': lc0, '결': '#D92D20', '보': '#5B86C9', '연': '#8A949E' };
      // 보강 지우기: 이 칸 '보' + (아직 출결 없는) 보강 날짜 칸 'M'·보강 시간·연결도 같이 지움
      var mkDel = function () {
        var st = C.state, cells = C.selCells(), curM = C.sheetList()[st.sheet][1] || 11, items = [], links = Object.assign({}, st.mkLinks), times = Object.assign({}, st.mkTimes);
        cells.forEach(function (c) {
          items.push({ m: curM, sid: c.sid, d: c.d, v: '' });
          var lk = curM + '-' + c.d + '-' + c.sid, L = links[lk], mm = L && /^(\d+)\/(\d+)/.exec(L);
          if (mm) { var tm = curM - C.kM(curM) + +mm[1]; if (tm < curM - 6) tm += 12; else if (tm > curM + 6) tm -= 12; var td = +mm[2], ev = (C.monthEvents(tm) || {})[c.sid] || {}; if (ev[td] === 'M' && !ev['s' + td]) { items.push({ m: tm, sid: c.sid, d: td, v: '' }); delete times[tm + '-' + td + '-' + c.sid]; } else if (tm === curM && td === +c.d) delete times[lk]; }
          delete links[lk];
        });
        var p = C.writeCells(items, ''); p.mkTimes = times; p.mkLinks = links; p.pop = null; C.commit(p);
      };
      var ask = function (o) { S.pop = Object.assign({ type: 'cf', who: nm, when: C.kM(curK()) + '월 ' + S.day + '일 (' + wdN + ')', warn: notToday }, o); redraw(); };
      if (v === '보') {
        var mkSched = function (clr) { run(function () { if (clr) { C.clearPart('att'); pick(r); } C.openPop('mk'); if (C.state.pop) C.setState({ pop: Object.assign({}, C.state.pop, { mkOn: true }) }); }, false); };
        if (cur && cur !== '보') { ask({ mk: '보', color: KC['보'], title: kName(cur) + ' → 보강', msg: kName(cur) + '을(를) 보강으로 바꿀까요?', okTxt: '보강 등록', ok: function () { run(function () { C.clearPart('att'); pick(r); C.saveMakeup(); }, '보강으로 바꿈'); }, alt: '일정도 정하기', altFn: function () { mkSched(true); } }); return; }
        if (cur === '보') { ask({ mk: '보', color: '#D92D20', del: true, title: '보강 지우기', msg: '보강을 지우거나 수정할까요?', okTxt: '지우기', ok: function () { run(function () { mkDel(); }, '보강 지움'); }, alt: '보강 수정', altFn: function () { run(function () { C.openPop('mk'); if (C.state.pop) C.setState({ pop: Object.assign({}, C.state.pop, { mkOn: true }) }); }, false); } }); return; }
        ask({ mk: '보', color: KC['보'], title: '보강', msg: '보강으로 입력할까요?', okTxt: '보강 등록', ok: function () { run(function () { C.saveMakeup(); }); }, alt: '일정도 정하기', altFn: function () { mkSched(false); } }); return;
      }
      // 보강 날짜 칸('M'): 그 칸의 출결(출석·결석)을 기준으로 묻기
      if (cur === 'M') { var tt0 = ((r.cells || [])[S.day - 1] || {}).title || ''; cur = /· 출석/.test(tt0) ? '수' : /· 결석/.test(tt0) ? '결' : ''; }
      if (cur === '보' && ((r.cells || [])[S.day - 1] || {}).mkSame) cur = '';   // 같은 날 보강(시간만 바꿈): 출결을 새로 넣는 것으로 물음
      if (!cur) { ask({ mk: v, color: KC[v], title: kName(v), msg: kName(v) + '으로 입력할까요?', okTxt: kName(v) + ' 입력', ok: function () { run(function () { C.applyMark(v); }); } }); return; }
      if (cur === v) { ask({ mk: v, color: '#D92D20', del: true, title: kName(v) + ' 지우기', msg: '입력한 ' + kName(v) + '을(를) 지울까요?', okTxt: '지우기', ok: function () { run(function () { C.clearPart('att'); }, kName(v) + ' 지움'); } }); return; }
      ask({ mk: v, color: KC[v], title: kName(cur) + ' → ' + kName(v), msg: kName(cur) + '을(를) ' + kName(v) + '(으)로 바꿀까요?', okTxt: '바꾸기', ok: function () { run(function () { C.applyMark(v); }, kName(v) + '(으)로 바꿈'); } }); return;
    }
  }

  // 수강 내역 창에서 수업 칩을 누르면(goLesson/goCell) 그 날짜로 가서 그 원생 카드를 초록 테두리로
  window.MobAtt = {
    on: ON,
    render: render,
    goCell: function (comp, sid, k, d) { if (!ON) return false; C = comp; S.flash = sid; S.day = d; S.k = k; S.scrollTo = false; return true; }
  };
  // 휴대폰인데 '데스크탑 화면으로 보기'를 골라 둔 경우: 아래 왼쪽에 '모바일 화면' 버튼
  (function () {
    var desk = ''; try { desk = localStorage.getItem('attendance.desk') || ''; } catch (e) {}
    if (ON || !desk || Q.get('calc') || Q.get('sheetfor') || !(window.matchMedia && matchMedia('(max-width: 760px)').matches)) return;
    // 휴대폰 데스크탑 보기: 출석부 화면만 (메뉴 탭·강사 탭·시트로 보기·인쇄·내보내기 숨김)
    document.documentElement.classList.add('mdesk');
    var st = document.createElement('style'); st.textContent = 'html.mdesk .mdx{display:none!important}html.mdesk .shellmain{padding:0 10px 46px!important;margin:0!important;gap:6px!important}html.mdesk .shellsec{margin:0 -10px!important;border:0!important;border-radius:0!important;box-shadow:none!important;width:auto!important;max-width:none!important}'; (document.head || document.documentElement).appendChild(st);
    function add() {
      if (document.getElementById('mobBack')) return;
      var b = document.createElement('button'); b.id = 'mobBack'; b.type = 'button'; b.className = 'noprint noexp'; b.textContent = '모바일 화면';
      b.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:35;height:40px;padding:0 16px;border-radius:20px;border:0;background:#00A6AB;color:#fff;font:600 14px Paperlogy,"Apple SD Gothic Neo",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.2)';
      b.onclick = function () { try { localStorage.removeItem('attendance.desk'); } catch (e) {} location.reload(); };
      document.body.appendChild(b);
    }
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  })();
  document.addEventListener('keydown', function (e) { if (ON && e.key === 'Escape' && S.pop) { S.pop = null; redraw(); e.stopPropagation(); } }, true);
  // 휴대폰 '뒤로' 버튼 = 열린 창 닫기: 창이 열리면 기록 한 칸을 쌓고, 뒤로 가면 페이지 대신 맨 위 창을 닫음(Esc와 같음)
  (function () {
    var held = false, skip = false, t = 0;
    var open = function () { return !!(S.pop || document.querySelector('[role=dialog]:not([hidden])')); };
    var sync = function () { t = 0; if (!ON) return; var o = open();
      if (o && !held) { held = true; try { history.pushState({ mobPop: 1 }, ''); } catch (x) {} }
      else if (!o && held) { held = false; if (history.state && history.state.mobPop) { skip = true; history.back(); } } };
    var later = function () { if (!t) t = setTimeout(sync, 30); };
    window.addEventListener('popstate', function () {
      if (skip) { skip = false; return; }
      if (!held) return; held = false;
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      later(); });
    var go = function () { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  })();
})();

// 앱으로 설치 버튼: 안드로이드는 설치 창, 아이폰은 안내창
var _instEv = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); _instEv = e; });
window.addEventListener('appinstalled', function () { _instEv = null; var b = document.querySelector('#mobRoot .inst'); if (b) b.remove(); });
function instDone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function instGo() {
  if (_instEv) { var ev = _instEv; ev.prompt(); ev.userChoice.then(function (r) { if (r && r.outcome === 'accepted') _instEv = null; }); return; }
  var ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var safari = ios && !/CriOS|FxiOS|EdgiOS|NAVER|KAKAOTALK|Instagram|FBAN|Line\//.test(ua);
  var share = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2F7BF6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 3v12M8 7l4-4 4 4M5 12v8h14v-8"/></svg>';
  var body = ios && safari
    ? '<ol><li>화면 아래(또는 위) ' + share + ' <b>공유</b> 버튼을 눌러요.</li><li>목록을 올려 <b>홈 화면에 추가</b>를 눌러요.</li><li>오른쪽 위 <b>추가</b>를 누르면 끝!</li></ol>'
    : ios
    ? '<ol><li>이 주소를 <b>사파리</b>로 열어 주세요.</li><li>' + share + ' <b>공유</b> → <b>홈 화면에 추가</b>를 눌러요.</li></ol>'
    : '<ol><li>오른쪽 위 <b>⋮</b> (삼성 인터넷은 아래 <b>≡</b>) 메뉴를 눌러요.</li><li><b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 눌러요.</li></ol>';
  var d = document.createElement('div'); d.id = 'instBox';
  d.innerHTML = '<div class="bx" role="dialog" aria-label="앱으로 설치"><h3>앱으로 설치하기</h3>' + body + '<div style="margin-top:14px;padding:10px 12px;background:#F4F6F8;border-radius:12px;font-size:13px;line-height:1.6;color:#666"><b style="color:#444">권장 브라우저</b> : 크롬 · 삼성 인터넷 · 사파리<br>그 밖의 브라우저에서는 설치가 안 될 수도 있어요.</div><button class="cl" aria-label="닫기">확인</button></div>';
  d.onclick = function (e) { if (e.target === d || e.target.closest('.cl')) d.remove(); };
  document.body.appendChild(d);
}

/* 아래로 당겨서 새로고침 (모바일 출석부) */
(function () {
  var y0 = null, dy = 0, ind = null;
  function el() { if (!ind) { ind = document.createElement('div'); ind.id = 'mobPull'; ind.style.cssText = 'position:fixed;left:50%;top:0;z-index:31;transform:translate(-50%,-50px);width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18);display:grid;place-items:center;color:#00A6AB;pointer-events:none;opacity:0'; ind.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>'; document.body.appendChild(ind); } return ind; }
  function show(d, go) { var e = el(); e.style.transition = go === 'back' ? 'transform .2s,opacity .2s' : ''; e.style.opacity = d > 4 ? Math.min(1, d / 60) : 0; var bd = document.getElementById('mobBody'), bt = bd ? bd.getBoundingClientRect().top : 0; e.style.transform = 'translate(-50%,' + (bt + Math.max(4, Math.min(d, 110) / 2 - 20)) + 'px) rotate(' + d * 3 + 'deg)'; e.style.color = d >= 80 ? '#fff' : '#00A6AB'; e.style.background = d >= 80 ? '#00A6AB' : '#fff'; }
  document.addEventListener('touchstart', function (e) {
    y0 = null; if (!document.documentElement.classList.contains('mob') || e.touches.length !== 1) return;
    var b = document.getElementById('mobBody'); if (!b || b.scrollTop > 0 || [].some.call(document.querySelectorAll('[role=dialog]'), function (d) { return !d.hidden && d.offsetParent !== null; })) return;
    if (!e.target.closest || !e.target.closest('#mobRoot') || e.target.closest('input,textarea,select')) return;
    y0 = e.touches[0].clientY; dy = 0;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (y0 == null) return; var b = document.getElementById('mobBody');
    dy = (e.touches[0].clientY - y0) * 0.5; if (dy <= 0 || (b && b.scrollTop > 0)) { dy = 0; show(0); return; } show(dy);
  }, { passive: true });
  document.addEventListener('touchend', function () {
    if (y0 == null) return; y0 = null;
    if (dy >= 80) { var e = el(); e.style.transition = 'transform .6s linear'; e.style.transform = e.style.transform.replace(/rotate\([^)]*\)/, 'rotate(720deg)'); setTimeout(function () { location.reload(); }, 250); }
    else show(0, 'back'); dy = 0;
  }, { passive: true });
})();

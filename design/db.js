// 현실용음악학원 · Supabase 연결과 로그인
// - 이 파일에는 공개용(publishable) 키만 넣는다. 비밀(secret / service_role) 키는 절대 넣지 않는다.
// - 데이터는 로그인한 직원(staff 표에 등록된 계정)만 볼 수 있다 (Supabase 보안 규칙 RLS).
(function () {
  var URL = 'https://aooohoacxbpsmfbjhphi.supabase.co';
  var KEY = 'sb_publishable_PwAydZuvV3RLHhRcN3yL9g_JFZu5vDs';

  var lib = window.supabase;
  if (!lib || !lib.createClient) { console.warn('Supabase 도구를 불러오지 못했습니다'); return; }
  // ── 서버에 저장 중인 요청 세기 ──
  // 저장하는 사이에 시작한 '불러오기'는 옛 내용일 수 있으므로 버리고 다시 불러온다(A.load).
  // 'academy.wAt' = '때|저장 중인 개수': 이 브라우저의 어느 창이든 저장을 시작·끝낼 때 적고, 저장하는 동안은 0.7초마다 새로 적음.
  // 출결·수납·일지·체험은 아래 '보낼 편지함'(academy.out)이 따로 지키므로 여기서는 세지 않음.
  var wN = 0, wT = null, rawLS = Storage.prototype.setItem;
  function wMark() { try { rawLS.call(localStorage, 'academy.wAt', Date.now() + '|' + wN); } catch (e) {} }
  function wFetch(u, o) {
    var p = fetch(u, o), m = String((o && o.method) || 'GET').toUpperCase(), s = String((u && u.url) || u);
    if (m === 'GET' || m === 'HEAD' || s.indexOf('/rest/v1/') < 0 || /\/rest\/v1\/(staff_seen|cell_log|change_log|attendance_cells|payments|log_notes|trials|rpc\/(is_owner|login_email|att_patch))\b/.test(s)) return p;
    wN++; wMark(); if (!wT) wT = setInterval(wMark, 700);
    var end = function () { wN = Math.max(0, wN - 1); if (!wN) { clearInterval(wT); wT = null; } wMark(); };
    p.then(end, end); return p;
  }
  // t0 뒤에(또는 그때 걸쳐서) 저장한 것이 있나
  function wroteSince(t0) {
    if (wN > 0) return true;
    var v = ''; try { v = localStorage.getItem('academy.wAt') || ''; } catch (e) {}
    var p = v.split('|'), at = +p[0] || 0; return at > t0 || (+p[1] > 0 && Date.now() - at < 1500);
  }
  var sb = lib.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true }, global: { fetch: wFetch } });
  var A = window.academy = { sb: sb, staff: null, ready: false };

  // ---------- 로그인 화면 ----------
  var css = '' +
    '#acLogin{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;background:#F3F5F4;font-family:Paperlogy,"Paperlogy 4 Regular","Apple SD Gothic Neo","Malgun Gothic",sans-serif}#acLogin input,#acLogin button{font-family:inherit}' +
    '#acLogin form{width:380px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:32px 28px;display:flex;flex-direction:column;gap:14px;background:#FFFFFF;border:1px solid #E1E6E3;border-radius:24px;box-shadow:0 24px 60px rgba(23,32,28,.12)}' +
    '#acLogin .t{display:flex;align-items:center;gap:10px;font-size:20px;font-weight:800;color:#17201C;margin-bottom:6px}' +
    '#acLogin .ic{width:36px;height:36px;border-radius:11px;background:#E6F6F6;color:#00A6AB;display:inline-flex;align-items:center;justify-content:center}' +
    '#acLogin label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#5E6873}' +
    '#acLogin input{height:46px;padding:0 14px;box-sizing:border-box;border-radius:12px;border:1px solid #D5DBD8;background:#FAFBFA;font-family:inherit;font-size:16px;color:#17201C;outline:none}' +
    '#acLogin input:focus{border-color:#00A6AB;background:#fff}' +
    '#acLogin button{height:50px;border:none;border-radius:14px;background:#00A6AB;color:#fff;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer;margin-top:6px}' +
    '#acLogin button[disabled]{opacity:.6;cursor:default}' +
    '#acLogin .row{display:flex;flex-direction:column;gap:14px}#acLogin .row label{flex:1;min-width:0}#acLogin .row input{width:100%}' +
    '@media (max-width:760px){#acLogin{align-items:flex-start;padding-top:calc(env(safe-area-inset-top) + 8px)}#acLogin .row{gap:10px}#acLogin .row input{padding:0 12px}}' +
    '#acLogin .err{min-height:18px;font-size:13px;font-weight:600;color:#B4332B}' +
    '#acUser{position:fixed;top:10px;right:24px;z-index:35;font-family:Paperlogy,"Paperlogy 4 Regular","Apple SD Gothic Neo","Malgun Gothic",sans-serif;display:flex;align-items:center;gap:8px;font-size:12px;color:#3A4450}' +
    '#acUser b{font-weight:600}#acUser button{height:26px;padding:0 10px;border-radius:8px;border:1px solid #D9DEE3;background:#fff;font-family:inherit;font-size:12px;font-weight:600;color:#5E6873;cursor:pointer}' +
    '#acUser{position:fixed}#acGear{width:28px;padding:0!important;display:grid;place-items:center}#acGear:hover{color:#007E82;border-color:#A9DCDE}' +
    '#acMenu{position:absolute;top:32px;right:0;display:flex;flex-direction:column;gap:2px;padding:6px;background:#fff;border:1px solid #E1E6E3;border-radius:12px;box-shadow:0 10px 30px rgba(23,32,28,.14);min-width:130px}#acMenu[hidden]{display:none}' +
    '#acMenu button{border:none!important;height:34px!important;text-align:left;border-radius:8px!important;font-size:13px!important;color:#17201C!important}#acMenu button:hover{background:#F2F5F3}#acMenu #acOut{color:#B4332B!important}' +
    '#acVer{padding:6px 10px 2px;border-top:1px solid #EEF1EF;margin-top:2px;font-size:11px;color:#8A949E;display:none}' +
    'html.tdesk:not(.mob) nav[aria-label="주 메뉴"],html.tdesk:not(.mob) .appver,html.tdesk:not(.mob) #acUserName{display:none!important}' +
    'html.tdesk:not(.mob) #acVer{display:block}html.tdesk:not(.mob) .approot>header{display:none!important}html.tdesk:not(.mob) #acUser{top:var(--tdy,40px);right:var(--tdx,40px)}' +
    '#acBell{width:28px;padding:0!important;display:grid;place-items:center;position:relative}#acBell:hover{color:#B26A00;border-color:#F3D08A}#acBell.on{color:#B26A00;border-color:#F3C36A;background:#FFF6DF;animation:acBl 1.4s ease-in-out infinite}#acBell.on svg{animation:acBs 1.4s ease-in-out infinite;transform-origin:50% 10%}' +
    '@keyframes acBl{0%,100%{box-shadow:0 0 0 0 rgba(243,170,40,.55)}50%{box-shadow:0 0 0 6px rgba(243,170,40,0),0 0 14px 2px rgba(255,190,60,.7)}}@keyframes acBs{0%,60%,100%{transform:rotate(0)}10%{transform:rotate(14deg)}25%{transform:rotate(-12deg)}40%{transform:rotate(8deg)}}' +
    '#acBellBox.mbx .bx{width:32px!important;height:32px!important;padding:0!important;border:1px solid #DDE2DF!important;border-radius:10px!important;background:#fff!important;color:#5B6670!important;font-size:16px!important;display:grid;place-items:center;cursor:pointer}' + '#acBellBox,#acBellBox *{font-family:Paperlogy,"Pretendard",sans-serif!important}' + 'html.mdesk #acUser,html.mdesk #acBell,html.mdesk #acBellBox{display:none!important}' + '#acBellBox.mbx{position:fixed;top:calc(env(safe-area-inset-top) + 56px);left:12px;right:12px;width:auto;max-width:none;max-height:min(520px,62dvh)!important;z-index:1001}@media (max-width:760px){#acBellBox{z-index:1001}#acBellBox .bb{font-size:14px}}' +
    '#acBellN{position:absolute;top:-6px;right:-7px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#E5534B;color:#fff;font-style:normal;font-size:10px;font-weight:700;line-height:16px;text-align:center;box-sizing:border-box}#acBellN[hidden]{display:none}' +
    '#acBellBox{position:absolute;top:34px;right:0;width:340px;max-height:min(520px,calc(100vh - 80px));display:flex;flex-direction:column;background:#fff;border:1px solid #E1E6E3;border-radius:16px;box-shadow:0 14px 40px rgba(23,32,28,.18);overflow:hidden;text-align:left}#acBellBox[hidden]{display:none}' +
    '#acBellBox .bh{display:flex;align-items:center;gap:8px;padding:12px 14px 8px}#acBellBox .bh b{font-size:15px;font-weight:600}#acBellBox .bh span{font-size:11px;color:#8A949E}#acBellBox .bx{margin-left:auto;width:26px!important}' +
    '#acBellBox .bl{overflow:auto;padding:0 10px 12px}#acBellBox .be{padding:24px 0;text-align:center;color:#8A949E;font-size:13px}#acBellBox .bd{font-size:12px;font-weight:600;color:#5E6873;margin:22px 4px 6px;padding-top:12px;border-top:1px dashed #E1E6E3}#acBellBox .bl>.bd:first-child{margin-top:4px;padding-top:0;border-top:none}' +
    '#acBellBox .bl .bi.stk{border:2px solid #E8766C;background:#FFF4F2;padding-bottom:24px}#acBellBox .bl .bi.stk::before{background:#D92D20}#acBellBox .bstk{display:flex;align-items:center;gap:6px;width:100%;margin-top:7px;height:32px;padding:0 10px;border:0;border-radius:9px;background:#D92D20;color:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}#acBellBox .bstk:hover{background:#B8241A}' +
    '#acBellBox .bi{cursor:pointer;transition:background .15s}#acBellBox .bi:hover{background:#F4F7F6}#acBellBox .bi{border:1px solid #EEF1F0;border-radius:12px;padding:8px 10px;margin-top:5px}#acBellBox .bi.nw{border-color:#F3C36A;background:#FFFAEC}#acBellBox .bt{display:flex;align-items:center;gap:6px}#acBellBox .bt b{font-size:13px;font-weight:600}#acBellBox .bi.nw .bt b::after{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#F08A3C;margin-left:4px;vertical-align:top}#acBellBox .bt span{margin-left:auto;font-size:11px;color:#8A949E}#acBellBox .bb{font-size:12.5px;color:#17201C;margin-top:3px;word-break:keep-all}#acBellBox .bw{font-size:11px;color:#8A949E;margin-top:2px}' +
    '#acBellBox .bh{padding:14px 14px 10px;border-bottom:1px solid #EEF1F0}#acBellBox .bh .bic{width:28px;height:28px;border-radius:9px;background:#FDF0CF;color:#A9780F;display:grid;place-items:center}#acBellBox .bh b{font-size:16px!important;background:linear-gradient(transparent 60%,#FBE3A6 60%);padding:0 2px}#acBellBox .bh .bn{font-size:11px;font-weight:600;color:#fff!important;background:#E5534B;border-radius:9px;padding:1px 7px}' +
    '#acBellBox .bl{padding:4px 12px 14px}#acBellBox .bd{color:#3A4450}#acBellBox .bi{position:relative;padding:9px 11px 9px 15px;border-color:#E6EAE8;border-radius:13px;overflow:hidden;box-shadow:0 1px 2px rgba(23,32,28,.04)}#acBellBox .bi::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--tf,#AEB7B2)}#acBellBox .bi:hover{background:#F7F9F8;box-shadow:0 4px 12px rgba(23,32,28,.08)}' +
    '#acBellBox .bt .btab{margin-left:0;color:var(--tf,#3A4450);font-size:12.5px;display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 9px 0 7px;border-radius:999px;font-weight:600;background:var(--tb,#EEF1F0);white-space:nowrap}#acBellBox .btab i{width:7px;height:7px;border-radius:50%;background:var(--tf,#3A4450)}#acBellBox .bt{gap:7px}#acBellBox .bt b{font-size:14px!important}#acBellBox .bn2{display:flex;align-items:center;gap:6px;margin-top:5px}#acBellBox .bn2 b{font-size:14px;font-weight:600}#acBellBox .bb{margin-top:2px;font-size:13px}#acBellBox .bw{display:flex;align-items:center;gap:4px}#acBellBox .bi.nw::after{content:"NEW";position:absolute;right:10px;bottom:8px;font-size:9.5px;font-weight:700;color:#C27A00;letter-spacing:.3px}' +
    '@media print{#acLogin,#acUser{display:none!important}}';

  // 한글 아이디 로그인: '@' 없는 아이디는 직원명부 '로그인 아이디'로 이메일을 찾아(016 SQL login_email) 로그인, 이메일도 그대로 됨
  function loginMail(v) { v = String(v || '').normalize('NFC').trim(); if (!v || v.indexOf('@') >= 0) return Promise.resolve(v);
    return sb.rpc('login_email', { lid: v }).then(function (r) { return (r && !r.error && r.data) ? r.data : ''; }); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

  function showLogin(msg) {
    var box = document.getElementById('acLogin');
    if (!box) {
      box = el('<div id="acLogin"><form autocomplete="on">' +
        '<div class="t"><span class="ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16l2 2 4-4"></path></svg></span>현실용음악학원 출석부</div>' +
        '<div class="row"><label>이름<input id="acEmail" type="text" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>' +
        '<label>비밀번호<input id="acPw" type="password" autocomplete="current-password" required></label></div>' +
        '<div class="err" id="acErr"></div>' +
        '<button type="submit" id="acGo">로그인</button></form></div>');
      document.body.appendChild(box);
      box.querySelector('form').addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = document.getElementById('acGo'), err = document.getElementById('acErr');
        btn.disabled = true; btn.textContent = '로그인 중…'; err.textContent = '';
        loginMail(document.getElementById('acEmail').value).then(function (mail) {
          if (!mail) return { error: { message: 'no id' }, noId: true };
          return sb.auth.signInWithPassword({ email: mail, password: document.getElementById('acPw').value }); })
          .then(function (r) {
            btn.disabled = false; btn.textContent = '로그인';
            if (r.error) { err.textContent = r.noId ? '이 이름을 찾을 수 없습니다. 직원명부의 로그인 아이디를 확인해 주세요.' : '비밀번호가 맞지 않습니다.'; return; }
            check();
          });
      });
    }
    box.style.display = 'flex';
    var err = document.getElementById('acErr'); if (err) err.textContent = msg || '';
    setTimeout(function () { var i = document.getElementById('acEmail'); if (i && !i.value) i.focus(); }, 30);
  }

  function loading(on) {
    var f = document.querySelector('#acLogin form'); if (!f) return;
    f.style.display = on ? 'none' : 'flex';
    var m = document.getElementById('acLoading');
    if (!m) { m = el('<div id="acLoading" style="font-size:15px;font-weight:600;color:#5E6873">불러오는 중…</div>'); document.getElementById('acLogin').appendChild(m); }
    m.style.display = on ? 'block' : 'none';
  }
  function hideLogin() { var b = document.getElementById('acLogin'); if (b) b.style.display = 'none'; }

  // 비밀번호 바꾸기 (로그인 이름 옆 버튼): 새 비밀번호 두 번 → sb.auth.updateUser
  function pwDialog() {
    var old = document.getElementById('acPwDlg'); if (old) old.remove();
    var d = el('<div id="acPwDlg" style="position:fixed;inset:0;z-index:1001;display:flex;align-items:center;justify-content:center;background:rgba(23,32,28,.28);font-family:inherit">' +
      '<form role="dialog" aria-label="비밀번호 변경" style="width:340px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:24px;display:flex;flex-direction:column;gap:12px;background:#fff;border:1px solid #E1E6E3;border-radius:22px;box-shadow:0 24px 60px rgba(23,32,28,.22)">' +
      '<b style="font-size:18px;font-weight:600;color:#17201C">비밀번호 변경</b>' +
      '<input id="acPw1" type="password" autocomplete="new-password" placeholder="새 비밀번호 (6자 이상)" style="height:44px;padding:0 12px;border:1px solid #DDE2DF;border-radius:11px;font:inherit;font-size:15px">' +
      '<input id="acPw2" type="password" autocomplete="new-password" placeholder="한 번 더" style="height:44px;padding:0 12px;border:1px solid #DDE2DF;border-radius:11px;font:inherit;font-size:15px">' +
      '<div id="acPwErr" style="min-height:18px;font-size:13px;font-weight:600;color:#B4332B"></div>' +
      '<div style="display:flex;gap:8px"><button type="button" id="acPwNo" aria-label="닫기" style="flex:1;height:44px;border-radius:12px;border:1px solid #DDE2DF;background:#fff;font:inherit;font-size:14px;font-weight:600;color:#3A4450;cursor:pointer">취소</button>' +
      '<button type="submit" id="acPwGo" style="flex:2;height:44px;border-radius:12px;border:none;background:#00A6AB;color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer">변경</button></div></form></div>');
    document.body.appendChild(d);
    var close = function () { d.remove(); };
    document.getElementById('acPwNo').addEventListener('click', close);
    d.addEventListener('mousedown', function (e) { if (e.target === d) close(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } });
    d.querySelector('form').addEventListener('submit', function (e) { e.preventDefault();
      var a = document.getElementById('acPw1').value, b = document.getElementById('acPw2').value, er = document.getElementById('acPwErr'), go = document.getElementById('acPwGo');
      if (a.length < 6) { er.textContent = '6자 이상으로 넣어 주세요.'; return; }
      if (a !== b) { er.textContent = '두 칸이 서로 다릅니다.'; return; }
      go.disabled = true; go.textContent = '변경 중…';
      sb.auth.updateUser({ password: a }).then(function (r) { go.disabled = false; go.textContent = '변경';
        if (r.error) { er.textContent = '바꾸지 못했습니다: ' + r.error.message; return; }
        er.style.color = '#007E82'; er.textContent = '비밀번호를 변경했습니다.'; setTimeout(close, 1000); }); });
    setTimeout(function () { var i = document.getElementById('acPw1'); if (i) i.focus(); }, 30);
  }
  function showUser(st) {
    var u = document.getElementById('acUser');
    if (!u) {
      u = el('<div id="acUser"><span id="acUserName"></span><button type="button" id="acGear" aria-label="계정 메뉴" title="계정" aria-haspopup="menu"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg></button>' +
        '<div id="acMenu" role="menu" hidden><button type="button" role="menuitem" id="acLogBtn" hidden>기록</button><button type="button" role="menuitem" id="acLsBtn" hidden>레슨 통계</button><button type="button" role="menuitem" id="acPwBtn">비밀번호 변경</button><button type="button" role="menuitem" id="acOut">로그아웃</button><div id="acVer"></div></div></div>');
      document.body.appendChild(u);
      var menu = document.getElementById('acMenu');
      document.getElementById('acGear').addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
      document.addEventListener('mousedown', function (e) { if (!menu.hidden && !u.contains(e.target)) menu.hidden = true; });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) menu.hidden = true; });
      document.getElementById('acGear').addEventListener('click', function () { var lb = document.getElementById('acLogBtn'); if (lb) lb.hidden = !window.__mobLog; var lsb = document.getElementById('acLsBtn'); if (lsb) lsb.hidden = true; });
      document.getElementById('acLsBtn').addEventListener('click', function () { menu.hidden = true; if (window.__mobLs) window.__mobLs(); });
      document.getElementById('acLogBtn').addEventListener('click', function () { menu.hidden = true; if (window.__mobLog) window.__mobLog(); });
      document.getElementById('acPwBtn').addEventListener('click', function () { menu.hidden = true; pwDialog(); });
      document.getElementById('acOut').addEventListener('click', function () { clearCache(); sb.auth.signOut({ scope: 'local' }).then(function () { location.reload(); }); });
    }
    if (!document.getElementById('acBell')) bellInit(u, st);
    // 강사 데스크탑 출석부: 메뉴 탭·이름·버전 글자 숨기고 톱니바퀴는 머리줄 오른쪽 끝, 버전은 톱니 메뉴 맨 아래
    if (st.role !== 'owner' && /attendance\.html/.test(location.pathname)) { document.documentElement.classList.add('tdesk'); if (!window.__tdy) window.__tdy = setInterval(function () { var t = document.querySelector('.tav'); if (!t) return; var r = t.getBoundingClientRect(); if (r.height) { document.documentElement.style.setProperty('--tdy', Math.round(r.top + r.height / 2 - 13) + 'px'); var bx = t.parentNode.getBoundingClientRect(); if (bx.right <= window.innerWidth && window.innerWidth > 760) document.documentElement.style.setProperty('--tdx', Math.max(8, Math.round(window.innerWidth - bx.right + 12)) + 'px'); else document.documentElement.style.removeProperty('--tdx'); } }, 400); }
    try { var av = document.querySelector('.appver'); document.getElementById('acVer').textContent = av ? av.textContent : ''; } catch (e) {}
    document.getElementById('acUserName').innerHTML = '<b style="font-weight: 600">' + st.name + '</b> ' + (st.title || '');
    try { document.documentElement.style.setProperty('--acw', (u.offsetWidth + 16) + 'px'); } catch (e) {}   // 버전 글자(.appver)가 로그인 이름 왼쪽에 오게
  }

  // 변동 알림(관리자만): cellLog EV(출석부 이름 옆 주황 점과 같은 기록, 7일 안, 내가 한 것 빼고) → 종 아이콘, 새 것이 있으면 반짝, 열면 꺼짐('academy.bellSeen', 이 브라우저)
  // 백업 알림 (직명 '행정'만, 원장은 빼고): 2027-01-04부터 2주마다 월요일 낮 12시, 다음 알림 때까지 남음. 누르면 설정 › 백업. 저장 없이 날짜로만 계산
  function bellBackup(me, own) {
    if (!own) return []; var E = []; try { E = JSON.parse(localStorage.getItem('academy.employees') || '[]') || []; } catch (e) {}
    var x = E.filter(function (e) { return e && e.name === me; })[0], T = x ? (x.titles && x.titles.length ? x.titles : [x.role]) : [];
    if (T.indexOf('행정') < 0 || T.indexOf('원장') >= 0) return [];
    var now = Date.now(), a0 = Date.parse('2027-01-04T12:00:00+09:00'), step = 14 * 86400000, L = [], done = 0;
    try { done = Date.parse(localStorage.getItem('academy.lastBackup') || '') || 0; } catch (e) {}
    if (now >= a0) L.push({ at: a0 + Math.floor((now - a0) / step) * step, b: '2주마다 월요일에 알려 드려요.' });
    var t0 = Date.parse('2026-12-29T21:00:00+09:00'); if (now >= t0 && now < t0 + 3 * 86400000) L.push({ at: t0, b: '알림이 잘 오는지 확인하는 시험 알림이에요.', test: 1 });
    return L.map(function (e) { return { k: 'BK', at: e.at, bk: 1, ok: done >= e.at, name: (e.test ? '[시험] ' : '') + '백업 파일을 받아 주세요', b: e.b, who: '', tab: '' }; });
  }
  function bellList(me, own) { return bellBackup(me, own).concat(bellEv(me, own)).sort(function (a, b) { return b.at - a.at; }); }
  function bellEv(me, own) {
    var L = []; try { L = JSON.parse(localStorage.getItem('academy.cellLog') || '[]') || []; } catch (e) {}
    var lim = Date.now() - 7 * 86400000;
    return L.filter(function (e) { if (!e || e.k !== 'EV' || !(e.at >= lim) || !e.name || (own && e.a === 'copy')) return false; var b = String(e.b || ''); if (b === '원생 삭제' || (b.indexOf('원생 정보 수정') === 0 && b.indexOf(' 변경 (') < 0)) return false; if (!own && String(e.tab || '').replace(' 원장님', '') !== me) return true; return true; }).filter(function (e) { return own || String(e.tab || '').replace(' 원장님', '') === me; })
      .map(function (e) { var b = String(e.b || ''), m = /^(수업 변경(?: 고침)?) \(([^)]*)\) 수업 (.+?) → (.+?)( · (.*))?$/.exec(b); if (!m || m[3] !== m[4]) return e; var c = Object.assign({}, e); c.b = m[6] ? m[6] + ' (' + m[2] + ')' : ''; return c; })
      .filter(function (e) { return e.b; })
      .sort(function (a, b) { return b.at - a.at; }).slice(0, 60);
  }
  function bellInit(u, st) {
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var me = String(st.name || '');
    var b = el('<button type="button" id="acBell" aria-label="변동 알림" title="변동 알림"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg><i id="acBellN" hidden></i></button>');
    var pn = el('<div id="acBellBox" aria-label="변동 알림" hidden></div>');
    var g = document.getElementById('acGear'); u.insertBefore(b, g); u.appendChild(pn);
    // 열려 있을 때만 role=dialog (숨어 있는데 '열린 창'으로 세면 되돌리기·휴대폰 뒤로 버튼·저절로 새 버전 받기가 막힘)
    new MutationObserver(function () { if (pn.hidden) pn.removeAttribute('role'); else pn.setAttribute('role', 'dialog'); }).observe(pn, { attributes: true, attributeFilter: ['hidden'] });
    var bsR = function () { try { var o = JSON.parse(localStorage.getItem('academy.bellSeen') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (x) { return {}; } };
    var seen = function () { return +(bsR()[me] || 0); };
    var mine = function (e) { return String(e.who || '').split(' · ')[0] === me; };
    var upd = function () { var n = !A.logReady ? 0 : bellList(me, st.role === 'owner').filter(function (e) { return e.at > seen() && !mine(e); }).length, c = document.getElementById('acBellN'); b.classList.toggle('on', n > 0); c.hidden = !n; c.textContent = n > 99 ? '99+' : n; };
    var tcol = function (n) { n = String(n || '').replace(' 원장님', ''); var E = [], J = []; try { E = JSON.parse(localStorage.getItem('academy.employees') || '[]') || []; J = JSON.parse(localStorage.getItem('academy.subjects') || '[]') || []; } catch (x) {}
      var e = E.find(function (x) { return x && x.name === n; }); if (!e) return ['#EEF1F0', '#5E6873']; var c = String(e.color || '').split('|'); if (/^#[0-9A-Fa-f]{6}$/.test(c[0]) && /^#[0-9A-Fa-f]{6}$/.test(c[1] || '')) return c;
      if ((Array.isArray(e.titles) && e.titles.length ? e.titles : [e.role]).indexOf('원장') >= 0) return ['#F3E6C4', '#7A5C12'];
      var sj = J.find(function (x) { return x && x.name === (e.subjects || [])[0]; }); return sj && sj.bg ? [sj.bg, sj.fg || '#3A4450'] : ['#EEF1F0', '#5E6873']; };
    var draw = function () {
      var L = bellList(me, st.role === 'owner'), sv = seen(), day = '';
      var nn = L.filter(function (e) { return e.at > sv && !mine(e); }).length;
      var h = '<div class="bh"><span class="bic"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg></span><b>변동 알림</b>' + (nn ? '<span class="bn">새 ' + nn + '</span>' : '') + '<span>최근 7일</span><button type="button" class="bx" aria-label="닫기">×</button></div><div class="bl">';
      if (!L.length) h += '<div class="be">새 변동이 없어요.</div>';
      var stkU = function (n) { var v; try { (JSON.parse(localStorage.getItem('academy.lessonChanges') || '[]') || []).forEach(function (c) { if (c && c.name === n && !(+c.line > 1) && c.stick !== undefined) v = !!c.stick; }); } catch (x) {} if (v !== undefined) return v; var r0 = ((A.data && A.data.students) || []).find(function (x) { return x && x.name === n; }); return !!(r0 && r0.extra && r0.extra.stickBox); };
      var stk = function (e) { var b = String(e.b || ''); if (b.indexOf('드럼스틱') >= 0) return b.indexOf('안 함') >= 0 ? '보관함 사용 끝' : '보관함 새로 사용'; if (/^신규 등록/.test(b) && stkU(e.name)) return '보관함 새 사용자'; if (/^퇴원 처리/.test(b) && stkU(e.name)) return '보관함 사용자 퇴원'; return ''; };
      L.forEach(function (e) { var d = new Date(e.at), sk = e.bk ? '' : stk(e), dk = (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; if (dk !== day) { day = dk; h += '<div class="bd">' + dk + '</div>'; }
        var tn = String(e.tab || '').replace(' 원장님', ''), tc = tn ? tcol(tn) : ['#E6F6F6', '#007E82'];
        h += '<div class="bi' + (e.at > sv && !mine(e) ? ' nw' : '') + (sk ? ' stk' : '') + '" style="--tb:' + tc[0] + ';--tf:' + tc[1] + (e.bk && !e.ok ? ';padding-bottom:24px' : '') + '" role="button" title="' + (e.bk ? '설정 › 백업으로' : '출석부에서 보기') + '" data-g="' + esc(JSON.stringify(e.bk ? { bk: 1 } : { t: e.tab || '', y: e.ym || '', n: e.name || '' })) + '"><div class="bt">' + '<span class="btab"><i></i>' + (e.bk ? '백업' : tn ? esc(tn) + ' 탭' : '수강생대장') + '</span>' + '<span>' + (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes() + '</span></div><div class="bn2"><b>' + esc(e.name) + '</b></div><div class="bb">' + esc(e.b) + '</div><div class="bw">' + esc(e.who || '') + '</div>' + (sk ? '<button type="button" class="bstk" data-stk="1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>' + sk + ' · 보관함 다시 인쇄 ›</button>' : '') + (e.bk ? (e.ok ? '<div class="bw">백업을 받았어요 ✓</div>' : '<button type="button" class="bstk" style="background:#00A6AB">설정 › 백업으로 가기 ›</button>') : '') + '</div>'; });
      pn.innerHTML = h + '</div>';
    };
    b.addEventListener('click', function (e) { e.stopPropagation(); var m = document.getElementById('acMenu'); if (m) m.hidden = true; if (pn.hidden) { var mb = document.documentElement.classList.contains('mob') || window.innerWidth <= 760; pn.classList.toggle('mbx', mb); (mb ? document.body : u).appendChild(pn); draw(); pn.hidden = false; try { var o = bsR(); o[me] = Date.now(); localStorage.setItem('academy.bellSeen', JSON.stringify(o)); } catch (x) {} upd(); } else pn.hidden = true; });
    pn.addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('.bx')) { pn.hidden = true; return; } if (e.target.closest('[data-stk]')) { pn.hidden = true; location.href = 'settings.html#stick'; return; } var gi = e.target.closest('[data-g]'); if (!gi) return; var g = {}; try { g = JSON.parse(gi.getAttribute('data-g')) || {}; } catch (x) {} pn.hidden = true; if (g.bk) { location.href = 'settings.html#backup'; return; } if (!g.t) { location.href = 'students.html' + (g.n ? '?sgo=' + encodeURIComponent(g.n) : ''); return; } if (window.__bellGo) window.__bellGo(g); else location.href = 'attendance.html?bgo=' + encodeURIComponent(JSON.stringify(g)); });
    document.addEventListener('mousedown', function (e) { if (!pn.hidden && !u.contains(e.target) && !pn.contains(e.target)) pn.hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pn.hidden) pn.hidden = true; });
    window.addEventListener('storage', function (e) { if (e.key === 'academy.cellLog' || e.key === 'academy.bellSeen') upd(); });
    upd(); setInterval(upd, 5000);
  }

  // quiet: 페이지를 옮길 때처럼 저장해 둔 데이터로 이미 화면을 보여 준 경우, 가리지 않고 뒤에서 새로 불러온다
  function check(quiet) {
    return sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session;
      if (!s) { clearCache(); loading(false); showLogin(); return null; }
      // 행정 직원 = 원장님과 같은 권한 (017 SQL is_owner가 참이면 원장님처럼)
      return Promise.all([sb.from('staff').select('*').eq('id', s.user.id).maybeSingle(), sb.rpc('is_owner').then(function (o) { return o; }, function () { return {}; })]).then(function (rr) {
        var q = rr[0], o = rr[1] || {};
        if (q.data && q.data.role !== 'owner' && o.data === true) { q.data.realRole = q.data.role; q.data.role = 'owner'; }
        if (q.error) {   // 인터넷이 잠깐 안 됨 → 로그아웃하지 않고 다시 해 봄
          if (A.data) { toast('인터넷 연결을 확인해 주세요. 이어지면 저절로 새로 불러옵니다'); setTimeout(function () { check(true); }, 8000); return null; }
          loading(false); showLogin('인터넷 연결을 확인하고 새로고침해 주세요.'); return null;
        }
        if (!q.data || !q.data.active) { clearCache(); sb.auth.signOut({ scope: 'local' }); loading(false); showLogin('직원 명단에 등록되지 않은 계정입니다. 원장님께 등록을 요청하세요.'); return null; }
        A.staff = q.data; A.ready = true;
        showUser(q.data);
        if (!quiet) loading(true);
        return A.load().then(function () {
          if (!quiet) { loading(false); hideLogin(); }
          rerender();
          document.dispatchEvent(new CustomEvent('academy:login', { detail: q.data }));
          return q.data;
        }, function (e) { console.warn(e); if (A.data) { toast('새 내용을 불러오지 못했습니다. 잠시 뒤 다시 해 봅니다'); setTimeout(function () { check(true); }, 8000); return null; } loading(false); showLogin('데이터를 불러오지 못했습니다. 새로고침해 주세요.'); });
      });
    });
  }
  // 두 과목 원생: 과목 2부터(lines)·과목 1 종료일(mainEnd)은 students 표에 칸이 없어 app_settings 'stuLines' {등록번호: {lines, mainEnd}}에 둠
  function applyLines() { var L = {}; try { L = JSON.parse(localStorage.getItem('academy.stuLines') || '{}') || {}; } catch (e) {} if (!A.data || !Array.isArray(A.data.students)) return;
    A.data.students.forEach(function (s) { var v = L[s.id]; if (!s) return; s.extra = Object.assign({}, s.extra); if (v && Array.isArray(v.lines) && v.lines.length) { s.extra.lines = v.lines; s.extra.mainEnd = v.mainEnd || ''; } else { delete s.extra.lines; delete s.extra.mainEnd; } }); }
  function linesPut(reg, ex) { if (!ex || !('lines' in ex)) return; var L = {}; try { L = JSON.parse(localStorage.getItem('academy.stuLines') || '{}') || {}; } catch (e) {} var v = (ex.lines || []).length ? { lines: ex.lines, mainEnd: ex.mainEnd || '' } : undefined;
    if (JSON.stringify(L[reg]) === JSON.stringify(v)) return; if (v) L[reg] = v; else delete L[reg]; localStorage.setItem('academy.stuLines', JSON.stringify(L)); }
  // ── 수강과목 이름을 바꾸면 ── 원생 교습과목·추가 과목·수업 변경·체험에는 과목 '이름'이 적혀 있으므로, 이름표('academy.subjAlias' {예전: 새 이름} / app_settings 'subjAlias')로
  // 불러올 때마다 새 이름으로 읽는다. 지금 과목 목록에 있는 이름은 그대로(예전 이름으로 되돌려도 됨)
  function partFix() { var M = jsv(localStorage.getItem('academy.subjAlias'), {}), live = {}; jsv(localStorage.getItem('academy.subjects'), []).forEach(function (s) { if (s) live[s.name] = 1; });
    return !Object.keys(M).length ? null : function (p) { var n = 0; while (p && !live[p] && M[p] && M[p] !== p && n++ < 30) p = M[p]; return p; }; }
  A.partNow = function (p) { var f = partFix(); return f ? f(p) : p; };
  function applyParts() {
    var f = partFix(); if (!f) return;
    var ln = function (L) { (L || []).forEach(function (x) { if (x && x.part) x.part = f(x.part); }); };
    if (A.data) (A.data.students || []).forEach(function (s) { if (!s) return; if (s.part) s.part = f(s.part); ln((s.extra || {}).lines); });
    [['academy.lessonChanges', [], function (L) { ln(L); L.forEach(function (e) { if (e && e.prev && e.prev.part) e.prev.part = f(e.prev.part); }); }], ['academy.trials', [], function (L) { L.forEach(function (t) { if (t && t.subject) t.subject = f(t.subject); }); }],
      ['academy.stuLines', {}, function (o) { Object.keys(o).forEach(function (k) { ln((o[k] || {}).lines); }); }]].forEach(function (z) { var v = localStorage.getItem(z[0]); if (!v) return; var x = jsv(v, z[1]); z[2](x); var n = JSON.stringify(x); if (n !== v) rawSet(z[0], n); });
  }
  A.renamePart = function (a, b) { var M = jsv(localStorage.getItem('academy.subjAlias'), {}); M[a] = b; localStorage.setItem('academy.subjAlias', JSON.stringify(M)); applyParts(); try { rawSet('academy.cache', JSON.stringify({ staff: A.staff, data: A.data })); } catch (e) {} tellData(); };
  // 이 직원 이름으로 이어진 것: { n: 원생 수, any: 원생·출결·일지·체험·마감이 하나라도 있음 } — 있으면 이름을 못 바꿈 (모두 이름으로 이어져 있어 그 선생님 출석부가 비어 보임)
  A.staffUse = function (name) {
    var who = {}, any = false, hit = function (t) { return !!t && t === name; };
    ((A.data && A.data.students) || []).forEach(function (s) { if (hit(s.teacher) || ((s.extra || {}).lines || []).some(function (L) { return L && hit(L.teacher); })) who[s.name] = 1; });
    jsv(localStorage.getItem('academy.lessonChanges'), []).forEach(function (e) { if (e && (hit(e.teacher) || hit((e.prev || {}).teacher))) who[e.name] = 1; });
    any = jsv(localStorage.getItem('academy.trials'), []).some(function (t) { return t && hit(t.teacher); }) || Object.keys(jsv(localStorage.getItem('academy.attMemo'), {})).indexOf(name) >= 0 ||
      ['academy.classLog', 'academy.workLog', 'academy.workMemo'].some(function (k) { return Object.keys(jsv(localStorage.getItem(k), {})).some(function (y) { return y.indexOf(name + '@') === 0; }); }) ||
      Object.keys(jsv(localStorage.getItem('academy.monthClose'), {})).some(function (k) { return k.split('|').pop() === name; }) ||
      new RegExp('"by\\d+":' + JSON.stringify(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(localStorage.getItem('academy.attCells') || '');
    var n = Object.keys(who).length; return { n: n, any: any || n > 0 };
  };
  // ── 저절로 다시 그리기는 입력을 방해하지 않게 (모든 페이지 공통) ──
  // 서버에서 새로 불러옴 · 다른 창·기기가 저장함 → 화면 전체를 다시 그리는데, 글자를 치는 중이거나 치다 만 창이 열려 있으면 그리기만 미뤘다가 끝나면 그린다
  // (치던 글자·커서가 사라지지 않게). 사용자가 직접 누른 동작은 그대로 바로 그린다. 칸의 처음 값(__v0·__c0)은 fx.js가 그릴 때마다 적어 둠.
  var auto = 0, late = false, keyAt = 0, composing = false;
  function quietly(fn) { auto++; try { fn(); } finally { auto--; } }
  function tellData() { quietly(function () { document.dispatchEvent(new CustomEvent('academy:data')); }); }
  function rerender() { quietly(function () { try { if (typeof comp !== 'undefined' && comp && comp.setState) comp.setState({}); } catch (e) {} }); }
  function isText(e) { return !!e && (e.tagName === 'TEXTAREA' || !!e.isContentEditable || (e.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|reset|file|color|range|hidden)$/.test(e.type || ''))); }
  function dirty(e) { if (/^(checkbox|radio)$/.test(e.type || '')) return e.__c0 !== undefined && e.checked !== e.__c0; var v0 = e.__v0 !== undefined ? e.__v0 : e.defaultValue; return v0 !== undefined && e.value !== v0; }
  A.holding = function () {
    if (window !== window.top) return false; if (composing) return true;
    var a = document.activeElement; if (isText(a) && !a.readOnly && (Date.now() - keyAt < 180000 || (!a.isContentEditable && dirty(a)))) return true;
    return [].some.call(document.querySelectorAll('[role="dialog"]:not([hidden])'), function (d) { return [].some.call(d.querySelectorAll('input,textarea,select'), dirty); });
  };
  ['keydown', 'input', 'focusin', 'pointerdown'].forEach(function (t) { document.addEventListener(t, function (e) { if (isText(e.target)) keyAt = Date.now(); }, true); });
  document.addEventListener('compositionstart', function () { composing = true; }, true); document.addEventListener('compositionend', function () { composing = false; keyAt = Date.now(); }, true);
  // 다른 창이 저장했다는 알림(storage)으로 그리는 것도 모두 '저절로 다시 그리기'
  var addL = window.addEventListener;
  window.addEventListener = function (t, f, o) { return t === 'storage' && typeof f === 'function' ? addL.call(window, t, function (e) { quietly(function () { f.call(window, e); }); }, o) : addL.apply(this === undefined ? window : this, arguments); };
  function guardDraw() {
    if (typeof comp === 'undefined' || !comp || !comp.setState || comp.__gd) return; comp.__gd = 1;
    var draw = comp.setState;
    comp.setState = function (p) {
      if (auto && A.holding()) { comp.state = Object.assign({}, comp.state, p); late = true; return; }
      var run = function () { draw.call(comp, p); };
      if (comp.autoDraw && (auto || late)) { late = false; comp.autoDraw(run); } else { late = false; run(); }
    };
  }
  document.addEventListener('DOMContentLoaded', guardDraw);
  setInterval(function () { if (late && !A.holding()) { late = false; rerender(); } }, 500);
  function clearCache() { try { localStorage.removeItem('academy.cache'); } catch (e) {} }
  A.check = check;


  // =====================================================================
  // 데이터: Supabase 표 ↔ 화면이 쓰는 모양
  //  - 원생: students + student_terms(처음 값) → 수강생대장 원생 목록
  //  - 날짜별 변경: 수업 정보 → 'academy.lessonChanges'(출석부와 같이 씀), 수강료·현금영수증 → 수강생대장 hist
  //  - 휴원·퇴원·복귀 → 'academy.statusChanges'
  //  - 변경 기록 → activity_log
  // 화면이 localStorage에 쓰면 여기서 받아 Supabase에도 저장한다.
  // =====================================================================
  var LONG = { '월': '월요일', '화': '화요일', '수': '수요일', '목': '목요일', '금': '금요일', '토': '토요일', 'R': '변동' };
  var SHORT = { '월요일': '월', '화요일': '화', '수요일': '수', '목요일': '목', '금요일': '금', '토요일': '토', '변동': 'R' };
  var origSet = Storage.prototype.setItem;
  // 브라우저 저장 공간(약 5MB)이 차면 setItem이 실패해 뒤따르는 서버 저장까지 멈춤 → 줄여도 되는 칸(변경 기록·화면 캐시)을 줄이고 다시 씀
  function quotaErr(e) { return !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014 || /quota/i.test(e.message || '')); }
  function trimKey(k, n) { try { var L = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(L) && L.length > n) origSet.call(localStorage, k, JSON.stringify(L.slice(-n))); } catch (e) {} }
  var fullWarned = 0;
  function safeSet(store, k, v) {
    try { origSet.call(store, k, v); return true; } catch (e) {
      if (!quotaErr(e)) throw e;
      try { if (k !== 'academy.cache') localStorage.removeItem('academy.cache'); } catch (x) {}
      if (k !== 'academy.cellLog') trimKey('academy.cellLog', 1000);
      if (k !== 'academy.changeLog') trimKey('academy.changeLog', 500);
      try { origSet.call(store, k, v); return true; } catch (e2) {
        if ((k === 'academy.cellLog' || k === 'academy.changeLog')) { try { var L = JSON.parse(v || '[]'); origSet.call(store, k, JSON.stringify(L.slice(-500))); return true; } catch (e3) {} }
        if (Date.now() - fullWarned > 60000) { fullWarned = Date.now(); try { toast('브라우저 저장 공간이 가득 찼습니다. 입력은 서버에 저장됩니다 — 새로고침해 주세요'); } catch (x) {} }
        console.warn('localStorage 가득 참', k);
        return false;
      }
    }
  }
  function rawSet(k, v) { safeSet(localStorage, k, v); }
  // 여러 기기(컴퓨터·휴대폰)에서 같은 설정을 고칠 때 서로 덮지 않게: 이 기기에서 바뀐 항목만 서버 최신 값에 얹어 저장 (설정마다 차례대로)
  var MERGE_KEYS = { 'academy.stuLines': 1, 'academy.payNotice': 1, 'academy.monthClose': 1, 'academy.sibFrom': 1, 'academy.noticeNew': 1 }, mergeQ = {};
  function mergeSet(key, oldStr, newStr, what) {
    var o, n; try { o = JSON.parse(oldStr || '{}') || {}; n = JSON.parse(newStr || '{}') || {}; } catch (e) { return; }
    var ch = {}, any = false; Object.keys(Object.assign({}, o, n)).forEach(function (x) { if (JSON.stringify(o[x]) !== JSON.stringify(n[x])) { ch[x] = n[x] === undefined ? null : n[x]; any = true; } });
    if (!any) return;
    mergePush(key, ch, what);
  }
  // ── 서버의 한 줄을 '읽고 → 고치고 → 그 사이 아무도 안 바꿨을 때만 쓰기' ──
  // 그 사이 다른 기기가 바꿨으면(updated_at이 다름) 다시 읽어 고침 → 여러 기기가 동시에 저장해도 서로 안 덮음 (출결·체험·설정·장부 공통)
  // where = {칸: 값}, col = 내용 칸, make(지금 서버 내용) = 새 내용 (undefined = 안 씀, null = 줄 지움). 돌려줌 = {} 또는 {error}
  function casRow(table, where, col, make, n) {
    n = n || 0; var ks = Object.keys(where), on = function (q) { ks.forEach(function (k) { q = q.eq(k, where[k]); }); return q; };
    return Promise.resolve(on(sb.from(table).select(col + ',updated_at')).maybeSingle()).then(function (r) {
      if (r && r.error) return r;
      var row = r && r.data, nv = make(row && row[col] != null ? JSON.parse(JSON.stringify(row[col])) : undefined);
      if (nv === undefined || (nv === null && !row)) return {};
      var v = { updated_by: A.staff.id, updated_at: new Date().toISOString().replace('Z', ('00' + Math.floor(Math.random() * 1000)).slice(-3) + 'Z') }; v[col] = nv;
      var again = function () { return n >= 15 ? { error: { message: '다른 기기와 동시에 저장하는 중입니다' } } : new Promise(function (ok) { setTimeout(ok, 30 + Math.random() * 150); }).then(function () { return casRow(table, where, col, make, n + 1); }); };
      if (!row) return Promise.resolve(sb.from(table).insert(Object.assign({}, where, v))).then(function (x) { return x && x.error ? (x.error.code === '23505' ? again() : x) : {}; });
      return Promise.resolve(on(nv === null ? sb.from(table).delete() : sb.from(table).update(v)).eq('updated_at', row.updated_at).select(ks[0])).then(function (x) { return x && x.error ? x : x && x.data && x.data.length ? {} : again(); });
    });
  }
  var mergePend = {};
  function mergePush(key, ch, what) {
    var fail = function () { mergePend[key] = { ch: Object.assign({}, (mergePend[key] || {}).ch, ch), what: what }; unsentAdd('mg', key, function () {}); };
    mergeQ[key] = (mergeQ[key] || Promise.resolve()).then(function () {
      return casRow('app_settings', { key: key }, 'value', function (cur) {
        cur = cur && typeof cur === 'object' && !Array.isArray(cur) ? cur : {};
        Object.keys(ch).forEach(function (x) { if (ch[x] === null) delete cur[x]; else cur[x] = ch[x]; }); return cur;
      }).then(function (r) { report(r, what); if (r && r.error) fail(); else unsentDel('mg', key); });
    }).catch(function (e) { console.warn(what, e); fail(); });
  }
  function resendMerges() { Object.keys(mergePend).forEach(function (key) { var p = mergePend[key]; delete mergePend[key]; mergePush(key, p.ch, p.what); }); }
  function ymdToShort(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? m[1].slice(2) + '.' + m[2] + '.' + m[3] : ''; }
  function anyToYmd(v) { var m = /^(\d{2,4})[.\-](\d{1,2})[.\-](\d{1,2})$/.exec(String(v || '').trim()); if (!m) return null; var y = m[1].length === 2 ? '20' + m[1] : m[1]; return y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2); }
  function msOf(t) { var n = Date.parse(t); return isNaN(n) ? 0 : n; }
  // 수업 정보(출석부 모양: days ['월'], times {'월':'15:30'}) → 수강생대장 모양
  function lessonToPatch(v) {
    v = v || {};
    var days = (v.days || []).map(function (d) { return LONG[d]; }).filter(Boolean);
    var times = {};
    Object.keys(v.times || {}).forEach(function (d) { var m = /^(\d{1,2}):(\d{2})$/.exec(v.times[d]); if (m && LONG[d]) times[LONG[d]] = ((+m[1] % 12) || 12) + ':' + m[2]; });
    var p = { day: days.length ? days.map(function (x) { return x === '변동' ? (days.length > 1 ? 'R' : '변동') : (days.length > 1 ? x[0] : x); }).join('·') : '변동', days: days.length ? days : ['변동'], extra: { times: times } };
    if (v.stick !== undefined) p.extra.stickBox = !!v.stick;
    if (v.teacher) p.teacher = v.teacher;
    if (v.part) p.part = v.part;
    return p;
  }
  function mergeRec(a, p) {
    var o = Object.assign({}, a, p);
    if (a.extra || p.extra) o.extra = Object.assign({}, a.extra, p.extra);
    if (a.flags || p.flags) o.flags = Object.assign({}, a.flags, p.flags);
    return o;
  }

  // 불러오기. ① 겹쳐서 여러 번 부르면 마지막에 시작한 것만 씀 ② 불러오는 동안 이 브라우저에서 저장한 것이 있으면 옛 내용일 수 있어 처음부터 다시(최대 6번)
  // ③ 출결·수납·일지·체험은 서버 내용 위에 '보낼 편지함'(아직 안 들어갔거나 불러오는 사이에 들어간 것)을 얹음 → 방금 찍은 출결이 사라지지 않음
  var loadSeq = 0, loadP = null;
  A.load = function () { var my = ++loadSeq; return (loadP = loadTry(my, 0)); };
  function loadTry(my, n) {
    var t0 = Date.now();
    var old = function () { return my !== loadSeq; };
    var redo = function () { return new Promise(function (r) { setTimeout(r, 1200); }).then(function () { return old() ? loadP : loadTry(my, n + 1); }); };
    return Promise.all([
      fetchAll(function () { return sb.from('students').select('*').order('reg_no').order('id'); }),
      // 저장한 순서(id)로: 원생마다 처음 것이 등록 때 정보, 그 뒤가 변경 (적용 날짜가 등록일보다 앞선 변경도 변경으로 읽음)
      fetchAll(function () { return sb.from('student_terms').select('*').order('id'); }),
      fetchAll(function () { return sb.from('status_changes').select('*').order('id'); }),
      fetchAll(function () { return sb.from('activity_log').select('*').order('at').order('id'); })
    ]).then(function (rs) {
      rs.forEach(function (r) { if (r.error) throw r.error; });
      if (old()) return loadP;
      if (n < 6 && wroteSince(t0)) return redo();
      var studs = rs[0].data, terms = rs[1].data, stats = rs[2].data, logs = rs[3].data;
      var byId = {}, byName = {}, list = [], hist = {}, shared = [], log = {};
      studs.forEach(function (s) { byId[s.id] = s; byName[s.name] = s; });
      var firsts = {};
      terms.forEach(function (t) {
        var s = byId[t.student_id]; if (!s) return;
        var k = t.student_id + '|' + t.section;
        if (!firsts[k]) { firsts[k] = t; return; }
        var prev = firsts[k + '|last'] || firsts[k];
        firsts[k + '|last'] = t;
        if (t.section === 'lesson') {
          var v = Object.assign({}, t.value); var pv = v._prev; delete v._prev;
          shared.push(Object.assign({ id: 'T' + t.id, at: msOf(t.created_at), name: s.name, from: t.from_date }, v, { prev: pv || prev.value }));
        } else {
          (hist[s.reg_no] = hist[s.reg_no] || []).push({ hid: 'T' + t.id, sec: t.section, from: t.from_date, prev: prev.value, patch: t.value });
        }
      });
      studs.forEach(function (s) {
        var r = { id: s.reg_no, dbId: s.id, name: s.name, guardian: s.guardian || '', phone: s.phone || '', gphone: s.gphone || '', age: s.age_group || '', join: ymdToShort(s.join_date), leave: '', memo: '', note: s.memo || '', rest: '', status: 'act', restReason: '', leaveReason: '', backDate: '', flags: {}, extra: { birth: s.birth || '', addr: s.addr || '', gender: s.gender || '' } };
        var l = firsts[s.id + '|lesson'], fe = firsts[s.id + '|fee'], ca = firsts[s.id + '|cash'];
        if (l) r = mergeRec(r, lessonToPatch(l.value));
        if (fe) r = mergeRec(r, fe.value);
        if (ca) r = mergeRec(r, ca.value);
        var cnt = (r.extra || {}).count || 4;
        r.flags = Object.assign({}, r.flags, cnt >= 12 ? { t12: 1 } : cnt > 4 ? { t8: 1 } : {});
        if (!r.days) { r.days = ['변동']; r.day = '변동'; }
        list.push(r);
      });
      var status = stats.map(function (e) { var s = byId[e.student_id]; return s ? { id: 'S' + e.id, at: msOf(e.created_at), name: s.name, kind: e.kind, date: e.date, reason: e.reason || '', ticket: e.ticket || '' } : null; }).filter(Boolean);
      logs.forEach(function (g) { var s = byId[g.student_id]; if (!s || !g.detail) return; (log[s.reg_no] = log[s.reg_no] || []).push(Object.assign({ at: msOf(g.at) }, g.detail)); });
      A.data = { students: list, byId: byId, byName: byName, hist: hist, log: log };
      applyLines();
      // 아직 서버에 못 보낸 이 화면의 기록은 다시 불러와도 남김 (다음에 다시 보냄)
      [['shared', shared], ['status', status]].forEach(function (z) { Object.keys(listPend[z[0]]).forEach(function (id) { if (!z[1].some(function (e) { return e.id === id; })) z[1].push(listPend[z[0]][id]); }); });
      rawSet('academy.lessonChanges', JSON.stringify(shared));
      rawSet('academy.statusChanges', JSON.stringify(status));
      applyParts();
      // 학원 공통 설정 (메뉴 탭 등). 표(app_settings)가 아직 없으면 이 브라우저 설정을 그대로 쓴다
      return Promise.all([
        sb.from('app_settings').select('key,value'),
        sb.from('employees').select('*').order('seq'),
        sb.from('subjects').select('*').order('sort'),
        fetchAll(function () { return sb.from('attendance_cells').select('student_id,ym,cells').order('student_id').order('ym'); }),
        fetchAll(function () { return sb.from('payments').select('*').order('id'); }),
        fetchAll(function () { return sb.from('ticket_plans').select('student_id,plan_date').order('student_id'); }),
        fetchAll(function () { return sb.from('cell_log').select('local_id,at,who,tab,ym,rid,name,k,a,b').order('at', { ascending: false }).order('id', { ascending: false }); }, 4000),
        fetchAll(function () { return sb.from('trials').select('id,data').order('id'); }),
        fetchAll(function () { return sb.from('log_notes').select('kind,ym,k1,k2,body').order('kind').order('ym').order('k1').order('k2'); })
      ]).then(function (qs) {
        if (old()) return loadP;
        if (n < 6 && wroteSince(t0)) return redo();
        // 출석부 변경 기록 (009 SQL). 표가 없으면 이 브라우저에만 남김
        if (!qs[6].error) {
          A.clogReady = true;
          var cl = (qs[6].data || []).slice().reverse().map(function (r) { return { id: r.local_id, at: Date.parse(r.at), who: r.who, tab: r.tab, ym: r.ym, rid: r.rid, name: r.name, k: r.k, a: r.a || '', b: r.b || '' }; });
          known.clog = {}; cl.forEach(function (e) { known.clog[e.id] = 1; });
          // 불러오는 사이에(또는 불러오기 전에) 이 브라우저에서 남긴 줄은 그대로 두고, 아직 안 보낸 것이면 보냄
          var clMine = []; try { clMine = (JSON.parse(localStorage.getItem('academy.cellLog') || '[]') || []).filter(function (e) { return e && e.id && !known.clog[e.id] && Date.now() - e.at < 600000; }); } catch (x) {}
          cl = cl.concat(clMine); rawSet('academy.cellLog', JSON.stringify(cl)); if (clMine.length && window === window.top) syncClog(clMine);
        }
        // 출석부 저장 (008 SQL). 출결 칸은 'academy.attCells' = { '2026-11': { 'D원생번호': 칸 내용 } }
        A.attTried = true;
        if (!qs[3].error) {
          A.attReady = true;
          var ac = {}; (qs[3].data || []).forEach(function (r) { if (byId[r.student_id]) (ac[r.ym] = ac[r.ym] || {})['D' + r.student_id] = r.cells; });
          overCells(ac, t0, byId);   // 이 기기에서 방금 넣은 칸을 얹음
          rawSet('academy.attCells', JSON.stringify(ac));
        }
        if (!qs[4].error && qs[4].data && (!qs[4].data.length || 'local_id' in qs[4].data[0])) {
          A.payReady = true;
          var pl = qs[4].data.map(function (r) { var s = byId[r.student_id]; if (!s) return null; return Object.assign({}, r.extra || {}, { id: r.local_id || ('P' + r.id), name: s.name, date: r.date, count: r.count, dur: r.dur, unit: r.unit, total: r.total, cls: r.cls }, r.kind === 'unpaid' ? { kind: 'unpaid' } : {}); }).filter(Boolean);
          pl = overPays(pl, t0, byId);
          rawSet('academy.payments', JSON.stringify(pl));
        }
        // 체험레슨 (010 SQL): 출석부 칸('X'+id)·수납(kind 'trial')을 trials 표 한 줄에 같이 둠
        A.trialTried = true;
        if (qs[7] && !qs[7].error) {
          A.trialReady = true;
          var trL = [], acT = {}, plT = [], trFix = false;
          try { acT = JSON.parse(localStorage.getItem('academy.attCells') || '{}') || {}; plT = JSON.parse(localStorage.getItem('academy.payments') || '[]') || []; } catch (x) {}
          Object.keys(acT).forEach(function (ym) { Object.keys(acT[ym] || {}).forEach(function (k) { if (/^X/.test(k)) delete acT[ym][k]; }); });
          plT = plT.filter(function (p) { return !(p && p.kind === 'trial'); });
          overTrials(qs[7].data || [], t0).forEach(function (r) { var d = r.data || {}; if (!d.info) return; trL.push(d.info);
            Object.keys(d.cells || {}).forEach(function (ym) { (acT[ym] = acT[ym] || {})['X' + d.info.id] = d.cells[ym]; });
            (d.pays || []).forEach(function (p) { plT.push(p);
              // 수납 기록은 있는데 출석부 칸에 ₩ 표시가 빠졌으면 되살림 (저장이 엇갈려 칸만 지워진 경우)
              var m = /^(\d{4}-\d{2})-(\d{2})$/.exec(String(p && p.date || '')); if (!m || p.kind === 'repay' || p.refund) return;
              var dd = +m[2], xk = 'X' + d.info.id, sk = ((acT[m[1]] = acT[m[1]] || {})[xk] = acT[m[1]][xk] || {}), rk = xk + '-T', row = (sk[rk] = (sk[rk] && typeof sk[rk] === 'object') ? sk[rk] : {});
              if (sk[xk] && typeof sk[xk] === 'object' && Object.keys(sk[xk]).every(function (k) { return /^p\d+$/.test(k); })) { delete sk[xk]; trFix = true; }
              Object.keys(sk).forEach(function (k) { if (/^p\d+$/.test(k) && sk[k] === true) { delete sk[k]; trFix = true; } });
              if (!row['p' + dd] && row[dd] !== 'V') { row['p' + dd] = true; trFix = true; } }); });
          var trWas = trFix && window === window.top ? trialData({ 'academy.trials': trL, 'academy.attCells': (function () { var o = {}; (qs[7].data || []).forEach(function (r) { var d = r.data || {}; if (d.info) Object.keys(d.cells || {}).forEach(function (ym) { (o[ym] = o[ym] || {})['X' + d.info.id] = d.cells[ym]; }); }); return o; })(), 'academy.payments': plT }) : null;
          rawSet('academy.trials', JSON.stringify(trL)); rawSet('academy.attCells', JSON.stringify(acT)); rawSet('academy.payments', JSON.stringify(plT));
          if (trWas) triPut(trWas, trialData());
        }
        // 수업일지·업무일지 (011 SQL). 이 브라우저에만 있던 글은 처음 한 번 서버에 올림(서버에 같은 칸이 있으면 서버 글을 씀)
        A.logTried = true;
        if (qs[8] && !qs[8].error) {
          A.logReady = true;
          var srv = {}; (qs[8].data || []).forEach(function (r) { srv[[r.kind, r.ym, r.k1 || '', r.k2 || ''].join('|')] = r.body || ''; });
          var mine = logFlat(), first = !localStorage.getItem('academy.logsUp'), add = {};
          if (first) Object.keys(mine).forEach(function (k) { if (!(k in srv) && mine[k]) { srv[k] = mine[k]; add['log|' + k] = mine[k]; } });
          var srv0 = Object.assign({}, srv), lo = outOver('log|', t0); Object.keys(lo).forEach(function (k) { if (lo[k]) srv[k.slice(4)] = lo[k]; else delete srv[k.slice(4)]; });
          logWrite(srv);
          // 불러오기 전에 확인한 변동 알림(bellSeen) 등 이 기기 값이 더 새로우면 서버로
          var nowF = logFlat(); Object.keys(nowF).forEach(function (k) { if (/^bellseen\|/.test(k) && nowF[k] !== (srv0[k] || '')) add['log|' + k] = nowF[k]; });
          if (window === window.top && Object.keys(add).length) { outPut(add); logFlush(); }
          if (first) rawSet('academy.logsUp', '1');
        }
        if (!qs[5].error) {
          var tp = {}; (qs[5].data || []).forEach(function (r) { var s = byId[r.student_id]; if (s) tp[s.name] = r.plan_date; });
          rawSet('academy.ticketPlans', JSON.stringify(tp));
        }
        var q = qs[0];
        if (!q.error) (q.data || []).forEach(function (r) { if (r.key === 'menu') rawSet('academy.menu', JSON.stringify(r.value)); if (r.key === 'stuLines' && r.value && typeof r.value === 'object') { rawSet('academy.stuLines', JSON.stringify(r.value)); applyLines(); } if (r.key === 'perms') rawSet('academy.perms', JSON.stringify(r.value)); if (r.key === 'stickBox') rawSet('academy.stickBox', JSON.stringify(r.value)); if (r.key === 'cuesheet') rawSet('academy.cuesheet', JSON.stringify(r.value)); if (r.key === 'holNotice') rawSet('academy.holNotice', JSON.stringify(r.value)); if (r.key === 'holNoticeCfg') rawSet('academy.holNoticeCfg', JSON.stringify(r.value)); if (r.key === 'staffLogs') rawSet('academy.staffLogs', JSON.stringify(r.value)); if (r.key === 'staffOrder') rawSet('academy.staffOrder', JSON.stringify(r.value)); if (r.key === 'monthClose') rawSet('academy.monthClose', JSON.stringify(r.value || {})); if (r.key === 'writeOffs') rawSet('academy.writeOffs', JSON.stringify(r.value || [])); if (r.key === 'payNotice') rawSet('academy.payNotice', JSON.stringify(r.value || {})); if (r.key === 'noticeNew' && r.value && typeof r.value === 'object') rawSet('academy.noticeNew', JSON.stringify(r.value)); if (r.key === 'lessonTypes' && Array.isArray(r.value) && r.value.length) rawSet('academy.lessonTypes', JSON.stringify(r.value)); if (r.key === 'ledger' && r.value) rawSet('academy.ledger', JSON.stringify(ledOver(r.value))); if (r.key === 'ledgerItems' && Array.isArray(r.value)) rawSet('academy.ledgerItems', JSON.stringify(ledItemsOver(r.value))); if (r.key === 'holidays' && r.value) rawSet('academy.holidays', JSON.stringify(r.value)); if (r.key === 'siblings' && Array.isArray(r.value)) rawSet('academy.siblings', JSON.stringify(r.value)); if (r.key === 'sibEnds' && Array.isArray(r.value)) rawSet('academy.sibEnds', JSON.stringify(r.value)); if (r.key === 'sibFrom' && r.value && typeof r.value === 'object') rawSet('academy.sibFrom', JSON.stringify(r.value)); }); if (!q.error && !(q.data || []).some(function (r) { return r.key === 'monthClose'; })) rawSet('academy.monthClose', '{}');
        if (!q.error) { var sa = (q.data || []).filter(function (r) { return r.key === 'subjAlias'; })[0]; if (sa && sa.value && typeof sa.value === 'object') rawSet('academy.subjAlias', JSON.stringify(sa.value)); else localStorage.removeItem('academy.subjAlias'); }
        // 형제 기록 한 번 비우기 (v0.119.9, 원장님 요청): 형제 정리 기록·합계 시작일만, 형제 묶음·출석·수납은 그대로. app_settings 'sibReset1' 있으면 다시 안 함
        if (!q.error && A.staff && A.staff.role === 'owner' && !(q.data || []).some(function (r) { return r.key === 'sibReset1'; })) { var nowIso = new Date().toISOString(); rawSet('academy.sibEnds', '[]'); rawSet('academy.sibFrom', '{}'); sb.from('app_settings').upsert([{ key: 'sibEnds', value: [], updated_by: A.staff.id, updated_at: nowIso }, { key: 'sibFrom', value: {}, updated_by: A.staff.id, updated_at: nowIso }, { key: 'sibReset1', value: true, updated_by: A.staff.id, updated_at: nowIso }]).then(function (r) { report(r, '형제 기록 비우기'); }); };
        // 직원명부·수강과목 (표가 아직 없으면 건너뜀)
        if (!qs[1].error) { var em = qs[1].data.map(empFromRow); rawSet('academy.employees', JSON.stringify(em)); }
        if (!qs[2].error) {
          var sj = qs[2].data.map(function (r) { return { id: 'J' + r.id, name: r.name, bg: r.bg, fg: r.fg, sort: r.sort }; });
          if (sj.length) rawSet('academy.subjects', JSON.stringify(sj)); else localStorage.removeItem('academy.subjects');
        }
        applyParts(); applyLines();
        // 탭을 옮기거나 새 창으로 열 때 로그인·불러오기 화면이 번쩍이지 않도록 이 브라우저에 저장 (로그아웃·로그인 만료면 지움)
        try { rawSet('academy.cache', JSON.stringify({ staff: A.staff, data: A.data })); } catch (e) {}
        A.loadedAt = Date.now();
        tellData();
        flushLedger();
        if (window === window.top) outResume();   // 지난번에 못 보낸 것이 남아 있으면 이어서 보냄
      });
    });
  }

  function sidOfName(name) { var s = A.data && A.data.byName[name]; return s ? s.id : null; }
  function sidOfReg(reg) { var r = A.data && A.data.students.find(function (x) { return x.id === reg; }); return r ? r.dbId : null; }
  // Supabase는 한 번에 최대 1000줄(기본 max rows)만 돌려줌 → 끝까지 나눠서 불러옴. make() = 새 쿼리(정렬 포함), cap = 최대 줄 수
  // ---------- 백업 (설정 > 데이터 > 백업, 원장님만) ----------
  // 받기: 서버 표를 모두 읽어 { app, v, at, tables: { 표: [줄] } } 하나로. 불러오기: 015 SQL backup_restore(받은 표를 지우고 그대로 넣음)
  var BK = [['subjects', 'id'], ['employees', 'id'], ['app_settings', 'key'], ['students', 'id'], ['student_terms', 'id'], ['status_changes', 'id'], ['attendance', 'student_id,date'],
    ['attendance_cells', 'student_id,ym'], ['payments', 'id'], ['ticket_plans', 'student_id'], ['activity_log', 'id'], ['cell_log', 'id'], ['change_log', 'id'], ['log_notes', 'kind,ym,k1,k2'], ['trials', 'id']];
  A.backupMake = function () {
    var out = { app: 'hyunmusic-academy', v: 1, at: new Date().toISOString(), by: A.staff && A.staff.name || '', tables: {} };
    return BK.reduce(function (p, b) { return p.then(function () {
      return fetchAll(function () { var q = sb.from(b[0]).select('*'); b[1].split(',').forEach(function (c) { q = q.order(c); }); return q; }).then(function (r) {
        if (r.error) { if (b[0] === 'attendance' || /does not exist|not find/i.test(r.error.message || '')) return; throw r.error; }
        out.tables[b[0]] = r.data || []; }); }); }, Promise.resolve()).then(function () { return out; });
  };
  A.backupRestore = function (bk) {
    if (!bk || !bk.tables) return Promise.reject(new Error('백업 파일이 아닙니다'));
    return sb.from('staff').select('id').then(function (r) {
      var ids = {}; ((r && r.data) || []).forEach(function (x) { ids[x.id] = 1; });
      var T = {}; Object.keys(bk.tables).forEach(function (t) { T[t] = (bk.tables[t] || []).map(function (row) { var o = Object.assign({}, row);
        ['updated_by', 'created_by', 'teacher_id', 'staff_id', 'user_id'].forEach(function (k) { if (o[k] && !ids[o[k]]) o[k] = null; }); return o; }); });
      return sb.rpc('backup_restore', { data: T }); }).then(function (r) { if (r && r.error) throw r.error; return r.data; });
  };
  function fetchAll(make, cap) {
    cap = cap || 500000; var out = [];
    function page(from) {
      return Promise.resolve(make().range(from, from + 999)).then(function (r) {
        if (r && r.error) return { data: out, error: r.error };
        var d = (r && r.data) || []; out = out.concat(d);
        if (!d.length || out.length >= cap) return { data: out.slice(0, cap), error: null };
        return page(from + d.length);
      });
    }
    return page(0);
  }
  // 출석부 '기록'(그때 출석부 보기): 그 달 첫 기록부터 지금까지의 변경 기록을 모두 (열 때만 불러옴, 브라우저에 안 쌓음)
  A.histLoad = function (ym) {
    var col = 'local_id,at,who,tab,ym,rid,name,k,a,b';
    return Promise.resolve(sb.from('cell_log').select(col).eq('ym', ym).order('at').limit(1)).then(function (r) {
      if (r.error) throw r.error; if (!r.data || !r.data.length) return [];
      var at0 = r.data.map(function (x) { return x.at; }).sort()[0];
      return fetchAll(function () { return sb.from('cell_log').select(col).gte('at', at0).order('at').order('id'); });
    }).then(function (r) { if (r.error) throw r.error; return (r.data || r || []).map(function (r) { return { id: r.local_id, at: Date.parse(r.at), who: r.who, tab: r.tab, ym: r.ym, rid: r.rid, name: r.name, k: r.k, a: r.a || '', b: r.b || '' }; }); });
  };
  function report(r, what) { if (r && r.error) { console.warn(what, r.error); toast('저장하지 못했습니다: ' + what); } return r; }
  function toast(msg) {
    var t = document.getElementById('acToast');
    if (!t) { t = el('<div id="acToast" style="font-family:Paperlogy,sans-serif;position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:1001;width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;text-align:center;word-break:keep-all;padding:10px 16px;border-radius:12px;background:#B4332B;color:#fff;font-size:13px;font-weight:600;box-shadow:0 8px 20px rgba(0,0,0,.18)"></div>'); document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block'; clearTimeout(t._t); t._t = setTimeout(function () { t.style.display = 'none'; }, 4000);
  }
  A.toast = toast;
  // 권한 (설정 › 직원 › 권한, 직명마다): 원장 계정은 모두 됨, 나머지는 그 직원 직명(여러 개면 하나라도 되면 됨)의 설정 → 없으면 기본값
  A.PERMS = [['page.students', '수강생대장 보기'], ['page.notice', '수납 안내 보기'], ['page.money', '수입·지출 보기'], ['page.settings', '설정 보기(메뉴·수업)'],
    ['att.allTabs', '출석부 다른 강사 탭 보기'], ['att.pay', '수납·환불'], ['att.status', '휴원·퇴원'], ['att.close', '월 마감·체험 등록']];
  A.PERM_DEF = { '강사': {}, '행정': { 'page.students': true, 'page.notice': true, 'page.money': true, 'page.settings': true, 'att.allTabs': true, 'att.pay': true, 'att.status': true, 'att.close': true } };
  A.can = function (k) {
    if (!A.staff) return true;
    if (A.staff.role === 'owner') return true;
    var cfg = {}; try { cfg = JSON.parse(localStorage.getItem('academy.perms') || '{}') || {}; } catch (e) {}
    var em = []; try { em = JSON.parse(localStorage.getItem('academy.employees') || '[]') || []; } catch (e) {}
    var me = em.filter(function (e) { return e.name === A.staff.name; })[0], T = me && me.titles && me.titles.length ? me.titles : [me && me.role || '강사'];
    if (T.indexOf('원장') >= 0 || T.indexOf('행정') >= 0) return true;
    return T.some(function (t) { var c = cfg[t] || {}; return k in c ? !!c[k] : !!(A.PERM_DEF[t] || {})[k]; });
  };
  // 수입·지출: 바뀐 달·항목만 '대기'에 모아 두고, 서버의 최신 장부를 받아 그 부분만 합쳐 저장 (다른 컴퓨터에서 고친 달을 덮어쓰지 않음)
  // 저장에 실패하면 대기를 남겨 두고 빨간 띠 + 30초마다·인터넷 다시 연결되면 다시 시도, 다시 열어도 대기를 먼저 올림
  // 장부 한 달을 낱개로 폄: {'fix|항목|칸': 값, 'vars|줄|칸': 값, 'vars#': [줄 순서], 'extra|…', 'incMemo|수납': 글, 'incOrder|수납': 순서, '@그 밖': 값}
  function ledFlat(M) {
    var o = {}; Object.keys(M || {}).forEach(function (g) { var V = M[g];
      if ((g === 'vars' || g === 'extra') && Array.isArray(V)) { o[g + '#'] = V.map(function (x) { return x && x.id; }); V.forEach(function (x) { if (x) Object.keys(x).forEach(function (f) { o[g + '|' + x.id + '|' + f] = x[f]; }); }); }
      else if (g === 'fix' && V && typeof V === 'object') Object.keys(V).forEach(function (id) { Object.keys(V[id] || {}).forEach(function (f) { o['fix|' + id + '|' + f] = V[id][f]; }); });
      else if ((g === 'incMemo' || g === 'incOrder') && V && typeof V === 'object') Object.keys(V).forEach(function (id) { o[g + '|' + id] = V[id]; });
      else o['@' + g] = V; });
    return o;
  }
  function ledApply(M, ch) {   // 서버의 그 달 M에 바뀐 낱개 ch(null = 지움)를 얹음
    M = JSON.parse(JSON.stringify(M || {})); var ord = {};
    Object.keys(ch).forEach(function (k) { var v = ch[k], p = k.split('|'), g = p[0];
      if (k.charAt(0) === '@') { if (v === null) delete M[k.slice(1)]; else M[k.slice(1)] = v; return; }
      if (/#$/.test(k)) { ord[k.slice(0, -1)] = v; return; }
      if (g === 'vars' || g === 'extra') { var L = M[g] = Array.isArray(M[g]) ? M[g] : [], x = L.filter(function (r) { return r && r.id === p[1]; })[0]; if (v === null) { if (x) delete x[p[2]]; } else { if (!x) { x = { id: p[1] }; L.push(x); } x[p[2]] = v; } return; }
      var H = M[g] = M[g] || {}; if (g === 'fix') { var e = H[p[1]] = H[p[1]] || {}; if (v === null) delete e[p[2]]; else e[p[2]] = v; if (!Object.keys(e).length) delete H[p[1]]; } else if (v === null) delete H[p[1]]; else H[p[1]] = v; });
    ['vars', 'extra'].forEach(function (g) { if (!Array.isArray(M[g])) return; M[g] = M[g].filter(function (r) { return r && r.id != null && Object.keys(r).length > 1; });   // 줄 지움 = 칸이 모두 지워지고 id만 남음
      if (Array.isArray(ord[g])) { var pos = {}; ord[g].forEach(function (id, i) { pos[id] = i; }); M[g] = M[g].map(function (r, i) { return { r: r, k: r.id in pos ? pos[r.id] : 1e6 + i }; }).sort(function (a, b) { return a.k - b.k; }).map(function (z) { return z.r; }); } });
    return M;
  }
  function ledP() { var P = null; try { P = JSON.parse(localStorage.getItem('academy.ledgerPending') || 'null'); } catch (e) {} P = P || {}; return { ledger: P.ledger || {}, cells: P.cells || {}, items: P.items || {}, order: P.order || null }; }
  // 서버 장부·항목 위에 아직 못 보낸 것(대기)을 얹음 (보낼 때·새로 불러올 때 같이 씀)
  function ledOver(L, P) {
    P = P || ledP(); L = Object.assign({}, L);
    Object.keys(P.ledger).forEach(function (ym) { if (P.ledger[ym] === null) delete L[ym]; else L[ym] = P.ledger[ym]; });   // 예전 버전이 남긴 대기(달 통째)
    Object.keys(P.cells).forEach(function (ym) { L[ym] = ledApply(L[ym], P.cells[ym]); }); return L;
  }
  function ledItemsOver(I, P) {
    P = P || ledP(); I = (I || []).slice();
    Object.keys(P.items).forEach(function (id) { var i = I.findIndex(function (x) { return x && x.id === id; }); if (i >= 0) I[i] = P.items[id]; else I.push(P.items[id]); });
    if (P.order) { var pos = {}; P.order.forEach(function (id, i) { pos[id] = i; }); I = I.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { var pa = a.x && a.x.id in pos ? pos[a.x.id] : 1e6 + a.i, pb = b.x && b.x.id in pos ? pos[b.x.id] : 1e6 + b.i; return pa - pb; }).map(function (o) { return o.x; }); }
    return I;
  }
  function ledLeft(P) { return !!(Object.keys(P.ledger).length || Object.keys(P.cells).length || Object.keys(P.items).length || P.order); }
  function ledgerWrite(k, oldStr, newStr) {
    var P = ledP(), o, n; try { o = JSON.parse(oldStr || 'null'); n = JSON.parse(newStr || 'null'); } catch (e) { return; }
    if (k === 'academy.ledger') { o = o || {}; n = n || {}; Object.keys(Object.assign({}, o, n)).forEach(function (ym) { if (JSON.stringify(o[ym]) === JSON.stringify(n[ym])) return; var a = ledFlat(o[ym]), b = ledFlat(n[ym]), C = P.cells[ym] = P.cells[ym] || {};
      Object.keys(Object.assign({}, a, b)).forEach(function (x) { if (JSON.stringify(a[x]) !== JSON.stringify(b[x])) C[x] = b[x] === undefined ? null : b[x]; }); if (!Object.keys(C).length) delete P.cells[ym]; }); }
    else { var om = {}; (o || []).forEach(function (x) { if (x) om[x.id] = JSON.stringify(x); }); (n || []).forEach(function (x) { if (x && om[x.id] !== JSON.stringify(x)) P.items[x.id] = x; }); P.order = (n || []).map(function (x) { return x && x.id; }); }
    rawSet('academy.ledgerPending', JSON.stringify(P)); flushLedger();
  }
  var ledBusy = false, ledAgain = false, ledTimer = null;
  // ---------- 서버 저장 실패 다시 보내기 (출결·수납·휴원·수업 변경) ----------
  // 실패하면 '보냄' 표시를 되돌려 다음 저장 때 다시 보내고, 20초마다·인터넷 연결 때 다시 보냄. 남아 있는 동안은 저절로 다시 불러오기를 멈춤(이 화면 입력이 서버 옛 내용으로 덮이지 않게) + 빨간 띠
  var unsent = {}, unsentT = null;
  function unsentAdd(kind, id, undo) { try { undo(); } catch (e) {} unsent[kind + ':' + id] = 1; syncBar(); clearTimeout(unsentT); unsentT = setTimeout(resend, 20000); }
  function unsentDel(kind, id) { if (unsent[kind + ':' + id]) { delete unsent[kind + ':' + id]; syncBar(); } }
  A.unsentCount = function () { return Object.keys(unsent).length; };
  function resend() {
    if (!A.unsentCount()) return;
    try { outResume(true); } catch (e) {}
    ['status', 'shared'].forEach(function (k) { Object.keys(listPend[k]).forEach(function (id) { try { listSend(k, listPend[k][id]); } catch (e) {} }); });
    try { resendSettings(); } catch (e) {}
    try { resendMerges(); } catch (e) {}
    Object.keys(redoQ).forEach(function (id) { try { redoQ[id](); } catch (e) {} });
    clearTimeout(unsentT); unsentT = setTimeout(function () { if (A.unsentCount()) resend(); }, 20000);
  }
  // 한 번에 끝나는 저장(원생 정보·날짜별 변경·날짜 고침·지우기·직원·과목)도 인터넷이 끊겨 실패하면 될 때까지 다시 보냄. id가 같으면 마지막 것만
  var redoQ = {};
  function keepTry(id, fn, what) {
    var bad = function (r) { report(r, what); if (r.error && (dead(r.error) || /^(42501|23505)$/.test(r.error.code || ''))) { delete redoQ[id]; unsentDel('one', id); return r; }   // 서버가 거절한 것은 다시 보내도 안 됨
      redoQ[id] = run; unsentAdd('one', id, function () {}); return r; };
    var run = function () { delete redoQ[id]; return Promise.resolve(fn()).then(function (r) { if (r && r.error) return bad(r); if (!redoQ[id]) unsentDel('one', id); return r || {}; }, function (e) { return bad(errOf(e)); }); };
    return run();
  }
  window.addEventListener('online', function () { setTimeout(resend, 1000); });
  window.addEventListener('beforeunload', function (e) { if (A.unsentCount()) { e.preventDefault(); e.returnValue = ''; } });
  // 설정(app_settings) 저장: 실패하면 그 설정을 남겨 두고 다시 보냄 (다시 보낼 때는 이 브라우저의 지금 값)
  function setUp(key, v, dflt, what) {
    sb.from('app_settings').upsert({ key: key, value: JSON.parse(v || dflt), updated_by: A.staff.id, updated_at: new Date().toISOString() }).then(function (r) {
      report(r, what); if (r && r.error) { setFail[key] = [dflt, what, v]; unsentAdd('set', key, function () {}); return; }
      if (setFail[key]) { delete setFail[key]; if (localStorage.getItem('academy.' + key) !== v) { rawSet('academy.' + key, v); tellData(); } } unsentDel('set', key); });
  }
  var setFail = {};
  function resendSettings() { Object.keys(setFail).forEach(function (key) { var f = setFail[key]; setUp(key, f[2], f[0], f[1]); }); }
  function syncBar() {
    var b = document.getElementById('acSyncBar'), n = A.unsentCount();
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = el('<div id="acSyncBar" class="noprint noexp" style="position:fixed;left:0;right:0;top:0;z-index:1003;padding:8px 16px;background:#B4332B;color:#fff;font-size:13px;font-weight:600;text-align:center"></div>'); document.body.appendChild(b); }
    b.textContent = '입력한 내용 ' + n + '건이 아직 서버에 저장되지 않았습니다 — 인터넷을 확인해 주세요 (저절로 다시 보냅니다, 창을 닫지 마세요)';
  }
  function ledBar(on) {
    var b = document.getElementById('acLedBar');
    if (!on) { if (b) b.remove(); return; }
    if (!b) { b = el('<div id="acLedBar" style="position:fixed;left:0;right:0;top:0;z-index:1002;padding:8px 16px;background:#B4332B;color:#fff;font-size:13px;font-weight:600;text-align:center">수입·지출이 아직 서버에 저장되지 않았습니다 · 인터넷 연결을 확인해 주세요 (자동으로 다시 시도 중, 이 창을 닫지 마세요)</div>'); document.body.appendChild(b); }
  }
  function flushLedger() {
    if (!A.staff || A.staff.role !== 'owner') return;
    var P = ledP(); if (!ledLeft(P)) { ledBar(false); return; }
    if (ledBusy) { ledAgain = true; return; } ledBusy = true;
    var fail = function () { ledBusy = false; ledBar(true); clearTimeout(ledTimer); ledTimer = setTimeout(flushLedger, 30000); if (ledAgain) { ledAgain = false; flushLedger(); } };
    var L = {}, I = [];
    Promise.all([casRow('app_settings', { key: 'ledger' }, 'value', function (cur) {
      L = cur && typeof cur === 'object' && !Array.isArray(cur) ? cur : {}; if (!Object.keys(P.ledger).length && !Object.keys(P.cells).length) return undefined;
      return (L = ledOver(L, P));
    }), casRow('app_settings', { key: 'ledgerItems' }, 'value', function (cur) {
      I = Array.isArray(cur) ? cur : []; if (!Object.keys(P.items).length && !P.order) return undefined;
      return (I = ledItemsOver(I, P));
    })]).then(function (rs) {
      if (rs[0].error || rs[1].error) return fail();
      // 기다리는 동안 새로 바뀐 것은 대기에 그대로 둠 (올린 것만 지움)
      var P2 = ledP(), drop = function (a, b) { Object.keys(b).forEach(function (k) { if (JSON.stringify(a[k]) === JSON.stringify(b[k])) delete a[k]; }); };
      drop(P2.ledger, P.ledger); drop(P2.items, P.items); Object.keys(P.cells).forEach(function (ym) { if (!P2.cells[ym]) return; drop(P2.cells[ym], P.cells[ym]); if (!Object.keys(P2.cells[ym]).length) delete P2.cells[ym]; });
      if (JSON.stringify(P2.order) === JSON.stringify(P.order)) P2.order = null;
      var left = ledLeft(P2);
      if (left) rawSet('academy.ledgerPending', JSON.stringify(P2)); else localStorage.removeItem('academy.ledgerPending');
      if (!left) { rawSet('academy.ledger', JSON.stringify(L)); rawSet('academy.ledgerItems', JSON.stringify(I)); tellData(); }
      ledBusy = false; ledBar(false); clearTimeout(ledTimer);
      if (ledAgain || left) { ledAgain = false; flushLedger(); }
    }, fail);
  }
  A.flushLedger = flushLedger;
  window.addEventListener('online', function () { flushLedger(); });
  window.addEventListener('beforeunload', function (e) { if (ledLeft(ledP())) { e.preventDefault(); e.returnValue = ''; } });
  var known = {}, idMap = {};
  // 화면 번호 → 서버 번호. 이 화면에서 새로 만든 것(번호가 때: 'S1798…')은 저장하고 받은 번호로
  function dbIdOf(localId) { var m = /^[TS](\d+)$/.exec(localId); return idMap[localId] || Promise.resolve(m && +m[1] < 1e11 ? +m[1] : null); }

  // 화면이 localStorage에 쓰는 기록을 받아 Supabase에 저장
  // 변경 기록(출석부 '변경 기록' 칸)에 수업·상태 변경도 한 줄씩 남긴다. k = 'EV', b = 설명
  function evLine(name, line) { if (!(+line > 1)) return null; var r = A.data && (A.data.students || []).find(function (x) { return x.name === name; }); return A.linesEff(name, (r && r.extra && r.extra.lines) || []).find(function (L) { return L && +L.n === +line; }) || null; }
  // 추가 과목의 지금(그 날짜) 강사·과목·요일: 저장된 과목 줄 + 그 과목 수업 변경 기록 (수납 안내·통계·출석부가 같이 씀)
  A.linesEff = function (name, lines, ymd) {
    var d0 = new Date(), td = ymd || d0.getFullYear() + '-' + ('0' + (d0.getMonth() + 1)).slice(-2) + '-' + ('0' + d0.getDate()).slice(-2), C = [];
    if (!(lines || []).length) return [];
    try { C = (JSON.parse(localStorage.getItem('academy.lessonChanges') || '[]') || []).filter(function (e) { return e && e.name === name && +e.line > 1 && e.from <= td; }).sort(function (a, b) { return a.from < b.from ? -1 : a.from > b.from ? 1 : (a.at || 0) - (b.at || 0); }); } catch (e) {}
    var LG = { '월': '월요일', '화': '화요일', '수': '수요일', '목': '목요일', '금': '금요일', '토': '토요일', 'R': '변동' };
    return lines.map(function (L) { var o = Object.assign({}, L); C.forEach(function (e) { if (+e.line !== +L.n) return; if (e.teacher) { o.teacher = e.teacher; o.part = e.part || o.part; } if (e.days) o.days = e.days.map(function (x) { return LG[x] || x; }); }); return o; });
  };
  // 추가 과목(line 2부터) 변경은 그 과목 강사 탭의 변경으로
  function dayStr(t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }   // 우리나라 날짜 (toISOString은 아침 9시 전이면 하루 전이 됨)
  // ── 그 날짜(없으면 오늘)의 원생 정보 (모든 페이지 공통) ── 등록할 때 값 + 그 날까지 적용된 변경(수업 정보·수강료·현금영수증)
  // A.data.students는 '등록할 때' 값이라 강사·요일·과목·횟수·수강료·반을 보여 주거나 계산할 때는 꼭 이것으로 읽는다. status = 지금 상태(마지막에 처리한 휴원·퇴원·복귀)
  var rdC = {};   // 같은 내용이면 다시 풀지 않음 (원생마다 부르므로)
  function rdList(k) { var v = localStorage.getItem(k) || '[]', c = rdC[k]; if (!c || c.s !== v) c = rdC[k] = { s: v, v: jsv(v, []) }; return c.v; }
  A.stuAt = function (name, ymd) {
    var r = name && typeof name === 'object' ? name : A.data && (A.data.students || []).find(function (x) { return x && x.name === name; }); if (!r) return null;
    var td = ymd || dayStr(), o = Object.assign({}, r), by = function (a, b) { return a.from < b.from ? -1 : a.from > b.from ? 1 : (a.at || 0) - (b.at || 0); };
    (((A.data || {}).hist || {})[r.id] || []).filter(function (h) { return h && h.patch && h.from <= td; }).sort(by).forEach(function (h) { o = mergeRec(o, h.patch); });
    rdList('academy.lessonChanges').filter(function (e) { return e && e.name === r.name && !(+e.line > 1) && e.from <= td; }).sort(by).forEach(function (e) {
      var p = lessonToPatch(e); if (!e.days) { delete p.day; delete p.days; delete p.extra.times; } o = mergeRec(o, p); });
    var last = rdList('academy.statusChanges').filter(function (e) { return e && e.name === r.name; }).sort(function (a, b) { return (a.at || 0) - (b.at || 0); }).pop();
    o.status = last && (last.kind === 'rest' || last.kind === 'out') ? last.kind : 'act';
    return o;
  };
  // 지금 가르치는 강사·수업 요일 (두 과목이면 과목마다, 종료한 과목은 뺌): { teacher: 첫 강사, teachers: [강사], days: ['월', …] }
  A.nowOf = function (name) {
    var s = A.stuAt(name); if (!s) return null; var ex = s.extra || {}, td = dayStr(), SH = function (d) { return SHORT[d] || d; }, uq = function (L) { return L.filter(function (x, i) { return x && L.indexOf(x) === i; }); };
    var L = A.linesEff(s.name, ex.lines || []).filter(function (x) { return x && +x.n > 1 && x.teacher && !(x.end && x.end < td); }), main = !(ex.mainEnd && L.length && ex.mainEnd < td);
    var T = main ? [s.teacher || ''] : [], G = main ? (s.days || []).map(SH) : []; L.forEach(function (x) { T.push(x.teacher); G = G.concat((x.days || []).map(SH)); });
    return { teacher: T[0] || s.teacher || '', teachers: uq(T), days: uq(G) };
  };
  function evTeacher(name, line) { var L = evLine(name, line); return L && L.teacher ? L.teacher : (A.stuAt(name) || {}).teacher || ''; }
  // 지금 이 원생을 가르치는 강사 모두
  function evTeachers(name) { var n = A.nowOf(name); return n && n.teachers.length ? n.teachers : [evTeacher(name)]; }
  // tabs = 이 일이 걸린 강사들(없으면 지금 가르치는 강사 모두). 첫 강사 말고는 a = 'copy' → 원장님 알림·이름 옆 주황 점에는 한 번만 나옴
  function addEv(name, text, date, line, tabs) {
    var L = []; try { L = JSON.parse(localStorage.getItem('academy.cellLog') || '[]') || []; } catch (e) {}
    var now = Date.now(), d = /^\d{4}-\d{2}/.test(date || '') ? date : dayStr(), T = (tabs || (+line > 1 ? [evTeacher(name, line)] : evTeachers(name))).filter(function (t, i, a) { return a.indexOf(t) === i && (t || a.length === 1); }); if (!T.length) T = [''];
    T.forEach(function (t, i) { L.push({ id: 'E' + now + '-' + Math.random().toString(36).slice(2, 6), at: now, who: (A.staff && A.staff.name) || '', tab: t, ym: d.slice(0, 7), rid: '', name: name, k: 'EV', a: i ? 'copy' : '', b: text }); });
    localStorage.setItem('academy.cellLog', JSON.stringify(L.slice(-20000)));
    try { clAdd([name + ' · ' + text]); } catch (e) {}
  }
  A.addEv = addEv;
  function md(d) { var m = /^\d{4}-(\d{2})-(\d{2})/.exec(d || ''); return m ? (+m[1]) + '/' + (+m[2]) : (d || ''); }
  function h12(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? ((+m[1] % 12) || 12) + ':' + m[2] : ''; }
  function dayTxt(days, times) { return (days || []).map(function (g) { var h = h12((times || {})[g]); return g + (h ? ' ' + h : ''); }).join(', '); }
  function evDiff(k, oldV, newV) {
    var a = [], b = []; try { a = JSON.parse(oldV || '[]') || []; } catch (e) {} try { b = JSON.parse(newV || '[]') || []; } catch (e) {}
    var byId = {}; a.forEach(function (e) { if (e && e.id) byId[e.id] = e; });
    var KN = { rest: '휴원', out: '퇴원', back: '복귀' };
    b.forEach(function (e) {
      if (!e || !e.id) return; var o = byId[e.id]; delete byId[e.id];
      if (k === 'academy.lessonChanges') {
        if (o && JSON.stringify(o) === JSON.stringify(e)) return;
        var pv = e.prev || {}, txt = [], LN = evLine(e.name, e.line), sj = LN && LN.part ? LN.part + ' ' : '';
        if (e.teacher && pv.teacher && e.teacher !== pv.teacher) txt.push(sj + '강사 ' + pv.teacher + ' → ' + e.teacher);
        if (e.days && !(pv.days && dayTxt(pv.days, pv.times) === dayTxt(e.days, e.times))) txt.push(sj + '수업 ' + (pv.days ? dayTxt(pv.days, pv.times) + ' → ' : '') + dayTxt(e.days, e.times));
        if (pv.stick !== undefined && e.stick !== undefined && !!pv.stick !== !!e.stick) txt.push('드럼스틱 보관 ' + (e.stick ? '함' : '안 함'));
        if (pv.days && !txt.length) return;
        var Tb = e.teacher && pv.teacher && e.teacher !== pv.teacher ? [e.teacher, pv.teacher] : [e.teacher || evTeacher(e.name, e.line)];   // 강사가 바뀌면 새 강사·예전 강사 둘 다
        if (txt.length === 1 && txt[0].indexOf('드럼스틱') === 0) addEv(e.name, txt[0] + ' (' + md(e.from) + '부터)', e.from, 0, Tb);
        else addEv(e.name, (o ? '수업 변경 고침' : '수업 변경') + ' (' + md(e.from) + '부터) ' + (txt.join(' · ') || ''), e.from, e.line, Tb);
      } else {
        var lb = e.kind === 'back' && e.ticket ? (KN.back) : (KN[e.kind] || e.kind);
        if (!o) addEv(e.name, lb + ' 처리 (' + md(e.date) + ')' + (e.reason ? ' · 사유: ' + e.reason : ''), e.date);
        else if (o.date !== e.date) addEv(e.name, lb + ' 날짜 고침 ' + md(o.date) + ' → ' + md(e.date), e.date);
      }
    });
    Object.keys(byId).forEach(function (id) { var o = byId[id], LN = evLine(o.name, o.line); addEv(o.name, (k === 'academy.lessonChanges' ? '수업 변경 취소 (' + md(o.from) + '부터)' + (LN && LN.part ? ' ' + LN.part : '') : (KN[o.kind] || o.kind) + ' 기록 지움 (' + md(o.date) + ')'), o.from || o.date, o.line, k === 'academy.lessonChanges' ? [evTeacher(o.name, o.line)].concat(o.teacher ? [o.teacher] : []) : null); });
  }
  function jsv(v, d) { try { return JSON.parse(v || 'null') || d; } catch (e) { return d; } }
  var LOG_KEYS = { 'academy.classLog': 1, 'academy.workLog': 1, 'academy.workMemo': 1, 'academy.attMemo': 1, 'academy.bellSeen': 1 };
  var SEND_KEYS = Object.assign({ 'academy.lessonChanges': 1, 'academy.statusChanges': 1, 'academy.employees': 1, 'academy.subjects': 1, 'academy.attCells': 1, 'academy.payments': 1, 'academy.trials': 1, 'academy.ticketPlans': 1 }, LOG_KEYS);
  Storage.prototype.setItem = function (k, v) {
    var evOld = (this === window.localStorage && A.data && (k === 'academy.lessonChanges' || k === 'academy.statusChanges')) ? this.getItem(k) : null;
    var ledOld = (this === window.localStorage && (k === 'academy.ledger' || k === 'academy.ledgerItems')) ? this.getItem(k) : null;
    var clTrack = this === window.localStorage && CL_KEYS[k] && A.staff, clOld = clTrack ? this.getItem(k) : null;
    var mgOld = (this === window.localStorage && MERGE_KEYS[k]) ? this.getItem(k) : null;
    // 쓰기 전 값: 서버에는 '이 쓰기가 바꾼 것만' 보냄 (예전에 알던 내용과 비교하면, 다른 창이 새로 불러온 사이에 없어 보이는 기록을 서버에서 지울 수 있음)
    var was = (this === window.localStorage && A.data && SEND_KEYS[k]) ? this.getItem(k) : null;
    if (this === window.localStorage) safeSet(this, k, v); else origSet.call(this, k, v);
    if (this === window.localStorage && /^academy\./.test(k)) A.lastWrite = Date.now();
    if (evOld !== null) { try { evDiff(k, evOld, v); } catch (e) {} }
    if (clTrack && clOld !== v) { try { clAdd(clDescribe(k, clOld, v)); } catch (e) { console.warn(e); } }
    if (this !== window.localStorage || !A.data) return;
    try {
      if (k === 'academy.lessonChanges') syncList(jsv(v, []), 'shared', jsv(was, []));
      else if (k === 'academy.statusChanges') syncList(jsv(v, []), 'status', jsv(was, []));
      else if (k === 'academy.employees') syncRows(jsv(v, []), jsv(was, []), 'employees', 'E', empToRow, k);
      else if (k === 'academy.subjects') syncRows(jsv(v, []), jsv(was, []), 'subjects', 'J', function (e, i) { return { name: e.name, bg: e.bg || null, fg: e.fg || null, sort: i + 1 }; }, k);
      else if (k === 'academy.menu') {
        if (!A.staff || A.staff.role !== 'owner') { toast('메뉴 탭은 원장님만 바꿀 수 있습니다'); return; }
        setUp('menu', v, 'null', '메뉴 탭 설정');
      }
      else if (k === 'academy.attCells') syncAtt(jsv(v, {}), jsv(was, {}));
      else if (k === 'academy.cellLog') syncClog(JSON.parse(v || '[]'));
      else if (k === 'academy.payments') syncPays(jsv(v, []), jsv(was, []));
      if (k === 'academy.trials' || k === 'academy.attCells' || k === 'academy.payments') syncTrials(k, was);
      else if (k === 'academy.ticketPlans') syncPlans(jsv(v, {}), jsv(was, {}));
      else if (LOG_KEYS[k]) syncLogs(k, was);
      else if (k === 'academy.ledger' || k === 'academy.ledgerItems') {
        if (!A.staff || A.staff.role !== 'owner') { toast('수입·지출은 원장님만 바꿀 수 있습니다'); return; }
        ledgerWrite(k, ledOld, v);
      }
      else if (k === 'academy.sibEnds') {
        if (!A.staff || A.staff.role !== 'owner') return;
        setUp('sibEnds', v, '[]', '형제 정리');
      }
      else if (k === 'academy.stuLines') { if (!A.staff || A.staff.role !== 'owner') { toast('과목 추가·수업 종료는 원장님만 저장할 수 있습니다'); return; } mergeSet('stuLines', mgOld, v, '두 과목 수업'); applyLines(); }
      else if (k === 'academy.sibFrom') {
        if (!A.staff || A.staff.role !== 'owner') { toast('형제 합계 시작일은 원장님만 바꿀 수 있습니다'); return; }
        mergeSet('sibFrom', mgOld, v, '형제 합계 시작일');
      }
      else if (k === 'academy.siblings') {
        if (!A.staff || A.staff.role !== 'owner') { toast('형제는 원장님만 바꿀 수 있습니다'); return; }
        setUp('siblings', v, '[]', '형제');
      }
      else if (k === 'academy.perms') {
        if (!A.staff || A.staff.role !== 'owner') { toast('권한은 원장님만 바꿀 수 있습니다'); return; }
        setUp('perms', v, '{}', '권한');
      }
      else if (k === 'academy.holidays') {
        if (!A.staff || A.staff.role !== 'owner') { toast('휴일은 원장님만 바꿀 수 있습니다'); return; }
        setUp('holidays', v, '{}', '휴일');
      }
      else if (k === 'academy.lessonTypes') {
        if (!A.staff || A.staff.role !== 'owner') { toast('레슨 유형은 원장님만 바꿀 수 있습니다'); return; }
        setUp('lessonTypes', v, '[]', '레슨 유형');
      }
      else if (k === 'academy.payNotice') {
        // 수납 안내 발송 기록 (원장님만)
        if (A.staff && A.staff.role === 'owner') mergeSet('payNotice', mgOld, v, '수납 안내 발송 기록');
      }
      else if (k === 'academy.noticeNew') {
        // 수납 안내 새로 들어온 때 (주황 점, 모든 컴퓨터 같게)
        if (A.staff && A.staff.role === 'owner') mergeSet('noticeNew', mgOld, v, '수납 안내 새 원생');
      }
      else if (k === 'academy.writeOffs') {
        if (!A.staff || A.staff.role !== 'owner') { toast('미납 정리는 원장님만 할 수 있습니다'); return; }
        setUp('writeOffs', v, '[]', '미납 정리');
      }
      else if (k === 'academy.monthClose') {
        if (!A.staff || A.staff.role !== 'owner') { toast('출석부 마감은 원장님만 할 수 있습니다'); return; }
        mergeSet('monthClose', mgOld, v, '출석부 마감');
      }
      else if (k === 'academy.holNotice' || k === 'academy.holNoticeCfg') {
        if (!A.staff || A.staff.role !== 'owner') return;
        setUp(k.slice(8), v, 'null', '공휴일 운영 안내');
      }
      else if (k === 'academy.stickBox') {
        if (!A.staff || A.staff.role !== 'owner') { toast('원장님만 바꿀 수 있습니다'); return; }
        setUp('stickBox', v, 'null', '드럼스틱 보관함');
      }
      else if (k === 'academy.cuesheet') {
        if (!A.staff || A.staff.role !== 'owner') { toast('원장님만 바꿀 수 있습니다'); return; }
        setUp('cuesheet', v, 'null', '정기공연 큐시트');
      }
      else if (k === 'academy.staffLogs') {
        if (!A.staff || A.staff.role !== 'owner') return;
        setUp('staffLogs', v, 'null', '수업일지·업무일지 만들기');
      }
      else if (k === 'academy.subjAlias') {
        if (!A.staff || A.staff.role !== 'owner') return;
        setUp('subjAlias', v, '{}', '과목 이름 바꾸기');
      }
      else if (k === 'academy.staffOrder') {
        if (!A.staff || A.staff.role !== 'owner') { toast('직원 순서는 원장님만 바꿀 수 있습니다'); return; }
        setUp('staffOrder', v, 'null', '직원 순서');
      }
    } catch (e) { console.warn(e); }
  };
  // ── 되돌리기 공통(모든 페이지): 내가 한 변경(b 앞 → a 뒤)만 지금 값 c에서 거꾸로 함 ──
  // 예전 내용을 통째로 다시 쓰면 그 사이 다른 기기에서 들어온 기록이 서버에서도 지워짐 → 내가 바꾼 곳만, 그곳이 그대로일 때만 되돌림
  function canonV(v) { return v && typeof v === 'object' ? (Array.isArray(v) ? '[' + v.map(canonV).join(',') + ']' : '{' + Object.keys(v).filter(function (k) { return v[k] != null; }).sort().map(function (k) { return JSON.stringify(k) + ':' + canonV(v[k]); }).join(',') + '}') : JSON.stringify(v == null ? null : v); }
  function placeIn(base, extra, ref) { extra.forEach(function (x) { var i = ref.indexOf(x), at = 0; for (i--; i >= 0; i--) { var j = base.indexOf(ref[i]); if (j >= 0) { at = j + 1; break; } } base.splice(at, 0, x); }); return base; }
  function revV(b, a, c) {
    if (canonV(b) === canonV(a)) return c;
    if (canonV(c) === canonV(a)) return b;
    var O = function (x) { return !!x && typeof x === 'object' && !Array.isArray(x); }, idL = function (x) { return Array.isArray(x) && x.every(function (e) { return O(e) && e.id != null; }); }, sL = function (x) { return Array.isArray(x) && x.every(function (e) { return !O(e) && !Array.isArray(e); }); };
    if (O(c) && (b == null || O(b)) && (a == null || O(a))) {
      var o = Object.assign({}, c), B = b || {}, A1 = a || {}; Object.keys(Object.assign({}, B, A1)).forEach(function (k) { var v = revV(B[k], A1[k], c[k]); if (v == null) delete o[k]; else o[k] = v; });
      if (b == null && Object.keys(o).length) ['id', 'cyc'].forEach(function (k) { if (k in c) o[k] = c[k]; }); return o;
    }
    if (idL(c) && (b == null || idL(b)) && (a == null || idL(a)) && (b || []).length + (a || []).length + c.length) {
      var M = function (L) { var m = {}; (L || []).forEach(function (e) { m[e.id] = e; }); return m; }, I = function (L) { return (L || []).map(function (e) { return e.id; }); }, mb = M(b), ma = M(a), mc = M(c), r = {};
      Object.keys(Object.assign({}, mb, ma, mc)).forEach(function (id) { var v = mb[id] === undefined && ma[id] !== undefined && mc[id] !== undefined && canonV(ma[id]) !== canonV(mc[id]) ? mc[id] : revV(mb[id], ma[id], mc[id]); if (v != null) r[id] = v; });
      var ib = I(b), ia = I(a), ic = I(c), has = function (x) { return x in r; }, moved = ib.filter(function (x) { return x in ma; }).join('\n') !== ia.filter(function (x) { return x in mb; }).join('\n');
      var ord = moved ? placeIn(ib.filter(has), ic.filter(function (x) { return has(x) && !(x in mb); }), ic) : placeIn(ic.filter(has), ib.filter(function (x) { return has(x) && !(x in mc); }), ib);
      return ord.map(function (x) { return r[x]; });
    }
    if (sL(c) && (b == null || sL(b)) && (a == null || sL(a))) {   // 날짜 목록 같은 것: 내가 더한 것은 빼고, 내가 뺀 것은 다시 넣음
      var b1 = b || [], a1 = a || []; return placeIn(c.filter(function (x) { return !(a1.indexOf(x) >= 0 && b1.indexOf(x) < 0); }), b1.filter(function (x) { return a1.indexOf(x) < 0 && c.indexOf(x) < 0; }), b1);
    }
    return c;   // 그 사이 다른 기기가 같은 곳을 바꿈 → 그대로 둠
  }
  // 저장소 글자(JSON)로 부르기: 돌려줌 = 쓸 글자 (없앨 것이면 null)
  A.rev = function (before, after, cur) { var v = revV(jsv(before, null), jsv(after, null), jsv(cur, null)); return v == null ? null : JSON.stringify(v); };
  A.canon = canonV;
  // 수업 변경·휴원/퇴원/복귀 목록: 새로 들어온 줄은 저장, 이 쓰기가 뺀 줄만 서버에서 지움
  var LIST = { shared: ['student_terms', function (e) { return saveLesson(e); }], status: ['status_changes', function (e) { return saveStatus(e); }] }, listPend = { shared: {}, status: {} };
  function listSend(kind, e) {
    var bad = function () { listPend[kind][e.id] = e; unsentAdd(kind, e.id, function () {}); }, pr = LIST[kind][1](e);
    if (pr && pr.then) pr.then(function (id) { if (id == null) bad(); else { delete listPend[kind][e.id]; unsentDel(kind, e.id); } }, bad);
  }
  function syncList(list, kind, old) {
    var prev = {}, now = {}; old.forEach(function (e) { if (e) prev[e.id] = e; }); list.forEach(function (e) { if (e) now[e.id] = e; });
    list.forEach(function (e) { if (e && !prev[e.id]) listSend(kind, e); });
    Object.keys(prev).forEach(function (id) { if (now[id]) return; delete listPend[kind][id]; unsentDel(kind, id);
      dbIdOf(id).then(function (n) { if (n) keepTry('del|' + LIST[kind][0] + '|' + n, function () { return sb.from(LIST[kind][0]).delete().eq('id', n); }, '삭제'); }); });
  }
  // ── 보낼 편지함('academy.out') ──
  // 출결 칸·수납·일지 글·체험레슨은 쓰는 즉시 '바뀐 것만' 여기에 적고 서버로 보낸다. 서버에 들어간 것을 확인하면 ok를 적고 1분 뒤 지움.
  // { 'att|2026-12|D4|D4-월|28': {v:'수', i:번호, t:때, ok:확인한 때}, 'pay|P17…': {v:{s:원생번호, e:수납 기록} / null = 지움}, 'log|work|나원장@2026-12||22': {v:글 / null}, 'tri|77001|…' }
  // · 새로고침·창 닫기·인터넷 끊김에도 남아서 다음에 열 때 보냄
  // · 불러올 때는 서버 내용 위에 얹음(overCells·overPays·overTrials) → 불러오는 사이에 찍은 출결이 사라지지 않음
  // · 출결·체험은 서버의 그 원생·달을 읽어 바뀐 칸만 합치고, 그 사이 다른 기기가 바꿨으면 다시 읽어 합침(casRow) → 다른 날 출결·수납을 덮지 않음
  var OUT = 'academy.out', outN = 0, outW0 = Math.random().toString(36).slice(2, 6);
  function outR() { try { return JSON.parse(localStorage.getItem(OUT) || '{}') || {}; } catch (e) { return {}; } }
  function outW(o) { if (Object.keys(o).length) rawSet(OUT, JSON.stringify(o)); else localStorage.removeItem(OUT); }
  function outPut(ch) { var ks = Object.keys(ch); if (!ks.length) return; var o = outR(), now = Date.now(); ks.forEach(function (k) { o[k] = { v: ch[k] === undefined ? null : ch[k], i: outW0 + (++outN), t: now }; }); outW(o); }
  // sent = 보낸 것 {키: 항목}. 보내는 사이에 또 바뀐 것(번호가 다름)은 그대로 남음
  function outDone(sent) { var o = outR(), now = Date.now(); Object.keys(sent).forEach(function (k) { if (o[k] && o[k].i === sent[k].i) o[k].ok = now; }); Object.keys(o).forEach(function (k) { if (o[k].ok && now - o[k].ok > 60000) delete o[k]; }); outW(o); }
  function outDrop(sent) { var o = outR(); Object.keys(sent).forEach(function (k) { if (o[k] && o[k].i === sent[k].i) delete o[k]; }); outW(o); }
  function outWait(pre) { var o = outR(), r = {}; Object.keys(o).forEach(function (k) { if (k.indexOf(pre) === 0 && !o[k].ok) r[k] = o[k]; }); return r; }
  // 불러온 서버 내용에 얹을 것: 아직 안 들어갔거나, 불러오기(t0)를 시작한 뒤에 들어간 것
  function outOver(pre, t0) { var o = outR(), r = {}; Object.keys(o).forEach(function (k) { if (k.indexOf(pre) === 0 && (!o[k].ok || o[k].ok >= t0 - 300)) r[k] = o[k].v; }); return r; }
  // 다시 보내도 안 되는 오류 (지운 원생 등)
  function dead(e) { return !!e && /^(23503|23502|23514|22P02|22007|22008)$/.test(e.code || ''); }
  function errOf(e) { return { error: { message: String((e && e.message) || e) } }; }
  // 지난번에 못 보낸 것 이어서 보내기 (all = 방금 쓴 것까지 모두)
  function outResume(all) {
    var o = outR(), now = Date.now(), g = {}; Object.keys(o).forEach(function (k) { if (o[k].ok || (!all && now - o[k].t < 4000)) return; var p = k.split('|'); g[p[0] === 'att' ? 'att|' + p[1] + '|' + p[2] : p[0] === 'tri' ? 'tri|' + p[1] : p[0]] = 1; });
    Object.keys(g).forEach(function (x) { if (x === 'pay') payFlush(); else if (x === 'log') logFlush(); else if (x.indexOf('att|') === 0) attFlush(x.slice(4)); else if (x.indexOf('tri|') === 0) triFlush(x.slice(4)); });
  }
  if (window === window.top) setInterval(function () { if (A.ready && A.staff) outResume(); }, 5000);
  // ---------- 출석부 저장 (008 SQL, 012 SQL의 att_patch는 이제 쓰지 않음 — 실시간 알림만) ----------
  // 칸 묶음 c({줄: {칸: 값}})에 바뀐 칸 ch({'줄|칸': 값, null = 지움})을 얹음. 돌려줌 = 건드린 줄들
  function putCells(c, ch) {
    var hit = {}; Object.keys(ch).forEach(function (x) { var i = x.indexOf('|'), rid = x.slice(0, i), k = x.slice(i + 1), row = Object.assign({}, c[rid] && typeof c[rid] === 'object' ? c[rid] : {});
      if (ch[x] === null) delete row[k]; else row[k] = ch[x]; if (Object.keys(row).length) c[rid] = row; else delete c[rid]; hit[rid] = 1; }); return Object.keys(hit);
  }
  function overCells(ac, t0, byId) {
    var o = outOver('att|', t0), g = {}; Object.keys(o).forEach(function (k) { var p = k.split('|'); if (byId && !byId[+p[2].slice(1)]) return; var ak = p[1] + '|' + p[2]; (g[ak] = g[ak] || {})[p.slice(3).join('|')] = o[k]; });
    Object.keys(g).forEach(function (ak) { var p = ak.split('|'), M = ac[p[0]] = ac[p[0]] || {}, c = M[p[1]] = Object.assign({}, M[p[1]] || {}); putCells(c, g[ak]); if (!Object.keys(c).length) delete M[p[1]]; if (!Object.keys(M).length) delete ac[p[0]]; });
  }
  function syncAtt(ac, old) {
    if (!A.attReady && A.attTried) { toast('출석부를 저장하려면 Supabase에서 008 SQL을 먼저 실행해 주세요'); return; }
    var put = {}, aks = {};
    Object.keys(Object.assign({}, old, ac)).forEach(function (ym) { var a = old[ym] || {}, b = ac[ym] || {};
      Object.keys(Object.assign({}, a, b)).forEach(function (sk) { if (!/^D\d+$/.test(sk)) return; var x = a[sk] || {}, y = b[sk] || {}; if (JSON.stringify(x) === JSON.stringify(y)) return;
        Object.keys(Object.assign({}, x, y)).forEach(function (rid) { var r0 = x[rid] || {}, r1 = y[rid] || {};
          Object.keys(Object.assign({}, r0, r1)).forEach(function (k) { if (JSON.stringify(r0[k]) === JSON.stringify(r1[k])) return; put[['att', ym, sk, rid, k].join('|')] = r1[k] === undefined ? null : r1[k]; aks[ym + '|' + sk] = 1; }); }); }); });
    outPut(put); Object.keys(aks).forEach(attFlush);
  }
  var attBusy = {};
  function attFlush(ak) {   // ak = '2026-12|D4': 원생·달 하나씩 차례대로
    if (attBusy[ak]) { attBusy[ak] = 2; return; }
    var pre = 'att|' + ak + '|', W = outWait(pre), ks = Object.keys(W); if (!ks.length) return;
    attBusy[ak] = 1;
    var p = ak.split('|'), ym = p[0], sid = +p[1].slice(1);
    var end = function (r) {
      var again = attBusy[ak] === 2, er = r && r.error; delete attBusy[ak];
      if (!er) { outDone(W); unsentDel('att', ak); if (again) attFlush(ak); return; }
      report(r, '출석부 저장');
      if (dead(er)) { outDrop(W); unsentDel('att', ak); } else unsentAdd('att', ak, function () {});
    };
    casRow('attendance_cells', { student_id: sid, ym: ym }, 'cells', function (srv) {
      srv = srv || {}; var c = Object.assign({}, srv), ch = {}; ks.forEach(function (k) { ch[k.slice(pre.length)] = W[k].v; });
      var same = !putCells(c, ch).some(function (rid) { return JSON.stringify(c[rid]) !== JSON.stringify(srv[rid]); });
      return same ? undefined : Object.keys(c).length ? c : null;
    }).then(end, function (e) { end(errOf(e)); });
  }
  // 여러 줄을 한 번에 보낸 결과 정리: 들어간 것 ok, 다시 보내도 안 되는 것은 버림, 나머지는 다시 보냄
  function outEnd(kind, W, res, what) {
    var ok = {}, gone = {}, er = null; res.forEach(function (x) { var e = x.r && x.r.error, id = x.k.slice(kind.length + 1); if (!e) { ok[x.k] = W[x.k]; unsentDel(kind, id); } else if (dead(e)) { gone[x.k] = W[x.k]; unsentDel(kind, id); console.warn(what, e); } else { er = x.r; unsentAdd(kind, id, function () {}); } });
    outDone(ok); outDrop(gone); if (er) report(er, what);
  }
  function each(ks, r) { return ks.map(function (k) { return { k: k, r: r }; }); }
  // ---------- 수납 ----------
  function syncPays(list, old) {
    if (!A.payReady && A.attTried) { toast('수납을 저장하려면 Supabase에서 008 SQL을 먼저 실행해 주세요'); return; }
    var a = {}, b = {}, put = {}, ix = function (L, o) { (L || []).forEach(function (e) { if (e && e.id && e.kind !== 'trial' && !e.trial) o[e.id] = JSON.stringify(e); }); }; ix(old, a); ix(list, b);
    Object.keys(b).forEach(function (id) { if (a[id] === b[id]) return; var e = JSON.parse(b[id]), sid = sidOfName(e.name); if (sid) put['pay|' + id] = { s: sid, e: e }; else console.warn('수납: 원생을 찾지 못함', e.name); });
    Object.keys(a).forEach(function (id) { if (!(id in b)) put['pay|' + id] = null; });
    outPut(put); payFlush();
  }
  function payRow(id, v) { var e = v.e; return { local_id: id, student_id: v.s, date: e.date, kind: e.kind === 'unpaid' ? 'unpaid' : 'normal', count: +e.count || 0, dur: +e.dur || null, unit: +e.unit || null, total: +e.total || 0, cls: e.cls === 'pro' ? 'pro' : 'hobby', extra: e, created_by: A.staff.id, updated_at: new Date().toISOString() }; }
  var payBusy = 0;
  function payFlush() {
    if (payBusy) { payBusy = 2; return; }
    var W = outWait('pay|'), ks = Object.keys(W), up = ks.filter(function (k) { return W[k].v; }), del = ks.filter(function (k) { return !W[k].v; }); if (!ks.length) return;
    payBusy = 1;
    var send = function (L) { return Promise.resolve(sb.from('payments').upsert(L.map(function (k) { return payRow(k.slice(4), W[k].v); }), { onConflict: 'local_id' })).then(function (r) {
      return r && dead(r.error) && L.length > 1 ? Promise.all(L.map(function (k) { return send([k]); })).then(function (x) { return [].concat.apply([], x); }) : each(L, r); }, function (e) { return each(L, errOf(e)); }); };
    Promise.all([up.length ? send(up) : [], del.length ? Promise.resolve(sb.from('payments').delete().in('local_id', del.map(function (k) { return k.slice(4); }))).then(function (r) { return each(del, r); }, function (e) { return each(del, errOf(e)); }) : []]).then(function (x) {
      var again = payBusy === 2; payBusy = 0; outEnd('pay', W, x[0].concat(x[1]), '수납 저장'); if (again) payFlush(); });
  }
  function overPays(pl, t0, byId) {
    var o = outOver('pay|', t0); Object.keys(o).forEach(function (k) { var id = k.slice(4), v = o[k]; pl = pl.filter(function (p) { return p.id !== id; }); if (v && v.e && byId[v.s]) pl.push(Object.assign({}, v.e, { name: byId[v.s].name })); }); return pl;
  }
  // ---------- 체험레슨 (010 SQL): 표 trials 한 줄 = { info, cells, pays } ----------
  // ov = {저장 키: 값}: 저장소 대신 쓸 값 (쓰기 전 모양을 만들 때)
  function trialData(ov) {
    var rd = function (k, d) { if (ov && k in ov) return ov[k] || d; try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
    var L = rd('academy.trials', []), ac = L.length ? rd('academy.attCells', {}) : {}, pl = L.length ? rd('academy.payments', []) : [], out = {};
    L.forEach(function (t) { if (!t || !t.id) return; var cells = {};
      Object.keys(ac).forEach(function (ym) { var c = (ac[ym] || {})['X' + t.id]; if (c && Object.keys(c).length) cells[ym] = c; });
      out[String(t.id)] = JSON.stringify({ info: t, cells: cells, pays: pl.filter(function (p) { return p && p.trial === t.id; }) }); });
    return out;
  }
  // 체험 하나를 낱개로 폄: {'i': 정보, 'c|달|줄|칸': 값, 'p|수납 id': 기록}
  function triFlat(d) {
    var o = { i: d.info }; Object.keys(d.cells || {}).forEach(function (ym) { var C = d.cells[ym] || {}; Object.keys(C).forEach(function (rid) { if (C[rid] && typeof C[rid] === 'object') Object.keys(C[rid]).forEach(function (k) { o['c|' + ym + '|' + rid + '|' + k] = C[rid][k]; }); }); });
    (d.pays || []).forEach(function (p) { if (p && p.id) o['p|' + p.id] = p; }); return o;
  }
  function triMerge(d0, ch) {
    var d = { info: d0.info, cells: JSON.parse(JSON.stringify(d0.cells || {})), pays: (d0.pays || []).slice() };
    Object.keys(ch).forEach(function (k) { var v = ch[k], p = k.split('|'); if (k === 'i') { d.info = v; return; }
      if (p[0] === 'p') { var id = p.slice(1).join('|'); d.pays = d.pays.filter(function (x) { return x && x.id !== id; }); if (v) d.pays.push(v); return; }
      if (p[0] !== 'c') return; var c = d.cells[p[1]] = d.cells[p[1]] || {}, one = {}; one[p.slice(2).join('|')] = v; putCells(c, one); if (!Object.keys(c).length) delete d.cells[p[1]]; });
    return d;
  }
  function triPut(a, b) {
    var put = {}, ids = {}, gone = {}, o = outR();
    Object.keys(b).forEach(function (id) { if (a[id] === b[id]) return; var back = !!o['tri|' + id + '|x'], x = a[id] && !back ? triFlat(JSON.parse(a[id])) : {}, y = triFlat(JSON.parse(b[id])); ids[id] = 1; if (back) gone['tri|' + id + '|x'] = o['tri|' + id + '|x'];
      Object.keys(Object.assign({}, x, y)).forEach(function (k) { if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) put['tri|' + id + '|' + k] = y[k] === undefined ? null : y[k]; }); });
    Object.keys(a).forEach(function (id) { if (!(id in b)) { ids[id] = 1; put['tri|' + id + '|x'] = 1; } });   // 'x' = 통째로 지움
    if (Object.keys(gone).length) outDrop(gone); outPut(put); Object.keys(ids).forEach(triFlush);
  }
  function syncTrials(k, was) {
    var ov = {}; ov[k] = jsv(was, k === 'academy.attCells' ? {} : []);
    var a = trialData(ov), b = trialData(); if (!Object.keys(a).length && !Object.keys(b).length) return;
    if (!A.trialReady && A.trialTried) { toast('체험레슨을 저장하려면 Supabase에서 010 SQL을 먼저 실행해 주세요'); return; }
    triPut(a, b);
  }
  var triBusy = {};
  function triFlush(id) {
    if (triBusy[id]) { triBusy[id] = 2; return; }
    var pre = 'tri|' + id + '|', W = outWait(pre), ks = Object.keys(W); if (!ks.length) return;
    triBusy[id] = 1;
    var end = function (r) { var again = triBusy[id] === 2, er = r && r.error; delete triBusy[id];
      if (!er) { outDone(W); unsentDel('tri', id); if (again) triFlush(id); return; }
      report(r, '체험레슨 저장'); if (dead(er)) { outDrop(W); unsentDel('tri', id); } else unsentAdd('tri', id, function () {}); };
    (W[pre + 'x'] ? Promise.resolve(sb.from('trials').delete().eq('id', id)) : casRow('trials', { id: id }, 'data', function (cur) {
      var ch = {}; ks.forEach(function (k) { ch[k.slice(pre.length)] = W[k].v; }); var d = triMerge(cur || {}, ch); return d.info ? d : undefined;   // 정보가 없으면 다른 기기에서 지운 체험
    })).then(end, function (e) { end(errOf(e)); });
  }
  function overTrials(rows, t0) {
    var o = outOver('tri|', t0), g = {}; Object.keys(o).forEach(function (k) { var p = k.split('|'); (g[p[1]] = g[p[1]] || {})[p.slice(2).join('|')] = o[k]; });
    var out = rows.map(function (r) { var id = String(r.id), ch = g[id]; if (!ch) return r; delete g[id]; return ch.x ? null : { id: r.id, data: triMerge(r.data || {}, ch) }; }).filter(Boolean);
    Object.keys(g).forEach(function (id) { if (!g[id].x && g[id].i) out.push({ id: id, data: triMerge({}, g[id]) }); }); return out;
  }
  // ---------- 수업일지·업무일지·MEMO (011 SQL, log_notes): 'kind|ym|k1|k2' → 글 ----------
  function logFlat(ov) {
    var o = {}, rd = function (k) { if (ov && k in ov) return ov[k] || {}; try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
    var C = rd('academy.classLog'), W = rd('academy.workLog'), M = rd('academy.workMemo');
    Object.keys(C).forEach(function (ym) { Object.keys(C[ym] || {}).forEach(function (k1) { var d = ((C[ym] || {})[k1] || {}).d || {}; Object.keys(d).forEach(function (k2) { if (d[k2]) o[['class', ym, k1, k2].join('|')] = String(d[k2]); }); }); });
    Object.keys(W).forEach(function (ym) { var v = W[ym];
      if (Array.isArray(v)) { var t = {}; v.forEach(function (x) { if (x && x.d && x.text) t[x.d] = (t[x.d] ? t[x.d] + '\n' : '') + x.text; }); v = t; }
      Object.keys(v || {}).forEach(function (k2) { if (v[k2]) o[['work', ym, '', k2].join('|')] = String(v[k2]); }); });
    Object.keys(M).forEach(function (ym) { if (typeof M[ym] === 'string' && M[ym]) o[['workmemo', ym, '', ''].join('|')] = M[ym]; });
    // 출석부 MEMO (강사마다 하나, 달과 상관없음): kind 'attmemo', ym '-', k1 = 강사 이름
    var T = rd('academy.attMemo'); Object.keys(T).forEach(function (t) { if (typeof T[t] === 'string' && T[t]) o[['attmemo', '-', t, ''].join('|')] = T[t]; });
    var BS = rd('academy.bellSeen'); Object.keys(BS).forEach(function (t) { if (+BS[t]) o[['bellseen', '-', t, ''].join('|')] = String(+BS[t]); });
    return o;
  }
  function logWrite(flat) {
    var C = {}, W = {}, M = {}, T = {}, BS = {}; try { BS = JSON.parse(localStorage.getItem('academy.bellSeen') || '{}') || {}; if (typeof BS !== 'object') BS = {}; } catch (e) {}
    Object.keys(flat).forEach(function (k) { var p = k.split('|'), v = flat[k]; if (!v) return;
      if (p[0] === 'class') { var a = (C[p[1]] = C[p[1]] || {}), b = (a[p[2]] = a[p[2]] || { d: {} }); b.d[p[3]] = v; }
      else if (p[0] === 'work') (W[p[1]] = W[p[1]] || {})[p[3]] = v;
      else if (p[0] === 'workmemo') M[p[1]] = v;
      else if (p[0] === 'attmemo') T[p[2]] = v;
      else if (p[0] === 'bellseen') BS[p[2]] = Math.max(+v || 0, +BS[p[2]] || 0); });
    rawSet('academy.bellSeen', JSON.stringify(BS));
    rawSet('academy.attMemo', JSON.stringify(T));
    rawSet('academy.classLog', JSON.stringify(C)); rawSet('academy.workLog', JSON.stringify(W)); rawSet('academy.workMemo', JSON.stringify(M));
  }
  function syncLogs(k, was) {
    if (!A.logReady && A.logTried) { toast('수업일지·업무일지를 서버에 저장하려면 Supabase에서 011 SQL을 먼저 실행해 주세요'); return; }
    var ov = {}; ov[k] = jsv(was, {}); var a = logFlat(ov), b = logFlat(), put = {};
    Object.keys(Object.assign({}, a, b)).forEach(function (x) { if (a[x] !== b[x]) put['log|' + x] = b[x] || null; });
    outPut(put); logFlush();
  }
  var logBusy = 0;
  function logFlush() {
    if (logBusy) { logBusy = 2; return; }
    var W = outWait('log|'), ks = Object.keys(W), up = ks.filter(function (k) { return W[k].v; }), del = ks.filter(function (k) { return !W[k].v; }); if (!ks.length) return;
    logBusy = 1; var now = new Date().toISOString(), at = function (k) { var p = k.slice(4).split('|'); return { kind: p[0], ym: p[1], k1: p[2] || '', k2: p[3] || '' }; };
    var jobs = del.map(function (k) { var q = at(k); return Promise.resolve(sb.from('log_notes').delete().eq('kind', q.kind).eq('ym', q.ym).eq('k1', q.k1).eq('k2', q.k2)).then(function (r) { return each([k], r); }, function (e) { return each([k], errOf(e)); }); });
    if (up.length) jobs.push(Promise.resolve(sb.from('log_notes').upsert(up.map(function (k) { return Object.assign(at(k), { body: W[k].v, updated_by: A.staff.id, updated_at: now }); }), { onConflict: 'kind,ym,k1,k2' })).then(function (r) { return each(up, r); }, function (e) { return each(up, errOf(e)); }));
    Promise.all(jobs).then(function (x) { var again = logBusy === 2; logBusy = 0; outEnd('log', W, [].concat.apply([], x), '일지 저장'); if (again) logFlush(); });
  }
  function syncClog(list) {
    if (!A.clogReady) return;
    var seen = known.clog = known.clog || {}, up = [];
    (list || []).forEach(function (e) { if (!e || !e.id || seen[e.id]) return; seen[e.id] = 1; up.push({ local_id: e.id, at: new Date(e.at).toISOString(), who: e.who, tab: e.tab, ym: e.ym, rid: String(e.rid), name: e.name, k: e.k, a: e.a, b: e.b }); });
    if (up.length) sb.from('cell_log').upsert(up, { onConflict: 'local_id', ignoreDuplicates: true }).then(function (r) { if (!(r && r.error) || r.error.code === '23505') return;
      if (!r.error.code) { up.forEach(function (u) { delete seen[u.local_id]; }); return; }   // 인터넷이 잠깐 끊김 → 다음 기록 때 같이 다시 보냄
      console.warn('변경 기록', r.error); toast('변경 기록 저장 안 됨: ' + (r.error.message || r.error.code || '')); });
  }
  function syncPlans(all, prev) {
    Object.keys(all || {}).forEach(function (nm) { var sid = sidOfName(nm); if (!sid || prev[nm] === all[nm]) return;
      keepTry('plan|' + sid, function () { return sb.from('ticket_plans').upsert({ student_id: sid, plan_date: all[nm], updated_by: A.staff.id, updated_at: new Date().toISOString() }, { onConflict: 'student_id' }); }, '레슨시작일 예정'); });
    Object.keys(prev || {}).forEach(function (nm) { if (nm in all) return; var sid = sidOfName(nm); if (sid) keepTry('plan|' + sid, function () { return sb.from('ticket_plans').delete().eq('student_id', sid); }, '레슨시작일 예정'); });
  }
  // 직원명부·수강과목: 새 줄은 insert(번호를 받아 id를 바꿔 둠), 바뀐 줄은 update, 빠진 줄은 delete
  function idxList(list) { var o = {}; (list || []).forEach(function (e) { o[e.id] = JSON.stringify(e); }); return o; }
  // 관리자 권한(admin)은 화면에서 바꾸지 않고 Supabase에서 직접 켠다. 불러온 값을 그대로 다시 보내 지워지지 않게 함 (006 SQL 전에는 칸이 없어 보내지 않음)
  var hasAdminCol = false, hasLoginCol = false;
  var hasColorCol = false;  // 강사 이름 색(color)은 007 SQL을 실행해야 생긴다
  function empFromRow(r) { if (r && 'login_id' in r) hasLoginCol = true; if (r && 'admin' in r) hasAdminCol = true; if (r && 'color' in r) hasColorCol = true; return { id: 'E' + r.id, seq: r.seq, role: r.role, titles: r.titles && r.titles.length ? r.titles : [r.role], name: r.name, phone: r.phone || '', addr: r.addr || '', duty: r.duty || '', email: r.email || '', loginId: r.login_id || '', subjects: r.subjects || [], tab: r.tab !== false, hire: r.hire_date || '', leave: r.leave_date || '', leaveReason: r.leave_reason || '', memo: r.memo || '', admin: !!r.admin, color: r.color || '', linked: !!r.user_id }; }
  function empToRow(e) { var o = { seq: e.seq, role: e.role, titles: e.titles || [e.role], name: e.name, phone: e.phone || null, addr: e.addr || null, duty: e.duty || null, email: e.email || null, subjects: e.subjects || [], tab: e.tab !== false, hire_date: e.hire || null, leave_date: e.leave || null, leave_reason: e.leaveReason || null, memo: e.memo || null }; if (hasAdminCol) o.admin = !!e.admin; if (hasLoginCol) o.login_id = e.loginId || null; if (hasColorCol) o.color = e.color || null; else if (e.color) toast('강사 이름 색을 저장하려면 Supabase에서 007 SQL을 먼저 실행해 주세요'); return o; }
  var pending = {};
  function syncRows(list, old, table, P, toRow, key) {
    if (!A.staff || A.staff.role !== 'owner') { toast('원장님만 바꿀 수 있습니다'); return; }
    var prev = idxList(old), now = {}, re = new RegExp('^' + P + '\\d+$');
    list.forEach(function (e, i) {
      now[e.id] = JSON.stringify(e);
      if (!re.test(e.id)) {
        if (pending[e.id]) return; pending[e.id] = 1;
        sb.from(table).insert(toRow(e, i)).select('id').single().then(function (r) {
          delete pending[e.id]; report(r, '저장'); if (!r.data) return;
          var nid = P + r.data.id, cur = [];
          try { cur = JSON.parse(localStorage.getItem(key) || '[]'); } catch (x) {}
          cur.forEach(function (x) { if (x.id === e.id) x.id = nid; });
          rawSet(key, JSON.stringify(cur));
          if (A.onIds) A.onIds(e.id, nid);
        });
      } else if (prev[e.id] !== now[e.id]) {
        keepTry('row|' + table + '|' + e.id, function () { return sb.from(table).update(toRow(e, i)).eq('id', +e.id.slice(P.length)); }, '저장');
      }
    });
    Object.keys(prev).forEach(function (id) { if (!now[id] && re.test(id)) keepTry('row|' + table + '|' + id, function () { return sb.from(table).delete().eq('id', +id.slice(P.length)); }, '삭제'); });
  }
  // 직원 ↔ 로그인 계정 연결 (계정은 Supabase 대시보드에서 먼저 만듦)
  A.linkAccount = function (empId, mail) {
    var n = +String(empId).replace(/^E/, '');
    if (!n) return Promise.resolve('no_employee');
    return sb.rpc('link_employee_account', { emp: n, mail: mail }).then(function (r) { if (r.error) { report(r, '계정 연결'); return 'error'; } return r.data; });
  };
  function saveLesson(e) {
    var sid = sidOfName(e.name); if (!sid) return;
    A.busy++; var done = function () { A.busy = Math.max(0, A.busy - 1); };
    var v = {}; ['days', 'times', 'stick', 'teacher', 'part'].forEach(function (k) { if (e[k] !== undefined) v[k] = e[k]; });
    if (e.prev) v._prev = e.prev;
    if (e.line && e.line !== 1) v.line = e.line;
    idMap[e.id] = sb.from('student_terms').insert({ student_id: sid, section: 'lesson', from_date: e.from, value: v, created_by: A.staff.id }).select('id').single()
      .then(function (r) { done(); report(r, '수업 정보 변경'); return r.data ? r.data.id : null; }, function () { done(); return null; });
    return idMap[e.id];
  }
  function saveStatus(e) {
    var sid = sidOfName(e.name); if (!sid) return;
    // 저장이 끝나기 전에 다른 페이지로 가면 기록이 끊기므로, 끝날 때까지 이동을 기다리게 한다 (A.busy)
    A.busy++;
    var done = function () { A.busy = Math.max(0, A.busy - 1); };
    var p1 = idMap[e.id] = sb.from('status_changes').insert({ student_id: sid, kind: e.kind, date: e.date, reason: e.reason || null, ticket: e.ticket || null, created_by: A.staff.id }).select('id').single()
      .then(function (r) { report(r, '휴원·퇴원 처리'); return r.data ? r.data.id : null; });
    var p2 = sb.from('students').update({ status: e.kind === 'back' ? 'act' : e.kind }).eq('id', sid).then(function (r) { report(r, '원생 상태'); if (A.data && A.data.byId && A.data.byId[sid]) A.data.byId[sid].status = e.kind === 'back' ? 'act' : e.kind; });
    Promise.all([p1, p2]).then(function () { try { rawSet('academy.cache', JSON.stringify({ staff: A.staff, data: A.data })); } catch (x) {} done(); }, done);
    return p1;
  }

  // ---------- 수강생대장에서 부르는 저장 ----------
  function studentRow(rec) {
    var ex = rec.extra || {};
    return { reg_no: rec.id, name: rec.name, guardian: rec.guardian || null, phone: rec.phone || null, gphone: rec.gphone || null, birth: anyToYmd(ex.birth), gender: ex.gender || null, age_group: rec.age || null, addr: ex.addr || null, memo: rec.note || null, join_date: anyToYmd(rec.join) };
  }
  function termsOf(rec) {
    var ex = rec.extra || {}, fl = rec.flags || {};
    var times = {};
    Object.keys(ex.times || {}).forEach(function (d) { var m = /^(\d{1,2}):(\d{2})$/.exec(ex.times[d]); if (m && SHORT[d]) { var h = +m[1]; times[SHORT[d]] = ('0' + (h < 12 ? h + 12 : h)).slice(-2) + ':' + m[2]; } });
    return {
      lesson: { days: (rec.days || []).map(function (d) { return SHORT[d]; }).filter(Boolean), times: times, stick: !!ex.stickBox, teacher: rec.teacher || '', part: rec.part || '' },
      fee: { flags: { pro: fl.pro ? 1 : 0 }, extra: { count: ex.count, dur: ex.dur, unit: ex.unit, pay: ex.pay, total: ex.total } },
      cash: { flags: { cash: fl.cash ? 1 : 0 }, extra: { cashType: ex.cashType || 'person', cashNo: ex.cashNo || '' } }
    };
  }
  // 새 원생: 화면 목록에 바로 넣고 Supabase에 저장
  A.busy = 0;
  // 저장이 끝나기 전에 다른 페이지로 넘어가면 새 페이지가 덜 저장된 데이터를 불러온다 → 저장이 끝난 뒤 넘어간다
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || !/\.html([?#].*)?$/.test(a.getAttribute('href') || '')) return;
    // 방금 찍은 출결·수납을 보내는 중이면 말없이 잠깐(1.5초까지) 기다렸다 넘어감 (못 보내도 편지함에 남아 다음 화면에서 이어서 보냄)
    var soft = !A.busy, t0 = Date.now(); if (soft && !Object.keys(outWait('')).length) return;
    e.preventDefault(); if (!soft) toast('저장하는 중이에요. 끝나면 넘어갑니다');
    var go = a.href, t = setInterval(function () { if (soft ? (!Object.keys(outWait('')).length || Date.now() - t0 > 1500) : !A.busy) { clearInterval(t); location.href = go; } }, soft ? 60 : 150);
  }, true);
  // 다른 탭(창)에서 데이터를 새로 불러오면 이 탭도 바로 바꾼다 (원생 등록·삭제 등)
  window.addEventListener('storage', function (e) {
    if (e.key === 'academy.stuLines' && A.data) { applyLines(); document.dispatchEvent(new CustomEvent('academy:data')); rerender(); return; }
    if (e.key !== 'academy.cache' || !e.newValue || !A.data) return;
    try { var c = JSON.parse(e.newValue); if (c && c.data) { A.data = c.data; applyLines(); document.dispatchEvent(new CustomEvent('academy:data')); rerender(); } } catch (x) {}
  });
  A.addStudent = function (rec) {
    var raw = Object.assign({}, rec, { dbId: null });
    A.data.students.push(raw);
    A.busy++;
    var end = function (v) { A.busy = Math.max(0, A.busy - 1); return v; };
    // 다른 기기에서 먼저 쓴 등록번호면 서버의 가장 큰 번호 다음으로 다시 (번호를 직접 정했으면 그대로 알림)
    var ins = function (n) {
      return Promise.resolve(sb.from('students').insert(studentRow(rec)).select('*').single()).then(function (r) {
        if (!(r && r.error && r.error.code === '23505' && n < 5)) return r;
        // 앞서 누른 것이 사실은 들어가 있었으면(답만 못 받음) 그 원생으로 이어서
        return Promise.resolve(sb.from('students').select('*').eq('reg_no', rec.id).maybeSingle()).then(function (h) { if (h && h.data && h.data.name === rec.name) return { data: h.data, was: true }; if (rec.manualId) return r;
        return Promise.resolve(sb.from('students').select('reg_no').order('reg_no', { ascending: false }).limit(1)).then(function (m) { var x = m && m.data && m.data[0] && +m.data[0].reg_no; if (!x) return r; rec.id = raw.id = x + 1; return ins(n + 1); }); });
      });
    };
    var again = function (fn, n) { return Promise.resolve(fn()).then(function (q) { return q && q.error && n < 5 ? new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return again(fn, n + 1); }) : q; }); };
    return ins(0).then(function (r) {
      report(r, '원생 등록'); if (!r.data) { A.data.students = A.data.students.filter(function (x) { return x !== raw; }); return null; }
      raw.dbId = r.data.id; A.data.byId[r.data.id] = r.data; A.data.byName[r.data.name] = r.data;
      try { addEv(rec.name, '신규 등록 (' + md(anyToYmd(rec.join) || '') + ') · ' + (rec.teacher || '') + ' ' + dayTxt(rec.days || [], (rec.extra || {}).times), anyToYmd(rec.join), 0, [rec.teacher || ''].concat(((rec.extra || {}).lines || []).map(function (L) { return L && L.teacher; }).filter(Boolean))); } catch (e) {}
      // 같은 등록번호를 쓰던(지운) 원생의 과목 2가 새 원생에게 붙지 않게, 과목이 하나면 비움
      try { linesPut(rec.id, { lines: (rec.extra || {}).lines || [], mainEnd: (rec.extra || {}).mainEnd || '' }); } catch (e) {}
      var from = anyToYmd(rec.join) || dayStr(), T = termsOf(rec);
      return (r.was ? Promise.resolve(sb.from('student_terms').select('id').eq('student_id', r.data.id).limit(1)) : Promise.resolve({})).then(function (z) { return z.data && z.data.length ? {} : again(function () { return sb.from('student_terms').insert(['lesson', 'fee', 'cash'].map(function (k) { return { student_id: r.data.id, section: k, from_date: from, value: T[k], created_by: A.staff.id }; })); }, 0); })
        .then(function (q) { report(q, '원생 등록(수업·수강료)'); return Promise.resolve(A.load()).then(function () { return r.data.id; }, function () { return r.data.id; }); });
    }).then(end, function (e) { end(); throw e; });
  };
  // 원생 정보 수정: 기본 정보는 바로, 수강료·현금영수증 날짜별 변경은 student_terms에 (수업 정보는 lessonChanges로 따로 저장됨)
  A.saveEdit = function (reg, basic, newHist, dropHids) {
    var sid = sidOfReg(reg); if (!sid) return;
    try { linesPut(reg, (basic || {}).extra); } catch (e) {}
    var raw = A.data.students.find(function (x) { return x.id === reg; });
    try { var SN = { lesson: '수업 정보', fee: '수강료·반', cash: '현금영수증' }; addEv((basic && basic.name) || (raw && raw.name) || '', '원생 정보 수정' + ((newHist || []).length ? ' · ' + newHist.map(function (h) { return (SN[h.sec] || h.sec) + ' 변경 (' + md(h.from) + '부터)'; }).join(', ') : '') + ((dropHids || []).length ? ' · 예정 변경 취소' : ''), (newHist && newHist[0] && newHist[0].from) || '', 0, raw ? evTeachers(raw.name) : null); } catch (e) {}
    if (raw) { var keep = Object.assign({}, raw.extra); Object.assign(raw, mergeRec(raw, basic)); raw.extra = Object.assign(keep, (basic || {}).extra); }
    var row = studentRow(Object.assign({}, raw || {}, basic, { id: reg, extra: Object.assign({}, (raw || {}).extra, (basic || {}).extra) }));
    delete row.reg_no;
    var nm0 = (A.data.byId[sid] || {}).name, ren = !!nm0 && !!row.name && nm0 !== row.name;
    if (ren) renameLocal(sid, nm0, row.name);
    var renDone = false; keepTry('stu|' + sid, function () { return Promise.resolve(sb.from('students').update(row).eq('id', sid)).then(function (r) { if (ren && !renDone && !(r && r.error)) { renDone = true; renameSettings(nm0, row.name); } return r; }); }, '원생 정보 수정').then(function (r) { if (ren && r && r.error && !redoQ['stu|' + sid]) renameLocal(sid, row.name, nm0); });
    (dropHids || []).forEach(function (h) { A.deleteTerm(h); });
    // 날짜별 변경(반·수강료 등)은 저장되는 대로 이 브라우저의 데이터·캐시에도 넣어 출석부가 새로고침 없이 바로 쓰게 한다
    var HS = A.data.hist = A.data.hist || {}, L = HS[reg] = (HS[reg] || []).filter(function (h) { return (dropHids || []).indexOf(h.hid) < 0; });
    A.busy++;
    var ps = (newHist || []).map(function (h) {
      var got; idMap[h.hid] = new Promise(function (ok) { got = ok; });
      return keepTry('term|' + h.hid, function () { return Promise.resolve(sb.from('student_terms').insert({ student_id: sid, section: h.sec, from_date: h.from, value: h.patch, created_by: A.staff.id }).select('id').single())
        .then(function (r) { if (r && r.data) { L.push({ hid: 'T' + r.data.id, sec: h.sec, from: h.from, prev: h.prev, patch: h.patch }); got(r.data.id); } return r; }); }, '날짜별 변경');
    });
    Promise.all(ps).then(function () {
      try { rawSet('academy.cache', JSON.stringify({ staff: A.staff, data: A.data })); } catch (e) {}
      A.busy = Math.max(0, A.busy - 1); rerender();
    }, function () { A.busy = Math.max(0, A.busy - 1); });
  };
  // 이름을 바꾸면: 이 화면의 이름 찾기표와 이름으로 이어진 기록(수납·수업 변경·휴원/복귀·레슨시작일 예정)도 바로 새 이름으로 (서버는 원생 번호로 이어져 있어 그대로)
  function renameLocal(sid, a, b) {
    var st = A.data.byId[sid]; if (!st) return; delete A.data.byName[a]; st.name = b; A.data.byName[b] = st;
    ['academy.payments', 'academy.lessonChanges', 'academy.statusChanges'].forEach(function (k) { var L = jsv(localStorage.getItem(k), []), hit = false; L.forEach(function (e) { if (e && e.name === a && e.kind !== 'trial') { e.name = b; hit = true; } }); if (hit) rawSet(k, JSON.stringify(L)); });
    var TP = jsv(localStorage.getItem('academy.ticketPlans'), {}); if (a in TP) { TP[b] = TP[a]; delete TP[a]; rawSet('academy.ticketPlans', JSON.stringify(TP)); }
  }
  // 이름으로 저장된 설정(수납 안내 발송 기록·메모, 새 원생 점, 미납 정리, 드럼스틱 보관함)의 이름 바꾸기. b가 없으면(원생 삭제) 지움
  function renameSettings(a, b) {
    clMute = true;
    try {
      ['academy.payNotice', 'academy.noticeNew'].forEach(function (k) { var o = jsv(localStorage.getItem(k), {}); if (!(a in o)) return; if (b) o[b] = o[a]; delete o[a]; localStorage.setItem(k, JSON.stringify(o)); });
      var W = jsv(localStorage.getItem('academy.writeOffs'), []); if (W.some(function (x) { return x && x.name === a; })) localStorage.setItem('academy.writeOffs', JSON.stringify(b ? W.map(function (x) { return x && x.name === a ? Object.assign({}, x, { name: b }) : x; }) : W.filter(function (x) { return !(x && x.name === a); })));
      var S = jsv(localStorage.getItem('academy.stickBox'), null), hit = S && (S.slots || []).some(function (L) { return (L || []).indexOf(a) >= 0; }); if (hit && b) { S.slots = S.slots.map(function (L) { return (L || []).map(function (n) { return n === a ? b : n; }); }); localStorage.setItem('academy.stickBox', JSON.stringify(S)); }
    } catch (e) { console.warn(e); }
    clMute = false;
  }
  // 휴원·퇴원 날짜 고치기
  A.updateStatusDate = function (localId, date) { dbIdOf(localId).then(function (n) { if (n) keepTry('sdate|' + n, function () { return sb.from('status_changes').update({ date: date }).eq('id', n); }, '휴원·퇴원 날짜 고치기'); }); };
  A.deleteTerm = function (hid) { dbIdOf(hid).then(function (n) { if (n) keepTry('del|student_terms|' + n, function () { return sb.from('student_terms').delete().eq('id', n); }, '예정 취소'); }); };
  // 원생 삭제: 수업 정보·휴원/퇴원·출결·수납·수강권 계획은 표 연결(on delete cascade)로 같이 지워진다. 변경 기록도 지운 뒤 전체를 다시 불러온다
  A.deleteStudent = function (reg) {
    var sid = sidOfReg(reg); if (!sid) return Promise.resolve(false);
    var rr = A.data.students.find(function (x) { return x.id === reg; }), nmD = (rr && rr.name) || '';
    try { if (rr) addEv(nmD, '원생 삭제'); } catch (e) {}
    return sb.from('activity_log').delete().eq('student_id', sid)
      .then(function () { return sb.from('students').delete().eq('id', sid); })
      .then(function (r) { if (report(r, '원생 삭제').error) return false;
        // 이름·등록번호로 저장된 것도 정리 (같은 이름·번호의 새 원생에게 붙지 않게)
        try { renameSettings(nmD, ''); linesPut(reg, { lines: [] }); var o = outR(), dr = {}; Object.keys(o).forEach(function (k) { if (k.indexOf('att|') === 0 ? k.split('|')[2] === 'D' + sid : k.indexOf('pay|') === 0 && o[k].v && o[k].v.s === sid) dr[k] = o[k]; }); outDrop(dr); } catch (e) { console.warn(e); }
        return Promise.resolve(A.load()).then(function () { return true; }); });
  };
  A.logEvent = function (reg, item) {
    var sid = sidOfReg(reg); if (!sid) return;
    sb.from('activity_log').insert({ staff_id: A.staff.id, kind: item.kind || 'edit', student_id: sid, detail: item }).then(function (r) { report(r, '변경 기록'); });
  };
  // 샘플 원생을 한 번에 넣기 (시험용). list = 수강생대장 enrich 된 원생들
  A.seed = function (list) {
    var rows = list.map(function (s) { var r = studentRow(Object.assign({}, s, { extra: Object.assign({}, s.extra, { birth: s.birth, addr: s.addr, gender: s.gender }) })); return r; });
    return sb.from('students').insert(rows).select('id,reg_no').then(function (r) {
      if (report(r, '샘플 원생').error) throw r.error;
      var idOf = {}; r.data.forEach(function (x) { idOf[x.reg_no] = x.id; });
      var terms = [], stats = [];
      list.forEach(function (s) {
        var sid = idOf[s.id]; var from = anyToYmd(s.join) || '2020-01-01';
        var times = {}; var segs = (s.timeTxt || '').split(' · ').filter(Boolean), days = s.days || [];
        segs.forEach(function (seg, i) { var m = /(\d{1,2}):(\d{2})/.exec(seg); if (!m) return; var d = days[i]; if (days.length > 1) { var lt = seg.trim().split(' ')[0]; d = days.find(function (x) { return (x === '변동' ? 'R' : x[0]) === lt; }) || d; } if (d) times[d] = m[1] + ':' + m[2]; });
        var T = termsOf(Object.assign({}, s, { extra: Object.assign({}, s.extra, { times: times, stickBox: s.stick, count: s.count, dur: s.dur, unit: s.unit, pay: s.pay, total: s.total }), flags: Object.assign({}, s.flags, { pro: s.cls === 'pro' ? 1 : 0, cash: s.cashOn ? 1 : 0 }) }));
        ['lesson', 'fee', 'cash'].forEach(function (k) { terms.push({ student_id: sid, section: k, from_date: from, value: T[k], created_by: A.staff.id }); });
        if (s.backDate) stats.push({ student_id: sid, kind: 'back', date: anyToYmd(s.backDate), created_by: A.staff.id });
        if (s.status === 'rest') stats.push({ student_id: sid, kind: 'rest', date: anyToYmd(s.restDate) || from, reason: s.restReason || null, ticket: s.restTicket || null, created_by: A.staff.id });
        if (s.status === 'out') stats.push({ student_id: sid, kind: 'out', date: anyToYmd(s.leave) || from, reason: s.leaveReason || null, created_by: A.staff.id });
      });
      return sb.from('student_terms').insert(terms).then(function (q) {
        if (report(q, '샘플 수업 정보').error) throw q.error;
        return stats.length ? sb.from('status_changes').insert(stats).then(function (w) { report(w, '샘플 휴원·퇴원'); }) : null;
      }).then(function () {
        var upd = list.filter(function (s) { return s.status !== 'act'; });
        return Promise.all(upd.map(function (s) { return sb.from('students').update({ status: s.status }).eq('id', idOf[s.id]); }));
      }).then(function () { return A.load(); });
    });
  };

  // 페이지를 옮길 때: 로그인되어 있고 이 창에 저장해 둔 데이터가 있으면 바로 보여 주고, 뒤에서 확인·새로 불러오기
  var TOKEN_KEY = 'sb-' + URL.replace(/^https:\/\//, '').split('.')[0] + '-auth-token';
  (function restore() {
    var c = null;
    try { if (localStorage.getItem(TOKEN_KEY)) c = JSON.parse(localStorage.getItem('academy.cache') || 'null'); } catch (e) {}
    if (!c || !c.data || !c.staff) return;
    A.data = c.data; A.staff = c.staff; A.ready = true; A.fromCache = true;
  })();
  function start() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    if (A.fromCache) { showUser(A.staff); check(true); return; }
    showLogin(); loading(true);   // 확인이 끝날 때까지 화면을 가린다 (로그인 칸은 로그인이 필요할 때만)
    check();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  // ── 다른 컴퓨터·휴대폰에서 넣은 내용을 저절로 다시 불러오기 ──
  // 화면을 보고 있을 때 90초마다, 다른 앱·탭에 갔다가 돌아오면 바로(20초 지났으면). 글자를 치는 중·창(팝업)이 열려 있을 때·방금 저장한 직후(8초)·저장 중에는 미룬다.
  // 수납 안내·수강생대장은 숨은 출석부(아래 calc 창)가 불러오고 계산해 주므로 스스로는 안 불러온다 (내용은 storage 이벤트로 받음).
  var CALC_HOST = window === window.top && /(notice|notice-list|students|stats)\.html$/.test(location.pathname);
  // 화면 안에 숨겨 띄운 출석부 중 계산 창(calc)만 스스로 새로 불러오고, 나머지(통계 세기·수강 내역 팝업·시트)는 저장소 알림으로 받음 (같은 내용을 두 번씩 불러오지 않게)
  var SUB_WIN = window !== window.top && !/[?&]calc=/.test(location.search);
  var lastLoad = Date.now(), loadingNow = false;
  function busyNow() {
    if (!A.ready || !A.staff || loadingNow || A.busy) return true;
    if ((A.lastWrite && Date.now() - A.lastWrite < 8000) || wroteSince(Date.now() - 5000)) return true;
    if (window === window.top) {
      var a = document.activeElement;
      if (a && !a.readOnly && (a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable || (a.tagName === 'INPUT' && a.type !== 'checkbox' && a.type !== 'button')) && (Date.now() - keyAt < 180000 || dirty(a))) return true;
      if (document.querySelector('[role="dialog"]:not([hidden])')) return true;
    }
    return false;
  }
  function refresh() {
    if (CALC_HOST || SUB_WIN || document.hidden || busyNow()) return;
    if (A.unsentCount && A.unsentCount()) { resend(); return; }
    loadingNow = true; lastLoad = Date.now();
    Promise.resolve(A.load()).then(function () { loadingNow = false; rerender(); }, function () { loadingNow = false; });
  }
  setInterval(function () { if (Date.now() - lastLoad >= 90000) refresh(); }, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - lastLoad >= 20000) refresh(); });
  document.addEventListener('academy:data', function () { lastLoad = Date.now(); });

  // ── 실시간 반영 (012 SQL로 attendance_cells 알림 켬): 다른 사람이 출결·수납 칸을 저장하면 1~2초 안에 이 화면에도 ──
  // 칸은 바로 바꿔 넣고, 수납 기록 등 나머지는 3초 뒤 한 번 다시 불러옴(refresh, 바쁘면 미룸). 글자 입력 중·창이 열려 있으면 다시 그리기만 미룸.
  var rtChan = null, rtDraw = false, rtCells = false, rtLoadT = 0;
  function rtApply(row, gone) {
    if (!row || row.student_id == null || !row.ym || !A.data || !A.data.byId[row.student_id]) return;
    var sk = 'D' + row.student_id, o = {}, ac = jsv(localStorage.getItem('academy.attCells'), {}), cur = (ac[row.ym] || {})[sk] || {};
    o[row.ym] = {}; if (!gone && row.cells && Object.keys(row.cells).length) o[row.ym][sk] = row.cells;
    // 이 기기에서 방금 넣은(보내는 중이거나 막 들어간) 칸은 얹음 → 알림이 조금 늦게 와도 사라지지 않음
    var mine = outOver('att|' + row.ym + '|' + sk + '|', Date.now() - 10000), ch = {}; Object.keys(mine).forEach(function (k) { ch[k.split('|').slice(3).join('|')] = mine[k]; });
    var now = Object.assign({}, o[row.ym][sk] || {}); putCells(now, ch);
    // 글자 순서만 다른 같은 내용(서버 jsonb는 키 순서를 바꿈)이면 그대로 둠 = 내가 저장한 것이 되돌아온 알림
    var canon = function (v) { return v && typeof v === 'object' && !Array.isArray(v) ? '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}' : JSON.stringify(v); };
    if (canon(cur) === canon(now)) return;
    if (Object.keys(now).length) (ac[row.ym] = ac[row.ym] || {})[sk] = now; else if (ac[row.ym]) delete ac[row.ym][sk];
    rawSet('academy.attCells', JSON.stringify(ac));
    rtDraw = rtCells = true; rtTick();
    clearTimeout(rtLoadT); rtLoadT = setTimeout(function () { lastLoad = 0; refresh(); }, 3000);
  }
  function rtTick() {
    if (!rtDraw) return;
    if (A.busy) return setTimeout(rtTick, 1000);
    var c = rtCells; rtDraw = rtCells = false;
    if (c) quietly(function () { try { if (typeof comp !== 'undefined' && comp && comp._st) comp._st({ key: 'academy.attCells' }); } catch (e) { console.warn(e); } }); else rerender();
  }
  function rtStart() {
    // 숨은 계산 창(다른 화면 안)은 실시간 알림을 받지 않음: 옛 내용을 저장소에 써서 출석부 창의 방금 넣은 칸을 덮는 것 막기
    if (rtChan || CALC_HOST || window !== window.top || !A.staff || !sb.channel) return;
    rtChan = sb.channel('att-cells').on('postgres_changes', { event: '*', schema: 'public', table: 'attendance_cells' }, function (m) {
      if (m.eventType === 'DELETE') rtApply(m.old, true); else rtApply(m.new, false);
    }).subscribe(function (st) {
      if (st === 'SUBSCRIBED' && A.rtWas) { lastLoad = 0; refresh(); }   // 끊겼다 다시 이어지면 놓친 것 채우기
      if (st === 'SUBSCRIBED') A.rtWas = true;
    });
  }

  // ── 접속 표시 (Supabase Presence): 누가 지금 사이트를 보고 있는지. 'on' = 보고 있음(5분 안에 움직임), 'idle' = 자리 비움 ──
  // A.presence = { 이름: { state, page, dev, since } }, A.seen = { 이름: 마지막 접속 ms } (013 SQL staff_seen, 없으면 빈 채로)
  var pChan = null, pState = 'on', pSince = Date.now(), pAct = Date.now(), IDLE = 5 * 60000;
  A.presence = {}; A.seen = {};
  function pPage() { var m = location.pathname.match(/(\w[\w-]*)\.html$/); return m ? m[1] : 'attendance'; }
  function pDev() { return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? '휴대폰' : '컴퓨터'; }
  function pTrack() { if (pChan) pChan.track({ id: A.staff.id, name: A.staff.name, page: pPage(), dev: pDev(), state: pState, since: pSince }); }
  function pCheck() {
    var st = !document.hidden && Date.now() - pAct < IDLE ? 'on' : 'idle';
    if (st !== pState) { pState = st; pSince = st === 'idle' && !document.hidden ? pAct : Date.now(); pTrack(); }
  }
  function pSeen() {
    if (!A.staff) return;
    sb.from('staff_seen').upsert({ staff_id: A.staff.id, name: A.staff.name, at: new Date().toISOString() }).then(function () {});
  }
  function pLoadSeen() {
    sb.from('staff_seen').select('name,at').then(function (r) {
      if (r.error) return; A.seen = {}; (r.data || []).forEach(function (x) { A.seen[x.name] = Date.parse(x.at); });
      rtDraw = true; rtTick();
    });
  }
  function pStart() {
    if (pChan || window !== window.top || !A.staff || !sb.channel) return;
    pChan = sb.channel('online', { config: { presence: { key: A.staff.id } } });
    pChan.on('presence', { event: 'sync' }, function () {
      var all = pChan.presenceState(), o = {}, rank = { on: 2, idle: 1 }, was = A.presence;
      Object.keys(all).forEach(function (k) { (all[k] || []).forEach(function (m) {
        var c = o[m.name];
        if (!c || rank[m.state] > rank[c.state] || (m.state === c.state && m.state === 'idle' && m.since > c.since)) o[m.name] = { state: m.state, page: m.page, dev: m.dev, since: m.since };
      }); });
      A.presence = o;
      if (Object.keys(was).some(function (n) { return !o[n]; })) setTimeout(pLoadSeen, 1500);   // 나간 사람 마지막 접속 시간
      rtDraw = true; rtTick();
    }).subscribe(function (st) { if (st === 'SUBSCRIBED') { pTrack(); pSeen(); pLoadSeen(); } });
    ['mousemove', 'keydown', 'pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { document.addEventListener(ev, function () { pAct = Date.now(); if (pState !== 'on') pCheck(); }, { passive: true, capture: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pAct = Date.now(); pCheck(); });
    setInterval(pCheck, 20000);
    setInterval(function () { if (pState === 'on') pSeen(); }, 60000);
    window.addEventListener('pagehide', pSeen);
  }

  // ── 페이지 변경 기록 (출석부 말고 모든 페이지 공통, 014 SQL change_log) ──
  // 내용이 바뀌면(저장소 쓰기를 전후 비교) 알아보기 쉬운 줄로 남김: { id, at, who, page, lines: [글] } → 'academy.changeLog' + 서버 change_log
  // 페이지 맨 아래 '시트로 보기' 왼쪽에 '기록' 버튼을 저절로 붙이고, 누르면 오른쪽에 그 페이지 기록 칸이 열림 (새 페이지도 저절로)
  var CL_KEYS = { 'academy.payNotice': 1, 'academy.ledger': 1, 'academy.ledgerItems': 1, 'academy.payments': 1, 'academy.writeOffs': 1, 'academy.ticketPlans': 1, 'academy.siblings': 1, 'academy.sibEnds': 1, 'academy.sibFrom': 1, 'academy.perms': 1, 'academy.stickBox': 1, 'academy.cuesheet': 1 };
  var CL_PAGE_NAME = { students: '수강생대장', notice: '수납 안내', 'notice-list': '수납 안내', money: '수입·지출', settings: '설정', stats: '통계' };
  function clPage() { var p = pPage(); return p === 'notice-list' ? 'notice' : p; }
  function clOn() { var p = pPage(); return window === window.top && p !== 'attendance' && p !== 'sheet' && p !== 'money-sheet'; }
  function jp(v, d) { try { var x = JSON.parse(v || 'null'); return x == null ? d : x; } catch (e) { return d; } }
  function won(n) { n = +n || 0; return n.toLocaleString('ko-KR'); }
  function md(ds) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(ds || ''); return m ? (+m[2]) + '/' + (+m[3]) : (ds || ''); }
  function q(s) { s = s == null ? '' : String(s); return s === '' ? '(빈칸)' : s; }
  function clDescribe(k, ov, nv) {
    var L = [];
    if (k === 'academy.stickBox') {
      var CIR = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯', s0 = (jp(ov, {}).slots || []), s1 = (jp(nv, {}).slots || []), at0 = {}, at1 = {};
      s0.forEach(function (L, i) { (L || []).forEach(function (n) { at0[n] = i; }); }); s1.forEach(function (L, i) { (L || []).forEach(function (n) { at1[n] = i; }); });
      Object.keys(Object.assign({}, at0, at1)).forEach(function (n) {
        if (!(n in at0)) L.push('드럼스틱 보관함 · ' + n + ' ' + CIR[at1[n]] + '번에 넣음');
        else if (!(n in at1)) L.push('드럼스틱 보관함 · ' + n + ' 뺌 (' + CIR[at0[n]] + '번)');
        else if (at0[n] !== at1[n]) L.push('드럼스틱 보관함 · ' + n + ' ' + CIR[at0[n]] + ' → ' + CIR[at1[n]] + '번');
      });
      if (!L.length && JSON.stringify(s0) !== JSON.stringify(s1)) L.push('드럼스틱 보관함 · 칸 안 순서 바꿈');
      if (JSON.stringify(jp(ov, {}).style || {}) !== JSON.stringify(jp(nv, {}).style || {})) L.push('드럼스틱 보관함 · 글자 크기·굵기·아래 글 바꿈');
      return L;
    }
    if (k === 'academy.cuesheet') {
      var W0 = jp(ov, {}) || {}, W1 = jp(nv, {}) || {}, wr = function (o) { return o.sheets ? o.sheets : (o.cols ? [Object.assign({ id: '_' }, o)] : []); }, S0 = wr(W0), S1 = wr(W1);
      if (S0.length === 1 && S1.length && S0[0].id === '_') S0[0].id = S1[0].id;
      var M0 = {}; S0.forEach(function (x) { M0[x.id] = x; }); var M1 = {}; S1.forEach(function (x) { M1[x.id] = x; });
      S0.forEach(function (x) { if (!M1[x.id]) L.push('큐시트 삭제 · ' + q(x.title)); });
      S1.forEach(function (x) { if (!M0[x.id]) { L.push('새 큐시트 · ' + q(x.title)); return; } csDiff(M0[x.id], x); });
      return L;
      function csDiff(c0, c1) { var cn = {}; (c0.cols || []).concat(c1.cols || []).forEach(function (c) { cn[c.id] = c.name; });
      if ((c0.title || '') !== (c1.title || '')) L.push('큐시트 · 제목 ' + q(c0.title) + ' → ' + q(c1.title));
      if ((c0.date || '') !== (c1.date || '')) L.push('큐시트 · 날짜·시간 ' + q(c0.date) + ' → ' + q(c1.date));
      if (JSON.stringify((c0.cols || []).map(function (c) { return c.name; })) !== JSON.stringify((c1.cols || []).map(function (c) { return c.name; }))) L.push('큐시트 · 열 바꿈');
      var r0 = c0.rows || [], r1 = c1.rows || [];
      if (r0.length !== r1.length) L.push('큐시트 · 줄 ' + r0.length + ' → ' + r1.length + '줄');
      else r1.forEach(function (r, i) { var a = r0[i] || {}; if (r.im != null) { if (a.im !== r.im) L.push('큐시트 · 인터미션 ' + q(a.im) + ' → ' + q(r.im)); return; } var av = a.v || {}, bv = r.v || {}; Object.keys(Object.assign({}, av, bv)).forEach(function (id) { if ((av[id] || '') !== (bv[id] || '')) L.push('큐시트 · ' + (i + 1) + '번째 줄 ' + (cn[id] || '') + ' ' + q(av[id]) + ' → ' + q(bv[id])); }); });
      if ((c0.foot || '') !== (c1.foot || '')) L.push('큐시트 · 비고 바꿈');
      }
    }
    if (k === 'academy.perms') {
      var p0 = jp(ov, {}), p1 = jp(nv, {}), NM = {}; (A.PERMS || []).forEach(function (x) { NM[x[0]] = x[1]; });
      ['강사', '행정'].forEach(function (t) { var a = p0[t] || {}, b = p1[t] || {}; Object.keys(Object.assign({}, a, b)).forEach(function (q) {
        if (!!a[q] !== !!b[q] || (q in a) !== (q in b)) L.push('권한 · ' + t + ' ' + (NM[q] || q) + ' ' + (b[q] ? '켬' : '끔')); }); });
      return L;
    }
    if (k === 'academy.payNotice') {
      var a0 = jp(ov, {}), b0 = jp(nv, {});
      Object.keys(Object.assign({}, a0, b0)).forEach(function (n) {
        var a = a0[n] || {}, b = b0[n] || {}, as = a.sends || [], bs = b.sends || [];
        if ((a.cyc || '') !== (b.cyc || '') && a.cyc) { L.push(n + ' · 새로 수납해서 발송 기록 새로 시작'); return; }
        bs.forEach(function (d) { if (as.indexOf(d) < 0) L.push(n + ' · 수납 안내 발송 ' + md(d)); });
        as.forEach(function (d) { if (bs.indexOf(d) < 0) L.push(n + ' · 발송 기록 지움 ' + md(d)); });
        if ((a.memo || '') !== (b.memo || '')) L.push(n + ' · MEMO ' + q(a.memo) + ' → ' + q(b.memo));
        if (!!a.hidden !== !!b.hidden) L.push(n + (b.hidden ? ' · 목록에서 뺌' : ' · 목록으로 복귀'));
      });
    } else if (k === 'academy.ledger') {
      var A0 = jp(ov, {}), B0 = jp(nv, {}), items = {}, pays = {}, F = { d: '일', amt: '금액', memo: '비고', item: '항목', shop: '구입처' };
      jp(localStorage.getItem('academy.ledgerItems'), []).forEach(function (x) { items[x.id] = x.name; });
      jp(localStorage.getItem('academy.payments'), []).forEach(function (x) { pays[x.id] = x.name; });
      var fv = function (f, v) { return f === 'amt' ? won(v) : q(v); };
      Object.keys(Object.assign({}, A0, B0)).sort().forEach(function (ym) {
        var a = A0[ym] || {}, b = B0[ym] || {}, M = (+ym.slice(5)) + '월 ';
        var af = a.fix || {}, bf = b.fix || {};
        Object.keys(Object.assign({}, af, bf)).forEach(function (id) { var x = af[id] || {}, y = bf[id] || {}; ['d', 'amt', 'memo'].forEach(function (f) { if (String(x[f] == null ? '' : x[f]) !== String(y[f] == null ? '' : y[f])) L.push(M + '고정 지출 · ' + (items[id] || id) + ' ' + F[f] + ' ' + fv(f, x[f]) + ' → ' + fv(f, y[f])); }); });
        [['vars', '변동 지출', ['d', 'item', 'shop', 'amt', 'memo']], ['extra', '기타 수입', ['d', 'item', 'amt', 'memo']]].forEach(function (g) {
          var al = a[g[0]] || [], bl = b[g[0]] || [], ai = {}, bi = {};
          al.forEach(function (x) { ai[x.id] = x; }); bl.forEach(function (x) { bi[x.id] = x; });
          bl.forEach(function (y) { var x = ai[y.id]; if (!x) { L.push(M + g[1] + ' 줄 추가'); return; } g[2].forEach(function (f) { if (String(x[f] == null ? '' : x[f]) !== String(y[f] == null ? '' : y[f])) L.push(M + g[1] + ' · ' + (y.item || x.item || '') + ' ' + F[f] + ' ' + fv(f, x[f]) + ' → ' + fv(f, y[f])); }); });
          al.forEach(function (x) { if (!bi[x.id]) L.push(M + g[1] + ' 줄 지움 · ' + (x.item || '') + (x.amt ? ' ' + won(x.amt) : '')); });
          var ao = al.map(function (x) { return x.id; }).filter(function (i) { return bi[i]; }).join(), bo = bl.map(function (x) { return x.id; }).filter(function (i) { return ai[i]; }).join();
          if (ao !== bo) L.push(M + g[1] + ' 순서 바꿈');
        });
        var am = a.incMemo || {}, bm = b.incMemo || {};
        Object.keys(Object.assign({}, am, bm)).forEach(function (id) { if ((am[id] || '') !== (bm[id] || '')) L.push(M + '수입 비고 · ' + (pays[id] || '') + ' ' + q(am[id]) + ' → ' + q(bm[id])); });
        if (JSON.stringify(a.incOrder || {}) !== JSON.stringify(b.incOrder || {})) L.push(M + '수입 순서 바꿈');
      });
    } else if (k === 'academy.ledgerItems') {
      var ai2 = {}, bi2 = {}, al2 = jp(ov, []), bl2 = jp(nv, []);
      al2.forEach(function (x) { ai2[x.id] = x; }); bl2.forEach(function (x) { bi2[x.id] = x; });
      bl2.forEach(function (y) { var x = ai2[y.id]; if (!x) { L.push('고정 지출 항목 추가 · ' + y.name); return; } if (x.name !== y.name) L.push('고정 지출 항목 이름 ' + x.name + ' → ' + y.name); if ((x.until || '') !== (y.until || '')) L.push(y.until ? '고정 지출 항목 삭제 · ' + y.name + ' (' + y.until + '부터)' : '고정 지출 항목 되살림 · ' + y.name); });
      al2.forEach(function (x) { if (!bi2[x.id]) L.push('고정 지출 항목 지움 · ' + x.name); });
      if (al2.map(function (x) { return x.id; }).filter(function (i) { return bi2[i]; }).join() !== bl2.map(function (x) { return x.id; }).filter(function (i) { return ai2[i]; }).join()) L.push('고정 지출 항목 순서 바꿈');
    } else if (k === 'academy.payments') {
      var pa = {}, pb = {}, KN = { late: '미납 수납', trial: '체험 수납', unpaid: '미납' };
      jp(ov, []).forEach(function (x) { pa[x.id] = x; }); jp(nv, []).forEach(function (x) { pb[x.id] = x; });
      var amt = function (x) { return won(x.amount != null ? x.amount : x.total); };
      Object.keys(pb).forEach(function (id) { var x = pa[id], y = pb[id];
        if (y.kind === 'repay') return;   // 재결제는 아래 '환불' 줄에 같이
        if (x && !x.refund && y.refund) { L.push('환불 · ' + y.name + ' ' + md(y.date) + ' 결제 ' + amt(y) + '원 취소 → 재결제 ' + (+y.refund.count || 0) + '회 ' + won(y.refund.amt) + '원 (' + md(y.refund.date) + ')'); return; }
        if (x && x.refund && !y.refund) { L.push('환불 취소 · ' + y.name + ' ' + md(y.date) + ' 결제 ' + amt(y) + '원으로 되돌림'); return; }
        if (!x) { L.push((KN[y.kind] || '수납') + ' · ' + y.name + ' ' + amt(y) + '원 (' + md(y.date) + ')'); return; } if (x.date !== y.date) L.push('수납 날짜 고침 · ' + y.name + ' ' + md(x.date) + ' → ' + md(y.date)); if (amt(x) !== amt(y)) L.push('수납 금액 고침 · ' + y.name + ' ' + amt(x) + ' → ' + amt(y)); });
      Object.keys(pa).forEach(function (id) { if (!pb[id] && pa[id].kind !== 'repay') { var x = pa[id]; L.push('수납 기록 지움 · ' + x.name + ' ' + amt(x) + '원 (' + md(x.date) + ')'); } });
    } else if (k === 'academy.writeOffs') {
      var wa = jp(ov, []).map(function (x) { return JSON.stringify(x); }), wb = jp(nv, []).map(function (x) { return JSON.stringify(x); });
      wb.forEach(function (s) { if (wa.indexOf(s) < 0) { var x = JSON.parse(s); L.push('미납 정리 · ' + (x.name || '')); } });
      wa.forEach(function (s) { if (wb.indexOf(s) < 0) { var x = JSON.parse(s); L.push('미납 정리 취소 · ' + (x.name || '')); } });
    } else if (k === 'academy.sibEnds') {
      var ea = {}; jp(ov, []).forEach(function (x) { if (x && x.id) ea[x.id] = x; });
      jp(nv, []).forEach(function (x) { if (!x || !x.id || x.pending) return; var o = ea[x.id]; if (!o || o.pending) L.push('형제 정리 · ' + (x.names || []).join(', ') + ' · 남은 ' + (x.left || 0) + '회 → ' + (x.to || '없음')); else if (o.to !== x.to) L.push('형제 정리 바꿈 · 남은 ' + (x.left || 0) + '회 ' + (o.to || '없음') + ' → ' + (x.to || '없음')); });
    } else if (k === 'academy.sibFrom') {
      var fa = jp(ov, {}), fb = jp(nv, {});
      Object.keys(Object.assign({}, fa, fb)).forEach(function (g) { if ((fa[g] || '') !== (fb[g] || '')) L.push('형제 합계 시작일 · ' + g.split('|').join(', ') + ' · ' + (fa[g] || '자동') + ' → ' + (fb[g] || '자동')); });
    } else if (k === 'academy.siblings') {
      var ga = jp(ov, []).map(function (g) { return (g || []).slice().sort().join(', '); }), gb = jp(nv, []).map(function (g) { return (g || []).slice().sort().join(', '); });
      gb.forEach(function (g) { if (ga.indexOf(g) < 0) L.push('형제 묶음 · ' + g); });
      ga.forEach(function (g) { if (gb.indexOf(g) < 0) L.push('형제 묶음 풀림 · ' + g); });
    } else if (k === 'academy.ticketPlans') {
      var ta = jp(ov, {}), tb = jp(nv, {});
      Object.keys(Object.assign({}, ta, tb)).forEach(function (n) { if ((ta[n] || '') !== (tb[n] || '')) L.push(n + ' · 레슨시작일 예정 ' + (md(ta[n]) || '없음') + ' → ' + (md(tb[n]) || '없음')); });
    }
    return L;
  }
  var clMute = false;   // 이름 바꾸기처럼 내용이 안 바뀐 저장은 기록하지 않음
  function clAdd(lines) {
    if (!lines || !lines.length || clMute || !clOn() || !A.staff) return;
    var now = Date.now(), e = { id: 'C' + now + '-' + Math.random().toString(36).slice(2, 6), at: now, who: (A.staff.name || '') + (now < clTagUntil ? ' · ' + clTag : ''), page: clPage(), lines: lines.slice(0, 200) };
    var L = jp(localStorage.getItem('academy.changeLog'), []); L.push(e); origSet.call(localStorage, 'academy.changeLog', JSON.stringify(L.slice(-3000)));
    if (A.clReady !== false) sb.from('change_log').insert({ local_id: e.id, at: new Date(now).toISOString(), who: e.who, page: e.page, lines: e.lines }).then(function (r) { if (r && r.error) { if (r.error.code) A.clReady = false; console.warn('변경 기록 저장 안 됨(014 SQL?)', r.error); } });
    clDraw();
  }
  A.clAdd = clAdd;
  // 되돌리기(Ctrl+Z)·다시 하기(Ctrl+Y)로 바뀐 내용은 기록에 '↶ 되돌리기' 표시 (글 칸 안의 글자 되돌리기는 빼고)
  var clTag = '', clTagUntil = 0;
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey) || !/^[zy]$/i.test(e.key)) return;
    var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    clTag = /y/i.test(e.key) || e.shiftKey ? '다시 하기' : '되돌리기'; clTagUntil = Date.now() + 1500;
  }, true);
  // ── 기록 버튼·오른쪽 칸 ──
  var clServer = [];
  function clLoad() {
    fetchAll(function () { return sb.from('change_log').select('local_id,at,who,page,lines').eq('page', clPage()).order('at', { ascending: false }).order('id', { ascending: false }); }, 2000).then(function (r) {
      if (r.error) { if (r.error.code) A.clReady = false; return; }
      A.clReady = true; clServer = (r.data || []).map(function (x) { return { id: x.local_id, at: Date.parse(x.at), who: x.who, page: x.page, lines: x.lines || [] }; });
      clDraw();
    });
  }
  var CL_FONT = "'Paperlogy', 'Paperlogy 4 Regular', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  // 페이지 색 [진한 색, 옅은 바탕, 형광펜] — 칸 모양은 logpanel.js(모든 페이지 공통)
  var CL_COLOR = { students: ['#00A6AB', '#E6F6F6', '#BFEAEB'], notice: ['#3C1E1E', '#FFF7C2', '#FFF0A0'], money: ['#5B86C9', '#EAF0FA', '#CFDDF3'], settings: ['#00A6AB', '#E6F6F6', '#BFEAEB'] };
  function clDraw() {
    if (!window.LogPanel || !LogPanel.isOpen()) return;
    var seen = {}, all = [], groups = [], nt = clPage() === 'notice', C = CL_COLOR[clPage()] || CL_COLOR.students;
    clServer.concat(jp(localStorage.getItem('academy.changeLog'), []).filter(function (x) { return x.page === clPage(); })).forEach(function (x) { if (!seen[x.id]) { seen[x.id] = 1; all.push(x); } });
    all.sort(function (a, b) { return b.at - a.at; }).forEach(function (x) {
      var g = groups[groups.length - 1];   // 같은 사람이 3분 안에 이어서 바꾼 것은 한 묶음
      if (g && g.who === x.who && g.last - x.at < 180000) { g.lines = x.lines.concat(g.lines); g.last = x.at; } else groups.push({ who: x.who, at: x.at, last: x.at, lines: x.lines.slice() });
    });
    LogPanel.render({ whoTag: nt ? function (n) { var tk = {}; try { tk = (JSON.parse(localStorage.getItem('academy.tickets') || '{}') || {})[n] || {}; } catch (e) {} var DC = { '월': ['#F9D9D6', '#9A3A31'], '화': ['#D6E6F7', '#2E5A8A'], '수': ['#FCF1C2', '#7A6200'], '목': ['#D7EFDD', '#2F6B43'], '금': ['#FBE0CC', '#8A4A1C'], '토': ['#E6DFF5', '#5B4A8B'], '일': ['#F9D9D6', '#9A3A31'] }; return (tk.days || []).filter(function (g) { return DC[g]; }).map(function (g) { return '<span style="display: inline-block; margin-right: 4px; padding: 0 6px; border-radius: 5px; background: ' + DC[g][0] + '; color: ' + DC[g][1] + '; font-size: 11px; font-weight: 600; line-height: 18px">' + g + '요일</span>'; }).join(''); } : null, sub: CL_PAGE_NAME[clPage()] || '', color: C, chipFg: nt ? '#3C1E1E' : C[0], iconBg: nt ? '#FEE500' : C[0], iconFg: nt ? '#3C1E1E' : '#FFFFFF', tagFg: nt ? '#FEE500' : '#FFFFFF', countFg: nt ? '#8A6410' : C[0], focus: nt ? '#C9A400' : C[0],
      groups: groups, note: A.clReady === false ? 'Supabase에서 014 SQL을 실행하면 다른 컴퓨터와 같이 봅니다 (지금은 이 브라우저에만)' : '', noteWarn: true, onClose: function () {} });
  }
  function clOpen() {
    if (!window.LogPanel) return;
    if (LogPanel.isOpen()) { LogPanel.close(); return; }
    LogPanel.render({ groups: [] }); clDraw(); clLoad();
  }
  A.openChangeLog = clOpen;
  function clButton() {
    if (!clOn()) return;
    var sheet = Array.prototype.find.call(document.querySelectorAll('button, a'), function (b) { return /시트로 보기/.test(b.textContent || '') && b.offsetParent && !b.hasAttribute('data-cl-btn'); });
    if (!sheet || (sheet.previousElementSibling && sheet.previousElementSibling.hasAttribute('data-cl-btn'))) return;
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-cl-btn', '1'); b.className = 'noexp noprint'; b.setAttribute('aria-label', '변경 기록 보기');
    b.style.cssText = (sheet.getAttribute('style') || '') + '; cursor: pointer; font-family: ' + CL_FONT; b.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"></path></svg>기록'; b.onclick = clOpen;
    sheet.parentNode.insertBefore(b, sheet);
  }
  if (window === window.top) {
    var clT = 0;
    new MutationObserver(function () { if (!clT) clT = requestAnimationFrame(function () { clT = 0; clButton(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener('academy:login', pStart);
  document.addEventListener('academy:data', pStart);
  if (A.fromCache) setTimeout(pStart, 1500);
  document.addEventListener('academy:login', rtStart);
  document.addEventListener('academy:data', rtStart);
  if (A.fromCache) setTimeout(rtStart, 1500);

  // ── 출석부를 열지 않아도 수강권 계산(수업완료·미납·차액 → 'academy.tickets')이 되도록 ──
  // 수납 안내·수강생대장은 보이지 않는 출석부(attendance.html?calc=1)를 하나 띄워 둔다. 출석부와 똑같은 계산을 그대로 쓰고,
  // 그 창이 90초마다 서버에서 다시 불러와 다시 계산하면 결과가 이 창에도 바로 들어온다.
  function startCalc() {
    if (!CALC_HOST || document.getElementById('academy-calc') || !A.staff) return;
    var f = document.createElement('iframe');
    f.id = 'academy-calc'; f.src = 'attendance.html?calc=1'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.className = 'noexp noprint';
    f.style.cssText = 'position: fixed; left: -10000px; top: 0; width: 1400px; height: 900px; border: 0; visibility: hidden; pointer-events: none';
    document.body.appendChild(f);
    // 통계: 출석부와 똑같은 레슨 횟수·금액을 받으려고 강사·달마다 그려 보는 출석부 하나 더
    if (/stats\.html$/.test(location.pathname)) { var g = f.cloneNode(); g.id = 'academy-lstat'; g.src = 'attendance.html?lstat=1'; document.body.appendChild(g); }
  }
  document.addEventListener('academy:login', startCalc);
  if (A.fromCache) setTimeout(startCalc, 1500);
})();

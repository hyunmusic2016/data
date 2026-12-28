// 현실용음악학원 · Supabase 연결과 로그인
// - 이 파일에는 공개용(publishable) 키만 넣는다. 비밀(secret / service_role) 키는 절대 넣지 않는다.
// - 데이터는 로그인한 직원(staff 표에 등록된 계정)만 볼 수 있다 (Supabase 보안 규칙 RLS).
(function () {
  var URL = 'https://aooohoacxbpsmfbjhphi.supabase.co';
  var KEY = 'sb_publishable_PwAydZuvV3RLHhRcN3yL9g_JFZu5vDs';

  var lib = window.supabase;
  if (!lib || !lib.createClient) { console.warn('Supabase 도구를 불러오지 못했습니다'); return; }
  var sb = lib.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });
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
  function bellList(me, own) {
    var L = []; try { L = JSON.parse(localStorage.getItem('academy.cellLog') || '[]') || []; } catch (e) {}
    var lim = Date.now() - 7 * 86400000;
    return L.filter(function (e) { if (!e || e.k !== 'EV' || !(e.at >= lim) || !e.name) return false; var b = String(e.b || ''); if (b === '원생 삭제' || (b.indexOf('원생 정보 수정') === 0 && b.indexOf(' 변경 (') < 0)) return false; if (!own && String(e.tab || '').replace(' 원장님', '') !== me) return true; return true; }).filter(function (e) { return own || String(e.tab || '').replace(' 원장님', '') === me; })
      .map(function (e) { var b = String(e.b || ''), m = /^(수업 변경(?: 고침)?) \(([^)]*)\) 수업 (.+?) → (.+?)( · (.*))?$/.exec(b); if (!m || m[3] !== m[4]) return e; var c = Object.assign({}, e); c.b = m[6] ? m[6] + ' (' + m[2] + ')' : ''; return c; })
      .filter(function (e) { return e.b; })
      .sort(function (a, b) { return b.at - a.at; }).slice(0, 60);
  }
  function bellInit(u, st) {
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var me = String(st.name || '');
    var b = el('<button type="button" id="acBell" aria-label="변동 알림" title="변동 알림"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg><i id="acBellN" hidden></i></button>');
    var pn = el('<div id="acBellBox" role="dialog" aria-label="변동 알림" hidden></div>');
    var g = document.getElementById('acGear'); u.insertBefore(b, g); u.appendChild(pn);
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
      L.forEach(function (e) { var d = new Date(e.at), sk = stk(e), dk = (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; if (dk !== day) { day = dk; h += '<div class="bd">' + dk + '</div>'; }
        var tn = String(e.tab || '').replace(' 원장님', ''), tc = tn ? tcol(tn) : ['#E6F6F6', '#007E82'];
        h += '<div class="bi' + (e.at > sv && !mine(e) ? ' nw' : '') + (sk ? ' stk' : '') + '" style="--tb:' + tc[0] + ';--tf:' + tc[1] + '" role="button" title="출석부에서 보기" data-g="' + esc(JSON.stringify({ t: e.tab || '', y: e.ym || '', n: e.name || '' })) + '"><div class="bt">' + '<span class="btab"><i></i>' + (tn ? esc(tn) + ' 탭' : '수강생대장') + '</span>' + '<span>' + (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes() + '</span></div><div class="bn2"><b>' + esc(e.name) + '</b></div><div class="bb">' + esc(e.b) + '</div><div class="bw">' + esc(e.who || '') + '</div>' + (sk ? '<button type="button" class="bstk" data-stk="1"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>' + sk + ' · 보관함 다시 인쇄 ›</button>' : '') + '</div>'; });
      pn.innerHTML = h + '</div>';
    };
    b.addEventListener('click', function (e) { e.stopPropagation(); var m = document.getElementById('acMenu'); if (m) m.hidden = true; if (pn.hidden) { var mb = document.documentElement.classList.contains('mob') || window.innerWidth <= 760; pn.classList.toggle('mbx', mb); (mb ? document.body : u).appendChild(pn); draw(); pn.hidden = false; try { var o = bsR(); o[me] = Date.now(); localStorage.setItem('academy.bellSeen', JSON.stringify(o)); } catch (x) {} upd(); } else pn.hidden = true; });
    pn.addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('.bx')) { pn.hidden = true; return; } if (e.target.closest('[data-stk]')) { pn.hidden = true; location.href = 'settings.html#stick'; return; } var gi = e.target.closest('[data-g]'); if (!gi) return; var g = {}; try { g = JSON.parse(gi.getAttribute('data-g')) || {}; } catch (x) {} pn.hidden = true; if (!g.t) { location.href = 'students.html' + (g.n ? '?sgo=' + encodeURIComponent(g.n) : ''); return; } if (window.__bellGo) window.__bellGo(g); else location.href = 'attendance.html?bgo=' + encodeURIComponent(JSON.stringify(g)); });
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
        if (!q.data || !q.data.active) { clearCache(); sb.auth.signOut({ scope: 'local' }); loading(false); showLogin('직원 명단에 등록되지 않은 계정입니다. 원장님께 등록을 요청하세요.'); return null; }
        A.staff = q.data; A.ready = true;
        showUser(q.data);
        if (!quiet) loading(true);
        return A.load().then(function () {
          if (!quiet) { loading(false); hideLogin(); }
          rerender();
          document.dispatchEvent(new CustomEvent('academy:login', { detail: q.data }));
          return q.data;
        }, function (e) { loading(false); showLogin('데이터를 불러오지 못했습니다. 새로고침해 주세요.'); console.warn(e); });
      });
    });
  }
  // 두 과목 원생: 과목 2부터(lines)·과목 1 종료일(mainEnd)은 students 표에 칸이 없어 app_settings 'stuLines' {등록번호: {lines, mainEnd}}에 둠
  function applyLines() { var L = {}; try { L = JSON.parse(localStorage.getItem('academy.stuLines') || '{}') || {}; } catch (e) {} if (!A.data || !Array.isArray(A.data.students)) return;
    A.data.students.forEach(function (s) { var v = L[s.id]; if (!s) return; s.extra = Object.assign({}, s.extra); if (v && Array.isArray(v.lines) && v.lines.length) { s.extra.lines = v.lines; s.extra.mainEnd = v.mainEnd || ''; } else { delete s.extra.lines; delete s.extra.mainEnd; } }); }
  function linesPut(reg, ex) { if (!ex || !('lines' in ex)) return; var L = {}; try { L = JSON.parse(localStorage.getItem('academy.stuLines') || '{}') || {}; } catch (e) {} var v = (ex.lines || []).length ? { lines: ex.lines, mainEnd: ex.mainEnd || '' } : undefined;
    if (JSON.stringify(L[reg]) === JSON.stringify(v)) return; if (v) L[reg] = v; else delete L[reg]; localStorage.setItem('academy.stuLines', JSON.stringify(L)); }
  function rerender() { try { if (typeof comp !== 'undefined' && comp && comp.setState) comp.setState({}); } catch (e) {} }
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
  var mergePend = {};
  function mergePush(key, ch, what) {
    var fail = function () { mergePend[key] = { ch: Object.assign({}, (mergePend[key] || {}).ch, ch), what: what }; unsentAdd('mg', key, function () {}); };
    mergeQ[key] = (mergeQ[key] || Promise.resolve()).then(function () {
      return sb.from('app_settings').select('value').eq('key', key).maybeSingle().then(function (q) {
        if (q && q.error) { report(q, what); return fail(); }
        var cur = q && q.data && q.data.value && typeof q.data.value === 'object' && !Array.isArray(q.data.value) ? q.data.value : {};
        Object.keys(ch).forEach(function (x) { if (ch[x] === null) delete cur[x]; else cur[x] = ch[x]; });
        return sb.from('app_settings').upsert({ key: key, value: cur, updated_by: A.staff.id, updated_at: new Date().toISOString() }).then(function (r) { report(r, what); if (r && r.error) fail(); else unsentDel('mg', key); });
      });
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

  A.load = function () {
    return Promise.all([
      fetchAll(function () { return sb.from('students').select('*').order('reg_no').order('id'); }),
      // 저장한 순서(id)로: 원생마다 처음 것이 등록 때 정보, 그 뒤가 변경 (적용 날짜가 등록일보다 앞선 변경도 변경으로 읽음)
      fetchAll(function () { return sb.from('student_terms').select('*').order('id'); }),
      fetchAll(function () { return sb.from('status_changes').select('*').order('id'); }),
      fetchAll(function () { return sb.from('activity_log').select('*').order('at').order('id'); })
    ]).then(function (rs) {
      rs.forEach(function (r) { if (r.error) throw r.error; });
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
      known.shared = {}; shared.forEach(function (e) { known.shared[e.id] = e; });
      known.status = {}; status.forEach(function (e) { known.status[e.id] = e; });
      // 아직 서버에 못 보낸 이 화면의 기록은 다시 불러와도 남김 (다음에 다시 보냄)
      [['shared', 'academy.lessonChanges', shared], ['status', 'academy.statusChanges', status]].forEach(function (z) { var keepL = []; try { keepL = (JSON.parse(localStorage.getItem(z[1]) || '[]') || []).filter(function (e) { return e && unsent[z[0] + ':' + e.id] && !known[z[0]][e.id]; }); } catch (x) {} keepL.forEach(function (e) { z[2].push(e); }); });
      rawSet('academy.lessonChanges', JSON.stringify(shared));
      rawSet('academy.statusChanges', JSON.stringify(status));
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
        // 출석부 변경 기록 (009 SQL). 표가 없으면 이 브라우저에만 남김
        if (!qs[6].error) {
          A.clogReady = true;
          var cl = (qs[6].data || []).slice().reverse().map(function (r) { return { id: r.local_id, at: Date.parse(r.at), who: r.who, tab: r.tab, ym: r.ym, rid: r.rid, name: r.name, k: r.k, a: r.a || '', b: r.b || '' }; });
          rawSet('academy.cellLog', JSON.stringify(cl)); known.clog = {}; cl.forEach(function (e) { known.clog[e.id] = 1; });
        }
        // 출석부 저장 (008 SQL). 출결 칸은 'academy.attCells' = { '2026-11': { 'D원생번호': 칸 내용 } }
        A.attTried = true;
        if (!qs[3].error) {
          A.attReady = true;
          var ac = {}; (qs[3].data || []).forEach(function (r) { if (byId[r.student_id]) (ac[r.ym] = ac[r.ym] || {})['D' + r.student_id] = r.cells; });
          known.att = attIdx(ac);
          // 아직 서버에 못 보낸 칸(원생·달)은 이 화면 내용을 그대로 둠 → known은 서버 값이라 다음 저장 때 다시 보냄
          if (A.unsentCount()) { var oldAc = {}; try { oldAc = JSON.parse(localStorage.getItem('academy.attCells') || '{}') || {}; } catch (x) {} Object.keys(unsent).forEach(function (u) { var m = /^att:(.+)\|(D\d+)$/.exec(u); if (!m) return; var lv = (oldAc[m[1]] || {})[m[2]]; if (lv) (ac[m[1]] = ac[m[1]] || {})[m[2]] = lv; else if (ac[m[1]]) delete ac[m[1]][m[2]]; }); }
          rawSet('academy.attCells', JSON.stringify(ac));
        }
        if (!qs[4].error && qs[4].data && (!qs[4].data.length || 'local_id' in qs[4].data[0])) {
          A.payReady = true;
          var pl = qs[4].data.map(function (r) { var s = byId[r.student_id]; if (!s) return null; return Object.assign({}, r.extra || {}, { id: r.local_id || ('P' + r.id), name: s.name, date: r.date, count: r.count, dur: r.dur, unit: r.unit, total: r.total, cls: r.cls }, r.kind === 'unpaid' ? { kind: 'unpaid' } : {}); }).filter(Boolean);
          known.pay = idxList(pl);
          if (A.unsentCount()) { var oldPl = []; try { oldPl = JSON.parse(localStorage.getItem('academy.payments') || '[]') || []; } catch (x) {} Object.keys(unsent).forEach(function (u) { var m = /^pay:(d?)(.+)$/.exec(u); if (!m) return; if (m[1]) pl = pl.filter(function (p) { return !p || p.id !== m[2]; }); else if (!pl.some(function (p) { return p && p.id === m[2]; })) { var lp = oldPl.find(function (p) { return p && p.id === m[2]; }); if (lp) pl.push(lp); } }); }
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
          (qs[7].data || []).forEach(function (r) { var d = r.data || {}; if (!d.info) return; trL.push(d.info);
            Object.keys(d.cells || {}).forEach(function (ym) { (acT[ym] = acT[ym] || {})['X' + d.info.id] = d.cells[ym]; });
            (d.pays || []).forEach(function (p) { plT.push(p);
              // 수납 기록은 있는데 출석부 칸에 ₩ 표시가 빠졌으면 되살림 (저장이 엇갈려 칸만 지워진 경우)
              var m = /^(\d{4}-\d{2})-(\d{2})$/.exec(String(p && p.date || '')); if (!m || p.kind === 'repay' || p.refund) return;
              var dd = +m[2], xk = 'X' + d.info.id, sk = ((acT[m[1]] = acT[m[1]] || {})[xk] = acT[m[1]][xk] || {}), rk = xk + '-T', row = (sk[rk] = (sk[rk] && typeof sk[rk] === 'object') ? sk[rk] : {});
              if (sk[xk] && typeof sk[xk] === 'object' && Object.keys(sk[xk]).every(function (k) { return /^p\d+$/.test(k); })) { delete sk[xk]; trFix = true; }
              Object.keys(sk).forEach(function (k) { if (/^p\d+$/.test(k) && sk[k] === true) { delete sk[k]; trFix = true; } });
              if (!row['p' + dd] && row[dd] !== 'V') { row['p' + dd] = true; trFix = true; } }); });
          rawSet('academy.trials', JSON.stringify(trL)); rawSet('academy.attCells', JSON.stringify(acT)); rawSet('academy.payments', JSON.stringify(plT));
          known.trial = trialData();
          if (trFix) { known.trial = {}; setTimeout(syncTrials, 500); }
        }
        // 수업일지·업무일지 (011 SQL). 이 브라우저에만 있던 글은 처음 한 번 서버에 올림(서버에 같은 칸이 있으면 서버 글을 씀)
        A.logTried = true;
        if (qs[8] && !qs[8].error) {
          A.logReady = true;
          var srv = {}; (qs[8].data || []).forEach(function (r) { srv[[r.kind, r.ym, r.k1 || '', r.k2 || ''].join('|')] = r.body || ''; });
          var mine = logFlat(), first = !localStorage.getItem('academy.logsUp'), add = [];
          if (first) Object.keys(mine).forEach(function (k) { if (!(k in srv) && mine[k]) { srv[k] = mine[k]; add.push(k); } });
          known.logs = Object.assign({}, srv);
          if (A.unsentCount()) Object.keys(unsent).forEach(function (u) { var m = /^log:(.+)$/.exec(u); if (!m) return; if (mine[m[1]]) srv[m[1]] = mine[m[1]]; else delete srv[m[1]]; });
          logWrite(srv); setTimeout(syncLogs, 0);   // 불러오기 전에 확인한 변동 알림(bellSeen) 등 이 기기 값이 더 새로우면 서버로
          if (add.length) logPush(add.map(function (k) { return [k, srv[k]]; }));
          if (first) rawSet('academy.logsUp', '1');
        }
        if (!qs[5].error) {
          var tp = {}; (qs[5].data || []).forEach(function (r) { var s = byId[r.student_id]; if (s) tp[s.name] = r.plan_date; });
          rawSet('academy.ticketPlans', JSON.stringify(tp)); known.tkp = tp;
        }
        var q = qs[0];
        if (!q.error) (q.data || []).forEach(function (r) { if (r.key === 'menu') rawSet('academy.menu', JSON.stringify(r.value)); if (r.key === 'stuLines' && r.value && typeof r.value === 'object') { rawSet('academy.stuLines', JSON.stringify(r.value)); applyLines(); } if (r.key === 'perms') rawSet('academy.perms', JSON.stringify(r.value)); if (r.key === 'stickBox') rawSet('academy.stickBox', JSON.stringify(r.value)); if (r.key === 'cuesheet') rawSet('academy.cuesheet', JSON.stringify(r.value)); if (r.key === 'holNotice') rawSet('academy.holNotice', JSON.stringify(r.value)); if (r.key === 'holNoticeCfg') rawSet('academy.holNoticeCfg', JSON.stringify(r.value)); if (r.key === 'staffLogs') rawSet('academy.staffLogs', JSON.stringify(r.value)); if (r.key === 'staffOrder') rawSet('academy.staffOrder', JSON.stringify(r.value)); if (r.key === 'monthClose') rawSet('academy.monthClose', JSON.stringify(r.value || {})); if (r.key === 'writeOffs') rawSet('academy.writeOffs', JSON.stringify(r.value || [])); if (r.key === 'payNotice') rawSet('academy.payNotice', JSON.stringify(r.value || {})); if (r.key === 'noticeNew' && r.value && typeof r.value === 'object') rawSet('academy.noticeNew', JSON.stringify(r.value)); if (r.key === 'lessonTypes' && Array.isArray(r.value) && r.value.length) rawSet('academy.lessonTypes', JSON.stringify(r.value)); if (r.key === 'ledger' && r.value) rawSet('academy.ledger', JSON.stringify(r.value)); if (r.key === 'ledgerItems' && Array.isArray(r.value)) rawSet('academy.ledgerItems', JSON.stringify(r.value)); if (r.key === 'holidays' && r.value) rawSet('academy.holidays', JSON.stringify(r.value)); if (r.key === 'siblings' && Array.isArray(r.value)) rawSet('academy.siblings', JSON.stringify(r.value)); if (r.key === 'sibEnds' && Array.isArray(r.value)) rawSet('academy.sibEnds', JSON.stringify(r.value)); if (r.key === 'sibFrom' && r.value && typeof r.value === 'object') rawSet('academy.sibFrom', JSON.stringify(r.value)); }); if (!q.error && !(q.data || []).some(function (r) { return r.key === 'monthClose'; })) rawSet('academy.monthClose', '{}');
        // 형제 기록 한 번 비우기 (v0.119.9, 원장님 요청): 형제 정리 기록·합계 시작일만, 형제 묶음·출석·수납은 그대로. app_settings 'sibReset1' 있으면 다시 안 함
        if (!q.error && A.staff && A.staff.role === 'owner' && !(q.data || []).some(function (r) { return r.key === 'sibReset1'; })) { var nowIso = new Date().toISOString(); rawSet('academy.sibEnds', '[]'); rawSet('academy.sibFrom', '{}'); sb.from('app_settings').upsert([{ key: 'sibEnds', value: [], updated_by: A.staff.id, updated_at: nowIso }, { key: 'sibFrom', value: {}, updated_by: A.staff.id, updated_at: nowIso }, { key: 'sibReset1', value: true, updated_by: A.staff.id, updated_at: nowIso }]).then(function (r) { report(r, '형제 기록 비우기'); }); };
        // 직원명부·수강과목 (표가 아직 없으면 건너뜀)
        if (!qs[1].error) { var em = qs[1].data.map(empFromRow); rawSet('academy.employees', JSON.stringify(em)); known.emp = idxList(em); }
        if (!qs[2].error) {
          var sj = qs[2].data.map(function (r) { return { id: 'J' + r.id, name: r.name, bg: r.bg, fg: r.fg, sort: r.sort }; });
          if (sj.length) rawSet('academy.subjects', JSON.stringify(sj)); else localStorage.removeItem('academy.subjects');
          known.subj = idxList(sj);
        }
        // 탭을 옮기거나 새 창으로 열 때 로그인·불러오기 화면이 번쩍이지 않도록 이 브라우저에 저장 (로그아웃·로그인 만료면 지움)
        try { rawSet('academy.cache', JSON.stringify({ staff: A.staff, data: A.data })); } catch (e) {}
        document.dispatchEvent(new CustomEvent('academy:data'));
        flushLedger();
      });
    });
  };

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
  function report(r, what) { if (r && r.error) { console.warn(what, r.error); toast('저장하지 못했습니다: ' + what); } return r; }
  function toast(msg) {
    var t = document.getElementById('acToast');
    if (!t) { t = el('<div id="acToast" style="font-family:Paperlogy,sans-serif;position:fixed;left:50%;bottom:70px;transform:translateX(-50%);z-index:1001;padding:10px 16px;border-radius:12px;background:#B4332B;color:#fff;font-size:13px;font-weight:600;box-shadow:0 8px 20px rgba(0,0,0,.18)"></div>'); document.body.appendChild(t); }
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
  function ledP() { try { return JSON.parse(localStorage.getItem('academy.ledgerPending') || 'null') || { ledger: {}, items: {}, order: null }; } catch (e) { return { ledger: {}, items: {}, order: null }; } }
  function ledgerWrite(k, oldStr, newStr) {
    var P = ledP(), o, n; try { o = JSON.parse(oldStr || 'null'); n = JSON.parse(newStr || 'null'); } catch (e) { return; }
    if (k === 'academy.ledger') { o = o || {}; n = n || {}; Object.keys(Object.assign({}, o, n)).forEach(function (ym) { if (JSON.stringify(o[ym]) !== JSON.stringify(n[ym])) P.ledger[ym] = n[ym] === undefined ? null : n[ym]; }); }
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
    var rd = function (k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
    try { syncAtt(rd('academy.attCells', {})); } catch (e) {}
    try { syncPays(rd('academy.payments', [])); } catch (e) {}
    try { syncList(rd('academy.statusChanges', []), 'status', saveStatus, 'status_changes'); } catch (e) {}
    try { syncList(rd('academy.lessonChanges', []), 'shared', saveLesson, 'student_terms'); } catch (e) {}
    try { syncLogs(); } catch (e) {}
    try { syncTrials(); } catch (e) {}
    try { resendSettings(); } catch (e) {}
    try { resendMerges(); } catch (e) {}
    clearTimeout(unsentT); unsentT = setTimeout(function () { if (A.unsentCount()) resend(); }, 20000);
  }
  window.addEventListener('online', function () { setTimeout(resend, 1000); });
  window.addEventListener('beforeunload', function (e) { if (A.unsentCount()) { e.preventDefault(); e.returnValue = ''; } });
  // 설정(app_settings) 저장: 실패하면 그 설정을 남겨 두고 다시 보냄 (다시 보낼 때는 이 브라우저의 지금 값)
  function setUp(key, v, dflt, what) {
    sb.from('app_settings').upsert({ key: key, value: JSON.parse(v || dflt), updated_by: A.staff.id, updated_at: new Date().toISOString() }).then(function (r) {
      report(r, what); if (r && r.error) { setFail[key] = [dflt, what]; unsentAdd('set', key, function () {}); } else { delete setFail[key]; unsentDel('set', key); } });
  }
  var setFail = {};
  function resendSettings() { Object.keys(setFail).forEach(function (key) { var f = setFail[key]; setUp(key, localStorage.getItem('academy.' + key), f[0], f[1]); }); }
  function syncBar() {
    var b = document.getElementById('acSyncBar'), n = A.unsentCount();
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = el('<div id="acSyncBar" class="noprint noexp" style="position:fixed;left:0;right:0;top:0;z-index:1003;padding:8px 16px;background:#B4332B;color:#fff;font-size:13px;font-weight:600;text-align:center"></div>'); document.body.appendChild(b); }
    b.textContent = '출결·수납·일지 ' + n + '건이 아직 서버에 저장되지 않았습니다 — 인터넷을 확인해 주세요 (저절로 다시 보냅니다, 창을 닫지 마세요)';
  }
  function ledBar(on) {
    var b = document.getElementById('acLedBar');
    if (!on) { if (b) b.remove(); return; }
    if (!b) { b = el('<div id="acLedBar" style="position:fixed;left:0;right:0;top:0;z-index:1002;padding:8px 16px;background:#B4332B;color:#fff;font-size:13px;font-weight:600;text-align:center">수입·지출이 아직 서버에 저장되지 않았습니다 · 인터넷 연결을 확인해 주세요 (자동으로 다시 시도 중, 이 창을 닫지 마세요)</div>'); document.body.appendChild(b); }
  }
  function flushLedger() {
    if (!A.staff || A.staff.role !== 'owner') return;
    var P = ledP(); if (!Object.keys(P.ledger).length && !Object.keys(P.items).length && !P.order) { ledBar(false); return; }
    if (ledBusy) { ledAgain = true; return; } ledBusy = true;
    var fail = function () { ledBusy = false; ledBar(true); clearTimeout(ledTimer); ledTimer = setTimeout(flushLedger, 30000); if (ledAgain) { ledAgain = false; flushLedger(); } };
    sb.from('app_settings').select('key,value').in('key', ['ledger', 'ledgerItems']).then(function (q) {
      if (q.error) return fail();
      var L = {}, I = []; (q.data || []).forEach(function (r) { if (r.key === 'ledger' && r.value) L = r.value; if (r.key === 'ledgerItems' && Array.isArray(r.value)) I = r.value; });
      Object.keys(P.ledger).forEach(function (ym) { if (P.ledger[ym] === null) delete L[ym]; else L[ym] = P.ledger[ym]; });
      Object.keys(P.items).forEach(function (id) { var i = I.findIndex(function (x) { return x && x.id === id; }); if (i >= 0) I[i] = P.items[id]; else I.push(P.items[id]); });
      if (P.order) { var pos = {}; P.order.forEach(function (id, i) { pos[id] = i; }); I = I.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { var pa = a.x && a.x.id in pos ? pos[a.x.id] : 1e6 + a.i, pb = b.x && b.x.id in pos ? pos[b.x.id] : 1e6 + b.i; return pa - pb; }).map(function (o) { return o.x; }); }
      var now = new Date().toISOString();
      Promise.all([sb.from('app_settings').upsert({ key: 'ledger', value: L, updated_by: A.staff.id, updated_at: now }), sb.from('app_settings').upsert({ key: 'ledgerItems', value: I, updated_by: A.staff.id, updated_at: now })]).then(function (rs) {
        if (rs[0].error || rs[1].error) return fail();
        // 기다리는 동안 새로 바뀐 것은 대기에 그대로 둠 (올린 것만 지움)
        var P2 = ledP(); Object.keys(P.ledger).forEach(function (ym) { if (JSON.stringify(P2.ledger[ym]) === JSON.stringify(P.ledger[ym])) delete P2.ledger[ym]; });
        Object.keys(P.items).forEach(function (id) { if (JSON.stringify(P2.items[id]) === JSON.stringify(P.items[id])) delete P2.items[id]; });
        if (JSON.stringify(P2.order) === JSON.stringify(P.order)) P2.order = null;
        var left = Object.keys(P2.ledger).length || Object.keys(P2.items).length || P2.order;
        if (left) rawSet('academy.ledgerPending', JSON.stringify(P2)); else localStorage.removeItem('academy.ledgerPending');
        if (!left) { rawSet('academy.ledger', JSON.stringify(L)); rawSet('academy.ledgerItems', JSON.stringify(I)); document.dispatchEvent(new CustomEvent('academy:data')); }
        ledBusy = false; ledBar(false); clearTimeout(ledTimer);
        if (ledAgain || left) { ledAgain = false; flushLedger(); }
      }, fail);
    }, fail);
  }
  A.flushLedger = flushLedger;
  window.addEventListener('online', function () { flushLedger(); });
  window.addEventListener('beforeunload', function (e) { var P = ledP(); if (Object.keys(P.ledger).length || Object.keys(P.items).length || P.order) { e.preventDefault(); e.returnValue = ''; } });
  var known = { shared: {}, status: {} }, idMap = {};
  function dbIdOf(localId) { if (/^T\d+$/.test(localId) || /^S\d+$/.test(localId)) return Promise.resolve(+localId.slice(1)); return idMap[localId] || Promise.resolve(null); }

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
  function evTeacher(name, line) { var L = evLine(name, line); if (L && L.teacher) return L.teacher; var r = A.data && (A.data.students || []).find(function (x) { return x.name === name; }); return (r && r.teacher) || ''; }
  function addEv(name, text, date, line) {
    var L = []; try { L = JSON.parse(localStorage.getItem('academy.cellLog') || '[]') || []; } catch (e) {}
    var now = Date.now(), d = /^\d{4}-\d{2}/.test(date || '') ? date : new Date().toISOString().slice(0, 10);
    L.push({ id: 'E' + now + '-' + Math.random().toString(36).slice(2, 6), at: now, who: (A.staff && A.staff.name) || '', tab: evTeacher(name, line), ym: d.slice(0, 7), rid: '', name: name, k: 'EV', a: '', b: text });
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
        if (txt.length === 1 && txt[0].indexOf('드럼스틱') === 0) addEv(e.name, txt[0] + ' (' + md(e.from) + '부터)', e.from);
        else addEv(e.name, (o ? '수업 변경 고침' : '수업 변경') + ' (' + md(e.from) + '부터) ' + (txt.join(' · ') || ''), e.from, e.line);
      } else {
        var lb = e.kind === 'back' && e.ticket ? (KN.back) : (KN[e.kind] || e.kind);
        if (!o) addEv(e.name, lb + ' 처리 (' + md(e.date) + ')' + (e.reason ? ' · 사유: ' + e.reason : ''), e.date);
        else if (o.date !== e.date) addEv(e.name, lb + ' 날짜 고침 ' + md(o.date) + ' → ' + md(e.date), e.date);
      }
    });
    Object.keys(byId).forEach(function (id) { var o = byId[id], LN = evLine(o.name, o.line); addEv(o.name, (k === 'academy.lessonChanges' ? '수업 변경 취소 (' + md(o.from) + '부터)' + (LN && LN.part ? ' ' + LN.part : '') : (KN[o.kind] || o.kind) + ' 기록 지움 (' + md(o.date) + ')'), o.from || o.date, o.line); });
  }
  Storage.prototype.setItem = function (k, v) {
    var evOld = (this === window.localStorage && A.data && (k === 'academy.lessonChanges' || k === 'academy.statusChanges')) ? this.getItem(k) : null;
    var ledOld = (this === window.localStorage && (k === 'academy.ledger' || k === 'academy.ledgerItems')) ? this.getItem(k) : null;
    var clTrack = this === window.localStorage && CL_KEYS[k] && A.staff, clOld = clTrack ? this.getItem(k) : null;
    var mgOld = (this === window.localStorage && MERGE_KEYS[k]) ? this.getItem(k) : null;
    if (this === window.localStorage) safeSet(this, k, v); else origSet.call(this, k, v);
    if (this === window.localStorage && /^academy\./.test(k)) A.lastWrite = Date.now();
    if (evOld !== null) { try { evDiff(k, evOld, v); } catch (e) {} }
    if (clTrack && clOld !== v) { try { clAdd(clDescribe(k, clOld, v)); } catch (e) { console.warn(e); } }
    if (this !== window.localStorage || !A.data) return;
    try {
      if (k === 'academy.lessonChanges') syncList(JSON.parse(v || '[]'), 'shared', saveLesson, 'student_terms');
      else if (k === 'academy.statusChanges') syncList(JSON.parse(v || '[]'), 'status', saveStatus, 'status_changes');
      else if (k === 'academy.employees') syncRows(JSON.parse(v || '[]'), 'emp', 'employees', 'E', empToRow, k);
      else if (k === 'academy.subjects') syncRows(JSON.parse(v || '[]'), 'subj', 'subjects', 'J', function (e, i) { return { name: e.name, bg: e.bg || null, fg: e.fg || null, sort: i + 1 }; }, k);
      else if (k === 'academy.menu') {
        if (!A.staff || A.staff.role !== 'owner') { toast('메뉴 탭은 원장님만 바꿀 수 있습니다'); return; }
        setUp('menu', v, 'null', '메뉴 탭 설정');
      }
      else if (k === 'academy.attCells') syncAtt(JSON.parse(v || '{}'));
      else if (k === 'academy.cellLog') syncClog(JSON.parse(v || '[]'));
      else if (k === 'academy.payments') syncPays(JSON.parse(v || '[]'));
      if (k === 'academy.trials' || k === 'academy.attCells' || k === 'academy.payments') syncTrials();
      else if (k === 'academy.ticketPlans') syncPlans(JSON.parse(v || '{}'));
      else if (k === 'academy.classLog' || k === 'academy.workLog' || k === 'academy.workMemo' || k === 'academy.attMemo' || k === 'academy.bellSeen') syncLogs();
      else if (k === 'academy.ledger' || k === 'academy.ledgerItems') {
        if (!A.staff || A.staff.role !== 'owner') { toast('수입·지출은 원장님만 바꿀 수 있습니다'); return; }
        ledgerWrite(k, ledOld, v);
      }
      else if (k === 'academy.sibEnds') {
        if (!A.staff || A.staff.role !== 'owner') return;
        setUp('sibEnds', v, '[]', '형제 정리');
      }
      else if (k === 'academy.stuLines') { mergeSet('stuLines', mgOld, v, '두 과목 수업'); applyLines(); }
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
      else if (k === 'academy.staffOrder') {
        if (!A.staff || A.staff.role !== 'owner') { toast('직원 순서는 원장님만 바꿀 수 있습니다'); return; }
        setUp('staffOrder', v, 'null', '직원 순서');
      }
    } catch (e) { console.warn(e); }
  };
  function syncList(list, kind, saveFn, table) {
    var prev = known[kind], now = {};
    list.forEach(function (e) { now[e.id] = e; if (!prev[e.id]) { var pr = saveFn(e); if (pr && pr.then) pr.then(function (id) { if (id == null) unsentAdd(kind, e.id, function () { if (known[kind]) delete known[kind][e.id]; }); else unsentDel(kind, e.id); }, function () { unsentAdd(kind, e.id, function () { if (known[kind]) delete known[kind][e.id]; }); }); } });
    Object.keys(prev).forEach(function (id) { if (!now[id]) dbIdOf(id).then(function (n) { if (n) sb.from(table).delete().eq('id', n).then(function (r) { report(r, '삭제'); }); }); });
    known[kind] = now;
  }
  // ---------- 출석부 저장 (008 SQL) ----------
  function attIdx(ac) { var o = {}; Object.keys(ac || {}).forEach(function (ym) { Object.keys(ac[ym] || {}).forEach(function (k) { if (/^D\d+$/.test(k)) o[ym + '|' + k] = JSON.stringify(ac[ym][k]); }); }); return o; }
  function syncAtt(ac) {
    if (!A.attReady) { if (A.attTried) toast('출석부를 저장하려면 Supabase에서 008 SQL을 먼저 실행해 주세요'); return; }
    A.attWrite = Date.now();
    var prev = known.att || {}, now = attIdx(ac), up = [], patches = [];
    Object.keys(now).forEach(function (k) {
      if (prev[k] === now[k]) return;
      var p = k.split('|'), cells = JSON.parse(now[k]), old = prev[k] ? JSON.parse(prev[k]) : {}, set = {}, del = [];
      Object.keys(cells).forEach(function (c) { if (JSON.stringify(cells[c]) !== JSON.stringify(old[c])) set[c] = cells[c]; });
      Object.keys(old).forEach(function (c) { if (!(c in cells)) del.push(c); });
      patches.push({ p_student: +p[1].slice(1), p_ym: p[0], p_set: set, p_del: del, full: cells });
    });
    Object.keys(prev).forEach(function (k) { if (!(k in now)) { var p = k.split('|'); patches.push({ p_student: +p[1].slice(1), p_ym: p[0], p_set: {}, p_del: Object.keys(JSON.parse(prev[k])), full: {} }); } });
    // 바뀐 칸만 서버에서 합침(012 SQL, att_patch) → 다른 사람이 같은 원생·달의 다른 칸을 동시에 고쳐도 안 덮음
    function oldWay(x) {
      if (!Object.keys(x.full).length) return sb.from('attendance_cells').delete().eq('student_id', x.p_student).eq('ym', x.p_ym).then(function (r) { report(r, '출석부 저장'); });
      sb.from('attendance_cells').upsert({ student_id: x.p_student, ym: x.p_ym, cells: x.full, updated_by: A.staff.id, updated_at: new Date().toISOString() }, { onConflict: 'student_id,ym' }).then(function (r) { report(r, '출석부 저장'); });
    }
    patches.forEach(function (x) {
      if (A.attPatch === false) return oldWay(x);
      var ak = x.p_ym + '|D' + x.p_student, sent = now[ak], before = prev[ak];
      var attFail = function () { unsentAdd('att', ak, function () { if (known.att && known.att[ak] === sent) { if (before === undefined) delete known.att[ak]; else known.att[ak] = before; } }); };
      sb.rpc('att_patch', { p_student: x.p_student, p_ym: x.p_ym, p_set: x.p_set, p_del: x.p_del }).then(function (r) {
        if (r && r.error && !(r.error.code === 'PGRST202' || /att_patch/.test(r.error.message || ''))) attFail(); else if (r && !r.error) unsentDel('att', ak);
        if (r && r.error && (r.error.code === 'PGRST202' || /att_patch/.test(r.error.message || ''))) { A.attPatch = false; console.warn('012 SQL 없음 → 예전 방식', r.error); toast('Supabase에서 012 SQL을 실행하면 동시 입력이 더 안전해집니다'); return oldWay(x); }
        report(r, '출석부 저장');
      });
    });
    known.att = now;
  }
  function trialData() {
    var L = [], ac = {}, pl = [], out = {};
    try { L = JSON.parse(localStorage.getItem('academy.trials') || '[]') || []; ac = JSON.parse(localStorage.getItem('academy.attCells') || '{}') || {}; pl = JSON.parse(localStorage.getItem('academy.payments') || '[]') || []; } catch (e) {}
    L.forEach(function (t) { if (!t || !t.id) return; var cells = {};
      Object.keys(ac).forEach(function (ym) { var c = (ac[ym] || {})['X' + t.id]; if (c && Object.keys(c).length) cells[ym] = c; });
      out[String(t.id)] = JSON.stringify({ info: t, cells: cells, pays: pl.filter(function (p) { return p && p.trial === t.id; }) }); });
    return out;
  }
  // 수업일지·업무일지 ↔ log_notes: 'kind|ym|k1|k2' → 글
  function logFlat() {
    var o = {}, rd = function (k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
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
  function logPush(pairs) {
    var up = [], now = new Date().toISOString();
    pairs.forEach(function (x) { var p = x[0].split('|');
      if (x[1]) up.push({ kind: p[0], ym: p[1], k1: p[2], k2: p[3], body: x[1], updated_by: A.staff.id, updated_at: now });
      else sb.from('log_notes').delete().eq('kind', p[0]).eq('ym', p[1]).eq('k1', p[2]).eq('k2', p[3]).then(function (r) { report(r, '일지 저장'); if (r && r.error) unsentAdd('log', x[0], function () { if (known.logs && !(x[0] in known.logs) && x[2] !== undefined) known.logs[x[0]] = x[2]; }); else unsentDel('log', x[0]); }); });
    if (up.length) sb.from('log_notes').upsert(up, { onConflict: 'kind,ym,k1,k2' }).then(function (r) { report(r, '일지 저장'); up.forEach(function (u) { var k = [u.kind, u.ym, u.k1, u.k2].join('|'); if (r && r.error) unsentAdd('log', k, function () { if (known.logs && known.logs[k] === u.body) delete known.logs[k]; }); else unsentDel('log', k); }); });
  }
  function syncLogs() {
    if (!A.logReady) { if (A.logTried) toast('수업일지·업무일지를 서버에 저장하려면 Supabase에서 011 SQL을 먼저 실행해 주세요'); return; }
    var now = logFlat(), prev = known.logs || {}, ch = [];
    Object.keys(now).forEach(function (k) { if (prev[k] !== now[k]) ch.push([k, now[k], prev[k]]); });
    Object.keys(prev).forEach(function (k) { if (!(k in now)) ch.push([k, '', prev[k]]); });
    known.logs = now; if (ch.length) logPush(ch);
  }
  function syncTrials() {
    var now = trialData(), prev = known.trial || {};
    if (!A.trialReady) { if (A.trialTried && Object.keys(now).length) toast('체험레슨을 저장하려면 Supabase에서 010 SQL을 먼저 실행해 주세요'); return; }
    var up = [];
    Object.keys(now).forEach(function (id) { if (prev[id] !== now[id]) up.push({ id: id, data: JSON.parse(now[id]), updated_by: A.staff.id, updated_at: new Date().toISOString() }); });
    Object.keys(prev).forEach(function (id) { if (!(id in now)) sb.from('trials').delete().eq('id', id).then(function (r) { report(r, '체험레슨 삭제'); if (r && r.error) unsentAdd('trial', 'd' + id, function () { if (known.trial && !(id in known.trial)) known.trial[id] = prev[id]; }); else unsentDel('trial', 'd' + id); }); });
    if (up.length) sb.from('trials').upsert(up).then(function (r) { report(r, '체험레슨 저장'); up.forEach(function (u) { if (r && r.error) unsentAdd('trial', u.id, function () { if (known.trial) delete known.trial[u.id]; }); else unsentDel('trial', u.id); }); });
    known.trial = now;
  }
  function syncPays(list) {
    if (!A.payReady) { if (A.attTried) toast('수납을 저장하려면 Supabase에서 008 SQL을 먼저 실행해 주세요'); return; }
    var prev = known.pay || {}, now = {}, up = [];
    (list || []).forEach(function (e) {
      if (!e || !e.id) return;
      if (e.kind === 'trial') return;
      var sid = sidOfName(e.name); if (!sid) return;
      var js = JSON.stringify(e); now[e.id] = js; if (prev[e.id] === js) return;
      up.push({ local_id: e.id, student_id: sid, date: e.date, kind: e.kind === 'unpaid' ? 'unpaid' : 'normal', count: +e.count || 0, dur: +e.dur || null, unit: +e.unit || null, total: +e.total || 0, cls: e.cls === 'pro' ? 'pro' : 'hobby', extra: e, created_by: A.staff.id, updated_at: new Date().toISOString() });
    });
    Object.keys(prev).forEach(function (id) { if (!(id in now)) sb.from('payments').delete().eq('local_id', id).then(function (r) { report(r, '수납 취소'); if (r && r.error) unsentAdd('pay', 'd' + id, function () { if (known.pay && !(id in known.pay)) known.pay[id] = prev[id]; }); else unsentDel('pay', 'd' + id); }); });
    if (up.length) { var upIds = up.map(function (x) { return x.local_id; }); sb.from('payments').upsert(up, { onConflict: 'local_id' }).then(function (r) { report(r, '수납 저장'); upIds.forEach(function (id) { if (r && r.error) unsentAdd('pay', id, function () { if (known.pay) delete known.pay[id]; }); else unsentDel('pay', id); }); }); }
    known.pay = now;
  }
  function syncClog(list) {
    if (!A.clogReady) return;
    var seen = known.clog = known.clog || {}, up = [];
    (list || []).forEach(function (e) { if (!e || !e.id || seen[e.id]) return; seen[e.id] = 1; up.push({ local_id: e.id, at: new Date(e.at).toISOString(), who: e.who, tab: e.tab, ym: e.ym, rid: String(e.rid), name: e.name, k: e.k, a: e.a, b: e.b }); });
    if (up.length) sb.from('cell_log').upsert(up, { onConflict: 'local_id', ignoreDuplicates: true }).then(function (r) { if (r && r.error && r.error.code !== '23505') { console.warn('변경 기록', r.error); toast('변경 기록 저장 안 됨: ' + (r.error.message || r.error.code || '')); } });
  }
  function syncPlans(all) {
    var prev = known.tkp || {}, now = {};
    Object.keys(all || {}).forEach(function (nm) {
      var sid = sidOfName(nm); if (!sid) return; now[nm] = all[nm];
      if (prev[nm] !== all[nm]) sb.from('ticket_plans').upsert({ student_id: sid, plan_date: all[nm], updated_by: A.staff.id, updated_at: new Date().toISOString() }, { onConflict: 'student_id' }).then(function (r) { report(r, '레슨시작일 예정'); });
    });
    Object.keys(prev).forEach(function (nm) { if (!(nm in now)) { var sid = sidOfName(nm); if (sid) sb.from('ticket_plans').delete().eq('student_id', sid).then(function (r) { report(r, '레슨시작일 예정'); }); } });
    known.tkp = now;
  }
  // 직원명부·수강과목: 새 줄은 insert(번호를 받아 id를 바꿔 둠), 바뀐 줄은 update, 빠진 줄은 delete
  function idxList(list) { var o = {}; (list || []).forEach(function (e) { o[e.id] = JSON.stringify(e); }); return o; }
  // 관리자 권한(admin)은 화면에서 바꾸지 않고 Supabase에서 직접 켠다. 불러온 값을 그대로 다시 보내 지워지지 않게 함 (006 SQL 전에는 칸이 없어 보내지 않음)
  var hasAdminCol = false, hasLoginCol = false;
  var hasColorCol = false;  // 강사 이름 색(color)은 007 SQL을 실행해야 생긴다
  function empFromRow(r) { if (r && 'login_id' in r) hasLoginCol = true; if (r && 'admin' in r) hasAdminCol = true; if (r && 'color' in r) hasColorCol = true; return { id: 'E' + r.id, seq: r.seq, role: r.role, titles: r.titles && r.titles.length ? r.titles : [r.role], name: r.name, phone: r.phone || '', addr: r.addr || '', duty: r.duty || '', email: r.email || '', loginId: r.login_id || '', subjects: r.subjects || [], tab: r.tab !== false, hire: r.hire_date || '', leave: r.leave_date || '', leaveReason: r.leave_reason || '', memo: r.memo || '', admin: !!r.admin, color: r.color || '', linked: !!r.user_id }; }
  function empToRow(e) { var o = { seq: e.seq, role: e.role, titles: e.titles || [e.role], name: e.name, phone: e.phone || null, addr: e.addr || null, duty: e.duty || null, email: e.email || null, subjects: e.subjects || [], tab: e.tab !== false, hire_date: e.hire || null, leave_date: e.leave || null, leave_reason: e.leaveReason || null, memo: e.memo || null }; if (hasAdminCol) o.admin = !!e.admin; if (hasLoginCol) o.login_id = e.loginId || null; if (hasColorCol) o.color = e.color || null; else if (e.color) toast('강사 이름 색을 저장하려면 Supabase에서 007 SQL을 먼저 실행해 주세요'); return o; }
  var pending = {};
  function syncRows(list, kind, table, P, toRow, key) {
    if (!A.staff || A.staff.role !== 'owner') { toast('원장님만 바꿀 수 있습니다'); return; }
    var prev = known[kind] || {}, now = {}, re = new RegExp('^' + P + '\\d+$');
    list.forEach(function (e, i) {
      now[e.id] = JSON.stringify(e);
      if (!re.test(e.id)) {
        if (pending[e.id]) return; pending[e.id] = 1;
        sb.from(table).insert(toRow(e, i)).select('id').single().then(function (r) {
          delete pending[e.id]; report(r, '저장'); if (!r.data) return;
          var nid = P + r.data.id, cur = [];
          try { cur = JSON.parse(localStorage.getItem(key) || '[]'); } catch (x) {}
          cur.forEach(function (x) { if (x.id === e.id) x.id = nid; });
          rawSet(key, JSON.stringify(cur)); known[kind] = idxList(cur);
          if (A.onIds) A.onIds(e.id, nid);
        });
      } else if (prev[e.id] !== now[e.id]) {
        sb.from(table).update(toRow(e, i)).eq('id', +e.id.slice(P.length)).then(function (r) { report(r, '저장'); });
      }
    });
    Object.keys(prev).forEach(function (id) { if (!now[id] && re.test(id)) sb.from(table).delete().eq('id', +id.slice(P.length)).then(function (r) { report(r, '삭제'); }); });
    known[kind] = now;
  }
  // 직원 ↔ 로그인 계정 연결 (계정은 Supabase 대시보드에서 먼저 만듦)
  A.linkAccount = function (empId, mail) {
    var n = +String(empId).replace(/^E/, '');
    if (!n) return Promise.resolve('no_employee');
    return sb.rpc('link_employee_account', { emp: n, mail: mail }).then(function (r) { if (r.error) { report(r, '계정 연결'); return 'error'; } return r.data; });
  };
  function saveLesson(e) {
    var sid = sidOfName(e.name); if (!sid) return;
    var v = {}; ['days', 'times', 'stick', 'teacher', 'part'].forEach(function (k) { if (e[k] !== undefined) v[k] = e[k]; });
    if (e.prev) v._prev = e.prev;
    if (e.line && e.line !== 1) v.line = e.line;
    idMap[e.id] = sb.from('student_terms').insert({ student_id: sid, section: 'lesson', from_date: e.from, value: v, created_by: A.staff.id }).select('id').single()
      .then(function (r) { report(r, '수업 정보 변경'); return r.data ? r.data.id : null; }, function () { return null; });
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
    if (!a || !A.busy || !/\.html(#.*)?$/.test(a.getAttribute('href') || '')) return;
    e.preventDefault(); toast('저장하는 중이에요. 끝나면 넘어갑니다');
    var go = a.href, t = setInterval(function () { if (!A.busy) { clearInterval(t); location.href = go; } }, 150);
  }, true);
  // 다른 탭(창)에서 데이터를 새로 불러오면 이 탭도 바로 바꾼다 (원생 등록·삭제 등)
  window.addEventListener('storage', function (e) {
    if (e.key === 'academy.stuLines' && A.data) { applyLines(); document.dispatchEvent(new CustomEvent('academy:data')); rerender(); return; }
    if (e.key !== 'academy.cache' || !e.newValue || !A.data) return;
    try { var c = JSON.parse(e.newValue); if (c && c.data) { A.data = c.data; applyLines(); document.dispatchEvent(new CustomEvent('academy:data')); rerender(); } } catch (x) {}
  });
  A.addStudent = function (rec) {
    try { addEv(rec.name, '신규 등록 (' + md(anyToYmd(rec.join) || '') + ') · ' + (rec.teacher || '') + ' ' + dayTxt(rec.days || [], (rec.extra || {}).times), anyToYmd(rec.join)); } catch (e) {}
    var raw = Object.assign({}, rec, { dbId: null });
    try { linesPut(rec.id, rec.extra); } catch (e) {}
    A.data.students.push(raw);
    A.busy++;
    var end = function (v) { A.busy = Math.max(0, A.busy - 1); return v; };
    return sb.from('students').insert(studentRow(rec)).select('*').single().then(function (r) {
      report(r, '원생 등록'); if (!r.data) return null;
      raw.dbId = r.data.id; A.data.byId[r.data.id] = r.data; A.data.byName[r.data.name] = r.data;
      var from = anyToYmd(rec.join) || new Date().toISOString().slice(0, 10), T = termsOf(rec);
      return sb.from('student_terms').insert(['lesson', 'fee', 'cash'].map(function (k) { return { student_id: r.data.id, section: k, from_date: from, value: T[k], created_by: A.staff.id }; }))
        .then(function (q) { report(q, '원생 등록(수업·수강료)'); return Promise.resolve(A.load()).then(function () { return r.data.id; }, function () { return r.data.id; }); });
    }).then(end, function (e) { end(); throw e; });
  };
  // 원생 정보 수정: 기본 정보는 바로, 수강료·현금영수증 날짜별 변경은 student_terms에 (수업 정보는 lessonChanges로 따로 저장됨)
  A.saveEdit = function (reg, basic, newHist, dropHids) {
    var sid = sidOfReg(reg); if (!sid) return;
    try { linesPut(reg, (basic || {}).extra); } catch (e) {}
    var raw = A.data.students.find(function (x) { return x.id === reg; });
    try { var SN = { lesson: '수업 정보', fee: '수강료·반', cash: '현금영수증' }; addEv((basic && basic.name) || (raw && raw.name) || '', '원생 정보 수정' + ((newHist || []).length ? ' · ' + newHist.map(function (h) { return (SN[h.sec] || h.sec) + ' 변경 (' + md(h.from) + '부터)'; }).join(', ') : '') + ((dropHids || []).length ? ' · 예정 변경 취소' : ''), (newHist && newHist[0] && newHist[0].from) || ''); } catch (e) {}
    if (raw) { var keep = Object.assign({}, raw.extra); Object.assign(raw, mergeRec(raw, basic)); raw.extra = Object.assign(keep, (basic || {}).extra); }
    var row = studentRow(Object.assign({}, raw || {}, basic, { id: reg, extra: Object.assign({}, (raw || {}).extra, (basic || {}).extra) }));
    delete row.reg_no;
    sb.from('students').update(row).eq('id', sid).then(function (r) { report(r, '원생 정보 수정'); if (r && !r.error && A.data.byId[sid]) { var nm0 = A.data.byId[sid].name; if (nm0 !== row.name) { delete A.data.byName[nm0]; A.data.byId[sid].name = row.name; A.data.byName[row.name] = A.data.byId[sid]; } } });
    (dropHids || []).forEach(function (h) { A.deleteTerm(h); });
    // 날짜별 변경(반·수강료 등)은 저장되는 대로 이 브라우저의 데이터·캐시에도 넣어 출석부가 새로고침 없이 바로 쓰게 한다
    var HS = A.data.hist = A.data.hist || {}, L = HS[reg] = (HS[reg] || []).filter(function (h) { return (dropHids || []).indexOf(h.hid) < 0; });
    A.busy++;
    var ps = (newHist || []).map(function (h) {
      return (idMap[h.hid] = sb.from('student_terms').insert({ student_id: sid, section: h.sec, from_date: h.from, value: h.patch, created_by: A.staff.id }).select('id').single()
        .then(function (r) { report(r, '날짜별 변경'); if (r.data) L.push({ hid: 'T' + r.data.id, sec: h.sec, from: h.from, prev: h.prev, patch: h.patch }); return r.data ? r.data.id : null; }));
    });
    Promise.all(ps).then(function () {
      try { rawSet('academy.cache', JSON.stringify({ staff: A.staff, data: A.data })); } catch (e) {}
      A.busy = Math.max(0, A.busy - 1); rerender();
    }, function () { A.busy = Math.max(0, A.busy - 1); });
  };
  // 휴원·퇴원 날짜 고치기
  A.updateStatusDate = function (localId, date) { dbIdOf(localId).then(function (n) { if (n) sb.from('status_changes').update({ date: date }).eq('id', n).then(function (r) { report(r, '휴원·퇴원 날짜 고치기'); }); }); };
  A.deleteTerm = function (hid) { dbIdOf(hid).then(function (n) { if (n) sb.from('student_terms').delete().eq('id', n).then(function (r) { report(r, '예정 취소'); }); }); };
  // 원생 삭제: 수업 정보·휴원/퇴원·출결·수납·수강권 계획은 표 연결(on delete cascade)로 같이 지워진다. 변경 기록도 지운 뒤 전체를 다시 불러온다
  A.deleteStudent = function (reg) {
    var sid = sidOfReg(reg); if (!sid) return Promise.resolve(false);
    try { var rr = A.data.students.find(function (x) { return x.id === reg; }); if (rr) addEv(rr.name, '원생 삭제'); } catch (e) {}
    return sb.from('activity_log').delete().eq('student_id', sid)
      .then(function () { return sb.from('students').delete().eq('id', sid); })
      .then(function (r) { if (report(r, '원생 삭제').error) return false; return Promise.resolve(A.load()).then(function () { return true; }); });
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
    var idx = function (k) { var o = {}; try { (JSON.parse(localStorage.getItem(k) || '[]') || []).forEach(function (e) { o[e.id] = e; }); } catch (e) {} return o; };
    known.shared = idx('academy.lessonChanges'); known.status = idx('academy.statusChanges');
    var idx2 = function (k) { try { return idxList(JSON.parse(localStorage.getItem(k) || '[]') || []); } catch (e) { return {}; } };
    known.emp = idx2('academy.employees'); known.subj = idx2('academy.subjects');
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
  var lastLoad = Date.now(), loadingNow = false;
  function busyNow() {
    if (!A.ready || !A.staff || loadingNow || A.busy) return true;
    if (A.lastWrite && Date.now() - A.lastWrite < 8000) return true;
    if (window === window.top) {
      var a = document.activeElement;
      if (a && (a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || (a.tagName === 'INPUT' && a.type !== 'checkbox' && a.type !== 'button'))) return true;
      if (document.querySelector('[role="dialog"]:not([hidden])')) return true;
    }
    return false;
  }
  function refresh() {
    if (CALC_HOST || document.hidden || busyNow()) return;
    if (A.unsentCount && A.unsentCount()) { resend(); return; }
    loadingNow = true; lastLoad = Date.now();
    Promise.resolve(A.load()).then(function () { loadingNow = false; rerender(); }, function () { loadingNow = false; });
  }
  setInterval(function () { if (Date.now() - lastLoad >= 90000) refresh(); }, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - lastLoad >= 20000) refresh(); });
  document.addEventListener('academy:data', function () { lastLoad = Date.now(); });

  // ── 실시간 반영 (012 SQL로 attendance_cells 알림 켬): 다른 사람이 출결·수납 칸을 저장하면 1~2초 안에 이 화면에도 ──
  // 칸은 바로 바꿔 넣고, 수납 기록 등 나머지는 3초 뒤 한 번 다시 불러옴(refresh, 바쁘면 미룸). 글자 입력 중·창이 열려 있으면 다시 그리기만 미룸.
  var rtChan = null, rtDraw = false, rtLoadT = 0;
  function rtApply(row, gone) {
    if (!row || row.student_id == null || !row.ym || !A.data || !A.data.byId[row.student_id]) return;
    var key = row.ym + '|D' + row.student_id, val = gone ? null : (row.cells || {});
    var now = val && Object.keys(val).length ? JSON.stringify(val) : undefined;
    known.att = known.att || {};
    if (known.att[key] === now) return;   // 내가 저장한 것이 되돌아온 알림
    // 글자 순서만 다른 같은 내용(서버 jsonb는 키 순서를 바꿈)도 내 것으로 봄
    var canon = function (v) { return v && typeof v === 'object' && !Array.isArray(v) ? '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}' : JSON.stringify(v); };
    try { if (known.att[key] && now && canon(JSON.parse(known.att[key])) === canon(val)) return; } catch (x) {}
    // 이 컴퓨터에서 방금(5초 안) 출석부를 저장했으면 알림 내용으로 덮지 않음 — 저장 중인 칸이 사라지는 것 막기. 잠시 뒤 다시 불러와 맞춤
    if (A.attWrite && Date.now() - A.attWrite < 5000) { clearTimeout(rtLoadT); rtLoadT = setTimeout(function () { lastLoad = 0; refresh(); }, 6000); return; }
    var ac = {}; try { ac = JSON.parse(localStorage.getItem('academy.attCells') || '{}') || {}; } catch (x) {}
    if (now) (ac[row.ym] = ac[row.ym] || {})['D' + row.student_id] = val; else if (ac[row.ym]) delete ac[row.ym]['D' + row.student_id];
    rawSet('academy.attCells', JSON.stringify(ac));
    if (now) known.att[key] = now; else delete known.att[key];
    rtDraw = true; rtTick();
    clearTimeout(rtLoadT); rtLoadT = setTimeout(function () { lastLoad = 0; refresh(); }, 3000);
  }
  function rtTick() {
    if (!rtDraw) return;
    var a = document.activeElement, typing = a && (a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || (a.tagName === 'INPUT' && a.type !== 'checkbox' && a.type !== 'button'));
    if (A.busy || (window === window.top && (typing || document.querySelector('[role="dialog"]:not([hidden])')))) return setTimeout(rtTick, 1000);
    rtDraw = false; rerender();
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
  var CL_PAGE_NAME = { students: '수강생대장', notice: '수납 안내', 'notice-list': '수납 안내', money: '수입·지출', settings: '설정' };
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
  function clAdd(lines) {
    if (!lines || !lines.length || !clOn() || !A.staff) return;
    var now = Date.now(), e = { id: 'C' + now + '-' + Math.random().toString(36).slice(2, 6), at: now, who: (A.staff.name || '') + (now < clTagUntil ? ' · ' + clTag : ''), page: clPage(), lines: lines.slice(0, 200) };
    var L = jp(localStorage.getItem('academy.changeLog'), []); L.push(e); origSet.call(localStorage, 'academy.changeLog', JSON.stringify(L.slice(-3000)));
    if (A.clReady !== false) sb.from('change_log').insert({ local_id: e.id, at: new Date(now).toISOString(), who: e.who, page: e.page, lines: e.lines }).then(function (r) { if (r && r.error) { A.clReady = false; console.warn('변경 기록 저장 안 됨(014 SQL?)', r.error); } });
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
      if (r.error) { A.clReady = false; return; }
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

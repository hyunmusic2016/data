// 변경 기록 칸 (모든 페이지 공통 디자인). 디자인은 여기 한 곳에서만 고친다.
// LogPanel.render({ sub, color: [진한, 옅은, 형광펜], iconBg, iconFg, scopes: [{label, on}], onScope(i), note, groups: [{ at, who, where, count, sel, lines: [글 | {who, head, a, b, bad}] }], onPick(i), onClose, empty })
(function () {
  var FONT = "'Paperlogy', 'Paperlogy 4 Regular', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  var el = null, q = '', last = null, mp = null;   // mp = 달 고르기 창이 보는 해 (닫혀 있으면 null)
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // 글 한 줄 '이름 · 내용 옛값 → 새값' 을 나눔
  function split(l) {
    if (l && typeof l === 'object') return l;
    var who = '', body = String(l), m = /^(.+?) · (.+)$/.exec(body);
    if (m && m[1].length <= 24) { who = m[1]; body = m[2]; }
    var head = body, a = null, b = null, i = body.lastIndexOf(' → ');
    if (i > 0) { var left = body.slice(0, i), sp = left.lastIndexOf(' '); head = sp > 0 ? left.slice(0, sp) : ''; a = sp > 0 ? left.slice(sp + 1) : left; b = body.slice(i + 3); }
    return { who: who, head: head, a: a, b: b, bad: /지움|삭제|취소|뺌/.test(String(l)), add: /추가|발송|수납|복귀|되살림|등록|출석/.test(String(l)) };
  }
  function lineHTML(l, C, chipFg, o) {
    if (l && l.more) return '<div style="text-align: center; padding: 6px 0 4px"><span style="display: inline-flex; align-items: center; height: 26px; padding: 0 12px; border-radius: 999px; border: 1px solid #DDE2DF; background: #F6F7F7; color: #5B6670; font-size: 12px; font-weight: 600">' + l.more + '</span></div>';
    var x = split(l), E = /^\(?빈칸\)?$|^없음$/;
    var gone = x.a != null && E.test(String(x.b == null ? '' : x.b)) && !E.test(String(x.a)), put = x.b != null && E.test(String(x.a == null ? '' : x.a)) && !E.test(String(x.b));
    if (gone) x.bad = true; if (put) { x.bad = false; x.add = true; }
    var dot = x.bad ? '#D9746C' : x.add ? C[0] : '#AEB7B2';
    var chip = function (t, bg, fg) { return ' <span style="display: inline-block; padding: 0 6px; border-radius: 6px; background: ' + bg + '; color: ' + fg + '; font-size: 11px; font-weight: 600; line-height: 18px">' + t + '</span>'; };
    var val = gone ? ' <span style="color: #B4332B; text-decoration: line-through; text-decoration-color: #E8A5A0">' + esc(x.a) + '</span>' + chip('지움', '#FBE3E1', '#B4332B')
      : put ? ' <span style="font-weight: 600; color: #17201C; background: linear-gradient(transparent 58%, ' + C[2] + ' 58%)">' + esc(x.b) + '</span>' + chip('입력', C[1], chipFg)
      : (x.a != null || x.b != null ? ' <span style="color: #8A949E; text-decoration: line-through; text-decoration-color: #C9D0CC">' + esc(x.a) + '</span> <span style="color: #AEB7B2">→</span> <span style="font-weight: 600; color: #17201C; background: linear-gradient(transparent 58%, ' + C[2] + ' 58%)">' + esc(x.b) + '</span>' : '');
    return '<div style="display: flex; gap: 8px; align-items: flex-start; padding: 5px 0; border-top: 1px dashed #EEF1EF">'
      + '<span style="flex: none; width: 6px; height: 6px; margin-top: 7px; border-radius: 50%; background: ' + dot + '"></span>'
      + '<span style="min-width: 0; font-size: 13px; line-height: 1.85; color: #3A4450; word-break: keep-all; overflow-wrap: anywhere">'
      + (x.who && o && o.whoTag ? o.whoTag(x.who) + '<span style="margin-right: 5px; font-weight: 600; color: #17201C">' + esc(x.who) + '</span>' : '') + (x.who && !(o && o.whoTag) ? '<span style="display: inline-block; margin-right: 5px; padding: 0 7px; border-radius: 6px; background: ' + C[1] + '; color: ' + chipFg + '; font-size: 12px; font-weight: 600; line-height: 20px">' + esc(x.who) + '</span>' : '')
      + esc(x.head) + val
      + '</span></div>';
  }
  function txt(l) { var x = split(l); return [x.who, x.head, x.a, x.b].join(' '); }
  function draw() {
    var o = last, C = o.color || ['#00A6AB', '#E6F6F6', '#BFEAEB'], chipFg = o.chipFg || C[0];
    var WD = '일월화수목금토', h = '', day = '', td = new Date(), yd = new Date(Date.now() - 864e5), total = 0, qq = q.trim();
    var same = function (a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };
    (o.groups || []).forEach(function (g, gi) {
      var lines = qq ? g.lines.filter(function (l) { return txt(l).indexOf(qq) >= 0 || (g.who || '').indexOf(qq) >= 0 || (g.where || '').indexOf(qq) >= 0; }) : g.lines;
      if (!lines.length) return; total += g.n || lines.length;
      var t = new Date(g.at), dk = (t.getMonth() + 1) + '월 ' + t.getDate() + '일 (' + WD[t.getDay()] + ')';
      if (dk !== day) {
        day = dk; var tag = same(t, td) ? '오늘' : same(t, yd) ? '어제' : '';
        h += '<div style="position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 6px; padding: 14px 4px 8px; background: #F7F9F8"><span style="font-size: 13px; font-weight: 600; color: #17201C">' + dk + '</span>' + (tag ? '<span style="padding: 1px 8px; border-radius: 999px; background: ' + C[0] + '; color: ' + (o.tagFg || '#FFFFFF') + '; font-size: 11px; font-weight: 600">' + tag + '</span>' : '') + '<span style="flex: 1; height: 1px; background: #E1E6E3"></span></div>';
      }
      var lpAdm = function (w) { var nm = String(w || '').replace(/ 원장님| 강사님/, '').trim(); if (!nm) return false; var em = []; try { em = JSON.parse(localStorage.getItem('academy.employees') || '[]') || []; } catch (e) {} var e = em.filter(function (x) { return x && x.name === nm; })[0]; return !!e && (e.titles || [e.role]).some(function (t) { return t === '원장' || t === '행정' || t === 'owner'; }); };
      var um = /^(.*) · (되돌리기|다시 하기)$/.exec(g.who || ''), who = um ? um[1] : g.who;
      var tm = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'), ini = (who || '?').replace(/ 원장님| 강사님/, '').slice(0, 1);
      h += '<div data-lp-g="' + gi + '" style="display: flex; gap: 10px; margin: 0 0 10px;' + (o.onPick ? ' cursor: pointer' : '') + '">'
        + '<div style="flex: 1; min-width: 0; padding: 10px 12px 6px; border-radius: 14px; border: 1px solid ' + (g.sel ? '#7FCF95' : '#E6EAE8') + '; background: ' + (g.sel ? '#F1FAF3' : '#FFFFFF') + '; box-shadow: 0 1px 3px rgba(23, 32, 28, 0.05)">'
        + '<div style="display: flex; align-items: baseline; gap: 6px; margin-bottom: 4px"><span style="font-size: 14px; font-weight: 600; color: #17201C">' + esc(who || '알 수 없음') + '</span>' + (lpAdm(who) ? '<span style="padding: 0 7px; border-radius: 999px; background: #F3E6C4; color: #7A5C12; font-size: 11px; font-weight: 600; line-height: 18px">관리자</span>' : '') + '<span style="font-size: 12px; color: #8A949E">' + tm + '</span></div>'
        + (g.where ? '<div style="font-size: 12px; color: #2952A3; margin-bottom: 2px">' + esc(g.where) + '</div>' : '')
        + lines.map(function (l) { return lineHTML(l, C, chipFg, o); }).join('') + '</div></div>';
    });
    var list = el.querySelector('[data-lp-list]'), top = list.scrollTop;
    list.innerHTML = h || '<div style="padding: 48px 12px; text-align: center; color: #8A949E"><div style="width: 44px; height: 44px; margin: 0 auto 10px; border-radius: 14px; background: ' + C[1] + '; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + chipFg + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v4l3 2"></path><circle cx="12" cy="12" r="9"></circle></svg></div><div style="font-size: 13px">' + (qq ? '찾는 기록이 없습니다' : (o.empty || '아직 기록이 없습니다')) + '</div></div>';
    list.scrollTop = top;
    el.querySelector('[data-lp-count]').textContent = total ? total + '건' : '';
    var sc = el.querySelector('[data-lp-scopes]');
    sc.style.display = (o.scopes && o.scopes.length) || o.month ? 'flex' : 'none';
    sc.innerHTML = (o.scopes || []).map(function (s, i) { return '<button type="button" data-lp-s="' + i + '" style="height: 30px; padding: 0 11px; border-radius: 999px; font-family: ' + FONT + '; font-size: 12px; font-weight: 600; cursor: pointer; border: 1px solid ' + (s.on ? C[0] + '; background: ' + C[1] + '; color: ' + chipFg : '#DDE2DF; background: #FFFFFF; color: #5E6873') + '">' + esc(s.label) + '</button>'; }).join('');
    // 달 옮기기 (출석부): ‹ 2026년 12월 ›
    if (o.month) { var M = o.month, mb = 'width: 32px; height: 32px; padding: 0; border-radius: 9px; border: 1px solid #DDE2DF; background: #FFFFFF; color: #3A4450; font-family: ' + FONT + '; font-size: 16px; cursor: pointer';
      var ft = 'height: 30px; padding: 0 12px; border: 1px solid #DDE2DF; border-radius: 8px; background: #FFFFFF; font-family: ' + FONT + '; font-size: 13px; font-weight: 600; color: #3A4450; cursor: pointer';
      sc.style.alignItems = 'center'; sc.style.position = 'relative';
      sc.innerHTML = '<button type="button" data-lp-m="' + (M.k - 1) + '" aria-label="앞 달" style="' + mb + '">‹</button><button type="button" data-lp-mp aria-label="달 고르기" style="min-width: 120px; height: 32px; padding: 0 8px; border: none; border-radius: 8px; background: transparent; font-family: ' + FONT + '; font-size: 17px; font-weight: 600; color: #3A4450; cursor: pointer">' + esc(M.label) + '</button><button type="button" data-lp-m="' + (M.k + 1) + '" aria-label="다음 달" style="' + mb + '">›</button>'
        + (M.k !== M.today ? '<button type="button" data-lp-m="' + M.today + '" style="margin-left: auto; height: 26px; padding: 0 10px; border-radius: 999px; border: 1px solid #E9D18A; background: #FFF8E1; color: #8A5A00; font-family: ' + FONT + '; font-size: 12px; font-weight: 600; cursor: pointer">이번 달로 ›</button>' : '')
        + (mp == null ? '' : '<div data-lp-box style="position: absolute; top: 40px; left: 0; z-index: 5; width: 260px; box-sizing: border-box; padding: 14px; background: #FFFFFF; border: 1px solid #E3E8E6; border-radius: 16px; box-shadow: 0 12px 32px rgba(23,32,28,0.16)">'
          + '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px"><button type="button" data-lp-y="-1" aria-label="앞 해" style="' + mb + '">‹</button><b style="font-size: 15px; font-weight: 600">' + mp + '년</b><button type="button" data-lp-y="1" aria-label="다음 해" style="' + mb + '">›</button></div>'
          + '<div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) { var k = (mp - 2026) * 12 + x, on = k === M.k, td = k === M.today, h = M.has.indexOf(k) >= 0;
            return '<button type="button" data-lp-m="' + k + '" style="height: 38px; border-radius: 10px; font-family: ' + FONT + '; font-size: 14px; cursor: pointer; ' + (on ? 'background: #00A6AB; color: #FFFFFF; border: 1px solid #00A6AB; font-weight: 600' : 'background: ' + (h ? '#FFFFFF' : '#F6F7F7') + '; color: ' + (h ? '#17201C' : '#9AA3A0') + '; border: ' + (td ? '2px solid #00A6AB' : '1px solid #E3E8E6') + '; font-weight: ' + (td ? 600 : 500)) + '">' + x + '월</button>'; }).join('') + '</div>'
          + '<div style="display: flex; justify-content: space-between; margin-top: 10px"><button type="button" data-lp-m="' + M.today + '" style="' + ft + '">이번 달</button><button type="button" data-lp-mp style="' + ft + '">닫기</button></div></div>'); }
    var nt = el.querySelector('[data-lp-note]'); nt.textContent = o.note || ''; nt.style.display = o.note ? 'block' : 'none'; nt.style.background = o.noteWarn ? '#FFF4E0' : 'transparent'; nt.style.color = o.noteWarn ? '#9A5B00' : '#8A949E'; nt.style.padding = o.noteWarn ? '8px 10px' : '0 2px';
  }
  function build() {
    var o = last, C = o.color || ['#00A6AB', '#E6F6F6', '#BFEAEB'];
    el = document.createElement('div');
    el.className = 'noprint noexp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '변경 기록');
    el.style.cssText = 'position: fixed; top: 52px; right: 0; bottom: 0; z-index: 1002; width: 380px; max-width: 94vw; display: flex; flex-direction: column; background: #F7F9F8; border-top: 1px solid #DDE2DF; border-left: 1px solid #DDE2DF; border-top-left-radius: 18px; box-shadow: -12px 0 32px rgba(23, 32, 28, 0.10); font-family: ' + FONT + '; color: #17201C; overflow: hidden';
    el.innerHTML = '<div style="padding: 18px 18px 12px; background: #FFFFFF; border-bottom: 1px solid #E6EAE8; display: flex; flex-direction: column; gap: 10px">'
      + '<div style="display: flex; align-items: center; gap: 10px">'
      + '<span data-lp-icon style="width: 32px; height: 32px; flex: none; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(23, 32, 28, 0.12)"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l3 2"></path></svg></span>'
      + '<span style="display: flex; flex-direction: column; gap: 1px"><span style="display: flex; align-items: center; gap: 8px"><span data-lp-title style="font-size: 18px; font-weight: 600; letter-spacing: -0.2px; padding: 0 2px">변경 기록</span><span data-lp-who style="display: none; height: 24px; padding: 0 10px; border-radius: 999px; font-size: 13px; font-weight: 600; align-items: center; white-space: nowrap"></span></span><span style="font-size: 12px; color: #8A949E"><span data-lp-sub></span> <span data-lp-count style="font-weight: 600"></span></span></span>'
      + '<button type="button" data-lp-close aria-label="닫기" style="margin-left: auto; width: 34px; height: 34px; border-radius: 10px; border: 1px solid #DDE2DF; background: #FFFFFF; color: #5E6873; font-family: ' + FONT + '; font-size: 17px; cursor: pointer">×</button></div>'
      + '<div data-lp-scopes style="display: none; gap: 6px; flex-wrap: wrap"></div>'
      + '<div style="position: relative"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8A949E" stroke-width="2.2" stroke-linecap="round" style="position: absolute; left: 11px; top: 10px"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg><input id="lp_search" type="text" data-noclear="1" placeholder="" aria-label="기록 찾기" style="width: 100%; box-sizing: border-box; height: 36px; padding: 0 12px 0 32px; border-radius: 10px; border: 1px solid #DDE2DF; background: #F7F9F8; font-family: ' + FONT + '; font-size: 13px; color: #17201C; outline: none"></div>'
      + '<div data-lp-note style="display: none; border-radius: 9px; font-size: 12px; font-weight: 600"></div></div>'
      + '<div data-lp-list style="flex: 1; overflow: auto; padding: 0 14px 18px"></div>';
    document.body.appendChild(el);
    var inp = el.querySelector('#lp_search');
    inp.value = q;
    inp.onfocus = function () { inp.style.borderColor = (last.focus || last.color[0]); inp.style.background = '#FFFFFF'; };
    inp.onblur = function () { inp.style.borderColor = '#DDE2DF'; inp.style.background = '#F7F9F8'; };
    inp.oninput = function () { q = inp.value; draw(); };
    el.querySelector('[data-lp-close]').onclick = function () { var f = last.onClose; LogPanel.close(); if (f) f(); };
    el.addEventListener('click', function (e) {
      if (last.month) {
        var mv = e.target.closest('[data-lp-m]'); if (mv) { mp = null; el.querySelector('[data-lp-list]').scrollTop = 0; last.month.go(+mv.getAttribute('data-lp-m')); draw(); return; }
        if (e.target.closest('[data-lp-mp]')) { mp = mp == null ? 2026 + Math.floor((last.month.k - 1) / 12) : null; draw(); return; }
        var yv = e.target.closest('[data-lp-y]'); if (yv) { mp = Math.max(2026, mp + +yv.getAttribute('data-lp-y')); draw(); return; }
        if (e.target.closest('[data-lp-box]')) return; if (mp != null) { mp = null; draw(); return; }
      }
      var s = e.target.closest('[data-lp-s]'); if (s && last.onScope) { last.onScope(+s.getAttribute('data-lp-s')); return; }
      var g = e.target.closest('[data-lp-g]'); if (g && last.onPick) last.onPick(+g.getAttribute('data-lp-g'));
    });
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var f = last.onClose; LogPanel.close(); if (f) f(); } });
  }
  var LogPanel = {
    render: function (o) {
      last = o; if (!el || !el.isConnected) { q = ''; mp = null; build(); }
      var C = o.color || ['#00A6AB', '#E6F6F6', '#BFEAEB'];
      var ic = el.querySelector('[data-lp-icon]'); ic.style.background = o.iconBg || C[0]; ic.style.color = o.iconFg || '#FFFFFF';
      el.querySelector('[data-lp-title]').style.background = 'linear-gradient(transparent 60%, ' + C[2] + ' 60%)';
      el.querySelector('[data-lp-sub]').textContent = o.sub || '';
      var wh = el.querySelector('[data-lp-who]'); wh.textContent = o.who ? o.who.name : ''; wh.style.display = o.who ? 'inline-flex' : 'none'; if (o.who) { wh.style.background = o.who.bg || '#EEF1F0'; wh.style.color = o.who.fg || '#3A4450'; }
      el.querySelector('[data-lp-count]').style.color = o.countFg || C[0];
      draw();
    },
    close: function () { if (el) el.remove(); el = null; },
    isOpen: function () { return !!(el && el.isConnected); }
  };
  window.LogPanel = LogPanel;
  window.addEventListener('keydown', function (e) { if (e.key !== 'Escape' || mp == null || !LogPanel.isOpen()) return; e.preventDefault(); e.stopImmediatePropagation(); mp = null; draw(); }, true);   // Esc: 달 고르기 창부터 닫음
})();

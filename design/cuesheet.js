// 정기공연 큐시트 (설정 › 학원 운영). settings.html의 #cueHost 안을 그림.
// 저장 'academy.cuesheet' {title,date,cols:[{id,name}],rows:[{v:{열id:글}}|{im:글}],foot} / app_settings 'cuesheet' (db.js)
(function () {
var host=null,LS=[];function H(t,f){LS.push([t,f]);}
var CSS='#cueHost{font-family:Paperlogy,sans-serif;color:#17201C}\n'+
'#cueHost .cbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}\n'+
'#cueHost .btn{height:32px;padding:0 12px;border-radius:9px;border:1px solid #D5DBD8;background:#fff;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer}\n'+
'#cueHost .btn:hover{border-color:#00A6AB}\n'+
'#cueHost .sheet{display:flex;flex-direction:column;gap:14px}\n'+
'#cueHost .top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}\n'+
'#cueHost .t1{font-size:20px;font-weight:600}\n'+
'#cueHost .chip{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:9px;background:#F4F6F5;font-size:13px;font-weight:600;color:#3A4450}#cueHost .chip b{color:#8A949E;font-weight:600}\n'+
'#cueHost .tw{border:1px solid #E1E6E3;border-radius:14px;overflow:auto}\n'+
'#cueHost .g>div.c{position:relative}#cueHost .g>div.c.csel{background:#E6F6F6;box-shadow:inset 0 0 0 1px #00A6AB}#cueHost .g>div.c.cfp{box-shadow:inset 0 0 0 1.5px #00A6AB;background:#F4FBFB;outline:1px dashed #00A6AB;outline-offset:-4px}#cueHost .fdot{position:absolute;right:-5px;bottom:-5px;width:9px;height:9px;border-radius:50%;background:#00A6AB;border:2px solid #fff;z-index:4;cursor:crosshair;touch-action:none}#cueHost.rsel,#cueHost.rsel *{user-select:none;cursor:crosshair!important}\n'+
'.cueAsk{position:fixed;inset:0;z-index:60;background:rgba(20,30,30,.28);display:flex;align-items:center;justify-content:center;font-family:Paperlogy,sans-serif;animation:cqf .15s}.cueAsk .cqbox{background:#fff;border-radius:18px;box-shadow:0 18px 48px rgba(0,0,0,.18);width:340px;padding:26px 24px 20px;text-align:center;animation:cqz .18s}.cueAsk .cqic{width:46px;height:46px;border-radius:50%;background:#FDECEA;color:#D92D20;display:flex;align-items:center;justify-content:center;margin:0 auto 14px}.cueAsk .cqm{font-size:16px;font-weight:600;color:#1F2A2E;line-height:1.5;margin-bottom:22px;word-break:keep-all}.cueAsk .cqb{display:flex;gap:8px}.cueAsk button{flex:1;height:42px;border-radius:11px;font:600 15px Paperlogy,sans-serif;cursor:pointer}.cueAsk .cqn{background:#fff;border:1px solid #D5DBD8;color:#4A555A}.cueAsk .cqy{background:#D92D20;border:1px solid #D92D20;color:#fff}.cueAsk .cqn:hover{background:#F4F6F5}.cueAsk .cqy:hover{background:#C0261A}@keyframes cqf{from{opacity:0}}@keyframes cqz{from{transform:scale(.94);opacity:0}}\n'+
'#cueHost .g>div.no{position:relative}#cueHost .g>div.c,#cueHost .g>div.no{min-height:var(--rh,38px)}#cueHost .g>div.c input{min-height:var(--rh,38px)!important}#cueHost .czw{position:absolute;top:0;bottom:0;right:-4px;width:8px;cursor:col-resize;z-index:3}#cueHost .czw:after{content:"";position:absolute;left:3px;top:30%;bottom:30%;width:2px;border-radius:2px;background:transparent}#cueHost .czw:hover:after,#cueHost.rzx .czw:after{background:#00A6AB}#cueHost .czh{position:absolute;left:0;right:0;bottom:-4px;height:8px;cursor:row-resize;z-index:3}#cueHost .czh:after{content:"";position:absolute;top:3px;left:20%;right:20%;height:2px;border-radius:2px}#cueHost .czh:hover:after{background:#00A6AB}#cueHost:not(.ced) .czw,#cueHost:not(.ced) .czh{display:none}#cueHost.rzx,#cueHost.rzx *{cursor:col-resize!important;user-select:none}#cueHost.rzy,#cueHost.rzy *{cursor:row-resize!important;user-select:none}\n'+
'#cueHost .g{display:grid;font-size:14px;min-width:900px}\n'+
'#cueHost .no{font-size:12px;color:#8A949E;font-weight:600}\n'+
'#cueHost .g>div{border-left:1px solid #EEF1F0;border-top:1px solid #EEF1F0;min-height:38px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 4px;box-sizing:border-box}\n'+
'#cueHost .g>div.f{border-left:0}\n'+
'#cueHost .g>div.h{flex-direction:column;background:#F4F6F5;font-size:12px;font-weight:600;color:#5E6873;min-height:52px;line-height:1.3;border-top:0}\n'+
'#cueHost .g>div.h small{display:block;font-size:11px;font-weight:400;color:#8A949E}\n'+
'#cueHost .no{font-size:12px;color:#8A949E;font-weight:600}\n'+
'#cueHost .kd span{display:inline-block;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:600;background:#EDE6FA;color:#7A5FBF}\n'+
'#cueHost .song{font-weight:600}\n'+
'#cueHost .p{display:inline-flex;align-items:center;height:24px;padding:0 8px;border-radius:7px;font-size:12.5px;font-weight:600}\n'+
'#cueHost .cv{background:#FCE4EC;color:#9C2E5A}#cueHost .cg{background:#E3ECFD;color:#2952A3}#cueHost .ca{background:#FFF4C2;color:#7A6200}#cueHost .ck{background:#ECE4F8;color:#5B4A8B}#cueHost .cb{background:#DFF2E4;color:#2F6B43}#cueHost .cd{background:#FDEBDC;color:#9A4A12}\n'+
'#cueHost .g>div.in{grid-column:1/-1;justify-content:flex-start;gap:8px;padding:0 16px;height:30px;min-height:30px;background:#F1F3F2;border-top:2px solid #C6CDC7;font-size:12px;font-weight:600;color:#5E6873;border-left:0}\n'+
'#cueHost .g>div.emp{color:#C3CAC6}\n'+
'#cueHost .ed{font-family:inherit;font-size:inherit;font-weight:inherit;color:inherit;border:1px solid transparent;background:transparent;border-radius:6px;padding:2px 4px;outline:none}\n'+
'#cueHost .ed:hover{border-color:#DDE2DF}#cueHost .ed:focus{border-color:#00A6AB;background:#E6F6F6}\n'+
'input.t1{width:360px}\n'+
'#cueHost .g>div.c{padding:0}#cueHost .g>div.c input{width:100%;height:100%;min-height:38px;box-sizing:border-box;border:0;background:transparent;text-align:center;font-family:inherit;font-size:14px;outline:none}\n'+
'#cueHost .g>div.c input:focus{box-shadow:inset 0 0 0 2px #00A6AB;background:#F4FBFB}\n'+
'#cueHost .g>div.h{position:relative;cursor:grab}#cueHost .g>div.no,#cueHost .g>div.in{cursor:grab}#cueHost .hn{display:block;width:100%;text-align:center;line-height:1.3;word-break:keep-all}\n'+
'#cueHost .grip{position:absolute;top:3px;left:4px;font-size:15px;line-height:1;color:#AEB7B2;cursor:grab;user-select:none;touch-action:none;padding:0 2px;border-radius:4px}#cueHost .grip:hover{color:#00A6AB;background:#E6F6F6}#cueHost .g>div.cdrag{background:#E6F6F6!important;position:relative;z-index:2;box-shadow:inset 2px 0 0 #00A6AB,inset -2px 0 0 #00A6AB}#cueHost .g.dragging,#cueHost .g.dragging *{cursor:grabbing!important}\n'+
'#cueHost .no{position:relative}#cueHost .rgrip{font-size:14px;line-height:1;color:#AEB7B2;cursor:grab;user-select:none;touch-action:none;padding:1px 2px;border-radius:4px;margin-right:3px}#cueHost .rgrip:hover{color:#00A6AB;background:#E6F6F6}#cueHost .g>div.rdrag{background:#E6F6F6!important;position:relative;z-index:2;box-shadow:inset 0 2px 0 #00A6AB,inset 0 -2px 0 #00A6AB}\n'+
'#cueHost .cpen{width:36px;height:36px;padding:0;display:inline-flex;align-items:center;justify-content:center;color:#5E6873}#cueHost .cpen.on{background:#00A6AB;border-color:#00A6AB;color:#fff}#cueHost:not(.ced) .cbar .btn,#cueHost:not(.ced) .hx,#cueHost:not(.ced) .rx,#cueHost:not(.ced) .grip,#cueHost:not(.ced) .rgrip{display:none!important}#cueHost:not(.ced) .g>div.h,#cueHost:not(.ced) .g>div.no,#cueHost:not(.ced) .g>div.in{cursor:default}#cueHost:not(.ced) .ed:hover{border-color:transparent}#cueHost:not(.ced) .ed:focus,#cueHost:not(.ced) .g>div.c input:focus{background:transparent;border-color:transparent;box-shadow:none}#cueHost:not(.ced) .nb textarea{background:#FAFBFA}\n'+
'#cueHost .hx{position:absolute;top:2px;right:2px;display:none;gap:1px}#cueHost .g>div.h:hover .hx{display:flex}\n'+
'#cueHost .hx button{width:18px;height:18px;border:0;border-radius:5px;background:#fff;color:#5E6873;font-size:11px;cursor:pointer;padding:0}#cueHost .hx button.x{color:#B4332B}\n'+
'#cueHost .g>div.in input{background:transparent;border:0;font:inherit;color:inherit;outline:none;flex:1}\n'+
'#cueHost .rx{border:0;background:none;color:#C3CAC6;cursor:pointer;font-size:13px}#cueHost .rx:hover{color:#B4332B}\n'+
'#cueHost .nb{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:12px;background:#FAFBFA;border:1px solid #E8ECEA}#cueHost .nb span{font-size:12px;color:#6B7680;font-weight:600}\n'+
'#cueHost .nb textarea{min-height:70px;border:1px solid #DDE2DF;border-radius:9px;padding:10px;font-family:inherit;font-size:14px;resize:vertical;outline:none;background:#fff}#cueHost .nb textarea:focus{border-color:#00A6AB}';
var HTML='<div class="cbar"><button class="btn" id="addR">+ 줄 추가</button><button class="btn" id="addI">+ 인터미션</button><button class="btn" id="addC">+ 열 추가</button><span style="flex:1"></span><button class="btn" id="rst">처음대로</button></div><div class="sheet"><div class="top"><input class="t1 ed" id="ttl"><span class="chip"><b>날짜·시간</b><input class="ed" id="dt" style="width:190px"></span><span style="flex:1"></span><button class="btn cpen" id="cEd" title="수정하기" aria-label="수정하기"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button></div><div class="tw"><div class="g"></div></div><div class="nb"><span>비고</span><textarea id="foot" placeholder="예) 메인 보컬 1개 / 코러스 1개 / MC 무선마이크 1개"></textarea></div></div>';
var K='academy.cuesheet';
function def(){var cols=['구분','곡','Vocal','Chorus','Guitar 1 (Fender)','Guitar 2 (Marshall)','Acoustic','Piano (S90)','Bass','Drum','요청사항','비고'];
var S={};
var ids=cols.map(function(c,i){return 'k'+i;}),rows=[];for(var n=1;n<=17;n++){var v={};ids.forEach(function(id,i){v[id]=(S[n]||[])[i]||'';});rows.push({v:v});if(n===8)rows.push({im:'☕ 인터미션'});}
return {title:'2027년 8회 정기공연',date:'2027. 2. 00 (토) 5:00',cols:cols.map(function(c,i){return {id:ids[i],name:c};}),rows:rows,foot:''};}
var D;function ld(){D=null;try{D=JSON.parse(localStorage.getItem(K)||'null');}catch(e){}if(!D||!D.cols)D=def();}ld();
var past=[],fut=[],last=null;
function ask(msg,ok,fn){var o=document.createElement('div');o.className='cueAsk';o.innerHTML='<div class="cqbox" role="dialog" aria-label="확인" aria-modal="true"><div class="cqic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></div><div class="cqm"></div><div class="cqb"><button class="cqn" aria-label="닫기">취소</button><button class="cqy"></button></div></div>';o.querySelector('.cqm').textContent=msg;o.querySelector('.cqy').textContent=ok;
var end=function(y){document.removeEventListener('keydown',kd,true);o.remove();if(y){fn();save();draw();}};var kd=function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(false);}else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();end(true);}};
o.addEventListener('click',function(e){if(e.target===o||e.target.closest('.cqn'))end(false);else if(e.target.closest('.cqy'))end(true);});document.addEventListener('keydown',kd,true);document.body.appendChild(o);o.querySelector('.cqy').focus();}
function save(){var j=JSON.stringify(D);if(last==null)last=localStorage.getItem(K)||JSON.stringify(def());if(j===last)return;past.push(last);if(past.length>100)past.shift();fut=[];last=j;try{localStorage.setItem(K,j);}catch(e){}}
function step(back){var A=back?past:fut,B=back?fut:past;if(!A.length)return;var cur=JSON.stringify(D);B.push(cur);var j=A.pop();D=JSON.parse(j);last=j;try{localStorage.setItem(K,j);}catch(e){}var a=document.activeElement,k=a&&a.dataset?[a.dataset.r,a.dataset.k]:null;flip(draw);if(k&&k[0]!=null){var el=host.querySelector('[data-r="'+k[0]+'"][data-k="'+k[1]+'"]');if(el)el.focus();}}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
var drg=null,drr=null,ced=false;
function draw(){var g=host.querySelector('.g');D.cw=D.cw||{};g.style.setProperty('--rh',(D.rh||38)+'px');g.style.gridTemplateColumns='44px '+D.cols.map(function(c){if(D.cw[c.id])return D.cw[c.id]+'px';return /곡|요청|비고/.test(c.name)?'minmax(110px,1.5fr)':'minmax(80px,1fr)';}).join(' ')+' 28px';
var h='<div class="h f">순번</div>'+D.cols.map(function(c,i){return '<div class="h'+(drg&&drg.id===c.id?' cdrag':'')+'" data-fk="'+c.id+'|h"><span class="grip" data-grip="'+c.id+'" title="끌어서 옮기기">⠿</span><span class="ed hn" contenteditable="true" data-col="'+i+'">'+esc(c.name)+'</span><span class="hx"><button data-mv="'+i+'|-1" title="왼쪽으로">‹</button><button data-mv="'+i+'|1" title="오른쪽으로">›</button><button class="x" data-dc="'+i+'" title="열 지우기">×</button></span><span class="czw" data-cw="'+c.id+'" title="끌어서 폭 조정 · 두 번 누르면 원래대로"></span></div>';}).join('')+'<div class="h"></div>';
var n=0;D.rows.forEach(function(r,ri){if(!r.id)r.id='r'+ri+'_'+Math.random().toString(36).slice(2,6);var rd=drr&&drr.id===r.id?' rdrag':'';if(r.im!=null){h+='<div class="in'+rd+'" data-fk="'+r.id+'|im"><span class="rgrip" data-rgrip="'+r.id+'" title="끌어서 옮기기">⠿</span><input data-im="'+ri+'" value="'+esc(r.im)+'"><button class="rx" data-dr="'+ri+'">×</button></div>';return;}n++;h+='<div class="no f'+rd+'" data-fk="'+r.id+'|no"><span class="rgrip" data-rgrip="'+r.id+'" title="끌어서 옮기기">⠿</span>'+n+'<span class="czh" title="끌어서 줄 높이 조정(모든 줄) · 두 번 누르면 원래대로"></span></div>'+D.cols.map(function(c){return '<div class="c'+(drg&&drg.id===c.id?' cdrag':'')+rd+'" data-fk="'+c.id+'|'+r.id+'"><input data-r="'+ri+'" data-k="'+c.id+'" value="'+esc(r.v[c.id]||'')+'"></div>';}).join('')+'<div class="'+rd+'" data-fk="'+r.id+'|x"><button class="rx" data-dr="'+ri+'" title="줄 지우기">×</button></div>';});
g.innerHTML=h;host.classList.toggle('ced',ced);[].forEach.call(host.querySelectorAll('input,textarea'),function(el){el.readOnly=!ced;});[].forEach.call(host.querySelectorAll('.hn'),function(el){el.contentEditable=ced?'true':'false';});var pb=host.querySelector('#cEd');if(pb){pb.classList.toggle('on',ced);pb.title=pb.ariaLabel=ced?'수정 끝내기':'수정하기';}host.querySelector('#'+'ttl').value=D.title;host.querySelector('#'+'dt').value=D.date;host.querySelector('#'+'foot').value=D.foot;mark();}
H('change',function(e){var t=e.target,d=t.dataset;if(d.r!=null)D.rows[+d.r].v[d.k]=t.value;else if(d.im!=null)D.rows[+d.im].im=t.value;else if(t.id==='ttl')D.title=t.value;else if(t.id==='dt')D.date=t.value;else if(t.id==='foot')D.foot=t.value;else return;save();});
H('focusout',function(e){var t=e.target;if(t.dataset&&t.dataset.col!=null){D.cols[+t.dataset.col].name=t.textContent.trim()||'열';save();}});
// 한글 입력 중(조합 중) Enter·방향키: 먼저 그 칸에서 조합을 끝내고(마지막 글자가 다음 칸으로 따라가지 않게) 그다음 이동
var pend=null;H('keydown',function(e){var t=e.target;if(!t.dataset||t.dataset.r==null)return;if(!/^(Enter|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.key))return;if(!(e.isComposing||e.keyCode===229)){if(pend&&pend.k===e.key&&!e.__cs)pend=null;return;}
e.stopImmediatePropagation();pend={t:t,k:e.key};});H('compositionend',function(){var p=pend;if(!p)return;setTimeout(function(){if(pend!==p)return;pend=null;var t=p.t;if(document.activeElement!==t)return;var L=t.value.length;try{t.setSelectionRange(L,L);}catch(x){}var ev=new KeyboardEvent('keydown',{key:p.k,bubbles:true,cancelable:true});ev.__cs=1;t.dispatchEvent(ev);},60);});
H('keydown',function(e){var t=e.target,d=t.dataset||{};
if((e.ctrlKey||e.metaKey)&&!e.altKey&&/^[zZyY]$/.test(e.key)){var dirty=(d.r!=null&&t.value!==((D.rows[+d.r]||{}).v||{})[d.k]&&t.value!==(((D.rows[+d.r]||{}).v||{})[d.k]||''))||(d.col!=null&&t.textContent.trim()!==D.cols[+d.col].name)||(d.im!=null&&t.value!==D.rows[+d.im].im)||(t.id==='ttl'&&t.value!==D.title)||(t.id==='dt'&&t.value!==D.date)||(t.id==='foot'&&t.value!==D.foot);
if(dirty||!ced)return;e.preventDefault();step(/[zZ]/.test(e.key)&&!e.shiftKey);return;}
if(d.r!=null&&/^Arrow/.test(e.key)){var ins=[].slice.call(host.querySelectorAll('input[data-r]')),cols=D.cols.length,i=ins.indexOf(t),j=-1,L=t.value.length,ss=t.selectionStart,se=t.selectionEnd;
if(e.key==='ArrowUp')j=i-cols;else if(e.key==='ArrowDown')j=i+cols;else if(e.key==='ArrowLeft'&&ss===0&&se===0)j=i-1;else if(e.key==='ArrowRight'&&ss===L&&se===L)j=i+1;
if(j>=0&&ins[j]){e.preventDefault();if(t.value!==(((D.rows[+d.r]||{}).v||{})[d.k]||'')){D.rows[+d.r].v[d.k]=t.value;save();}ins[j].focus();ins[j].select();}return;}});
H('keydown',function(e){if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.col!=null){e.preventDefault();e.target.blur();}});
H('keydown',function(e){var t=e.target;if(e.key==='Enter'&&t.dataset&&t.dataset.r!=null){e.preventDefault();var ins=[].slice.call(host.querySelectorAll('[data-k="'+t.dataset.k+'"]'));var i=ins.indexOf(t);if(ins[i+1])ins[i+1].focus();}});
H('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
if(d.mv){var p=d.mv.split('|'),i=+p[0],j=i+(+p[1]);if(j<0||j>=D.cols.length)return;var x=D.cols[i];D.cols[i]=D.cols[j];D.cols[j]=x;}
else if(d.dc!=null){var ci=+d.dc;ask("'"+D.cols[ci].name+"' 열을 삭제하시겠습니까?",'삭제',function(){D.cols.splice(ci,1);});return;}
else if(d.dr!=null){var ri=+d.dr,rr=D.rows[ri];ask(rr.im!=null?'인터미션을 삭제하시겠습니까?':(DR().indexOf(ri)+1)+'번 줄을 삭제하시겠습니까?','삭제',function(){D.rows.splice(D.rows.indexOf(rr),1);});return;}
else if(b.id==='addR')D.rows.push({v:{}});else if(b.id==='addI')D.rows.push({im:'☕ 인터미션'});
else if(b.id==='addC'){D.cols.splice(Math.max(0,D.cols.length-2),0,{id:'k'+Date.now(),name:'새 열'});}
else if(b.id==='cEd'){ced=!ced;draw();return;}else if(b.id==='rst'){ask('처음 양식으로 되돌리시겠습니까?','되돌리기',function(){D=def();});return;}else return;save();draw();});

function flip(fn,skip){var g=host.querySelector('.g'),P={};[].forEach.call(g.querySelectorAll('[data-fk]'),function(el){var b=el.getBoundingClientRect();P[el.dataset.fk]=[b.left-(+el.dataset.tx||0),b.top-(+el.dataset.ty||0)];});fn();
[].forEach.call(g.querySelectorAll('[data-fk]'),function(el){if(skip&&skip(el))return;var o=P[el.dataset.fk];if(!o)return;var b=el.getBoundingClientRect(),dx=o[0]-b.left,dy=o[1]-b.top;if(!dx&&!dy)return;el.style.transition='none';el.style.transform='translate('+dx+'px,'+dy+'px)';el.getBoundingClientRect();el.style.transition='transform .18s ease';el.style.transform='';});}
// 끌기: 처음 자리(칸 가운데)를 한 번만 재고, 손가락이 가장 가까운 자리로 감 (움직이는 중인 칸 위치로 판단하지 않음 → 흔들림 없음)
function startDrag(e,ax,id){var list=ax==='x'?D.cols:D.rows,fr=list.findIndex(function(x){return x.id===id;});if(fr<0)return;
var sel=function(x){return host.querySelector('[data-fk="'+(ax==='x'?x.id+'|h':x.id+'|'+(x.im!=null?'im':'no'))+'"]');};
var slots=list.map(function(x){var b=sel(x).getBoundingClientRect();return ax==='x'?[b.left,b.right]:[b.top,b.bottom];});
var orig=list.slice(),p0=ax==='x'?e.clientX:e.clientY,cur=fr,on=false,y0=0;
var follow=function(v){var d=v-p0-(slots[cur][0]-slots[fr][0]);if(cur>fr)d+= (slots[fr][1]-slots[fr][0])-(slots[cur][1]-slots[cur][0]);[].forEach.call(host.querySelectorAll(ax==='x'?'.cdrag':'.rdrag'),function(el){el.style.transition='none';el.style.transform=ax==='x'?'translateX('+d+'px)':'translateY('+d+'px)';});};
var mv=function(ev){var v=ax==='x'?ev.clientX:ev.clientY;if(!on){if(Math.abs(v-p0)<4)return;on=true;if(ax==='x')drg={id:id};else drr={id:id};host.querySelector('.g').classList.add('dragging');flip(draw);}
var c=fr+(v-p0)/1e9,best=fr,bd=1e9;slots.forEach(function(s,i){var m=(s[0]+s[1])/2,dd=Math.abs(v-(p0-((slots[fr][0]+slots[fr][1])/2))-m);if(dd<bd){bd=dd;best=i;}});
if(best!==cur){cur=best;var a=orig.slice(),x=a.splice(fr,1)[0];a.splice(cur,0,x);if(ax==='x')D.cols=a;else D.rows=a;flip(draw,function(el){return el.classList.contains(ax==='x'?'cdrag':'rdrag');});}
follow(v);};
var up=function(){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);if(!on)return;drg=null;drr=null;save();flip(draw);};
document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);}
// 여러 칸 고르기(끌기) + 채우기 점(오른쪽 아래 동그라미를 끌면 엑셀처럼 복사)
var sel=null,selOn=false;
H('pointerdown',function(e){if(e.button||!ced)return;var w=e.target.closest('.czw'),hh=e.target.closest('.czh');if(!w&&!hh)return;e.preventDefault();e.stopImmediatePropagation();var g=host.querySelector('.g'),x0=e.clientX,y0=e.clientY,cell=e.target.parentNode,b=cell.getBoundingClientRect(),id=w&&w.dataset.cw;host.classList.add(w?'rzx':'rzy');
var mv=function(ev){if(w){D.cw[id]=Math.max(44,Math.round(b.width+ev.clientX-x0));var c=[].map.call(D.cols,function(c){return D.cw[c.id]?D.cw[c.id]+'px':null;});var cs=getComputedStyle(g).gridTemplateColumns.split(' ');var k=D.cols.findIndex(function(c){return c.id===id;});cs[k+1]=D.cw[id]+'px';g.style.gridTemplateColumns=cs.join(' ');}else{D.rh=Math.max(28,Math.min(160,Math.round(b.height+ev.clientY-y0)));g.style.setProperty('--rh',D.rh+'px');}};
var up=function(){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);host.classList.remove('rzx','rzy');save();draw();};document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);});
H('dblclick',function(e){if(!ced)return;var w=e.target.closest('.czw');if(w){delete D.cw[w.dataset.cw];save();draw();}else if(e.target.closest('.czh')){delete D.rh;save();draw();}});
function DR(){var a=[];D.rows.forEach(function(r,i){if(r.im==null)a.push(i);});return a;}
function cellAt(x,y){var el=document.elementFromPoint(x,y);el=el&&el.closest&&el.closest('#cueHost .g>div.c');if(!el)return null;var i=el.querySelector('input[data-r]');if(!i)return null;var ci=-1;D.cols.forEach(function(c,k){if(c.id===i.dataset.k)ci=k;});return [DR().indexOf(+i.dataset.r),ci];}
function bx(s){return {p0:Math.min(s.a[0],s.b[0]),p1:Math.max(s.a[0],s.b[0]),c0:Math.min(s.a[1],s.b[1]),c1:Math.max(s.a[1],s.b[1])};}
function cdiv(p,c){var dr=DR(),r=D.rows[dr[p]],col=D.cols[c];if(!r||!col)return null;return host.querySelector('.g>div.c[data-fk="'+col.id+'|'+r.id+'"]');}
function mark(E){if(!host)return;[].forEach.call(host.querySelectorAll('.csel,.cfp'),function(el){el.classList.remove('csel','cfp');});var o=host.querySelector('.fdot');if(o)o.remove();if(!sel||!ced)return;var B=bx(sel),p,c,el;for(p=B.p0;p<=B.p1;p++)for(c=B.c0;c<=B.c1;c++){el=cdiv(p,c);if(el)el.classList.add('csel');}
if(E)for(p=E.p0;p<=E.p1;p++)for(c=E.c0;c<=E.c1;c++){if(p>=B.p0&&p<=B.p1&&c>=B.c0&&c<=B.c1)continue;el=cdiv(p,c);if(el)el.classList.add('cfp');}
var Z=E||B;el=cdiv(Z.p1,Z.c1);if(el){var d=document.createElement('span');d.className='fdot';d.title='끌어서 채우기';el.appendChild(d);}}
function multi(){if(!sel)return false;var B=bx(sel);return B.p0!==B.p1||B.c0!==B.c1;}
H('focusin',function(e){var t=e.target;if(selOn||!t.dataset||t.dataset.r==null)return;var b=t.getBoundingClientRect(),c=cellAt(b.left+b.width/2,b.top+b.height/2);if(c){sel={a:c,b:c};mark();}});
H('pointerdown',function(e){if(e.button||!ced)return;var dot=e.target.closest('.fdot');
if(dot&&sel){e.preventDefault();e.stopImmediatePropagation();var B=bx(sel),E=B;var mv=function(ev){var c=cellAt(ev.clientX,ev.clientY);if(!c)return;var dp=c[0]>B.p1?c[0]-B.p1:c[0]<B.p0?c[0]-B.p0:0,dc=c[1]>B.c1?c[1]-B.c1:c[1]<B.c0?c[1]-B.c0:0;E={p0:B.p0,p1:B.p1,c0:B.c0,c1:B.c1};if(dp&&Math.abs(dp)>=Math.abs(dc)){if(dp>0)E.p1=c[0];else E.p0=c[0];}else if(dc){if(dc>0)E.c1=c[1];else E.c0=c[1];}mark(E);};
var up=function(){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);host.classList.remove('rsel');var h=B.p1-B.p0+1,w=B.c1-B.c0+1,dr=DR(),ch=false;for(var p=E.p0;p<=E.p1;p++)for(var c=E.c0;c<=E.c1;c++){if(p>=B.p0&&p<=B.p1&&c>=B.c0&&c<=B.c1)continue;var sp=B.p0+(((p-B.p0)%h)+h)%h,sc=B.c0+(((c-B.c0)%w)+w)%w;var v=D.rows[dr[sp]].v[D.cols[sc].id]||'';D.rows[dr[p]].v[D.cols[c].id]=v;ch=true;}
sel={a:[E.p0,E.c0],b:[E.p1,E.c1]};if(ch){save();draw();}else mark();};
host.classList.add('rsel');document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);return;}
var t=e.target.closest('#cueHost .g>div.c');if(!t){if(!e.target.closest('.fdot')){sel=null;mark();}return;}var a=cellAt(e.clientX,e.clientY);if(!a)return;if(e.shiftKey&&sel){e.preventDefault();sel.b=a;selOn=true;document.activeElement&&document.activeElement.blur();selOn=false;mark();return;}sel={a:a,b:a};mark();
var go=false,mv2=function(ev){var c=cellAt(ev.clientX,ev.clientY);if(!c)return;if(!go&&c[0]===a[0]&&c[1]===a[1])return;if(!go){go=true;selOn=true;host.classList.add('rsel');var ae=document.activeElement;if(ae&&ae.blur)ae.blur();}ev.preventDefault();try{window.getSelection().removeAllRanges();}catch(x){}sel.b=c;mark();};
var up2=function(){document.removeEventListener('pointermove',mv2);document.removeEventListener('pointerup',up2);host.classList.remove('rsel');setTimeout(function(){selOn=false;},0);};
document.addEventListener('pointermove',mv2);document.addEventListener('pointerup',up2);});
document.addEventListener('keydown',function(e){if(!host||!host.isConnected||!ced||!multi())return;var ae=document.activeElement;if(ae&&ae.closest&&ae.closest('#cueHost')&&/INPUT|TEXTAREA/.test(ae.tagName)&&!ae.readOnly)return;
if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();var B=bx(sel),dr=DR();for(var p=B.p0;p<=B.p1;p++)for(var c=B.c0;c<=B.c1;c++)D.rows[dr[p]].v[D.cols[c].id]='';save();draw();}
else if(e.key==='Escape'){sel=null;mark();}});
H('pointerdown',function(e){if(e.button||!ced)return;if(e.target.closest('button,input,textarea,.hn'))return;var h=e.target.closest('.g>div.h[data-fk]');if(h){e.preventDefault();startDrag(e,'x',h.dataset.fk.split('|')[0]);return;}
var r=e.target.closest('.g>div.no[data-fk],.g>div.in[data-fk],[data-rgrip]');if(r){e.preventDefault();startDrag(e,'y',(r.dataset.rgrip||r.dataset.fk.split('|')[0]));}});
function mount(){var h=document.getElementById('cueHost');if(!h||h===host)return;host=h;
if(!document.getElementById('cueCss')){var s=document.createElement('style');s.id='cueCss';s.textContent=CSS;document.head.appendChild(s);}
host.innerHTML=HTML;LS.forEach(function(x){host.addEventListener(x[0],x[1]);});ld();draw();}
window.addEventListener('storage',function(e){if(e.key===K&&host&&document.body.contains(host)&&!host.contains(document.activeElement)){ld();draw();}});
document.addEventListener('keydown',function(e){if(!host||!document.body.contains(host)||host.contains(e.target))return;if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||document.querySelector('[role=dialog]'))return;if(ced&&(e.ctrlKey||e.metaKey)&&/^[zZyY]$/.test(e.key)){e.preventDefault();step(/[zZ]/.test(e.key)&&!e.shiftKey);}});
new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});
function doPrint(){ld();
var wt=D.cols.map(function(c){return /곡|요청|비고/.test(c.name)?1.6:1;}),sw=wt.reduce(function(x,y){return x+y;},0);
var cg='<colgroup><col style="width:36px">'+wt.map(function(x){return '<col style="width:'+(x/sw*100).toFixed(2)+'%">';}).join('')+'</colgroup>';
var th='<th class="no">#</th>'+D.cols.map(function(c){return '<th>'+esc(c.name).replace(/ \(/,'<br><small>(')+(/ \(/.test(c.name)?'</small>':'')+'</th>';}).join('');
var n=0,tr=D.rows.map(function(r){if(r.im!=null)return '<tr class="im"><td colspan="'+(D.cols.length+1)+'"><span>'+esc(r.im)+'</span></td></tr>';n++;return '<tr><td class="no"><b>'+n+'</b></td>'+D.cols.map(function(c){return '<td>'+esc(r.v[c.id]||'')+'</td>';}).join('')+'</tr>';}).join('');
var F="@font-face{font-family:Paperlogy;src:url(https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-4Regular.woff2);font-weight:400}@font-face{font-family:Paperlogy;src:url(https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-6SemiBold.woff2);font-weight:600}@font-face{font-family:Paperlogy;src:url(https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-8ExtraBold.woff2);font-weight:800}";
var C=F+"@page{size:A4 landscape;margin:9mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}body{margin:0;font-family:Paperlogy,sans-serif;color:#17201C}"+
".hd{display:flex;align-items:flex-end;gap:14px;padding:0 4px 10px;border-bottom:3px solid #00A6AB;margin-bottom:10px}.ic{width:34px;height:34px;border-radius:9px;background:#E08A3C;color:#fff;display:flex;align-items:center;justify-content:center}"+
".tt{font-size:24px;font-weight:800;line-height:1.1;background:linear-gradient(transparent 62%,#FBE3CC 62%);padding:0 2px}.sub{font-size:11px;font-weight:600;color:#00A6AB;letter-spacing:2px;margin-bottom:3px}.sp{flex:1}.dt{font-size:13px;font-weight:600;color:#3A4450;background:#F4F6F5;border-radius:8px;padding:6px 12px}.ac{font-size:12px;font-weight:600;color:#8A949E}"+
".tw{border:1.5px solid #9AA5A0;border-radius:10px;overflow:hidden}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px}"+
"th{background:#E6F6F6;color:#00585B;font-weight:600;font-size:11.5px;padding:6px 3px;line-height:1.2;border-left:1px solid #BFE3E4;border-bottom:1.5px solid #00A6AB}th small{font-size:9.5px;font-weight:400;color:#4F8F91}th:first-child,td:first-child{border-left:0}"+
"td{height:31px;padding:2px 4px;text-align:center;border-left:1px solid #E1E6E3;border-top:1px solid #E1E6E3;word-break:keep-all}tbody tr:nth-child(even):not(.im) td{background:#FAFBFA}"+
"td.no b{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;border-radius:10px;background:#F1F3F2;font-size:10.5px;font-weight:600;color:#5E6873}"+
"tr.im td{background:#FFF4E6;border-top:1.5px dashed #E08A3C;border-bottom:1.5px dashed #E08A3C;height:24px;text-align:center}tr.im span{font-size:12px;font-weight:600;color:#9A4A12;letter-spacing:3px}"+
".f{margin-top:10px;display:flex;gap:10px;align-items:stretch}.fb{flex:1;border:1.5px solid #E1E6E3;border-left:4px solid #E08A3C;border-radius:8px;padding:7px 12px;font-size:12px;white-space:pre-wrap;min-height:34px}.fb b{display:block;font-size:11px;color:#9A4A12;margin-bottom:2px}";
var ico='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
var html='<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>'+esc(D.title||'큐시트')+'</title><style>'+C+'</style></head><body><div class="hd"><span class="ic">'+ico+'</span><div><div class="sub">CUE SHEET</div><div class="tt">'+esc(D.title||'')+'</div></div><span class="sp"></span>'+(D.date?'<span class="dt">'+esc(D.date)+'</span>':'')+'<span class="ac">현실용음악학원</span></div><div class="tw"><table>'+cg+'<thead><tr>'+th+'</tr></thead><tbody>'+tr+'</tbody></table></div>'+(D.foot?'<div class="f"><div class="fb"><b>비고</b>'+esc(D.foot)+'</div></div>':'')+'</body></html>';
window.__cueHtml=html;
var old=document.getElementById('cuePrintFr');if(old)old.remove();var fr=document.createElement('iframe');fr.id='cuePrintFr';fr.setAttribute('aria-hidden','true');fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';document.body.appendChild(fr);
var w=fr.contentWindow;w.document.open();w.document.write(html);w.document.close();
var go=function(){try{w.focus();w.print();}catch(e){}setTimeout(function(){fr.remove();window.focus();},1000);};
if(w.document.fonts&&w.document.fonts.ready)w.document.fonts.ready.then(function(){setTimeout(go,150);});else setTimeout(go,500);}
window.CueSheet={print:doPrint};
})();

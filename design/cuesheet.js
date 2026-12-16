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
'#cueHost .g>div.h{position:relative}#cueHost .hn{display:block;width:100%;text-align:center;line-height:1.3;word-break:keep-all}\n'+
'#cueHost .grip{position:absolute;top:3px;left:4px;font-size:15px;line-height:1;color:#AEB7B2;cursor:grab;user-select:none;touch-action:none;padding:0 2px;border-radius:4px}#cueHost .grip:hover{color:#00A6AB;background:#E6F6F6}#cueHost .g>div.cdrag{background:#E6F6F6!important;position:relative;z-index:2;box-shadow:inset 2px 0 0 #00A6AB,inset -2px 0 0 #00A6AB}#cueHost .g.dragging,#cueHost .g.dragging *{cursor:grabbing!important}\n'+
'#cueHost .no{position:relative}#cueHost .rgrip{font-size:14px;line-height:1;color:#AEB7B2;cursor:grab;user-select:none;touch-action:none;padding:1px 2px;border-radius:4px;margin-right:3px}#cueHost .rgrip:hover{color:#00A6AB;background:#E6F6F6}#cueHost .g>div.rdrag{background:#E6F6F6!important;position:relative;z-index:2;box-shadow:inset 0 2px 0 #00A6AB,inset 0 -2px 0 #00A6AB}\n'+
'#cueHost .hx{position:absolute;top:2px;right:2px;display:none;gap:1px}#cueHost .g>div.h:hover .hx{display:flex}\n'+
'#cueHost .hx button{width:18px;height:18px;border:0;border-radius:5px;background:#fff;color:#5E6873;font-size:11px;cursor:pointer;padding:0}#cueHost .hx button.x{color:#B4332B}\n'+
'#cueHost .g>div.in input{background:transparent;border:0;font:inherit;color:inherit;outline:none;flex:1}\n'+
'#cueHost .rx{border:0;background:none;color:#C3CAC6;cursor:pointer;font-size:13px}#cueHost .rx:hover{color:#B4332B}\n'+
'#cueHost .nb{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:12px;background:#FAFBFA;border:1px solid #E8ECEA}#cueHost .nb span{font-size:12px;color:#6B7680;font-weight:600}\n'+
'#cueHost .nb textarea{min-height:70px;border:1px solid #DDE2DF;border-radius:9px;padding:10px;font-family:inherit;font-size:14px;resize:vertical;outline:none;background:#fff}#cueHost .nb textarea:focus{border-color:#00A6AB}';
var HTML='<div class="cbar"><button class="btn" id="addR">+ 줄 추가</button><button class="btn" id="addI">+ 인터미션</button><button class="btn" id="addC">+ 열 추가</button><span style="flex:1"></span><button class="btn" id="rst">처음대로</button></div><div class="sheet"><div class="top"><input class="t1 ed" id="ttl"><span class="chip"><b>날짜·시간</b><input class="ed" id="dt" style="width:190px"></span></div><div class="tw"><div class="g"></div></div><div class="nb"><span>비고</span><textarea id="foot" placeholder="예) 메인 보컬 1개 / 코러스 1개 / MC 무선마이크 1개"></textarea></div></div>';
var K='academy.cuesheet';
function def(){var cols=['구분','곡','Vocal','Chorus','Guitar 1 (Fender)','Guitar 2 (Marshall)','Acoustic','Piano (S90)','Bass','Drum','요청사항','비고'];
var S={};
var ids=cols.map(function(c,i){return 'k'+i;}),rows=[];for(var n=1;n<=17;n++){var v={};ids.forEach(function(id,i){v[id]=(S[n]||[])[i]||'';});rows.push({v:v});if(n===8)rows.push({im:'☕ 인터미션'});}
return {title:'2027년 8회 정기공연',date:'2027. 2. 00 (토) 5:00',cols:cols.map(function(c,i){return {id:ids[i],name:c};}),rows:rows,foot:''};}
var D;function ld(){D=null;try{D=JSON.parse(localStorage.getItem(K)||'null');}catch(e){}if(!D||!D.cols)D=def();}ld();
function save(){try{localStorage.setItem(K,JSON.stringify(D));}catch(e){}}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
var drg=null,drr=null;
function draw(){var g=host.querySelector('.g');g.style.gridTemplateColumns='44px '+D.cols.map(function(c){return /곡|요청|비고/.test(c.name)?'minmax(110px,1.5fr)':'minmax(80px,1fr)';}).join(' ')+' 28px';
var h='<div class="h f">순번</div>'+D.cols.map(function(c,i){return '<div class="h'+(drg&&drg.id===c.id?' cdrag':'')+'" data-fk="'+c.id+'|h"><span class="grip" data-grip="'+c.id+'" title="끌어서 옮기기">⠿</span><span class="ed hn" contenteditable="true" data-col="'+i+'">'+esc(c.name)+'</span><span class="hx"><button data-mv="'+i+'|-1" title="왼쪽으로">‹</button><button data-mv="'+i+'|1" title="오른쪽으로">›</button><button class="x" data-dc="'+i+'" title="열 지우기">×</button></span></div>';}).join('')+'<div class="h"></div>';
var n=0;D.rows.forEach(function(r,ri){if(!r.id)r.id='r'+ri+'_'+Math.random().toString(36).slice(2,6);var rd=drr&&drr.id===r.id?' rdrag':'';if(r.im!=null){h+='<div class="in'+rd+'" data-fk="'+r.id+'|im"><span class="rgrip" data-rgrip="'+r.id+'" title="끌어서 옮기기">⠿</span><input data-im="'+ri+'" value="'+esc(r.im)+'"><button class="rx" data-dr="'+ri+'">×</button></div>';return;}n++;h+='<div class="no f'+rd+'" data-fk="'+r.id+'|no"><span class="rgrip" data-rgrip="'+r.id+'" title="끌어서 옮기기">⠿</span>'+n+'</div>'+D.cols.map(function(c){return '<div class="c'+(drg&&drg.id===c.id?' cdrag':'')+rd+'" data-fk="'+c.id+'|'+r.id+'"><input data-r="'+ri+'" data-k="'+c.id+'" value="'+esc(r.v[c.id]||'')+'"></div>';}).join('')+'<div class="'+rd+'" data-fk="'+r.id+'|x"><button class="rx" data-dr="'+ri+'" title="줄 지우기">×</button></div>';});
g.innerHTML=h;host.querySelector('#'+'ttl').value=D.title;host.querySelector('#'+'dt').value=D.date;host.querySelector('#'+'foot').value=D.foot;}
H('change',function(e){var t=e.target,d=t.dataset;if(d.r!=null)D.rows[+d.r].v[d.k]=t.value;else if(d.im!=null)D.rows[+d.im].im=t.value;else if(t.id==='ttl')D.title=t.value;else if(t.id==='dt')D.date=t.value;else if(t.id==='foot')D.foot=t.value;else return;save();});
H('focusout',function(e){var t=e.target;if(t.dataset&&t.dataset.col!=null){D.cols[+t.dataset.col].name=t.textContent.trim()||'열';save();}});
H('keydown',function(e){if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.col!=null){e.preventDefault();e.target.blur();}});
H('keydown',function(e){var t=e.target;if(e.key==='Enter'&&t.dataset&&t.dataset.r!=null){e.preventDefault();var ins=[].slice.call(host.querySelectorAll('[data-k="'+t.dataset.k+'"]'));var i=ins.indexOf(t);if(ins[i+1])ins[i+1].focus();}});
H('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
if(d.mv){var p=d.mv.split('|'),i=+p[0],j=i+(+p[1]);if(j<0||j>=D.cols.length)return;var x=D.cols[i];D.cols[i]=D.cols[j];D.cols[j]=x;}
else if(d.dc!=null){if(!confirm("'"+D.cols[+d.dc].name+"' 열을 지울까요?"))return;D.cols.splice(+d.dc,1);}
else if(d.dr!=null){D.rows.splice(+d.dr,1);}
else if(b.id==='addR')D.rows.push({v:{}});else if(b.id==='addI')D.rows.push({im:'☕ 인터미션'});
else if(b.id==='addC'){D.cols.splice(Math.max(0,D.cols.length-2),0,{id:'k'+Date.now(),name:'새 열'});}
else if(b.id==='rst'){if(!confirm('처음 양식으로 되돌릴까요?'))return;D=def();}else return;save();draw();});

function flip(fn){var g=host.querySelector('.g'),P={};[].forEach.call(g.querySelectorAll('[data-fk]'),function(el){var b=el.getBoundingClientRect();P[el.dataset.fk]=[b.left,b.top];});fn();
[].forEach.call(g.querySelectorAll('[data-fk]'),function(el){var o=P[el.dataset.fk];if(o==null)return;var b=el.getBoundingClientRect(),dx=o[0]-b.left,dy=o[1]-b.top;if(!dx&&!dy)return;el.style.transition='none';el.style.transform='translate('+dx+'px,'+dy+'px)';requestAnimationFrame(function(){requestAnimationFrame(function(){el.style.transition='transform .2s ease';el.style.transform='';});});});}
H('pointerdown',function(e){var gp=e.target.closest('[data-grip]');if(!gp)return;e.preventDefault();drg={id:gp.dataset.grip};flip(draw);
var mv=function(ev){var hs=[].slice.call(host.querySelectorAll('.g>div.h[data-fk]'));var to=-1;hs.forEach(function(el,i){var r=el.getBoundingClientRect();if(ev.clientX>=r.left&&ev.clientX<r.right)to=i;});var fr=D.cols.findIndex(function(c){return c.id===drg.id;});if(to<0||to===fr)return;var c=D.cols.splice(fr,1)[0];D.cols.splice(to,0,c);flip(draw);};
var up=function(){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);drg=null;save();draw();};
document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);});
H('pointerdown',function(e){var gp=e.target.closest('[data-rgrip]');if(!gp)return;e.preventDefault();drr={id:gp.dataset.rgrip};flip(draw);
var mv=function(ev){var fr=D.rows.findIndex(function(r){return r.id===drr.id;}),to=-1;D.rows.forEach(function(r,i){var el=host.querySelector('[data-fk="'+r.id+'|'+(r.im!=null?'im':'no')+'"]');if(!el)return;var b=el.getBoundingClientRect();if(ev.clientY>=b.top&&ev.clientY<b.bottom)to=i;});if(to<0||to===fr)return;var x=D.rows.splice(fr,1)[0];D.rows.splice(to,0,x);flip(draw);};
var up=function(){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);drr=null;save();draw();};
document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);});
function mount(){var h=document.getElementById('cueHost');if(!h||h===host)return;host=h;
if(!document.getElementById('cueCss')){var s=document.createElement('style');s.id='cueCss';s.textContent=CSS;document.head.appendChild(s);}
host.innerHTML=HTML;LS.forEach(function(x){host.addEventListener(x[0],x[1]);});ld();draw();}
window.addEventListener('storage',function(e){if(e.key===K&&host&&document.body.contains(host)&&!host.contains(document.activeElement)){ld();draw();}});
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

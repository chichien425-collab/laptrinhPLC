const $=id=>document.getElementById(id);
let S={p:[],cur:0};
function load(){try{const s=localStorage.getItem('plc1');if(s)S=JSON.parse(s)}catch(e){}if(!S.p.length)S.p.push(mk('Dự án 1'));S.p.forEach(p=>{if(!p.v){if(!p.pr){const d=mk('');p.io=d.io;p.pr=d.pr}p.v=2}})}
function save(){try{localStorage.setItem('plc1',JSON.stringify(S))}catch(e){}}
function mk(n){return{id:Date.now()+Math.random(),n,v:2,br:'Mitsubishi FX/Q',pr:'Băng tải chạy đến khi cảm biến phôi báo có\nXi lanh ra đến khi GH ra\nChờ 1 giây\nXi lanh về đến khi GH về',io:[{t:'I',a:'X0',n:'START'},{t:'I',a:'X1',n:'STOP'},{t:'I',a:'X2',n:'Cảm biến phôi'},{t:'I',a:'X3',n:'GH ra',sm:'Y1'},{t:'I',a:'X4',n:'GH về',sm:'!Y1'},{t:'O',a:'Y0',n:'Băng tải'},{t:'O',a:'Y1',n:'Xi lanh ra'}],dev:[]}}
const P=()=>S.p[S.cur];
function pjList(){$('pj').innerHTML=S.p.map((p,i)=>`<option value="${i}">${esc(p.n)}</option>`).join('');$('pj').value=S.cur}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function ask(lb,val,fn,noIn){$('pb').hidden=false;$('pn').hidden=!!noIn;$('pn').value=val||'';$('pn').placeholder=lb;$('pl').textContent=noIn?lb:'';const go=()=>{const v=$('pn').value.trim();if(!noIn&&!v)return;$('pb').hidden=true;fn(v)};$('pok').onclick=go;$('pcx').onclick=()=>{$('pb').hidden=true};$('pn').onkeydown=e=>{if(e.key==='Enter')go();if(e.key==='Escape')$('pb').hidden=true};if(!noIn){$('pn').focus();$('pn').select()}}
function addPj(){ask('Tên dự án mới','',v=>{S.p.push(mk(v));S.cur=S.p.length-1;save();refresh()})}
function renPj(){ask('Tên mới',P().n,v=>{P().n=v;save();pjList()})}
function delPj(){if(S.p.length<2){ask('Cần giữ ít nhất 1 dự án.','',()=>{},1);return}ask('Xóa dự án "'+P().n+'"?','',()=>{S.p.splice(S.cur,1);S.cur=0;save();refresh()},1)}
$('pj').onchange=e=>{S.cur=+e.target.value;refresh()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.tab').forEach(x=>x.classList.remove('on'));b.classList.add('on');$(b.dataset.t).classList.add('on');if(b.dataset.t==='t3')startSim();if(b.dataset.t==='t2')gen()});

/* ---------- Tab 1 ---------- */
const CATS=['Cảm biến NPN/PNP','Relay/Contactor','Biến tần','Servo','Truyền thông','Khác'];
const WK={npn:'Cảm biến NPN 3 dây',pnp:'Cảm biến PNP 3 dây',relay:'Relay/Contactor + SSR',vfd:'Biến tần (điều khiển I/O)',servo:'Servo (CN1/CN3)',rs485:'RS-485 / Modbus'};
const DB=[
{c:'E3Z-D62',n:'Omron E3Z-D62',k:0,d:'Quang phản xạ, NPN, 12–24VDC, nâu +24V, xanh 0V, đen tín hiệu',w:'npn'},
{c:'E3Z-D82',n:'Omron E3Z-D82',k:0,d:'Quang phản xạ, PNP, 12–24VDC',w:'pnp'},
{c:'LJ12A3-4-Z/BX',n:'Cảm biến tiệm cận LJ12A3',k:0,d:'NPN NO, 6–36VDC, tầm 4mm',w:'npn'},
{c:'PR18-8DP',n:'Autonics PR18-8DP',k:0,d:'Tiệm cận PNP NO, 12–24VDC, tầm 8mm',w:'pnp'},
{c:'MY2N-GS',n:'Omron MY2N-GS relay',k:1,d:'Relay 2 tiếp điểm, cuộn 24VDC, chân A1/A2 cuộn',w:'relay'},
{c:'SC-N1',n:'Mitsubishi SC-N1 contactor',k:1,d:'Contactor 3P 220VAC, cuộn A1/A2',w:'relay'},
{c:'FR-D720',n:'Mitsubishi FR-D720 biến tần',k:2,d:'STF/STR chạy thuận/nghịch, SD chung, 10/2/5 analog, RS-485 PU',w:'vfd'},
{c:'GD20',n:'INVT GD20 biến tần',k:2,d:'S1–S4 đầu vào số, COM/+24V, AI1 0–10V, RS-485',w:'vfd'},
{c:'MR-JE-A',n:'Mitsubishi MR-JE-A servo',k:3,d:'CN1: PP/NP xung, SON, EMG, LSP/LSN; CN3: USB/RS-422',w:'servo'},
{c:'ASD-B2',n:'Delta ASD-B2 servo',k:3,d:'CN1: PULSE/SIGN, SON, ALRM; CN3: RS-485',w:'servo'},
{c:'RS485-MODBUS',n:'Modbus RTU cơ bản',k:4,d:'A(D+)/B(D-), 9600/19200 8N1/8E1, điện trở cuối 120Ω ở 2 đầu',w:'rs485'}];
const all=()=>DB.concat(P().dev);
function renDevs(hl){const q=$('q').value.toLowerCase(),c=$('cat').value;if(!q&&!hl){$('devs').innerHTML='';return}const r=all().filter(d=>(c===''||d.k==c)&&(hl?d.c.toLowerCase()===hl.toLowerCase():(d.c+d.n+d.d).toLowerCase().includes(q)));
$('devs').innerHTML=r.length?r.map(d=>`<div class="dev"><h4>${esc(d.n)} <span class="mute">${esc(d.c)} · ${CATS[d.k]}</span></h4>${(S.img||{})[d.c]?`<img src="${S.img[d.c]}" alt="" style="max-width:160px;border-radius:4px;display:block;margin:4px 0">`:''}<div>${esc(d.d)}</div><button onclick="pickImg('${esc(d.c)}')">Ảnh</button> ${d.w?`<button onclick="showW('${d.w}')">Xem sơ đồ</button>`:''}${d.my?` <button class="d" onclick="delDev('${esc(d.c)}')">Xóa</button>`:''}</div>`).join(''):'<div class="mute">Không thấy thiết bị. Thêm mới ở khung bên cạnh.</div>'}
function addDev(){const c=$('nc').value.trim();if(!c)return;P().dev.push({c,n:$('nn').value||c,k:+$('nk').value,d:$('nd').value,my:1});save();$('nc').value=$('nn').value=$('nd').value='';renDevs();renImg()}
function delDev(c){P().dev=P().dev.filter(d=>d.c!==c);save();renDevs();renImg()}
$('q').oninput=()=>renDevs();$('cat').onchange=()=>renDevs();
$('cat').innerHTML='<option value="">Tất cả loại</option>'+CATS.map((c,i)=>`<option value="${i}">${c}</option>`).join('');
$('nk').innerHTML=CATS.map((c,i)=>`<option value="${i}">${c}</option>`).join('');
$('wk').innerHTML=Object.entries(WK).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('wk').onchange=()=>showW($('wk').value);
function showW(k){$('wk').value=k;$('wd').innerHTML=W[k];$('wd').scrollIntoView({block:'nearest'})}
const L=(x1,y1,x2,y2,c)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="3"/>`;
const T=(x,y,s,a)=>`<text x="${x}" y="${y}" font-size="13" fill="currentColor" text-anchor="${a||'start'}">${s}</text>`;
const BX=(x,y,w,h,s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/>`+T(x+w/2,y+h/2+4,s,'middle');
const sv=b=>`<svg viewBox="0 0 560 220" width="560" style="max-width:100%;color:var(--ink)">${b}</svg>`;
const sensor=n=>sv(BX(30,30,130,150,n?'Cảm biến NPN':'Cảm biến PNP')+L(160,60,380,60,'#8b5a2b')+T(170,52,'Nâu: +24V')+L(160,110,380,110,'#d64545')+(n?'':'')+L(160,150,380,150,'#2b6fd6')+T(170,142,'Xanh: 0V')+
 (n?L(160,110,380,110,'#222')+T(170,102,'Đen: tín hiệu'):L(160,110,380,110,'#222')+T(170,102,'Đen: tín hiệu'))+BX(380,30,150,150,'PLC')+T(390,64,'+24V')+T(390,114,'Input X')+T(390,154,'0V / COM')+T(30,205,n?'NPN: ngõ ra kéo xuống 0V → PLC COM nối +24V (sink)':'PNP: ngõ ra kéo lên +24V → PLC COM nối 0V (source)'));
const W={npn:sensor(1),pnp:sensor(0),
relay:sv(BX(30,30,150,150,'Output PLC / SSR')+L(180,70,330,70,'#d64545')+T(190,62,'Y (+24V switched)')+L(180,150,330,150,'#2b6fd6')+T(190,142,'0V')+BX(330,30,200,150,'Cuộn A1 / A2')+T(340,74,'A1')+T(340,154,'A2')+T(30,205,'Diode flyback song song cuộn (cathode về +). Tiếp điểm 13-14 đóng tải.')),
vfd:sv(BX(30,30,150,150,'PLC Output')+L(180,60,330,60,'#d64545')+T(190,52,'Y0 → STF (chạy)')+L(180,100,330,100,'#d64545')+T(190,92,'Y1 → STR (nghịch)')+L(180,150,330,150,'#2b6fd6')+T(190,142,'COM → SD/COM')+BX(330,30,200,150,'Biến tần')+T(340,205,'Tần số: AO PLC 0–10V → chân 2 &amp; 5','')),
servo:sv(BX(30,30,150,150,'PLC xung')+L(180,55,330,55,'#d64545')+T(190,47,'Y0 PULSE → PP')+L(180,90,330,90,'#d64545')+T(190,82,'Y1 DIR → NP')+L(180,125,330,125,'#d64545')+T(190,117,'Y2 → SON')+L(180,160,330,160,'#2b6fd6')+T(190,152,'0V → SG/COM')+BX(330,30,200,150,'Servo CN1')+T(30,205,'Xung ngõ ra transistor tốc độ cao (Y0/Y1). Dùng điện trở hạn dòng nếu 24V.')),
rs485:sv(BX(30,30,150,150,'Master (PLC)')+L(180,70,380,70,'#d64545')+T(190,62,'A (D+)')+L(180,120,380,120,'#2b6fd6')+T(190,112,'B (D-)')+L(180,160,380,160,'#888')+T(190,152,'SG (GND)')+BX(380,30,150,150,'Slave')+T(30,205,'Cáp xoắn đôi bọc giáp. Điện trở 120Ω A–B ở hai đầu bus.'))};
$('wd').innerHTML=W.npn;


/* QR */
let stream=null,raf=0;
async function scan(){$('scanbox').hidden=false;$('scanmsg').textContent='Đưa mã QR vào khung hình...';
try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});const v=$('qrv');v.srcObject=stream;await v.play();
const bd=window.BarcodeDetector?new BarcodeDetector({formats:['qr_code']}):null;const cv=document.createElement('canvas');
const tick=async()=>{if(!stream)return;if(v.videoWidth){let r=null;if(bd){try{const x=await bd.detect(v);if(x[0])r=x[0].rawValue}catch(e){}}
else if(window.jsQR){cv.width=v.videoWidth;cv.height=v.videoHeight;const c=cv.getContext('2d');c.drawImage(v,0,0);const im=c.getImageData(0,0,cv.width,cv.height);const x=jsQR(im.data,im.width,im.height);if(x)r=x.data}
if(r){stopScan();found(r);return}}raf=requestAnimationFrame(tick)};tick()}
catch(e){$('scanmsg').textContent='Không mở được camera (cần cấp quyền hoặc mở trang trực tiếp). Hãy chọn ảnh QR bên dưới.'}}
function stopScan(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;cancelAnimationFrame(raf);$('scanbox').hidden=true}
$('qrf').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height);const r=window.jsQR&&jsQR(d.data,d.width,d.height);r?found(r.data):($('scanmsg').textContent='Không đọc được QR trong ảnh.')};im.src=URL.createObjectURL(f)};
function found(t){t=t.trim();const m=all().find(d=>t.toLowerCase()===d.c.toLowerCase()||t.toLowerCase().includes(d.c.toLowerCase()));
if(m){$('q').value=m.c;$('cat').value='';renDevs(m.c);if(m.w)showW(m.w)}else{$('nc').value=t;$('q').value='';renDevs();$('devs').innerHTML='<div class="mute">Chưa có thiết bị mã "'+esc(t)+'". Mã đã điền sẵn vào khung Thêm thiết bị.</div>'}}

/* ---------- Tab 2: ladder ---------- */
const MI={k:'il',ld:'LD',ldn:'LDI',an:'AND',ann:'ANI',orb:'ORB',out:'OUT',c:'; ',m:i=>'M'+i,i:'X0',tm:(a,k)=>`OUT ${a} K${k*10}`,cn:a=>`OUT ${a} K999`};
const BR={'Mitsubishi FX/Q':MI,'Delta':MI,
'LS Electric XBC':{k:'il',ld:'LOAD',ldn:'LOAD NOT',an:'AND',ann:'AND NOT',orb:'OR LOAD',out:'OUT',c:'; ',m:i=>'M'+String(i).padStart(3,'0'),i:'P0000',tm:(a,k)=>`TON ${a} ${k*10}`,cn:a=>`CTU ${a} 999`},
'Omron CP1E/CP2E':{k:'il',ld:'LD',ldn:'LD NOT',an:'AND',ann:'AND NOT',orb:'OR LD',out:'OUT',c:'* ',m:i=>'W'+Math.floor(i/16)+'.'+String(i%16).padStart(2,'0'),i:'0.00',tm:(a,k)=>`TIM ${a.slice(1).padStart(4,'0')} #${String(k*10).padStart(4,'0')}`,cn:a=>`CNT ${a.slice(1).padStart(4,'0')} #0999`},
'Inovance H5U':{k:'st',c:'// ',m:i=>'M'+i,i:'X0'},
'Siemens S7-1200/300':{k:'awl',c:'// ',m:i=>'M'+Math.floor(i/8)+'.'+i%8,i:'I0.0'}};
$('br').innerHTML=Object.keys(BR).map(b=>`<option>${b}</option>`).join('');
function build(p){const B=BR[p.br],io=p.io.filter(x=>x.a).concat((p.cm||[]).filter(x=>x.a&&x.n).map(x=>({t:x.d==='in'?'I':'O',a:x.a,n:x.n}))),I=io.filter(x=>x.t==='I'),O=io.filter(x=>x.t==='O'),role={},nm={};
io.forEach(x=>nm[x.a]=x.n);const st=I[0]?I[0].a:B.i,sp=I[1]?I[1].a:'X1';
if(I[0])role[st]='start';if(I[1])role[sp]='stop';
const es=I.slice(2).find(x=>/e-?stop|kh[ẩa]n/i.test(x.n));if(es)role[es.a]='es';
const sens=I.filter(x=>!role[x.a]),steps=p.pr.split('\n').map(s=>s.trim()).filter(Boolean),n=steps.length,M=i=>B.m(i),run=M(0),c=(a,x)=>({a,n:x?1:0}),R=[],D=[];
nm[run]='RUN';steps.forEach((s,k)=>nm[M(k+1)]='Bước '+(k+1));
R.push({c:'Rung 1: START/STOP tự giữ → RUN',g:[[c(st)],[c(run)]],s:[c(sp,1)].concat(es?[c(es.a,1)]:[]),o:{t:'coil',a:run}});
let ti=0;
steps.forEach(s=>{const low=s.toLowerCase(),d=sens.filter(x=>x.n&&low.includes(x.n.toLowerCase())).map(x=>c(x.a)),m=low.match(/(\d+(?:[.,]\d+)?)\s*(giây|giay|s)\b/);let tm=null;
if(m){const a='T'+(ti++);nm[a]='Chờ '+m[1]+'s';d.push(c(a));tm={a,k:parseFloat(m[1].replace(',','.'))}}D.push({d,tm})});
steps.forEach((s,k)=>{const mk=M(k+1),prev=k?[c(M(k))].concat(D[k-1].d):[c(run)].concat(steps.slice(1).map((_,j)=>c(M(j+2),1))),ser=[c(run)];
if(k<n-1)ser.push(c(M(k+2),1));else if(D[k].d[0])ser.push(c(D[k].d[0].a,1));
R.push({c:`Bước ${k+1}: ${s}`,g:[prev,[c(mk)]],s:ser,o:{t:'coil',a:mk}});
if(D[k].tm)R.push({c:`Timer bước ${k+1}`,g:[[c(mk)]],s:[],o:{t:'tmr',a:D[k].tm.a,k:D[k].tm.k}})});
O.forEach(o=>{if(!o.n)return;const gs=steps.map((s,k)=>s.toLowerCase().includes(o.n.toLowerCase())?[c(M(k+1))]:null).filter(Boolean);if(gs.length)R.push({c:`Đầu ra ${o.a} ${o.n}`,g:gs,s:[],o:{t:'coil',a:o.a}})});
if(n){nm.C0='Đếm';R.push({c:'Đếm sản phẩm mỗi chu kỳ',g:[[c(M(n))]],s:[],o:{t:'cnt',a:'C0',k:999}})}
return{rungs:R,io,role,nm}}
const CW=78,RH=46;
function ladSvg(L,V){const x0=44,rs=L.rungs;let cx=300;
rs.forEach(r=>{const gl=Math.max(...r.g.map(g=>g.length),1);cx=Math.max(cx,x0+(gl+r.s.length)*CW+30)});
const RX=cx+120,w=(a,b,y)=>`<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" stroke="currentColor" stroke-width="1.6"/>`,ln=(x,a,b,col)=>`<line x1="${x}" y1="${a}" x2="${x}" y2="${b}" stroke="${col||'currentColor'}" stroke-width="2.5"/>`;
let y=6,o='';
const cl=(x,cy,c)=>{const on=c.n?!V[c.a]:!!V[c.a],col=on?'var(--on)':'currentColor',m=x+CW/2;
return `<g stroke="${col}" stroke-width="1.6"><line x1="${x}" y1="${cy}" x2="${m-7}" y2="${cy}"/><line x1="${m+7}" y1="${cy}" x2="${x+CW}" y2="${cy}"/>${ln(m-7,cy-10,cy+10,col)}${ln(m+7,cy-10,cy+10,col)}${c.n?`<line x1="${m-10}" y1="${cy+10}" x2="${m+10}" y2="${cy-10}"/>`:''}</g><text x="${m}" y="${cy-14}" font-size="11" text-anchor="middle" fill="currentColor">${esc(c.a)}</text><text x="${m}" y="${cy+25}" font-size="9" text-anchor="middle" fill="var(--mute)">${esc((L.nm[c.a]||'').slice(0,13))}</text>`};
rs.forEach(r=>{const rows=Math.max(r.g.length,1),h=rows*RH+24,cy0=y+34,gl=Math.max(...r.g.map(g=>g.length),1),ex=x0+gl*CW;
o+=`<text x="26" y="${y+14}" font-size="12" fill="var(--mute)">${esc(r.c)}</text>`+w(20,x0,cy0);
r.g.forEach((g,i)=>{const cy=cy0+i*RH;g.forEach((c,j)=>o+=cl(x0+j*CW,cy,c));o+=w(x0+g.length*CW,ex,cy)});
if(rows>1)o+=ln(x0,cy0,cy0+(rows-1)*RH)+ln(ex,cy0,cy0+(rows-1)*RH);
r.s.forEach((c,j)=>o+=cl(ex+j*CW,cy0,c));
const sx=ex+r.s.length*CW,q=r.o,on=!!V[q.a];o+=w(sx,cx,cy0);
if(q.t==='coil')o+=`<circle cx="${cx+30}" cy="${cy0}" r="11" fill="${on?'var(--on)':'none'}" stroke="currentColor" stroke-width="1.6"/><text x="${cx+30}" y="${cy0-16}" font-size="11" text-anchor="middle" fill="currentColor">${esc(q.a)}</text><text x="${cx+30}" y="${cy0+27}" font-size="9" text-anchor="middle" fill="var(--mute)">${esc((L.nm[q.a]||'').slice(0,13))}</text>`+w(cx+41,RX,cy0);
else o+=`<rect x="${cx}" y="${cy0-16}" width="100" height="32" rx="4" fill="${on?'var(--on)':'none'}" stroke="currentColor" stroke-width="1.6"/><text x="${cx+50}" y="${cy0-2}" font-size="11" text-anchor="middle" fill="currentColor">${q.t==='tmr'?'TON '+q.a:'CTU '+q.a}</text><text x="${cx+50}" y="${cy0+11}" font-size="10" text-anchor="middle" fill="currentColor">${q.t==='tmr'?(sim.acc[q.a]||0).toFixed(1)+'/'+q.k+'s':(sim.cnt[q.a]||0)+'/'+q.k}</text>`+w(cx+100,RX,cy0);
y+=h});
return `<svg viewBox="0 0 ${RX+10} ${y+8}" width="${RX+10}" style="color:var(--ink)">${ln(20,0,y)}${ln(RX,0,y)}${o}</svg>`}
function mn(L,b){const B=BR[b],o=[B.c+'Dự án: '+P().n+' — '+b],lit=c=>(c.n?'NOT ':'')+c.a;
(P().cm||[]).forEach(x=>o.push(`${B.c}[${x.k}] ${x.pr} ${x.ep||''}: ${x.n||''} ${x.a||''} (${x.d==='in'?'→PLC':'PLC→'})`));
L.io.forEach(x=>o.push(`${B.c}${x.a}\t${x.t==='I'?'In ':'Out'}\t${x.n}`));
L.rungs.forEach(r=>{o.push('',B.c+r.c);const q=r.o;
if(B.k==='st'){const gs=r.g.map(g=>'('+g.map(lit).join(' AND ')+')').join(' OR '),e=r.s.length?'('+gs+') AND '+r.s.map(lit).join(' AND '):gs;
o.push(q.t==='coil'?`${q.a} := ${e};`:q.t==='tmr'?`${q.a}(IN:=${e}, PT:=T#${q.k}s);`:`${q.a}(CU:=${e}, PV:=${q.k});`);return}
if(B.k==='awl'){const wr=r.g.length>1&&r.s.length;if(wr)o.push('A(');r.g.forEach((g,gi)=>{if(gi)o.push('O');g.forEach(c=>o.push((c.n?'AN ':'A ')+c.a))});if(wr)o.push(')');
r.s.forEach(c=>o.push((c.n?'AN ':'A ')+c.a));o.push(...(q.t==='coil'?['= '+q.a]:q.t==='tmr'?['L S5T#'+q.k+'S','SD '+q.a]:['CU '+q.a]));return}
r.g.forEach((g,gi)=>{g.forEach((c,j)=>o.push((j?(c.n?B.ann:B.an):(c.n?B.ldn:B.ld))+' '+c.a));if(gi)o.push(B.orb)});
r.s.forEach(c=>o.push((c.n?B.ann:B.an)+' '+c.a));o.push(q.t==='coil'?`${B.out} ${q.a}`:q.t==='tmr'?B.tm(q.a,q.k):B.cn(q.a))});
return o.join('\n')}
function gen(){const L=build(P());$('lad').innerHTML=ladSvg(L,{});$('out').textContent=mn(L,P().br)}
function cp(){navigator.clipboard&&navigator.clipboard.writeText($('out').textContent).catch(()=>{})}
function renIO(){const p=P(),os=p.io.filter(x=>x.t==='O'&&x.a);
$('iot').innerHTML='<tr><th></th><th>Địa chỉ</th><th>Tên</th><th>Mô phỏng</th><th></th></tr>'+p.io.map((x,i)=>`<tr><td class="mute">${x.t==='I'?'In':'Out'}</td><td><input value="${esc(x.a)}" onchange="P().io[${i}].a=this.value.trim();save();renIO()"></td><td><input value="${esc(x.n)}" onchange="P().io[${i}].n=this.value;save()"></td><td>${x.t==='I'?`<select onchange="P().io[${i}].sm=this.value;save()"><option value="">Bấm tay</option>${os.map(o=>`<option value="${esc(o.a)}"${x.sm===o.a?' selected':''}>= ${esc(o.a)} (trễ 0.5s)</option><option value="!${esc(o.a)}"${x.sm==='!'+o.a?' selected':''}>≠ ${esc(o.a)} (trễ 0.5s)</option>`).join('')}</select>`:''}</td><td><button class="d" onclick="P().io.splice(${i},1);save();renIO()">×</button></td></tr>`).join('')}
function addIO(t){P().io.push({t,a:'',n:''});save();renIO()}
$('br').onchange=()=>{P().br=$('br').value;save();gen()};$('pr').oninput=()=>{P().pr=$('pr').value;save()};

/* ---------- Tab 3: chạy ladder ---------- */
let LAD=null,sim={V:{},acc:{},cnt:{},prev:{},fb:{},pos:{},mv:{},mo:{},pu:{start:0,stop:0},auto:1,es:0,ph:0},tk=0;
function startSim(){LAD=build(P());sim={V:{},acc:{},cnt:{},prev:{},fb:{},pos:{},mv:{},mo:{},pu:{start:0,stop:0},auto:1,es:0,ph:0};$('lad3').innerHTML=ladSvg(LAD,sim.V);pnl()}
function pnl(){const s=sim,L=LAD,b=(t,f,c)=>`<button class="${c||''}" onclick="${f}">${esc(t)}</button>`;
let h='<div class="row">'+b('START','sim.pu.start=1','p')+b('STOP','sim.pu.stop=1')+b('RESET','startSim()')+(Object.values(L.role).includes('es')?b(s.es?'E-STOP: ĐANG NHẤN':'E-STOP','sim.es^=1;pnl()','d'):'')+b(s.auto?'Chế độ: AUTO':'Chế độ: MANU','sim.auto^=1;pnl()')+'</div>';
const hs=L.io.filter(x=>x.t==='I'&&!L.role[x.a]&&!x.sm);
if(hs.length)h+='<div class="mute">Cảm biến bấm tay (bấm để đổi ON/OFF):</div><div class="row">'+hs.map(x=>b(x.a+' '+x.n+(s.mv[x.a]?' ●':' ○'),`sim.mv['${x.a}']^=1;pnl()`)).join('')+'</div>';
if(!s.auto)h+='<div class="mute">MANU: bật tắt đầu ra trực tiếp (ladder tạm dừng):</div><div class="row">'+L.io.filter(x=>x.t==='O').map(x=>b(x.a+' '+x.n+(s.mo[x.a]?' ●':' ○'),`sim.mo['${x.a}']^=1;pnl()`)).join('')+'</div>';
$('pnl').innerHTML=h}
function simScan(){if(!LAD||!$('t3').classList.contains('on'))return;const s=sim,V=s.V,L=LAD,ct=c=>{const v=V[c.a]?1:0;return c.n?!v:!!v};
L.io.forEach(x=>{if(x.t!=='I')return;const r=L.role[x.a];
if(r==='start')V[x.a]=s.pu.start?1:0;else if(r==='stop')V[x.a]=s.pu.stop?1:0;else if(r==='es')V[x.a]=s.es?1:0;
else if(x.sm){const inv=x.sm[0]==='!',tg=(V[inv?x.sm.slice(1):x.sm]?1:0)^(inv?1:0),cur=V[x.a]===undefined?(inv?0:0):V[x.a];if(tg!==cur){s.fb[x.a]=(s.fb[x.a]||0)+.05;if(s.fb[x.a]>=.5){V[x.a]=tg;s.fb[x.a]=0}}else{s.fb[x.a]=0;V[x.a]=cur}}
else V[x.a]=s.mv[x.a]?1:0});
s.pu.start=s.pu.stop=0;
if(s.auto)L.rungs.forEach(r=>{const p=(r.g.length?r.g.some(g=>g.every(ct)):true)&&r.s.every(ct),q=r.o;
if(q.t==='coil')V[q.a]=p?1:0;
else if(q.t==='tmr'){s.acc[q.a]=p?(s.acc[q.a]||0)+.05:0;V[q.a]=s.acc[q.a]>=q.k-1e-6?1:0}
else{if(p&&!s.prev[q.a])s.cnt[q.a]=(s.cnt[q.a]||0)+1;s.prev[q.a]=p;V[q.a]=(s.cnt[q.a]||0)>=q.k?1:0}});
else L.io.forEach(x=>{if(x.t==='O')V[x.a]=(s.mo[x.a]&&!s.es)?1:0});
if(tk++%2)return;
$('lad3').innerHTML=ladSvg(L,V);
const addrs=[...new Set(L.io.map(x=>x.a).concat(L.rungs.filter(r=>r.o.t==='coil').map(r=>r.o.a)))];
$('leds').innerHTML=addrs.map(a=>`<span class="led${V[a]?' on':''}"><i></i>${esc(a)} ${esc(L.nm[a]||'')}</span>`).join('');
const tm=L.rungs.filter(r=>r.o.t==='tmr').map(r=>`${r.o.a} ${(s.acc[r.o.a]||0).toFixed(1)}/${r.o.k}s`);
$('tc').textContent=(tm.length?'Timer: '+tm.join(' · ')+' · ':'')+'C0 = '+(s.cnt.C0||0)+' chu kỳ';
drawCv()}
function drawCv(){const c=$('cv'),L=LAD,g=c.getContext('2d'),s=sim,st=getComputedStyle(document.documentElement),ink=st.getPropertyValue('--ink').trim(),on=st.getPropertyValue('--on').trim(),off=st.getPropertyValue('--off').trim();
const O=L.io.filter(x=>x.t==='O'),I=L.io.filter(x=>x.t==='I'),H=Math.max(110,30+O.length*50+60);if(c.height!==H)c.height=H;g.clearRect(0,0,640,H);g.font='12px sans-serif';
O.forEach((x,i)=>{const y=34+i*50,v=s.V[x.a]?1:0;s.pos[x.a]=Math.max(0,Math.min(1,(s.pos[x.a]||0)+(v?.1:-.1)));g.fillStyle=ink;g.fillText(x.a+' '+x.n,10,y-8);
if(/băng|motor|conveyor/i.test(x.n)){g.fillStyle=off;g.fillRect(10,y,320,16);s.ph=(s.ph+(v?3:0))%20;g.strokeStyle=ink;for(let k=0;k<17;k++){const px=10+((k*20+s.ph)%320);g.beginPath();g.moveTo(px,y);g.lineTo(px,y+16);g.stroke()}g.fillStyle=v?on:off;g.beginPath();g.arc(350,y+8,8,0,7);g.fill()}
else{g.fillStyle=off;g.fillRect(10,y,70,18);g.fillStyle=v?on:ink;g.fillRect(80,y+6,10+s.pos[x.a]*220,6);g.fillRect(90+s.pos[x.a]*220,y-2,10,22)}});
I.forEach((x,j)=>{const px=20+j*100,py=H-22;g.fillStyle=s.V[x.a]?on:off;g.beginPath();g.arc(px,py,8,0,7);g.fill();g.fillStyle=ink;g.fillText(x.a,px+12,py+4)})}
setInterval(simScan,50);

function refresh(){pjList();renDevs();showW($('wk').value||'npn');$('br').value=P().br;$('pr').value=P().pr;renIO();renCM();renSV();renImg();gen()}
/* ---------- Khảo sát ---------- */
const KB=[['Quy trình','Sản phẩm/phôi: kích thước, khối lượng, vật liệu, số mã hàng cần chạy?'],['Quy trình','Năng suất yêu cầu (sp/giờ) và thời gian chu kỳ mục tiêu?'],['Quy trình','Mô tả từng bước quy trình từ nhận phôi đến ra sản phẩm?'],['Quy trình','Các chế độ cần có: tự động, bằng tay, từng bước, chạy thử?'],['Quy trình','Xử lý khi lỗi, và khi mất điện rồi có điện lại (tiếp tục hay về gốc)?'],['Điện & nguồn','Nguồn điện tại nhà máy: điện áp, pha, công suất tối đa? Tủ điện có sẵn hay làm mới?'],['Điện & nguồn','Điện áp điều khiển (24VDC/220VAC), tiêu chuẩn dây, ký hiệu, tủ điện khách yêu cầu?'],['PLC/HMI','Khách có chỉ định hãng PLC/HMI hoặc hệ thống sẵn cần đồng bộ?'],['PLC/HMI','HMI cần hiển thị gì: trạng thái, cảnh báo, sản lượng, công thức, phân quyền?'],['PLC/HMI','Mất điện có cần nhớ giá trị đếm/công thức? Có lưu dữ liệu/báo cáo không?'],['An toàn','Có E-STOP, rào chắn, màn chắn, khóa cửa không? Yêu cầu mức an toàn (PL/SIL)?'],['Vận hành','Người vận hành: trình độ, ngôn ngữ giao diện, số ca làm việc?'],['Môi trường','Môi trường lắp đặt: bụi, ẩm, nhiệt độ, rung, vệ sinh, chống nổ?'],['Tiến độ & nghiệm thu','Thời hạn bàn giao, nghiệm thu (FAT/SAT), tài liệu bàn giao, bảo hành?'],['Tiến độ & nghiệm thu','Ai cấp thiết bị (khách hay bên mình) và giới hạn chi phí?']];
const KW=[[/robot/i,'Truyền thông Robot',['Hãng/model robot, controller và giao thức hỗ trợ (Ethernet/IP, Profinet, Modbus TCP, I/O cứng)?','PLC hay robot làm master? Danh sách tín hiệu trao đổi (start, ready, done, lỗi, chọn chương trình)?','Cơ chế bắt tay (handshake) và xử lý khi mất kết nối robot?','Vùng làm việc chung robot–người: rào chắn, chế độ cộng tác?']],
[/camera|vision|ảnh|kiểm tra|ocr|mã vạch|barcode/i,'Cảm biến & I/O',['Loại kiểm tra bằng camera/mã vạch: tiêu chí đạt–lỗi, độ chính xác, tốc độ?','Camera trigger bằng PLC hay tự chạy? Kết quả trả về dạng nào và qua giao thức gì?']],
[/băng tải|conveyor|chuyển/i,'Cơ khí/cơ cấu',['Băng tải: chiều dài, tốc độ, tải trọng, động cơ/biến tần? Cần đổi chiều, tốc độ biến thiên?','Vị trí cảm biến phôi, cảm biến cuối, xử lý khi kẹt phôi?']],
[/xi lanh|khí nén|cylinder|gắp|đẩy/i,'Cơ khí/cơ cấu',['Xi lanh/van khí: hành trình, điện áp van (1 cuộn/2 cuộn), áp suất khí?','Công tắc hành trình (từ) có sẵn hay thêm? Cần điều chỉnh tốc độ xi lanh?']],
[/servo|định vị|vị trí|trục/i,'Cơ khí/cơ cấu',['Số trục servo, độ chính xác vị trí, hành trình và tải?','Cần về gốc (home) kiểu nào, giới hạn hành trình, phanh, điều khiển xung hay bus?']],
[/biến tần|motor|động cơ|quạt|bơm/i,'Điện & nguồn',['Công suất, điện áp, dòng định mức của động cơ? Cần dừng khẩn/hãm?','Biến tần điều khiển bằng I/O, analog hay RS-485?']],
[/nhiệt|lò|sấy|gia nhiệt|làm lạnh/i,'Cảm biến & I/O',['Dải nhiệt độ, độ chính xác, thời gian gia nhiệt cho phép?','Loại cảm biến nhiệt (K, PT100), số điểm đo, điều khiển PID hay on/off, SSR hay contactor?','Có bảo vệ quá nhiệt độc lập không?']],
[/pc|scada|mes|database|dữ liệu|server|excel|báo cáo/i,'Truyền thông PC',['PC/server nhận dữ liệu gì, tần suất, giao thức (Modbus TCP, OPC UA, TCP socket)?','Địa chỉ IP, dải mạng, tường lửa và ai quản lý mạng nhà máy?','Dữ liệu lưu ở đâu, định dạng báo cáo, thời gian lưu trữ?']],
[/đếm|phân loại|đóng gói|palet|pallet|xếp/i,'Quy trình',['Quy cách đếm/phân loại/đóng gói: số lượng mỗi lô, tiêu chí phân loại, xử lý hàng lỗi?']]];
function svMsg(t){$('svm').textContent=t}
function setQs(a){const p=P(),keep=p.sv.qs.filter(x=>x.a||x.ok),seen=new Set(keep.map(x=>x.q));p.sv.qs=keep.concat(a.filter(x=>x.q&&!seen.has(x.q)).map(x=>({c:x.c||'Khác',q:x.q,a:'',ok:0})));save();renSV()}
function svOff(){const p=P();p.sv=p.sv||{req:'',qs:[]};const r=$('rq').value.trim();p.sv.req=r;const a=KB.map(x=>({c:x[0],q:x[1]}));KW.forEach(k=>{if(k[0].test(r))k[2].forEach(q=>a.push({c:k[1],q}))});setQs(a);svMsg('Đã sinh '+a.length+' câu hỏi mẫu theo từ khóa trong yêu cầu.')}
async function svAI(){const p=P();p.sv=p.sv||{req:'',qs:[]};const r=$('rq').value.trim(),key=$('ak').value.trim();p.sv.req=r;save();
if(!r)return svMsg('Nhập yêu cầu khách hàng trước.');if(!key)return svMsg('Chưa có API key (mở Cài đặt AI) — hoặc dùng "Sinh mẫu".');
try{localStorage.setItem('plc_ai',JSON.stringify({k:key,m:$('am').value}))}catch(e){}
svMsg('Đang sinh câu hỏi bằng AI...');
try{const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:$('am').value||'claude-sonnet-5-5',max_tokens:3500,system:'Bạn là kỹ sư tự động hóa PLC nhiều kinh nghiệm. Từ yêu cầu khách hàng, lập 25-40 câu hỏi khảo sát hiện trường ngắn gọn, cụ thể, không trùng lặp, bằng tiếng Việt, nhóm theo: Quy trình, Cơ khí/cơ cấu, Điện & nguồn, Cảm biến & I/O, PLC/HMI, Truyền thông Robot, Truyền thông PC, An toàn, Môi trường & vận hành, Tiến độ & nghiệm thu (bỏ nhóm không liên quan). Chỉ trả về JSON thuần dạng [{"c":"nhóm","q":"câu hỏi"}], không thêm chữ nào khác.',messages:[{role:'user',content:'Hãng PLC dự kiến: '+p.br+'\nYêu cầu khách hàng:\n'+r}]})});
const d=await res.json();if(!res.ok)throw new Error(d.error&&d.error.message||res.status);
const a=JSON.parse(d.content.map(x=>x.text||'').join('').replace(/```json|```/g,'').trim());setQs(a);svMsg('AI đã sinh '+a.length+' câu hỏi. Câu đã trả lời/đã tick được giữ lại.')}
catch(e){svMsg('Lỗi AI: '+e.message+' — có thể dùng "Sinh mẫu".')}}
function svCp(){const t=P().sv.qs.map((x,i)=>`${i+1}. [${x.c}] ${x.q}${x.a?'\n   → '+x.a:''}`).join('\n');navigator.clipboard&&navigator.clipboard.writeText(t).catch(()=>{});svMsg('Đã sao chép danh sách.')}
function svClr(){P().sv.qs=[];save();renSV()}
function renSV(){const p=P();p.sv=p.sv||{req:'',qs:[]};$('rq').value=p.sv.req;const gr={};p.sv.qs.forEach((x,i)=>(gr[x.c]=gr[x.c]||[]).push(i));
$('ql').innerHTML=Object.keys(gr).map(c=>`<div class="dev"><h4>${esc(c)}</h4>`+gr[c].map(i=>{const x=p.sv.qs[i];return `<div style="margin:8px 0"><label><input type="checkbox" ${x.ok?'checked':''} onchange="P().sv.qs[${i}].ok=this.checked;save()"> ${esc(x.q)}</label><input style="width:100%;margin-top:3px" placeholder="Trả lời của khách..." value="${esc(x.a||'')}" onchange="P().sv.qs[${i}].a=this.value;save()"></div>`}).join('')+'</div>').join('')||'<div class="mute">Chưa có câu hỏi. Nhập yêu cầu rồi bấm sinh.</div>'}
$('rq').oninput=()=>{P().sv=P().sv||{req:'',qs:[]};P().sv.req=$('rq').value;save()};
try{const a=JSON.parse(localStorage.getItem('plc_ai')||'{}');if(a.k)$('ak').value=a.k;if(a.m)$('am').value=a.m}catch(e){}
/* ---------- Truyền thông ---------- */
const PROTO=['Ethernet TCP/IP','Modbus TCP','Modbus RTU RS-485','EtherNet/IP','Profinet','MC Protocol','I/O cứng','Khác'];
function renCM(){const cm=P().cm=P().cm||[],f=(i,k)=>`<input value="${esc(cm[i][k]||'')}" onchange="P().cm[${i}].${k}=this.value;save()">`;
$('cmt').innerHTML='<tr><th>Kết nối</th><th>Giao thức</th><th>IP:Port / ID</th><th>Tín hiệu</th><th>Địa chỉ PLC</th><th>Hướng</th><th></th></tr>'+cm.map((x,i)=>`<tr><td class="mute">${x.k}</td><td><select onchange="P().cm[${i}].pr=this.value;save()">${PROTO.map(o=>`<option${x.pr===o?' selected':''}>${o}</option>`).join('')}</select></td><td>${f(i,'ep')}</td><td>${f(i,'n')}</td><td>${f(i,'a')}</td><td><select onchange="P().cm[${i}].d=this.value;save()"><option value="out"${x.d==='out'?' selected':''}>PLC →</option><option value="in"${x.d==='in'?' selected':''}>→ PLC</option></select></td><td><button class="d" onclick="P().cm.splice(${i},1);save();renCM()">×</button></td></tr>`).join('')}
function addCM(k){(P().cm=P().cm||[]).push({k,pr:k==='PLC-Robot'?'Ethernet TCP/IP':'Modbus TCP',ep:'',n:'',a:'',d:'out'});save();renCM()}
/* ---------- Hình ảnh thiết bị ---------- */
function renImg(){const m=S.img=S.img||{};$('imsel').innerHTML=all().map(d=>`<option value="${esc(d.c)}">${esc(d.c)} — ${esc(d.n)}</option>`).join('');
const ks=Object.keys(m);$('imgs').innerHTML=ks.length?ks.map(k=>`<div class="dev" style="width:150px;text-align:center"><img src="${m[k]}" alt="" style="width:100%;border-radius:4px"><div class="mute">${esc(k)}</div><button class="d" onclick="delImg('${esc(k)}')">Xóa</button></div>`).join(''):'<div class="mute">Chưa có ảnh nào.</div>'}
function delImg(k){delete S.img[k];save();renImg();renDevs()}
function pickImg(c){$('imsel').value=c;$('imf').click()}
$('imf').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const sc=Math.min(1,360/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);(S.img=S.img||{})[$('imsel').value]=c.toDataURL('image/jpeg',.72);save();renImg();renDevs();e.target.value=''};im.src=URL.createObjectURL(f)};

load();refresh();

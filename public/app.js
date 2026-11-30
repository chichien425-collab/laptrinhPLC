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
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.tab').forEach(x=>x.classList.remove('on'));b.classList.add('on');$(b.dataset.t).classList.add('on');});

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
let curDev=null;
function devCard(d){const img=(S.img||{})[d.c],doc=(S.docs||{})[d.c],kw=encodeURIComponent(d.n.includes(d.c)?d.n:d.c+' '+d.n),g='https://www.google.com/search?',lk=(t,u)=>`<a class="lk" target="_blank" rel="noopener" href="${u}">${t}</a>`,c=esc(d.c);
return `<div class="dev"><h4>${esc(d.n)} <span class="mute">${c} · ${CATS[d.k]}</span></h4>${img?`<img src="${img}" alt="" style="max-width:160px;border-radius:4px;display:block;margin:4px 0">`:''}<div>${esc(d.d)}</div>
<div class="row" style="margin-top:6px"><button data-c="${c}" onclick="pickImg(this.dataset.c)">Ảnh</button>${d.w?`<button onclick="showW('${d.w}')">Xem sơ đồ</button>`:''}${d.my?`<button class="d" data-c="${c}" onclick="delDev(this.dataset.c)">Xóa</button>`:''}</div>
<h4 style="margin:12px 0 6px">Tài liệu đấu nối, nguyên lý, cấu hình</h4>
<div class="row"><button class="p" data-c="${c}" onclick="findDoc(this.dataset.c)">Dò bằng AI</button>${lk('Manual PDF',g+'q='+kw+'+manual+filetype:pdf')}${lk('Cấu hình',g+'q='+kw+'+configuration+setup')}${lk('YouTube','https://www.youtube.com/results?search_query='+kw)}</div>
<div id="docm" class="mute"></div><div id="docr">${renDoc(doc)}</div></div>`}
function renDoc(d){if(!d)return '<div class="mute">Chưa dò. Bấm "Dò bằng AI" (cần API key ở tab Khảo sát) hoặc dùng các liên kết tìm nhanh.</div>';
const sec=(t,x)=>x?`<h4 style="margin:10px 0 2px">${t}</h4><div style="white-space:pre-wrap">${esc(x)}</div>`:'';
return sec('Đấu nối',d.wire)+sec('Nguyên lý hoạt động',d.principle)+sec('Cách cấu hình',d.config)+
((d.images||[]).length?'<h4 style="margin:10px 0 4px">Hình ảnh / sơ đồ tìm được</h4><div class="row" style="align-items:flex-start">'+d.images.map(i=>`<a href="${esc(i.u)}" target="_blank" rel="noopener"><img src="${esc(i.u)}" alt="${esc(i.t||'')}" referrerpolicy="no-referrer" onerror="this.parentNode.remove()" style="width:150px;border-radius:4px"></a>`).join('')+'</div><div class="mute">Ảnh do AI tìm trên web, có thể chưa chính xác — đối chiếu tài liệu gốc.</div>':'')+
((d.links||[]).length?'<h4 style="margin:10px 0 2px">Tài liệu tham khảo</h4>'+d.links.map(l=>`<div><a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t||l.u)}</a></div>`).join(''):'')+
(d.wire||d.principle||d.config||(d.images||[]).length||(d.links||[]).length?'':'<div class="mute">Không tìm thấy tài liệu phù hợp.</div>')}
async function commons(q){const r=await fetch('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch='+encodeURIComponent(q)+'&prop=imageinfo&iiprop=url&iiurlwidth=320&format=json&origin=*'),j=await r.json();
return Object.values((j.query||{}).pages||{}).map(p=>({u:p.imageinfo&&p.imageinfo[0]&&p.imageinfo[0].thumburl,t:(p.title||'').replace(/^File:/,'')})).filter(x=>x.u)}
async function aiImgs(q,kind,key){const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:$('am').value||'claude-sonnet-5-5',max_tokens:2500,tools:[{type:'web_search_20250305',name:'web_search',max_uses:4}],
system:'Dùng web_search tìm '+(kind==='wire'?'sơ đồ đấu dây (wiring diagram) trong datasheet/manual':'ảnh sản phẩm')+' của thiết bị được hỏi. Chỉ trả về JSON thuần: {"note":"'+(kind==='wire'?'tóm tắt cách đấu dây (chân, màu dây, nguồn, I/O) bằng tiếng Việt':'')+'","images":[{"u":"URL ảnh trực tiếp http(s) (.jpg/.png/.gif) lấy từ trang đã tìm thấy","t":"mô tả"}]}. Tối đa 6 ảnh. Không bịa URL; không có thì để mảng rỗng.',messages:[{role:'user',content:'Thiết bị: '+q}]})});
const j=await res.json();if(!res.ok)throw new Error(j.error&&j.error.message||res.status);
const t=j.content.filter(x=>x.type==='text').map(x=>x.text).join(''),o=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));
return{note:o.note||'',images:(o.images||[]).filter(i=>/^https?:\/\//i.test(i.u||'')).slice(0,6)}}
async function findPic(c,kind,force){const d=all().find(x=>x.c===c);if(!d)return;const q=d.n.includes(d.c)?d.n:d.c+' '+d.n,box=$(kind==='wire'?'wres':'ires'),key=$('ak').value.trim(),lb=kind==='wire'?'sơ đồ đấu dây':'hình ảnh',PC=S.pics=S.pics||{},ck=c+'|'+kind;
let r=!force&&PC[ck];
if(!r){box.innerHTML='<div class="mute" style="margin:8px 0">Đang tìm '+lb+' cho '+esc(c)+'...</div>';
let imgs=[],note='',src='',err='';
if(key){try{const o=await aiImgs(q,kind,key);imgs=o.images;note=o.note;src='AI + web'}catch(e){err=e.message}}
if(!imgs.length){try{imgs=await commons(kind==='wire'?q+' wiring diagram':q);if(imgs.length)src='Wikimedia Commons'}catch(e){}}
r={imgs,note,src,err};if(imgs.length||note){PC[ck]=r;save()}}
if(curDev!==c)return;
box.innerHTML=`<h4 style="margin:10px 0 4px">Kết quả ${lb}: ${esc(c)}${r.src?` <span class="mute">(${r.src})</span>`:''} <button data-c="${esc(c)}" data-k="${kind}" onclick="findPic(this.dataset.c,this.dataset.k,1)">Tìm lại</button></h4>`+(r.note?`<div style="white-space:pre-wrap;margin-bottom:6px">${esc(r.note)}</div>`:'')+
(r.imgs.length?'<div class="row" style="align-items:flex-start">'+r.imgs.map(i=>`<div class="dev" style="width:150px;text-align:center"><img src="${esc(i.u)}" alt="" referrerpolicy="no-referrer" onerror="this.closest('.dev').remove()" onclick="const p=this.closest('.dev');p.style.width=p.style.width==='100%'?'150px':'100%'" style="width:100%;border-radius:4px;cursor:zoom-in"><div class="mute">${esc((i.t||'').slice(0,40))}</div>${kind==='pic'?`<button data-c="${esc(c)}" data-u="${esc(i.u)}" onclick="useImg(this.dataset.c,this.dataset.u)">Dùng làm ảnh</button>`:''}</div>`).join('')+'</div><div class="mute">Bấm vào ảnh để phóng to. Ảnh tìm tự động, có thể chưa chính xác — đối chiếu tài liệu gốc của hãng.</div>'
:'<div class="mute">Không tìm thấy ảnh phù hợp'+(key?'':' (nhập API key ở tab Khảo sát để AI tìm sâu hơn)')+(r.err?' — lỗi AI: '+esc(r.err):'')+'.</div>')}
function autoPics(c){findPic(c,'pic');findPic(c,'wire')}
function useImg(c,u){(S.img=S.img||{})[c]=u;save();renImg();renDevs()}
async function findDoc(c){const d=all().find(x=>x.c===c),key=$('ak').value.trim(),m=$('docm');
if(!key){m.textContent='Chưa có API key — nhập ở tab Khảo sát → Cài đặt AI, hoặc dùng các liên kết tìm nhanh bên cạnh.';return}
m.textContent='Đang tìm tài liệu trên web (có thể mất 20–60 giây)...';
try{const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:$('am').value||'claude-sonnet-5-5',max_tokens:4000,tools:[{type:'web_search_20250305',name:'web_search',max_uses:5}],
system:'Bạn là kỹ sư tự động hóa. Dùng web_search tìm tài liệu chính thức (datasheet, manual, hướng dẫn) của thiết bị được hỏi. Chỉ trả về JSON thuần: {"wire":"cách đấu dây (chân, màu dây, nguồn, I/O) tiếng Việt, ngắn gọn","principle":"nguyên lý hoạt động","config":"cách cài đặt/cấu hình từng bước (tham số, công tắc, phần mềm)","images":[{"u":"URL ảnh trực tiếp (.jpg/.png) của sơ đồ đấu dây hoặc thiết bị, lấy từ trang đã tìm thấy","t":"mô tả"}],"links":[{"t":"tiêu đề","u":"URL tài liệu"}]}. Mục nào không tìm thấy thì để chuỗi rỗng hoặc mảng rỗng. Không bịa URL hay thông số.',
messages:[{role:'user',content:'Thiết bị: '+d.n+' (mã '+d.c+'). Ghi chú sẵn có: '+d.d}]})});
const j=await res.json();if(!res.ok)throw new Error(j.error&&j.error.message||res.status);
const t=j.content.filter(x=>x.type==='text').map(x=>x.text).join(''),o=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)),ok=u=>/^https?:\/\//i.test(u||'');
o.images=(o.images||[]).filter(i=>ok(i.u)).slice(0,6);o.links=(o.links||[]).filter(l=>ok(l.u)).slice(0,8);
(S.docs=S.docs||{})[c]=o;save();if(curDev===c){renDevs();$('docm').textContent='Đã dò xong.'}}
catch(e){m.textContent='Lỗi: '+e.message+' (cần bật web search trong tài khoản Anthropic Console). Có thể dùng các liên kết tìm nhanh.'}}
function renDevs(hl){if(hl)curDev=hl;const d=curDev&&all().find(x=>x.c.toLowerCase()===curDev.toLowerCase());if(!d){curDev=null;$('devs').innerHTML='';return}$('sug').hidden=true;$('devs').innerHTML=devCard(d)}
function renSug(){const q=$('q').value.toLowerCase().trim(),c=$('cat').value,box=$('sug');if(!q){box.hidden=true;return}
const r=all().filter(d=>(c===''||d.k==c)&&(d.c+d.n+d.d).toLowerCase().includes(q)).slice(0,8);
box.innerHTML=r.length?r.map(d=>`<div class="sg" data-c="${esc(d.c)}" onclick="pickDev(this.dataset.c)"><b>${esc(d.c)}</b> <span class="mute">${esc(d.n)} · ${CATS[d.k]}</span></div>`).join(''):'<div class="mute" style="padding:8px">Không thấy thiết bị. Thêm mới ở khung bên cạnh.</div>';box.hidden=false}
function pickDev(c){$('q').value=c;$('qx').hidden=false;curDev=c;renDevs();const d=all().find(x=>x.c===c);if(d&&d.w)showW(d.w);autoPics(c);$('q').blur()}
function clrQ(){$('q').value='';$('qx').hidden=true;$('sug').hidden=true;curDev=null;renDevs();$('ires').innerHTML='';$('wres').innerHTML='';$('q').focus()}
function addDev(){const c=$('nc').value.trim();if(!c)return;P().dev.push({c,n:$('nn').value||c,k:+$('nk').value,d:$('nd').value,my:1});save();$('nc').value=$('nn').value=$('nd').value='';renDevs();renImg()}
function delDev(c){P().dev=P().dev.filter(d=>d.c!==c);save();if(curDev===c)curDev=null;renDevs();renImg()}
$('q').oninput=()=>{$('qx').hidden=!$('q').value;renSug()};$('q').onfocus=()=>{renSug();$('q').select()};$('cat').onchange=renSug;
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
if(m){$('q').value=m.c;$('cat').value='';renDevs(m.c);if(m.w)showW(m.w);autoPics(m.c)}else{$('nc').value=t;$('q').value='';renDevs();$('devs').innerHTML='<div class="mute">Chưa có thiết bị mã "'+esc(t)+'". Mã đã điền sẵn vào khung Thêm thiết bị.</div>'}}

function refresh(){pjList();renDevs();showW($('wk').value||'npn');renSV();renImg()}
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
/* ---------- Hình ảnh thiết bị ---------- */
function renImg(){const m=S.img=S.img||{};$('imsel').innerHTML=all().map(d=>`<option value="${esc(d.c)}">${esc(d.c)} — ${esc(d.n)}</option>`).join('');
const ks=Object.keys(m);$('imgs').innerHTML=ks.length?ks.map(k=>`<div class="dev" style="width:150px;text-align:center"><img src="${m[k]}" alt="" style="width:100%;border-radius:4px"><div class="mute">${esc(k)}</div><button class="d" onclick="delImg('${esc(k)}')">Xóa</button></div>`).join(''):'<div class="mute">Chưa có ảnh nào.</div>'}
function delImg(k){delete S.img[k];save();renImg();renDevs()}
function pickImg(c){$('imsel').value=c;$('imf').click()}
$('imf').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const sc=Math.min(1,360/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);(S.img=S.img||{})[$('imsel').value]=c.toDataURL('image/jpeg',.72);save();renImg();renDevs();e.target.value=''};im.src=URL.createObjectURL(f)};

load();refresh();

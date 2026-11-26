/* رقم واتساب المحل وإعدادات Supabase في js/config.js */
const LOGO='img/logo.jpg';
const IMG=["img/GA-B340.webp", "img/GA-B346.webp", "img/GA-B344.webp", "img/GA-B343.webp", "img/GA-B342.webp", "img/GA-B341.webp"];
/* قائمة احتياطية فقط: المنتجات الفعلية تأتي من products.json الذي تنشره لوحة الإدارة */
let P=[{"id": 1, "sku": "GA-B340", "name": "دواسة راكب دباب ديار إستيل", "cat": "دواسات", "spec": "مصنوعة من الإستيل، سطح مخشن", "p1": 35, "p5": 30, "p20": 26}, {"id": 2, "sku": "GA-B346", "name": "سماعة بلوتوث", "cat": "إلكترونيات", "spec": "اتصال لاسلكي، تثبيت بالبراغي", "p1": 45, "p5": 38, "p20": 32}, {"id": 3, "sku": "GA-B344", "name": "قفل صندوق بطارية دراجة روسي مع المفتاح", "cat": "أقفال", "spec": "مع مفتاحين ومسامير التثبيت", "p1": 22, "p5": 18, "p20": 15}, {"id": 4, "sku": "GA-B343", "name": "رمان دراجة", "cat": "رمان", "spec": "كرات صغيرة", "p1": 4, "p5": 3, "p20": 2}, {"id": 5, "sku": "GA-B342", "name": "رمان دراجة", "cat": "رمان", "spec": "كرات كبيرة", "p1": 5, "p5": 4, "p20": 3}, {"id": 6, "sku": "GA-B341", "name": "رمانبلي سكوتر الوحش", "cat": "رمان بلي", "spec": "رمان بلي سكوتر الوحش الأصلي", "p1": 30, "p5": 26, "p20": 22}].map((p,i)=>({...p,img:IMG[i]}));
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let cart={},cat='الكل',info={name:'',phone:'',city:'',note:''};
try{const s=JSON.parse(localStorage.getItem('sq-store')||'{}');cart=s.cart||{};info=s.info||info}catch(e){}
const persist=()=>{try{localStorage.setItem('sq-store',JSON.stringify({cart,info}))}catch(e){}};
const unit=(p,q)=>q>=20&&p.p20?p.p20:q>=5&&p.p5?p.p5:p.p1;
const line=(p,q)=>unit(p,q)*q;
const items=()=>Object.keys(cart).filter(k=>cart[k]>0).map(k=>({p:P.find(x=>x.id==k),q:cart[k]})).filter(i=>i.p);
const total=()=>items().reduce((s,i)=>s+line(i.p,i.q),0);
const count=()=>items().reduce((s,i)=>s+i.q,0);
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2200)}
function chips(){const cs=['الكل',...new Set(P.map(p=>p.cat))];$('#chips').innerHTML=cs.map(c=>`<button class="${c===cat?'on':''}" onclick="cat='${c}';chips();grid()">${c}</button>`).join('')}
function grid(){const q=$('#q').value.trim().toLowerCase();
const l=P.filter(p=>(cat==='الكل'||p.cat===cat)&&(!q||(p.name+p.sku+p.spec+p.cat).toLowerCase().includes(q)));
$('#grid').innerHTML=l.map(p=>`<div class="card"><div class="ph"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></div><div class="in"><span class="sku">${esc(p.sku)}</span><h3>${esc(p.name)}</h3><small>${esc(p.spec)}</small>
<div class="tiers"><span>1+<b>${p.p1}</b></span>${p.p5?`<span>5+<b>${p.p5}</b></span>`:''}${p.p20?`<span>20+<b>${p.p20}</b></span>`:''}</div><small>الأسعار بالريال للقطعة</small>
${cart[p.id]?`<small><b>في السلة: ${cart[p.id]}</b></small>`:''}<div class="act"><div class="qty"><button aria-label="نقص" onclick="pc(${p.id},-1)">−</button><input id="pq${p.id}" type="number" min="1" value="1" aria-label="الكمية" onchange="pset(${p.id},this.value)"><button aria-label="زيادة" onclick="pc(${p.id},1)">+</button></div>${out(p)?'<button class="b" disabled style="opacity:.45;cursor:not-allowed">نفدت الكمية</button>':`<button class="b" onclick="addCart(${p.id})">أضف إلى السلة</button>`}</div></div></div>`).join('')||'<div class="empty">لا توجد نتائج. جرّب كلمة أخرى.</div>'}
function set(id,v){cart[id]=Math.max(0,parseInt(v)||0);upd()}
function ch(id,d){cart[id]=Math.max(0,(cart[id]||0)+d);upd()}
function upd(){persist();bar();grid();if(location.hash==='#cart')drawCart()}
function bar(){const n=count();const cn=$('#cn');cn.textContent=n;cn.style.display=n?'flex':'none';$('#bar').style.display=(n&&location.hash!=='#cart')?'flex':'none';$('#bs').textContent=n?`${n} قطعة · ${total()} ر.س`:''}
let pq={};
function pc(id,d){pq[id]=Math.max(1,(pq[id]||1)+d);$('#pq'+id).value=pq[id]}
function pset(id,v){pq[id]=Math.max(1,parseInt(v)||1);$('#pq'+id).value=pq[id]}
const out=p=>p.stock!==undefined&&+p.stock<=0;
function addCart(id){const pp=P.find(x=>x.id==id);if(!pp||out(pp))return toast('هذا المنتج غير متوفر حالياً');const n=pq[id]||1;cart[id]=(cart[id]||0)+n;pq[id]=1;persist();bar();grid();toast('أضيفت '+n+' قطعة إلى السلة')}
let wasCart=false;
function route(){const c=location.hash==='#cart';document.body.classList.toggle('incart',c);$('#cp').style.display=c?'block':'none';bar();if(c)drawCart();if(c)scrollTo(0,0);else if(wasCart)requestAnimationFrame(()=>goto('shop'));wasCart=c;frame()}
function openCart(){location.hash='cart'}
function closeCart(){location.hash=''}
function drawCart(){const it=items();let h='<button class="b g" onclick="closeCart()">→ رجوع للمتجر</button><h2 style="margin:12px 0">🛒 السلة</h2>';
if(!it.length){$('#cp').innerHTML=h+'<div class="empty">السلة فارغة، أضف منتجات أولاً.</div>';return}
h+=it.map(({p,q})=>`<div class="ln"><img src="${p.img}" alt="${esc(p.name)}" style="width:64px;height:64px;object-fit:contain;background:#fff;border-radius:8px;flex:none"><div><b>${esc(p.name)}</b><br><small>${esc(p.sku)}</small></div><div class="qty"><button aria-label="نقص" onclick="ch(${p.id},-1)">−</button><input type="number" value="${q}" aria-label="الكمية" onchange="set(${p.id},this.value)"><button aria-label="زيادة" onclick="ch(${p.id},1)">+</button></div><button class="b g" aria-label="حذف" onclick="set(${p.id},0)">×</button></div>`).join('');
h+=`<div class="tot"><span>الإجمالي</span><span>${total()} ر.س</span></div><label>الاسم</label><input id="in_n" value="${esc(info.name)}" oninput="info.name=this.value;persist()"><label>رقم جوالك (واتساب)</label><input id="in_p" type="tel" inputmode="tel" dir="ltr" placeholder="05xxxxxxxx" value="${esc(info.phone||'')}" oninput="info.phone=this.value;persist()"><label>المدينة</label><input id="in_c" value="${esc(info.city)}" oninput="info.city=this.value;persist()"><label>ملاحظات (اختياري)</label><textarea id="in_t" rows="3" placeholder="مثال: موعد التوصيل، لون معيّن…" oninput="info.note=this.value;persist()">${esc(info.note)}</textarea><button class="b" style="width:100%;margin-top:14px" onclick="send()">إتمام الطلب</button>`;
$('#cp').innerHTML=h}
function waOpen(phone,text){phone=(phone||'').replace(/\D/g,'');const old=document.getElementById('wad');if(old)old.remove();
const d=document.createElement('div');d.id='wad';d.style.cssText='position:fixed;inset:0;z-index:20;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
const e=encodeURIComponent(text),app='whatsapp://send?'+(phone?'phone='+phone+'&':'')+'text='+e,web='https://wa.me/'+phone+'?text='+e;
const bs='display:block;text-align:center;border:0;border-radius:8px;padding:11px;font:700 15px Tajawal,sans-serif;text-decoration:none;cursor:pointer;margin-top:8px;width:100%;';
d.innerHTML='<div style="background:var(--surf);color:var(--ink);border-radius:12px;padding:18px;max-width:460px;width:100%;max-height:92%;overflow:auto"><h3 style="margin:0 0 8px">إرسال عبر واتساب</h3><textarea id="wat" readonly rows="7" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:500 14px Tajawal,sans-serif"></textarea>'+
'<button id="wac" style="'+bs+'background:var(--acc);color:#fff">نسخ الرسالة</button>'+
'<a href="'+web+'" target="_blank" rel="noopener noreferrer" style="'+bs+'background:#128c4a;color:#fff">فتح واتساب ويب</a>'+
'<a href="'+app+'" target="_blank" rel="noopener noreferrer" style="'+bs+'background:#128c4a;color:#fff">فتح تطبيق واتساب</a>'+
'<p style="font-size:13px;color:var(--mut);margin:10px 0 0">إذا لم يفتح واتساب، اضغط "نسخ الرسالة" ثم الصقها في محادثة واتساب.</p>'+
'<button id="wax" style="'+bs+'background:transparent;color:var(--ink);border:1px solid var(--line)">إغلاق</button></div>';
document.body.appendChild(d);const ta=d.querySelector('#wat');ta.value=text;
d.querySelector('#wax').onclick=()=>d.remove();
d.querySelector('#wac').onclick=()=>{ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}
if(!ok&&navigator.clipboard){navigator.clipboard.writeText(text).then(()=>toast('تم نسخ الرسالة'),()=>toast('حدد النص وانسخه يدوياً'));return}toast(ok?'تم نسخ الرسالة':'حدد النص وانسخه يدوياً')}}
function send(){if(!info.name.trim())return toast('اكتب اسمك أولاً');
if((info.phone||'').replace(/\D/g,'').length<9)return toast('اكتب رقم جوالك ليتواصل معك المحل');
const t=`طلب جديد من المتجر\nالعميل: ${info.name}${info.city?' - '+info.city:''}\nالجوال: ${info.phone}\n\n`+items().map(({p,q})=>`• ${p.sku} ${p.name} × ${q} = ${line(p,q)} ر.س`).join('\n')+`\n\nالإجمالي: ${total()} ر.س`+(info.note?`\nملاحظات: ${info.note}`:'');
waOpen(SHOP_PHONE,t);pushOrder()}
/* حفظ الطلب في Supabase ليظهر في لوحة الإدارة (إن كانت مُعدّة). لا يُرسل الطلب نفسه مرتين. */
let lastPushed='';
function pushOrder(){if(!SB_URL||!SB_KEY)return;const it=items().map(({p,q})=>({sku:p.sku,name:p.name,qty:q,price:unit(p,q)}));
 const body={name:info.name.trim(),phone:(info.phone||'').trim(),city:(info.city||'').trim(),note:(info.note||'').trim(),items:it,total:total(),status:'new'};
 const sig=JSON.stringify(body);if(sig===lastPushed)return;lastPushed=sig;
 fetch(SB_URL+'/rest/v1/orders',{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:sig})
  .then(r=>{if(!r.ok)throw 0;toast('تم تسجيل طلبك لدى المتجر')}).catch(()=>{lastPushed=''})}
const WM='img/watermark.webp';
/* ================= طبقة الواجهة الجديدة (لا تغيّر منطق المتجر) ================= */
/* بيانات التواصل: املأ ما تريد إظهاره في الفوتر، والحقول الفارغة لا تظهر.
   رقم واتساب الطلبات يبقى في SHOP_PHONE أعلاه. */
const CONTACT={whatsapp:'',phone:'',email:'',city:'',hours:'',instagram:''};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const easeO=t=>1-Math.pow(1-t,3);
const $$=s=>[...document.querySelectorAll(s)];
const rot=(a,cx,cy)=>`rotate(${a.toFixed(2)} ${cx} ${cy})`;

function goto(id){$('#nav').classList.remove('open');$('#mb').setAttribute('aria-expanded','false');const el=document.getElementById(id==='shop'?'shopv':id);if(!el)return;el.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}
function catPick(c){cat=c;$('#q').value='';chips();grid();goto('shop')}
function featPick(id){const p=P.find(x=>x.id==id);if(!p)return;cat='الكل';$('#q').value=p.sku;chips();grid();goto('shop')}

/* ---------- محتوى ديناميكي من بيانات المتجر الحالية ---------- */
const ICONS={
'دواسات':'<rect x="22" y="8" width="20" height="48" rx="9"/><path d="M26 20h12M26 28h12M26 36h12M26 44h12"/>',
'إلكترونيات':'<path d="M10 24h11l14-11v38L21 40H10z"/><path d="M43 24a12 12 0 010 16M50 17a21 21 0 010 30"/>',
'أقفال':'<rect x="13" y="28" width="38" height="27" rx="5"/><path d="M21 28v-8a11 11 0 0122 0v8"/><circle cx="32" cy="41" r="3.5"/>',
'رمان':'<circle cx="32" cy="32" r="21"/><circle cx="32" cy="11" r="4"/><circle cx="47" cy="17" r="4"/><circle cx="53" cy="32" r="4"/><circle cx="47" cy="47" r="4"/><circle cx="32" cy="53" r="4"/><circle cx="17" cy="47" r="4"/><circle cx="11" cy="32" r="4"/><circle cx="17" cy="17" r="4"/>',
'رمان بلي':'<circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="3"/>'
};
const GEAR='<circle cx="32" cy="32" r="9"/><circle cx="32" cy="32" r="22" stroke-dasharray="8 5"/>';
function buildContent(){
 const cs=[...new Set(P.map(p=>p.cat))];
 $('#catgrid').innerHTML=cs.map(c=>{const n=P.filter(p=>p.cat===c).length;
  return `<button class="cat" onclick="catPick(this.dataset.c)" data-c="${esc(c)}"><svg viewBox="0 0 64 64" aria-hidden="true">${ICONS[c]||GEAR}</svg><b>${esc(c)}</b><small>${n} ${n===1?'منتج':'منتجات'}</small></button>`}).join('');
 const words=['جودة تعتمد عليها','قطع غيار بالجملة',...cs];
 const one=words.map(w=>`<span>${esc(w)}</span>`).join('');
 $('#mq').innerHTML=one+one+one+one;
 $('#rail').innerHTML=P.map(p=>`<button onclick="featPick(${p.id})"><div class="ph"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></div><div class="tx"><small>${esc(p.cat)} · ${esc(p.sku)}</small><b>${esc(p.name)}</b><div class="pr">من <span>${p.p20||p.p1}</span> ر.س للقطعة</div></div></button>`).join('');
 const L=[['واتساب',(CONTACT.whatsapp||SHOP_PHONE)&&'https://wa.me/'+(CONTACT.whatsapp||SHOP_PHONE).replace(/\D/g,''),(CONTACT.whatsapp||SHOP_PHONE)],
  ['الجوال',CONTACT.phone&&'tel:'+CONTACT.phone.replace(/[^\d+]/g,''),CONTACT.phone],
  ['البريد',CONTACT.email&&'mailto:'+CONTACT.email,CONTACT.email],
  ['إنستغرام',/^https:\/\//.test(CONTACT.instagram||'')&&CONTACT.instagram,CONTACT.instagram],
  ['المدينة','',CONTACT.city],['ساعات العمل','',CONTACT.hours]].filter(r=>r[2]);
 $('#contactList').innerHTML=L.length?L.map(r=>`<li>${r[0]}: ${r[1]?`<a href="${esc(r[1])}" target="_blank" rel="noopener noreferrer" dir="ltr">${esc(r[2])}</a>`:esc(r[2])}</li>`).join(''):'<li class="ph-slot">ستتم إضافة بيانات التواصل قريباً. يمكنك الطلب الآن من المتجر.</li>';
 $('#yr').textContent=new Date().getFullYear();
}

/* ---------- رسومات SVG المولّدة ---------- */
function wheelSVG(cx,cy,s,kind){
 /* s: مقياس العجلة (1 = نصف قطر 101)، kind: 'bike' دراجة هوائية | 'scooter' سكوتر */
 let in_='';
 if(kind==='scooter'){
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;in_+=`<line x1="${(18*Math.cos(a)).toFixed(1)}" y1="${(18*Math.sin(a)).toFixed(1)}" x2="${(62*Math.cos(a)).toFixed(1)}" y2="${(62*Math.sin(a)).toFixed(1)}" stroke="#9a9a9a" stroke-width="13"/>`}
  in_=`<circle r="66" fill="#141414" stroke="#ececec" stroke-width="6"/>${in_}<circle r="24" fill="#0c0c0c" stroke="#555" stroke-width="4"/><circle r="12" fill="#d4121a" stroke="#ff6b70" stroke-width="2"/>`;
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="101" fill="#0a0a0a" stroke="#2a2a2a" stroke-width="3"/><g class="spin" data-s="${s}"><circle r="86" stroke="#202020" stroke-width="26" stroke-dasharray="9 7"/>${in_}<circle r="4.5" fill="#000" stroke="none"/></g></g>`;
 }
 for(let i=0;i<18;i++){const a=i*Math.PI/9,b=a+.5;in_+=`<line x1="${(9*Math.cos(b)).toFixed(1)}" y1="${(9*Math.sin(b)).toFixed(1)}" x2="${(86*Math.cos(a)).toFixed(1)}" y2="${(86*Math.sin(a)).toFixed(1)}" stroke="#bdbdbd" stroke-width="1.6"/>`}
 return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="101" fill="none" stroke="#1d1d1d" stroke-width="2"/><g class="spin" data-s="${s}"><circle r="95" stroke="#222" stroke-width="12" stroke-dasharray="5 5"/><circle r="88" stroke="#ececec" stroke-width="5"/>${in_}<circle r="11" fill="#d4121a" stroke="#ff6b70" stroke-width="2"/><circle r="3.5" fill="#000" stroke="none"/></g></g>`;
}
function buildArt(){$('#bf').innerHTML=wheelSVG(110,370,.8,'bike');$('#br').innerHTML=wheelSVG(370,370,.8,'bike');$('#sf').innerHTML=wheelSVG(560,401,.5,'scooter');$('#sr').innerHTML=wheelSVG(820,401,.5,'scooter')}
/* يدير كل عجلة حسب حجمها: العجلة الأصغر تدور أسرع لنفس المسافة */
function spinWheels(a){const ws=$$('#bike .spin');for(let i=0;i<ws.length;i++)ws[i].setAttribute('transform',`rotate(${(a/(+ws[i].dataset.s||1)).toFixed(2)})`)}

/* ---------- الحركة: محرك تمرير خفيف (rAF + IntersectionObserver) ---------- */
const hero=$('#top'),bikebox=$('#bikebox'),ghost=$('#ghost'),word=$('#word');
let heroOn=true,lastT=0,rafId=0,heroDx=0,loopX=null,travel=0;
const LOOP_S=5.5;                                   /* مدة اللفة الواحدة بالثواني (غيّرها بين 5 و 6) */
/* حلقة متكررة: الدراجة والسكوتر يدخلان من اليمين ويخرجان من اليسار ثم يعودان.
   العجلات تدور بنفس مسافة الحركة فلا تبدو منزلقة. */
function heroTick(t){
 if(!heroOn||RM){rafId=0;return}
 const dt=Math.min(.05,(t-lastT)/1000||0);lastT=t;
 const wrap=$('#bikeWrap'),bw=wrap.offsetWidth||900,vw=innerWidth,L0=wrap.offsetLeft;
 if(loopX===null)loopX=vw-L0;                       /* البداية: خارج الشاشة يميناً */
 const v=(vw+bw)/LOOP_S;                             /* عبور الشاشة كاملة خلال LOOP_S ثانية */
 loopX-=v*dt;travel+=v*dt;
 if(loopX<-(L0+bw))loopX=vw-L0;                      /* خرج يساراً: يعود من اليمين */
 wrap.style.transform=`translate3d(${loopX.toFixed(1)}px,0,0)`;
 /* السكوتر يلاحق الدراجة: يقترب منها ثم يتأخر قليلاً (بوحدات الرسم) */
 const ph=travel/(vw+bw)*Math.PI*2;$('#scoot').setAttribute('transform',`translate(${(28*Math.sin(ph)).toFixed(1)} 0)`);
 const R=101*bw/900;
 spinWheels((-travel+heroDx)/R*57.2958);
 rafId=requestAnimationFrame(heroTick);
}
function heroScroll(y){
 const lim=hero.offsetHeight;if(y>lim)return;
 heroDx=-y*.45;bikebox.style.transform=`translate3d(${heroDx.toFixed(1)}px,0,0)`;
 ghost.style.transform=`translate3d(0,${(y*.22).toFixed(1)}px,0) scale(${(1+y/lim*.12).toFixed(3)})`;
 word.style.transform=`translate3d(${(y*.18).toFixed(1)}px,0,0)`;
 if(RM){const bw=$('#bikeWrap').getBoundingClientRect().width||900,R=101*bw/900,a=(heroDx/R)*57.2958;spinWheels(a)}
}
let ticking=false;
function frame(){
 ticking=false;const y=scrollY;
 $('#hd').classList.toggle('solid',y>30);
 if(document.body.classList.contains('incart'))return;
 heroScroll(y);
}
function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
function initFX(){
 document.documentElement.classList.add('js');
 buildContent();buildArt();
 const heroIO=new IntersectionObserver(es=>{heroOn=es[0].isIntersecting;if(heroOn&&!rafId&&!RM){lastT=performance.now();rafId=requestAnimationFrame(heroTick)}});heroIO.observe(hero);
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
 $$('[data-go]').forEach(b=>b.addEventListener('click',()=>goto(b.dataset.go)));
 $('#mb').onclick=()=>{const o=$('#nav').classList.toggle('open');$('#mb').setAttribute('aria-expanded',o)};
 $('#ghost').src=WM;document.documentElement.style.setProperty('--wm','url("'+new URL(WM,location.href).href+'")');
 if(!RM&&matchMedia('(hover:hover)').matches){const g=$('#grid');
  g.addEventListener('pointermove',e=>{const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*7).toFixed(2)+'deg');c.style.setProperty('--rx',(-((e.clientY-r.top)/r.height-.5)*7).toFixed(2)+'deg')});
  g.addEventListener('pointerout',e=>{const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}})}
 frame();if(!RM)rafId=requestAnimationFrame(heroTick);
}

$('#logo').src=LOGO;$('#flogo').src=LOGO;$('#q').oninput=grid;chips();grid();window.onhashchange=route;route();initFX();
/* تحميل المنتجات من products.json (تنشره لوحة الإدارة) ثم إعادة الرسم */
fetch('products.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{if(!d||!Array.isArray(d.products)||!d.products.length)return;
 P=d.products;const cs=new Set(P.map(p=>p.cat));if(cat!=='الكل'&&!cs.has(cat))cat='الكل';
 buildContent();chips();grid();bar();if(location.hash==='#cart')drawCart()}).catch(()=>{});

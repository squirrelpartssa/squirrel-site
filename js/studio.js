/* ===== SQUIRREL · منطق المتجر (تصميم استوديو) =====
   رقم واتساب المحل وإعدادات Supabase في js/config.js
   المنتجات تأتي من products.json الذي تنشره لوحة الإدارة. */
/* القائمة الأساسية في js/products.js، ويحل محلها products.json إذا وُجد */
let P=PRODUCTS;

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cart={},cat='الكل',info={name:'',phone:'',city:'',note:''},pq={};
function loadCart(){try{const s=JSON.parse(localStorage.getItem('sq-store')||'{}');cart=s.cart||{};info={...info,...(s.info||{})}}catch(e){}}
loadCart();
const persist=()=>{try{localStorage.setItem('sq-store',JSON.stringify({cart,info}))}catch(e){}};
const ASK='السعر عند الطلب';
const unit=p=>p.p1; /* السعر ثابت لكل الكميات */
const line=(p,q)=>(unit(p,q)||0)*q;
const priced=p=>+p.p1>0;
const lineTxt=(p,q)=>priced(p)?line(p,q)+' ر.س':ASK;
const unitTxt=(p,q)=>priced(p)?unit(p,q)+' ر.س للقطعة':ASK;
const askCount=()=>items().filter(i=>!priced(i.p)).length;
const items=()=>Object.keys(cart).filter(k=>cart[k]>0).map(k=>({p:P.find(x=>x.id==k),q:cart[k]})).filter(i=>i.p);
const total=()=>items().reduce((s,i)=>s+line(i.p,i.q),0);
const count=()=>items().reduce((s,i)=>s+i.q,0);
const out=p=>p.stock!==undefined&&p.stock!==''&&+p.stock<=0;
const imgOf=p=>p.img||(PRODUCTS.find(x=>x.sku===p.sku)||{}).img||'img/logo.jpg';

function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2400)}

/* ---------- أيقونات التصنيفات ---------- */
const ICONS={
 'مساعدات':'<path d="M24 4v6M24 38v6M16 12h16M16 36h16M16 17l16 3M16 23l16 3M16 29l16 3"/>',
 'مقابض وأزرار تحكم':'<rect x="20" y="17" width="24" height="14" rx="6"/><rect x="8" y="12" width="12" height="24" rx="4"/><path d="M27 17v14M33 17v14"/>',
 'إضاءة وإشارات':'<path d="M20 12h-4a12 12 0 0 0 0 24h4z"/><path d="M27 14h14M27 21h14M27 28h14M27 35h14"/>',
 'بواري':'<path d="M6 20h8l16-10v28L14 28H6z"/><path d="M36 18a9 9 0 0 1 0 12"/>',
 'شواحن':'<rect x="10" y="8" width="28" height="32" rx="5"/><path d="M26 13l-8 12h6l-2 10 8-13h-6z"/>',
 'بيوت ووصلات شحن':'<path d="M16 6v9M32 6v9M11 15h26v8a13 13 0 0 1-26 0zM24 36v7"/>',
 'أسلاك ووصلات بطارية':'<rect x="6" y="16" width="32" height="18" rx="4"/><path d="M42 21v8M13 25h6M27 25h6M30 22v6"/>',
 'مفاتيح تشغيل':'<path d="M24 7v16"/><path d="M15 12a15 15 0 1 0 18 0"/>',
 'وقافات':'<path d="M24 6v14M24 20L13 40M24 20l11 20M9 41h8M31 41h8"/>',
 'كفرات ومستلزماتها':'<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="3"/>',
 'دواسات':'<rect x="17" y="6" width="14" height="36" rx="7"/><path d="M20 17h8M20 22h8M20 27h8M20 32h8"/>',
 'إلكترونيات':'<path d="M8 19h7l10-8v26l-10-8H8z"/><path d="M31 18a8 8 0 0 1 0 12M36 14a14 14 0 0 1 0 20"/>',
 'منظمات':'<rect x="6" y="14" width="24" height="20" rx="3"/><path d="M12 14v20M18 14v20M24 14v20M30 18h5l7-6M30 24h12M30 30h5l7 6"/>',
 'حوامل':'<rect x="15" y="5" width="18" height="27" rx="3"/><path d="M11 12v12M37 12v12M24 32v5"/><circle cx="24" cy="40" r="4"/>',
 'أقفال':'<rect x="11" y="21" width="26" height="20" rx="4"/><path d="M16 21v-6a8 8 0 0 1 16 0v6"/><circle cx="24" cy="31" r="2"/>',
 'رمان':'<circle cx="24" cy="24" r="13"/>'+[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${(24+13*Math.cos(i*Math.PI/4)).toFixed(1)}" cy="${(24+13*Math.sin(i*Math.PI/4)).toFixed(1)}" r="3.2" fill="#141414"/>`).join(''),
 'رمان بلي':'<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="4"/>'
};
const GEAR='<circle cx="24" cy="24" r="7"/><circle cx="24" cy="24" r="16" stroke-dasharray="6 4"/>';
const cats=()=>[...new Set(P.map(p=>p.cat))];
const nTxt=n=>n===1?'1 منتج':n===2?'2 منتجات':n>10?n+' منتج':n+' منتجات';

/* القسم المختار يأتي من رابط الصفحة: store.html?cat=... */
const catUrl=c=>'store.html'+(c==='الكل'?'':'?cat='+encodeURIComponent(c));
function readCat(){const c=new URLSearchParams(location.search).get('cat');cat=c&&cats().includes(c)?c:'الكل'}
function drawCats(){if(!$('#catgrid'))return;
 $('#catgrid').innerHTML=cats().map(c=>`<a class="catcard" href="${esc(catUrl(c))}"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[c]||GEAR}</svg><span><b>${esc(c)}</b><small>${nTxt(P.filter(p=>p.cat===c).length)}</small></span></a>`).join('');
}
function drawChips(){if(!$('#chips'))return;
 const h=cat==='الكل'?'المتجر':cat;$('#store-title').textContent=h;document.title=h+' · سكويرل SQUIRREL';
 const cs=['الكل',...cats()];
 $('#chips').innerHTML=cs.map(c=>{const n=c==='الكل'?P.length:P.filter(p=>p.cat===c).length;return `<button type="button" class="${c===cat?'on':''}" aria-pressed="${c===cat}" data-chip="${esc(c)}">${esc(c)} <span>(${n})</span></button>`}).join('');
}
function drawGrid(){if(!$('#grid'))return;
 const q=$('#q').value.trim().toLowerCase();
 const l=P.filter(p=>(cat==='الكل'||p.cat===cat)&&(!q||(p.name+' '+p.sku+' '+(p.spec||'')+' '+p.cat).toLowerCase().includes(q)));
 if(!l.length){$('#grid').innerHTML='<p class="empty" style="grid-column:1/-1">لا توجد قطع تطابق بحثك. جرّب اسماً آخر أو رقم الصنف.</p>';return}
 $('#grid').innerHTML=l.map(p=>{
  const n=pq[p.id]||1,inC=cart[p.id]||0,o=out(p);
  const tiers=!priced(p)?`<div class="ask"><b>${ASK}</b></div>`:`<div class="on one"><b>${p.p1}</b> <small>ر.س</small></div>`;
  return `<article class="card" data-id="${p.id}">
   <div class="top"><span class="tag">${esc(p.cat)}</span><span class="sku" dir="ltr">${esc(p.sku)}</span></div>
   <div class="ph"><img src="${esc(imgOf(p))}" alt="${esc(p.name)}" loading="lazy"></div>
   <div><h3>${esc(p.name)}</h3><p class="spec">${esc(p.spec||'')}</p></div>
   <div class="tiers">${tiers}</div>
   <div class="act"><div class="qty"><button type="button" data-dec aria-label="أنقص الكمية">−</button><input type="number" min="1" value="${n}" data-q aria-label="الكمية"><button type="button" data-inc aria-label="زد الكمية">+</button></div>
   ${o?'<button class="add" type="button" disabled>نفدت الكمية</button>':`<button class="add${inC?' in':''}" type="button" data-add>${inC?'في السلة: '+inC+' · أضف المزيد':'أضف إلى السلة'}</button>`}</div>
   <p class="sum">الإجمالي: <b>${lineTxt(p,n)}</b>${priced(p)?' · '+unitTxt(p,n):''}</p>
  </article>`}).join('');
}
function drawExample(){if(!$('#exP'))return;$('#exP').textContent=P.length;$('#exC').textContent=cats().length}
function drawCount(){const n=count(),t=total();$$('.cn').forEach(e=>e.textContent=n);$$('.ct').forEach(e=>e.textContent=t)}
function drawAll(){drawCats();drawChips();drawGrid();drawExample();drawCount();if(document.body.classList.contains('cart-open'))drawCart()}

/* ---------- المتجر: أحداث ---------- */
document.addEventListener('click',e=>{
 const ch=e.target.closest('[data-chip]');if(ch){cat=ch.dataset.chip;try{history.replaceState(null,'',catUrl(cat))}catch(x){}drawChips();drawGrid();return}
 if(e.target.closest('[data-cart]')){openCart();return}
 const card=e.target.closest('.card');if(!card)return;
 const id=+card.dataset.id,p=P.find(x=>x.id==id);if(!p)return;
 if(e.target.closest('[data-dec]')){pq[id]=Math.max(1,(pq[id]||1)-1);drawGrid()}
 else if(e.target.closest('[data-inc]')){pq[id]=(pq[id]||1)+1;drawGrid()}
 else if(e.target.closest('[data-add]')){if(out(p))return toast('هذا المنتج غير متوفر حالياً');const n=pq[id]||1;cart[id]=(cart[id]||0)+n;pq[id]=1;persist();drawGrid();drawCount();toast('أضيفت '+n+' قطعة إلى السلة')}
});
document.addEventListener('change',e=>{const i=e.target.closest('[data-q]');if(!i)return;const id=+i.closest('.card').dataset.id;pq[id]=Math.max(1,parseInt(i.value)||1);drawGrid()});
if($('#q'))$('#q').addEventListener('input',drawGrid);
/* تحديث السلة عند الرجوع للصفحة أو تعديلها من صفحة أخرى */
addEventListener('pageshow',e=>{if(e.persisted){loadCart();drawAll()}});
addEventListener('storage',e=>{if(e.key==='sq-store'){loadCart();drawAll()}});

/* ---------- السلة ---------- */
function openCart(){document.body.classList.add('cart-open');$('#drawer').setAttribute('aria-hidden','false');drawCart();setTimeout(()=>$('#closeCart').focus(),50);if(location.hash!=='#cart')history.replaceState(null,'','#cart')}
function closeCart(){document.body.classList.remove('cart-open');$('#drawer').setAttribute('aria-hidden','true');if(location.hash==='#cart')history.replaceState(null,'',location.pathname+location.search)}
$('#closeCart').onclick=closeCart;$('#shade').onclick=closeCart;
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('cart-open'))closeCart()});
addEventListener('hashchange',()=>{if(location.hash==='#cart')openCart()});

function setQ(id,v){cart[id]=Math.max(0,parseInt(v)||0);if(!cart[id])delete cart[id];persist();drawCart();drawCount();drawGrid()}
function drawCart(){
 const it=items();
 if(!it.length){$('#cartBody').innerHTML='<p class="empty" style="margin:20px 0">السلة فارغة. أضف قطعاً من المتجر أولاً.</p>';$('#cartFoot').innerHTML='<a class="add" href="index.html#cats" style="display:flex;align-items:center;justify-content:center;color:#fff" onclick="closeCart()">تصفح الأقسام</a>';return}
 $('#cartBody').innerHTML=it.map(({p,q})=>`<div class="ln" data-line="${p.id}"><img src="${esc(imgOf(p))}" alt=""><div class="t"><b>${esc(p.name)}</b><small dir="ltr">${esc(p.sku)}</small><small> · ${unitTxt(p,q)}</small></div>
  <div class="qty"><button type="button" data-ld aria-label="أنقص">−</button><input type="number" min="0" value="${q}" data-lq aria-label="الكمية"><button type="button" data-li aria-label="زد">+</button></div><button class="rm" type="button" data-lr aria-label="حذف ${esc(p.name)}">×</button></div>`).join('')
 +`<div class="tot"><span>الإجمالي</span><span>${total()} ر.س</span></div>${askCount()?'<p class="asknote">+ '+askCount()+' من الأصناف سعرها عند الطلب، ويصلك في عرض السعر.</p>':''}
 <div class="form"><label for="in_n">الاسم</label><input id="in_n" autocomplete="name" value="${esc(info.name)}">
 <label for="in_p">رقم جوالك (واتساب)</label><input id="in_p" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="05xxxxxxxx" value="${esc(info.phone)}">
 <label for="in_c">المدينة</label><input id="in_c" autocomplete="address-level2" value="${esc(info.city)}">
 <label for="in_t">ملاحظات (اختياري)</label><textarea id="in_t" rows="3" placeholder="مثال: موعد التوصيل، لون معيّن…">${esc(info.note)}</textarea></div>`;
 $('#cartFoot').innerHTML='<button class="add" type="button" id="sendBtn">إتمام الطلب عبر واتساب</button>';
 $('#in_n').oninput=e=>{info.name=e.target.value;persist()};$('#in_p').oninput=e=>{info.phone=e.target.value;persist()};
 $('#in_c').oninput=e=>{info.city=e.target.value;persist()};$('#in_t').oninput=e=>{info.note=e.target.value;persist()};
 $('#sendBtn').onclick=send;
}
$('#cartBody').addEventListener('click',e=>{const l=e.target.closest('[data-line]');if(!l)return;const id=+l.dataset.line;
 if(e.target.closest('[data-ld]'))setQ(id,(cart[id]||0)-1);else if(e.target.closest('[data-li]'))setQ(id,(cart[id]||0)+1);else if(e.target.closest('[data-lr]'))setQ(id,0)});
$('#cartBody').addEventListener('change',e=>{const i=e.target.closest('[data-lq]');if(i)setQ(+i.closest('[data-line]').dataset.line,i.value)});

/* ---------- واتساب ---------- */
function waOpen(phone,text){phone=(phone||'').replace(/\D/g,'');const old=$('#wad');if(old)old.remove();
 const e=encodeURIComponent(text),web='https://wa.me/'+phone+'?text='+e,app='whatsapp://send?'+(phone?'phone='+phone+'&':'')+'text='+e;
 const d=document.createElement('div');d.id='wad';d.className='wad';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','إرسال الطلب عبر واتساب');
 d.innerHTML=`<div class="box"><h3>إرسال عبر واتساب</h3><textarea id="wat" readonly rows="7"></textarea>
 <button type="button" class="wb r" id="wac">نسخ الرسالة</button>
 <a class="wb g" href="${web}" target="_blank" rel="noopener noreferrer">فتح واتساب ويب</a>
 <a class="wb g" href="${app}" target="_blank" rel="noopener noreferrer">فتح تطبيق واتساب</a>
 <p>إذا لم يفتح واتساب، اضغط "نسخ الرسالة" ثم الصقها في محادثة واتساب.</p>
 <button type="button" class="wb o" id="wax">إغلاق</button></div>`;
 document.body.appendChild(d);const ta=d.querySelector('#wat');ta.value=text;
 d.querySelector('#wax').onclick=()=>d.remove();d.onclick=ev=>{if(ev.target===d)d.remove()};
 d.querySelector('#wac').onclick=()=>{ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}
  if(!ok&&navigator.clipboard){navigator.clipboard.writeText(text).then(()=>toast('تم نسخ الرسالة'),()=>toast('حدد النص وانسخه يدوياً'));return}toast(ok?'تم نسخ الرسالة':'حدد النص وانسخه يدوياً')};
 d.querySelector('#wac').focus();
}
function send(){
 if(!items().length)return toast('السلة فارغة');
 if(!info.name.trim()){toast('اكتب اسمك أولاً');$('#in_n').focus();return}
 if((info.phone||'').replace(/\D/g,'').length<9){toast('اكتب رقم جوالك ليتواصل معك المحل');$('#in_p').focus();return}
 const t=`طلب جديد من المتجر\nالعميل: ${info.name}${info.city?' - '+info.city:''}\nالجوال: ${info.phone}\n\n`+items().map(({p,q})=>`• ${p.sku} ${p.name} × ${q} = ${lineTxt(p,q)}`).join('\n')+`\n\nالإجمالي: ${total()} ر.س`+(askCount()?' + أصناف سعرها عند الطلب':'')+(info.note?`\nملاحظات: ${info.note}`:'');
 waOpen(SHOP_PHONE,t);pushOrder();
}
/* حفظ الطلب في Supabase ليظهر في لوحة الإدارة. لا يُرسل الطلب نفسه مرتين. */
let lastPushed='';
function pushOrder(){if(typeof SB_URL==='undefined'||!SB_URL||!SB_KEY)return;
 const it=items().map(({p,q})=>({sku:p.sku,name:p.name,qty:q,price:priced(p)?unit(p,q):null}));
 const body={name:info.name.trim(),phone:(info.phone||'').trim(),city:(info.city||'').trim(),note:(info.note||'').trim(),items:it,total:total(),status:'new'};
 const sig=JSON.stringify(body);if(sig===lastPushed)return;lastPushed=sig;
 fetch(SB_URL+'/rest/v1/orders',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:sig})
  .then(r=>{if(!r.ok)throw 0;toast('تم تسجيل طلبك لدى المتجر')}).catch(()=>{lastPushed=''});
}

/* ---------- القائمة والروابط ---------- */
if($('#waHero'))$('#waHero').href='https://wa.me/'+SHOP_PHONE+'?text='+encodeURIComponent('مرحباً، أريد الاستفسار عن قطع الغيار بالجملة.');
$('#mb').onclick=()=>{const o=$('#nav').classList.toggle('open');$('#mb').setAttribute('aria-expanded',o)};
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#mb').setAttribute('aria-expanded','false')}));
$('#yr').textContent=new Date().getFullYear();
const secs=['top','cats','prices','contact'];
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){$$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+en.target.id))}})},{rootMargin:'-45% 0px -50% 0px'});secs.forEach(id=>{const el=document.getElementById(id);if(el)io.observe(el)})}

readCat();drawAll();
if(location.hash==='#cart')openCart();
fetch('products.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{
 if(!d||!Array.isArray(d.products)||!d.products.length)return;
 P=d.products;readCat();drawAll();
}).catch(()=>{});

/* ===== حالة الطلبات في لوحة الإدارة: بانتظار الدفع / تم الدفع / ملغي =====
   يعمل فوق admin.html: يستبدل جدول "العروض والطلبات" بجدول فيه الحالة والفلترة والإجراءات.
   القيم المخزنة كما هي للتوافق مع البيانات القديمة: 'عرض' = بانتظار الدفع، 'معتمد' = تم الدفع، 'ملغي' = ملغي. */
(function(){
const ST={'عرض':{t:'بانتظار الدفع',c:'st-p'},'معتمد':{t:'تم الدفع',c:'st-ok'},'ملغي':{t:'ملغي',c:'st-x'}};
const SBST={'عرض':'quoted','معتمد':'done','ملغي':'cancelled'};
let oFilter='all',oSearch='';
const css=document.createElement('style');
css.textContent=`.st{display:inline-block;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}
.st-p{color:#8a5200;background:#fff3dc}.st-ok{color:#17683c;background:#e9f5ee}.st-x{color:#b80d14;background:#fdecec}
.osum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:4px 0 14px}
.osum button{text-align:start;background:var(--surf2);border:1px solid transparent;border-radius:18px;padding:14px 18px;color:var(--ink);cursor:pointer;font:inherit}
.osum button:hover{border-color:#bbb}.osum button.on{border-color:#111;background:#fff}.osum b{display:block;font:400 38px/1.15 'Bebas Neue',Alexandria,sans-serif}.osum small{color:var(--mut)}
.oacts{display:flex;gap:6px;flex-wrap:wrap}.oacts .b{padding:7px 12px;font-size:14px}`;
document.head.appendChild(css);
const now=()=>new Date().toLocaleString('ar-SA',{dateStyle:'short',timeStyle:'short'});
const money=n=>R(n).toLocaleString('en')+' ر.س';

/* مزامنة الحالة مع Supabase إذا كان الطلب جاء من المتجر وصاحب المحل مسجّل الدخول */
function syncSB(x){if(!x.sbId||!SB_URL||!tok)return;sb('/rest/v1/orders?id=eq.'+x.sbId,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({status:SBST[x.st]||'quoted'})}).catch(()=>{})}
function setSt(x,st){x.st=st;x.stAt=now();save();syncSB(x)}

window.markPaid=function(k){const x=S.quotes[k];if(!x||x.st!=='عرض')return;
 const ls=x.items.map(i=>{const p=prod(i.id);return p&&known(p)?`${p.name}: ${p.stock} ← ${Math.max(0,p.stock-i.qty)}`:''}).filter(Boolean).join('\n');
 const bad=x.items.find(i=>{const p=prod(i.id);return p&&known(p)&&p.stock<i.qty});
 ask(`تأكيد أن العميل "${x.name||'-'}" دفع ${money(x.total)}؟\n`+(ls?`سيُخصم من المخزون:\n${ls}`:'أصنافه بدون كمية محددة، فلن يُخصم شيء من المخزون.')+(bad?`\n\nتنبيه: المخزون لا يكفي من "${bad.name}" وسيصبح صفراً.`:''),()=>{
  x.items.forEach(i=>{const p=prod(i.id);if(p&&known(p))p.stock=Math.max(0,p.stock-i.qty)});setSt(x,'معتمد');toast(ls?'تم تسجيل الدفع وخصم المخزون':'تم تسجيل الدفع');render()})};
window.markCancel=function(k){const x=S.quotes[k];if(!x)return;const paid=x.st==='معتمد';
 ask(paid?`إلغاء طلب "${x.name||'-'}" المدفوع وإرجاع الكميات إلى المخزون؟`:`إلغاء طلب "${x.name||'-'}"؟`,()=>{
  if(paid)x.items.forEach(i=>{const p=prod(i.id);if(p&&known(p))p.stock+=i.qty});setSt(x,'ملغي');toast(paid?'تم الإلغاء وإرجاع المخزون':'تم إلغاء الطلب');render()})};
window.markReopen=function(k){const x=S.quotes[k];if(!x||x.st!=='ملغي')return;setSt(x,'عرض');toast('أُعيد الطلب إلى بانتظار الدفع');render()};
/* تذكير العميل بالدفع عبر واتساب مع بيانات الآيبان */
window.remind=function(k){const x=S.quotes[k];if(!x)return;
 let p=(x.phone||'').replace(/\D/g,'');if(p.startsWith('00'))p=p.slice(2);if(p.startsWith('0'))p='966'+p.slice(1);
 if(!p)return toast('لا يوجد رقم جوال لهذا العميل');
 const t=`${S.shop}\nتذكير بعرض السعر رقم ${x.no}\nالعميل: ${x.name||'-'}\n\n`+x.items.map(i=>`• ${i.name} × ${i.qty} = ${i.price?R(i.qty*i.price)+' ر.س':ASK}`).join('\n')+`\n\nالإجمالي: ${x.total} ر.س\nنرجو إتمام التحويل وإرسال الإيصال.`+payTxt();
 waOpen(p,t)};
/* الإبقاء على الدوال القديمة تعمل (أزرار قديمة أو بيانات محفوظة) */
window.approve=window.markPaid;window.unapprove=window.markCancel;
window.oSet=function(f){oFilter=f;render()};
window.oFind=function(v){oSearch=v;const c=document.getElementById('olist');if(c)c.innerHTML=rows()};

function rows(){const q=oSearch.trim().toLowerCase();
 const l=S.quotes.map((x,k)=>({x,k})).filter(({x})=>(oFilter==='all'||x.st===oFilter)&&(!q||((x.name||'')+(x.phone||'')+x.no).toLowerCase().includes(q)));
 if(!l.length)return `<div class="empty">${S.quotes.length?'لا توجد طلبات بهذه الحالة.':'لا توجد عروض بعد. أنشئ أول عرض من تبويب عرض سعر جديد.'}</div>`;
 return `<table><tr><th>رقم</th><th>التاريخ</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th><th>الإجراءات</th></tr>`+l.map(({x,k})=>{const s=ST[x.st]||{t:x.st,c:''};
  return `<tr><td>${x.no}</td><td>${esc(x.date)}</td><td><b>${esc(x.name)||'-'}</b>${x.phone?`<br><small dir="ltr">${esc(x.phone)}</small>`:''}${x.note?`<br><small>ملاحظات: ${esc(x.note)}</small>`:''}</td><td style="white-space:nowrap">${money(x.total)}</td>
  <td><span class="st ${s.c}">${s.t}</span>${x.stAt?`<br><small>${esc(x.stAt)}</small>`:''}</td><td><div class="oacts">`+
  (x.st==='عرض'?`<button class="b" onclick="markPaid(${k})">تم الدفع</button><button class="b g" onclick="remind(${k})">تذكير بالدفع</button><button class="b r" onclick="markCancel(${k})">إلغاء</button>`:
   x.st==='معتمد'?`<button class="b r" onclick="markCancel(${k})">إلغاء وإرجاع المخزون</button>`:
   `<button class="b g" onclick="markReopen(${k})">إعادة فتح</button>`)+
  `<button class="b g" onclick="reuse(${k})">طلب مشابه</button></div></td></tr>`}).join('')+'</table>'}

function card(){const c={all:S.quotes.length,'عرض':0,'معتمد':0,'ملغي':0},sum={'عرض':0,'معتمد':0};
 S.quotes.forEach(x=>{c[x.st]=(c[x.st]||0)+1;if(sum[x.st]!==undefined)sum[x.st]+=+x.total||0});
 const b=(f,label,n,extra)=>`<button class="${oFilter===f?'on':''}" onclick="oSet('${f}')"><small>${label}</small><b>${n}</b>${extra?`<small>${extra}</small>`:''}</button>`;
 return `<div class="card tbl"><h2>العروض والطلبات</h2><div class="osum">`+
  b('all','الكل',c.all)+b('عرض','بانتظار الدفع',c['عرض'],money(sum['عرض']))+b('معتمد','تم الدفع',c['معتمد'],money(sum['معتمد']))+b('ملغي','ملغي',c['ملغي'])+
  `</div><input placeholder="ابحث باسم العميل أو الجوال أو رقم العرض…" value="${esc(oSearch)}" oninput="oFind(this.value)" style="margin-bottom:10px"><div id="olist">${rows()}</div></div>`}

const _vOrders=vOrders;
window.vOrders=vOrders=function(){_vOrders();const t=[...document.querySelectorAll('#app .card.tbl')].pop();if(t)t.outerHTML=card()};

/* طلبات المتجر: نحفظ رقمها في Supabase مع العرض لتتزامن الحالة لاحقاً */
const _convert=convert;
window.convert=convert=async function(k){const id=web&&web[k]&&web[k].id;const n=S.nid;await _convert(k);
 const x=S.quotes.find(q=>q.no===n);if(x&&id){x.sbId=id;x.stAt=now();save()}};

if(typeof tab!=='undefined'&&tab==='orders')render();
})();

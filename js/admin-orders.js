/* تصميم الاستوديو للوحة الإدارة: خط Alexandria + css/admin-studio.css (يُحمَّل بعد التنسيق الأصلي) */
(function(){const d=document,h=d.documentElement;h.style.visibility='hidden';const show=()=>{h.style.visibility=''};setTimeout(show,1500);
const f=d.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;600;800;900&display=swap';d.head.appendChild(f);
const l=d.createElement('link');l.rel='stylesheet';l.href='css/admin-studio.css';l.onload=show;l.onerror=show;
addEventListener('DOMContentLoaded',()=>d.head.appendChild(l));if(d.readyState!=='loading')d.head.appendChild(l);})();
/* ===== حالة الطلبات في لوحة الإدارة: بانتظار الدفع / تم الدفع / ملغي =====
   يعمل فوق admin.html: يستبدل جدول "العروض والطلبات" بجدول فيه الحالة والفلترة والإجراءات.
   القيم المخزنة كما هي للتوافق مع البيانات القديمة: 'عرض' = بانتظار الدفع، 'معتمد' = تم الدفع، 'ملغي' = ملغي. */
(function(){
const ST={'عرض':{t:'بانتظار الدفع',c:'st-p'},'معتمد':{t:'تم الدفع',c:'st-ok'},'ملغي':{t:'ملغي',c:'st-x'}};
const SBST={'عرض':'quoted','معتمد':'done','ملغي':'cancelled'};
let oFilter='all',oSearch='';
const css=document.createElement('style');
css.textContent=`.st{display:inline-block;padding:2px 12px;border-radius:99px;font-size:13px;font-weight:800;border:1px solid;white-space:nowrap}
.st-p{color:#ffb547;border-color:#ffb54777;background:#ffb5471a}.st-ok{color:#4cc38a;border-color:#4cc38a77;background:#4cc38a1a}.st-x{color:#ff7b72;border-color:#ff7b7277;background:#ff7b721a}
.osum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:4px 0 14px}
.osum button{text-align:start;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px;color:var(--ink);cursor:pointer;font:inherit}
.osum button.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}.osum b{display:block;font-size:22px}.osum small{color:var(--mut)}
.oacts{display:flex;gap:6px;flex-wrap:wrap}.oacts .b{padding:7px 12px;font-size:14px}`;
document.head.appendChild(css);
const now=()=>new Date().toLocaleString('ar-SA',{dateStyle:'short',timeStyle:'short'});
const money=n=>R(n).toLocaleString('en')+' ر.س';

/* مزامنة الحالة مع Supabase إذا كان الطلب جاء من المتجر وصاحب المحل مسجّل الدخول */
function syncSB(x){if(!x.sbId||!SB_URL||!tok)return;sb('/rest/v1/orders?id=eq.'+x.sbId,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({status:SBST[x.st]||'quoted'})}).catch(()=>{})}
function setSt(x,st){x.st=st;x.stAt=now();save();syncSB(x)}

window.markPaid=function(k){const x=S.quotes[k];if(!x||x.st!=='عرض')return;
 const ls=x.items.map(i=>{const p=prod(i.id);return p?`${p.name}: ${p.stock} ← ${Math.max(0,p.stock-i.qty)}`:''}).filter(Boolean).join('\n');
 const bad=x.items.find(i=>{const p=prod(i.id);return p&&p.stock<i.qty});
 ask(`تأكيد أن العميل "${x.name||'-'}" دفع ${money(x.total)}؟\nسيُخصم من المخزون:\n${ls}`+(bad?`\n\nتنبيه: المخزون لا يكفي من "${bad.name}" وسيصبح صفراً.`:''),()=>{
  x.items.forEach(i=>{const p=prod(i.id);if(p)p.stock=Math.max(0,p.stock-i.qty)});setSt(x,'معتمد');toast('تم تسجيل الدفع وخصم المخزون');render()})};
window.markCancel=function(k){const x=S.quotes[k];if(!x)return;const paid=x.st==='معتمد';
 ask(paid?`إلغاء طلب "${x.name||'-'}" المدفوع وإرجاع الكميات إلى المخزون؟`:`إلغاء طلب "${x.name||'-'}"؟`,()=>{
  if(paid)x.items.forEach(i=>{const p=prod(i.id);if(p)p.stock+=i.qty});setSt(x,'ملغي');toast(paid?'تم الإلغاء وإرجاع المخزون':'تم إلغاء الطلب');render()})};
window.markReopen=function(k){const x=S.quotes[k];if(!x||x.st!=='ملغي')return;setSt(x,'عرض');toast('أُعيد الطلب إلى بانتظار الدفع');render()};
/* تذكير العميل بالدفع عبر واتساب مع بيانات الآيبان */
window.remind=function(k){const x=S.quotes[k];if(!x)return;
 let p=(x.phone||'').replace(/\D/g,'');if(p.startsWith('00'))p=p.slice(2);if(p.startsWith('0'))p='966'+p.slice(1);
 if(!p)return toast('لا يوجد رقم جوال لهذا العميل');
 const t=`${S.shop}\nتذكير بعرض السعر رقم ${x.no}\nالعميل: ${x.name||'-'}\n\n`+x.items.map(i=>`• ${i.name} × ${i.qty} = ${R(i.qty*i.price)} ر.س`).join('\n')+`\n\nالإجمالي: ${x.total} ر.س\nنرجو إتمام التحويل وإرسال الإيصال.`+payTxt();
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

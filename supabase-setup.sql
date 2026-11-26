-- ============================================================
-- SQUIRREL: جدول طلبات المتجر في Supabase
-- شغّل هذا الملف مرة واحدة من: Supabase → SQL Editor → New query → Run
-- ============================================================

create table if not exists public.orders (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text    not null check (char_length(name) between 1 and 100),
  phone       text    check (char_length(phone) <= 20),
  city        text    check (char_length(city)  <= 60),
  note        text    check (char_length(note)  <= 500),
  items       jsonb   not null check (jsonb_typeof(items) = 'array'
                                      and jsonb_array_length(items) between 1 and 100),
  total       numeric not null check (total >= 0),
  status      text    not null default 'new'
                      check (status in ('new','quoted','done','cancelled'))
);

alter table public.orders enable row level security;

-- الزوار (المتجر) يستطيعون إضافة طلب جديد فقط، ولا يستطيعون قراءة أي طلب
drop policy if exists "store inserts new orders" on public.orders;
create policy "store inserts new orders" on public.orders
  for insert to anon
  with check (status = 'new');

-- صاحب المحل (بعد تسجيل الدخول في لوحة الإدارة) يقرأ الطلبات ويحدّث حالتها
drop policy if exists "owner reads orders" on public.orders;
create policy "owner reads orders" on public.orders
  for select to authenticated using (true);

drop policy if exists "owner updates orders" on public.orders;
create policy "owner updates orders" on public.orders
  for update to authenticated using (true) with check (true);

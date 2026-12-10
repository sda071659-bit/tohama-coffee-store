-- ============================================================================
-- بن تهامة – TOHAMA COFFEE
-- Supabase PostgreSQL Schema + Row Level Security (RLS) + Storage Policies
-- ============================================================================
-- نفّذ هذا الملف مرة واحدة في Supabase SQL Editor لإنشاء الجداول والصلاحيات.
-- جميع الجداول محمية بسياسات RLS بحيث لا يمكن تعديل المنتجات أو الأقسام
-- أو الإعدادات أو قراءة جميع الطلبات إلا لصاحب المتجر المسجل في store_admins.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. جدول مدراء / أصحاب المتجر (صلاحيات الإدارة)
create table if not exists public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.store_admins enable row level security;

-- التحقق من صلاحية صاحب المتجر على مستوى قاعدة البيانات
create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.store_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to anon, authenticated;

drop policy if exists "Admins can read own admin row" on public.store_admins;
create policy "Admins can read own admin row"
  on public.store_admins
  for select
  to authenticated
  using (auth.uid() = user_id);

-- دالة تحديث updated_at تلقائياً
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. جدول الأقسام (Categories)
create table if not exists public.categories (
  id text primary key,
  name text not null,
  blurb text not null default '',
  sort_order double precision not null default 0,
  origin text,
  parent text,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists categories_sort_idx on public.categories (sort_order asc, created_at asc);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

alter table public.categories enable row level security;

drop policy if exists "Public reads visible categories or admin reads all" on public.categories;
create policy "Public reads visible categories or admin reads all"
  on public.categories
  for select
  to anon, authenticated
  using (visible = true or public.is_store_admin());

drop policy if exists "Only store admin can insert categories" on public.categories;
create policy "Only store admin can insert categories"
  on public.categories
  for insert
  to authenticated
  with check (public.is_store_admin());

drop policy if exists "Only store admin can update categories" on public.categories;
create policy "Only store admin can update categories"
  on public.categories
  for update
  to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

drop policy if exists "Only store admin can delete categories" on public.categories;
create policy "Only store admin can delete categories"
  on public.categories
  for delete
  to authenticated
  using (public.is_store_admin());

-- 3. جدول المنتجات (Products)
create table if not exists public.products (
  id text primary key,
  name text not null,
  cat text not null,
  group_name text not null default '',
  origin text,
  unit text not null default 'piece',
  per_kg numeric,
  spiced_per_kg numeric,
  price_d numeric,
  price_s numeric,
  price numeric,
  bag text,
  image text not null default '',
  fit text,
  badge text,
  description text,
  visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_cat_idx on public.products (cat);
create index if not exists products_visible_idx on public.products (visible);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

alter table public.products enable row level security;

drop policy if exists "Public reads visible products or admin reads all" on public.products;
create policy "Public reads visible products or admin reads all"
  on public.products
  for select
  to anon, authenticated
  using (visible = true or public.is_store_admin());

drop policy if exists "Only store admin can insert products" on public.products;
create policy "Only store admin can insert products"
  on public.products
  for insert
  to authenticated
  with check (public.is_store_admin());

drop policy if exists "Only store admin can update products" on public.products;
create policy "Only store admin can update products"
  on public.products
  for update
  to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

drop policy if exists "Only store admin can delete products" on public.products;
create policy "Only store admin can delete products"
  on public.products
  for delete
  to authenticated
  using (public.is_store_admin());

-- 4. جدول الطلبات (Orders)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null,
  user_id uuid references auth.users(id) on delete set null,
  device_id text,
  account_email text,
  customer_name text not null,
  phone text not null,
  gov text not null,
  city text not null,
  address text not null,
  notes text,
  items jsonb not null default '[]'::jsonb,
  total numeric not null default 0,
  count integer not null default 0,
  status text not null default 'جديد',
  payment_method text not null default 'cod',
  payment_status text,
  transfer_ref text,
  deposit_due numeric not null default 0,
  remaining_due numeric not null default 0,
  deposit_status text,
  deposit_ref text,
  reject_reason text,
  deposit_reject_reason text,
  verified_at timestamptz,
  verified_by text,
  placed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_device_idx on public.orders (device_id);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

alter table public.orders enable row level security;

-- العملاء المسجلون يقرؤون طلباتهم فقط، وصاحب المتجر يقرأ جميع الطلبات
drop policy if exists "Users read own orders and admin reads all" on public.orders;
create policy "Users read own orders and admin reads all"
  on public.orders
  for select
  to authenticated
  using (public.is_store_admin() or user_id = auth.uid());

-- أي عميل (زائر أو مسجل) يمكنه إنشاء طلب جديد بشرط ألا ينتحل user_id لمستخدم آخر
drop policy if exists "Customers can place orders" on public.orders;
create policy "Customers can place orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (
    (auth.uid() is null and user_id is null)
    or (auth.uid() is not null and (user_id is null or user_id = auth.uid()))
  );

-- تعديل حالة الطلب أو التحقق من الدفع متاح لصاحب المتجر فقط
drop policy if exists "Only store admin can update orders" on public.orders;
create policy "Only store admin can update orders"
  on public.orders
  for update
  to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

drop policy if exists "Only store admin can delete orders" on public.orders;
create policy "Only store admin can delete orders"
  on public.orders
  for delete
  to authenticated
  using (public.is_store_admin());

-- دالة آمنة للزائر غير المسجل لمتابعة طلباته على نفس الجهاز فقط (بدون كشف طلبات الآخرين)
create or replace function public.get_guest_orders(p_device_id text)
returns setof public.orders
language sql
stable
security definer
set search_path = public
as $$
  select *
  from public.orders
  where p_device_id is not null
    and length(trim(p_device_id)) >= 16
    and device_id = p_device_id
    and (user_id is null or user_id = auth.uid())
  order by created_at desc
  limit 100;
$$;

revoke all on function public.get_guest_orders(text) from public;
grant execute on function public.get_guest_orders(text) to anon, authenticated;

-- 5. جدول عناوين العملاء المحفوظة (Addresses)
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  phone text not null,
  gov text not null,
  city text not null default '',
  address text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists addresses_user_idx on public.addresses (user_id, created_at desc);

drop trigger if exists trg_addresses_updated_at on public.addresses;
create trigger trg_addresses_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

alter table public.addresses enable row level security;

drop policy if exists "Users manage own addresses" on public.addresses;
create policy "Users manage own addresses"
  on public.addresses
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. جدول المفضلة للعملاء المسجلين (Favorites)
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id text not null,
  name text,
  image text,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists favorites_user_idx on public.favorites (user_id, created_at desc);

alter table public.favorites enable row level security;

drop policy if exists "Users manage own favorites" on public.favorites;
create policy "Users manage own favorites"
  on public.favorites
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. جدول البانرات (Banners)
create table if not exists public.banners (
  id text primary key,
  title text not null default '',
  subtitle text not null default '',
  image text not null default '',
  cta text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_banners_updated_at on public.banners;
create trigger trg_banners_updated_at
  before update on public.banners
  for each row execute function public.set_updated_at();

alter table public.banners enable row level security;

drop policy if exists "Public can read banners" on public.banners;
create policy "Public can read banners"
  on public.banners
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Only store admin can write banners" on public.banners;
create policy "Only store admin can write banners"
  on public.banners
  for all
  to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

-- 8. جدول إعدادات المتجر (إنستا باي والعربون)
create table if not exists public.store_settings (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

alter table public.store_settings enable row level security;

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
  on public.store_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Only store admin can write store settings" on public.store_settings;
create policy "Only store admin can write store settings"
  on public.store_settings
  for all
  to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

-- 9. مساحة تخزين دائمة لصور المنتجات والبانر (Supabase Storage)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB max per image
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Only store admin can upload product images" on storage.objects;
create policy "Only store admin can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_store_admin());

drop policy if exists "Only store admin can update product images" on storage.objects;
create policy "Only store admin can update product images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_store_admin())
  with check (bucket_id = 'product-images' and public.is_store_admin());

drop policy if exists "Only store admin can delete product images" on storage.objects;
create policy "Only store admin can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_store_admin());

-- 10. تفعيل التحديث الفوري (Realtime) لظهور تعديلات المتجر فوراً
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'products'
  ) then
    alter publication supabase_realtime add table public.products;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'categories'
  ) then
    alter publication supabase_realtime add table public.categories;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'banners'
  ) then
    alter publication supabase_realtime add table public.banners;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'store_settings'
  ) then
    alter publication supabase_realtime add table public.store_settings;
  end if;
end $$;

-- 11. صلاحيات الوصول الأساسية على الجداول (تعمل مع سياسات RLS لحماية البيانات)
grant usage on schema public to anon, authenticated;

grant select on public.categories, public.products, public.banners, public.store_settings to anon;
grant select, insert, update, delete on public.categories, public.products, public.banners, public.store_settings to authenticated;

grant insert on public.orders to anon;
grant select, insert, update, delete on public.orders to authenticated;

grant select on public.store_admins to authenticated;
grant select, insert, update, delete on public.addresses, public.favorites to authenticated;

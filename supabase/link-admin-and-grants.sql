-- ============================================================================
-- بن تهامة – TOHAMA COFFEE
-- تفعيل صلاحيات الجداول + ربط حساب الأدمن (YOUR_ADMIN_EMAIL)
-- نفّذ هذا الملف مرة واحدة في Supabase SQL Editor
-- ============================================================================

-- 1. منح صلاحيات القراءة/الكتابة الأساسية (مع بقاء الحماية الكاملة عبر RLS)
grant usage on schema public to anon, authenticated;

grant select on public.categories, public.products, public.banners, public.store_settings to anon;
grant select, insert, update, delete on public.categories, public.products, public.banners, public.store_settings to authenticated;

grant insert on public.orders to anon;
grant select, insert, update, delete on public.orders to authenticated;

grant select on public.store_admins to authenticated;
grant select, insert, update, delete on public.addresses, public.favorites to authenticated;

-- 2. ربط حساب الأدمن الموجود في Supabase Authentication بجدول store_admins تلقائياً
insert into public.store_admins (user_id, email)
select id, email
from auth.users
where lower(email) = lower('YOUR_ADMIN_EMAIL')
on conflict (user_id) do update set email = excluded.email;

-- 3. التحقق من نجاح الربط (يجب أن يظهر صف واحد به بريدك الإلكتروني)
select user_id, email, created_at
from public.store_admins
where lower(email) = lower('YOUR_ADMIN_EMAIL');

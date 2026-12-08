-- Run in Supabase SQL Editor before enabling Checkout.
create table if not exists public.bookstore_orders (
  session_id text primary key,
  user_id uuid not null references auth.users(id),
  book_ids text[] not null,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null check (currency = 'usd'),
  payment_intent text,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists bookstore_orders_user_idx on public.bookstore_orders(user_id);
alter table public.bookstore_orders enable row level security;
revoke all on public.bookstore_orders from anon, authenticated;
grant select, insert, update, delete on public.bookstore_orders to service_role;
insert into storage.buckets (id,name,public) values ('bookstore-private','bookstore-private',false)
on conflict (id) do update set public=false;
-- Restrictive policy blocks ordinary browser users even if an older permissive
-- policy covers all buckets. The trusted service role signs short-lived URLs.
drop policy if exists bookstore_block_direct_access on storage.objects;
create policy bookstore_block_direct_access on storage.objects as restrictive for all to anon,authenticated
using (bucket_id <> 'bookstore-private') with check (bucket_id <> 'bookstore-private');

-- Existing portfolio administration uses the service-role Flask backend.
-- Keep browser reads intact but prevent newly registered customers from writing.
revoke insert, update, delete, truncate on public.projects, public.youtube_videos from anon, authenticated;
drop policy if exists portfolio_block_browser_insert on storage.objects;
create policy portfolio_block_browser_insert on storage.objects as restrictive for insert to anon,authenticated with check (bucket_id <> 'portfolio-assets');
drop policy if exists portfolio_block_browser_update on storage.objects;
create policy portfolio_block_browser_update on storage.objects as restrictive for update to anon,authenticated using (bucket_id <> 'portfolio-assets') with check (bucket_id <> 'portfolio-assets');
drop policy if exists portfolio_block_browser_delete on storage.objects;
create policy portfolio_block_browser_delete on storage.objects as restrictive for delete to anon,authenticated using (bucket_id <> 'portfolio-assets');

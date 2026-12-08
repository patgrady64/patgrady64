-- Stop Flask and back up orders before running. Existing purchases remain accessible;
-- historical orders are deliberately not eligible for automatic refunds.
begin;
alter table public.bookstore_orders
  add column if not exists paid_at timestamptz,
  add column if not exists first_content_access_at timestamptz,
  add column if not exists refund_state text not null default 'none',
  add column if not exists refund_claimed_at timestamptz,
  add column if not exists refund_id text,
  add column if not exists refunded_cents integer not null default 0;
-- A conditional UPDATE takes a row lock. A refund and a content request cannot
-- both win for the same purchase. All books in a bundle are treated as one order.
create or replace function public.bookstore_claim_refund(p_uid uuid, p_session text)
returns setof public.bookstore_orders language sql security invoker set search_path = '' as $$
  update public.bookstore_orders set refund_state='processing', refund_claimed_at=clock_timestamp()
  where user_id=p_uid and session_id=p_session and session_id like 'cs_test_%'
    and not revoked and refund_state='none' and refunded_cents=0
    and payment_intent is not null and first_content_access_at is null
    and paid_at <= clock_timestamp() and paid_at > clock_timestamp()-interval '120 seconds'
  returning *;
$$;
create or replace function public.bookstore_mark_content(p_uid uuid, p_book text)
returns setof public.bookstore_orders language sql security invoker set search_path = '' as $$
  update public.bookstore_orders set first_content_access_at=coalesce(first_content_access_at,clock_timestamp())
  where user_id=p_uid and p_book=any(book_ids) and not revoked and refund_state in ('none','partial')
  returning *;
$$;
revoke all on function public.bookstore_claim_refund(uuid,text) from public,anon,authenticated;
revoke all on function public.bookstore_mark_content(uuid,text) from public,anon,authenticated;
grant execute on function public.bookstore_claim_refund(uuid,text) to service_role;
grant execute on function public.bookstore_mark_content(uuid,text) to service_role;
commit;

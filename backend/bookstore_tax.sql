-- Run BEFORE installing the tax-enabled backend. Existing rows are untaxed v1 orders.
begin;
alter table public.bookstore_orders
  add column if not exists subtotal_cents integer,
  add column if not exists tax_cents integer;
update public.bookstore_orders
set subtotal_cents = amount_cents, tax_cents = 0
where subtotal_cents is null and tax_cents is null;
alter table public.bookstore_orders
  alter column subtotal_cents set not null,
  alter column tax_cents set not null;
alter table public.bookstore_orders
  drop constraint if exists bookstore_order_amounts_check;
alter table public.bookstore_orders
  add constraint bookstore_order_amounts_check check (
    subtotal_cents > 0 and tax_cents >= 0
    and amount_cents::bigint = subtotal_cents::bigint + tax_cents::bigint
  );
commit;

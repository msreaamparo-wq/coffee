-- KEMEN COFFEE guest ordering
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  delivery_address text,
  notes text,
  items jsonb not null,
  total numeric(10,2) not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists "Guests can place orders" on public.orders;
create policy "Guests can place orders"
on public.orders for insert
to anon, authenticated
with check (
  length(trim(customer_name)) between 2 and 120
  and length(trim(customer_phone)) between 7 and 30
  and jsonb_typeof(items) = 'array'
  and jsonb_array_length(items) > 0
  and total >= 0
  and (
    (fulfillment_type = 'pickup' and (delivery_address is null or length(trim(delivery_address)) = 0))
    or
    (fulfillment_type = 'delivery' and length(trim(coalesce(delivery_address, ''))) >= 8)
  )
);

-- Staff/admin access depends on the existing public.profiles role column.
drop policy if exists "Staff can view orders" on public.orders;
create policy "Staff can view orders"
on public.orders for select
to authenticated
using (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role in ('admin', 'staff')
  )
);

drop policy if exists "Staff can update orders" on public.orders;
create policy "Staff can update orders"
on public.orders for update
to authenticated
using (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role in ('admin', 'staff')
  )
)
with check (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role in ('admin', 'staff')
  )
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

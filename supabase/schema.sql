-- Rea's Coffee & Kitchen database (already applied to the live Supabase project).
-- Kept here so the setup can be rebuilt. Tables are prefixed coffee_ so they live
-- alongside other apps in the same project without clashing.

create table if not exists public.coffee_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null check (role in ('owner','staff')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
-- Only one owner can exist.
create unique index if not exists coffee_staff_single_owner on public.coffee_staff (role) where role = 'owner';

create table if not exists public.coffee_menu_items (
  id text primary key,
  name text not null,
  description text not null default '',
  category text not null check (category in ('coffee','non-coffee','bakery','meals','desserts')),
  price numeric(10,2) not null check (price >= 0),
  image_url text,              -- 'local:<name>' for photos in src/assets/images, or a full URL
  available boolean not null default true,
  featured boolean not null default false,
  sort_order int not null default 100,
  updated_at timestamptz not null default now()
);

create table if not exists public.coffee_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique,
  customer_name text not null,
  customer_phone text not null,
  fulfillment_type text not null check (fulfillment_type in ('pickup','delivery','dine-in')),
  delivery_address text,
  notes text,
  items jsonb not null,
  total numeric(10,2) not null default 0,
  status text not null default 'pending' check (status in ('pending','preparing','ready','completed','cancelled')),
  handled_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists coffee_orders_created_idx on public.coffee_orders (created_at desc);
create index if not exists coffee_orders_status_idx on public.coffee_orders (status);

-- Role of the signed-in user (null for customers).
create or replace function public.coffee_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.coffee_staff where user_id = auth.uid() and active
$$;
revoke all on function public.coffee_role() from public, anon;
grant execute on function public.coffee_role() to authenticated;

-- Prices always come from the menu table, never from the browser.
create or replace function public.coffee_orders_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare line jsonb; item record; qty int; clean jsonb := '[]'::jsonb; sum numeric := 0;
begin
  if jsonb_typeof(new.items) <> 'array' or jsonb_array_length(new.items) = 0 or jsonb_array_length(new.items) > 30 then
    raise exception 'Your order is empty.';
  end if;
  for line in select * from jsonb_array_elements(new.items) loop
    qty := coalesce((line->>'quantity')::int, 0);
    if qty < 1 or qty > 20 then raise exception 'Invalid quantity.'; end if;
    select * into item from coffee_menu_items where id = line->>'id';
    if not found then raise exception 'An item in your order no longer exists.'; end if;
    if not item.available then raise exception '% is sold out right now.', item.name; end if;
    clean := clean || jsonb_build_object('id', item.id, 'name', item.name, 'quantity', qty, 'unit_price', item.price);
    sum := sum + item.price * qty;
  end loop;
  new.items := clean;
  new.total := sum;
  new.status := 'pending';
  new.handled_by := null;
  new.created_at := now();
  new.order_code := 'R' || to_char(now() at time zone 'Asia/Manila','MMDD') || '-' || upper(substr(replace(new.id::text,'-',''),1,4));
  return new;
end $$;
revoke execute on function public.coffee_orders_before_insert() from public, anon, authenticated;
drop trigger if exists coffee_orders_price on public.coffee_orders;
create trigger coffee_orders_price before insert on public.coffee_orders
for each row execute function public.coffee_orders_before_insert();

create or replace function public.coffee_touch() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists coffee_orders_touch on public.coffee_orders;
create trigger coffee_orders_touch before update on public.coffee_orders for each row execute function public.coffee_touch();
drop trigger if exists coffee_menu_touch on public.coffee_menu_items;
create trigger coffee_menu_touch before update on public.coffee_menu_items for each row execute function public.coffee_touch();

-- Row-level security
alter table public.coffee_staff enable row level security;
alter table public.coffee_menu_items enable row level security;
alter table public.coffee_orders enable row level security;

create policy "staff read self or owner reads all" on public.coffee_staff for select to authenticated
  using (user_id = auth.uid() or public.coffee_role() = 'owner');
create policy "owner updates staff" on public.coffee_staff for update to authenticated
  using (public.coffee_role() = 'owner' and role = 'staff') with check (public.coffee_role() = 'owner' and role = 'staff');

create policy "anyone reads menu" on public.coffee_menu_items for select to anon, authenticated using (true);
create policy "team updates menu" on public.coffee_menu_items for update to authenticated
  using (public.coffee_role() in ('owner','staff')) with check (public.coffee_role() in ('owner','staff'));
create policy "owner adds menu" on public.coffee_menu_items for insert to authenticated with check (public.coffee_role() = 'owner');
create policy "owner deletes menu" on public.coffee_menu_items for delete to authenticated using (public.coffee_role() = 'owner');

create policy "team reads orders" on public.coffee_orders for select to authenticated using (public.coffee_role() in ('owner','staff'));
create policy "team updates orders" on public.coffee_orders for update to authenticated
  using (public.coffee_role() in ('owner','staff')) with check (public.coffee_role() in ('owner','staff'));

grant select on public.coffee_menu_items to anon, authenticated;
grant select, update on public.coffee_orders to authenticated;
grant select, update on public.coffee_staff to authenticated;
grant update, insert, delete on public.coffee_menu_items to authenticated;

-- Customers place orders only through this function (no direct table access).
create or replace function public.coffee_place_order(
  p_name text, p_phone text, p_fulfillment text, p_address text, p_notes text, p_items jsonb)
returns table (order_code text, total numeric)
language plpgsql security definer set search_path = public as $$
declare r coffee_orders;
begin
  if length(trim(coalesce(p_name,''))) not between 2 and 80 then raise exception 'Please enter your name.'; end if;
  if coalesce(p_phone,'') !~ '^[0-9+ ()-]{7,20}$' then raise exception 'Please enter a valid mobile number.'; end if;
  if p_fulfillment not in ('pickup','delivery','dine-in') then raise exception 'Choose pickup, dine-in or delivery.'; end if;
  if p_fulfillment = 'delivery' and length(trim(coalesce(p_address,''))) not between 8 and 200 then raise exception 'Please enter a complete delivery address.'; end if;
  if length(coalesce(p_notes,'')) > 300 then raise exception 'Notes are too long.'; end if;
  insert into coffee_orders (customer_name, customer_phone, fulfillment_type, delivery_address, notes, items)
  values (trim(p_name), trim(p_phone), p_fulfillment,
          case when p_fulfillment = 'delivery' then trim(p_address) end,
          nullif(trim(coalesce(p_notes,'')),''), p_items)
  returning * into r;
  return query select r.order_code, r.total;
end $$;
grant execute on function public.coffee_place_order(text,text,text,text,text,jsonb) to anon, authenticated;

-- Customers check status with their code and phone number.
create or replace function public.coffee_track_order(p_code text, p_phone text)
returns table (order_code text, status text, total numeric, fulfillment_type text, created_at timestamptz, items jsonb)
language sql stable security definer set search_path = public as $$
  select o.order_code, o.status, o.total, o.fulfillment_type, o.created_at, o.items
  from coffee_orders o
  where upper(o.order_code) = upper(trim(p_code))
    and regexp_replace(o.customer_phone,'[^0-9]','','g') = regexp_replace(p_phone,'[^0-9]','','g')
  limit 1
$$;
grant execute on function public.coffee_track_order(text,text) to anon, authenticated;

-- Tells the login page whether to show "Create the owner account".
create or replace function public.coffee_owner_exists() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from coffee_staff where role = 'owner')
$$;
grant execute on function public.coffee_owner_exists() to anon, authenticated;

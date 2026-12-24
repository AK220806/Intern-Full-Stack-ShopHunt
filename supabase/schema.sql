-- ShopHunt Full E-Commerce Supabase Schema & RLS Policies
-- Run this in Supabase Dashboard -> SQL Editor

-- 1. Products catalog
create table if not exists products (
  id text primary key,
  title text not null,
  brand text not null,
  category text not null,
  price numeric not null,
  original_price numeric not null,
  rating numeric default 4.5,
  review_count int default 0,
  prime boolean default true,
  in_stock boolean default true,
  badge text,
  deal_claimed int,
  delivery_text text,
  artwork_type text,
  image_url text,
  sub_images jsonb default '[]'::jsonb,
  colors jsonb not null,
  specs jsonb not null,
  highlights jsonb not null
);

alter table products add column if not exists image_url text;
alter table products add column if not exists sub_images jsonb default '[]'::jsonb;
alter table products add column if not exists is_hidden boolean default false;

-- 2. Product reviews
create table if not exists reviews (
  id bigint generated always as identity primary key,
  product_id text not null references products(id) on delete cascade,
  author text not null,
  rating int not null check (rating between 1 and 5),
  date text not null,
  title text not null,
  body text not null,
  created_at timestamptz default now()
);

-- 3. Orders
create table if not exists orders (
  id text primary key,
  user_id uuid references auth.users(id),
  guest_id text,
  date text not null,
  status text not null,
  items jsonb not null,
  total numeric not null,
  shipping_to text not null,
  customer_phone text,
  delivery_speed text not null,
  payment_label text not null,
  delivery_otp text,
  delivered_by text,
  delivered_at timestamptz,
  created_at timestamptz default now()
);

alter table orders add column if not exists guest_id text;
alter table orders add column if not exists customer_phone text;
alter table orders add column if not exists district text;
alter table orders add column if not exists assigned_garage_id text;
alter table orders add column if not exists delivery_otp text;
alter table orders add column if not exists otp_generated_at timestamptz;
alter table orders add column if not exists otp_expires_at timestamptz;
alter table orders add column if not exists otp_verified_by_customer boolean default false;
alter table orders add column if not exists otp_verified_by_delivery boolean default false;
alter table orders add column if not exists status_history jsonb default '[]'::jsonb;
alter table orders add column if not exists delivered_by text;
alter table orders add column if not exists delivered_at timestamptz;
alter table orders add column if not exists customer_lat double precision;
alter table orders add column if not exists customer_lng double precision;
alter table orders add column if not exists map_url text;

-- 4. Shopping Bag (Cart)
create table if not exists cart_items (
  id bigint generated always as identity primary key,
  guest_id text not null,
  product_id text not null references products(id) on delete cascade,
  color_name text not null,
  qty int not null check (qty > 0),
  updated_at timestamptz default now(),
  unique (guest_id, product_id, color_name)
);

-- 5. Saved / Wishlist
create table if not exists wishlists (
  id bigint generated always as identity primary key,
  guest_id text not null,
  product_id text not null references products(id) on delete cascade,
  created_at timestamptz default now(),
  unique (guest_id, product_id)
);

-- 6. Customer Profiles & Delivery Location
create table if not exists profiles (
  guest_id text primary key,
  name text not null,
  email text not null,
  phone text,
  is_prime boolean default true,
  location jsonb,
  updated_at timestamptz default now()
);

alter table profiles add column if not exists phone text;

-- 7. Garage (Cancelled Orders & QR In/Out Tracking)
create table if not exists garage_items (
  id text primary key,
  order_id text not null,
  product_id text not null,
  title text not null,
  brand text not null,
  color_name text,
  qty int not null default 1,
  price numeric not null default 0,
  artwork_type text,
  image_url text,
  qr_code text not null,
  status text not null default 'IN_GARAGE',
  in_time timestamptz default now(),
  out_time timestamptz,
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 8. Staff Users (Admin & All 38 Tamil Nadu Delivery Partners)
create table if not exists staff_users (
  id text primary key,
  name text not null,
  email text unique not null,
  password text not null,
  role text not null check (role in ('admin', 'delivery')),
  district text,
  pin_prefix text,
  aliases jsonb default '[]'::jsonb,
  hub text,
  phone text,
  created_at timestamptz default now()
);

-- 9. Order Items (Relational items per order with assigned Garage IDs)
create table if not exists order_items (
  id bigint generated always as identity primary key,
  order_id text not null references orders(id) on delete cascade,
  product_id text not null references products(id) on delete cascade,
  title text not null,
  color_name text,
  qty int not null default 1,
  price numeric not null default 0,
  garage_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 10. Garage Units (Every individual physical unit with a unique random Garage ID)
create table if not exists garage_units (
  garage_id text primary key,
  product_id text not null references products(id) on delete cascade,
  product_title text not null,
  brand text,
  color_name text default 'Default',
  status text not null default 'IN' check (status in ('IN', 'OUT', 'DELIVERED')),
  assigned_order_id text,
  delivery_boy_id text references staff_users(id),
  delivery_boy_name text,
  last_out_at timestamptz,
  last_in_at timestamptz,
  created_at timestamptz default now()
);

-- 11. Garage IN / OUT Transactions & Inventory History
create table if not exists garage_transactions (
  id text primary key,
  garage_id text not null references garage_units(garage_id) on delete cascade,
  product_id text not null references products(id) on delete cascade,
  product_title text not null,
  order_id text,
  delivery_boy_id text,
  delivery_boy_name text,
  action text not null check (action in ('OUT', 'IN')),
  status text not null default 'PENDING' check (status in ('PENDING', 'CONFIRMED')),
  qty int not null default 1,
  action_time timestamptz default now(),
  confirmed_at timestamptz,
  note text
);

-- 12. District Garages
create table if not exists garages (
  id text primary key,
  name text not null,
  district text not null,
  address text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 13. District Garage Incharges
create table if not exists garage_incharges (
  id text primary key,
  garage_id text references garages(id) on delete cascade,
  district text not null,
  name text not null,
  phone text,
  email text,
  username text unique not null,
  password text not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table garage_incharges add column if not exists email text;

-- 14. Delivery Ratings & Feedback (Admin-only)
create table if not exists delivery_feedback (
  id bigint generated always as identity primary key,
  order_id text unique not null references orders(id) on delete cascade,
  customer_id text,
  customer_name text,
  delivery_boy_name text,
  rating int not null check (rating between 1 and 5),
  feedback text,
  created_at timestamptz default now()
);

-- 15. Garage-to-Delivery Handover & QR Verification
create table if not exists garage_handovers (
  id text primary key,
  order_id text unique not null references orders(id) on delete cascade,
  product_unique_id text not null,
  product_unique_ids jsonb not null default '[]'::jsonb,
  garage_id text,
  garage_name text not null,
  district text not null,
  incharge_id text,
  incharge_name text,
  delivery_boy_id text,
  delivery_boy_name text,
  status text not null default 'PENDING_SCAN' check (status in ('PENDING_SCAN', 'COLLECTED')),
  submitted_at timestamptz default now(),
  collected_date text,
  collected_time text,
  collected_at timestamptz
);

alter table garage_units add column if not exists district text default 'Chennai';
alter table garage_units add column if not exists hub_garage_id text;

alter table garage_transactions add column if not exists hub_garage_id text;
alter table garage_transactions add column if not exists district text;
alter table garage_transactions add column if not exists incharge_id text;
alter table garage_transactions add column if not exists incharge_name text;

-- Enable Row Level Security
alter table products enable row level security;
alter table reviews enable row level security;
alter table orders enable row level security;
alter table cart_items enable row level security;
alter table wishlists enable row level security;
alter table profiles enable row level security;
alter table garage_items enable row level security;
alter table staff_users enable row level security;
alter table order_items enable row level security;
alter table garage_units enable row level security;
alter table garage_transactions enable row level security;
alter table garages enable row level security;
alter table garage_incharges enable row level security;
alter table delivery_feedback enable row level security;
alter table garage_handovers enable row level security;

-- Drop existing policies if re-running
drop policy if exists "Public read products" on products;
drop policy if exists "Manage products" on products;
drop policy if exists "Public read reviews" on reviews;
drop policy if exists "Public insert reviews" on reviews;
drop policy if exists "Insert orders" on orders;
drop policy if exists "Read own or guest orders" on orders;
drop policy if exists "Update orders" on orders;
drop policy if exists "Manage cart_items" on cart_items;
drop policy if exists "Manage wishlists" on wishlists;
drop policy if exists "Manage profiles" on profiles;
drop policy if exists "Manage garage_items" on garage_items;
drop policy if exists "Read staff_users" on staff_users;
drop policy if exists "Manage order_items" on order_items;
drop policy if exists "Manage garage_units" on garage_units;
drop policy if exists "Manage garage_transactions" on garage_transactions;
drop policy if exists "Manage garages" on garages;
drop policy if exists "Manage garage_incharges" on garage_incharges;
drop policy if exists "Manage delivery_feedback" on delivery_feedback;
drop policy if exists "Manage garage_handovers" on garage_handovers;

-- Catalog & Reviews
create policy "Public read products" on products for select using (true);
create policy "Manage products" on products for all using (true) with check (true);
create policy "Public read reviews" on reviews for select using (true);
create policy "Public insert reviews" on reviews for insert with check (true);

-- Orders
create policy "Insert orders" on orders for insert with check (true);
create policy "Read own or guest orders" on orders for select using (true);
create policy "Update orders" on orders for update using (true) with check (true);

-- Cart, Wishlists, Profiles, Garage
create policy "Manage cart_items" on cart_items for all using (true) with check (true);
create policy "Manage wishlists" on wishlists for all using (true) with check (true);
create policy "Manage profiles" on profiles for all using (true) with check (true);
create policy "Manage garage_items" on garage_items for all using (true) with check (true);
create policy "Read staff_users" on staff_users for select using (true);
create policy "Manage order_items" on order_items for all using (true) with check (true);
create policy "Manage garage_units" on garage_units for all using (true) with check (true);
create policy "Manage garage_transactions" on garage_transactions for all using (true) with check (true);
create policy "Manage garages" on garages for all using (true) with check (true);
create policy "Manage garage_incharges" on garage_incharges for all using (true) with check (true);
create policy "Manage delivery_feedback" on delivery_feedback for all using (true) with check (true);
create policy "Manage garage_handovers" on garage_handovers for all using (true) with check (true);

-- Grant table & sequence permissions to anon and authenticated roles
grant usage on schema public to anon, authenticated;
grant all on table products, reviews, orders, cart_items, wishlists, profiles, garage_items, staff_users, order_items, garage_units, garage_transactions, garages, garage_incharges, delivery_feedback, garage_handovers to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Enable Realtime on handover & orders tables
do $$
begin
  alter publication supabase_realtime add table garage_handovers;
exception when others then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table orders;
exception when others then null;
end $$;

-- Refresh PostgREST schema cache
notify pgrst, 'reload schema';

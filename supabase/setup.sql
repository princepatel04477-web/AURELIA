-- Run this once, in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run again.

-- Who may change the catalogue.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;

drop policy if exists "see own admin row" on public.admins;
create policy "see own admin row" on public.admins
  for select to authenticated using (user_id = auth.uid());

create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- The catalogue.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(trim(name)) > 0),
  category text not null check (category in ('Rings', 'Pendants', 'Earrings', 'Bracelets', 'Necklaces')),
  metal text not null default '',
  stone text not null default '',
  carat_weight numeric not null default 0 check (carat_weight >= 0),
  price_inr integer not null check (price_inr >= 0),
  image_url text not null,
  description text not null default '',
  published boolean not null default true,
  sort_order integer not null default 1000,
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.admins to authenticated;

drop policy if exists "anyone reads published" on public.products;
create policy "anyone reads published" on public.products
  for select to anon, authenticated using (published or public.is_admin());

drop policy if exists "admins add" on public.products;
create policy "admins add" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admins edit" on public.products;
create policy "admins edit" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins remove" on public.products;
create policy "admins remove" on public.products
  for delete to authenticated using (public.is_admin());

-- Listing details: metals, carat weights with their prices, ring sizes, more photos.
alter table public.products add column if not exists sku text not null default '';
alter table public.products add column if not exists metals jsonb not null default '[]';
alter table public.products add column if not exists metal_weight_g numeric not null default 0 check (metal_weight_g >= 0);
alter table public.products add column if not exists making_inr integer not null default 0 check (making_inr >= 0);
alter table public.products add column if not exists other_inr integer not null default 0 check (other_inr >= 0);
alter table public.products add column if not exists diamonds text not null default 'natural' check (diamonds in ('natural', 'lab', 'both'));
alter table public.products add column if not exists options jsonb not null default '[]';
alter table public.products add column if not exists clarity text not null default '';
alter table public.products add column if not exists colour text not null default '';
alter table public.products add column if not exists sizes jsonb not null default '[]';
alter table public.products add column if not exists images jsonb not null default '[]';
alter table public.products add column if not exists availability text not null default 'made-to-order'
  check (availability in ('made-to-order', 'in-stock', 'sold-out'));

-- Today's gold and diamond rates: one row, used to calculate prices left empty.
create table if not exists public.rates (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.rates enable row level security;
grant select on public.rates to anon, authenticated;
grant insert, update on public.rates to authenticated;

drop policy if exists "anyone reads rates" on public.rates;
create policy "anyone reads rates" on public.rates for select to anon, authenticated using (true);
drop policy if exists "admins set rates" on public.rates;
create policy "admins set rates" on public.rates for insert to authenticated with check (public.is_admin());
drop policy if exists "admins change rates" on public.rates;
create policy "admins change rates" on public.rates
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Product photographs: public to view, only admins may add or remove. 5 MB each.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admins remove product images" on storage.objects;
create policy "admins remove product images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- The eight pieces already on the site, so they can be edited or removed.
insert into public.products
  (slug, name, category, metal, stone, carat_weight, price_inr, image_url, description, sort_order)
values
  ('aurelia-solitaire', 'The Conception Solitaire', 'Rings', '18k yellow gold', 'Brilliant-cut diamond', 1.42, 640000, '/jewelry/aurelia-solitaire-ring.jpg', 'The house stone. A single brilliant held in four tapered prongs, cut to return light rather than shout it. Set low, so the band sits flush against the finger.', 10),
  ('eternity-line-band', 'Eternity Line Band', 'Rings', '18k white gold', 'Baguette diamonds', 2.1, 215000, '/shop/art-eternity.svg', 'Twenty-two baguettes set edge to edge, each one matched by hand for depth. No beginning, no clasp, no interruption in the line.', 20),
  ('surat-signet', 'Surat Signet', 'Rings', '18k yellow gold', 'Hand engraving', 0, 145000, '/shop/art-signet.svg', 'Cut at the bench over three weeks, from wax to polish. The engraving is drawn by the maker, not the machine, so no two faces match.', 30),
  ('emerald-halo-drops', 'Emerald Halo Drops', 'Earrings', '18k white gold', 'Colombian emerald, diamond halo', 3.6, 890000, '/shop/art-drops.svg', 'A matched pair of emeralds, chosen for tone rather than size, ringed in brilliants and hung from a fine articulated hook.', 40),
  ('sculpted-hoops', 'Sculpted Hoops', 'Earrings', '18k yellow gold', 'None — gold only', 0, 96000, '/shop/art-hoops.svg', 'Hammered from a single gold rod, then weighted so they hang like a drawn line. The only piece in the house with no stone at all.', 50),
  ('pear-luminous-pendant', 'Pear Luminous Pendant', 'Pendants', '18k yellow gold', 'Pear-cut diamond', 1.05, 325000, '/shop/art-pendant.svg', 'A pear cut set north to south on a chain fine enough to disappear at the collarbone. The bail is hand-filed so the stone never tips.', 60),
  ('line-tennis-bracelet', 'Line Tennis Bracelet', 'Bracelets', '18k white gold', 'Brilliant-cut diamonds', 4.25, 1250000, '/shop/art-bracelet.svg', 'Forty stones in a continuous line, each link tested by hand for movement. The clasp is hidden so the line never breaks.', 70),
  ('polki-choker', 'Polki Choker No. 1', 'Necklaces', '22k yellow gold', 'Uncut polki diamonds', 12.8, 1875000, '/shop/art-choker.svg', 'Cut in the old way, at Surat, with the natural face of the stone left intact. Set in kundan gold and finished with a woven thread back.', 80)
on conflict (slug) do nothing;

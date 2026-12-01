create table if not exists public.site_links (
  id text primary key,
  telegram_url text not null default '',
  youtube_url text not null default '',
  facebook_url text not null default '',
  tiktok_url text not null default '',
  instagram_url text not null default '',
  telegram_vip_url text not null default '',
  updated_at timestamptz not null default now()
);

-- Ensure default row exists
insert into public.site_links (
  id,
  telegram_url,
  youtube_url,
  facebook_url,
  tiktok_url,
  instagram_url,
  telegram_vip_url
)
values (
  'default',
  'https://t.me/FX_Admin_26',
  'https://www.youtube.com/@TradingByMostakim',
  'https://facebook.com',
  'https://www.tiktok.com/@TradingByMostakim',
  'https://instagram.com',
  'https://t.me/FX_Admin_26'
)
on conflict (id) do nothing;

-- Enable RLS and allow read/write (adjust write policy if you restrict by admin role/auth)
alter table public.site_links enable row level security;

drop policy if exists "Public can read site_links" on public.site_links;
create policy "Public can read site_links"
on public.site_links
for select
using (true);

drop policy if exists "Allow upsert site_links" on public.site_links;
create policy "Allow upsert site_links"
on public.site_links
for all
using (true)
with check (true);
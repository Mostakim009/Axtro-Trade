create table if not exists public.site_links (
  id text primary key default 'default',
  telegram_url text not null default 'https://t.me/FX_Admin_26',
  youtube_url text not null default 'https://www.youtube.com/@TradingByMostakim',
  facebook_url text not null default 'https://facebook.com',
  tiktok_url text not null default 'https://www.tiktok.com/@TradingByMostakim',
  instagram_url text not null default 'https://instagram.com',
  telegram_vip_url text not null default 'https://t.me/FX_Admin_26',
  updated_at timestamptz default now()
);

insert into public.site_links (id)
values ('default')
on conflict (id) do nothing;

alter table public.site_links enable row level security;

create policy "Allow public read of site_links"
on public.site_links for select
using (true);

create policy "Allow authenticated or admin update of site_links"
on public.site_links for update
using (true)
with check (true);
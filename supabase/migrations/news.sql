create table if not exists public.economic_news (
  id text primary key,
  event_time_utc timestamptz not null,
  display_time text not null,
  currency text not null,
  impact text not null check (impact in ('HIGH', 'MEDIUM', 'LOW')),
  title text not null,
  actual text default '',
  forecast text default '',
  previous text default '',
  updated_at timestamptz default now()
);

alter table public.economic_news enable row level security;

create policy "Allow public read access to economic_news"
on public.economic_news
for select
using (true);
-- Statistiques de fréquentation LADAPS-RDC
-- Suivi désactivé par défaut jusqu'au consentement du visiteur.
create table if not exists public.site_analytics_events (
  id bigint generated always as identity primary key,
  visited_at timestamptz not null default now(),
  visitor_id uuid not null,
  page_path text not null check (char_length(page_path) <= 180),
  referrer_host text check (referrer_host is null or char_length(referrer_host) <= 180),
  device_type text not null check (device_type in ('mobile','desktop','tablet','other'))
);

create index if not exists site_analytics_events_visited_at_idx on public.site_analytics_events (visited_at desc);
create index if not exists site_analytics_events_visitor_id_idx on public.site_analytics_events (visitor_id);
create index if not exists site_analytics_events_page_path_idx on public.site_analytics_events (page_path);

alter table public.site_analytics_events enable row level security;
drop policy if exists "Public can record anonymous page views" on public.site_analytics_events;
create policy "Public can record anonymous page views" on public.site_analytics_events
for insert to anon, authenticated
with check (visitor_id is not null and page_path like '/%' and char_length(page_path) <= 180 and device_type in ('mobile','desktop','tablet','other'));

drop policy if exists "Only LADAPS admin can read analytics" on public.site_analytics_events;
create policy "Only LADAPS admin can read analytics" on public.site_analytics_events
for select to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'ladaps_admin');

grant insert on public.site_analytics_events to anon, authenticated;
grant select on public.site_analytics_events to authenticated;
revoke update, delete on public.site_analytics_events from anon, authenticated;

create or replace function public.get_ladaps_site_analytics()
returns jsonb language plpgsql security definer set search_path = public
as $$
declare result jsonb;
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'ladaps_admin' then
    raise exception 'Accès réservé à l’administrateur LADAPS-RDC' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'total_views',(select count(*) from public.site_analytics_events),
    'unique_browsers',(select count(distinct visitor_id) from public.site_analytics_events),
    'today_views',(select count(*) from public.site_analytics_events where visited_at >= date_trunc('day',now())),
    'week_views',(select count(*) from public.site_analytics_events where visited_at >= now()-interval '7 days'),
    'month_views',(select count(*) from public.site_analytics_events where visited_at >= date_trunc('month',now())),
    'daily',coalesce((select jsonb_agg(jsonb_build_object('day',d.day::date,'views',coalesce(v.views,0)) order by d.day)
      from generate_series(current_date-13,current_date,interval '1 day') as d(day)
      left join (select visited_at::date as day,count(*) as views from public.site_analytics_events
        where visited_at>=current_date-13 group by visited_at::date) v on v.day=d.day::date),'[]'::jsonb),
    'pages',coalesce((select jsonb_agg(jsonb_build_object('page',page_path,'views',views) order by views desc)
      from (select page_path,count(*) as views from public.site_analytics_events group by page_path order by count(*) desc limit 8) p),'[]'::jsonb),
    'devices',coalesce((select jsonb_agg(jsonb_build_object('device',device_type,'views',views) order by views desc)
      from (select device_type,count(*) as views from public.site_analytics_events where visited_at>=now()-interval '30 days' group by device_type) d),'[]'::jsonb),
    'sources',coalesce((select jsonb_agg(jsonb_build_object('source',source,'views',views) order by views desc)
      from (select coalesce(referrer_host,'Accès direct') as source,count(*) as views from public.site_analytics_events
        where visited_at>=now()-interval '30 days' group by coalesce(referrer_host,'Accès direct') order by count(*) desc limit 8) s),'[]'::jsonb)
  ) into result;
  return result;
end;
$$;
revoke all on function public.get_ladaps_site_analytics() from public;
grant execute on function public.get_ladaps_site_analytics() to authenticated;

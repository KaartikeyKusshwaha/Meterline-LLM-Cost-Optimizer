create table if not exists public.reports(id uuid primary key, body jsonb not null, created_at timestamptz default now());
create table if not exists public.leads(id bigint generated always as identity primary key, report_id uuid references public.reports(id), email text not null, company text, role text, spend text, interest text not null, created_at timestamptz default now());
create table if not exists public.limits(key text primary key, count integer not null);
alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.limits enable row level security;
create or replace function public.reserve_limit(p_key text,p_amount integer,p_cap integer)
returns boolean language plpgsql security invoker set search_path=public as $$
declare accepted integer;
begin
 if p_amount<=0 or p_amount>p_cap then return false; end if;
 insert into public.limits(key,count) values(p_key,p_amount)
 on conflict(key) do update set count=limits.count+excluded.count where limits.count+excluded.count<=p_cap
 returning count into accepted;
 return accepted is not null;
end; $$;
revoke all on function public.reserve_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.reserve_limit(text,integer,integer) to service_role;


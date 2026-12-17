create table public.runs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  fn text not null,
  input text not null,
  result text not null,
  calls int not null,
  max_depth int not null,
  memo_calls int not null,
  time_ms numeric,
  memo_ms numeric
);
alter table public.runs enable row level security;
grant select, insert on public.runs to anon;
create policy "read runs" on public.runs for select to anon using (true);
create policy "add runs" on public.runs for insert to anon with check (true);

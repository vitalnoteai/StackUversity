-- Use only in a disposable local Supabase database.
-- Run this entire exercise as one transaction. It rolls back all of its changes.
begin;
create table public.training_notes (owner_id uuid not null, note text not null);
alter table public.training_notes enable row level security;
grant select on public.training_notes to authenticated, anon;
insert into public.training_notes values
  ('00000000-0000-0000-0000-000000000001', 'A at 09'),
  ('00000000-0000-0000-0000-000000000002', 'B at 10');
-- Fill in the read rule by replacing false with an ownership comparison.
create policy personal_notes on public.training_notes
  for select to authenticated using (false);

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000001"}',true);
select 'Sam' as reader, note from public.training_notes;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000002"}',true);
select 'Alex' as reader, note from public.training_notes;
set local role anon;
select set_config('request.jwt.claims','{}',true);
select 'Guest' as reader, count(*) from public.training_notes;
rollback;

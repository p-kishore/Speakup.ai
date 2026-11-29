-- Speakup v1. Run with `supabase db push` after `supabase link`.
-- Every table is private to the signed-in user. Clarity data only: no accent score.

create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  preferred_name text not null default '',
  full_name text not null default '',
  role text,
  company text,
  practice_time text,
  goals text[] not null default '{}',
  grammar_enabled boolean not null default true,
  onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.meetings (
  user_id uuid not null references public.profiles (id) on delete cascade,
  client_id text not null,
  name text not null,
  who text not null default '',
  title text not null default '',
  country text not null default '',
  city text not null default '',
  purpose text not null default '',
  cadence text not null default '',
  position smallint not null default 0,
  primary key (user_id, client_id)
);

create table public.streaks (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_completed date,
  minutes_total numeric(8, 1) not null default 0,
  minutes_week numeric(8, 1) not null default 0,
  sessions_total integer not null default 0,
  sessions_week integer not null default 0,
  week_key text not null default '',
  calendar jsonb not null default '[]'::jsonb,
  series jsonb not null default '{}'::jsonb,
  listening jsonb not null default '{}'::jsonb,
  framework_mastery jsonb not null default '{}'::jsonb,
  sample boolean not null default false
);

create table public.practice_sessions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  client_id text not null,
  kind text not null check (kind in ('daily', 'baseline', 'elevator', 'rehearsal', 'listen')),
  happened_at timestamptz not null default now(),
  minutes numeric(6, 2) not null default 0,
  prompt text,
  transcript text,
  framework text,
  pace_wpm numeric(6, 2),
  fillers_per_min numeric(6, 2),
  pauses_score numeric(6, 2),
  structure_score numeric(6, 2),
  conciseness_score numeric(6, 2),
  clarity_score numeric(6, 2),
  takeaway text,
  details jsonb not null default '{}'::jsonb,
  unique (user_id, client_id)
);

create index practice_sessions_user_happened_idx
  on public.practice_sessions (user_id, happened_at desc);

create table public.grammar_notes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  client_id text not null,
  category text not null,
  tone text not null default 'coral',
  said text not null,
  wrong text not null,
  instead text not null,
  right_text text not null,
  why text not null,
  source text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, client_id)
);

create table public.recordings (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  session_client_id text,
  storage_path text,
  duration_sec numeric(8, 2),
  transcript text,
  words jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index recordings_user_created_idx
  on public.recordings (user_id, created_at desc);

create table public.listening_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  accent_id text not null,
  question_type text not null default 'number',
  correct boolean not null,
  created_at timestamptz not null default now()
);

create index listening_attempts_user_idx
  on public.listening_attempts (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.meetings enable row level security;
alter table public.streaks enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.grammar_notes enable row level security;
alter table public.recordings enable row level security;
alter table public.listening_attempts enable row level security;

alter table public.profiles force row level security;
alter table public.meetings force row level security;
alter table public.streaks force row level security;
alter table public.practice_sessions force row level security;
alter table public.grammar_notes force row level security;
alter table public.recordings force row level security;
alter table public.listening_attempts force row level security;

create policy profiles_select on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);
create policy profiles_insert on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);
create policy profiles_update on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
create policy profiles_delete on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = id);

create policy meetings_all on public.meetings
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy streaks_all on public.streaks
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy sessions_all on public.practice_sessions
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy grammar_all on public.grammar_notes
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy recordings_all on public.recordings
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy listening_all on public.listening_attempts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.profiles,
  public.meetings,
  public.streaks,
  public.practice_sessions,
  public.grammar_notes,
  public.recordings,
  public.listening_attempts
  to authenticated;
grant usage, select on all sequences in schema public to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, preferred_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(nullif(split_part(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), ' ', 1), ''), 'there')
  )
  on conflict (id) do nothing;
  insert into public.streaks (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

insert into storage.buckets (id, name, public)
values ('recordings', 'recordings', false)
on conflict (id) do nothing;

create policy recordings_storage_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy recordings_storage_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy recordings_storage_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy recordings_storage_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

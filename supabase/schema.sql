-- Civil Service Exam Reviewer: Authenticated 6-Seat Multiplayer Schema
-- Run this script in your Supabase Dashboard -> SQL Editor.

create table if not exists public.exam_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  level text not null check (level in ('professional', 'subprofessional')),
  host_player_id text,
  max_seats integer not null default 6 check (max_seats = 6),
  status text not null default 'open' check (status in ('open', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.exam_rooms
  add column if not exists host_player_id text;

create table if not exists public.room_seats (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.exam_rooms(id) on delete cascade,
  seat_number integer not null check (seat_number between 1 and 6),
  player_id text not null,
  display_name text not null,
  shirt_color text not null default '#1D4ED8',
  answered_count integer not null default 0,
  score integer not null default 0,
  status text not null default 'taking' check (status in ('taking', 'submitting', 'finished')),
  joined_at timestamptz not null default now(),
  unique (room_id, seat_number),
  unique (room_id, player_id)
);

alter table public.room_seats
  add column if not exists status text not null default 'taking';

create table if not exists public.player_profiles (
  player_id text primary key,
  display_name text not null default 'Examinee',
  shirt_color text not null default '#1D4ED8',
  exam_level text not null default 'professional' check (exam_level in ('professional', 'subprofessional')),
  exam_mode text not null default 'study' check (exam_mode in ('study', 'timed')),
  exam_subject text not null default 'all',
  question_count integer not null default 20,
  updated_at timestamptz not null default now()
);

-- Revoke anonymous write/access; grant strictly to authenticated users
revoke all on public.exam_rooms from anon;
revoke all on public.room_seats from anon;
revoke all on public.player_profiles from anon;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.exam_rooms to authenticated;
grant select, insert, update, delete on public.room_seats to authenticated;
grant select, insert, update on public.player_profiles to authenticated;

-- Enable Row Level Security
alter table public.exam_rooms enable row level security;
alter table public.room_seats enable row level security;
alter table public.player_profiles enable row level security;

-- Clean up old or existing policies so script is idempotent
drop policy if exists "Allow public read exam_rooms" on public.exam_rooms;
drop policy if exists "Allow public insert exam_rooms" on public.exam_rooms;
drop policy if exists "Allow public delete exam_rooms" on public.exam_rooms;
drop policy if exists "Allow public read room_seats" on public.room_seats;
drop policy if exists "Allow public insert room_seats" on public.room_seats;
drop policy if exists "Allow public update room_seats" on public.room_seats;
drop policy if exists "Allow public delete room_seats" on public.room_seats;
drop policy if exists "Allow public read player_profiles" on public.player_profiles;
drop policy if exists "Allow public insert player_profiles" on public.player_profiles;
drop policy if exists "Allow public update player_profiles" on public.player_profiles;

drop policy if exists "Auth read exam_rooms" on public.exam_rooms;
drop policy if exists "Auth insert exam_rooms" on public.exam_rooms;
drop policy if exists "Auth delete own exam_rooms" on public.exam_rooms;
drop policy if exists "Auth read room_seats" on public.room_seats;
drop policy if exists "Auth insert own room_seats" on public.room_seats;
drop policy if exists "Auth update own room_seats" on public.room_seats;
drop policy if exists "Auth delete own room_seats" on public.room_seats;
drop policy if exists "Auth read own player_profiles" on public.player_profiles;
drop policy if exists "Auth insert own player_profiles" on public.player_profiles;
drop policy if exists "Auth update own player_profiles" on public.player_profiles;

-- Authenticated policies bound to auth.uid()
create policy "Auth read exam_rooms"
  on public.exam_rooms for select to authenticated using (true);

create policy "Auth insert exam_rooms"
  on public.exam_rooms for insert to authenticated
  with check (max_seats = 6 and host_player_id = auth.uid()::text);

create policy "Auth delete own exam_rooms"
  on public.exam_rooms for delete to authenticated
  using (host_player_id = auth.uid()::text and code not in ('ROOM-01', 'ROOM-02'));

create policy "Auth read room_seats"
  on public.room_seats for select to authenticated using (true);

create policy "Auth insert own room_seats"
  on public.room_seats for insert to authenticated
  with check (seat_number between 1 and 6 and player_id = auth.uid()::text);

create policy "Auth update own room_seats"
  on public.room_seats for update to authenticated
  using (player_id = auth.uid()::text)
  with check (seat_number between 1 and 6 and player_id = auth.uid()::text);

create policy "Auth delete own room_seats"
  on public.room_seats for delete to authenticated
  using (player_id = auth.uid()::text);

create policy "Auth read own player_profiles"
  on public.player_profiles for select to authenticated
  using (player_id = auth.uid()::text);

create policy "Auth insert own player_profiles"
  on public.player_profiles for insert to authenticated
  with check (player_id = auth.uid()::text);

create policy "Auth update own player_profiles"
  on public.player_profiles for update to authenticated
  using (player_id = auth.uid()::text)
  with check (player_id = auth.uid()::text);

-- Atomic 6-seat claim using verified auth.uid()
create or replace function public.claim_room_seat(
  p_room_id uuid,
  p_seat_number integer,
  p_display_name text,
  p_shirt_color text default '#1D4ED8'
)
returns public.room_seats
language plpgsql
security definer
as $$
declare
  v_uid text := auth.uid()::text;
  v_existing_player text;
  v_claimed public.room_seats;
begin
  if v_uid is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  if p_seat_number < 1 or p_seat_number > 6 then
    raise exception 'Seat number must be between 1 and 6.';
  end if;

  perform 1 from public.exam_rooms where id = p_room_id for update;

  select player_id into v_existing_player
  from public.room_seats
  where room_id = p_room_id and seat_number = p_seat_number;

  if v_existing_player is not null and v_existing_player <> v_uid then
    raise exception 'SEAT_TAKEN';
  end if;

  insert into public.room_seats (
    room_id,
    seat_number,
    player_id,
    display_name,
    shirt_color,
    status
  )
  values (
    p_room_id,
    p_seat_number,
    v_uid,
    coalesce(nullif(trim(p_display_name), ''), 'Examinee'),
    coalesce(nullif(trim(p_shirt_color), ''), '#1D4ED8'),
    'taking'
  )
  on conflict (room_id, player_id) do update
  set
    seat_number = excluded.seat_number,
    display_name = excluded.display_name,
    shirt_color = excluded.shirt_color,
    status = 'taking'
  returning * into v_claimed;

  return v_claimed;
end;
$$;

revoke all on function public.claim_room_seat(uuid, integer, text, text) from public, anon;
grant execute on function public.claim_room_seat(uuid, integer, text, text) to authenticated;

-- Atomic Create + Instant Join as Host (Seat 1) using verified auth.uid()
create or replace function public.create_and_join_room(
  p_name text,
  p_level text,
  p_display_name text,
  p_shirt_color text default '#1D4ED8'
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_uid text := auth.uid()::text;
  v_recent_count integer;
  v_open_count integer;
  v_code text;
  v_room public.exam_rooms;
  v_seat public.room_seats;
begin
  if v_uid is null then
    raise exception 'UNAUTHENTICATED';
  end if;

  delete from public.exam_rooms r
  where r.code not in ('ROOM-01', 'ROOM-02')
    and r.created_at < now() - interval '2 minutes'
    and not exists (select 1 from public.room_seats s where s.room_id = r.id);

  select count(*) into v_recent_count
  from public.exam_rooms
  where host_player_id = v_uid
    and created_at > now() - interval '60 seconds';

  if v_recent_count > 0 then
    raise exception 'RATE_LIMITED';
  end if;

  if exists (
    select 1
    from public.exam_rooms r
    join public.room_seats s on s.room_id = r.id
    where r.host_player_id = v_uid
      and s.player_id = v_uid
  ) then
    raise exception 'ALREADY_HOSTING';
  end if;

  select count(*) into v_open_count
  from public.exam_rooms
  where status = 'open';

  if v_open_count >= 20 then
    raise exception 'ROOM_CAP_REACHED';
  end if;

  v_code := 'ROOM-' || floor(1000 + random() * 9000)::int::text;

  insert into public.exam_rooms (
    code,
    name,
    level,
    host_player_id,
    max_seats,
    status
  )
  values (
    v_code,
    coalesce(nullif(trim(p_name), ''), v_code || ' Hall'),
    case when p_level = 'subprofessional' then 'subprofessional' else 'professional' end,
    v_uid,
    6,
    'open'
  )
  returning * into v_room;

  insert into public.room_seats (
    room_id,
    seat_number,
    player_id,
    display_name,
    shirt_color,
    status
  )
  values (
    v_room.id,
    1,
    v_uid,
    coalesce(nullif(trim(p_display_name), ''), 'Examinee'),
    coalesce(nullif(trim(p_shirt_color), ''), '#1D4ED8'),
    'taking'
  )
  returning * into v_seat;

  return jsonb_build_object(
    'room', to_jsonb(v_room),
    'seat', to_jsonb(v_seat)
  );
end;
$$;

revoke all on function public.create_and_join_room(text, text, text, text) from public, anon;
grant execute on function public.create_and_join_room(text, text, text, text) to authenticated;

-- Automatically delete user-created rooms when last examinee leaves
create or replace function public.cleanup_empty_room_on_leave()
returns trigger
language plpgsql
security definer
as $$
begin
  if not exists (
    select 1 from public.room_seats where room_id = old.room_id
  ) then
    delete from public.exam_rooms
    where id = old.room_id
      and code not in ('ROOM-01', 'ROOM-02');
  end if;
  return old;
end;
$$;

drop trigger if exists trg_cleanup_empty_room on public.room_seats;
create trigger trg_cleanup_empty_room
  after delete on public.room_seats
  for each row
  execute function public.cleanup_empty_room_on_leave();

-- Enable Realtime updates
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'exam_rooms'
  ) then
    alter publication supabase_realtime add table public.exam_rooms;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'room_seats'
  ) then
    alter publication supabase_realtime add table public.room_seats;
  end if;
end $$;

-- Seed two starter 6-seat rooms
insert into public.exam_rooms (code, name, level, max_seats, status)
values
  ('ROOM-01', 'Professional Hall', 'professional', 6, 'open'),
  ('ROOM-02', 'Subprofessional Hall', 'subprofessional', 6, 'open')
on conflict (code) do update set name = excluded.name;

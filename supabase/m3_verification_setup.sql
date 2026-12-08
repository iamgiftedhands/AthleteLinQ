-- ============================================================
-- AthleteLinQ M3: coach approval, verification, rosters
-- Run ONCE in: Supabase -> SQL Editor -> New query
-- ============================================================

-- 1. APPROVAL FLAG ------------------------------------------
-- Coaches start unapproved. You and David approve real coaches
-- in Supabase -> Table Editor -> profiles -> tick is_approved.
alter table public.profiles
  add column if not exists is_approved boolean not null default false;

-- 2. ONLY APPROVED COACHES CAN VERIFY ------------------------
-- Replaces the old rule so an unapproved "coach" cannot hand out
-- badges. Enforced by the database, not just the app.
drop policy if exists "only coaches verify athletes" on public.verifications;

create policy "only approved coaches verify athletes"
  on public.verifications for insert with check (
    auth.uid() = coach_id
    and coach_id <> athlete_id
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'coach' and is_approved = true
    )
  );

-- 3. BADGE AUTOMATION ----------------------------------------
-- When a verification is recorded, the athlete moves to trust
-- level 2 automatically. Runs with elevated rights because a
-- coach cannot edit an athlete's row directly.
create or replace function public.bump_trust_level()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.athletes
     set trust_level = greatest(coalesce(trust_level, 1), 2)
   where profile_id = new.athlete_id;
  return new;
end;
$$;

drop trigger if exists on_verification_created on public.verifications;

create trigger on_verification_created
  after insert on public.verifications
  for each row execute function public.bump_trust_level();

-- 4. ACADEMY ROSTERS -----------------------------------------
-- Academies may only add an athlete to one roster at a time, so
-- a player cannot appear in two squads at once.
create unique index if not exists roster_one_academy_per_athlete
  on public.roster_members (athlete_id);

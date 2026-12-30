-- À exécuter dans Supabase > SQL Editor
create table if not exists public.responsables (
  user_id uuid primary key references auth.users on delete cascade
);
create table if not exists public.fiches (
  id text primary key,
  category text not null check (category in ('ouvrier', 'fidele')),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.responsables enable row level security;
alter table public.fiches enable row level security;

revoke all on public.responsables, public.fiches from anon, authenticated;
grant select on public.responsables to authenticated;
grant select, insert, update, delete on public.fiches to authenticated;

drop policy if exists "voir son propre accès" on public.responsables;
drop policy if exists "responsables uniquement" on public.fiches;
create policy "voir son propre accès" on public.responsables
  for select to authenticated using (user_id = (select auth.uid()));
create policy "responsables uniquement" on public.fiches
  for all to authenticated
  using (exists (select 1 from public.responsables r where r.user_id = (select auth.uid())))
  with check (exists (select 1 from public.responsables r where r.user_id = (select auth.uid())));

-- Listes lisibles dans le Table Editor
drop view if exists public.liste_fideles;
create view public.liste_fideles with (security_invoker = true) as
  select data->>'lastName' as nom, data->>'firstName' as prenom, data->>'phone' as telephone,
    data->>'profession' as profession, data->>'gender' as sexe, data->>'city' as localisation,
    data->>'emergencyContact' as urgence
  from public.fiches where category = 'fidele';
revoke all on public.liste_fideles from anon, authenticated;
grant select on public.liste_fideles to authenticated;
drop view if exists public.liste_ouvriers;
create view public.liste_ouvriers with (security_invoker = true) as
  select data->>'lastName' as nom, data->>'firstName' as prenom, data->>'phone' as telephone,
    data->>'profession' as profession, data->>'gender' as sexe, data->>'city' as localisation,
    data->>'emergencyContact' as urgence
  from public.fiches where category = 'ouvrier';
revoke all on public.liste_ouvriers from anon, authenticated;
grant select on public.liste_ouvriers to authenticated;

-- APRÈS avoir créé un compte (Authentication > Users), autorisez-le
-- en remplaçant l'adresse puis en exécutant ces deux lignes sans les tirets :
-- insert into public.responsables
--   select id from auth.users where email = 'responsable@exemple.com';

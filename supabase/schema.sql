-- À exécuter en entier dans Supabase > SQL Editor (peut être relancé sans risque)
create table if not exists public.responsables (
  user_id uuid primary key references auth.users on delete cascade
);
-- Une colonne par information du formulaire
create table if not exists public.registre (
  id text primary key,
  reference text not null,
  categorie text not null check (categorie in ('ouvrier', 'fidele')),
  nom text not null default '',
  prenom text not null default '',
  telephone text not null default '',
  profession text not null default '',
  sexe text not null default '',
  localisation text not null default '',
  urgence text not null default '',
  statut text not null default 'actif',
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);
alter table public.responsables enable row level security;
alter table public.registre enable row level security;

revoke all on public.responsables, public.registre from anon, authenticated;
grant usage on schema public to authenticated;
grant select on public.responsables to authenticated;
grant select, insert, update, delete on public.registre to authenticated;

drop policy if exists "voir son propre accès" on public.responsables;
create policy "voir son propre accès" on public.responsables
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "responsables du registre" on public.registre;
create policy "responsables du registre" on public.registre
  for all to authenticated
  using (exists (select 1 from public.responsables r where r.user_id = (select auth.uid())))
  with check (exists (select 1 from public.responsables r where r.user_id = (select auth.uid())));

-- Reprend les fiches de l'ancienne table « fiches », si elle existe
do $$ begin
  if to_regclass('public.fiches') is not null then
    insert into public.registre
    select id, coalesce(data->>'referenceCode', id), category,
      coalesce(data->>'lastName', ''), coalesce(data->>'firstName', ''), coalesce(data->>'phone', ''),
      coalesce(data->>'profession', ''), coalesce(data->>'gender', ''), coalesce(data->>'city', ''),
      coalesce(data->>'emergencyContact', ''), coalesce(data->>'status', 'actif'),
      coalesce((data->>'createdAt')::timestamptz, updated_at), updated_at
    from public.fiches
    on conflict (id) do nothing;
  end if;
end $$;

-- APRÈS avoir créé un compte (Authentication > Users), retirez les tirets,
-- mettez votre adresse et exécutez :
-- insert into public.responsables
--   select id from auth.users where email = 'votre@email.com' on conflict do nothing;

-- Les prises partagées avec ses amis (22/12/2026, mode test côté appli).
-- Fichiers : bucket privé « prises », chemin « <compte>/<id de la prise> ». Une prise n'est lue que par son auteur et ses amis.
-- Quotas : audio 30 min (3 h avec Médi+) ; vidéo réservée à Médi+ : 30 min en tout, 2 min par vidéo.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('prises', 'prises', false, 26214400, array['audio/*', 'video/*'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create table public.prises_partagees (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id       text not null check (id ~ '^[A-Za-z0-9_-]{1,80}$'),
  fiche_id text check (fiche_id is null or length(fiche_id) <= 200),
  partie   int check (partie is null or partie between 0 and 60),
  nom      text not null default '' check (length(nom) <= 80),
  titre    text not null default '' check (length(titre) <= 200),
  genre    text not null check (genre in ('audio', 'video')),
  duree    real not null check (duree > 0 and duree <= 1800),
  debut    real not null default 0 check (debut >= 0),
  fin      real not null default 0 check (fin >= 0),
  octets   bigint not null default 0,
  cree_le  timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.prises_partagees enable row level security;
revoke all on public.prises_partagees from anon, authenticated;

-- Médi+ : la liste des abonnés (remplie plus tard par la facturation), et un réglage de test qui ouvre la vidéo à tous
create table if not exists private.medi_plus (user_id uuid primary key references auth.users (id) on delete cascade, depuis timestamptz not null default now());
create function private.est_plus(u uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from private.medi_plus where user_id = u) $$;
create function private.peut_video(u uuid) returns boolean language sql stable set search_path = '' as $$
  select private.est_plus(u) or exists (select 1 from public.reglages_publics where cle = 'video_test' and valeur = 'oui') $$;
create function private.prise_chemin(u uuid, i text) returns text language sql immutable set search_path = '' as $$ select u::text || '/' || i $$;

-- l'état de mon partage : mes limites et mes prises en ligne
create function public.prises_miennes() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi();
begin
  return jsonb_build_object(
    'max_audio', case when private.est_plus(moi) then 10800 else 1800 end,
    'max_video', case when private.peut_video(moi) then 1800 else 0 end,
    'max_video_prise', 120,
    'prises', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'fiche', fiche_id, 'partie', partie, 'nom', nom, 'titre', titre, 'genre', genre, 'duree', duree, 'debut', debut, 'fin', fin) order by cree_le desc)
      from public.prises_partagees where user_id = moi), '[]'::jsonb));
end $$;

-- mettre une prise en ligne (le fichier doit déjà être dans le bucket) ou changer ses informations
create function public.prise_partager(p_id text, p_fiche text, p_partie int, p_nom text, p_titre text, p_genre text, p_duree real, p_debut real, p_fin real) returns text
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); taille bigint; pris real; deja boolean;
begin
  if not exists (select 1 from public.profils where id = moi) then raise exception 'pas_de_pseudo'; end if;
  if p_genre not in ('audio', 'video') or p_duree is null or p_duree <= 0 then raise exception 'prise_forme'; end if;
  select (metadata ->> 'size')::bigint into taille from storage.objects where bucket_id = 'prises' and name = private.prise_chemin(moi, p_id);
  if taille is null then raise exception 'prise_absente'; end if;
  select exists (select 1 from public.prises_partagees where user_id = moi and id = p_id) into deja;
  select coalesce(sum(duree), 0) into pris from public.prises_partagees where user_id = moi and genre = p_genre and id <> p_id;
  if p_genre = 'video' then
    if not private.peut_video(moi) then raise exception 'video_plus'; end if;
    if p_duree > 121 then raise exception 'video_longue'; end if;
    if pris + p_duree > 1800 then raise exception 'quota_plein'; end if;
  else
    if taille > 12582912 then raise exception 'prise_lourde'; end if;
    if pris + p_duree > (case when private.est_plus(moi) then 10800 else 1800 end) then raise exception 'quota_plein'; end if;
  end if;
  if not deja and (select count(*) from public.prises_partagees where user_id = moi) >= 150 then raise exception 'trop_de_prises'; end if;
  insert into public.prises_partagees (user_id, id, fiche_id, partie, nom, titre, genre, duree, debut, fin, octets)
  values (moi, p_id, nullif(p_fiche, ''), p_partie, left(coalesce(p_nom, ''), 80), left(coalesce(p_titre, ''), 200), p_genre, p_duree, greatest(coalesce(p_debut, 0), 0), greatest(coalesce(p_fin, 0), 0), taille)
  on conflict (user_id, id) do update set fiche_id = excluded.fiche_id, partie = excluded.partie, nom = excluded.nom, titre = excluded.titre, duree = excluded.duree, debut = excluded.debut, fin = excluded.fin, octets = excluded.octets;
  return 'ami';
end $$;

create function public.prise_retirer(p_id text) returns boolean language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi();
begin delete from public.prises_partagees where user_id = moi and id = p_id; return true; end $$;

-- les prises de quelqu'un : seulement pour ses amis (et pour lui), jamais si l'un a bloqué l'autre
create function public.prises_de(p_pseudo text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi(); lui uuid;
begin
  select id into lui from public.profils where pseudo = lower(p_pseudo);
  if lui is null or private.bloque(moi, lui) or not (lui = moi or private.sont_amis(moi, lui)) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'chemin', private.prise_chemin(user_id, id), 'fiche', fiche_id, 'partie', partie, 'nom', nom, 'titre', titre, 'genre', genre, 'duree', duree, 'debut', debut, 'fin', fin, 'le', (extract(epoch from cree_le) * 1000)::bigint) order by cree_le desc)
    from public.prises_partagees where user_id = lui), '[]'::jsonb);
end $$;

-- le droit de lire un fichier : il est à moi, ou c'est une prise en ligne d'un ami
create function public.prise_lisible(p_chemin text) returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    split_part(p_chemin, '/', 1) = auth.uid()::text
    or exists (select 1 from public.prises_partagees p where private.prise_chemin(p.user_id, p.id) = p_chemin
      and private.sont_amis(auth.uid(), p.user_id) and not private.bloque(auth.uid(), p.user_id))) $$;

drop policy if exists "prises : lire" on storage.objects;
drop policy if exists "prises : deposer" on storage.objects;
drop policy if exists "prises : remplacer" on storage.objects;
drop policy if exists "prises : retirer" on storage.objects;
create policy "prises : lire" on storage.objects for select to authenticated using (bucket_id = 'prises' and public.prise_lisible(name));
create policy "prises : deposer" on storage.objects for insert to authenticated with check (bucket_id = 'prises' and (storage.foldername(name))[1] = (select auth.uid())::text and name ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{1,80}$');
create policy "prises : remplacer" on storage.objects for update to authenticated using (bucket_id = 'prises' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "prises : retirer" on storage.objects for delete to authenticated using (bucket_id = 'prises' and (storage.foldername(name))[1] = (select auth.uid())::text);

do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('prises_miennes', 'prise_partager', 'prise_retirer', 'prises_de', 'prise_lisible')
  loop execute format('revoke execute on function %s from public, anon', f); execute format('grant execute on function %s to authenticated', f); end loop;
end $$;

-- période de test : la vidéo est ouverte à tous les comptes (à retirer quand Médi+ existe : delete from reglages_publics where cle = 'video_test')
insert into public.reglages_publics (cle, valeur) values ('video_test', 'oui') on conflict (cle) do update set valeur = excluded.valeur;

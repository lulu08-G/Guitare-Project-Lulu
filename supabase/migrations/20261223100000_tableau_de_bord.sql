-- Le tableau de bord de Lucas (23/12/2026, page tableau.html) : lecture réservée à private.admins.
-- private.tableau(jours) fait le travail (aussi lisible par l'API de gestion) ; public.tableau_bord(jours) vérifie l'admin.
-- Et la modération qui tient : ce qui est retiré ne revient pas à la synchro suivante du téléphone (private.retires).

create table private.retires (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  genre text not null check (genre in ('fiche', 'prise', 'tout')),
  objet text not null default '',
  titre text not null default '',
  le timestamptz not null default now(),
  unique (user_id, genre, objet)
);

create function private.refuse_retire() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from private.retires r where r.user_id = new.user_id and (r.genre = 'tout' or (r.genre = tg_argv[0] and r.objet = new.id))) then
    raise exception 'retiree';
  end if;
  return new;
end $$;
create trigger refuse_retire before insert or update on public.fiches_partagees for each row execute function private.refuse_retire('fiche');
create trigger refuse_retire before insert or update on public.prises_partagees for each row execute function private.refuse_retire('prise');

-- ── les signalements, avec ce qu'il faut pour décider ──
create function public.signalements_a_traiter() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'interdit' using errcode = '42501'; end if;
  return jsonb_build_object(
    'liste', coalesce((select jsonb_agg(to_jsonb(t) order by t.le) from (
      select s.id, s.fiche, s.raison, s.detail, s.le, p.pseudo, p.bio,
        (select count(distinct x.par) from private.signalements x where x.cible = s.cible and x.fiche is not distinct from s.fiche and x.traite is null) as par_combien,
        (select jsonb_build_object('titre', f.titre, 'artiste', f.artiste, 'vis', f.vis, 'accords', f.accords,
            'note', left(coalesce(f.contenu ->> 'notes', f.contenu ->> 'note', ''), 1000),
            'parties', (select jsonb_agg(jsonb_build_object('nom', left(coalesce(x ->> 'name', ''), 80), 'note', left(coalesce(x ->> 'note', ''), 600), 'paroles', left(coalesce(x ->> 'lyrics', ''), 600)))
              from jsonb_array_elements(case when jsonb_typeof(f.contenu -> 'parts') = 'array' then f.contenu -> 'parts' else '[]'::jsonb end) x))
          from public.fiches_partagees f where f.user_id = s.cible and f.id = s.fiche) as fiche_vue,
        (select jsonb_build_object('nom', r.nom, 'titre', r.titre, 'genre', r.genre, 'duree', r.duree)
          from public.prises_partagees r where r.user_id = s.cible and s.fiche = 'prise:' || r.id) as prise_vue,
        (select count(*) from public.fiches_partagees f where f.user_id = s.cible) as nb_fiches,
        (select count(*) from public.prises_partagees r where r.user_id = s.cible) as nb_prises
      from (select distinct on (cible, fiche) * from private.signalements where traite is null order by cible, fiche, le) s
      left join public.profils p on p.id = s.cible) t), '[]'::jsonb),
    'retires', coalesce((select jsonb_agg(to_jsonb(t) order by t.le desc) from (
      select r.id, r.genre, r.titre, r.le, p.pseudo from private.retires r left join public.profils p on p.id = r.user_id order by r.le desc limit 50) t), '[]'::jsonb));
end $$;

-- p_retirer : la fiche ou la prise signalée ; sans fiche (un profil), tout ce que la personne partage. Vaut pour tous les signalements de la même chose.
create or replace function public.signalement_traiter(p_id bigint, p_retirer boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare s private.signalements; g text; o text; t text;
begin
  if not public.est_admin() then raise exception 'interdit' using errcode = '42501'; end if;
  select * into s from private.signalements where id = p_id;
  if s.id is null then return false; end if;
  if p_retirer then
    if s.fiche is null then g := 'tout'; o := ''; t := 'Tout ce que la personne partage';
      delete from public.fiches_partagees where user_id = s.cible;
      delete from public.prises_partagees where user_id = s.cible;
    elsif s.fiche like 'prise:%' then g := 'prise'; o := substr(s.fiche, 7);
      select coalesce(nullif(r.nom, ''), r.titre) into t from public.prises_partagees r where r.user_id = s.cible and r.id = o;
      delete from public.prises_partagees where user_id = s.cible and id = o;
    else g := 'fiche'; o := s.fiche;
      select f.titre into t from public.fiches_partagees f where f.user_id = s.cible and f.id = o;
      delete from public.fiches_partagees where user_id = s.cible and id = o;
      delete from public.prises_partagees where user_id = s.cible and fiche_id = o and partie is not null;   -- le rythme enregistré qui allait avec
    end if;
    insert into private.retires (user_id, genre, objet, titre) values (s.cible, g, o, left(coalesce(t, ''), 200)) on conflict do nothing;
  end if;
  update private.signalements set traite = now() where cible = s.cible and fiche is not distinct from s.fiche and traite is null;
  return true;
end $$;

-- se raviser : la personne peut de nouveau la partager (elle ne revient pas toute seule)
create function public.retire_annuler(p_id bigint) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'interdit' using errcode = '42501'; end if;
  delete from private.retires where id = p_id;
  return found;
end $$;

-- ── les chiffres ──
create function private.tableau(p_jours int) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare nj int := least(greatest(coalesce(p_jours, 30), 1), 365);
  auj date := (now() at time zone 'Europe/Paris')::date;
  d0 date := auj - (nj - 1);
  t0 timestamptz := d0::timestamp at time zone 'Europe/Paris';
  t1 timestamptz := (d0 - nj)::timestamp at time zone 'Europe/Paris';
begin
  return (
  with m as materialized (
    select nom, coalesce(detail, '') as detail, version, regexp_replace(coalesce(appareil, ''), ' test$', '') as appareil, j, n, quand,
      (quand at time zone 'Europe/Paris')::date as jour, quand >= t0 as ici
    from public.mesures where quand >= t1 and coalesce(appareil, '') not like '% test'),
  mj as (select jour, count(*) filter (where nom = 'ouverture') o, count(*) filter (where nom = 'fiche_gardee' and detail = 'neuve') f,
      count(*) filter (where nom = 'fiche_ajoutee') a, count(*) filter (where nom = 'prise') p from m where ici group by 1),
  cj as (select (created_at at time zone 'Europe/Paris')::date jour, count(*) c from auth.users where created_at >= t0 group by 1),
  actifs as (select user_id, max(serveur_le) vu, count(*) filter (where genre = 'fiche' and not supprime) nf from public.carnet group by 1)
  select jsonb_build_object(
    'jours', nj, 'du', d0, 'au', auj, 'fait', now(),
    'depuis', (select min(quand) from public.mesures),
    'test', (select count(*) from public.mesures where quand >= t0 and appareil like '% test'),
    'serie', (select jsonb_agg(jsonb_build_object('j', d::date, 'o', coalesce(mj.o, 0), 'f', coalesce(mj.f, 0), 'a', coalesce(mj.a, 0), 'p', coalesce(mj.p, 0), 'c', coalesce(cj.c, 0)) order by d)
      from generate_series(d0::timestamp, auj::timestamp, interval '1 day') d left join mj on mj.jour = d::date left join cj on cj.jour = d::date),
    'noms', (select jsonb_object_agg(nom, jsonb_build_array(x, y)) from (select nom, count(*) filter (where ici) x, count(*) filter (where not ici) y from m group by 1) t),
    'details', (select jsonb_agg(jsonb_build_array(nom, detail, c) order by c desc) from (select nom, detail, count(*) c from m where ici and detail <> '' and nom not like 'medi\_%' group by 1, 2 order by 3 desc limit 300) t),
    'neuves', (select jsonb_build_array(count(*) filter (where ici), count(*) filter (where not ici)) from m where nom = 'fiche_gardee' and detail = 'neuve'),
    'age', (select jsonb_agg(jsonb_build_array(k, c) order by k) from (select case when j is null then 9 when j = 0 then 0 when j < 7 then 1 when j < 30 then 2 else 3 end k, count(*) c from m where ici and nom = 'ouverture' group by 1) t),
    'taille', (select jsonb_agg(jsonb_build_array(k, c) order by k) from (select case when n is null then 9 when n = 0 then 0 when n < 5 then 1 when n < 10 then 2 when n < 20 then 3 else 4 end k, count(*) c from m where ici and nom = 'ouverture' group by 1) t),
    'appareils', (select jsonb_agg(jsonb_build_array(appareil, c) order by c desc) from (select appareil, count(*) c from m where ici and nom = 'ouverture' group by 1) t),
    'version', (select version from public.mesures where version is not null and quand > now() - interval '60 days' group by version order by min(quand) desc limit 1),
    'comptes', (select jsonb_build_object('total', count(*), 'nouveaux', count(*) filter (where created_at >= t0), 'avant', count(*) filter (where created_at >= t1 and created_at < t0),
        'google', count(*) filter (where raw_app_meta_data -> 'providers' ? 'google'),
        'actifs7', count(*) filter (where greatest(a.vu, last_sign_in_at) > now() - interval '7 days'), 'actifs30', count(*) filter (where greatest(a.vu, last_sign_in_at) > now() - interval '30 days'),
        'dix', count(*) filter (where a.nf >= 10), 'pseudos', (select count(*) from public.profils)) from auth.users u left join actifs a on a.user_id = u.id),
    'commu', jsonb_build_object('pub', (select count(*) from public.fiches_partagees where vis = 'pub'), 'ami', (select count(*) from public.fiches_partagees where vis = 'ami'),
        'amities', (select count(*) from public.amis where etat = 'ami'), 'blocages', (select count(*) from public.blocages),
        'audio', (select jsonb_build_array(count(*), coalesce(round(sum(duree) / 60), 0)) from public.prises_partagees where genre = 'audio'),
        'video', (select jsonb_build_array(count(*), coalesce(round(sum(duree) / 60), 0)) from public.prises_partagees where genre = 'video')),
    'place', jsonb_build_object('base', pg_catalog.pg_database_size(pg_catalog.current_database()), 'fichiers', (select coalesce(sum((metadata ->> 'size')::bigint), 0) from storage.objects)),
    'plus', (select count(*) from private.medi_plus),
    'signalements', (select count(*) from private.signalements where traite is null),
    'erreurs', (select jsonb_agg(to_jsonb(t) order by t.dernier desc) from (
      select message, sum(fois) fois, min(quand) premier, max(quand) dernier, array_agg(distinct coalesce(version, '?')) versions, array_agg(distinct coalesce(ou, '?')) ou,
        array_agg(distinct coalesce(appareil, '?')) appareils, (array_agg(pile order by quand desc))[1] pile
      from public.erreurs where quand >= t0 and coalesce(appareil, '') not like '% test' group by message order by max(quand) desc limit 60) t)));
end $$;

create function public.tableau_bord(p_jours int) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'interdit' using errcode = '42501'; end if;
  return private.tableau(p_jours);
end $$;

revoke all on private.retires from public, anon, authenticated;
revoke execute on function private.tableau(int), private.refuse_retire() from public, anon, authenticated;
revoke execute on function public.tableau_bord(int), public.signalements_a_traiter(), public.signalement_traiter(bigint, boolean), public.retire_annuler(bigint) from public, anon;
grant execute on function public.tableau_bord(int), public.signalements_a_traiter(), public.signalement_traiter(bigint, boolean), public.retire_annuler(bigint) to authenticated;

-- Médi+ sur le compte (23/12/2026). private.medi_plus dit qui l'a ; l'appli lit plus_moi() et garde la réponse sur le téléphone.
-- PÉRIODE DE TEST : plus_test() donne Médi+ sans payer tant que reglages_publics.achats_test = 'oui'.
-- AVANT LE PLAY STORE : delete from public.reglages_publics where cle = 'achats_test'; delete from private.medi_plus where source = 'test';
-- puis seule la vraie facturation (vérifiée par le serveur) écrit dans cette table, avec source = 'play'.

alter table private.medi_plus
  add column form text not null default 'vie' check (form in ('mois', 'an', 'vie')),
  add column essai boolean not null default false,
  add column fin timestamptz,                    -- null : à vie
  add column source text not null default 'play' check (source in ('play', 'test', 'cadeau'));
revoke all on private.medi_plus from public, anon, authenticated;

create or replace function private.est_plus(u uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from private.medi_plus where user_id = u and (fin is null or fin > now())) $$;

create function private.achats_test() returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.reglages_publics where cle = 'achats_test' and valeur = 'oui') $$;

create function public.plus_moi() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi();
begin
  return (select jsonb_build_object('form', form, 'essai', essai, 'fin', (extract(epoch from fin) * 1000)::bigint, 'source', source, 'on', fin is null or fin > now())
    from private.medi_plus where user_id = moi);
end $$;

-- p_form : mois, an (7 jours d'essai) ou vie ; null : rendre
create function public.plus_test(p_form text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi();
begin
  if not private.achats_test() then raise exception 'achats_fermes'; end if;
  if p_form is null then delete from private.medi_plus where user_id = moi and source = 'test'; return null; end if;
  if p_form not in ('mois', 'an', 'vie') then raise exception 'form'; end if;
  insert into private.medi_plus as m (user_id, form, essai, fin, source) values (moi, p_form, p_form <> 'vie', case when p_form = 'vie' then null else now() + interval '7 days' end, 'test')
  on conflict (user_id) do update set form = excluded.form, essai = excluded.essai, fin = excluded.fin where m.source = 'test';
  return public.plus_moi();
end $$;

revoke execute on function private.achats_test(), private.est_plus(uuid) from public, anon, authenticated;
revoke execute on function public.plus_moi(), public.plus_test(text) from public, anon;
grant execute on function public.plus_moi(), public.plus_test(text) to authenticated;

insert into public.reglages_publics (cle, valeur) values ('achats_test', 'oui') on conflict (cle) do update set valeur = excluded.valeur;
-- la vidéo entre amis est maintenant réservée à Médi+ (avant : ouverte à tous pour les tests)
delete from public.reglages_publics where cle = 'video_test';

-- Médi+ fini : ses amis ne voient plus ses vidéos (le téléphone les repasse en privé à la prochaine ouverture)
create or replace function public.prise_lisible(p_chemin text) returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    split_part(p_chemin, '/', 1) = auth.uid()::text
    or exists (select 1 from public.prises_partagees p where private.prise_chemin(p.user_id, p.id) = p_chemin and (p.genre = 'audio' or private.peut_video(p.user_id))
      and private.sont_amis(auth.uid(), p.user_id) and not private.bloque(auth.uid(), p.user_id))) $$;
create or replace function public.prises_de(p_pseudo text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi(); lui uuid;
begin
  select id into lui from public.profils where pseudo = lower(p_pseudo);
  if lui is null or private.bloque(moi, lui) or not (lui = moi or private.sont_amis(moi, lui)) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'chemin', private.prise_chemin(user_id, id), 'fiche', fiche_id, 'partie', partie, 'nom', nom, 'titre', titre, 'genre', genre, 'duree', duree, 'debut', debut, 'fin', fin, 'le', (extract(epoch from cree_le) * 1000)::bigint) order by cree_le desc)
    from public.prises_partagees where user_id = lui and (genre = 'audio' or private.peut_video(lui))), '[]'::jsonb);
end $$;

-- le tableau de bord : qui a Médi+
alter function private.tableau(int) rename to tableau_base;
create function private.tableau(p_jours int) returns jsonb language sql stable security definer set search_path = '' as $$
  select private.tableau_base(p_jours) || jsonb_build_object('plus', (select jsonb_build_object(
    'essai', count(*) filter (where essai and fin > now() and source = 'play'), 'mois', count(*) filter (where form = 'mois' and not essai and fin > now() and source = 'play'),
    'an', count(*) filter (where form = 'an' and not essai and fin > now() and source = 'play'), 'vie', count(*) filter (where form = 'vie' and source = 'play'),
    'finis', count(*) filter (where fin <= now() and source = 'play'), 'test', count(*) filter (where source = 'test' and (fin is null or fin > now())), 'cadeau', count(*) filter (where source = 'cadeau')) from private.medi_plus)) $$;
revoke execute on function private.tableau(int), private.tableau_base(int) from public, anon, authenticated;

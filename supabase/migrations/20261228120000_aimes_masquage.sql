-- Contre les trolls (28/12/2026, oui de Lucas) : de vrais J'aime sur les fiches partagées, et le masquage des fiches signalées.
-- 1. public.aimes : un J'aime par compte et par fiche, jamais sur les siennes ; Découvrir trie par amis, puis J'aime, puis date.
-- 2. Une fiche signalée disparaît tout de suite pour qui l'a signalée, et pour tout le monde (sauf son auteur) dès que
--    3 comptes différents l'ont signalée, jusqu'à la décision de Lucas dans tableau.html (« Laisser » la remet, « Retirer » l'enlève).

create table public.aimes (
  qui    uuid not null references auth.users (id) on delete cascade,
  auteur uuid not null,
  fiche  text not null,
  le     timestamptz not null default now(),
  primary key (auteur, fiche, qui),
  foreign key (auteur, fiche) references public.fiches_partagees (user_id, id) on delete cascade,
  check (qui <> auteur)
);
create index aimes_qui_idx on public.aimes (qui, le);
alter table public.aimes enable row level security;
create policy aimes_moi on public.aimes for select to authenticated using (qui = (select auth.uid()));
revoke all on public.aimes from anon;
revoke insert, update, delete, truncate on public.aimes from authenticated;

create index signalements_cible_idx on private.signalements (cible, fiche);
create index signalements_par_idx on private.signalements (par);

-- ── cette fiche se montre-t-elle à « moi » ? (en plus de Privée / Amis / Publique et des blocages) ──
create function private.montree(moi uuid, auteur uuid, p_fiche text) returns boolean language sql stable set search_path = '' as $$
  select moi = auteur or not (
    exists (select 1 from private.signalements s where s.cible = auteur and s.fiche = p_fiche and s.par = moi)
    or (select count(distinct s.par) from private.signalements s where s.cible = auteur and s.fiche = p_fiche and s.traite is null) >= 3) $$;

create or replace function private.carte(moi uuid, p public.profils) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('pseudo', p.pseudo, 'bio', p.bio, 'medi', p.medi, 'lien', private.lien(moi, p.id),
    'nf', (select count(*) from public.fiches_partagees f where f.user_id = p.id and (f.vis = 'pub' or moi = p.id or private.sont_amis(moi, p.id)) and private.montree(moi, p.id, f.id)),
    'na', (select count(*) from public.amis where etat = 'ami' and (de = p.id or a = p.id))) $$;

create or replace function public.profil_moi() returns jsonb language sql stable security definer set search_path = '' as $$
  select private.carte(p.id, p) || jsonb_build_object('badges', p.badges,
    'fiches', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'vis', f.vis,
      'nj', (select count(*) from public.aimes a where a.auteur = f.user_id and a.fiche = f.id))) from public.fiches_partagees f where f.user_id = p.id), '[]'::jsonb))
  from public.profils p where p.id = auth.uid() $$;

create or replace function public.profil_voir(p_pseudo text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi(); p public.profils; ami boolean;
begin
  select * into p from public.profils where pseudo = lower(p_pseudo);
  if p.id is null or private.bloque(moi, p.id) then return null; end if;
  ami := moi = p.id or private.sont_amis(moi, p.id);
  return private.carte(moi, p) || jsonb_build_object('badges', p.badges,
    'fiches', coalesce((select jsonb_agg(private.fiche_carte(f) order by f.maj desc) from public.fiches_partagees f
      where f.user_id = p.id and (f.vis = 'pub' or ami) and private.montree(moi, p.id, f.id)), '[]'::jsonb),
    'cachees', (select count(*) from public.fiches_partagees f where f.user_id = p.id and f.vis = 'ami' and not ami));
end $$;

create or replace function public.fiche_voir(p_pseudo text, p_id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi(); p public.profils;
begin
  select * into p from public.profils where pseudo = lower(p_pseudo);
  if p.id is null or private.bloque(moi, p.id) then return null; end if;
  return (select f.contenu || jsonb_build_object('_nj', (select count(*) from public.aimes a where a.auteur = p.id and a.fiche = f.id),
      '_aime', exists (select 1 from public.aimes a where a.auteur = p.id and a.fiche = f.id and a.qui = moi)) from public.fiches_partagees f where f.user_id = p.id and f.id = p_id
    and (f.vis = 'pub' or moi = p.id or private.sont_amis(moi, p.id)) and private.montree(moi, p.id, f.id));
end $$;

create or replace function public.amis_liste() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi();
begin
  return coalesce((select jsonb_agg(private.carte(moi, p) || jsonb_build_object('le', l.le, 'der',
      case when l.etat = 'ami' then (select private.fiche_carte(f) from public.fiches_partagees f where f.user_id = p.id and private.montree(moi, p.id, f.id) order by f.maj desc limit 1) end)
      order by l.le desc)
    from public.amis l join public.profils p on p.id = case when l.de = moi then l.a else l.de end
    where (l.de = moi or l.a = moi) and not private.bloque(moi, p.id)), '[]'::jsonb);
end $$;

-- ── les versions publiques d'un morceau : mes amis d'abord, puis les plus aimées, puis les plus récentes ──
create or replace function public.fiches_du_morceau(p_cle text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi();
begin
  return coalesce((select jsonb_agg(x order by ami desc, nj desc, maj desc) from (
    select private.fiche_carte(f) || jsonb_build_object('pseudo', p.pseudo, 'medi', p.medi, 'nj', j.nj, 'aime', j.aime) as x, a.ami, j.nj, f.maj
    from public.fiches_partagees f join public.profils p on p.id = f.user_id
    cross join lateral (select private.sont_amis(moi, f.user_id) as ami) a
    cross join lateral (select count(*) as nj, coalesce(bool_or(q.qui = moi), false) as aime from public.aimes q where q.auteur = f.user_id and q.fiche = f.id) j
    where f.vis = 'pub' and f.cle = p_cle and f.cle <> '' and f.user_id <> moi and not private.bloque(moi, f.user_id) and private.montree(moi, f.user_id, f.id)
    order by a.ami desc, j.nj desc, f.maj desc limit 50) t), '[]'::jsonb);
end $$;

-- ── aimer / ne plus aimer : rend {nj, aime}, ou null si la fiche n'est plus visible ──
create function public.fiche_aimer(p_pseudo text, p_id text, p_oui boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); autre uuid;
begin
  select p.id into autre from public.profils p join public.fiches_partagees f on f.user_id = p.id and f.id = p_id
    where p.pseudo = lower(p_pseudo) and (f.vis = 'pub' or private.sont_amis(moi, p.id)) and not private.bloque(moi, p.id) and private.montree(moi, p.id, f.id);
  if autre is null or autre = moi then return null; end if;
  if p_oui then
    if (select count(*) from public.aimes where qui = moi and le > now() - interval '1 day') >= 300 then raise exception 'trop_de_jaime'; end if;
    insert into public.aimes (qui, auteur, fiche) values (moi, autre, p_id) on conflict do nothing;
  else delete from public.aimes where qui = moi and auteur = autre and fiche = p_id; end if;
  return (select jsonb_build_object('nj', count(*), 'aime', coalesce(bool_or(a.qui = moi), false)) from public.aimes a where a.auteur = autre and a.fiche = p_id);
end $$;

-- ── signaler : le même compte ne compte qu'une fois, et ne relance pas une fiche que Lucas a laissée si elle n'a pas changé depuis ──
create or replace function public.signaler(p_pseudo text, p_fiche text, p_raison text, p_detail text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); autre uuid; o text := nullif(left(p_fiche, 200), '');
begin
  select id into autre from public.profils where pseudo = lower(p_pseudo);
  if autre is null or autre = moi then return false; end if;
  if exists (select 1 from private.signalements s where s.par = moi and s.cible = autre and s.fiche is not distinct from o
      and (s.traite is null or (o is not null and s.traite > coalesce((select f.maj from public.fiches_partagees f where f.user_id = autre and f.id = o), '-infinity'::timestamptz)))) then return true; end if;
  if (select count(*) from private.signalements where par = moi and le > now() - interval '1 day') >= 20 then return false; end if;
  insert into private.signalements (par, cible, fiche, raison, detail) values (moi, autre, o, p_raison, left(coalesce(p_detail, ''), 500));
  return true;
end $$;

revoke execute on function public.fiche_aimer(text, text, boolean) from public, anon;
grant execute on function public.fiche_aimer(text, text, boolean) to authenticated;
revoke execute on function private.montree(uuid, uuid, text) from public;

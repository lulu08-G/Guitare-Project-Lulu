-- Amis, profils publics, fiches partagées, bloquer et signaler (22/12, choix de Lucas).
-- Règle : aucune table n'est lisible directement par un autre que son propriétaire ; tout ce qui se lit « chez les autres »
-- passe par les fonctions ci-dessous, qui appliquent : amis, Privée / Amis / Publique, et les blocages (dans les deux sens).
-- Les prises audio / vidéo ne sont pas concernées : une fiche partagée est envoyée sans ses prises.
-- Compte supprimé : tout part avec lui (on delete cascade).

create table public.profils (
  id      uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  pseudo  text not null check (pseudo ~ '^[a-z0-9._]{3,20}$'),
  bio     text not null default '' check (length(bio) <= 120),
  medi    jsonb check (medi is null or octet_length(medi::text) < 4000),
  badges  jsonb not null default '[]'::jsonb check (octet_length(badges::text) < 1000),
  cree_le timestamptz not null default now()
);
create unique index profils_pseudo_idx on public.profils (pseudo);
alter table public.profils enable row level security;
create policy profils_moi on public.profils for select to authenticated using (id = (select auth.uid()));

-- une ligne par lien : « de » a demandé « a » ; etat 'demande' puis 'ami'
create table public.amis (
  de   uuid not null references public.profils (id) on delete cascade,
  a    uuid not null references public.profils (id) on delete cascade,
  etat text not null default 'demande' check (etat in ('demande', 'ami')),
  le   timestamptz not null default now(),
  primary key (de, a),
  check (de <> a)
);
create index amis_a_idx on public.amis (a);
alter table public.amis enable row level security;
create policy amis_moi on public.amis for select to authenticated using (de = (select auth.uid()) or a = (select auth.uid()));

create table public.blocages (
  qui   uuid not null references auth.users (id) on delete cascade,
  cible uuid not null references auth.users (id) on delete cascade,
  le    timestamptz not null default now(),
  primary key (qui, cible)
);
create index blocages_cible_idx on public.blocages (cible);
alter table public.blocages enable row level security;
create policy blocages_moi on public.blocages for select to authenticated using (qui = (select auth.uid()));

-- la copie partagée d'une fiche (sans ses prises) ; vis = 'ami' ou 'pub' (une fiche privée n'a pas de ligne)
create table public.fiches_partagees (
  user_id uuid not null default auth.uid() references public.profils (id) on delete cascade,
  id      text not null check (length(id) between 1 and 200),
  vis     text not null check (vis in ('ami', 'pub')),
  titre   text not null default '' check (length(titre) <= 200),
  artiste text not null default '' check (length(artiste) <= 200),
  cle     text not null default '' check (length(cle) <= 400),
  accords jsonb not null default '[]'::jsonb,
  contenu jsonb not null,
  maj     timestamptz not null default now(),
  primary key (user_id, id),
  constraint fiches_partagees_taille check (octet_length(contenu::text) < 400000 and octet_length(accords::text) < 2000)
);
create index fiches_partagees_cle_idx on public.fiches_partagees (cle) where vis = 'pub';
alter table public.fiches_partagees enable row level security;
create policy fiches_partagees_moi on public.fiches_partagees for select to authenticated using (user_id = (select auth.uid()));

create schema if not exists private;
create table private.signalements (
  id     bigint generated always as identity primary key,
  par    uuid references auth.users (id) on delete set null,
  cible  uuid references auth.users (id) on delete cascade,
  fiche  text,
  raison text not null check (raison in ('droits', 'contenu', 'personne', 'autre')),
  detail text not null default '' check (length(detail) <= 500),
  le     timestamptz not null default now(),
  traite timestamptz
);

-- ── outils internes ──
create function private.moi() returns uuid language plpgsql stable set search_path = '' as $$
begin if auth.uid() is null then raise exception 'pas_connecte'; end if; return auth.uid(); end $$;

create function private.sont_amis(x uuid, y uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.amis where etat = 'ami' and ((de = x and a = y) or (de = y and a = x))) $$;

create function private.bloque(x uuid, y uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.blocages where (qui = x and cible = y) or (qui = y and cible = x)) $$;

-- le lien entre moi et quelqu'un : 'moi', 'ami', 'envoyee' (j'ai demandé), 'recue' (on me demande), ''
create function private.lien(moi uuid, autre uuid) returns text language sql stable set search_path = '' as $$
  select case when moi = autre then 'moi' else coalesce((
    select case when etat = 'ami' then 'ami' when de = moi then 'envoyee' else 'recue' end
    from public.amis where (de = moi and a = autre) or (de = autre and a = moi) limit 1), '') end $$;

create function private.carte(moi uuid, p public.profils) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('pseudo', p.pseudo, 'bio', p.bio, 'medi', p.medi, 'lien', private.lien(moi, p.id),
    'nf', (select count(*) from public.fiches_partagees f where f.user_id = p.id and (f.vis = 'pub' or moi = p.id or private.sont_amis(moi, p.id))),
    'na', (select count(*) from public.amis where etat = 'ami' and (de = p.id or a = p.id))) $$;

create function private.fiche_carte(f public.fiches_partagees) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', f.id, 'titre', f.titre, 'artiste', f.artiste, 'accords', f.accords, 'vis', f.vis, 'maj', f.maj) $$;

-- ── mon profil ──
create function public.profil_enregistrer(p_pseudo text, p_bio text, p_medi jsonb, p_badges jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); ps text := lower(trim(coalesce(p_pseudo, '')));
begin
  if exists (select 1 from public.profils where id = moi) then
    update public.profils set pseudo = case when ps = '' then pseudo else ps end, bio = coalesce(left(p_bio, 120), bio),
      medi = coalesce(p_medi, medi), badges = coalesce(p_badges, badges) where id = moi;
  else
    if ps = '' then raise exception 'pseudo_manque'; end if;
    insert into public.profils (id, pseudo, bio, medi, badges) values (moi, ps, coalesce(left(p_bio, 120), ''), p_medi, coalesce(p_badges, '[]'::jsonb));
  end if;
  return (select private.carte(moi, p) || jsonb_build_object('badges', p.badges) from public.profils p where p.id = moi);
exception
  when unique_violation then raise exception 'pseudo_pris';
  when check_violation then raise exception 'pseudo_forme';
end $$;

create function public.profil_moi() returns jsonb language sql stable security definer set search_path = '' as $$
  select private.carte(p.id, p) || jsonb_build_object('badges', p.badges,
    'fiches', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'vis', f.vis)) from public.fiches_partagees f where f.user_id = p.id), '[]'::jsonb))
  from public.profils p where p.id = auth.uid() $$;

-- ── voir quelqu'un ──
create function public.profil_voir(p_pseudo text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi(); p public.profils; ami boolean;
begin
  select * into p from public.profils where pseudo = lower(p_pseudo);
  if p.id is null or private.bloque(moi, p.id) then return null; end if;
  ami := moi = p.id or private.sont_amis(moi, p.id);
  return private.carte(moi, p) || jsonb_build_object('badges', p.badges,
    'fiches', coalesce((select jsonb_agg(private.fiche_carte(f) order by f.maj desc) from public.fiches_partagees f where f.user_id = p.id and (f.vis = 'pub' or ami)), '[]'::jsonb),
    'cachees', (select count(*) from public.fiches_partagees f where f.user_id = p.id and f.vis = 'ami' and not ami));
end $$;

create function public.fiche_voir(p_pseudo text, p_id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi(); p public.profils;
begin
  select * into p from public.profils where pseudo = lower(p_pseudo);
  if p.id is null or private.bloque(moi, p.id) then return null; end if;
  return (select f.contenu from public.fiches_partagees f where f.user_id = p.id and f.id = p_id
    and (f.vis = 'pub' or moi = p.id or private.sont_amis(moi, p.id)));
end $$;

create function public.profils_chercher(p_q text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi(); q text := regexp_replace(lower(coalesce(p_q, '')), '[^a-z0-9._]', '', 'g');
begin
  if length(q) < 2 then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(private.carte(moi, p)) from (
    select * from public.profils p where p.pseudo like replace(q, '_', '\_') || '%' and p.id <> moi and not private.bloque(moi, p.id)
    order by p.pseudo limit 20) p), '[]'::jsonb);
end $$;

-- mes amis et les demandes (dans les deux sens), avec la dernière fiche visible de chaque ami
create function public.amis_liste() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi();
begin
  return coalesce((select jsonb_agg(private.carte(moi, p) || jsonb_build_object('le', l.le, 'der',
      case when l.etat = 'ami' then (select private.fiche_carte(f) from public.fiches_partagees f where f.user_id = p.id order by f.maj desc limit 1) end)
      order by l.le desc)
    from public.amis l join public.profils p on p.id = case when l.de = moi then l.a else l.de end
    where (l.de = moi or l.a = moi) and not private.bloque(moi, p.id)), '[]'::jsonb);
end $$;

-- ── amis ──
create function public.ami_demander(p_pseudo text) returns text
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); autre uuid;
begin
  if not exists (select 1 from public.profils where id = moi) then raise exception 'pseudo_manque'; end if;
  select id into autre from public.profils where pseudo = lower(p_pseudo);
  if autre is null or autre = moi or private.bloque(moi, autre) then return ''; end if;
  if exists (select 1 from public.amis where de = autre and a = moi) then
    update public.amis set etat = 'ami', le = now() where de = autre and a = moi;   -- il m'avait déjà demandé : on est amis
  else
    if (select count(*) from public.amis where de = moi and etat = 'demande') >= 100 then raise exception 'trop_de_demandes'; end if;
    insert into public.amis (de, a) values (moi, autre) on conflict do nothing;
  end if;
  return private.lien(moi, autre);
end $$;

create function public.ami_repondre(p_pseudo text, p_oui boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); autre uuid;
begin
  select id into autre from public.profils where pseudo = lower(p_pseudo);
  if autre is null then return ''; end if;
  if p_oui then update public.amis set etat = 'ami', le = now() where de = autre and a = moi and etat = 'demande';
  else delete from public.amis where de = autre and a = moi and etat = 'demande'; end if;
  return private.lien(moi, autre);
end $$;

-- retirer un ami, ou annuler ma demande
create function public.ami_retirer(p_pseudo text) returns text
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); autre uuid;
begin
  select id into autre from public.profils where pseudo = lower(p_pseudo);
  if autre is null then return ''; end if;
  delete from public.amis where (de = moi and a = autre) or (de = autre and a = moi and etat = 'ami');
  return private.lien(moi, autre);
end $$;

-- ── bloquer, signaler ──
create function public.bloquer(p_pseudo text, p_oui boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); autre uuid;
begin
  select id into autre from public.profils where pseudo = lower(p_pseudo);
  if autre is null or autre = moi then return false; end if;
  if p_oui then
    insert into public.blocages (qui, cible) values (moi, autre) on conflict do nothing;
    delete from public.amis where (de = moi and a = autre) or (de = autre and a = moi);
  else delete from public.blocages where qui = moi and cible = autre; end if;
  return p_oui;
end $$;

create function public.blocages_liste() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(p.pseudo order by b.le desc), '[]'::jsonb) from public.blocages b join public.profils p on p.id = b.cible where b.qui = auth.uid() $$;

create function public.signaler(p_pseudo text, p_fiche text, p_raison text, p_detail text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); autre uuid;
begin
  select id into autre from public.profils where pseudo = lower(p_pseudo);
  if autre is null then return false; end if;
  if (select count(*) from private.signalements where par = moi and le > now() - interval '1 day') >= 20 then return false; end if;
  insert into private.signalements (par, cible, fiche, raison, detail) values (moi, autre, nullif(left(p_fiche, 200), ''), p_raison, left(coalesce(p_detail, ''), 500));
  return true;
end $$;

-- ── partager une fiche ──
-- p_vis : 'ami', 'pub', ou autre chose = la retirer. p_contenu : la fiche sans ses prises (le téléphone les retire, le serveur aussi).
create function public.fiche_partager(p_id text, p_vis text, p_contenu jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare moi uuid := private.moi(); c jsonb; acc jsonb;
begin
  if p_vis is null or p_vis not in ('ami', 'pub') then
    delete from public.fiches_partagees where user_id = moi and id = p_id; return 'prv';
  end if;
  if not exists (select 1 from public.profils where id = moi) then raise exception 'pseudo_manque'; end if;
  if not exists (select 1 from public.fiches_partagees where user_id = moi and id = p_id)
     and (select count(*) from public.fiches_partagees where user_id = moi) >= 500 then raise exception 'trop_de_fiches'; end if;
  c := coalesce(p_contenu, '{}'::jsonb) - 'media' - 'xcal';
  if jsonb_typeof(c -> 'parts') = 'array' then
    c := jsonb_set(c, '{parts}', coalesce((select jsonb_agg(x - 'rec' - 'recAlt' - 'cal') from jsonb_array_elements(c -> 'parts') x), '[]'::jsonb));
  end if;
  acc := case when jsonb_typeof(p_contenu -> '_acc') = 'array' then p_contenu -> '_acc' else '[]'::jsonb end;
  c := c - '_acc' - '_cle';
  insert into public.fiches_partagees as f (user_id, id, vis, titre, artiste, cle, accords, contenu, maj)
  values (moi, p_id, p_vis, left(coalesce(c ->> 'title', ''), 200), left(coalesce(c ->> 'artist', ''), 200), left(coalesce(p_contenu ->> '_cle', ''), 400), acc, c, now())
  on conflict (user_id, id) do update set vis = excluded.vis, titre = excluded.titre, artiste = excluded.artiste, cle = excluded.cle,
    accords = excluded.accords, contenu = excluded.contenu, maj = case when f.contenu = excluded.contenu then f.maj else now() end;
  return p_vis;
end $$;

-- les versions publiques d'un morceau (Découvrir), sans les gens bloqués
create function public.fiches_du_morceau(p_cle text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare moi uuid := private.moi();
begin
  return coalesce((select jsonb_agg(x) from (
    select private.fiche_carte(f) || jsonb_build_object('pseudo', p.pseudo, 'medi', p.medi) as x
    from public.fiches_partagees f join public.profils p on p.id = f.user_id
    where f.vis = 'pub' and f.cle = p_cle and f.cle <> '' and f.user_id <> moi and not private.bloque(moi, f.user_id)
    order by f.maj desc limit 50) t), '[]'::jsonb);
end $$;

-- ── modération (admins : private.admins, voir 20261211120100) ──
create function public.signalements_liste() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'interdit'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'pseudo', p.pseudo, 'fiche', s.fiche, 'raison', s.raison, 'detail', s.detail, 'le', s.le,
      'titre', (select f.titre from public.fiches_partagees f where f.user_id = s.cible and f.id = s.fiche)) order by s.le)
    from private.signalements s left join public.profils p on p.id = s.cible where s.traite is null), '[]'::jsonb);
end $$;

-- p_retirer : retire la fiche signalée (ou, sans fiche, toutes les fiches partagées de la personne)
create function public.signalement_traiter(p_id bigint, p_retirer boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare s private.signalements;
begin
  if not public.est_admin() then raise exception 'interdit'; end if;
  select * into s from private.signalements where id = p_id;
  if s.id is null then return false; end if;
  if p_retirer then delete from public.fiches_partagees where user_id = s.cible and (s.fiche is null or id = s.fiche); end if;
  update private.signalements set traite = now() where id = p_id;
  return true;
end $$;

-- ── droits : rien pour anon, les fonctions publiques pour les comptes ──
revoke all on public.profils, public.amis, public.blocages, public.fiches_partagees from anon;
revoke insert, update, delete on public.profils, public.amis, public.blocages, public.fiches_partagees from authenticated;
do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('profil_enregistrer', 'profil_moi', 'profil_voir', 'fiche_voir', 'profils_chercher', 'amis_liste', 'ami_demander',
      'ami_repondre', 'ami_retirer', 'bloquer', 'blocages_liste', 'signaler', 'fiche_partager', 'fiches_du_morceau', 'signalements_liste', 'signalement_traiter')
  loop execute format('revoke execute on function %s from public, anon', f); execute format('grant execute on function %s to authenticated', f); end loop;
end $$;

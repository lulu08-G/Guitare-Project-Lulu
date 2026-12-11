-- L'agent du ZBook dépose des fiches à juger (11/12, point 3 de docs/SUPABASE-SUITE.md).
-- Il appelle deposer_fiche_medi(p_jeton, p_lot, p_resultat) avec la clé publique : seule l'empreinte SHA-256 de son jeton est ici.
-- Lucas (admin) les voit en temps réel dans le Labo › « Fiches de Médi » et les juge (juger_fiche_medi).

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- les admins (ajoutés à la main, par leur identifiant de compte : jamais d'e-mail ici)
create table private.admins (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  ajoute_le timestamptz not null default now()
);
create function public.est_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins where user_id = (select auth.uid()))
$$;
grant execute on function public.est_admin() to anon, authenticated;

-- les jetons de dépôt : seulement leur empreinte SHA-256 (hex)
create table private.jetons_depot (
  empreinte text primary key check (empreinte ~ '^[0-9a-f]{64}$'),
  nom       text not null,
  actif     boolean not null default true,
  cree_le   timestamptz not null default now()
);
insert into private.jetons_depot (empreinte, nom) values
  ('7802c6de4c8f1b428b8da764a18735cdc92ef51f4f2fdaefa9f5c8159dc04755', 'agent du ZBook');

create table public.fiches_medi_a_juger (
  id             bigint generated always as identity primary key,
  lot            text not null check (length(lot) between 1 and 200),
  resultat       jsonb not null check (octet_length(resultat::text) < 2000000),
  verdict        text check (verdict in ('bonne', 'a_corriger', 'a_jeter', 'verdict_ok', 'verdict_faux')),
  note           text not null default '' check (length(note) <= 4000),
  fiche_corrigee jsonb check (fiche_corrigee is null or octet_length(fiche_corrigee::text) < 2000000),
  depose_le      timestamptz not null default now(),
  juge_le        timestamptz,
  juge_par       uuid references auth.users (id) on delete set null
);
create index fiches_medi_a_juger_lot_idx on public.fiches_medi_a_juger (lot, depose_le);
alter table public.fiches_medi_a_juger enable row level security;
create policy a_juger_admins on public.fiches_medi_a_juger for select to authenticated using ((select public.est_admin()));
-- aucune écriture directe : seulement par les deux fonctions ci-dessous

-- dépôt par l'agent (nom et paramètres fixés avec lui : ne pas changer)
create function public.deposer_fiche_medi(p_jeton text, p_lot text, p_resultat jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  if p_jeton is null or not exists (
    select 1 from private.jetons_depot
    where actif and empreinte = encode(sha256(convert_to(p_jeton, 'UTF8')), 'hex')
  ) then
    raise exception 'jeton refusé' using errcode = '42501';
  end if;
  if p_lot is null or length(trim(p_lot)) = 0 then raise exception 'lot manquant' using errcode = '22023'; end if;
  if p_resultat is null or jsonb_typeof(p_resultat) <> 'object' then raise exception 'résultat : un objet JSON' using errcode = '22023'; end if;
  insert into public.fiches_medi_a_juger (lot, resultat) values (trim(p_lot), p_resultat) returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.deposer_fiche_medi(text, text, jsonb) from public;
grant execute on function public.deposer_fiche_medi(text, text, jsonb) to anon, authenticated;

-- jugement par un admin : verdict (ou null pour l'effacer), note, fiche corrigée (null = garder celle de l'agent)
create function public.juger_fiche_medi(p_id bigint, p_verdict text, p_note text default '', p_fiche_corrigee jsonb default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() then raise exception 'réservé aux admins' using errcode = '42501'; end if;
  update public.fiches_medi_a_juger
     set verdict = p_verdict, note = coalesce(p_note, ''), fiche_corrigee = p_fiche_corrigee,
         juge_le = now(), juge_par = (select auth.uid())
   where id = p_id;
  if not found then raise exception 'fiche introuvable' using errcode = 'P0002'; end if;
end $$;
revoke execute on function public.juger_fiche_medi(bigint, text, text, jsonb) from public, anon;
grant execute on function public.juger_fiche_medi(bigint, text, text, jsonb) to authenticated;

alter publication supabase_realtime add table public.fiches_medi_a_juger;

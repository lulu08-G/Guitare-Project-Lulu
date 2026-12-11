-- Le carnet synchronisé (11/12, point 2 de docs/SUPABASE-SUITE.md).
-- Une ligne par fiche (genre 'fiche') ou par préférence utile (genre 'reglage', id = clé localStorage).
-- Données légères seulement : les prises audio / vidéo restent sur le téléphone (la fiche garde leur référence).
-- Le plus récent gagne : `maj` = heure (ms) de la modification sur le téléphone ; une ligne n'est remplacée que par plus récent.
-- Une fiche supprimée reste une ligne (supprime = true, contenu = {pr: son empreinte}) pour que les autres téléphones la suppriment
-- aussi, et qu'un nouveau téléphone ne la recrée pas (fiches de l'équipe ajoutées au démarrage).

create table public.carnet (
  user_id    uuid    not null default auth.uid() references auth.users (id) on delete cascade,
  genre      text    not null check (genre in ('fiche', 'reglage')),
  id         text    not null check (length(id) between 1 and 200),
  contenu    jsonb,
  maj        bigint  not null,
  supprime   boolean not null default false,
  serveur_le timestamptz not null default clock_timestamp(),
  primary key (user_id, genre, id),
  constraint carnet_taille check (contenu is null or octet_length(contenu::text) < 2000000)
);
create index carnet_suite_idx on public.carnet (user_id, serveur_le);

-- l'heure du serveur à chaque écriture : c'est elle que le téléphone suit pour savoir ce qui a changé
create function public.carnet_heure() returns trigger language plpgsql set search_path = '' as $$
begin new.serveur_le := clock_timestamp(); return new; end $$;
create trigger carnet_heure before insert or update on public.carnet for each row execute function public.carnet_heure();

alter table public.carnet enable row level security;
create policy carnet_lire     on public.carnet for select to authenticated using (user_id = (select auth.uid()));
create policy carnet_ajouter  on public.carnet for insert to authenticated with check (user_id = (select auth.uid()));
create policy carnet_modifier on public.carnet for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- pas de règle delete : on marque supprime = true ; le compte supprimé emporte tout (on delete cascade)

-- Envoi groupé : [{genre, id, contenu, maj, supprime}], appliqué seulement si plus récent que ce que le serveur a déjà.
create function public.carnet_envoyer(p_lignes jsonb) returns integer
language sql security invoker set search_path = '' as $$
  with l as (
    select x.genre, x.id, x.contenu, x.maj, coalesce(x.supprime, false) as supprime
    from jsonb_to_recordset(p_lignes) as x(genre text, id text, contenu jsonb, maj bigint, supprime boolean)
    where x.maj is not null
  ), w as (
    insert into public.carnet as c (user_id, genre, id, contenu, maj, supprime)
    select auth.uid(), genre, id, contenu, maj, supprime from l
    on conflict (user_id, genre, id) do update
      set contenu = excluded.contenu, maj = excluded.maj, supprime = excluded.supprime
      where c.maj < excluded.maj
    returning 1
  ) select count(*)::int from w
$$;
revoke execute on function public.carnet_envoyer(jsonb) from public, anon;
grant execute on function public.carnet_envoyer(jsonb) to authenticated;

-- Supprimer mon compte (obligatoire pour les stores) : le compte et tout son carnet, sans retour.
create function public.supprimer_mon_compte() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'pas connecté'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke execute on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- temps réel : le téléphone est prévenu qu'un autre a changé quelque chose (il va ensuite chercher les lignes)
alter publication supabase_realtime add table public.carnet;

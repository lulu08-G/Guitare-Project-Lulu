-- 15/12 : réglages publics lus par l'appli (ex. identifiant client « web » de Google pour la connexion du téléphone).
-- Lecture pour tous, aucune écriture depuis l'appli (valeurs posées par le tableau de bord ou l'API de gestion).
create table if not exists public.reglages_publics (cle text primary key, valeur text not null, maj timestamptz not null default now());
alter table public.reglages_publics enable row level security;
drop policy if exists "reglages publics : lecture" on public.reglages_publics;
create policy "reglages publics : lecture" on public.reglages_publics for select using (true);
revoke insert, update, delete on public.reglages_publics from anon, authenticated;
grant select on public.reglages_publics to anon, authenticated;

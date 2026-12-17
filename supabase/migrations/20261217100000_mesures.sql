-- 17/12 : mesures d'usage de l'appli, anonymes : aucun identifiant de personne ni d'appareil, aucun titre, aucun texte tapé.
-- Une ligne = un événement (nom pris dans une liste du code) + l'écran, la version, le type d'appareil,
-- la semaine d'installation et le nombre de jours depuis (pour savoir si les gens reviennent, sans les suivre un par un).
-- L'appli n'écrit que par mesure_envoyer (un lot à la fois) ; personne ne lit depuis l'appli.
create table if not exists public.mesures (
  id bigint generated always as identity primary key,
  quand timestamptz not null default now(),
  nom text not null, detail text, ou text, version text, appareil text,
  sem date, j int, n int
);
alter table public.mesures enable row level security;
revoke all on public.mesures from anon, authenticated;
create index if not exists mesures_quand on public.mesures (quand);
create index if not exists mesures_nom on public.mesures (nom, quand);

create or replace function public.mesure_envoyer(lot jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if lot is null or jsonb_typeof(lot) <> 'array' or jsonb_array_length(lot) = 0 or jsonb_array_length(lot) > 60 then return; end if;
  -- frein : au plus 50 000 lignes par heure pour tout le monde ; on garde 13 mois
  if (select count(*) from public.mesures where quand > now() - interval '1 hour') >= 50000 then return; end if;
  if random() < 0.01 then delete from public.mesures where quand < now() - interval '400 days'; end if;
  insert into public.mesures (nom, detail, ou, version, appareil, sem, j, n)
  select left(e->>'e', 40), left(e->>'d', 40), left(e->>'o', 40), left(e->>'v', 40), left(e->>'a', 60),
         case when e->>'s' ~ '^\d{4}-\d{2}-\d{2}$' then (e->>'s')::date end,
         case when e->>'j' ~ '^\d{1,5}$' then (e->>'j')::int end,
         case when e->>'n' ~ '^\d{1,6}$' then (e->>'n')::int end
  from jsonb_array_elements(lot) e
  where e->>'e' ~ '^[a-z_]{2,40}$';
end $$;
revoke execute on function public.mesure_envoyer(jsonb) from public;
grant execute on function public.mesure_envoyer(jsonb) to anon, authenticated;

-- 15/12 : remontée des erreurs de l'appli (bugs JavaScript), sans donnée personnelle.
-- L'appli n'écrit que par la fonction erreur_envoyer (limitée en taille et en nombre) ; personne ne lit depuis l'appli.
create table if not exists public.erreurs (
  id bigint generated always as identity primary key,
  quand timestamptz not null default now(),
  version text, ou text, message text not null, pile text, appareil text,
  fois int not null default 1
);
alter table public.erreurs enable row level security;
revoke all on public.erreurs from anon, authenticated;
create index if not exists erreurs_quand on public.erreurs (quand);

create or replace function public.erreur_envoyer(v text, o text, m text, p text, a text) returns void
language plpgsql security definer set search_path = '' as $$
declare k bigint;
begin
  if m is null or length(m) = 0 then return; end if;
  delete from public.erreurs where quand < now() - interval '60 days';   -- on ne garde que 60 jours
  -- frein : au plus 2000 lignes par heure pour tout le monde
  if (select count(*) from public.erreurs where quand > now() - interval '1 hour') >= 2000 then return; end if;
  -- la même erreur de la même version dans l'heure : on compte au lieu d'ajouter une ligne
  select id into k from public.erreurs where message = left(m, 300) and coalesce(version,'') = coalesce(left(v, 40),'')
    and quand > now() - interval '1 hour' limit 1;
  if k is not null then update public.erreurs set fois = fois + 1 where id = k; return; end if;
  insert into public.erreurs (version, ou, message, pile, appareil)
  values (left(v, 40), left(o, 120), left(m, 300), left(p, 1500), left(a, 60));
end $$;
revoke execute on function public.erreur_envoyer(text, text, text, text, text) from public;
grant execute on function public.erreur_envoyer(text, text, text, text, text) to anon, authenticated;

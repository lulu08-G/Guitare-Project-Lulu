-- Période de test (11/12, demande de Lucas, seul utilisateur) : le Labo › « Fiches de Médi » sans compte.
-- - fiches_medi_a_juger lisible par tous (l'agent du ZBook relit les jugements avec la clé publique) ;
-- - juger_fiche_medi ouvert à anon et authenticated, sans le test est_admin().
-- Juger n'écrit que dans fiches_medi_a_juger, jamais dans fiches_medi (aucune publication).
-- deposer_fiche_medi et le jeton ne changent pas.
-- À REFERMER AVANT LES STORES (docs/AVANT-SORTIE.md) : lecture et juger_fiche_medi réservés aux admins.

create policy a_juger_lecture_test on public.fiches_medi_a_juger for select to anon, authenticated using (true);

create or replace function public.juger_fiche_medi(p_id bigint, p_verdict text, p_note text default '', p_fiche_corrigee jsonb default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.fiches_medi_a_juger
     set verdict = p_verdict, note = coalesce(p_note, ''), fiche_corrigee = p_fiche_corrigee,
         juge_le = now(), juge_par = (select auth.uid())
   where id = p_id;
  if not found then raise exception 'fiche introuvable' using errcode = 'P0002'; end if;
end $$;
revoke execute on function public.juger_fiche_medi(bigint, text, text, jsonb) from public;
grant execute on function public.juger_fiche_medi(bigint, text, text, jsonb) to anon, authenticated;

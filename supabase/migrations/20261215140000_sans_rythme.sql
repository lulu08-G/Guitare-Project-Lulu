-- 15/12 (Lucas) : notation plus rapide des fiches de l'agent.
-- - nouveau jugement « sans_rythme » : les accords sont bons, on publiera la fiche sans son rythme ;
-- - copie de sauvegarde des résultats avant le passage du 15/12 (fiches relues sans la vidéo).
alter table public.fiches_medi_a_juger drop constraint fiches_medi_a_juger_verdict_check;
alter table public.fiches_medi_a_juger add constraint fiches_medi_a_juger_verdict_check
  check (verdict in ('bonne', 'sans_rythme', 'a_corriger', 'a_jeter', 'verdict_ok', 'verdict_faux'));

create table if not exists private.a_juger_avant_1512 as
  select id, lot, resultat, verdict, note, now() as copie_le from public.fiches_medi_a_juger;

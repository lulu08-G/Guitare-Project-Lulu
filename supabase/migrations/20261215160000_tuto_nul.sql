-- 15/12 (Lucas) : jugement « tuto_nul » = le tuto n'est pas efficace, on ne le prend pas (sans relire la fiche).
alter table public.fiches_medi_a_juger drop constraint fiches_medi_a_juger_verdict_check;
alter table public.fiches_medi_a_juger add constraint fiches_medi_a_juger_verdict_check
  check (verdict in ('bonne', 'sans_rythme', 'a_corriger', 'a_jeter', 'tuto_nul', 'verdict_ok', 'verdict_faux'));

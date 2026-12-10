-- Table des fiches de Médi (fiches officielles, 1 tuto = 1 fiche).
-- Structure seule : aucune fiche ici. Les fiches arrivent par des migrations suivantes (insert ... on conflict).
-- Règle d'or : la colonne `fiche` contient l'objet fiche de l'appli TEL QUEL (mêmes clés que dans le carnet),
-- pour qu'il n'existe qu'un seul format. Les colonnes titre/artiste/capo/bpm/difficulte en sont tirées automatiquement.

create table public.fiches_medi (
  id            text primary key,                         -- 'medi-<id de la vidéo>' = fiche.id
  fiche         jsonb not null,                           -- l'objet fiche de l'appli, tel quel (voir docs/supabase-fiches.md)
  video_id      text not null unique,                     -- 1 tuto = 1 fiche
  tuto_url      text not null,                            -- lien du tuto suivi
  statut        text not null default 'a_verifier'
                check (statut in ('verte', 'a_verifier')),-- verte = tout vu ou entendu sans doute ; a_verifier = au moins un point douteux
  a_verifier    jsonb not null default '[]'::jsonb,       -- liste des points douteux (texte)
  limites_appli jsonb not null default '[]'::jsonb,       -- ce que le tuto montre et que l'appli ne sait pas noter
  confiance     jsonb,                                    -- {"accords":0-1,"rythme":0-1,"structure":0-1,"tempo":0-1}
  verifiee_le   timestamptz,                              -- rempli quand Lucas a validé la fiche
  cree_le       timestamptz not null default now(),
  maj_le        timestamptz not null default now(),
  -- tirées de `fiche`, jamais écrites à la main (pas de second format possible)
  titre         text generated always as (fiche->>'title') stored,
  artiste       text generated always as (fiche->>'artist') stored,
  capo          int  generated always as (round(nullif(fiche->>'capo', '')::numeric)::int) stored,
  bpm           int  generated always as (round(nullif(fiche->>'bpm', '')::numeric)::int) stored,
  difficulte    text generated always as (fiche->>'difficulty') stored,
  constraint fiche_id_coherent check (fiche->>'id' = id),
  constraint fiche_a_des_parties check (jsonb_typeof(fiche->'parts') = 'array')
);

create index fiches_medi_titre_idx on public.fiches_medi (lower(titre));
create index fiches_medi_artiste_idx on public.fiches_medi (lower(artiste));

-- Sécurité : lecture pour tout le monde, aucune écriture depuis l'appli (pas de règle insert/update/delete).
-- Les fiches sont ajoutées uniquement par migration (GitHub → Supabase).
alter table public.fiches_medi enable row level security;
create policy fiches_medi_lecture on public.fiches_medi for select using (true);

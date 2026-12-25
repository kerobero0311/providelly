-- Providelly — migration 0006 : index de l'annuaire (tri par nom), pour ne plus lire toute la table à chaque page.
-- Uniquement un AJOUT (index), aucune donnée modifiée. Le code fonctionne avec ou sans ces index.
-- À exécuter UNE SEULE FOIS sur la base distante (accord du propriétaire requis) :
--   npx wrangler d1 execute terroir-direct --remote --file=migrations/0006_index_annuaire.sql
-- La création lit une fois la table (≈ 57 000 lignes). Une base neuve créée avec schema.sql les contient déjà.
CREATE INDEX IF NOT EXISTS idx_reel_nom ON artisans_reels (nom);
CREATE INDEX IF NOT EXISTS idx_reel_dep_nom ON artisans_reels (departement, nom);
CREATE INDEX IF NOT EXISTS idx_reel_metier_nom ON artisans_reels (metier, nom);

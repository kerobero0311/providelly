-- Terroir Direct — migration 0002 : suivi des demandes de RDV et SIREN des inscriptions.
-- À exécuter UNE SEULE FOIS sur la base existante (créée avec l'ancien schema.sql), AVANT de déployer ce code :
--   wrangler d1 execute terroir-direct --remote --file=migrations/0002_suivi_rdv.sql
-- (Une base neuve créée avec le schema.sql actuel contient déjà ces colonnes : ne pas l'exécuter.)
ALTER TABLE demandes_rdv ADD COLUMN siren TEXT;
ALTER TABLE demandes_rdv ADD COLUMN creneau TEXT;
ALTER TABLE demandes_rdv ADD COLUMN tel TEXT;
ALTER TABLE demandes_rdv ADD COLUMN code TEXT;
ALTER TABLE demandes_rdv ADD COLUMN reponse TEXT;
ALTER TABLE demandes_rdv ADD COLUMN consentement INTEGER NOT NULL DEFAULT 0;
ALTER TABLE demandes_rdv ADD COLUMN maj_le TEXT;
ALTER TABLE inscriptions ADD COLUMN siren TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_rdv_code ON demandes_rdv (code);

-- Providelly — migration 0005 : vraies photos des établissements (photos de rue Panoramax mémorisées).
-- Uniquement un AJOUT. À exécuter UNE SEULE FOIS sur la base distante, AVANT de déployer ce code :
--   npx wrangler d1 execute terroir-direct --remote --file=migrations/0005_photos_reelles.sql
-- (Une base neuve créée avec le schema.sql actuel contient déjà cette table : ne pas l'exécuter.)
CREATE TABLE IF NOT EXISTS photos_reelles (
  siren TEXT PRIMARY KEY,
  contenu TEXT,                           -- JSON de la photo (auteur, licence, liens) ; NULL si aucune trouvée
  cherche_le TEXT NOT NULL DEFAULT (datetime('now'))
);

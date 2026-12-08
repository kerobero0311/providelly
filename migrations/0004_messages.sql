-- Providelly — migration 0004 : fil de messages entre le client et l'artisan, rattaché à une demande.
-- Uniquement un AJOUT. À exécuter UNE SEULE FOIS sur la base distante, AVANT de déployer ce code :
--   npx wrangler d1 execute terroir-direct --remote --file=migrations/0004_messages.sql
-- (Une base neuve créée avec le schema.sql actuel contient déjà cette table : ne pas l'exécuter.)
CREATE TABLE IF NOT EXISTS messages_demandes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  demande_id INTEGER NOT NULL,
  auteur TEXT NOT NULL,                   -- client | artisan | equipe
  texte TEXT NOT NULL,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  lu_le TEXT                              -- lu par l'autre partie
);
CREATE INDEX IF NOT EXISTS idx_msg_demande ON messages_demandes (demande_id, id);

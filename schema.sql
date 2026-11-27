-- Terroir Direct — schéma D1
CREATE TABLE IF NOT EXISTS demandes_rdv (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  artisan TEXT NOT NULL,
  type TEXT,
  regime TEXT,
  date_souhaitee TEXT,
  email TEXT NOT NULL,
  besoin TEXT,
  statut TEXT NOT NULL DEFAULT 'nouvelle',
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  etablissement TEXT NOT NULL,
  metier TEXT,
  agrement TEXT,
  email TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'nouvelle',
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_rdv_date ON demandes_rdv (cree_le);
CREATE INDEX IF NOT EXISTS idx_insc_date ON inscriptions (cree_le);

-- Terroir Direct — schéma D1
CREATE TABLE IF NOT EXISTS demandes_rdv (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  artisan TEXT NOT NULL,
  siren TEXT,                        -- établissement visé (SIRENE)
  type TEXT,
  regime TEXT,
  date_souhaitee TEXT,
  creneau TEXT,                      -- Matin / Midi / Après-midi / Soir / Indifférent
  email TEXT NOT NULL,
  tel TEXT,
  besoin TEXT,
  code TEXT,                         -- code de suivi TD-XXXX-XXXX communiqué au client
  statut TEXT NOT NULL DEFAULT 'nouvelle', -- nouvelle | acceptee | refusee | traitee
  reponse TEXT,                      -- réponse de l'artisan, relayée au client
  consentement INTEGER NOT NULL DEFAULT 0,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  maj_le TEXT
);

CREATE TABLE IF NOT EXISTS inscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  etablissement TEXT NOT NULL,
  siren TEXT,
  metier TEXT,
  agrement TEXT,
  email TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'nouvelle',
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Demandes de modification par les établissements (validées par l'admin)
CREATE TABLE IF NOT EXISTS modifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  artisan_id INTEGER NOT NULL,
  artisan_nom TEXT,
  email TEXT,
  champs TEXT NOT NULL,              -- JSON des champs proposés
  statut TEXT NOT NULL DEFAULT 'en_attente',
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Champs approuvés appliqués sur le site (1 ligne par artisan)
CREATE TABLE IF NOT EXISTS overrides (
  artisan_id INTEGER PRIMARY KEY,
  champs TEXT NOT NULL,              -- JSON des champs publiés
  maj_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Messagerie (chat visiteur <-> admin, fil identifié par un jeton)
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  thread TEXT NOT NULL,
  expediteur TEXT NOT NULL,          -- 'visiteur' | 'admin'
  email TEXT,
  texte TEXT NOT NULL,
  lu INTEGER NOT NULL DEFAULT 0,
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_msg_thread ON messages (thread);

-- Anti-spam (limite par IP et par minute)
CREATE TABLE IF NOT EXISTS ratelimit (k TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, minute INTEGER NOT NULL);

-- Entreprises réelles (import open data SIRENE)
CREATE TABLE IF NOT EXISTS artisans_reels (
  siren TEXT PRIMARY KEY, nom TEXT NOT NULL, metier TEXT, naf TEXT,
  adresse TEXT, cp TEXT, ville TEXT, departement TEXT, region TEXT,
  lat REAL, lon REAL, effectif TEXT, bio INTEGER DEFAULT 0, actif INTEGER DEFAULT 1,
  date_creation TEXT, maj_le TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_reel_dep ON artisans_reels (departement);
CREATE INDEX IF NOT EXISTS idx_reel_metier ON artisans_reels (metier);

CREATE INDEX IF NOT EXISTS idx_rdv_date ON demandes_rdv (cree_le);
CREATE UNIQUE INDEX IF NOT EXISTS idx_rdv_code ON demandes_rdv (code);
CREATE INDEX IF NOT EXISTS idx_insc_date ON inscriptions (cree_le);
CREATE INDEX IF NOT EXISTS idx_modif_statut ON modifications (statut);

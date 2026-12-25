-- Providelly — schéma D1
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
  maj_le TEXT,
  repondu_par TEXT,                  -- admin | artisan
  utilisateur_id INTEGER,            -- client connecté (ou demande rattachée par son code)
  devis_montant REAL,
  devis_detail TEXT,
  devis_validite TEXT,               -- AAAA-MM-JJ
  devis_statut TEXT                  -- propose | accepte | refuse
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
-- migration 0006 : tri par nom sans lire toute la table
CREATE INDEX IF NOT EXISTS idx_reel_nom ON artisans_reels (nom);
CREATE INDEX IF NOT EXISTS idx_reel_dep_nom ON artisans_reels (departement, nom);
CREATE INDEX IF NOT EXISTS idx_reel_metier_nom ON artisans_reels (metier, nom);

CREATE INDEX IF NOT EXISTS idx_rdv_date ON demandes_rdv (cree_le);
CREATE UNIQUE INDEX IF NOT EXISTS idx_rdv_code ON demandes_rdv (code);
CREATE INDEX IF NOT EXISTS idx_insc_date ON inscriptions (cree_le);
CREATE INDEX IF NOT EXISTS idx_modif_statut ON modifications (statut);

-- Comptes, espaces, vitrines, abonnements (migration 0003)
-- Personnes connectées. Identité = (fournisseur, sub) : Google, Microsoft, ou email (lien de connexion).
CREATE TABLE IF NOT EXISTS utilisateurs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fournisseur TEXT NOT NULL,              -- google | microsoft | email
  sub TEXT NOT NULL,                      -- identifiant stable chez le fournisseur (email pour « email »)
  email TEXT,
  nom TEXT,
  statut TEXT NOT NULL DEFAULT 'actif',   -- actif | suspendu
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  derniere_connexion TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_util_identite ON utilisateurs (fournisseur, sub);
CREATE INDEX IF NOT EXISTS idx_util_email ON utilisateurs (email);

-- Rattachement d'un compte à un établissement (SIREN), décidé par l'équipe après vérification.
CREATE TABLE IF NOT EXISTS comptes_artisans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  utilisateur_id INTEGER NOT NULL,
  siren TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'en_attente', -- en_attente | actif | refuse | suspendu
  preuve TEXT,                            -- ce que l'artisan propose comme preuve (texte libre court)
  verification TEXT,                      -- domaine | rappel | visite | autre : comment l'équipe a vérifié
  note TEXT,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  decide_le TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_compte_siren_actif ON comptes_artisans (siren) WHERE statut = 'actif';
CREATE INDEX IF NOT EXISTS idx_compte_util ON comptes_artisans (utilisateur_id);

-- Liens de connexion par email (jeton haché, usage unique, 15 min)
CREATE TABLE IF NOT EXISTS jetons_connexion (
  hash TEXT PRIMARY KEY,
  utilisateur_id INTEGER NOT NULL,
  expire_le TEXT NOT NULL,
  utilise_le TEXT,
  cree_par TEXT NOT NULL DEFAULT 'email'  -- email | admin
);

-- Sessions (identifiant haché, 30 jours)
CREATE TABLE IF NOT EXISTS sessions (
  hash TEXT PRIMARY KEY,
  utilisateur_id INTEGER NOT NULL,
  expire_le TEXT NOT NULL,
  revoquee_le TEXT,
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- États OAuth en cours (anti-CSRF + PKCE), 10 min
CREATE TABLE IF NOT EXISTS oauth_etats (
  etat TEXT PRIMARY KEY,
  fournisseur TEXT NOT NULL,
  verifier TEXT NOT NULL,
  nonce TEXT NOT NULL,
  retour TEXT,
  expire_le TEXT NOT NULL
);

-- Vitrine personnalisée par l'établissement (JSON validé), publiée directement, masquable par l'équipe
CREATE TABLE IF NOT EXISTS vitrines (
  siren TEXT PRIMARY KEY,
  contenu TEXT NOT NULL,
  masquee INTEGER NOT NULL DEFAULT 0,
  maj_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Vues des fiches, agrégées par jour (aucune donnée personnelle)
CREATE TABLE IF NOT EXISTS vues_fiches (
  siren TEXT NOT NULL,
  jour TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (siren, jour)
);

-- Abonnement : gratuit jusqu'au seuil de clients, puis formule Pro (activée par l'équipe)
CREATE TABLE IF NOT EXISTS abonnements (
  siren TEXT PRIMARY KEY,
  formule TEXT NOT NULL DEFAULT 'gratuit', -- gratuit | pro
  pro_jusquau TEXT,                        -- AAAA-MM-JJ, fin de la période payée
  seuil_atteint_le TEXT,                   -- première fois que le seuil a été atteint (début du délai de grâce)
  note TEXT,
  maj_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Favoris des particuliers
CREATE TABLE IF NOT EXISTS favoris (
  utilisateur_id INTEGER NOT NULL,
  siren TEXT NOT NULL,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (utilisateur_id, siren)
);

CREATE INDEX IF NOT EXISTS idx_rdv_siren ON demandes_rdv (siren);
CREATE INDEX IF NOT EXISTS idx_rdv_util ON demandes_rdv (utilisateur_id);

-- Fil de messages client ↔ artisan sur une demande (migration 0004)
CREATE TABLE IF NOT EXISTS messages_demandes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  demande_id INTEGER NOT NULL,
  auteur TEXT NOT NULL,
  texte TEXT NOT NULL,
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  lu_le TEXT
);
CREATE INDEX IF NOT EXISTS idx_msg_demande ON messages_demandes (demande_id, id);

-- Vraies photos des établissements : photo de rue Panoramax qui montre l'adresse (migration 0005)
CREATE TABLE IF NOT EXISTS photos_reelles (
  siren TEXT PRIMARY KEY,
  contenu TEXT,                           -- JSON de la photo (auteur, licence, liens) ; NULL si aucune trouvée
  cherche_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Providelly — migration 0003 : comptes (Google, Microsoft, lien email), espaces particulier et artisan,
-- vitrines personnalisables, devis, indicateurs de vues, abonnement au seuil de clients.
-- Uniquement des AJOUTS (aucune donnée existante modifiée ni supprimée).
-- À exécuter UNE SEULE FOIS sur la base distante, AVANT de déployer ce code :
--   npx wrangler d1 execute terroir-direct --remote --file=migrations/0003_comptes_espaces.sql
-- (Une base neuve créée avec le schema.sql actuel contient déjà ces tables : ne pas l'exécuter.)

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

-- Demandes : qui a répondu, compte du client, devis
ALTER TABLE demandes_rdv ADD COLUMN repondu_par TEXT;      -- admin | artisan
ALTER TABLE demandes_rdv ADD COLUMN utilisateur_id INTEGER; -- client connecté (ou demande rattachée par son code)
ALTER TABLE demandes_rdv ADD COLUMN devis_montant REAL;
ALTER TABLE demandes_rdv ADD COLUMN devis_detail TEXT;
ALTER TABLE demandes_rdv ADD COLUMN devis_validite TEXT;   -- AAAA-MM-JJ
ALTER TABLE demandes_rdv ADD COLUMN devis_statut TEXT;     -- propose | accepte | refuse
CREATE INDEX IF NOT EXISTS idx_rdv_siren ON demandes_rdv (siren);
CREATE INDEX IF NOT EXISTS idx_rdv_util ON demandes_rdv (utilisateur_id);

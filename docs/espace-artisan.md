# Espace artisan — conception (lot L3)

Rédigé le 07/12/2026. Document de conception, **aucun code** : il prépare L4 (API + migration 0003) et L5 (interface).

## 1. Objectif

Aujourd'hui, l'équipe Providelly relaie tout à la main : elle lit les demandes de RDV dans `admin.html`, les transmet à l'artisan, puis saisit sa réponse pour que le client la voie avec son code `TD-XXXX-XXXX`. Les fiches complétées arrivent de n'importe quel visiteur (`/api/modification`, email libre) et attendent la validation admin.

L'espace artisan permet à un établissement **dont l'équipe a vérifié l'identité** de :

1. se connecter sans mot de passe, par un lien reçu par email (« lien magique ») ;
2. voir les demandes adressées à **son SIREN**, et y répondre lui-même (accepter / décliner / clôturer, avec un message) : le client est prévenu comme aujourd'hui ;
3. proposer des mises à jour de sa fiche sans ressaisir son email à chaque fois.

Hors périmètre : paiement en ligne (le positionnement l'exclut), agenda partagé, messagerie temps réel client ↔ artisan, multi-utilisateurs par établissement.

## 2. Ce qui existe et qu'on réutilise

| Existant (`src/index.js`, `schema.sql`) | Rôle dans l'espace artisan |
|---|---|
| `demandes_rdv.siren`, `statut`, `reponse`, `maj_le` (migration 0002) | Rattache une demande à un établissement ; l'artisan met à jour les mêmes colonnes que l'admin. |
| `STATUTS_RDV`, `LIB_STATUT`, email au client dans `/api/admin/demandes/update` | Même logique, à **factoriser** dans une fonction `repondreDemande(env, id, statut, reponse, origin, par)` appelée par l'admin et par l'artisan. |
| `inscriptions` (établissement, siren, email) | Point d'entrée : l'équipe valide une inscription pour ouvrir un compte. |
| `modifications` → `overrides` (validation admin) | Les propositions de fiche venant de l'espace y entrent aussi, marquées comme venant d'un compte vérifié. |
| `sanitizeChamps`, vocabulaires `QUALITE`, `isAgrement` | Validation identique des champs de fiche. |
| `rateLimited`, `readJson`, `safeEq`, `notify` (Resend) | Anti-abus, lecture JSON bornée, envoi des emails. |

Identifiant de fiche : pour une vraie fiche, `artisan_id` (modifications, overrides) vaut `Number(siren)` (`js/app.js`, chargement par `/api/artisan?siren=`). Le compte artisan stocke le SIREN en texte (9 chiffres) et la conversion se fait à un seul endroit.

## 3. Qui peut ouvrir un compte : vérification d'identité

SIRENE ne donne **aucun email** : on ne peut pas savoir automatiquement que `contact@boulangerie-x.fr` parle au nom du SIREN 123 456 789. Le rattachement email ↔ SIREN est donc **toujours décidé par l'équipe** (phase pilote, Oise) :

1. l'artisan s'inscrit (formulaire existant « Pour les artisans », SIREN obligatoire pour un compte) ;
2. dans `admin.html`, onglet Inscriptions, bouton **« Ouvrir l'espace »** : l'admin vérifie au moins un de ces indices et le note :
   - email sur le domaine du site web de l'établissement ;
   - rappel au numéro public de l'établissement (fiche Google, Pages Jaunes, devanture), jamais au numéro donné dans le formulaire ;
   - remise en main propre lors d'une visite terrain (pilote) ;
3. le compte passe `actif` ; un premier lien de connexion est envoyé.

Plus tard, envisageable : code envoyé par courrier à l'adresse SIRENE de l'établissement (vérification sans l'équipe). Non prévu en L4.

Un SIREN = un compte actif au plus (unicité en base). Changer d'email = nouvelle vérification par l'équipe.

## 4. Connexion par lien magique

```
Artisan                     Worker                              D1 / Resend
  │ email ───────────────▶ POST /api/espace/lien
  │                          rate-limit IP (5/min) + email (3/h)
  │                          compte actif pour cet email ? ─────▶ comptes_artisans
  │                          si oui : jeton aléatoire 32 octets,
  │                          stocke SHA-256(jeton), expire +15 min ▶ jetons_connexion
  │                          envoie <origin>/artisan.html#jeton=… ▶ Resend
  │ ◀── toujours la même réponse : « Si un espace existe pour cet email, un lien vient d'être envoyé. »
  │
  │ clic sur le lien
  │ artisan.html lit #jeton (fragment : jamais envoyé au serveur dans l'URL,
  │ ni dans les journaux, ni dans le Referer), l'efface de la barre d'adresse
  │ ────────────────────────▶ POST /api/espace/session {jeton}
  │                          SHA-256(jeton) trouvé, non expiré, non utilisé ?
  │                          marque utilise_le ; crée une session
  │                          (32 octets, SHA-256 stocké, 30 jours)       ▶ sessions_artisans
  │ ◀── Set-Cookie: __Host-pv_session=… ; HttpOnly ; Secure ; SameSite=Strict ; Path=/ ; Max-Age=2592000
```

Règles :

- **Aucune énumération** : même réponse, même code HTTP, que l'email existe ou non.
- Jetons et sessions stockés **hachés** (SHA-256 via `crypto.subtle`) : une fuite de la base ne donne pas d'accès.
- Lien à usage unique, valable 15 minutes ; demander un nouveau lien n'annule pas les sessions ouvertes.
- Requêtes d'écriture de l'espace : cookie `SameSite=Strict` **et** contrôle de l'en-tête `Origin` (égal à l'origine du site) **et** `content-type: application/json` (déjà exigé par `readJson`) : protection CSRF.
- Chaque requête vérifie à nouveau que le compte est `actif` : suspendre un compte coupe l'accès tout de suite.
- `POST /api/espace/deconnexion` : supprime le cookie et marque la session `revoquee_le`.

### Prérequis bloquant : l'envoi d'emails

`notify()` n'envoie rien sans `RESEND_API_KEY`. Avec l'expéditeur de test `onboarding@resend.dev`, Resend **n'envoie qu'à l'adresse du titulaire du compte** : impossible d'écrire aux artisans. Il faut un **domaine vérifié** chez Resend (providelly.fr est libre mais pas acheté, voir le dossier PPI).

En attendant (pilote), solution de repli prévue dès L4 : l'admin peut **générer un lien de connexion** depuis `admin.html` (`POST /api/admin/comptes/lien`) et le transmettre lui-même (SMS, visite, email personnel). Même jeton, mêmes règles d'expiration.

## 5. Modèle de données — migration `0003_espace_artisan.sql`

Uniquement des ajouts (aucune modification ni suppression de données existantes). À appliquer **sur la D1 distante avant** `wrangler deploy`, puis reporter dans `schema.sql` pour les bases neuves (comme 0002).

```sql
-- Comptes : un établissement (SIREN) vérifié par l'équipe ↔ un email
CREATE TABLE IF NOT EXISTS comptes_artisans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  siren TEXT NOT NULL,
  email TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'actif',   -- actif | suspendu
  verification TEXT NOT NULL,             -- domaine | rappel | visite | autre : comment l'équipe a vérifié
  note TEXT,                              -- précision de l'admin (sans donnée sensible)
  inscription_id INTEGER,                 -- inscription d'origine, si elle existe
  cree_le TEXT NOT NULL DEFAULT (datetime('now')),
  derniere_connexion TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_compte_siren_actif ON comptes_artisans (siren) WHERE statut = 'actif';
CREATE INDEX IF NOT EXISTS idx_compte_email ON comptes_artisans (email);

-- Liens de connexion (jeton haché, usage unique, 15 min)
CREATE TABLE IF NOT EXISTS jetons_connexion (
  hash TEXT PRIMARY KEY,
  compte_id INTEGER NOT NULL,
  expire_le TEXT NOT NULL,
  utilise_le TEXT,
  cree_par TEXT NOT NULL DEFAULT 'email'  -- email | admin
);

-- Sessions (identifiant haché, 30 jours)
CREATE TABLE IF NOT EXISTS sessions_artisans (
  hash TEXT PRIMARY KEY,
  compte_id INTEGER NOT NULL,
  expire_le TEXT NOT NULL,
  revoquee_le TEXT,
  cree_le TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Traçabilité : qui a répondu à une demande
ALTER TABLE demandes_rdv ADD COLUMN repondu_par TEXT;      -- 'admin' | 'artisan'
CREATE INDEX IF NOT EXISTS idx_rdv_siren ON demandes_rdv (siren);

-- Propositions de fiche venant d'un compte vérifié
ALTER TABLE modifications ADD COLUMN compte_id INTEGER;
```

Les jetons et sessions expirés ne sont **pas supprimés** automatiquement (règle « jamais de suppression D1 » de `SUITE.md`) : ils sont simplement refusés. Leur nettoyage rejoint la décision en attente sur la purge des demandes (voir § 9).

## 6. Routes de l'API (L4)

Préfixe `/api/espace/` ; toutes en `no-store` (déjà le cas pour `json()`).

| Méthode, route | Accès | Effet |
|---|---|---|
| `POST /api/espace/lien` `{email}` | public, limité | Envoie un lien si un compte actif existe ; réponse identique sinon. |
| `POST /api/espace/session` `{jeton}` | public, limité (10/min/IP) | Échange un jeton valide contre le cookie de session. |
| `GET /api/espace/moi` | session | `{siren, email, fiche: artisans_reels + overrides}` |
| `GET /api/espace/demandes?statut=` | session | Demandes `WHERE siren = compte.siren`, 200 au plus, plus récentes d'abord. Champs : code, type, régime, date, créneau, besoin, email, tél, statut, réponse, dates. |
| `POST /api/espace/demandes/repondre` `{id, statut, reponse}` | session + Origin | `statut` ∈ acceptee / refusee / traitee. `UPDATE … WHERE id=? AND siren=?` : une demande d'un autre SIREN donne 404 (jamais 403, pour ne rien révéler). Email au client via la fonction factorisée ; `repondu_par='artisan'`. |
| `POST /api/espace/fiche` `{champs}` | session + Origin | `sanitizeChamps`, puis insertion dans `modifications` avec `compte_id`, email du compte, `artisan_id = Number(siren)`. |
| `POST /api/espace/deconnexion` | session | Révoque la session, efface le cookie. |
| `GET /api/admin/comptes` | admin | Liste des comptes. |
| `POST /api/admin/comptes/ouvrir` `{inscription_id, verification, note}` | admin | Crée le compte depuis une inscription (SIREN valide obligatoire). Refus si un compte actif existe déjà pour ce SIREN. |
| `POST /api/admin/comptes/statut` `{id, statut}` | admin | Suspendre / réactiver ; suspendre révoque toutes ses sessions. |
| `POST /api/admin/comptes/lien` `{id}` | admin | Renvoie l'URL de connexion à transmettre à la main (repli sans Resend). |

Notifications : à chaque nouvelle demande avec un SIREN qui a un compte actif, email à l'artisan (« Nouvelle demande sur Providelly », lien vers `artisan.html`, **sans** les coordonnées du client dans l'email). L'équipe continue de recevoir sa copie (`NOTIFY_EMAIL`) pendant le pilote.

### Publication des modifications de fiche

Proposition (à valider par le propriétaire, § 9) : pour un compte vérifié, publication **directe** des champs pratiques (horaires, téléphone, site, présentation, services, régimes, disponibilités, spécialité) ; **validation admin maintenue** pour les champs qui engagent la confiance du site : `qualite` (signes de qualité), `agrement`, `photo` (URL externe). En L4, par prudence, tout passe encore par la validation admin ; seule la case « compte vérifié » s'affiche dans `admin.html`.

## 7. Interface (L5) — `artisan.html` + `js/artisan.js`

Même design system (`css/`, en-tête et pied de page de `index.html`), page `noindex`, ajoutée au cache du service worker uniquement pour la coquille (jamais les réponses de l'API).

États de la page :

1. **Connexion** : champ email + bouton « Recevoir mon lien » ; message neutre après envoi ; rappel « Pas encore d'espace ? Inscrivez votre établissement » → `index.html#artisans`.
2. **Ouverture du lien** : lecture de `#jeton`, `history.replaceState` pour l'effacer, appel `/api/espace/session` ; en cas d'échec, « Lien expiré ou déjà utilisé » + bouton pour en redemander un.
3. **Tableau de bord** : onglets *Nouvelles* (pastille avec le nombre), *En cours* (acceptées), *Closes* ; chaque demande en carte : date et créneau, type, besoin, coordonnées du client (lien `mailto:` / `tel:`), boutons **Accepter** / **Décliner** / **Clôturer** avec un champ message (600 caractères, compteur), confirmation avant envoi.
4. **Ma fiche** : réutilise le formulaire de `sendModif` (`js/app.js`) en module partagé, sans le champ « votre email » ; affiche les propositions en attente de validation.
5. **Déconnexion**.

Accessibilité (en lien avec L7) : libellés explicites, `aria-live` pour les messages d'envoi, focus déplacé sur le titre de chaque état, onglets au clavier (`role="tablist"`), contrastes du design system.

Côté client : le texte de la modale RDV (« Phase pilote : votre demande est transmise à l'établissement par l'équipe Providelly ») devient « … transmise à l'établissement (directement s'il a activé son espace) ». Le consentement actuel (« transmises à l'établissement concerné ») couvre déjà ce cas ; la page `#confidentialite` ajoute l'espace artisan (accès de l'établissement aux coordonnées des demandes qui lui sont adressées).

## 8. Tests prévus (L4, `tests/worker.test.mjs` + `tests/d1.mjs`)

- `/api/espace/lien` : même réponse pour un email inconnu, un compte suspendu, un compte actif ; un jeton créé seulement dans le dernier cas ; limite par email.
- `/api/espace/session` : jeton valide → cookie `__Host-` HttpOnly Secure SameSite=Strict ; jeton réutilisé, expiré, inconnu → 401 ; la base ne contient que des hachés.
- Accès sans cookie, avec cookie inconnu, révoqué, expiré, ou compte suspendu → 401.
- Isolation : l'artisan A ne voit pas et ne peut pas modifier une demande du SIREN B (404) ; une demande sans SIREN n'apparaît chez personne.
- Réponse de l'artisan : statut et réponse visibles par `/api/rdv/suivi` avec le code du client ; `repondu_par = 'artisan'` ; statut hors liste refusé.
- POST sans `Origin` correct → 403.
- Admin : ouverture refusée sans SIREN valide ou si un compte actif existe ; suspension → sessions révoquées ; lien admin utilisable une seule fois.
- Les tests existants (18) restent verts ; la fonction factorisée de réponse garde le comportement actuel de l'admin.

## 9. Décisions à prendre par le propriétaire

1. **Domaine + Resend** : acheter `providelly.fr` (ou autre) et le vérifier chez Resend, sinon liens transmis à la main par l'admin.
2. **Publication directe** des champs pratiques de fiche pour les comptes vérifiés (§ 6) : oui / non.
3. **Coordonnées du client** visibles par l'artisan dans l'espace (prévu : oui, c'est l'objet de la demande et le consentement le couvre).
4. **Conservation** : durée des demandes, jetons et sessions, et nettoyage (aujourd'hui aucune suppression automatique ; la route `/api/admin/purge` existe mais n'est jamais appelée par une tâche).
5. Moyens de vérification acceptés par l'équipe (§ 3) : la liste proposée suffit-elle pour le pilote ?

## 10. Découpage

- **L4** : migration 0003 (+ `schema.sql`), fonction de réponse factorisée, routes `/api/espace/*` et `/api/admin/comptes/*`, tests du § 8. Appliquer 0003 en distant avant le déploiement.
- **L5** : `artisan.html`, `js/artisan.js`, formulaire de fiche partagé, onglet « Comptes » dans `admin.html`, textes RDV et confidentialité, entrée dans le service worker ; parcours vérifié en local (`wrangler dev`, lien généré par l'admin).

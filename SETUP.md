# Providelly — configuration & exploitation

Plateforme de mise en relation entre **artisans de l'alimentaire vérifiés** et particuliers.
Hébergement : **Cloudflare Workers** (statique + API) + **D1** (base SQLite). C'est l'hébergeur le plus adapté : gratuit à cette échelle, base intégrée, réseau mondial, déploiement en une commande.

- Site : https://providelly.erroir-irect.workers.dev
- Admin : https://providelly.erroir-irect.workers.dev/admin
- Dépôt : https://github.com/kerobero0311/providelly (ex-terroir-direct, renommé le 08/12/2026)

## 1. Données RÉELLES et vérifiées

| Donnée | Source | Statut |
|---|---|---|
| Nom, adresse, SIREN, activité (NAF), **taille (effectifs)**, date de création, actif | API Recherche d'entreprises / SIRENE (data.gouv.fr) | ✅ importé, vérifié |
| **Bio** | Agence Bio (via l'API entreprises) | ✅ affiché |
| Géolocalisation (carte) | SIRENE | ✅ réel |
| Téléphone, email, site, horaires, régimes, réseaux, photos | **l'établissement** (formulaire « Compléter / modifier » → validation admin) | ⏳ se remplit |
| Avis & notes | **clients** (natifs) ou **Google Places** (option, voir §4) | ⏳ |

### Importer un département (vraies entreprises)
```
import.bat 60        REM Oise (déjà fait : 948 entreprises)
import.bat 75        REM Paris
import.bat 59        REM Nord
```
ou directement :
```
py scripts\import_reel.py 60 scripts\import_reel.sql
wrangler d1 execute terroir-direct --remote --file=scripts\import_reel.sql
```
L'import est **cumulatif** (INSERT OR REPLACE sur le SIREN) : relancer sur d'autres départements agrandit la base.
Départements déjà faits : `docs/import-progress.txt` (y ajouter chaque nouveau code).

**Ensuite, chercher les photos** : une fiche sans vraie photo reste masquée de l'annuaire. Pour les seuls nouveaux départements (lot nommé ici `18`) :
```
mkdir scripts\_photos\18
npx wrangler d1 execute terroir-direct --remote --json --command "SELECT siren, lat, lon FROM artisans_reels WHERE departement IN ('18')" > scripts\_photos\18\positions.json
node scripts\photos_reelles.mjs chercher 18
node scripts\photos_reelles.mjs sql 18
npx wrangler d1 execute terroir-direct --remote --file=scripts\_photos\18\sql\lot-001.sql
```
Lancer ces commandes dans `cmd` : PowerShell 5 enregistre `positions.json` en UTF-16, illisible par le script.

## 2. Déploiement
```
deploy.bat           REM = wrangler deploy
```

## 3. Administration
- Page `/admin`, connexion par **jeton** (secret Cloudflare `ADMIN_TOKEN`).
- Onglets : **Demandes de RDV**, **Inscriptions**, **Modifications** (valider/refuser les infos proposées par les établissements → appliquées sur le site).
- Changer le jeton : `wrangler secret put ADMIN_TOKEN`

## 4. Notifications email (à activer)
Le code envoie un email à chaque demande (RDV, inscription, modification) **si** ces secrets sont définis :
```
wrangler secret put RESEND_API_KEY     REM clé API Resend (resend.com)
wrangler secret put NOTIFY_EMAIL       REM votre email de réception
wrangler secret put NOTIFY_FROM        REM optionnel : "Providelly <contact@votre-domaine.fr>"
```
Resend nécessite un **domaine vérifié** pour envoyer à des tiers (sinon envoi limité à votre propre adresse).

## 5. Avis/notes/photos réels via Google Places (option)
Route `GET /api/places?q=<nom ville>` — renvoie note, nombre d'avis, avis, horaires **en direct** (sans stockage, conforme aux CGU Google). À activer :
```
wrangler secret put GOOGLE_API_KEY     REM clé Google Cloud (API Places activée, facturation requise)
```

## 6. Base de données (D1)
Schéma complet dans `schema.sql`. Tables : `artisans_reels`, `demandes_rdv`, `inscriptions`, `modifications`, `overrides`.
```
wrangler d1 execute terroir-direct --remote --file=schema.sql   REM (ré)initialiser le schéma
```

**Mise à jour v0.4 (suivi des RDV) — base existante, une seule fois, AVANT `deploy.bat` :**
```
wrangler d1 execute terroir-direct --remote --file=migrations/0002_suivi_rdv.sql
```
Ajoute les colonnes `siren`, `creneau`, `tel`, `code`, `reponse`, `consentement`, `maj_le` (demandes) et `siren` (inscriptions). Sans elle, les nouvelles demandes de RDV échouent. Ne pas l'exécuter sur une base neuve créée avec le `schema.sql` actuel.

## 7. Dossier PPI
Les rendus du cours, adaptés à Providelly (dossier de pilotage, PPI11, PPI15, plan de veille, veille IE, pitch, déclaration IA), sont dans `docs/ppi/` (non publiés sur le web) ; voir `docs/ppi/LISEZMOI.txt`. Ils se régénèrent avec `py -I docs/ppi/_sources/build_ppi.py`.

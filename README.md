# Providelly

> Les artisans de bouche **vérifiés**, près de chez vous.

Providelly relie les particuliers aux **artisans de bouche** (boulangers, bouchers, charcutiers-traiteurs, pâtissiers, fromagers, primeurs) autour d'une promesse : **la confiance vérifiée**. On y **trouve** un artisan vérifié au registre officiel, on lui **adresse une demande** (commande sur-mesure, retrait, dégustation, traiteur) et on **suit sa réponse** avec un code — sans compte ni commission.

Projet du Groupe 3 (UniLaSalle Beauvais, module Pilotage de projet innovant et concours Uni4Challenge), **issu du recentrage de PrestaConnect** (mise en relation généraliste avec des artisans) sur les métiers de bouche, après la veille de la filière alimentaire. Les rendus PPI sont dans [`docs/ppi/`](docs/ppi/LISEZMOI.txt).

## 💡 L'innovation : le « Passeport de Confiance »

Là où les plateformes existantes se reposent sur des avis (fragiles) ou se limitent à la vente, Providelly **s'appuie sur des données officielles** :

- **Aujourd'hui** : existence de l'entreprise (SIREN, activité NAF, taille, date de création — répertoire SIRENE de l'INSEE) et certification **Bio** (Agence Bio) ; disponibilités, services et horaires complétés par l'artisan et publiés après vérification.
- **Feuille de route** : agrément sanitaire CE (listes officielles des établissements agréés), Label Rouge et AOP (INAO), Score Terroir.

La confiance devient **vérifiable**, pas déclarative.

## Positionnement (issu de la veille)

La veille a montré une place vide : **personne ne combine mise en relation + prise de rendez-vous + confiance vérifiée** pour les métiers de bouche.

| Acteur | Ce qu'il fait | Limite |
|---|---|---|
| La Belle Assiette | Chefs à domicile | Avis fragiles, pas d'artisans locaux |
| GoCater | Traiteur B2B | Pas de particuliers, pas de RDV |
| Pourdebon | Vente de produits | Commission élevée, pas de RDV |
| La Ruche qui dit Oui | Points de retrait | Pas de RDV individuel |
| Agrilocal | Producteurs ↔ cantines | B2B uniquement |

→ **Providelly** occupe cet espace : annuaire vérifié **+** demande de rendez-vous suivie **+** retrait en boutique, en circuit court et sans commission.

## Structure du projet

```
Providelly/
├─ index.html        # page principale
├─ admin.html        # tableau de bord administrateur (/admin)
├─ connexion.html, compte.html, artisan.html  # connexion, espace particulier, espace artisan
├─ css/styles.css    # design system (palette terroir, responsive)
├─ js/app.js         # annuaire, carte, fiches, modales RDV / inscription / modification
├─ src/index.js      # Cloudflare Worker : API + service des fichiers statiques (comptes.js : comptes et espaces ; seo.js : pages et sitemap)
├─ schema.sql        # structure de la base D1
├─ scripts/          # import_reel.py : extraction SIRENE d'un département
├─ migrations/       # migrations D1 à appliquer sur la base existante
├─ tests/            # tests du Worker (node --test, base SQLite en mémoire)
├─ deploy.bat        # mise en ligne (wrangler deploy)
├─ import.bat        # import d'un département : import.bat 60
├─ SETUP.md          # configuration et exploitation détaillées
├─ docs/             # routine, suivi des imports ; docs/ppi : rendus PPI (non servis par le site)
├─ communication/    # kit de lancement : visuels, vidéos, affiche A4 + QR, textes, calendrier 4 semaines
└─ assets/           # image de partage Open Graph (1200×630)
```

## Lancer en local

Ouvrir `index.html` dans un navigateur affiche l'interface seule ; l'annuaire réel passe par l'API du Worker :

```bash
wrangler dev
# puis http://localhost:8787
```

## Tests

```bash
npm test         # parcours complet : recherche, demande de RDV, réponse, suivi, fiche, RGPD, migration
npm run check    # syntaxe des scripts
```
Node 22.5 ou plus récent (module `node:sqlite`), aucune dépendance à installer.

## Statut

- **25/12/2026** — Préparation de la fin des tests (15/01) et de l'oral (25/01) : sécurité (lien de connexion à usage unique même en cas de double clic, limites anti-abus, nom officiel de l'artisan dans les emails), accessibilité des espaces (0 défaut axe sur 21 écrans), performance (D1 : index et mémorisation des comptages, migration `0006` à appliquer en ligne), cahier de recette (`docs/recette-2026-12-25.md`), démo de l'oral (`docs/demo-oral.md` + vidéo de secours), modèles d'emails testés. Non publié.
- **05/12/2026** — Contrôle sanitaire officiel (Alim'confiance, `GET /api/hygiene?siren=`) affiché sur chaque fiche ; signes de qualité et n° d'agrément déclarés par l'artisan (vérifiés avant publication) ; précommandes de fêtes ; boîte à outils numérique pour les artisans. Rendus PPI jusqu'au PPI23 dans `docs/ppi/`.

- **v0.4.1** — kit de communication (`communication/`) et aperçu de partage Open Graph (image 1200×630, `twitter:card` grand format).
- **v0.4** (fusionnée dans `main` le 02/12/2026) — alignement sur le cahier des charges PPI :
  - **Demande de rendez-vous** liée à l'établissement (SIREN) : objet, date, créneau, besoin, consentement ; **code de suivi** `TD-XXXX-XXXX` et page « Suivre ma demande » (`#suivi`).
  - **Réponse de l'artisan** (acceptée / déclinée + message) saisie dans l'admin, relayée par email au client si Resend est configuré (phase pilote « concierge »).
  - **Fiche complétée** par l'établissement : spécialités, disponibilités, services, régimes, email.
  - Filtre **« Pilote : Oise »**, page **données personnelles & mentions** (`#confidentialite`), purge RGPD (> 12 mois) dans l'admin, indicateurs SMART (fiches complétées, RDV aboutis).
  - Sécurité : échappement HTML des données affichées, jeton admin comparé à temps constant.
  - ⚠ Avant de déployer : appliquer `migrations/0002_suivi_rdv.sql` sur la base (voir SETUP.md §6).
- **v0.3** — Front complet + **back-end réel** (Cloudflare Worker + base **D1**), voir [SETUP.md](SETUP.md).
  - **Entreprises réelles** issues de SIRENE (plus de 50 000, département par département, suivi dans `docs/import-progress.txt`).
  - Recherche, pagination, carte et facettes calculées côté serveur ; tri par distance et bouton « Autour de moi ».
  - Pages profil dédiées par artisan (`#artisan/slug`) avec mini-carte.
  - **API** : `GET /api/artisans`, `/api/artisan`, `/api/facets`, `/api/stats`, `/api/health`, `/api/rdv/suivi` ; `POST /api/rdv`, `/api/inscription`, `/api/modification`, `/api/chat` — enregistrés en base D1, avec limitation anti-spam par adresse IP.
  - **Administration** (`/admin`) : demandes, inscriptions, modifications à valider, messagerie.
- À venir : envoi réel des emails (domaine providelly.fr et Resend), import des listes officielles INAO / agréments, photos jointes aux demandes. (Espace artisan avec connexion : fait le 08/12.)

### Back-end — mise en route

```bash
wrangler d1 create terroir-direct
wrangler d1 execute terroir-direct --remote --file=schema.sql
wrangler deploy
```

Le binding D1 est `DB`, les assets statiques `ASSETS` (voir `wrangler.jsonc`).

## Mentions

Projet étudiant — **Groupe 3, FISA4 Alimentation & Santé, UniLaSalle Beauvais**.
Les entreprises affichées proviennent des **données publiques SIRENE** (INSEE, via l'API Recherche d'entreprises) ; téléphone, horaires et autres compléments sont renseignés par les établissements eux-mêmes, après validation.

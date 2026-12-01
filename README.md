# Terroir Direct

> Les artisans de bouche **vérifiés**, près de chez vous.

Terroir Direct relie les particuliers aux **artisans de bouche** (boulangers, bouchers, charcutiers-traiteurs, fromagers, chefs à domicile, primeurs) autour d'une seule promesse : **la confiance vérifiée**. On y **découvre** un artisan, on **réserve** un rendez-vous et on **commande** en circuit court — au même endroit.

Projet repensé de A à Z à partir d'une **veille marché de la filière alimentaire** (PPI10 — Intelligence économique, UniLaSalle Beauvais, Groupe 3).

## 💡 L'innovation : le « Passeport de Confiance »

Là où les plateformes existantes se reposent sur des avis (fragiles) ou se limitent à la vente, Terroir Direct **vérifie chaque artisan via des données officielles** et les affiche :

- **Agrément sanitaire CE** — numéro vérifié pour la transformation alimentaire.
- **Labels de qualité** — Bio, Label Rouge, AOP/AOC, MOF, Collège Culinaire.
- **Statut d'entreprise** — existence et santé via les registres (Infogreffe / INSEE).
- **Score Terroir** — part de circuit court et distance à l'assiette.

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

→ **Terroir Direct** occupe cet espace : annuaire vérifié **+** RDV **+** marketplace circuit court.

## Structure du projet

```
TerroirDirect/
├─ index.html        # page principale
├─ admin.html        # tableau de bord administrateur (/admin)
├─ css/styles.css    # design system (palette terroir, responsive)
├─ js/app.js         # annuaire, carte, fiches, modales RDV / inscription / modification
├─ src/index.js      # Cloudflare Worker : API + service des fichiers statiques
├─ schema.sql        # structure de la base D1
├─ scripts/          # import_reel.py : extraction SIRENE d'un département
├─ deploy.bat        # mise en ligne (wrangler deploy)
├─ import.bat        # import d'un département : import.bat 60
├─ SETUP.md          # configuration et exploitation détaillées
├─ docs/             # routine, suivi des imports, dossier PPI
└─ assets/           # (logos, images à venir)
```

## Lancer en local

Ouvrir `index.html` dans un navigateur affiche l'interface seule ; l'annuaire réel passe par l'API du Worker :

```bash
wrangler dev
# puis http://localhost:8787
```

## Statut

- **v0.3** — Front complet + **back-end réel** (Cloudflare Worker + base **D1**), voir [SETUP.md](SETUP.md).
  - **Entreprises réelles** issues de SIRENE (environ 56 900, département par département, suivi dans `docs/import-progress.txt`).
  - Recherche, pagination, carte et facettes calculées côté serveur ; tri par distance et bouton « Autour de moi ».
  - Pages profil dédiées par artisan (`#artisan/slug`) avec mini-carte.
  - **API** : `GET /api/artisans`, `/api/artisan`, `/api/facets`, `/api/stats`, `/api/health` ; `POST /api/rdv`, `/api/inscription`, `/api/modification`, `/api/chat` — enregistrés en base D1, avec limitation anti-spam par adresse IP.
  - **Administration** (`/admin`) : demandes, inscriptions, modifications à valider, messagerie.
- À venir : comptes artisans authentifiés, vérification automatique de l'agrément/labels via API officielles, notifications email.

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

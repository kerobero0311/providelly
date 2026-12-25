# Performance et quota D1 — 25/12/2026 (tâche P4, lot L8)

## Pourquoi : quota D1 dépassé le 25/12

Cloudflare a signalé le 25/12 (13 h 27 UTC) le dépassement de la limite quotidienne d'opérations D1 du compte.
Le code explique ce dépassement. **Chaque requête de l'annuaire lit toute la table des fiches** (≈ 57 000 lignes),
plus une recherche de photo par fiche, à cause du filtre « vraie photo » (`avecPhoto()`, ajouté le 09/12).

Une visite de l'accueil déclenche 7 de ces lectures complètes :

| Appel | Requêtes | Plan SQLite avant |
|---|---|---|
| `/api/facets` | total, régions, métiers | 3 parcours complets |
| `/api/artisans?per_page=24` (liste) | total + 24 fiches triées par nom | 2 parcours complets + tri |
| `/api/artisans?per_page=300` (carte) | total + 300 fiches | 2 parcours complets + tri |

Estimation (pas une mesure Cloudflare) : de l'ordre de 400 000 à 800 000 lignes lues par visite de l'accueil.
La formule gratuite de D1 autorise 5 millions de lignes lues par jour, soit **une dizaine de visites**.
Les robots qui lisent les plans du site (`/sitemaps/…`, mêmes parcours) s'y ajoutent. Sur l'adresse `workers.dev`,
le cache `caches.default` du code ne garde rien.

Autres consommateurs relus, sans effet notable : la tâche planifiée quotidienne (16 h UTC, une requête sur les rendez-vous
du lendemain, index `idx_rdv_date`), l'anti-spam (1 lecture + 1 écriture par appel), `/api/photos` (40 SIREN au plus).

## Mesure avant / après

Base de mesure : base SQLite au volume réel (56 878 fiches, 64 % avec photo). Les 948 fiches de l'Oise de la base locale
sont recopiées avec d'autres SIREN. Compteur : instructions de la machine SQLite (moins il y en a, moins de lignes lues).

| Requête | Avant | Après (index de la migration 0006) |
|---|---|---|
| Liste, 24 fiches triées par nom | 1 441 500 | 1 600 |
| Carte, 300 fiches | 1 476 200 | 17 000 |
| Département 60, 24 fiches | 1 555 300 | 1 600 |
| Total, régions, métiers (×4 par visite) | 1,3 à 1,7 million chacune | inchangé au 1er appel, **0 ensuite** (mémoire 5 à 10 min) |

Modifications :

1. **Mémoire courte dans le Worker** (`memo()` dans `src/commun.js`) : facettes 10 min, total d'une recherche 5 min,
   plan du site 1 h. Une mémoire par instance et par base. La recherche « près de moi » reste comptée à chaque fois.
2. **`/api/facets`** envoie `Cache-Control: public, max-age=600` : le navigateur ne redemande pas pendant 10 min.
3. **Migration `0006_index_annuaire.sql`** : 3 index (nom ; département + nom ; métier + nom), sans toucher aux données.
   Le tri par nom suit l'index et s'arrête après 24 ou 300 fiches. Le code marche aussi sans la migration, mais sans ce gain.
4. **Cache navigateur de 7 jours** sur `/css/*`, `/js/*`, `/icons/*` (`_headers`). Tous les appels portent `?v=` ;
   un test le vérifie. Règle : changer `?v=` à chaque modification d'un CSS ou d'un JS.

Tests : `tests/performance.test.mjs` (4 tests), suite complète 67/67, `npm run check` OK.

## Page, polices, images (relu, pas changé)

- Accueil servi en local : 8 requêtes vers le site, 362 Ko non compressés (JS 266 Ko dont Leaflet, CSS 72 Ko).
  Mesure locale, sans compression ni réseau réel. Le chargement des polices, de Leaflet et des photos externes
  n'a pas été compté.
- Polices : Google Fonts avec `display=swap` et `preconnect`, déjà en place. Les héberger sur le site ferait gagner une
  connexion : pas fait (gain faible, risque de rendu).
- Images : vignettes Panoramax chargées en différé (`loading="lazy"`) ; l'image de partage (242 Ko) n'est pas chargée
  par la page.

## À faire par Antoine (accord requis)

1. Appliquer la migration **0006** (jamais 0002 à 0005) :
   `npx wrangler d1 execute terroir-direct --remote --file=migrations/0006_index_annuaire.sql`
2. Puis déployer le Worker (`npx wrangler deploy`). Attendre la remise à zéro du quota D1 (minuit UTC).
3. Suivre « D1 → Metrics → Rows read » dans le tableau de bord Cloudflare le lendemain, pour vérifier la baisse.

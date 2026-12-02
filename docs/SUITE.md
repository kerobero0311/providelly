# Suite du projet — feuille de route des sessions de continuation

Lue et tenue à jour par la tâche planifiée « TerroirDirect — continuation » (une session par jour).
Chaque session prend **le premier lot non coché**, le réalise, coche la case, ajoute une ligne au journal en bas.

## Règles

- Tout se fait dans `C:\Users\kerob\Desktop\Claude\Projects\TerroirDirect`, branche `main`. Pas de nouveau dossier ni worktree.
- Un lot = un changement ciblé, testé (`npm test` + `npm run check` doivent passer), commité.
- **Publication** : voir la ligne « Publication autorisée » ci-dessous. Tant qu'elle vaut `non`, on commit en local seulement :
  ni `git push`, ni `wrangler deploy`, ni `wrangler d1 execute --remote`.
- Jamais de suppression de données D1, jamais de secrets dans le dépôt, jamais de `push --force`.
- Le dépôt GitHub `kerobero0311/terroir-direct` est **public** : ne pas y ajouter de nouvelles données personnelles (noms d'étudiants, emails, téléphones).

**Publication autorisée : non** (décision du propriétaire attendue : migration 0002 sur la base distante + rendus PPI nominatifs dans un dépôt public)

## Lots

- [ ] **L1 — Vérification de la fusion du 02/12** : ouvrir le site en local (`npx wrangler dev`, base locale), parcourir accueil → recherche → fiche → demande de RDV → suivi `#suivi` → `#confidentialite` ; vérifier l'aperçu Open Graph (balises `og:*` cohérentes avec la nouvelle description). Corriger ce qui casse.
- [ ] **L2 — Textes de communication** : relire `communication/textes.md` et `calendrier-4-semaines.md` contre le positionnement recentré (demande de RDV / commande sur-mesure avec code de suivi, pas de paiement en ligne). Harmoniser.
- [ ] **L3 — Espace artisan (conception)** : rédiger `docs/espace-artisan.md` (connexion par lien magique email, l'artisan répond lui-même aux demandes, modèle de données, migration 0003 prévue). Pas de code.
- [ ] **L4 — Espace artisan (API)** : migration `0003`, routes Worker (lien de connexion, liste et réponse aux demandes de son SIREN), tests.
- [ ] **L5 — Espace artisan (interface)** : page artisan.html + js, réutilise le design system ; tests du parcours.
- [ ] **L6 — Signes de qualité et agrément sanitaire** : champs dans la fiche complétée (Label Rouge, AOP/IGP, Bio, Artisan, agrément sanitaire n°) + filtre ; validation admin ; tests.
- [ ] **L7 — Accessibilité** : audit clavier / contrastes / libellés ARIA de `index.html` et `admin.html`, corrections.
- [ ] **L8 — Performance** : poids de la page, polices, images (`assets/`), cache du Worker ; mesurer avant/après.
- [ ] **L9 — Imports SIRENE suivants** (seulement si publication autorisée) : suivre `docs/ROUTINE.md` étape 1.
- [ ] **L10 — Bilan** : mettre à jour README (Statut), proposer la suite de lots dans ce fichier.

## À faire par le propriétaire

- Décider la publication (push GitHub + `wrangler d1 execute terroir-direct --remote --file=migrations/0002_suivi_rdv.sql` puis `wrangler deploy`).
- Décider si `docs/ppi/` (noms des membres du groupe) doit rester dans le dépôt public.

## Journal

- 02/12/2026 — Fusion de `nuit/terroir-1` (PPI, suivi RDV, tests) dans `main` avec le kit de communication ; dossiers `TerroirDirect-nuit-1` et `_worktrees/TerroirDirect-ppi` retirés ; 10/10 tests OK. Commits locaux, non poussés.

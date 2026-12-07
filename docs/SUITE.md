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

**Publication autorisée : oui** (accord du propriétaire le 02/12/2026 ; migration 0002 appliquée en ligne, docs/ppi gardés dans le dépôt)

## Lots

- [x] **L1 — Vérification de la fusion du 02/12** : ouvrir le site en local (`npx wrangler dev`, base locale), parcourir accueil → recherche → fiche → demande de RDV → suivi `#suivi` → `#confidentialite` ; vérifier l'aperçu Open Graph (balises `og:*` cohérentes avec la nouvelle description). Corriger ce qui casse.
- [x] **L2 — Textes de communication** : relire `communication/textes.md` et `calendrier-4-semaines.md` contre le positionnement recentré (demande de RDV / commande sur-mesure avec code de suivi, pas de paiement en ligne). Harmoniser.
- [x] **L3 — Espace artisan (conception)** : rédiger `docs/espace-artisan.md` (connexion par lien magique email, l'artisan répond lui-même aux demandes, modèle de données, migration 0003 prévue). Pas de code.
- [ ] **L4 — Espace artisan (API)** : migration `0003`, routes Worker (lien de connexion, liste et réponse aux demandes de son SIREN), tests.
- [ ] **L5 — Espace artisan (interface)** : page artisan.html + js, réutilise le design system ; tests du parcours.
- [x] **L6 — Signes de qualité et agrément sanitaire** (05/12, en partie : déclaratif vérifié + contrôle Alim'confiance ; reste l'import des listes officielles INAO / agréments) : champs dans la fiche complétée (Label Rouge, AOP/IGP, Bio, Artisan, agrément sanitaire n°) + filtre ; validation admin ; tests.
- [ ] **L7 — Accessibilité** : audit clavier / contrastes / libellés ARIA de `index.html` et `admin.html`, corrections.
- [ ] **L8 — Performance** : poids de la page, polices, images (`assets/`), cache du Worker ; mesurer avant/après.
- [ ] **L9 — Imports SIRENE suivants** (seulement si publication autorisée) : suivre `docs/ROUTINE.md` étape 1.
- [ ] **L10 — Bilan** : mettre à jour README (Statut), proposer la suite de lots dans ce fichier.

## À faire par le propriétaire

- Kit visuel (`communication/affiche/affiche-A4.png|pdf`, captures, vidéos) : produit avant le recentrage, il montre encore « Agrément sanitaire & labels affichés », « réservez un créneau ou commandez » et « Passeport de Confiance : agrément, labels, statut ». À régénérer (pas de générateur dans le dépôt) avant toute impression ou publication.

## Journal

- 02/12/2026 — Fusion de `nuit/terroir-1` (PPI, suivi RDV, tests) dans `main` avec le kit de communication ; dossiers `TerroirDirect-nuit-1` et `_worktrees/TerroirDirect-ppi` retirés ; 10/10 tests OK. Commits locaux, non poussés.
- 02/12/2026 — Publication autorisée : migration 0002 appliquée sur la D1 distante, main poussé, Worker déployé.
- 03/12/2026 — L1 fait : parcours vérifié en local (`wrangler dev`, base locale = schema.sql + import Oise, 948 fiches) : accueil → recherche « Beauvais » (90 résultats) → fiche → demande de RDV (code TD-XXXX-XXXX reçu) → suivi → `#suivi` et `#confidentialite` en accès direct, admin servi ; rien de cassé. Corrections : date du suivi affichée en JJ/MM/AAAA (au lieu d'ISO), ajout de `og:image:alt` (balises og:* déjà cohérentes avec la nouvelle description). Le service worker ne s'enregistre pas sous `wrangler dev` dans le navigateur intégré mais fonctionne en ligne (vérifié). Tests 10/10, check OK. Notes pour plus tard : L7 — dans la modale RDV, la case de consentement et les listes (créneau, régime) n'ont pas de libellé accessible correct ; L8 — un visiteur peut garder un ancien app.js en cache (stratégie du service worker).
- 04/12/2026 — L2 fait : `communication/textes.md` et `calendrier-4-semaines.md` harmonisés avec le positionnement recentré (demande de RDV / commande sur-mesure suivie avec un code, aucun paiement en ligne, on règle chez l'artisan ; transmission par l'équipe en phase pilote). Promesses ramenées à ce qui se vérifie aujourd'hui (SIRENE, Bio ; agrément sanitaire, Label Rouge, AOP « bientôt ») ; « labels » retiré des champs que l'artisan complète ; règles de rédaction ajoutées. Chiffres revérifiés sur `/api/facets` en ligne (56 878 fiches, 14 métiers, 12 régions). Tests 10/10, check OK. Reste : affiche et visuels à régénérer (voir « À faire par le propriétaire ») ; le README parle encore de « marketplace circuit court » (à revoir en L10). Modifications PPI non commitées d'une autre session (docs/ppi, dossier partagé) laissées intactes, hors de ce commit.
- 04/12/2026 — Hors lots, à la demande du propriétaire : décisions du PPI14 (veille réglementaire) appliquées au site. Fenêtre « Comment sont classés les résultats » (#classement, lien sous le compteur et en pied de page) ; fenêtre « Ce que nous vérifions » (#verification : SIRENE, Bio, appellation boulanger, hygiène = Alim'confiance, agrément pas obligatoire au détail) ; mentions légales complétées (hébergeur Cloudflare, LCEN art. 1-1 II, sans nom d'étudiant) ; fiche : « Activité déclarée », pas d'avis affichés pour les vraies fiches, lien « Signaler » qui pré-remplit la messagerie ; tri en mode serveur limité aux ordres réellement appliqués (nom, distance) ; import SIRENE : exclusion des entreprises en diffusion partielle (0 cas dans la base en ligne au 04/12) ; versions ?v= sur CSS/JS (ancien app.js en cache, note L8). Non fait : purge programmée des demandes (règle « jamais de suppression D1 » de ce fichier : à décider par le propriétaire). Tests 10/10, check OK.
- 05/12/2026 — Hors lots, à la demande du propriétaire (étude des besoins, PPI23) : route `/api/hygiene` (contrôles officiels Alim'confiance par SIREN, export ouvert DGAL, cache 24 h) affichée sur chaque fiche ; signes de qualité et n° d'agrément saisis par l'artisan (vocabulaire contrôlé, format vérifié, validation admin) ; type de demande « Précommande pour les fêtes » ; boîte à outils numérique (France Num, CMA, Alim'confiance) dans « Pour les artisans » ; cache PWA et ?v= renouvelés. Rendus : PPI23 (marché, besoins, PESTEL, guides d'entretien), dossier de pilotage à jour ; rendus PPI3, PPI13, PPI14, PPI22, AFP et Plan de veille V2 commités. Tests 18/18, check OK. Poussé et déployé.
- 07/12/2026 — L3 fait : `docs/espace-artisan.md` (sans code). Compte = SIREN ↔ email ouvert par l’admin après vérification (SIRENE ne donne pas d’email) ; connexion par lien magique (jeton haché, usage unique 15 min, `#jeton` en fragment) puis cookie `__Host-` HttpOnly SameSite=Strict + contrôle Origin ; routes `/api/espace/*` et `/api/admin/comptes/*` ; migration 0003 uniquement additive (comptes, jetons, sessions, `repondu_par`, `compte_id`, index `demandes_rdv(siren)`) ; tests prévus pour L4 ; maquette d’`artisan.html` pour L5. **Bloquant pour l’envoi des liens** : Resend sans domaine vérifié n’écrit qu’au titulaire du compte → repli prévu (lien généré par l’admin). Décisions au propriétaire au § 9 (domaine, publication directe des champs pratiques, conservation). Tests 18/18, check OK.

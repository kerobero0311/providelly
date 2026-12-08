# Nuit TerroirDirect — passe 2 (04/12/2026)

Branche `nuit/terroir-2`, dossier `TerroirDirect-nuit-2`, partie de `main` (142ba37).
Rien n'a été fusionné ni poussé, rien n'a été déployé. PrestaConnect n'a été que lu.

## Point de départ

La passe 1 n'a rien laissé : pas de branche `nuit/terroir-1`, pas de dossier `TerroirDirect-nuit-1`, pas de rapport.
Cette passe a donc fait l'audit complet. Le nom `nuit/terroir-1` désigne aussi une ancienne branche, fusionnée et supprimée le 02/12 (voir `docs/SUITE.md`).

## Ce qui est fait (5 commits)

| Commit | Contenu |
|---|---|
| `534c0e2` Données | Un SIREN commençant par 0 perdait ses zéros (`Number(siren)`) : l'ouverture d'une fiche par lien direct échouait. Corrigé (`padStart(9, "0")`). Chiffres de la section « artisans » alignés sur le dossier PPI : « 38 000 » attribué à Agreste 2024 (boulangerie-pâtisserie et charcuterie, et non « tout l'artisanat alimentaire ») ; « 10–13 % », sans source dans le dossier, remplacé par « ≈ 16 Md€ de CA (Agreste, 2024) » ; sources ajoutées (INSEE, Altares, « toutes activités »). Carte d'exemple : « Statut Infogreffe » devient « Statut SIRENE », la source réelle. |
| `054e2e5` + `e925a50` Référencement | `robots.txt` (exclut `/admin` et `/api/`, déclare le sitemap), `sitemap.xml`, `llms.txt` (résumé, pages, API publique en lecture, sources, limites), JSON-LD `WebSite` + `Organization` dans `index.html`, `noindex` sur `admin.html`. Nouveau fichier `tests/seo.test.mjs` (5 tests de cohérence, indépendants des fins de ligne CRLF). `NUIT_*.md` ajouté à `.assetsignore`. |
| `fc221b7` Sécurité | Réponses de l'API en `no-store` + `nosniff` (le suivi et l'admin ne sont plus mis en cache). Fichier `_headers` pour les fichiers statiques : `nosniff`, `Referrer-Policy`, `Permissions-Policy` (géolocalisation limitée au site, utile pour « Autour de moi ») ; `/admin` en `noindex`, non encadrable, `no-store` ; `sw.js` en `no-cache`. Test ajouté. |
| `8eb9396` Accessibilité | Lien d'évitement « Aller à l'annuaire », libellé du champ de chat, `aria-expanded` sur le bouton de chat, focus rendu au bouton d'origine après fermeture de la modale, `loadMore` en `type="button"`, rôle de région pour la carte. |

## Ce qui est vérifié

- `npm test` : 15/15 (10 avant, + 5 tests de référencement ; le test de santé vérifie aussi les nouveaux en-têtes).
- `npm run check` : OK.
- Build : `wrangler deploy --dry-run` OK (rien n'est publié).
- En local (`wrangler dev`, port 8799) : les en-têtes de `_headers` sont appliqués sur `/`, `/admin`, `/sw.js`, `robots.txt` et `llms.txt` ; `/_headers` et `NUIT_TERROIR_passe2.md` répondent 404 (non servis).
- Navigateur intégré : le lien d'évitement apparaît au premier Tab ; la modale de RDV prend le focus, Échap la ferme et rend le focus au bouton ; le JSON-LD se lit ; les nouveaux chiffres s'affichent.
- La base locale de ce dossier est vide : l'API répond 500 et le site passe en mode démo, comme prévu. Le parcours avec données réelles n'a donc pas été refait (fait au lot L1 le 03/12).

## Suite prioritaire

1. **Fusionner `nuit/terroir-2` dans `main`** après relecture. Conflits possibles avec la tâche quotidienne (prochain lot : L3) sur `index.html` et `js/app.js`.
2. Après déploiement : vérifier les en-têtes en ligne (`curl -I`), puis soumettre `sitemap.xml` à Google Search Console.
3. **L7 (accessibilité)** : cette passe n'a fait que le minimum. Restent : piège du focus dans la modale, contrastes à mesurer, emoji porteurs de sens dans les boutons (« 📍 Autour de moi »), interface `admin.html`.
4. **L8 (performance)** : polices Google et Leaflet chargés depuis des serveurs tiers ; la stratégie « cache d'abord » du service worker peut servir un ancien `app.js` (le `no-cache` sur `sw.js` aide la mise à jour sans régler la cause) ; `sw.js` dit être généré par `_commun/outils/pwa.mjs`, un outil absent du dépôt.
5. Petit point de robustesse : `/api/admin/modifications/approve|reject` accepte un `id` non entier (`!id` seul). Sans risque réel (route protégée, requête paramétrée).

## Décisions laissées à l'utilisateur

- **Content-Security-Policy** : non ajoutée. Le site utilise des `onclick` en ligne et un script en ligne (enregistrement du service worker). Une CSP stricte demande de déplacer ces gestionnaires dans `app.js`. Une CSP avec `unsafe-inline` apporterait peu.
- **Cadrage du site** : `X-Frame-Options` n'est posé que sur `/admin`. La page publique reste intégrable, par exemple dans Moodle. À bloquer si ce n'est pas utile.
- **Statistique « 10–13 % de l'artisanat relève de l'alimentation »** : retirée faute de source dans le dossier PPI. Si le groupe a la source (CMA France ?), on peut la remettre en la citant.
- **Adresse canonique** `terroir-direct.erroir-irect.workers.dev` : reprise telle quelle dans le sitemap, `robots.txt`, `llms.txt` et le JSON-LD. Si un nom de domaine est prévu, il faudra changer ces quatre endroits (les tests le vérifient).
- Les modifications PPI non commitées dans le dossier principal (`docs/ppi`, dossier partagé) n'ont pas été touchées.

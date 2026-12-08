# Nuit TerroirDirect — passe 3 (04/12/2026)

Branche `nuit/terroir-3`, dossier `TerroirDirect-nuit-3`, partie de `nuit/terroir-2` (3510247).
Rien n'a été fusionné, poussé ni déployé. PrestaConnect et le dossier principal n'ont été que lus.

## Fait (1 commit)

`0e86fa7` Accessibilité et robustesse :
- piège du focus dans la modale : Tab et Maj+Tab restent dans la fenêtre ouverte ;
- emoji du bouton « 📍 Autour de moi » masqué aux lecteurs d'écran ;
- `/api/admin/modifications/approve|reject` : l'`id` doit être un entier positif (avant, `1.5` passait), test ajouté.

## Vérifié

- `npm test` : 16/16. `npm run check` : OK. `wrangler deploy --dry-run` : OK.
- Navigateur intégré (`wrangler dev`, port 8798) : Tab depuis le dernier élément revient au premier, Maj+Tab fait l'inverse, Échap ferme la modale.
- Version en ligne comparée à `main` : `index.html`, `admin.html`, JS, CSS, `sw.js` et le manifeste sont identiques. En ligne, il n'y a pas de `sitemap.xml` ni de `llms.txt` (404). Le `robots.txt` est celui de Cloudflare, et aucun en-tête de sécurité n'est envoyé. Tout cela arrive avec la fusion des passes 2 et 3.

## Pas fait (laissé à décider)

- Le service worker vient de `_commun/outils/pwa.mjs`, un outil extérieur au dépôt. Je ne l'ai pas modifié à la main.
- Content-Security-Policy : voir la passe 2 (il faut d'abord retirer les `onclick` en ligne).
- Contrastes et `admin.html` (lot L7) ; polices et Leaflet servis par des tiers (lot L8).

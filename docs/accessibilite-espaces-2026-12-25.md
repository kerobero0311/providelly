# Accessibilité des espaces et des pages d'établissement — 25/12/2026 (tâche P3, suite de L7)

Méthode : axe-core 4.12 (règles WCAG 2.0/2.1 A et AA + bonnes pratiques) dans Chromium sans interface, sur un serveur
local (Worker en mémoire, 948 fiches de l'Oise copiées de la base locale, dont 402 avec photo). Une vitrine **d'exemple**
(texte fictif, téléphone en 01 99) est publiée puis auditée dans chacune des 5 couleurs. Aucune donnée en ligne touchée.
Script de mesure gardé hors dépôt (dossier temporaire de la session).

## Écrans audités et résultat

| Écran | Avant | Après |
|---|---|---|
| Connexion (`connexion.html`) | 0 | 0 |
| Compte, non connecté, mobile 390 px | 0 | 0 |
| Compte, connecté, mobile | 0 | 0 |
| Espace artisan : tableau, demandes, vitrine, fiche | 0 | 0 |
| Espace artisan : QR code et affiches | 1 (ordre des titres : h1 puis h3) | 0 |
| Espace artisan : abonnement (bureau et mobile) | 8 (listes des formules en `#eaf0e3` sur blanc : contraste 1,16:1, texte presque invisible) | 0 |
| Page d'établissement sans vitrine | 0 | 0 |
| Page d'établissement, vitrine verte, bordeaux, bleue, ardoise | 1 chacune (type d'offre en ocre clair `#c6803f` sur blanc : 3,2:1) | 0 |
| Page d'établissement, vitrine ocre | 1 (bouton Partager `#a9652b` sur `#f0f0f0` : 4,02:1) | 0 |
| Fiche de l'accueil avec vitrine (5 couleurs) | 0 | 0 |

Corrections : `js/artisan.js` (listes des formules en `checklist--dark`, titres des supports en h2),
`css/espace.css` (type d'offre dans la couleur foncée de la vitrine, ocre de vitrine foncé en `#94551f` :
5,9:1 sur blanc, 5,1:1 sur `#f0f0f0`). Versions `?v=` et cache du service worker renouvelés.
Garde-fou ajouté dans `tests/accessibilite.test.mjs` (63/63 avec la suite complète).

## Non vérifié

- Écoute avec un vrai lecteur d'écran (NVDA, VoiceOver) : à faire par une personne.
- Parcours clavier complet des espaces (seul l'accueil a été rejoué au clavier en L7).
- Connexion Google et Microsoft réelles : les identifiants ne sont pas posés.

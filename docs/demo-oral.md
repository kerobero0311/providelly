# Démonstration de l'oral du 25/01/2027 (tâche P6)

Durée visée : **3 minutes**. Une personne manipule, une autre commente.
Toutes les données montrées sont **des exemples**, annoncés comme tels à l'oral : artisan fictif « Boulangerie Exemple
(démo) », adresse email `example.com`, téléphone en 01 99 (numéros réservés à la fiction).

## Scénario (8 étapes)

| # | Écran | Geste | Phrase clé | Temps |
|---|---|---|---|---|
| 1 | Accueil | Montrer le titre et le compteur de fiches | « Des artisans de bouche vérifiés au registre officiel. » | 15 s |
| 2 | Recherche | Taper une ville (ou « Exemple » en démo locale), Entrée | « On cherche près de chez soi. » | 15 s |
| 3 | Fiche | Ouvrir la fiche, faire défiler : SIREN, contrôle sanitaire, vitrine, horaires | « Ce qui est vérifié est séparé de ce que l'artisan déclare. » | 30 s |
| 4 | Demande | « Demander un rendez-vous » : date, créneau, email, besoin, consentement | « Sans compte, sans paiement en ligne. » | 30 s |
| 5 | Code | Montrer le code `TD-XXXX-XXXX` | « Le code suffit pour suivre la demande. » | 10 s |
| 6 | Espace artisan | Onglet Demandes | « L'artisan reçoit la demande dans son espace. » | 20 s |
| 7 | Réponse | Accepter et écrire un message | « Il répond lui-même ; pas de commission. » | 20 s |
| 8 | Suivi | `#suivi/<code>` : « acceptée par l'artisan » + message | « Le client règle chez l'artisan. » | 20 s |

Préparer avant l'oral : un onglet sur l'accueil, un 2e onglet déjà connecté à l'espace artisan de la démo.

## Où faire la démo

- **En ligne** (si le site répond le jour J et que le quota D1 n'est pas dépassé) : ne jamais montrer une vraie
  entreprise comme si elle avait répondu. Envoyer la demande à une fiche dont l'espace est tenu par l'équipe, ou passer
  directement au plan de secours.
- **En local, sans Internet** : serveur de recette avec la fiche fictive (outils rangés dans
  `Bilans et rapports\Providelly_outils_recette_2026-12-25\`, hors dépôt : `DEMO=1 node serveur.mjs 8799`).
  Les photos de rue et les polices viennent d'Internet : sans réseau, la page reste lisible mais moins belle.

## Plan de secours : vidéo sans Internet

`communication/videos/demo-oral-secours-1280x720.mp4` : 49 s, sans son, 1,3 Mo, enregistrée le 25/12/2026 sur le serveur
local. Elle montre les étapes 1 à 8 avec un bandeau permanent « Démonstration · données d'exemple, artisan fictif ».
À copier sur la clé USB et sur le PC de présentation ; la lire avec le lecteur vidéo du PC (pas depuis un site).

Pour la refaire après une modification du site : `sh lancer_demo.sh` dans le dossier des outils, puis assembler les
3 fichiers `.webm` dans l'ordre de création :
`ffmpeg -f concat -safe 0 -i liste.txt -c:v libx264 -pix_fmt yuv420p -crf 26 -an demo-oral-secours.mp4`.

## Risques le jour J

| Risque | Parade |
|---|---|
| Pas d'Internet dans la salle | Vidéo de secours |
| Quota D1 dépassé (constaté le 25/12) | Migration 0006 et déploiement avant l'oral (voir `docs/performance-d1-2026-12-25.md`), sinon vidéo |
| Question « c'est une vraie boulangerie ? » | Non : fiche d'exemple ; les vraies fiches viennent du registre SIRENE |
| Écran trop petit | Zoom du navigateur à 125 % avant de commencer |

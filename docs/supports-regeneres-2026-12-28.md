# Supports régénérés le 28/12/2026 (tâche P8)

Dossier : `communication/supports-2026-12-28/` (13 supports). Les anciens fichiers sont intacts.
Point de départ : `docs/supports-a-regenerer-2026-12-25.md`, revérifié le 28/12 sur le site en ligne.

## Ce que le site fait aujourd'hui (contrôlé en ligne le 28/12)

| Point | Constat |
|---|---|
| Fiches visibles | 37 382, 14 métiers, 12 régions (`/api/facets`) → imprimé « plus de 37 000 » |
| Connexion | Google, Microsoft et email tous inactifs (`/api/compte/moi`) |
| `providelly.fr` | Ne répond pas (domaine inexistant) → adresse `providelly.erroir-irect.workers.dev`, la seule qui marche |
| Bio, contrôle sanitaire | Affichés seulement quand la donnée existe (4 fiches Bio sur les 100 premières de l'Oise ; Alim'confiance absent pour une partie des fiches) |
| Agrément, labels | Déclarés par l'artisan, pas vérifiés à une source officielle → retirés |

## Supports refaits

« Vérifié à l'image » : PNG regardé, et PDF regardé quand il existe (texte coupé, débordement, fautes, nom du projet).

| Support | Promesse ou élément retiré | Nouvelle version | Vérifié à l'image | Reste à décider |
|---|---|---|---|---|
| `affiche/affiche-A4` (PNG, PDF) | « Passeport de Confiance : agrément, labels, statut » ; « 56 878 artisans » ; « Gratuit · sans compte ni commission » ; ancienne capture | « Entreprises vérifiées au répertoire SIRENE (INSEE) » ; « Bio (Agence Bio) et contrôle sanitaire (Alim'confiance) affichés quand ils existent » ; « Rendez-vous, commande ou devis sur demande » ; « plus de 37 000 » ; « Gratuit pour les particuliers · sans compte » ; capture du 28/12 | oui | domaine |
| `visuels/banniere-1920x1080` | « 56 878 artisans », ancienne capture | « plus de 37 000 », captures du 28/12 | oui | domaine |
| `visuels/post-carre-1080` | « 56 878 artisans », ancienne capture | « plus de 37 000 », capture du 28/12 | oui | domaine |
| `visuels/miniature-youtube-1280x720` (oubliée dans la liste du 25/12) | « 56 878 artisans de bouche vérifiés » | « Plus de 37 000 artisans de bouche vérifiés » | oui | domaine |
| `visuels/story-1080x1920` | « sont-ils vraiment artisans ? » (SIRENE prouve que l'entreprise existe, pas la qualité d'artisan), ancienne capture | « Votre boulanger, votre fromager, votre boucher : trouvez-les près de chez vous. » | oui | domaine |
| `visuels/partage-1200x630` | Ancienne capture | Capture du 28/12 | oui | domaine |
| `supports/providelly-particuliers-affiche` (PNG, PDF) | Adresse et QR code morts ; « contrôlé au registre » | Adresse et QR qui répondent ; « vérifié au registre » | oui | domaine |
| `supports/providelly-particuliers-flyer` (PNG, PDF) | Idem | Idem ; titre sur deux lignes | oui | domaine |
| `supports/providelly-particuliers-carte` (PNG, PDF) | Adresse et QR code morts | Adresse et QR qui répondent | oui | domaine |
| `supports/providelly-particuliers-autocollant` (PNG, PDF) | « Artisan vérifié » (lisible comme un label) ; adresse morte | « Entreprise vérifiée au répertoire SIRENE » | oui | domaine |
| `supports/providelly-particuliers-post` | Adresse et QR morts ; « contrôlé » | Adresse et QR qui répondent ; « vérifié » | oui | domaine |
| `supports/providelly-particuliers-story` | Idem | Idem | oui | domaine |
| `supports/providelly-artisans-autocollant` (PNG, PDF) | « Commandez » (le site transmet une demande) ; adresse morte | « Demandez un rendez-vous ou un devis » | oui | domaine |

QR codes : sur les 8 supports qui en portent un, chaque module du PNG a été comparé à celui attendu pour l'adresse ; seuls
diffèrent ceux cachés par le logo central (3 à 3,4 %, sous la tolérance du niveau H). L'adresse répond (code 200).
**Pas de lecture avec un téléphone : à faire sur une épreuve papier avant tout tirage**, surtout la carte de visite.

La carte « Votre boulangerie » visible dans les captures est l'exemple fictif de la page d'accueil, pas un client.

## Supports laissés de côté

| Support | Pourquoi | Question pour le groupe |
|---|---|---|
| `supports/providelly-artisans-affiche`, `-flyer`, `-post`, `-story` | « Gratuit jusqu'à 15 clients servis par mois » et « Connectez-vous avec Google, Microsoft ou un lien par email » ; le QR mène à une page de connexion où aucun accès n'est actif | Quel seuil de gratuité (15 clients sur le site, 3 demandes dans le pitch) et quel prix Pro ? Active-t-on une connexion, ou écrit-on « l'équipe ouvre votre espace » ? |
| `videos/teaser-15s-vertical-1080x1920.mp4`, `videos/post-15s-carre-1080x1080.mp4` (oubliées dans la liste du 25/12) | Montrent « 56 878 artisans », « sont-ils vraiment artisans ? » et l'ancien accueil ; pas d'encodage vidéo dans cette tâche | Les refaire ou les archiver ? **Ne pas diffuser d'ici là.** |
| `videos/bande-annonce-1920x1080.mp4` et sa version verticale | « L'artisan accepte : vous êtes prévenu » : aucun email ne part aujourd'hui, le client regarde son code de suivi ; adresse providelly.fr | Activer les emails, ou changer la phrase ? Domaine ? |
| `instagram/images/post-5-artisans.png` | « Inscription gratuite », « Activez-la », « Espace artisan » : dépend du seuil et de la connexion | Mêmes questions que les supports artisans |
| `instagram/images/post-1-bienvenue.png` | « un traiteur fiable » : le site vérifie l'existence de l'entreprise, pas sa fiabilité | Remplacer « fiable » par « vérifié au registre officiel » ? |

## Décisions attendues

1. **Domaine** : acheter `providelly.fr` avant un gros tirage ? Sinon les supports de ce dossier sont utilisables tels quels ;
   après achat, il faudra les refaire.
2. **Seuil de gratuité et prix Pro**, puis **mode de connexion des artisans** : débloquent les 4 supports artisans.
3. Vidéos de 15 s : refaire ou archiver.

À savoir aussi : `communication/textes.md` annonce encore 56 878 artisans et la connexion Google/Microsoft, et
`assets/partage-1200x630.png` (aperçu des liens du site) montre encore l'ancien accueil. Rien n'a été
modifié dans ces fichiers ni sur le site.

## Régénérer

- `supports/` : `PLAYWRIGHT=<dossier qui contient node_modules/@playwright/test> node communication/supports-2026-12-28/generer.mjs`.
  Il reprend `src/supports.js` sans le modifier et s'arrête si une promesse retirée réapparaît. Adresse : `URL_SITE`.
- `affiche/` et `visuels/` : contrairement à la note du 25/12, le générateur existe, `_commun/outils/kit-com` (hors dépôt). Il a
  été lancé depuis une copie de travail avec les textes du tableau. L'original garde les anciens textes (« agrément,
  labels », 56 878) sous l'ancien nom `TerroirDirect` : le corriger avant de le relancer.
- `scripts/supports-generaux.mjs`, `kit-com` et le kit Instagram cherchent Playwright dans `brainon-app`, dossier qui
  n'existe plus : ils ne se lancent plus en l'état.

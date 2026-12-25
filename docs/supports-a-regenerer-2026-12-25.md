# Supports visuels : promesses à retirer avant toute impression (tâche P8, 25/12/2026)

Relecture image par image des fichiers de `communication/`. **Rien n'a été régénéré** : les nouveaux textes dépendent
de décisions d'Antoine et du groupe (domaine, seuil de gratuité, connexion Google/Microsoft). Ne rien imprimer ni publier avant.

## 1. Ancien kit (07/12, sans générateur dans le dépôt) : à ne plus utiliser

| Fichier | Ce qui est faux aujourd'hui | Ce qui est vrai (source) |
|---|---|---|
| `affiche/affiche-A4.png` et `.pdf` | « Passeport de Confiance : agrément, labels, statut » | Agrément et labels ne sont pas vérifiés : seulement déclarés par l'artisan puis validés par l'équipe ; seuls SIRENE, Agence Bio et Alim'confiance viennent de sources officielles (`docs/SUITE.md` 04-05/12) |
| `affiche/affiche-A4.*`, `visuels/post-carre-1080.png`, `visuels/banniere-1920x1080.png` | « 56 878 artisans » | 36 629 fiches visibles au 09/12 (fiches sans vraie photo masquées) |
| `affiche/affiche-A4.*` | « Demande de rendez-vous, retrait ou traiteur » | Correct, mais incomplet : commande sur-mesure et devis existent aussi |
| `affiche/affiche-A4.*`, `visuels/*` | Captures de l'accueil d'avant le 09/12 (menu « Passeport de confiance ») | Accueil refait le 09/12 et le 15/12 |
| `visuels/story-1080x1920.png`, `visuels/partage-1200x630.png` | Rien de faux (adresse workers.dev, « gratuit, sans compte ni commission ») | Adresse à changer seulement si providelly.fr est acheté |

Proposition : déplacer `affiche/` et les visuels concernés dans `_archives/` après accord, puis les refaire à partir de
`src/supports.js` (le générateur actuel), qui a déjà les bons textes.

## 2. Supports actuels (`supports/`, générés le 08/12 par `scripts/supports-generaux.mjs`)

| Point | Problème | Décision nécessaire |
|---|---|---|
| Adresse imprimée `providelly.fr` + QR code | Le domaine ne répond pas (non acheté au 25/12) : QR code mort | Acheter le domaine, ou régénérer avec l'adresse workers.dev |
| « Gratuit jusqu'à 15 clients servis par mois » (artisans) | Seuil non décidé ; le pitch dit « 3 demandes par mois gratuites » | Trancher le seuil (variable `SEUIL_CLIENTS`) |
| « Connectez-vous avec Google, Microsoft ou un lien par email » (artisans) | Aucun de ces accès n'est actif (secrets non posés) | Poser les accès, ou remplacer par « l'équipe ouvre votre espace » |

## 3. Supports à jour (aucune correction)

- `instagram/images/*` (09/12) : promesses alignées (SIRENE, Bio, Alim'confiance « quand il existe », 0 % de commission).
- `videos/bande-annonce-44s-*` (09/12) : « 36 000+ », vitrine marquée « Exemple » ; adresse providelly.fr à ne pas diffuser avant l'achat du domaine.
- `videos/demo-oral-secours-1280x720.mp4` (25/12) : artisan fictif, bandeau « données d'exemple ».

## Pour régénérer après décision

`node scripts/supports-generaux.mjs` (adresse : `COM_URL` dans `src/supports.js` ; seuil : texte du même fichier).
Contrôler ensuite chaque PNG à l'œil avant impression.

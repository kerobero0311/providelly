# Communication — Providelly

Lien : https://providelly.fr
Public visé : particuliers qui cherchent un artisan de bouche de confiance (commande, retrait, traiteur), artisans
qui veulent être trouvés, étudiants et enseignants (projet PPI10, UniLaSalle Beauvais, Groupe 3).

## Pitch

- **En 10 mots :** les artisans de bouche vérifiés, près de chez vous.
- **En 30 mots :** Providelly réunit 56 878 artisans de bouche (boulangers, bouchers, fromagers, primeurs…)
  vérifiés au répertoire officiel SIRENE. On trouve, on demande un rendez-vous ou une commande sur-mesure, on suit
  la réponse de l'artisan avec un code. Sans compte, sans commission, sans paiement en ligne.

## Bio de profil (≤ 80 caractères)

> Les artisans de bouche vérifiés, près de chez vous. Sans compte ni commission.

## Post LinkedIn (ou message long)

> Votre boulanger, votre fromager, votre boucher : comment savoir qu'il est vraiment artisan ?
>
> Providelly répond avec des données officielles plutôt qu'avec des avis. Chaque artisan vient du répertoire
> SIRENE de l'INSEE, et son « Passeport de Confiance » affiche ce qui se vérifie : entreprise active, activité,
> taille, date de création, et la certification Bio (Agence Bio). L'agrément sanitaire, le Label Rouge et les AOP
> arrivent ensuite.
>
> 56 878 artisans de bouche, 14 métiers, 12 régions. On trouve, on adresse une demande (commande sur-mesure,
> retrait, dégustation, traiteur) et on suit la réponse de l'artisan avec un code. Sans compte, sans commission,
> et rien à payer en ligne : on règle chez l'artisan, comme d'habitude.
>
> Projet né d'une veille marché de la filière alimentaire (PPI10, UniLaSalle Beauvais).
>
> → providelly.fr

## Post court (Instagram, X, TikTok)

> Ton artisan est-il vraiment artisan ? 56 878 artisans de bouche vérifiés au répertoire officiel. Une demande,
> un code de suivi, sans compte ni commission. #artisan #circuitcourt #boulangerie #fromage #mangerlocal

## Message aux artisans

> Bonjour, votre entreprise figure dans Providelly, l'annuaire des artisans de bouche vérifiés par les données
> officielles (SIRENE). Votre fiche est gratuite : vous pouvez la compléter (disponibilités, services, horaires),
> publiée après vérification, et recevoir des demandes de rendez-vous ou de commande sur-mesure. Pendant la phase
> pilote, notre équipe vous transmet chaque demande ; le client suit votre réponse avec un code. Pas de commission,
> pas de paiement en ligne : le client règle chez vous. Lien : providelly.fr

## Visuels conseillés

- Carte d'une ville avec les artisans autour, format carré 1080 × 1080 (`visuels/post-carre-1080.png`).
- Fiche d'un artisan avec son Passeport de Confiance, en story 1080 × 1920 (`visuels/story-1080x1920.png`).

## Règles

- Positionnement : **demande de rendez-vous ou de commande sur-mesure, suivie avec un code**. Pas de paiement en
  ligne : ne jamais écrire « acheter en ligne », « payer », « boutique » ni « livraison garantie ».
- Annoncer seulement ce qui se vérifie aujourd'hui (SIRENE, Bio). Agrément sanitaire, Label Rouge, AOP : « bientôt ».
- Rester factuel : chiffres de l'API en ligne (`/api/facets`), source SIRENE citée.
- Ne jamais montrer la fiche d'un artisan réel en gros plan sans son accord.
- Aucun nom de concurrent dans les publications (la comparaison reste dans le dossier PPI).

## Nouveautés du 08/12/2026 : comptes, devis, espace artisan

Adresse à utiliser partout : **providelly.fr** (domaine à brancher, voir `docs/domaine-ovh-et-google.md` ; tant qu'il ne
répond pas, ne pas diffuser les supports imprimés).

**Post particuliers — « Demandez un devis »**
> Une pièce montée, un plateau de fromages pour 20, un traiteur pour un anniversaire ? Sur Providelly, demandez un
> devis à un artisan vérifié : il vous répond avec un prix et un détail, vous acceptez (ou non) depuis votre compte.
> Vous réglez chez lui, jamais en ligne. → providelly.fr

**Post particuliers — « Votre compte »**
> Connectez-vous avec Google, Microsoft ou un simple lien par email : vos demandes, vos devis et vos artisans favoris
> au même endroit. Pas de mot de passe à retenir. → providelly.fr

**Post artisans — « Votre espace »**
> Votre fiche existe déjà sur Providelly grâce au registre officiel. Activez votre espace : vous recevez les demandes
> par écrit, vous envoyez vos devis, vous publiez votre vitrine (produits, prix, offres, photos, vidéos) et vous voyez
> combien de personnes ont consulté votre page. Gratuit jusqu'à 15 clients servis par mois, sans commission.
> → providelly.fr, rubrique « Espace artisan »

**Message direct à un artisan (porte-à-porte, email)**
> Bonjour, votre établissement apparaît déjà sur Providelly, l'annuaire des artisans de bouche vérifiés (données
> officielles SIRENE). En deux minutes, vous pouvez activer votre espace gratuit pour répondre vous-même aux demandes
> de vos clients et personnaliser votre page. Aucune commission, aucun paiement en ligne. Rendez-vous sur
> providelly.fr, « Espace artisan », puis indiquez votre SIREN : nous vérifions et ouvrons l'accès.

Règles : ne pas annoncer de prix pour la formule Pro tant qu'il n'est pas fixé ; ne jamais écrire « avis clients »
(le site n'en publie pas) ; « vérifié » = vérifié au répertoire SIRENE, pas un label de qualité.

## Supports imprimés et visuels (providelly.fr)

Dans `communication/supports/` (voir son LISEZ-MOI) : affiches A4 et flyers A5 (particuliers, artisans), carte de
visite, autocollants de vitrine 10 × 10 cm, post carré et story pour les réseaux. Régénérer :
`node scripts/supports-generaux.mjs`. Chaque artisan a aussi ses supports personnalisés dans son espace
(QR code vers sa propre page).

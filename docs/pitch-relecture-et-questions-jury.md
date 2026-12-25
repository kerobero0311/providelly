# Pitch : relecture et 20 questions probables du jury (tâche P7, 25/12/2026)

Diaporama relu : `docs/ppi/2627_GROUPE3_FISA4-ALIM_BVS_PITCH-PROVIDELLY.pptx` (11 diapos). **Rien n'a été modifié** :
le document est celui du groupe. Les corrections sont à valider par Antoine et le groupe (voir aussi le tableau P2,
`Bilans et rapports\Providelly_P2_ecarts_pilotage_2026-12-25.md`, hors dépôt).

## 1. Relecture : ce qui ne correspond plus au site ou aux autres documents

| Diapo | Texte actuel | Constat (source) | Proposition |
|---|---|---|---|
| 4 | « plus de 50 000 entreprises réelles » | Depuis le 09/12, seules les fiches avec une vraie photo sont visibles : 36 629 sur 56 878 (`docs/SUITE.md`, journal du 09/12). | Dire « plus de 36 000 fiches visibles, issues de 56 000 entreprises du registre », après mesure en ligne le jour de la correction |
| 5 | « entremets pour 12, sans gluten » ; « certifiée Bio » | Le scénario de la vidéo de secours est « galette des rois », artisan fictif (`docs/demo-oral.md`). | Aligner la diapo sur la démo réellement montrée |
| 7 | « GO / NO GO (sem. 51) » | Jalon passé, absent du dossier et du PPI20 (écart n° 6 du tableau P2). | Décision du groupe : « GO acquis en S51 » ou retrait |
| 8 | « [résultats à compléter] » ×3 | Aucun résultat d'utilisateur réel à ce jour (`docs/recette-2026-12-25.md`, EX11-EX12 non exécutées). | Remplir seulement avec des mesures réelles, avant le 25/01 |
| 9 | « suppression des demandes après 12 mois » | La purge est **manuelle** (bouton de l'admin, 180 jours minimum) ; l'automatisation n'est pas décidée (`docs/A_FAIRE_PROPRIETAIRE.md` § 5). | « purge des demandes de plus de 12 mois par l'équipe » ou décider l'automatisation |
| 11 | « 3 demandes par mois gratuites, Pro à 14,90 € HT » | Le site applique : gratuit jusqu'à 15 clients servis sur 30 jours, Pro à 19 € HT par défaut, « valeur posée par défaut, pas une décision » (`docs/A_FAIRE_PROPRIETAIRE.md` § 5). | Trancher le prix et le seuil, puis aligner site (`PRIX_PRO`, `SEUIL_CLIENTS`) et diapo |
| 10 | « Merci — démonstration en direct » | Le site a dépassé son quota D1 le 25/12 (`docs/performance-d1-2026-12-25.md`). | Garder la vidéo de secours prête |

## 2. Questions probables et réponses sourcées

Les chiffres viennent des documents cités. « À compléter » = l'information n'existe pas encore : ne pas improviser.

| # | Question | Réponse courte | Source |
|---|---|---|---|
| 1 | Qu'est-ce qui vous distingue de Google Maps ou PagesJaunes ? | La fiche montre des preuves officielles (SIRENE, Agence Bio, contrôle Alim'confiance) séparées de ce que l'artisan déclare, et une demande suivie par un code, sans avis anonymes. | README « Passeport de Confiance » ; `docs/SUITE.md` 04/12 et 05/12 |
| 2 | Comment vérifiez-vous qu'un artisan est réel ? | Toutes les fiches viennent du registre SIRENE de l'INSEE ; les entreprises en diffusion partielle sont exclues ; un espace artisan n'est ouvert qu'après vérification par l'équipe (rappel, visite…). | `docs/SUITE.md` 04/12 ; `src/comptes.js` (mode de vérification obligatoire) |
| 3 | Combien d'artisans sont sur le site ? | 56 878 entreprises importées, 36 629 visibles car elles ont une vraie photo (au 09/12). Chiffre à remesurer avant l'oral. | `docs/SUITE.md` 09/12 |
| 4 | Combien d'artisans utilisent vraiment le site ? | À compléter avec l'onglet Statistiques de l'admin au 15/01. | `docs/recette-2026-12-25.md` (EX11) |
| 5 | Pourquoi pas de paiement en ligne ? | Choix de périmètre : on règle chez l'artisan, Providelly n'encaisse rien, donc pas de commission ni d'agrément de paiement. | Pitch diapo 7 et 11 ; PPI11 |
| 6 | Comment gagnez-vous de l'argent ? | Freemium : gratuit sous un seuil de clients, abonnement Pro au-delà. Prix et seuil restent à décider (14,90 € dans le pitch, 19 € par défaut sur le site). | Pitch diapo 11 ; `docs/A_FAIRE_PROPRIETAIRE.md` § 5 |
| 7 | Quel est votre budget ? | ≈ 885 € décaissés (plancher ≈ 315 €), ≈ 150 h d'équipe ; 300 € apportés par l'équipe, ≈ 585 € à demander. | `docs/budget-objectifs-pilote.md` § 1 |
| 8 | Quel est votre objectif mesurable ? | D'ici le 30/06/2028 : 100 artisans de l'Oise prêts, 5 à 15 demandes acceptées, au moins 6 testeurs sur 10 qui envoient une demande. | Pitch diapo 7 ; dossier de pilotage |
| 9 | Pourquoi l'Oise ? | Pilote proche de l'école (Beauvais), faisable en tournées ; filtre pilote dans l'annuaire. | `docs/budget-objectifs-pilote.md` (tournées) ; pitch diapo 5 |
| 10 | Que se passe-t-il si les artisans ne répondent pas ? | Relais par l'équipe pendant le pilote (messages de l'équipe dans le fil), visites sur place, appui de la CMA. | Pitch diapo 9 ; `docs/SUITE.md` 08/12 (messages de l'équipe) |
| 11 | Comment protégez-vous les données personnelles ? | Consentement obligatoire, suivi par code sans données personnelles, email du client visible seulement par l'artisan concerné et l'équipe, purge des demandes anciennes depuis l'admin, hébergement Cloudflare. | `src/index.js` ; `docs/securite-2026-12-25.md` |
| 12 | Le site est-il sécurisé ? | Relecture du 25/12 : sessions HttpOnly, contrôle d'origine, chaque artisan ne voit que son SIREN ; 4 défauts trouvés et corrigés avec tests. | `docs/securite-2026-12-25.md` |
| 13 | Le site est-il accessible ? | Audit automatique axe-core : 0 défaut sur 21 écrans après corrections ; écoute avec un lecteur d'écran pas encore faite. | `docs/accessibilite-espaces-2026-12-25.md` |
| 14 | Avez-vous testé avec de vrais utilisateurs ? | Recette technique faite le 25/12 ; tests utilisateurs à faire avant le 15/01. À compléter. | `docs/recette-2026-12-25.md` |
| 15 | D'où viennent les photos ? | Photo publiée par l'artisan, sinon vue de rue Panoramax (licence libre, auteur cité) ; jamais de photo de Google ou des réseaux sociaux. | `docs/SUITE.md` 08-09/12 |
| 16 | Et l'hygiène ? | Les résultats officiels Alim'confiance (DGAL) sont affichés sur chaque fiche quand ils existent. L'agrément sanitaire n'est pas obligatoire pour la vente au détail. | `docs/SUITE.md` 04/12 et 05/12 |
| 17 | Qui sont vos concurrents ? | Pourdebon (vente), GoCater et Agrilocal (B2B), La Belle Assiette (chefs à domicile) ; aucun ne combine annuaire vérifié et demande de rendez-vous. | README « Positionnement » ; pitch diapo 6 |
| 18 | Pourquoi avoir quitté PrestaConnect ? | Marché généraliste saturé, fiabilité non résolue, lien faible avec la majeure Alimentation. | Pitch diapo 3 |
| 19 | Que se passe-t-il si une seule personne maintient le code ? | Documentation et tests automatisés (67 tests au 25/12) ; risque reconnu dans le pitch. | Pitch diapo 9 ; `npm test` |
| 20 | Quelle est la prochaine étape ? | Domaine providelly.fr, ouverture des premiers espaces artisans, tests utilisateurs, puis Hauts-de-France et agrément sanitaire. | Pitch diapo 10 ; `docs/A_FAIRE_PROPRIETAIRE.md` |

## 3. Pièges à éviter à l'oral

- Ne pas dire « plus de 50 000 artisans vérifiés » : 36 629 fiches visibles au 09/12.
- Ne pas présenter la fiche de démonstration comme une vraie boulangerie.
- Ne pas citer de résultats d'entretiens ou de tests qui n'ont pas eu lieu.

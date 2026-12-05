# -*- coding: utf-8 -*-
"""PPI23 — Analyse stratégique : marché, besoins des artisans de bouche, PESTEL ; annexe : guides d'entretien.
Génère docs/ppi/PPI23-Analyse-Strategique-[Noms].docx / .pdf : py -I docs/ppi/_sources/build_ppi23.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charte
from contenu import R, CONSULTE, INTRO_RECENTRAGE

ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(ICI)

R2 = dict(R)
R2.update({
 "francenum": "FRANCE NUM, 2026. Baromètre France Num 2026 : la transformation numérique des TPE et PME. Paris : Direction générale des Entreprises. Disponible sur : https://www.entreprises.gouv.fr/espace-presse/barometre-france-num-2026-quatre-tpe-pme-sur-dix-utilisent-desormais-lintelligence (" + CONSULTE + ").",
 "cmar": "CMAR PROVENCE-ALPES-CÔTE D'AZUR, 2024. Focus 2024 — Transition numérique : perceptions, projets et besoins d'accompagnement des artisans. Marseille : CMAR PACA. Disponible sur : https://cmar-paca.fr/galerie/1/91f5abba28f3cd5e48c3fe3583185e22.pdf (" + CONSULTE + ").",
 "alimconfiance": "MINISTÈRE DE L'AGRICULTURE (DGAL), 2026. Résultats des contrôles officiels sanitaires : dispositif d'information « Alim'confiance ». Jeu de données, Licence Ouverte. Disponible sur : https://www.data.gouv.fr/fr/datasets/5593aab9c751df35d8a453ba/ (" + CONSULTE + ").",
 "facture": "MINISTÈRE DE L'ÉCONOMIE, 2026. Facturation électronique : calendrier et obligations des entreprises. Paris : economie.gouv.fr. Disponible sur : https://www.economie.gouv.fr/cedef/facture-electronique (" + CONSULTE + ").",
})

NOMS = "AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VEILLOT"
PPI23 = {
 "fichier": "PPI23-Analyse-Strategique-" + NOMS,
 "titre": "Analyse stratégique : marché, besoins des artisans de bouche et PESTEL",
 "sous_titre": "Projet innovant Terroir Direct",
 "type_livrable": "Livrable PPI23 — analyse stratégique",
 "resume": ("Ce livrable analyse l'environnement de Terroir Direct. Il décrit le marché des métiers de bouche, puis les besoins des artisans en services et en "
            "soutien numérique (visibilité, organisation des commandes, conformité, confiance) et ceux des particuliers, à partir de sources publiques vérifiées. "
            "Il en déduit une analyse PESTEL et les décisions prises sur le produit : affichage du contrôle sanitaire officiel, précommandes de fêtes, signes de qualité "
            "déclarés et boîte à outils numérique. En annexe, deux guides d'entretien préparent la validation des hypothèses avant le GO / NO GO."),
 "mots_cles": "analyse stratégique ; PESTEL ; besoins numériques ; artisans de bouche ; Alim'confiance ; Terroir Direct.",
 "abstract": ("This deliverable analyses the environment of Terroir Direct: the food craft market, the service and digital support needs of food craftspeople "
              "(visibility, order handling, compliance, trust) and of consumers, based on verified public sources. It derives a PESTEL analysis and the product "
              "decisions taken: official hygiene inspection results, holiday pre-orders, declared quality labels and a digital toolbox. Two interview guides are appended."),
 "keywords": "strategic analysis ; PESTEL ; digital needs ; food craftspeople ; hygiene inspections.",
 "blocs": [
  ("h1", "Introduction"),
  ("p", INTRO_RECENTRAGE + " Le module demande d'analyser l'environnement et les attentes des utilisateurs avant de figer la solution (UNILASALLE, 2026). Ce livrable croise des données publiques et prépare les entretiens qui confirmeront, ou non, les besoins identifiés."),
  ("h1", "1. Le marché des métiers de bouche"),
  ("puces", [
    "Environ 38 000 entreprises de boulangerie-pâtisserie et de charcuterie, pour environ 16 Md€ de chiffre d'affaires (AGRESTE, 2024).",
    "Des marges sous pression : + 11,8 % de prix alimentaires en moyenne en 2023 (INSEE, 2024, à recouper).",
    "Un contexte de défaillances record toutes activités confondues : 69 957 en 2025 (ALTARES, 2026), avec une amélioration dans la boulangerie en 2024 (ALTARES, 2025).",
    "Un marché local et fragmenté : des milliers de commerces indépendants, sans plateforme de référence pour les trouver et les solliciter (cf. plan de veille).",
  ]),
  ("h1", "2. Les besoins des artisans de bouche"),
  ("h2", "2.1. Ce que disent les études"),
  ("p", "Le numérique fait désormais partie de l'activité des petites entreprises : 83 % des TPE et PME disposent d'au moins une solution de visibilité en ligne, et 46 % déclarent qu'au moins 5 % de leurs clients viennent d'Internet (FRANCE NUM, 2026). "
        "Le besoin d'accompagnement reste fort : en Provence-Alpes-Côte d'Azur, 37 % des artisans déclarent avoir besoin d'aide pour des démarches numériques ; parmi eux, 64 % pour la visibilité sur Internet et 41 % pour l'organisation (CMAR PROVENCE-ALPES-CÔTE D'AZUR, 2024). "
        "Cette étude porte sur tous les secteurs de l'artisanat d'une région : le chiffre propre aux métiers de bouche reste à mesurer, c'est l'objet des entretiens (annexe)."),
  ("h2", "2.2. Besoins identifiés et réponse de Terroir Direct"),
  ("tableau", "Tableau n°1 : Besoins des artisans de bouche et réponse du produit", [
    ["Besoin", "Constat ou source", "Réponse de Terroir Direct (05/12/2026)", "Suite"],
    ["Être visible localement sans frais", "Visibilité : 1er besoin d'aide (CMAR PACA, 2024)", "Fiche créée d'office (SIRENE), gratuite, lien à partager", "Référencement des fiches, vitrine imprimable"],
    ["Recevoir des demandes claires", "Hypothèse H2, à valider", "Demande écrite : objet, date, créneau, besoin, régime", "Espace artisan pour répondre soi-même"],
    ["Gérer les pics (fêtes de fin d'année)", "Saisonnalité forte des commandes de bouche (à confirmer en entretien)", "Type « Précommande pour les fêtes » dans la demande", "Calendrier de prise de commandes"],
    ["Valoriser la qualité", "Signes officiels peu visibles en ligne", "Bio (Agence Bio) vérifié ; signes de qualité et agrément déclarés, vérifiés par l'équipe", "Import des listes officielles (INAO, agréments)"],
    ["Rassurer sur l'hygiène", "Résultats publics Alim'confiance (DGAL, 2026)", "Dernier contrôle officiel affiché sur la fiche, avec sa date", "—"],
    ["Être accompagné au numérique", "Accompagnement surtout en sensibilisation", "Boîte à outils : France Num, CMA, Alim'confiance", "Partenariat avec la CMA de l'Oise"],
    ["Se préparer aux obligations", "Facturation électronique (MINISTÈRE DE L'ÉCONOMIE, 2026)", "Hors périmètre (pas de facturation)", "Information dans la boîte à outils"],
  ], [3, 3, 4, 3]),
  ("h2", "2.3. Besoins des particuliers"),
  ("puces", [
    "Trouver vite un commerce fiable pour une occasion (fêtes, anniversaire, réception) : recherche par métier, ville, « autour de moi ».",
    "Être sûr de l'hygiène et de la qualité : informations officielles plutôt qu'avis déclaratifs.",
    "Signaler un régime ou une allergie et être compris : champ dédié dans la demande.",
    "Savoir si la commande est acceptée : code de suivi, sans compte à créer.",
  ]),
  ("h1", "3. Analyse PESTEL"),
  ("tableau", "Tableau n°2 : PESTEL de Terroir Direct (O = opportunité, M = menace)", [
    ["Facteur", "Constat", "O / M", "Conséquence pour le projet"],
    ["Politique", "Soutien public au commerce de proximité et aux données ouvertes (SIRENE, Alim'confiance, Agence Bio)", "O", "Socle de données gratuit et officiel ; appui possible des CMA et collectivités"],
    ["Économique", "Prix alimentaires en hausse, défaillances record, budgets marketing faibles des TPE", "O / M", "Offre gratuite et sans commission ; prouver un retour concret (demandes reçues)"],
    ["Socioculturel", "Attente de proximité, de circuit court et de transparence sanitaire ; usage mobile", "O", "Site installable sur téléphone (PWA), informations officielles mises en avant"],
    ["Technologique", "Données ouvertes et API publiques ; hébergement à la demande peu coûteux", "O", "Coûts quasi nuls ; dépendance aux API publiques à surveiller (indisponibilités)"],
    ["Environnemental", "Sobriété numérique ; déplacements courts vers les commerces proches", "O", "Site léger ; mettre en avant la proximité sans surestimer le gain"],
    ["Légal", "RGPD, information des consommateurs, publication de résultats de contrôles, statut d'intermédiaire", "M", "Consentement, purge, mentions légales, sources citées, contrôle publié tel que l'État le publie"],
  ], [2, 5, 1, 5]),
  ("h1", "4. Décisions et suites"),
  ("p", "L'analyse a conduit à quatre évolutions du produit, mises en ligne le 05/12/2026 : l'affichage du dernier contrôle sanitaire officiel sur chaque fiche quand il existe, le type de demande « Précommande pour les fêtes », la saisie par l'artisan de ses signes de qualité et de son numéro d'agrément (publiés après vérification) et une boîte à outils numérique dans l'espace « Pour les artisans »."),
  ("puces", [
    "Valider en entretien que la visibilité et l'organisation des commandes sont bien les deux premiers besoins des artisans de bouche de l'Oise.",
    "Mesurer l'intérêt pour les précommandes de fêtes pendant le pilote (nombre de demandes de ce type).",
    "Proposer à la CMA de l'Oise de relayer la boîte à outils.",
  ]),
  ("h1", "Annexe A. Guide d'entretien — artisans de bouche (hypothèse H2)"),
  ("puces", [
    "Racontez-moi votre dernière commande spéciale (fêtes, gâteau sur-mesure) : comment le client vous a-t-il contacté, combien de temps cela vous a-t-il pris ?",
    "Comment les nouveaux clients vous trouvent-ils aujourd'hui ? Quels outils numériques utilisez-vous (site, réseaux, fiche Google) ?",
    "Qu'est-ce qui vous fait perdre du temps dans la gestion des commandes ?",
    "Quelles informations aimeriez-vous mettre en avant (qualité, labels, hygiène, savoir-faire) ?",
    "Avez-vous déjà été accompagné au numérique (CMA, France Num) ? Qu'en avez-vous retenu ?",
    "Fin : montrer votre fiche Terroir Direct ; noter ce qui manque ou ce qui gêne (sans demander « l'utiliseriez-vous ? »).",
  ]),
  ("h1", "Annexe B. Guide d'entretien — particuliers (hypothèse H1)"),
  ("puces", [
    "Racontez-moi la dernière fois que vous avez cherché un artisan de bouche pour une occasion : comment avez-vous choisi ?",
    "Qu'est-ce qui vous a fait hésiter ou abandonner ?",
    "Quelles informations vous rassurent sur un commerce alimentaire ?",
    "Avez-vous déjà eu un régime ou une allergie à signaler ? Comment s'est passée la demande ?",
    "Test chronométré : « Trouvez un boulanger près de Beauvais et demandez un entremets pour samedi » (cible : moins de 5 minutes).",
  ]),
  ("h1", "Conclusion"),
  ("p", "Les besoins des artisans de bouche relèvent d'abord de la visibilité et de l'organisation, ceux des particuliers de la confiance et de la simplicité. Terroir Direct y répond avec des données officielles et une demande structurée, sans commission. Les chiffres régionaux et nationaux cités devront être confirmés sur le terrain par les entretiens prévus avant le GO / NO GO de la semaine 51."),
 ],
 "references": [R2[k] for k in ("agencebio", "agreste", "altares24", "altares25", "cmar", "cnil", "francenum", "insee_prix", "insee_sirene", "alimconfiance", "facture", "uls_ppi")],
}

if __name__ == "__main__":
    charte.docx(PPI23, os.path.join(OUT, PPI23["fichier"] + ".docx"))
    h = os.path.join(ICI, "html", PPI23["fichier"] + ".html"); os.makedirs(os.path.dirname(h), exist_ok=True)
    charte.html(PPI23, h)
    charte.pdf(h, os.path.join(OUT, PPI23["fichier"] + ".pdf"))
    print("OK", PPI23["fichier"])

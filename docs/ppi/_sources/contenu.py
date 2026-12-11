# -*- coding: utf-8 -*-
"""Contenu des livrables PPI de Providelly (Groupe 3). Modifier ici, puis relancer build_ppi.py.
Règle : jamais de nombre exact d'éléments présents sur le site (chiffres ronds : « plus de 50 000 entreprises »)."""

CONSULTE = "consulté le 02/12/2026"
CONSULTE9 = "consulté le 09/12/2026"
import modele_eco as ME
B2M = lambda s: s.replace("<b>", "**").replace("</b>", "**")

# ------------------------------------------------------------------ bibliographie commune (format charte)
R = {
 "afnor": "AFNOR, 2012. Lignes directrices sur le management de projet. NF ISO 21500. Saint-Denis : AFNOR.",
 "ocde": "OCDE et EUROSTAT, 2018. Manuel d'Oslo 2018 : lignes directrices pour le recueil, la communication et l'utilisation des données sur l'innovation. 4e édition. Paris : Éditions OCDE. Disponible sur : https://doi.org/10.1787/9789264304604-en (" + CONSULTE + ").",
 "altares24": "ALTARES, 2025. Défaillances d'entreprises en France : bilan 2024. Paris : Altares. Disponible sur : https://www.altares.com/fr/statistiques-defaillance-entreprises-france/bilan-2024/ (" + CONSULTE + ").",
 "altares25": "ALTARES, 2026. Défaillances d'entreprises en France : bilan 2025. Paris : Altares. Disponible sur : https://www.altares.com/fr/statistiques-defaillance-entreprises-france/bilan-2025/ (" + CONSULTE + ").",
 "agreste": "AGRESTE, 2024. L'artisanat commercial alimentaire (données Ésane). Chiffres et données, Chd2402. Montreuil : Ministère de l'Agriculture et de la Souveraineté alimentaire. Disponible sur : https://agreste.agriculture.gouv.fr (" + CONSULTE + ").",
 "insee_prix": "INSEE, 2024. Indice des prix à la consommation : résultats annuels 2023. Montrouge : INSEE. Disponible sur : https://www.insee.fr (" + CONSULTE + ").",
 "insee_sirene": "INSEE, 2026. Répertoire SIRENE des entreprises et de leurs établissements. Base de données, Licence Ouverte. Disponible sur : https://www.data.gouv.fr/fr/datasets/base-sirene-des-entreprises-et-de-leurs-etablissements-siren-siret/ (" + CONSULTE + ").",
 "api_entreprises": "DINUM, 2026. API Recherche d'entreprises. Paris : Direction interministérielle du numérique. Disponible sur : https://recherche-entreprises.api.gouv.fr (" + CONSULTE + ").",
 "agencebio": "AGENCE BIO, 2026. Annuaire des opérateurs certifiés en agriculture biologique. Montreuil : Agence Bio. Disponible sur : https://annuaire.agencebio.org (" + CONSULTE + ").",
 "ce853": "PARLEMENT EUROPÉEN et CONSEIL, 2004. Règlement (CE) n° 853/2004 fixant des règles spécifiques d'hygiène applicables aux denrées alimentaires d'origine animale. Journal officiel de l'Union européenne, L 139. Disponible sur : https://eur-lex.europa.eu/eli/reg/2004/853/oj (" + CONSULTE + ").",
 "inao": "INAO, 2026. Les signes officiels de la qualité et de l'origine (AOP, IGP, Label Rouge). Montreuil : Institut national de l'origine et de la qualité. Disponible sur : https://www.inao.gouv.fr (" + CONSULTE + ").",
 "cnil": "CNIL, 2026. Le règlement général sur la protection des données (RGPD). Paris : CNIL. Disponible sur : https://www.cnil.fr/fr/reglement-europeen-protection-donnees (" + CONSULTE + ").",
 "etalab": "ETALAB, 2017. Licence Ouverte / Open Licence, version 2.0. Paris : DINUM. Disponible sur : https://www.etalab.gouv.fr/licence-ouverte-open-licence/ (" + CONSULTE + ").",
 "cma": "CMA FRANCE, 2024. Chiffres clés de l'artisanat. Paris : Chambres de métiers et de l'artisanat. Disponible sur : https://www.artisanat.fr (" + CONSULTE + ").",
 "lba": "LA BELLE ASSIETTE, 2026. Chefs à domicile. Site officiel. Disponible sur : https://www.labelleassiette.fr (" + CONSULTE + ").",
 "gocater": "GOCATER, 2026. Traiteur pour entreprises. Site officiel. Disponible sur : https://www.gocater.fr (" + CONSULTE + ").",
 "pourdebon": "POURDEBON, 2026. Produits d'artisans et de producteurs. Site officiel. Disponible sur : https://www.pourdebon.com (" + CONSULTE + ").",
 "fooderise": "FOODERISE, 2026. Commission Uber Eats et Deliveroo pour les restaurants en France. Disponible sur : https://www.fooderise.com/en/blog/commission-uber-eats-restaurant-france-pourcentage-2026 (" + CONSULTE9 + ").",
 "pdb_vendeur": "POURDEBON, 2020. Présentation vendeur. Disponible sur : https://blog.pourdebon.com/wp-content/uploads/2020/11/Presentation-pdb-gebnerique-vendeur.pdf (" + CONSULTE9 + ").",
 "booksy": "BOOKSY, 2026. Tarifs. Disponible sur : https://biz.booksy.com/fr-fr/tarifs (" + CONSULTE9 + ").",
 "pabau": "PABAU, 2026. Doctolib : tarif. Disponible sur : https://pabau.com/fr/blog/doctolib-tarif/ (" + CONSULTE9 + ").",
 "fedeboul": "FÉDÉRATION DES ENTREPRISES DE BOULANGERIE, 2024. Que faire de vos invendus alimentaires ? Disponible sur : https://www.entrepreneursboulangerie.org/actualite/que-faire-de-vos-invendus-alimentaires/ (" + CONSULTE9 + ").",
 "ruche": "LA RUCHE QUI DIT OUI !, 2026. Vente directe de producteurs locaux. Site officiel. Disponible sur : https://laruchequiditoui.fr (" + CONSULTE + ").",
 "agrilocal": "AGRILOCAL, 2026. Plateforme de mise en relation entre producteurs et restauration collective. Site officiel. Disponible sur : https://www.agrilocal.fr (" + CONSULTE + ").",
 "ccf": "COLLÈGE CULINAIRE DE FRANCE, 2026. Artisans et restaurants de qualité. Site officiel. Disponible sur : https://college-culinaire-de-france.fr (" + CONSULTE + ").",
 "uls_ppi": "UNILASALLE, 2026. Module Pilotage de projet innovant (PPI1 à PPI15) : supports de cours. Beauvais : UniLaSalle (plateforme Moodle).",
 "uls_charte": "UNILASALLE, 2025. Charte de présentation des documents (D.EVE124). Beauvais : UniLaSalle.",
}

INTRO_RECENTRAGE = ("Le projet du Groupe 3 est né sous le nom de **PrestaConnect** : une plateforme généraliste de mise en relation entre artisans "
    "(plomberie, électricité, coiffure…) et clients, centrée sur la prise de rendez-vous. Les travaux de veille (PPI2, PPI10) et de cadrage "
    "(PPI11, PPI15) ont conduit l'équipe à le **recentrer sur les métiers de bouche**, sous le nom de Terroir Direct, devenu **Providelly** le 07/12/2026 (le premier nom était déjà porté par une société).")

TABLE_RECENTRAGE = [
 ["Élément", "PrestaConnect (version initiale)", "Providelly (version recentrée)"],
 ["Cible", "Tous les artisans, B2C et B2B", "Artisans de bouche (boulangers, bouchers, charcutiers-traiteurs, pâtissiers, fromagers…) et particuliers"],
 ["Problème", "Simplifier la prise de rendez-vous avec un artisan", "Trouver un artisan de bouche **fiable** près de chez soi et lui adresser une demande précise (commande sur-mesure, retrait, dégustation, traiteur)"],
 ["Lien avec la majeure", "Indirect (services généraux)", "Direct : filière alimentaire, hygiène et qualité (agrément sanitaire, Bio, signes de qualité)"],
 ["Concurrence", "Marché saturé (StarOfService, Malt, Yoojo, TaskRabbit…)", "Marché fragmenté : vente de produits ou B2B, aucun acteur ne combine annuaire vérifié et demande de rendez-vous"],
 ["Différenciation", "Carte + disponibilités + moins d'administratif", "Confiance vérifiable par la donnée publique (SIRENE, Agence Bio, puis agrément sanitaire et signes de qualité)"],
 ["Conservé", "—", "Socle de données publiques officielles, logique de demande de rendez-vous, territoire pilote (Oise), méthode et équipe"],
 ["Abandonné", "—", "Mode B2B multi-sites, travaux du bâtiment, applications natives, devis et factures"],
]

# ------------------------------------------------------------------ DOSSIER DE PILOTAGE
DOSSIER = {
 "fichier": "2627_GROUPE3_FISA4-ALIM_BVS_DOSSIER-PILOTAGE",
 "titre": "Dossier de pilotage du projet Providelly",
 "sous_titre": "Les artisans de bouche vérifiés, près de chez vous",
 "type_livrable": "Dossier de pilotage — module PPI et concours Uni4Challenge",
 "resume": ("Ce dossier rassemble l'application, au projet Providelly, des méthodes du module Pilotage de projet innovant : qualification de l'innovation, "
            "canevas d'opportunité, plan de veille, éco-conception, cadrage (objectif SMART, parties prenantes, périmètre, QQOQCCP), analyse stratégique, "
            "cahier des charges, validation, planning, budget, risques et indicateurs. Il explique d'abord pourquoi le projet initial PrestaConnect, plateforme "
            "généraliste de mise en relation avec des artisans, a été recentré sur les métiers de bouche. Providelly est un service web en ligne qui permet "
            "à un particulier de trouver un artisan de bouche vérifié dans le répertoire officiel des entreprises et de lui adresser une demande de rendez-vous suivie."),
 "mots_cles": "pilotage de projet ; innovation ; métiers de bouche ; circuit court ; données publiques ; SMART ; QQOQCCP.",
 "abstract": ("This file applies the methods of the Innovative Project Management module to Providelly: innovation typing, opportunity canvas, monitoring plan, "
              "eco-design, project framing (SMART goal, stakeholders, scope, QQOQCCP), strategic analysis, requirements, validation, schedule, budget, risks and "
              "indicators. It first explains why the initial project, PrestaConnect, a generic platform connecting customers with craftspeople, was refocused on "
              "food craftspeople. Providelly is a live web service where consumers find a food craftsperson verified in the official business register and "
              "send a tracked appointment request."),
 "keywords": "project management ; innovation ; food craftspeople ; short supply chain ; open data ; SMART ; scope.",
 "blocs": [
  ("h1", "Introduction"),
  ("p", "Le module Pilotage de projet innovant (PPI) demande de transformer une opportunité en un projet structuré, argumenté et pilotable, puis de le défendre devant un jury (UNILASALLE, 2026). "
        "Ce dossier sert de référence commune à l'équipe et prépare le dossier écrit et l'oral du concours Uni4Challenge du lundi 25 janvier 2027. "
        "La partie 1 explique le recentrage du projet ; les parties suivantes reprennent, dans l'ordre du module, chacune des méthodes appliquées à Providelly."),
  ("h1", "1. Du projet PrestaConnect à Providelly : le recentrage"),
  ("h2", "1.1. Pourquoi recentrer le projet"),
  ("p", INTRO_RECENTRAGE),
  ("puces", [
    "**Lien avec la majeure.** La consigne PPI1 demande une idée liée à la spécialité de l'équipe (Alimentation & Santé). Une plateforme généraliste n'y répondait que de loin.",
    "**Un marché saturé.** La veille a montré que la mise en relation généraliste est occupée par des acteurs établis et financés (StarOfService, Malt, Yoojo, TaskRabbit). Y entrer sans angle propre exposait à l'échec, comme le rappelle le contre-exemple étudié en PPI1.",
    "**Un manque réel dans l'alimentaire.** La veille de la filière (PPI10) montre que les plateformes alimentaires vendent des produits ou servent les entreprises, mais qu'aucune ne combine annuaire d'artisans vérifiés et demande de rendez-vous pour les particuliers.",
    "**Des artisans fragilisés.** Les défaillances d'entreprises ont atteint 67 830 en 2024 puis 69 957 en 2025, un niveau record (ALTARES, 2025 ; ALTARES, 2026) : renouveler sa clientèle locale devient vital pour les commerces de bouche.",
    "**Une confiance vérifiable.** Les métiers de bouche disposent de marqueurs officiels (existence au répertoire SIRENE, certification Bio, agrément sanitaire, signes de qualité) que la donnée publique permet d'afficher.",
  ]),
  ("h2", "1.2. Ce qui change et ce qui est conservé"),
  ("p", "Le tableau n°1 compare les deux versions du projet. Le recentrage resserre la cible et le problème sans renier le travail déjà fait : le socle de données publiques et la logique de demande de rendez-vous sont conservés."),
  ("tableau", "Tableau n°1 : Du projet PrestaConnect au projet Providelly", TABLE_RECENTRAGE, [2, 4, 5]),
  ("h2", "1.3. État du produit en ligne"),
  ("p", "Providelly est en ligne (hébergement Cloudflare, offre gratuite) et s'installe sur téléphone comme une application (application web progressive, consultable hors connexion). L'annuaire réunit **plus de 50 000 entreprises réelles** des métiers de bouche, issues du répertoire SIRENE, réparties sur **une trentaine de départements** et une douzaine de régions, avec l'Oise comme territoire pilote. "
        "Chaque fiche affiche le SIREN, l'activité, la taille, la date de création et la certification Bio. Le visiteur peut demander un rendez-vous à un établissement (besoin, date, créneau) et reçoit un code de suivi ; l'établissement peut compléter sa fiche (disponibilités, services, régimes), publiée après vérification ; un tableau de bord d'administration suit les indicateurs du projet."),
  ("h1", "2. Qualifier l'innovation (PPI1)"),
  ("tableau", "Tableau n°2 : Qualification de l'innovation Providelly", [
    ["Grille du cours", "Position de Providelly"],
    ["Type (Manuel d'Oslo)", "Innovation de service (annuaire vérifié et demande de rendez-vous) et de commercialisation (nouveau canal direct entre artisan de bouche et particulier). Un peu de procédé : chaîne de traitement des données publiques."],
    ["Intensité", "Innovation incrémentale sur un marché existant ; la nouveauté tient à la combinaison « confiance vérifiable + demande de rendez-vous » dans une verticale non couverte."],
    ["Dilemme", "On ne crée pas de besoin : on rend visible et joignable une offre locale qui existe déjà, mais qui est peu outillée numériquement."],
    ["Risque principal", "Que les artisans ne répondent pas aux demandes : d'où une phase pilote où l'équipe relaie elle-même les demandes (§ 11)."],
  ], [3, 8]),
  ("h1", "3. Canevas d'opportunité révisé (PPI3)"),
  ("tableau", "Tableau n°3 : Canevas d'opportunité de Providelly", [
    ["Rubrique", "Contenu"],
    ["L'idée", "Un service web qui réunit les artisans de bouche d'un territoire, vérifiés par des données officielles, et permet de leur adresser une demande de rendez-vous ou de commande sur-mesure."],
    ["Le problème", "« Comment pourrions-nous permettre à un particulier de trouver, près de chez lui, un artisan de bouche fiable et de lui adresser une demande précise en moins de cinq minutes ? »"],
    ["Les parties prenantes", "Particuliers (repas de fête, commande sur-mesure, régime particulier) ; artisans de bouche (boulangers, bouchers, charcutiers-traiteurs, pâtissiers, fromagers, primeurs) ; secondairement CMA et collectivités."],
    ["Le fonctionnement", "1. Recherche par métier, ville ou « autour de moi », sur carte. 2. Fiche vérifiée (SIREN, activité, Bio, disponibilités). 3. Demande : objet, date, créneau, besoin. 4. L'artisan accepte ou décline ; le client suit la réponse avec son code. 5. L'artisan complète sa fiche, publiée après vérification."],
    ["Les bénéfices", "Particuliers : un artisan fiable trouvé vite, une demande claire, une réponse suivie. Artisans : des demandes qualifiées, de la visibilité locale gratuite, moins d'appels. Territoire : soutien au commerce de proximité et au circuit court."],
  ], [3, 8]),
  ("h1", "4. Veille et intelligence économique (PPI2, PPI10)"),
  ("h2", "4.1. Le marché"),
  ("p", "Le marché visé est la mise en relation entre artisans de bouche et particuliers, en France, avec un pilote dans l'Oise. L'artisanat commercial alimentaire compte environ 38 000 entreprises de boulangerie-pâtisserie et de charcuterie pour environ 16 Md€ de chiffre d'affaires (AGRESTE, 2024). "
        "Les prix alimentaires ont augmenté de 11,8 % en moyenne en 2023 (INSEE, 2024), ce qui pèse sur les marges, et les défaillances d'entreprises restent à un niveau record (ALTARES, 2026). Le bilan 2024 note toutefois une amélioration dans la boulangerie (ALTARES, 2025) : la fragilité du secteur est réelle mais doit être citée avec sa date."),
  ("h2", "4.2. Le plan de veille"),
  ("tableau", "Tableau n°4 : Plan de veille de Providelly", [
    ["Veille", "Questions", "Sources", "Fréquence"],
    ["Concurrentielle", "Qui relie déjà particuliers et artisans de bouche ? Avec quel modèle ?", "Sites officiels (La Belle Assiette, GoCater, Pourdebon, La Ruche qui dit Oui !, Agrilocal), avis clients", "Mensuelle"],
    ["Économique", "Combien d'artisans, quelle santé financière ?", "Agreste, INSEE, Altares, CMA France", "Trimestrielle"],
    ["Réglementaire", "Hygiène, agrément sanitaire, RGPD, avis en ligne", "EUR-Lex (règlement 853/2004), CNIL, DGCCRF, Légifrance", "Alerte"],
    ["Qualité / labels", "Quels marqueurs de confiance officiels exploiter ?", "Agence Bio, INAO, listes d'établissements agréés (Ministère de l'Agriculture)", "Trimestrielle"],
    ["Technologique", "Données ouvertes, API, coûts d'hébergement", "data.gouv.fr, API Recherche d'entreprises, conditions Cloudflare", "Mensuelle"],
  ], [2, 4, 5, 2]),
  ("h2", "4.3. La concurrence"),
  ("tableau", "Tableau n°5 : Cartographie des acteurs proches", [
    ["Acteur", "Offre", "Limite au regard du besoin"],
    ["La Belle Assiette", "Chefs à domicile", "Événementiel premium ; pas d'artisans de quartier"],
    ["GoCater", "Traiteurs pour entreprises", "B2B uniquement"],
    ["Pourdebon", "Vente en ligne de produits d'artisans", "Vente de produits livrés, pas de rendez-vous ni de relation locale"],
    ["La Ruche qui dit Oui !", "Vente directe de producteurs, retrait groupé", "Pas de demande individuelle à un artisan"],
    ["Agrilocal", "Producteurs ↔ restauration collective", "Marchés publics, pas de particuliers"],
    ["Annuaires généralistes", "Fiches d'établissements et avis", "Avis déclaratifs ; aucune vérification officielle affichée"],
  ], [3, 4, 5]),
  ("encadre", "Synthèse : aucun acteur identifié ne combine un annuaire d'artisans de bouche vérifiés par la donnée publique et une demande de rendez-vous pour les particuliers. Chaque affirmation sur un concurrent est à recouper sur son site officiel avant l'oral (offres et commissions évoluent)."),
  ("h2", "4.4. Modèles économiques des plateformes comparables"),
  ("p", "Une veille complémentaire (09/12/2026) compare la façon dont treize plateformes se rémunèrent. Deux familles se distinguent : "
        "celles qui vendent ou livrent à la place du professionnel prennent une **commission** sur chaque vente ; celles qui lui fournissent "
        "un outil et de la visibilité font payer un **abonnement fixe**, sans commission."),
  ("tableau", "Tableau n°5 bis : Modèles économiques de plateformes comparables", [
    ["Plateforme", "Modèle", "Ce que paie le professionnel"],
    ["Uber Eats, Deliveroo", "Commission", "14 à 35 % de chaque commande (livraison comprise)"],
    ["Pourdebon", "Commission", "25 % des ventes, transport réfrigéré compris ; pas d'abonnement"],
    ["La Ruche qui dit Oui !", "Commission", "≈ 20 % du HT, partagés entre le responsable de ruche et la plateforme"],
    ["Too Good To Go", "Commission + frais fixes", "39 € par an + ≈ 1,09 € par panier vendu"],
    ["Booksy, Planity", "Abonnement", "59 € HT par mois (Booksy) ; Planity sur devis ; aucune commission"],
    ["Doctolib", "Abonnement", "≈ 139 à 149 € par mois et par praticien ; aucune commission"],
    ["PagesJaunes", "Abonnement", "≈ 300 € par an ; options de 100 à 300 € par mois"],
    ["StarOfService, Habitatpresto", "Paiement au contact", "Chaque demande reçue est payée, même sans vente (15 à 40 € par contact)"],
    ["Fiche d'établissement Google", "Gratuit + publicité", "0 € ; annonces payantes en option"],
  ], [3, 2.5, 6]),
  ("encadre", "Lecture : la commission rémunère un service lourd (encaissement, livraison, service client). Providelly n'encaisse aucun paiement et ne livre pas : "
              "il relève de la famille « abonnement ». Plusieurs prix ne sont pas publiés et proviennent de comparatifs ; ils sont à revérifier avant l'oral. "
              "Le choix du modèle de Providelly est chiffré au § 14.1."),
  ("h1", "5. Éco-conception du service numérique (PPI4 à PPI8)"),
  ("puces", [
    "Site léger : pages statiques, pas d'application native, aucune vidéo ; les données ne sont chargées que par pages de résultats et par territoire.",
    "Calcul côté serveur limité à la recherche ; pas de serveur allumé en permanence (exécution à la demande).",
    "Techno-discernement : pas d'intelligence artificielle ni de paiement en ligne dans le périmètre, faute de besoin démontré.",
    "Bénéfice d'usage : orienter vers l'artisan le plus proche réduit les déplacements et soutient le circuit court — un argument à présenter sans le surestimer, faute de mesure.",
  ]),
  ("h1", "6. Cadre projet et objectif SMART (PPI11)"),
  ("tableau", "Tableau n°6 : De la situation de départ à l'objectif", [
    ["Niveau", "Providelly"],
    ["Situation de départ", "Un annuaire en ligne d'entreprises réelles, un parcours de demande de rendez-vous fonctionnel, mais aucune preuve d'usage auprès de clients et d'artisans."],
    ["Finalité", "Rapprocher les particuliers des artisans de bouche de leur territoire et soutenir le commerce alimentaire de proximité."],
    ["But", "Faire de Providelly l'outil de référence pour trouver un artisan de bouche fiable et lui adresser une demande, sur un territoire pilote."],
    ["Objectifs", "Valider le problème des deux côtés, faire compléter des fiches, faire aboutir des demandes, présenter les preuves au jury."],
  ], [3, 8]),
  ("tableau", "Tableau n°7 : Objectif SMART", [
    ["Critère", "Formulation"],
    ["Spécifique", "Rendre des artisans de bouche de l'Oise « prêts » sur Providelly (inscrits, vitrine complète, en mesure de recevoir des demandes) et faire aboutir des demandes de particuliers par le parcours « recherche → fiche vérifiée → demande → réponse suivie »."],
    ["Mesurable", "100 artisans de bouche prêts sur Providelly ; entre 5 et 15 demandes acceptées par les artisans ; au moins 6 testeurs sur 10 réussissent à envoyer une demande. Point d'étape à l'oral : premiers artisans prêts et 10 tests réalisés."],
    ["Atteignable", "Les fiches existent déjà grâce au registre SIRENE : l'artisan n'a qu'à activer et compléter la sienne. Démarchage par binômes chaque mois (sauf juillet-août) pendant 18 mois, sur place, par téléphone, par e-mail et avec les relais de la CMA et de la CCI."],
    ["Réaliste", "Compatible avec six apprentis en alternance (≈ 3 h par personne et par semaine) et un budget de ≈ 885 € pour le lancement du pilote (plancher ≈ 315 €). 100 vitrines forment un annuaire assez fourni pour attirer des particuliers dans l'Oise ; c'est aussi le niveau où l'offre Pro devient rentable."],
    ["Temporellement défini", "Mesuré le 30/06/2028, fin du projet (onglet Statistiques de l'administration du site et tests utilisateurs) ; point d'étape présenté à l'oral Uni4Challenge du 25/01/2027."],
  ], [3, 8]),
  ("p", "Les compteurs « artisans inscrits », « vitrines complètes » et « demandes acceptées » sont suivis en continu dans l'onglet Statistiques de l'administration du site ; la satisfaction des artisans est mesurée par un questionnaire."),
  ("h1", "7. Parties prenantes (PPI11)"),
  ("tableau", "Tableau n°8 : Parties prenantes et besoins", [
    ["Partie prenante", "Cercle", "Besoin principal", "Influence", "Action"],
    ["Équipe projet (6)", "1", "Projet faisable en alternance, valorisable au concours", "Forte", "RACI, point hebdomadaire"],
    ["Particuliers", "1", "Trouver vite un artisan fiable, être sûr d'une réponse", "Forte", "Entretiens, tests"],
    ["Artisans de bouche", "1", "Nouveaux clients, demandes claires, peu de temps à y consacrer", "Forte", "Visites, fiche à compléter"],
    ["Enseignants PPI, jury", "1", "Méthode appliquée, cohérence dossier / produit", "Forte", "Restitutions en AFP"],
    ["CMA de l'Oise, collectivités", "2", "Soutenir le commerce de proximité", "Moyenne", "Présentation de l'outil"],
    ["Producteurs de données (INSEE, Agence Bio)", "2", "Respect des licences et de la non-diffusion", "Forte", "Mentions des sources"],
    ["Hébergeur (Cloudflare)", "2", "Respect des conditions d'usage", "Moyenne", "Rester dans l'offre gratuite"],
  ], [3, 1, 4, 2, 3]),
  ("h1", "8. Périmètre et contraintes (PPI11, PPI15)"),
  ("tableau", "Tableau n°9 : Périmètre du projet", [
    ["IN — dans le projet", "OUT — hors périmètre"],
    ["Annuaire et carte des artisans de bouche (données SIRENE)", "Paiement et vente en ligne"],
    ["Fiche vérifiée et fiche complétée par l'artisan (disponibilités, services)", "Livraison"],
    ["Demande de rendez-vous avec code de suivi, réponse acceptée / déclinée", "Mode entreprise (B2B), traiteur pour collectivités"],
    ["Territoire pilote : Oise", "Applications mobiles natives"],
    ["Entretiens, tests, dossier et pitch", "Métiers hors alimentation"],
  ], [1, 1]),
  ("tableau", "Tableau n°10 : Contraintes Qualité – Coûts – Délais", [
    ["Contrainte", "Pour Providelly"],
    ["Qualité", "Fiches exactes, sources citées, publication des compléments après vérification, RGPD (consentement, durée de conservation), accessibilité."],
    ["Coûts", "Budget cible ≈ 885 € (plancher ≈ 315 €) : démarchage (carburant, achats-tests), supports imprimés, communication, abonnements, stockage ; hébergement et base de données sur offres gratuites (PPI20)."],
    ["Délais", "Point d'étape et 10 tests avant l'oral du 25/01/2027 ; démarchage jusqu'à la fin du projet, le 30/06/2028 ; périodes en entreprise entre les séances."],
  ], [2, 8]),
  ("h1", "9. Synthèse QQOQCCP (PPI15)"),
  ("tableau", "Tableau n°11 : QQOQCCP de Providelly", [
    ["Question", "Réponse"],
    ["Pourquoi ?", "Trouver un artisan de bouche fiable et le joindre pour une demande précise reste incertain ; côté artisan, les demandes arrivent par téléphone, mal qualifiées. Cinq pourquoi : la confiance repose sur des avis déclaratifs → les marqueurs officiels (SIRENE, Bio, agrément) ne sont pas affichés → ils sont dispersés dans des bases publiques → aucun outil ne les relie à une prise de contact → les artisans de bouche sont peu outillés numériquement."],
    ["Qui ?", "Commanditaire : l'équipe (concours). Utilisateurs : particuliers et artisans de bouche. Bénéficiaires : les deux, et le commerce de proximité."],
    ["Quoi ?", "Un service web : annuaire vérifié, fiche complétée, demande de rendez-vous suivie."],
    ["Où ?", "En ligne ; territoire pilote dans l'Oise, puis Hauts-de-France."],
    ["Quand ?", "De novembre 2026 au 25/01/2027 (§ 13)."],
    ["Comment ?", "Démarche agile en itérations de deux semaines calées sur les AFP : entretiens → amélioration → test."],
    ["Combien ?", "Environ 885 € décaissés (plancher ≈ 315 €) et environ 150 heures d'équipe (PPI20)."],
  ], [2, 9]),
  ("h1", "10. Analyse stratégique"),
  ("tableau", "Tableau n°12 : SWOT de Providelly", [
    ["Forces", "Faiblesses"],
    ["S1 service en ligne et fonctionnel · S2 données publiques gratuites et vérifiables · S3 coûts quasi nuls · S4 lien direct avec la majeure", "W1 aucune preuve d'usage à ce jour · W2 fiches encore peu complétées par les artisans · W3 agrément sanitaire et labels pas encore intégrés · W4 technique portée par une personne"],
    ["Opportunités", "Menaces"],
    ["O1 artisans fragilisés qui cherchent des clients · O2 attente de proximité et de circuit court · O3 soutien des CMA et collectivités au commerce local", "T1 annuaires et plateformes établis · T2 faible appétence numérique de certains artisans · T3 RGPD et responsabilité d'intermédiaire"],
  ], [1, 1]),
  ("puces", [
    "**SO** — lancer le pilote dans l'Oise en s'appuyant sur la CMA (S2 × O3).",
    "**WO** — aller voir les artisans pour faire compléter les fiches (W2 × O1).",
    "**ST** — se distinguer des annuaires par la vérification officielle affichée (S2 × T1).",
    "**WT** — documenter la chaîne technique, former un binôme, appliquer le RGPD dès le pilote (W4 × T3).",
  ]),
  ("p", "Cap stratégique : s'imposer dans l'Oise comme l'outil le plus simple pour trouver un artisan de bouche fiable et lui adresser une demande, avant d'élargir."),
  ("h1", "11. Cahier des charges et état du produit"),
  ("p", "Le tableau n°13 traduit le canevas en exigences priorisées (MoSCoW) et indique, pour chacune, l'état réel du produit au 05/12/2026. Il garantit que le discours du dossier et de l'oral correspond à ce que le jury pourra tester."),
  ("tableau", "Tableau n°13 : Exigences fonctionnelles, priorité et état", [
    ["#", "Exigence", "Priorité", "État au 05/12/2026"],
    ["EF1", "Fiche artisan : identité vérifiée (SIREN, activité, Bio) + spécialités, disponibilités, services complétés par l'artisan", "Must", "Fait (compléments publiés après validation)"],
    ["EF2", "Recherche par métier, ville, région, « autour de moi », carte, filtre territoire pilote", "Must", "Fait"],
    ["EF3", "Demande : objet, date, créneau, besoin, contact, consentement", "Must", "Fait (photos : phase 2)"],
    ["EF4", "Réponse acceptée / déclinée et suivi par code", "Must", "Fait — en phase pilote, l'équipe recueille la réponse de l'artisan et la saisit (approche « concierge »)"],
    ["EF5", "Notification par email du client et de l'équipe", "Should", "Prêt dans le code ; à activer (service d'envoi et domaine)"],
    ["EF6", "Espace artisan avec connexion pour répondre lui-même", "Should", "À faire (phase 2)"],
    ["EF7", "Confiance : contrôle sanitaire, agrément sanitaire CE et signes de qualité (Label Rouge, AOP) affichés", "Should", "Fait en partie : dernier contrôle officiel Alim'confiance affiché ; agrément et signes de qualité déclarés par l'artisan, vérifiés par l'équipe. À faire : import des listes officielles (INAO, agréments)"],
    ["EF8", "Avis clients authentifiés", "Could", "À faire"],
    ["EF9", "Paiement, livraison, B2B", "Won't (v1)", "Hors périmètre"],
  ], [1, 6, 2, 5]),
  ("tableau", "Tableau n°14 : Exigences non fonctionnelles", [
    ["Exigence", "Réponse actuelle"],
    ["Sécurité et RGPD", "Consentement explicite, page données personnelles, conservation limitée à 12 mois (purge), administration protégée, anti-spam, échappement des contenus."],
    ["Fiabilité des données", "Sources citées sur chaque fiche ; données non diffusibles exclues ; compléments vérifiés avant publication."],
    ["Qualité logicielle", "Tests automatisés du parcours complet (recherche, demande, réponse, suivi, fiche, migration de base)."],
    ["Accessibilité", "Libellés de formulaires, lien d'évitement, navigation clavier, focus visible et maintenu dans les fenêtres, lisibilité mobile."],
    ["Mobilité", "Application web progressive : installable sur l'écran d'accueil, pages consultables hors connexion."],
  ], [3, 8]),
  ("h1", "12. Valider l'idée, puis la solution (PPI9, PPI13)"),
  ("tableau", "Tableau n°15 : Hypothèses à tester", [
    ["Hypothèse", "Méthode", "Critère de réussite"],
    ["H1 — Les particuliers peinent à trouver un artisan de bouche fiable pour une demande particulière", "5 entretiens sur leur dernière commande spéciale (pas « utiliseriez-vous ? »)", "Au moins 3 sur 5 citent un frein réel"],
    ["H2 — Les artisans veulent plus de clients locaux et des demandes mieux préparées", "5 entretiens d'artisans de l'Oise", "Au moins 3 sur 5 le confirment"],
    ["H3 — Le parcours fait gagner du temps", "Test chronométré : « trouve un boulanger près de Beauvais et demande un entremets »", "Au moins 6 testeurs sur 10 envoient une demande"],
    ["H4 — Les artisans répondent aux demandes", "Demandes réelles relayées pendant le pilote", "Entre 5 et 15 demandes acceptées d'ici le 30/06/2028"],
  ], [5, 5, 3]),
  ("p", "Le produit minimum viable (MVP) est le parcours déjà en ligne. En phase pilote, l'équipe relaie les demandes aux artisans et saisit leur réponse : cette approche « concierge » teste la valeur du service avant d'investir dans un espace artisan avec connexion."),
  ("h1", "13. Organisation et macroplanning (PPI18, PPI20)"),
  ("tableau", "Tableau n°16 : Lots de travail (WBS du PPI18) et RACI", [
    ["Lot", "Réalise (R)", "Approuve (A)", "Consultés (C)", "Informés (I)"],
    ["1. Piloter le projet (cadrage, AMDEC, planning, budget, financements)", "R1 + R3 Loïc GOUSSANOU", "Équipe", "R6 Illian AOUICH", "Enseignants"],
    ["2. Valider le besoin et les principes économiques", "R4 Wissam KHALDI", "Chef de projet", "CMA de l'Oise", "Équipe"],
    ["3. Développer le service", "R2 Antoine VIEILLOT", "Chef de projet", "R5 Lilian COUSIN", "Équipe"],
    ["4. Lancer le pilote dans l'Oise (artisans, tests)", "R5 Lilian COUSIN", "Chef de projet", "Artisans pilotes, CMA", "Équipe"],
    ["5. Communiquer", "R7 Sabrina EL MAZIANI", "Chef de projet", "R5 Lilian COUSIN", "Équipe"],
    ["6. Lancer la V1 finale", "R6 Illian AOUICH", "Chef de projet", "R2 Antoine VIEILLOT", "Équipe"],
    ["Dossier et oral Uni4Challenge", "R1 + R3 (dossier), R7 (oral)", "Équipe", "Pôle Entrepreneuriat, intervenants PPI", "Enseignants"],
  ], [4, 3, 2, 3, 2]),
  ("tableau", "Tableau n°17 : Jalons", [
    ["Jalon", "Date", "Livrable ou décision", "Responsable"],
    ["Recentrage acté", "Semaine 49 (déc. 2026)", "Présentation du recentrage en AFP ; désignation du chef de projet", "R1 + R3"],
    ["Pilote ouvert", "Semaine 02 (janv. 2027)", "Site ouvert aux artisans de l'Oise ; premiers artisans prêts", "R2"],
    ["Point d'étape", "15/01/2027", "Premiers indicateurs mesurés (artisans prêts, demandes, 10 tests)", "R5"],
    ["Dossier déposé", "Semaine 03", "Dossier écrit et déclaration d'usage de l'IA", "R1 + R3"],
    ["Oral Uni4Challenge", "25/01/2027", "Pitch et démonstration en direct", "R7"],
    ["Bilan du pilote", "Juin 2027", "Statut juridique et modèle économique choisis", "R1 + R3"],
    ["Fin du projet", "30/06/2028", "Objectif SMART mesuré : 100 artisans prêts, 5 à 15 demandes acceptées, 6 testeurs sur 10", "R5"],
  ], [3, 2, 5, 2]),
  ("p", "Chemin critique : recrutement des artisans → ouverture du pilote → tests → dossier, puis, jusqu'au 30/06/2028, démarchage mensuel → artisans prêts → demandes acceptées. Les fêtes et l'été ne portent aucune tournée et servent de marge."),
  ("h1", "14. Macrobudget"),
  ("tableau", "Tableau n°18 : Budget prévisionnel", [
    ["Poste", "Estimation", "Remarque"],
    ["Démarchage sur le terrain", "≈ 260 €", "Carburant (900 km dans l'Oise), péages, 8 achats-tests chez les artisans, ligne mobile du projet"],
    ["Supports imprimés", "≈ 200 €", "Cartes de visite, flyers, affiches et chevalets avec QR code, autocollants « Artisan vérifié »"],
    ["Communication numérique", "≈ 174 €", "Publicité Facebook / Instagram ciblée sur l'Oise, outil graphique"],
    ["Abonnements", "≈ 41 €", "Nom de domaine, hébergement payant si besoin, boîte contact ; emails : offre gratuite"],
    ["Stockage et sauvegarde", "≈ 45 €", "Stockage en ligne, support de secours pour la démonstration"],
    ["Oral et protection", "≈ 85 €", "Kakemono, impression du dossier, enveloppe e-Soleau"],
    ["Provision pour aléas (10 %)", "≈ 80 €", ""],
    ["Total décaissé", "≈ 885 €", "Plancher ≈ 315 € ; détail poste par poste dans le PPI20 ; temps d'équipe ≈ 150 h non décaissé"],
  ], [4, 2, 5]),
  ("h2", "14.1. Modèle économique : abonnement ou commission ?"),
  ("p", f"Le modèle est choisi en chiffrant nos recettes à partir de nos propres objectifs. Hypothèses : commande moyenne de {ME.PANIER} € ; "
        f"frais fixes d'environ {ME.FIXES} € par an après l'oral ; **scénario A** = début du pilote (15 vitrines, une demande acceptée par artisan "
        "et par mois) ; **scénario B** = 50 artisans actifs dans l'Oise, 3 demandes par mois ; **scénario C** = 150 artisans "
        "en Hauts-de-France, 4 demandes par mois. Pour la commission, la moitié des clients paierait en ligne, avec des frais de paiement de 1,5 % + 0,25 €. "
        "Les taux de passage à l'offre payante (20 à 30 %) sont des hypothèses à vérifier pendant le démarchage."),
  ("tableau", "Tableau n°18 bis : Recettes annuelles selon le modèle économique", [["Modèle", "Scénario A", "Scénario B", "Scénario C"]] + [[B2M(c) for c in l] for l in ME.tableau()], [6, 2, 2, 2]),
  ("tableau", f"Tableau n°18 ter : Résultat annuel après les frais fixes (≈ {ME.FIXES} €)", [["Modèle", "Scénario A", "Scénario B", "Scénario C"]] + [[B2M(c) for c in l] for l in ME.tableau(True)], [6, 2, 2, 2]),
  ("p", "**Décision proposée : un modèle freemium avec une offre Pro à 14,90 € HT par mois, sans aucune commission.**"),
  ("puces", [
    "**La commission rapporte le moins à notre échelle** (≈ 245 € par an au scénario A, moins que les frais fixes). Elle obligerait à encaisser les paiements "
    "en ligne, beaucoup de clients paieraient sur place pour l'éviter, et elle supprimerait notre argument « 0 % de commission ».",
    "**L'abonnement obligatoire rapporte le plus sur le papier**, mais il est incompatible avec l'objectif SMART (100 artisans prêts ne s'obtiennent "
    "que si l'inscription reste gratuite) et 70 % des vitrines disparaîtraient : avec un annuaire vide, les particuliers et donc les demandes partent, "
    "ce qui rend les scénarios B et C irréalistes pour ce modèle.",
    "**Le freemium actuellement codé sur le site ne rapporte rien** : le seuil de 15 clients servis par mois n'est jamais atteint (1 à 4 demandes par "
    "artisan). Il sera remplacé par une limite de 3 demandes par mois dans la version gratuite.",
    f"**Le freemium recommandé couvre les frais dès le scénario A** : {ME.seuil_pro()} artisans Pro suffisent à payer les {ME.FIXES} € annuels. "
    f"Au scénario B, il rembourse en un an le budget du pilote (≈ {ME.BUDGET_PILOTE} €, simulé). L'annuaire reste plein, puisque la fiche et 3 demandes "
    "par mois restent gratuites. Le prix reste sous PagesJaunes (≈ 25 € par mois) et Booksy (59 €).",
    "**Calendrier** : tout est gratuit pendant le pilote, jusqu'à l'oral ; l'offre Pro est proposée ensuite, avec 3 mois offerts aux artisans pionniers ; "
    "le prix est confirmé après avoir demandé aux artisans ce qu'ils seraient prêts à payer.",
  ]),
  ("h1", "15. Risques"),
  ("tableau", "Tableau n°19 : Analyse des risques (probabilité × impact, de 1 à 3)", [
    ["Risque", "P", "I", "Criticité", "Réponse"],
    ["Les artisans ne complètent pas leur fiche et ne répondent pas", "3", "3", "9", "Réduire : visites sur place, approche concierge, appui de la CMA"],
    ["Trop peu de particuliers pour les tests", "2", "3", "6", "Réduire : réseau UniLaSalle, entourage, entreprises d'alternance"],
    ["Données publiques mal interprétées (établissement fermé, non-diffusion)", "2", "2", "4", "Réduire : filtre « actif », exclusion des données non diffusibles, signalement"],
    ["RGPD : données de contact des clients", "2", "2", "4", "Réduire : consentement, minimisation, purge à 12 mois"],
    ["Toute la technique repose sur une personne", "2", "2", "4", "Réduire : documentation, tests automatisés, binôme"],
    ["Confusion avec la version PrestaConnect lors de l'oral", "1", "2", "2", "Éviter : un seul nom, explication du recentrage en une diapositive"],
  ], [6, 1, 1, 2, 6]),
  ("h1", "16. Indicateurs de suivi"),
  ("puces", [
    "**Avancement** : jalons tenus / prévus.",
    "**Validation** : entretiens réalisés (cible 5 + 5) et part qui confirme le problème (cible ≥ 60 %).",
    "**Usage** (tableau de bord du site) : artisans démarchés, artisans prêts (inscrits, vitrine complète ; cible 100 au 30/06/2028), demandes envoyées, demandes acceptées (cible 5 à 15), délai de réponse des artisans, satisfaction des artisans.",
    "**Test** : part des testeurs qui réussissent à envoyer une demande (cible : au moins 6 sur 10) et temps nécessaire.",
    "**Décision** : si H1 ou H2 n'est pas confirmée par les entretiens, ajuster la cible (par exemple traiteurs et événementiel) plutôt que poursuivre à l'identique.",
  ]),
  ("h1", "17. Dossier et pitch Uni4Challenge"),
  ("puces", [
    "Le problème, illustré par une citation de client et d'artisan recueillie en entretien.",
    "Le recentrage : de PrestaConnect à Providelly, en une diapositive.",
    "La solution et une démonstration en direct (avec vidéo de secours).",
    "L'innovation et la concurrence ; la veille, le SWOT.",
    "Le projet : périmètre, objectif SMART, planning, budget, risques.",
    "Les preuves : entretiens, tests, indicateurs du tableau de bord.",
    "L'impact et la demande au jury : contacts d'artisans et de la CMA.",
  ]),
  ("p", "La déclaration d'usage de l'IA est obligatoire dans le dossier du concours ; un modèle est fourni dans le dossier docs/ppi."),
  ("h1", "18. Ce que l'équipe doit compléter"),
  ("puces", [
    "Valider le recentrage en AFP (chef de projet : Loïc GOUSSANOU, rôles R1 + R3 de l'OBS du PPI18).",
    "Mener les entretiens et remplir le tableau n°15 avec les résultats réels.",
    "Recruter les artisans pilotes de l'Oise et faire compléter leurs fiches.",
    "Vérifier une dernière fois chaque chiffre à sa source avant le dépôt (marqué « à recouper » dans la veille).",
    "Déposer les livrables intermédiaires sur Moodle avec le nommage PPI[x]-[Livrable]-[Noms] (dépôt par le référent du groupe).",
  ]),
  ("h1", "Conclusion"),
  ("p", "Le recentrage de PrestaConnect vers Providelly répond aux deux faiblesses identifiées par la veille et le cadrage : le lien avec la majeure et un marché généraliste saturé. Le projet dispose désormais d'un produit en ligne cohérent avec son cahier des charges, d'un objectif SMART mesurable dans l'outil et d'un plan de validation. La priorité des prochaines semaines n'est plus technique : elle consiste à obtenir des preuves d'usage auprès des artisans et des particuliers de l'Oise."),
 ],
 "references": [R[k] for k in ("afnor", "agencebio", "agreste", "agrilocal", "altares24", "altares25", "cma", "cnil", "ccf", "api_entreprises", "etalab", "gocater", "inao", "insee_prix", "insee_sirene", "lba", "ocde", "ce853", "pourdebon", "ruche", "uls_charte", "uls_ppi", "fooderise", "pdb_vendeur", "booksy", "pabau", "fedeboul")],
}

# ------------------------------------------------------------------ PPI11
PPI11 = {
 "fichier": "PPI11-Cadrage-AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VIEILLOT",
 "titre": "Cadrage du projet : périmètre, contraintes et objectif SMART",
 "sous_titre": "Projet innovant Providelly",
 "type_livrable": "Livrable intermédiaire PPI11",
 "resume": ("Cette note cadre le projet Providelly, service web qui relie les particuliers aux artisans de bouche vérifiés de leur territoire. Elle rappelle le recentrage "
            "depuis le projet initial PrestaConnect, puis fixe la finalité, le but et l'objectif SMART, les parties prenantes, le périmètre (inclus et exclu) et les contraintes "
            "de qualité, de coûts et de délais. Elle sert de référence à l'équipe jusqu'à l'oral Uni4Challenge."),
 "mots_cles": "cadrage ; périmètre ; objectif SMART ; contraintes QCD ; métiers de bouche ; Providelly.",
 "abstract": ("This note frames Providelly, a web service connecting consumers with verified food craftspeople in their area. It recalls the refocusing from the initial "
              "PrestaConnect project, then sets the purpose, goal and SMART objective, stakeholders, scope (in and out) and quality, cost and time constraints."),
 "keywords": "project framing ; scope ; SMART objective ; constraints ; food craftspeople.",
 "blocs": [
  ("h1", "Introduction"),
  ("p", INTRO_RECENTRAGE + " Cette note applique au nouveau projet la méthode de cadrage du module (UNILASALLE, 2026) et les lignes directrices de la norme NF ISO 21500 (AFNOR, 2012)."),
  ("h1", "1. Le projet recentré"),
  ("tableau", "Tableau n°1 : Du projet PrestaConnect au projet Providelly", TABLE_RECENTRAGE[:6], [2, 4, 5]),
  ("h1", "2. Finalité, but et objectif SMART"),
  ("p", "**Finalité** : rapprocher les particuliers des artisans de bouche de leur territoire et soutenir le commerce alimentaire de proximité. **But** : faire de Providelly l'outil de référence pour trouver un artisan de bouche fiable et lui adresser une demande, dans l'Oise."),
  ("tableau", "Tableau n°2 : Objectif SMART", DOSSIER["blocs"][[i for i, b in enumerate(DOSSIER["blocs"]) if b[0] == "tableau" and b[1].startswith("Tableau n°7")][0]][2], [3, 8]),
  ("h1", "3. Parties prenantes"),
  ("tableau", "Tableau n°3 : Parties prenantes et besoins", DOSSIER["blocs"][[i for i, b in enumerate(DOSSIER["blocs"]) if b[0] == "tableau" and b[1].startswith("Tableau n°8")][0]][2], [3, 1, 4, 2, 3]),
  ("h1", "4. Périmètre"),
  ("p", "Le périmètre est délimité explicitement (cf. tableau n°4) : fixer ce qui est exclu évite la dérive du projet."),
  ("tableau", "Tableau n°4 : Périmètre du projet", DOSSIER["blocs"][[i for i, b in enumerate(DOSSIER["blocs"]) if b[0] == "tableau" and b[1].startswith("Tableau n°9")][0]][2], [1, 1]),
  ("h1", "5. Contraintes et facteurs"),
  ("tableau", "Tableau n°5 : Contraintes Qualité – Coûts – Délais", DOSSIER["blocs"][[i for i, b in enumerate(DOSSIER["blocs"]) if b[0] == "tableau" and b[1].startswith("Tableau n°10")][0]][2], [2, 8]),
  ("puces", [
    "**Facteurs externes** : réglementation (hygiène alimentaire, RGPD), disponibilité des artisans en période de fêtes, conditions de l'hébergeur.",
    "**Facteurs internes** : équipe en alternance, compétences techniques concentrées sur une personne, absence de budget.",
  ]),
  ("h1", "Conclusion"),
  ("p", "Le projet Providelly est désormais cadré : un problème précis, une cible liée à la majeure, un périmètre explicite et un objectif mesurable dans l'outil lui-même. Ce cadrage sera revu au jalon GO / NO GO de la semaine 51, à la lumière des entretiens."),
 ],
 "references": [R[k] for k in ("afnor", "altares25", "insee_sirene", "uls_charte", "uls_ppi")],
}

# ------------------------------------------------------------------ PPI15
PPI15 = {
 "fichier": "PPI15-Synthese-QQOQCCP-AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VIEILLOT",
 "titre": "Synthèse du cadre projet : QQOQCCP et carte mentale",
 "sous_titre": "Projet innovant Providelly",
 "type_livrable": "Livrable intermédiaire PPI15",
 "resume": ("Cette synthèse présente les choix actuels du projet Providelly après les travaux dirigés : la méthode QQOQCCP, en commençant par le « Pourquoi » et "
            "la méthode des cinq pourquoi, puis une carte mentale qui relie problème, cible, solution, périmètre, objectif SMART, ressources et risques. Elle intègre le "
            "recentrage depuis le projet PrestaConnect vers les métiers de bouche."),
 "mots_cles": "QQOQCCP ; cinq pourquoi ; carte mentale ; synthèse ; Providelly.",
 "abstract": ("This summary presents the current choices of the Providelly project: the QQOQCCP method, starting with the why and the five whys, then a mind map "
              "linking problem, target, solution, scope, SMART objective, resources and risks. It includes the refocusing from PrestaConnect to food craftspeople."),
 "keywords": "QQOQCCP ; five whys ; mind map ; project summary ; food craftspeople.",
 "blocs": [
  ("h1", "Introduction"),
  ("p", INTRO_RECENTRAGE + " Cette synthèse fixe les choix actuels de l'équipe ; elle sera mise à jour après les entretiens."),
  ("h1", "1. Le « Pourquoi » en premier"),
  ("p", "Cause directe : un particulier qui veut un entremets sans gluten, un plateau traiteur ou une pièce de viande particulière ne sait pas quel artisan proche est fiable ni comment lui transmettre une demande précise. Les cinq pourquoi remontent à la cause racine :"),
  ("puces", [
    "Pourquoi est-ce incertain ? Parce que la confiance repose sur des avis déclaratifs.",
    "Pourquoi ? Parce que les marqueurs officiels (existence de l'entreprise, Bio, agrément sanitaire) ne sont pas affichés.",
    "Pourquoi ? Parce qu'ils sont dispersés dans des bases publiques distinctes.",
    "Pourquoi ? Parce qu'aucun outil ne les relie à une prise de contact structurée.",
    "Pourquoi ? Parce que les artisans de bouche, peu outillés numériquement, ne sont pas une cible prioritaire des plateformes existantes (cause racine).",
  ]),
  ("h1", "2. QQOQCCP"),
  ("tableau", "Tableau n°1 : QQOQCCP du projet Providelly", DOSSIER["blocs"][[i for i, b in enumerate(DOSSIER["blocs"]) if b[0] == "tableau" and b[1].startswith("Tableau n°11")][0]][2], [2, 9]),
  ("h1", "3. Carte mentale du projet"),
  ("p", "La carte mentale (cf. tableau n°2) part du problème central et déploie les branches qui structurent le projet. Elle est restituée ici sous forme de tableau pour rester lisible à l'impression."),
  ("tableau", "Tableau n°2 : Carte mentale — branches autour du problème central", [
    ["Branche", "Contenu"],
    ["Problème central", "Trouver un artisan de bouche fiable près de chez soi et lui adresser une demande précise"],
    ["Cible", "Particuliers (fêtes, commandes sur-mesure, régimes) ; artisans de bouche de l'Oise"],
    ["Solution", "Annuaire vérifié (SIRENE, Bio) + fiche complétée + demande de rendez-vous suivie par code"],
    ["Proposition de valeur", "Un artisan fiable trouvé et sollicité en moins de 5 minutes, sans commission"],
    ["Périmètre", "IN : annuaire, fiche, demande, pilote Oise · OUT : paiement, livraison, B2B, applications"],
    ["Objectif SMART", "100 artisans de l'Oise prêts sur Providelly, 5 à 15 demandes acceptées, au moins 6 testeurs sur 10 qui envoient une demande, d'ici le 30/06/2028 (point d'étape à l'oral du 25/01/2027)"],
    ["Ressources", "6 apprentis (≈ 150 h), budget ≈ 885 € (plancher ≈ 315 €), hébergement gratuit, données publiques, appui CMA"],
    ["Risques", "Artisans peu réactifs, tests difficiles à organiser, RGPD"],
    ["Indicateurs", "Onglet Statistiques du site : inscrits, vitrines complètes, demandes, demandes acceptées ; questionnaire de satisfaction"],
  ], [3, 8]),
  ("h1", "4. Périmètre et contraintes"),
  ("tableau", "Tableau n°3 : Périmètre du projet", DOSSIER["blocs"][[i for i, b in enumerate(DOSSIER["blocs"]) if b[0] == "tableau" and b[1].startswith("Tableau n°9")][0]][2], [1, 1]),
  ("h1", "Conclusion"),
  ("p", "La synthèse confirme la cohérence du projet recentré : le pourquoi remonte à une cause racine propre aux métiers de bouche, et chaque branche de la carte mentale correspond à une fonction déjà présente dans le service en ligne ou à une action de validation planifiée."),
 ],
 "references": [R[k] for k in ("afnor", "agencebio", "insee_sirene", "uls_ppi")],
}

# ------------------------------------------------------------------ Plan de veille (PPI2 / PPI10)
VEILLE = {
 "fichier": "2627_GROUPE3_FISA4-ALIM_BVS_PLAN-DE-VEILLE",
 "titre": "Plan de veille et intelligence économique",
 "sous_titre": "Projet innovant Providelly — filière des métiers de bouche",
 "type_livrable": "Livrable PPI2 / PPI10 — plan de veille, version 3",
 "resume": ("Ce plan de veille accompagne le recentrage du projet sur les métiers de bouche. Il définit les questions à suivre, les sources fiables et leur fréquence, "
            "présente les chiffres clés du marché et la cartographie des acteurs, puis qualifie chaque information (source primaire, fiabilité, impact sur le projet) "
            "pour éclairer la décision de GO / NO GO."),
 "mots_cles": "veille stratégique ; intelligence économique ; métiers de bouche ; concurrence ; qualification de l'information.",
 "abstract": ("This monitoring plan supports the refocusing of the project on food craftspeople. It defines the questions to follow, reliable sources and frequency, "
              "key market figures and the competitor map, then qualifies each piece of information (primary source, reliability, impact) to inform the go / no-go decision."),
 "keywords": "competitive intelligence ; monitoring plan ; food craftspeople ; information qualification.",
 "blocs": [
  ("h1", "Introduction"),
  ("p", "La version 1 du plan de veille portait sur le projet généraliste PrestaConnect. Elle a montré un marché de la mise en relation saturé et une fiabilité non résolue ; la version 2 a exploré la filière alimentaire. Cette version 3 accompagne le projet recentré, Providelly, et suit la démarche du cours : ciblage, sourcing, collecte, analyse et diffusion (UNILASALLE, 2026)."),
  ("h1", "1. Ciblage : questions et sources"),
  ("tableau", "Tableau n°1 : Plan de veille", DOSSIER["blocs"][[i for i, b in enumerate(DOSSIER["blocs"]) if b[0] == "tableau" and b[1].startswith("Tableau n°4")][0]][2], [2, 4, 5, 2]),
  ("p", "Outils de collecte : alertes sur les sites officiels (Altares, Agreste, INSEE), flux des actualités CNIL et DGCCRF, consultation mensuelle des sites des concurrents, et suivi des jeux de données sur data.gouv.fr."),
  ("h1", "2. Chiffres clés du marché"),
  ("tableau", "Tableau n°2 : Indicateurs clés", [
    ["Indicateur", "Valeur", "Source"],
    ["Entreprises de l'artisanat commercial alimentaire (boulangerie-pâtisserie, charcuterie)", "≈ 38 000, ≈ 16 Md€ de CA (données 2021)", "AGRESTE, 2024"],
    ["Hausse des prix alimentaires en 2023 (moyenne annuelle)", "+ 11,8 %", "INSEE, 2024 — à recouper"],
    ["Défaillances d'entreprises, toutes activités", "67 830 en 2024 ; 69 957 en 2025", "ALTARES, 2025 ; ALTARES, 2026"],
    ["Tendance dans la boulangerie", "Défaillances en baisse en 2024 après la forte hausse de 2022-2023", "ALTARES, 2025"],
  ], [5, 4, 3]),
  ("h1", "3. Cartographie des acteurs"),
  ("tableau", "Tableau n°3 : Acteurs proches et limites", DOSSIER["blocs"][[i for i, b in enumerate(DOSSIER["blocs"]) if b[0] == "tableau" and b[1].startswith("Tableau n°5")][0]][2], [3, 4, 5]),
  ("h1", "4. Qualification de l'information"),
  ("tableau", "Tableau n°4 : Qualification des informations clés", [
    ["Affirmation", "Source primaire", "Fiabilité", "Impact projet"],
    ["Record de défaillances en 2025 (69 957)", "Altares, bilan 2025", "Forte (chiffre national publié, vérifié le 02/12/2026)", "Confirmer : les commerces cherchent des clients"],
    ["La boulangerie s'améliore en 2024", "Altares, bilan 2024", "Forte", "Nuancer le discours : fragilité à dater, pas à généraliser"],
    ["Aucun concurrent ne combine annuaire vérifié et rendez-vous", "Sites officiels des acteurs", "Moyenne (offres évolutives)", "Confirmer, à revérifier avant l'oral"],
    ["Les marqueurs de confiance sont disponibles en données ouvertes", "INSEE (SIRENE), Agence Bio, listes d'établissements agréés", "Forte", "Approfondir : intégrer l'agrément sanitaire"],
  ], [4, 3, 3, 4]),
  ("h1", "5. Analyse et décision"),
  ("p", "La veille confirme la place à prendre : un service de confiance pour les métiers de bouche, fondé sur la donnée publique, qui ne vend pas de produits et ne prélève pas de commission. Elle impose deux prudences : dater les chiffres de fragilité du secteur et revérifier l'offre des concurrents avant l'oral. Décision proposée pour le GO / NO GO : poursuivre, sous réserve que les entretiens (H1, H2) confirment le besoin."),
  ("h1", "Conclusion"),
  ("p", "Ce plan de veille est un document vivant : il sera mis à jour après chaque séance PPI et avant le dépôt du dossier Uni4Challenge, en conservant pour chaque chiffre sa source primaire et sa date."),
 ],
 "references": [R[k] for k in ("agencebio", "agreste", "agrilocal", "altares24", "altares25", "cnil", "ccf", "gocater", "inao", "insee_prix", "insee_sirene", "lba", "ce853", "pourdebon", "ruche", "uls_ppi")],
}

DOCUMENTS = [DOSSIER, PPI11, PPI15, VEILLE]

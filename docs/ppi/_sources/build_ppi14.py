# -*- coding: utf-8 -*-
"""PPI14 « Veille réglementaire et technologique » de Providelly (séance du 04/12/2026) :
py -I docs/ppi/_sources/build_ppi14.py
Complète les axes « Réglementaire » et « Technologique » du plan de veille V2 (PPI10). DOCX + PDF à la charte.
Points vérifiés le 04/12/2026 sur les sources citées ; tout article de loi est à relire dans sa version en vigueur
(Légifrance, EUR-Lex) avant un dépôt final."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charte, contenu

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)
HTMLDIR = os.path.join(ICI, "html")
C = "consulté le 04/12/2026"

R = dict(contenu.R)
R.update({
 "ce852": "PARLEMENT EUROPÉEN et CONSEIL, 2004. Règlement (CE) n° 852/2004 relatif à l'hygiène des denrées alimentaires. Journal officiel de l'Union européenne, L 139. Disponible sur : https://eur-lex.europa.eu/eli/reg/2004/852/oj (" + C + ").",
 "arr2006": "MINISTÈRE DE L'AGRICULTURE, 2006. Arrêté du 8 juin 2006 relatif à l'agrément sanitaire des établissements mettant sur le marché des produits d'origine animale ou des denrées contenant des produits d'origine animale (version consolidée, articles 1er et 12). Disponible sur : https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000819750 (" + C + ").",
 "arr2009": "MINISTÈRE DE L'AGRICULTURE, 2009. Arrêté du 21 décembre 2009 relatif aux règles sanitaires applicables aux activités de commerce de détail, d'entreposage et de transport de produits d'origine animale et denrées alimentaires en contenant. Disponible sur : https://www.legifrance.gouv.fr/loda/id/JORFTEXT000021573483 (" + C + ").",
 "alimconfiance": "DGAL, 2026. Résultats des contrôles officiels sanitaires : dispositif d'information « Alim'confiance ». Jeu de données, data.gouv.fr. Disponible sur : https://www.data.gouv.fr/datasets/resultats-des-controles-officiels-sanitaires-dispositif-dinformation-alimconfiance (" + C + ").",
 "inco": "PARLEMENT EUROPÉEN et CONSEIL, 2011. Règlement (UE) n° 1169/2011 concernant l'information des consommateurs sur les denrées alimentaires (INCO). Journal officiel de l'Union européenne, L 304. Disponible sur : https://eur-lex.europa.eu/eli/reg/2011/1169/oj (" + C + ").",
 "boulanger": "RÉPUBLIQUE FRANÇAISE, 1998. Loi n° 98-405 du 25 mai 1998 déterminant les conditions juridiques de l'exercice de la profession d'artisan boulanger, codifiée depuis le 1er juillet 2016 aux articles L. 122-17 et L. 122-18 du Code de la consommation. Disponible sur : https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000000740530 (" + C + ").",
 "l1117": "DGCCRF, 2026. Les obligations d'information des plateformes numériques (article L. 111-7 du Code de la consommation, décret n° 2017-1434). Paris : Ministère de l'Économie (page du 21/04/2020). Disponible sur : https://www.economie.gouv.fr/dgccrf/laction-de-la-dgccrf/les-enquetes-et-les-controles/les-obligations-dinformation-des-plateformes-numeriques (" + C + ").",
 "codeconso": "RÉPUBLIQUE FRANÇAISE, 2024. Code de la consommation, articles L. 111-7 et L. 111-7-2, dans leur rédaction issue de la loi n° 2024-449 du 21 mai 2024 visant à sécuriser et à réguler l'espace numérique (SREN). Disponible sur : https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006069565/LEGISCTA000032220901 (" + C + ").",
 "etalab": "ETALAB, 2017. Licence Ouverte / Open Licence, version 2.0. Paris : DINUM. Disponible sur : https://www.etalab.gouv.fr/wp-content/uploads/2017/04/ETALAB-Licence-Ouverte-v2.0.pdf (" + C + ").",
 "rgpd": "PARLEMENT EUROPÉEN et CONSEIL, 2016. Règlement (UE) 2016/679 relatif à la protection des personnes physiques à l'égard du traitement des données à caractère personnel (RGPD). Disponible sur : https://eur-lex.europa.eu/eli/reg/2016/679/oj (" + C + ").",
 "dsa": "PARLEMENT EUROPÉEN et CONSEIL, 2022. Règlement (UE) 2022/2065 relatif à un marché unique des services numériques (DSA). Disponible sur : https://eur-lex.europa.eu/eli/reg/2022/2065/oj (" + C + ").",
 "aiact": "PARLEMENT EUROPÉEN et CONSEIL, 2024. Règlement (UE) 2024/1689 établissant des règles harmonisées concernant l'intelligence artificielle. Disponible sur : https://eur-lex.europa.eu/eli/reg/2024/1689/oj (" + C + ").",
 "lcen": "RÉPUBLIQUE FRANÇAISE, 2004. Loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique (LCEN), article 1-1 (créé par la loi n° 2024-449 du 21 mai 2024). Disponible sur : https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000801164 (" + C + ").",
 "d1": "CLOUDFLARE, 2026. D1 : pricing et limits ; changelog « D1 free tier limit enforcement » (01/09/2026). Documentation développeurs. Disponible sur : https://developers.cloudflare.com/d1/platform/limits/ (" + C + ").",
 "osm": "OPENSTREETMAP FOUNDATION, 2026. Tile Usage Policy. Disponible sur : https://operations.osmfoundation.org/policies/tiles/ (" + C + ").",
})

NOMS = "AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VIEILLOT"

PPI14 = {
 "fichier": "PPI14-Veille-Reglementaire-Technologique-" + NOMS,
 "titre": "Veille réglementaire, technologique et d'actualité",
 "sous_titre": "Projet innovant Providelly",
 "type_livrable": "Livrable intermédiaire PPI14 — complète le plan de veille V2",
 "resume": ("Cette note complète les axes « Réglementaire » et « Technologique » du plan de veille de Providelly, service web qui relie les particuliers aux "
            "artisans de bouche vérifiés de leur territoire. Elle recense les textes qui s'appliquent aux artisans affichés (hygiène, agrément sanitaire, "
            "information sur les allergènes, appellation de boulanger) et au service lui-même (plateforme en ligne, RGPD, règlement sur les services numériques), "
            "puis les données ouvertes et les technologies dont dépend le site. Chaque signal est relié à une décision pour le projet."),
 "mots_cles": "veille réglementaire ; veille technologique ; agrément sanitaire ; Alim'confiance ; RGPD ; plateforme en ligne ; données ouvertes.",
 "abstract": ("This note completes the regulatory and technology axes of the Providelly watch plan. It lists the rules applying to the listed food craftspeople "
              "(hygiene, sanitary approval, allergen information, baker title) and to the service itself (online platform duties, GDPR, Digital Services Act), "
              "then the open data and technologies the site relies on. Each signal is linked to a project decision."),
 "keywords": "regulatory watch ; technology watch ; sanitary approval ; GDPR ; online platform ; open data.",
 "blocs": [
  ("h1", "Introduction"),
  ("p", "Le plan de veille V2 (PPI10) avait fixé six axes ; les axes « Réglementaire » et « Technologique » étaient seulement esquissés et renvoyés à la séance PPI14. "
        "Ils sont décisifs pour Providelly à double titre. D'une part, la promesse du service est une **confiance vérifiable** : elle repose sur des marqueurs "
        "officiels (existence au répertoire SIRENE, certification Bio, agrément sanitaire, contrôles d'hygiène) qu'il faut afficher sans les déformer. D'autre part, "
        "le site est une **plateforme de mise en relation** qui collecte des données personnelles : il a lui-même des obligations. Cette note applique la démarche de "
        "veille du module (UNILASALLE, 2026) : identifier les sources, extraire les signaux, en tirer des décisions."),
  ("h1", "1. Veille réglementaire"),
  ("h2", "1.1 Textes qui concernent les artisans affichés"),
  ("p", "Providelly ne fabrique, ne stocke ni ne vend de denrées : il n'est pas exploitant du secteur alimentaire. Mais les informations qu'il affiche sur les artisans "
        "doivent être exactes et ne rien laisser croire de plus que ce que prouvent les sources officielles."),
  ("tableau", "Tableau n°1 : Réglementation des denrées et conséquences pour Providelly", [
    ["Texte", "Ce qu'il impose", "Conséquence pour Providelly", "Décision"],
    ["Règlement (CE) 852/2004 (hygiène générale)", "Obligations d'hygiène pour tout exploitant du secteur alimentaire", "Concerne les artisans, pas le site", "Aucune action ; ne jamais présenter le site comme garant de l'hygiène"],
    ["Règlement (CE) 853/2004, arrêté du 8 juin 2006", "Agrément sanitaire CE pour les établissements qui fournissent d'autres établissements en produits d'origine animale ; dispense possible pour le commerce de détail, sous conditions (article 12 de l'arrêté : au plus 30 % de la production, livraisons dans un rayon de 80 km, plafonds de quantité, déclaration préalable au préfet)", "La majorité des boulangers ou bouchers de détail n'ont pas d'agrément, sans être en faute", "Afficher l'agrément comme un **plus** (traiteurs, charcutiers), jamais son absence comme un défaut"],
    ["Arrêté du 21 décembre 2009 (commerce de détail)", "Règles sanitaires du commerce de détail et de la remise directe au consommateur", "Cadre des artisans affichés et des retraits de commande", "Citer le texte dans la page « Comment nous vérifions »"],
    ["Alim'confiance (résultats des contrôles officiels, en ligne depuis 2017)", "Publication du niveau d'hygiène constaté, visible un an après le contrôle", "Marqueur officiel et récent, exactement dans l'esprit du projet", "Étudier l'affichage du niveau d'hygiène et de la date du contrôle sur la fiche"],
    ["Règlement (UE) 1169/2011 (INCO) et information sur les allergènes", "Information sur les allergènes, y compris pour les denrées non préemballées", "Les demandes sur-mesure peuvent porter sur des régimes et des allergies", "Champ « allergies / régime » dans la demande ; rappeler que l'information engage l'artisan"],
    ["Loi n° 98-405 du 25 mai 1998, aujourd'hui articles L. 122-17 et L. 122-18 du Code de la consommation (appellation « boulanger »)", "Appellation réservée à qui pétrit, façonne et cuit sur place", "Le code d'activité SIRENE ne prouve pas cette pratique", "Libeller « activité déclarée : boulangerie » plutôt que « boulanger artisanal »"],
  ], [3, 4, 4, 4]),
  ("h2", "1.2 Textes qui concernent le service lui-même"),
  ("tableau", "Tableau n°2 : Obligations du service en ligne", [
    ["Texte", "Ce qu'il impose", "État sur Providelly", "Décision"],
    ["Article L. 111-7 du Code de la consommation (rédaction issue de la loi SREN du 21 mai 2024) et décret n° 2017-1434", "Information loyale, claire et transparente sur les modalités de classement et sur toute rémunération qui influence le classement. Depuis 2024, le texte vise les places de marché en ligne et les comparateurs en ligne : un annuaire de mise en relation sans transaction n'en relève pas forcément", "Résultats filtrés par métier et lieu, classés par nom ou par distance (« autour de moi ») ; aucun référencement payant ; critères non expliqués", "Ajouter par précaution une page « Comment sont classés les résultats »"],
    ["Avis en ligne (article L. 111-7-2 du Code de la consommation)", "Dire si les avis publiés sont contrôlés et comment", "Le site ne publie pas d'avis", "Choix assumé : la confiance vient des données officielles ; à revoir si des avis sont ajoutés"],
    ["RGPD (règlement (UE) 2016/679) et recommandations de la CNIL", "Base légale, information, minimisation, durée de conservation, sécurité, sous-traitants", "Case de consentement et mention « Données personnelles & mentions » en place ; purge des demandes possible depuis l'administration (365 jours par défaut), mais manuelle ; hébergeur Cloudflare", "Tenir le registre des traitements ; programmer la purge (tâche planifiée) au lieu d'un geste manuel"],
    ["Données SIRENE (règles de diffusion de l'INSEE, Licence Ouverte)", "Respect du statut de diffusion partielle des entrepreneurs individuels ; mention de la source", "Aucun filtre explicite trouvé dans le script d'import", "Vérifier et filtrer à l'import ; la source INSEE est déjà citée en pied de page"],
    ["Règlement sur les services numériques (DSA, règlement (UE) 2022/2065)", "Obligations de base des services intermédiaires (point de contact, conditions d'utilisation, signalement des contenus illicites) ; allègements pour les micro et petites entreprises", "Fiches complétées par les artisans = contenus de tiers", "Conditions d'utilisation + bouton « signaler une fiche »"],
    ["LCEN (loi n° 2004-575), article 1-1 (ancien article 6 III, déplacé par la loi SREN de 2024)", "Mentions légales : éditeur (nom ou raison sociale, coordonnées, numéro d'immatriculation), directeur de publication, hébergeur (nom, adresse, téléphone)", "Mention « Données personnelles & mentions » présente ; éditeur et hébergeur à vérifier", "Compléter si besoin (éditeur, hébergeur)"],
  ], [3, 4, 4, 4]),
  ("h1", "2. Veille technologique"),
  ("tableau", "Tableau n°3 : Données ouvertes et technologies dont dépend le site", [
    ["Sujet", "Situation au 04/12/2026", "Signal", "Décision"],
    ["API Recherche d'entreprises (DINUM) et base SIRENE (data.gouv.fr)", "Source de l'annuaire (plus de 50 000 entreprises), import par lots", "Gratuite et ouverte, mais limites d'appel et formats susceptibles d'évoluer", "Garder l'import en base plutôt que des appels en direct ; mise à jour mensuelle"],
    ["Annuaire de l'Agence Bio", "Certification Bio affichée sur les fiches", "Stable", "Mise à jour trimestrielle"],
    ["Liste des établissements agréés (DGAL)", "Pas encore intégrée (exigence EF7)", "Données publiques disponibles", "Intégrer pour l'Oise, en priorité les traiteurs et charcutiers"],
    ["Jeu de données Alim'confiance", "Pas encore intégré", "Jeu principal en maintenance sur data.gouv.fr, export transitoire proposé", "Prototype sur l'export ; ne pas en dépendre avant le retour du jeu principal"],
    ["Signes officiels de qualité (INAO)", "Pas encore intégrés", "Données surtout par produit, rarement par établissement", "À vérifier avant toute promesse « Label Rouge / AOP » sur une fiche"],
    ["Cloudflare Workers + base D1 (offre gratuite)", "Site et base hébergés gratuitement", "Depuis le 01/09/2026, les requêtes échouent au-delà des quotas quotidiens (5 millions de lignes lues, 100 000 écrites) ; 500 Mo maximum par base", "Requêtes indexées, suivi du quota dans le tableau de bord, offre payante si le pilote décolle"],
    ["Carte Leaflet + tuiles OpenStreetMap", "Carte des artisans", "La politique d'usage des tuiles OSM interdit un usage intensif", "Prévoir un fournisseur de tuiles si le trafic augmente"],
    ["Site installable (PWA)", "En place : manifeste, service worker hors ligne", "Usage mobile majoritaire attendu", "Tester l'installation lors des tests utilisateurs"],
    ["Intelligence artificielle générative", "Non utilisée dans le site (messagerie entre humains)", "Le règlement (UE) 2024/1689 impose de la transparence aux systèmes qui dialoguent avec des personnes", "Aucune IA conversationnelle avant le pilote ; si ajoutée, l'indiquer clairement"],
  ], [3, 4, 4, 4]),
  ("h1", "3. Veille d'actualité"),
  ("tableau", "Tableau n°4 : Actualité récente", [
    ["Actualité / évolution", "Enjeu identifié", "Incidence sur Providelly", "Décision / recommandation"],
    ["Lancement de Drive Producteur — 2026", "Digitalisation de la vente directe et géolocalisation des producteurs", "Apparition d'un concurrent potentiel", "Comparer les fonctionnalités et identifier nos avantages concurrentiels"],
    ["Développement d'Agriélan — novembre 2026", "Diversification des services : itinéraires, saisonnalité, transparence des prix", "Risque de différenciation insuffisante", "Identifier les fonctionnalités à forte valeur ajoutée"],
    ["Difficultés économiques de La Ruche qui dit Oui ! — 2025", "Fragilité du modèle économique des plateformes alimentaires", "Risque de rentabilité insuffisante", "Étudier la viabilité économique avant une expansion nationale"],
    ["Appel à projets alimentaires SNANC — novembre 2026", "Soutien public aux initiatives alimentaires durables", "Opportunité de financement et de partenariat", "Vérifier les critères d'éligibilité"],
    ["Projet agricole départemental de l'Oise — novembre 2026", "Environ 500 producteurs engagés dans les circuits courts", "Potentiel d'expérimentation territoriale", "Envisager l'Oise comme territoire pilote"],
    ["Enquête de la Chambre d'agriculture de Bretagne — 2026", "Charge de travail importante et rentabilité sous pression des producteurs", "Frein potentiel à l'adoption de nouveaux outils numériques", "Limiter les contraintes administratives liées au référencement"],
    ["Inflation et baisse de la consommation alimentaire — novembre 2026", "Sensibilité accrue des consommateurs aux prix", "Risque de perception du local comme trop coûteux", "Favoriser la transparence et l'accessibilité des prix"],
    ["Développement des Projets d'Avenir Agricole — novembre 2026", "Soutien institutionnel aux initiatives agricoles", "Opportunité de reconnaissance et de mise en réseau", "Étudier les possibilités de labellisation et de partenariat"],
  ], [4, 4, 4, 4]),
  ("h1", "4. Synthèse : signaux et décisions"),
  ("tableau", "Tableau n°5 : Signaux retenus pour le plan de veille", [
    ["Signal", "Type", "Importance", "Décision pour le projet"],
    ["Alim'confiance publie des contrôles officiels récents", "Opportunité", "Forte", "Nouveau marqueur de confiance à étudier (lot L4)"],
    ["Agrément sanitaire : la dispense est la règle pour le détail", "Menace d'erreur", "Forte", "Ne jamais afficher l'absence d'agrément comme un défaut"],
    ["Obligation de transparence sur le classement", "Obligation", "Moyenne", "Page « Comment sont classés les résultats »"],
    ["RGPD : données des demandes de rendez-vous", "Obligation", "Forte", "Registre des traitements, purge programmée"],
    ["Quotas D1 désormais bloquants", "Menace technique", "Moyenne", "Surveiller le tableau de bord pendant le pilote"],
    ["Appellation « boulanger » protégée", "Obligation", "Faible", "Libellés prudents issus du code d'activité"],
  ], [5, 2, 2, 5]),
  ("h1", "Conclusion"),
  ("p", "La réglementation ne bloque pas Providelly : elle l'oriente. Elle confirme l'intérêt d'un service fondé sur des marqueurs officiels, en ajoute un nouveau "
        "(Alim'confiance) et impose trois chantiers légers avant le pilote : transparence du classement, purge programmée des données et contrôle des données SIRENE non diffusibles. Côté technique, "
        "le site reste gratuit à faire fonctionner tant que le trafic du pilote reste modeste, à condition de surveiller les quotas de la base de données."),
 ],
 "references": [R[k] for k in ("alimconfiance", "arr2006", "arr2009", "agencebio", "api_entreprises", "cnil", "d1", "l1117", "codeconso", "inao", "insee_sirene",
                                 "etalab", "osm", "dsa", "aiact", "rgpd", "boulanger", "lcen", "ce852", "ce853", "inco", "uls_ppi", "uls_charte")],
}


def main():
    os.makedirs(HTMLDIR, exist_ok=True)
    f = PPI14["fichier"]
    charte.docx(PPI14, os.path.join(OUT, f + ".docx"))
    h = os.path.join(HTMLDIR, f + ".html")
    charte.html(PPI14, h)
    charte.pdf(h, os.path.join(OUT, f + ".pdf"))
    print("OK", f)


if __name__ == "__main__":
    main()

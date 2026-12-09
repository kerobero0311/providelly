# -*- coding: utf-8 -*-
"""PPI19 — IE et veille stratégique : pratiques défensives appliquées au projet (07/12/2026).
Patrimoine informationnel, menaces (renvoi à l'AMDEC PPI17), mesures de protection, dispositif de veille défensive,
constat de veille du jour sur le nouveau nom. Génère docs/ppi/PPI19-Veille-Defensive-[Noms].docx / .pdf :
py -I docs/ppi/_sources/build_ppi19_veille.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charte
from contenu import R

ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(ICI)
VU = "consulté le 07/12/2026"
R2 = dict(R)
R2.update({
 "anssi": "ANSSI, 2017. Guide d'hygiène informatique : renforcer la sécurité de son système d'information en 42 mesures. Paris : Agence nationale de la sécurité des systèmes d'information. Disponible sur : https://cyber.gouv.fr/publications/guide-dhygiene-informatique (" + VU + ").",
 "cnil_secu": "CNIL, 2024. Guide de la sécurité des données personnelles, édition 2024. Paris : CNIL. Disponible sur : https://www.cnil.fr/fr/guide-de-la-securite-des-donnees-personnelles-nouvelle-edition-2024 (" + VU + ").",
 "certfr": "CERT-FR, 2026. Alertes et avis de sécurité. Paris : ANSSI. Disponible sur : https://www.cert.ssi.gouv.fr/ (" + VU + ").",
 "inpi_soleau": "INPI, 2026. e-Soleau : prouver la date et le contenu d'une création. Courbevoie : Institut national de la propriété industrielle. Disponible sur : https://www.inpi.fr/services-et-prestations/e-soleau (" + VU + ").",
 "sisse": "DIRECTION GÉNÉRALE DES ENTREPRISES (SISSE), 2026. La sécurité économique au quotidien : fiches thématiques ; Service de l'information stratégique et de la sécurité économiques. Paris : DGE. Disponible sur : https://www.entreprises.gouv.fr/fr/securite-economique/service-de-l-information-strategique-et-de-la-securite-economiques-sisse (" + VU + ").",
 "diagseco": "DIRECTION GÉNÉRALE DES ENTREPRISES, 2026. Diagseco : l'outil pour établir un diagnostic de sécurité économique de son entreprise. Paris : DGE. Disponible sur : https://www.entreprises.gouv.fr/fr/securite-economique/diagseco-outil-diagnostic-securite-economique-entreprise (" + VU + ").",
})

NOMS = "AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VIEILLOT"
PPI19 = {
 "fichier": "PPI19-Veille-Defensive-" + NOMS,
 "titre": "Intelligence économique défensive : protéger le projet et organiser sa veille",
 "sous_titre": "Projet innovant Providelly (Groupe 3, ex-Terroir Direct)",
 "type_livrable": "Livrable PPI19 — IE et veille stratégique, pratiques défensives",
 "resume": ("Ce livrable applique au projet les pratiques défensives de l'intelligence économique. Il recense le patrimoine informationnel à protéger "
            "(concept, nom, données des utilisateurs, code, documents du groupe), les menaces qui pèsent sur lui, reprises de la grille AMDEC (PPI17), "
            "puis les mesures de protection retenues et le dispositif de veille défensive : surveillance du nom et de la marque, de la réputation, "
            "des concurrents, de la réglementation et des alertes de sécurité. Un premier constat de veille porte sur le nouveau nom du projet, Providelly."),
 "mots_cles": "intelligence économique ; sécurité économique ; veille défensive ; propriété intellectuelle ; e-Soleau ; RGPD ; AMDEC.",
 "abstract": ("This deliverable applies defensive economic intelligence practices to the project: it lists the information assets to protect, the threats "
              "(taken from the FMEA grid, PPI17), the protection measures and the defensive watch set up (name and trademark, reputation, competitors, "
              "regulation, security alerts). A first watch finding concerns the new project name."),
 "keywords": "economic intelligence ; economic security ; defensive watch ; intellectual property ; GDPR ; FMEA.",
 "blocs": [
  ("h1", "Introduction"),
  ("p", "L'intelligence économique a deux faces : la veille, qui cherche l'information utile, et la protection, qui empêche de perdre la sienne. "
        "Le plan de veille (PPI10) et la veille réglementaire et technologique (PPI14) relevaient de la première. Ce livrable traite de la seconde, "
        "à la suite de la conférence « pratiques défensives de l'IE » (UNILASALLE, 2026). Il suit la démarche proposée par l'État aux petites entreprises : "
        "recenser ce qui a de la valeur, identifier les menaces, appliquer des mesures simples et surveiller (DIRECTION GÉNÉRALE DES ENTREPRISES (SISSE), 2026)."),
  ("h1", "1. Le patrimoine informationnel du projet"),
  ("tableau", "Tableau n°1 : Ce qui a de la valeur et son niveau de sensibilité", [
    ["Actif", "Pourquoi il compte", "Sensibilité", "Où il se trouve"],
    ["Le concept (annuaire vérifié + demande de rendez-vous suivie)", "C'est l'innovation présentée au concours Uni4Challenge", "Élevée jusqu'à l'oral (25/01/2027)", "Dossier de pilotage, pitch, site en ligne"],
    ["Le nom et l'identité visuelle", "Le nom porte la notoriété ; un nom déjà pris oblige à tout refaire", "Élevée", "Site, supports de communication"],
    ["Les données des utilisateurs (demandes, coordonnées)", "Données personnelles : obligation légale de sécurité (RGPD)", "Très élevée", "Base de données de l'hébergeur"],
    ["Le code et la base d'établissements", "Plusieurs semaines de travail ; base issue de données publiques", "Moyenne (dépôt de code public)", "Dépôt GitHub, hébergeur"],
    ["Les documents du groupe (entretiens, budget, contacts d'artisans)", "Résultats de terrain et contacts non publics", "Élevée", "Dossier OneDrive partagé du groupe"],
    ["Les accès (jeton d'administration, comptes)", "Un accès volé donne tout le reste", "Très élevée", "Gestionnaires de mots de passe des membres"],
  ], [4, 5, 2, 4]),
  ("h1", "2. Les menaces"),
  ("p", "Les menaces sont celles déjà cotées dans la grille AMDEC du groupe (PPI17) ; le tableau ci-dessous reprend celles qui touchent l'information."),
  ("tableau", "Tableau n°2 : Menaces sur l'information (criticité G × O × D de l'AMDEC)", [
    ["Menace", "Exemple concret", "Criticité AMDEC"],
    ["Fuite de données personnelles", "Export des demandes partagé par erreur, faille du site", "90 (n°1)"],
    ["Nom ou marque déjà utilisé", "Société TERROIR DIRECT existante (SIREN 988 871 430)", "72 (n°12)"],
    ["Non-conformité RGPD", "Consentement absent, conservation trop longue", "84 (n°13)"],
    ["Fiche d'établissement erronée", "Commerce fermé présenté comme actif : atteinte à la réputation", "120 (n°11)"],
    ["Copie du concept", "Un concurrent reprend l'idée vue au concours ou sur le dépôt public", "Non cotée (à ajouter)"],
    ["Ingénierie sociale", "Faux message demandant le jeton d'administration ou un fichier", "Non cotée (à ajouter)"],
  ], [4, 6, 2]),
  ("h1", "3. Les pratiques défensives retenues"),
  ("tableau", "Tableau n°3 : Mesures de protection, état au 07/12/2026", [
    ["Domaine", "Mesure", "État", "Responsable"],
    ["Propriété intellectuelle", "Dater le concept par une enveloppe e-Soleau (preuve de date et de contenu, pas un monopole) (INPI, 2026)", "À faire (15 €)", "I. AOUICH"],
    ["Nom et marque", "Recherche d'antériorité INPI de « Providelly » avant tout support ; dépôt de marque si le GO est donné (190 € pour une classe)", "À faire (S50)", "I. AOUICH"],
    ["Identité numérique", "Réserver le nom de domaine et les comptes de réseaux sociaux au nom Providelly", "Domaine libre, non acheté", "L. GOUSSANOU"],
    ["Accès", "Un jeton d'administration unique, changé à chaque passation ; mots de passe distincts ; double authentification sur les comptes", "En place (jeton à reposer après le changement de nom)", "A. VIEILLOT"],
    ["Données personnelles", "Minimisation, consentement, purge à 12 mois, limitation de débit, en-têtes de sécurité (CNIL, 2024)", "En place", "A. VIEILLOT"],
    ["Hygiène informatique", "Mises à jour, sauvegarde de la base, pas de clé USB ni de Wi-Fi public pour l'administration (ANSSI, 2017)", "Partiel : sauvegarde à planifier", "A. VIEILLOT"],
    ["Documents du groupe", "Un seul dossier partagé, droits limités au groupe ; pas de données personnelles dans le dépôt public", "En place", "L. COUSIN"],
    ["Discrétion", "Ne pas détailler la feuille de route hors du groupe avant l'oral ; prudence avec les outils d'IA (pas de données personnelles)", "Consigne d'équipe", "Équipe"],
    ["Code public", "Décider en équipe si le dépôt reste public (transparence) ou devient privé jusqu'à l'oral (protection)", "Décision à prendre", "Chef de projet"],
  ], [3, 7, 3, 2]),
  ("h1", "4. Le dispositif de veille défensive"),
  ("tableau", "Tableau n°4 : Ce qu'on surveille, comment et à quel rythme", [
    ["Objet", "Outil (gratuit)", "Fréquence", "Responsable"],
    ["Le nom Providelly et sa variante Providly", "Alerte Google, recherche data.inpi.fr, annuaire des entreprises", "Hebdomadaire", "I. AOUICH"],
    ["Noms de domaine proches", "Recherche RDAP / bureau d'enregistrement", "Mensuelle", "L. GOUSSANOU"],
    ["Réputation", "Recherche du nom sur les réseaux et avis ; messages reçus via le site", "Hebdomadaire", "L. GOUSSANOU"],
    ["Concurrents (Pourdebon, La Ruche qui dit Oui !, annuaires)", "Grille du plan de veille (PPI10)", "Mensuelle", "S. EL MAZIANI"],
    ["Réglementation (RGPD, plateformes, hygiène)", "CNIL, Légifrance (cf. PPI14)", "Mensuelle", "W. KHALDI"],
    ["Alertes de sécurité", "CERT-FR, état de l'hébergeur (CERT-FR, 2026)", "Hebdomadaire", "A. VIEILLOT"],
    ["Diagnostic d'ensemble", "Diagseco, outil de la DGE (DIRECTION GÉNÉRALE DES ENTREPRISES, 2026)", "Une fois avant le GO / NO GO", "Chef de projet"],
  ], [4, 5, 2, 2]),
  ("h1", "5. Constat de veille du 07/12/2026 : le nouveau nom Providelly"),
  ("p", "Le nom Terroir Direct est déjà porté par une entreprise (SIREN 988 871 430) : le groupe l'a remplacé. Deux orthographes ont circulé : "
        "« Providly » (document de l'équipe) et « Providelly » (adresse du site mise en ligne le 07/12/2026). Vérification faite le 07/12/2026 :"),
  ("tableau", "Tableau n°5 : Disponibilité des deux orthographes", [
    ["Vérification", "Providly", "Providelly"],
    ["Nom de domaine .fr", "Libre", "Libre"],
    ["Nom de domaine .com", "Déjà enregistré", "Libre"],
    ["Entreprise portant ce nom (annuaire des entreprises)", "Aucune", "Aucune"],
    ["Marque à l'INPI", "Non vérifié (à faire sur data.inpi.fr)", "Non vérifié (à faire sur data.inpi.fr)"],
  ], [5, 3, 3]),
  ("p", "**Décision** : l'équipe retient « Providelly », libre en .fr et en .com et déjà utilisé par le site en ligne ; « Providly » est écarté (son .com est déjà pris). "
        "La recherche d'antériorité à l'INPI reste à faire avant l'achat du domaine et tout dépôt de marque."),
  ("h1", "Conclusion"),
  ("p", "Le projet a peu de moyens mais des actifs réels : un concept présenté en concours, un nom à sécuriser et des données personnelles. "
        "Les mesures retenues sont gratuites ou presque (15 € pour l'e-Soleau, 190 € pour une marque si le projet continue) et s'appuient sur les guides publics. "
        "La veille défensive tient en sept surveillances réparties entre les membres ; ses résultats alimentent la grille AMDEC, revue à chaque jalon."),
 ],
 "references": [R2[k] for k in ("anssi", "certfr", "cnil", "cnil_secu", "diagseco", "sisse", "inpi_soleau", "uls_ppi")],
}

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    charte.docx(PPI19, os.path.join(OUT, PPI19["fichier"] + ".docx"))
    h = os.path.join(ICI, "html", PPI19["fichier"] + ".html"); os.makedirs(os.path.dirname(h), exist_ok=True)
    charte.html(PPI19, h)
    charte.pdf(h, os.path.join(OUT, PPI19["fichier"] + ".pdf"))
    print("OK", PPI19["fichier"])

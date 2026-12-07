# -*- coding: utf-8 -*-
"""PPI15 complet (05/12/2026) : part de la version de Lilian COUSIN (04/12, 17 h 32 : introduction, cinq pourquoi
et QQOQCCP réécrits par le groupe, conservés mot pour mot) et ajoute la carte mentale, le périmètre figé,
les contraintes, les objectifs figés, les conseils de l'enseignante (04/12), la conclusion et les références.
Usage : py -I docs/ppi/_sources/build_ppi15_complet.py <docx de Lilian> <docx de sortie>
Le PDF est exporté ensuite par Word."""
import os, re, sys, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charte, contenu
from charte import _p, _runs, _table

H1 = lambda t: _p(_runs(t), style="Titre1")
P = lambda t: _p(_runs(t), jc="both")
PUCES = lambda L: "".join(_p(_runs("•\t" + it), jc="both", after=40, ind=500) for it in L)
def TAB(leg, rows, w): return _p(_runs(leg, bold=True, sz=20), before=80, after=40, keep=True, jc="left") + _table(rows, w)
def tableau_dossier(prefixe):
    return [b for b in contenu.DOSSIER["blocs"] if b[0] == "tableau" and b[1].startswith(prefixe)][0][2]

AJOUT = "".join([
 H1("3. Carte mentale du projet"),
 P("La carte mentale part du problème central et déploie les branches qui structurent le projet. Elle est restituée sous forme de tableau pour rester lisible à l'impression."),
 TAB("Tableau n°2 : Carte mentale — branches autour du problème central", [
   ["Branche", "Contenu"],
   ["Problème central", "Trouver près de chez soi un professionnel alimentaire fiable et lui adresser une demande précise"],
   ["Cible", "Particuliers (fêtes, commandes sur-mesure, régimes) ; artisans de bouche de l'Oise"],
   ["Solution", "Annuaire vérifié par la donnée officielle (SIRENE, Bio) + fiche complétée par l'artisan + demande de rendez-vous suivie par un code"],
   ["Proposition de valeur", "Pour le particulier : un artisan fiable trouvé et sollicité en moins de 5 minutes. Pour l'artisan : de la visibilité locale et des demandes mieux préparées"],
   ["Territoire", "Pilote dans l'Oise, puis départements limitrophes, Hauts-de-France, puis national selon les résultats"],
   ["Objectif SMART", "10 fiches complétées, 5 demandes acceptées, 2 tests sur 3 réussis en moins de 5 min, avant le 15/01/2027"],
   ["Ressources", "Six apprentis (environ 150 heures d'équipe), un nom de domaine (au moins 10 €), hébergement gratuit, données publiques"],
   ["Risques", "Artisans peu réactifs, trop peu de testeurs, données mal interprétées, RGPD"],
   ["Indicateurs", "Tableau de bord du site : fiches complétées, demandes envoyées, demandes acceptées"],
 ], [3, 8]),
 H1("4. Périmètre figé"),
 P("Le périmètre est figé à la date du 04/12/2026 pour la phase pilote. Toute modification est décidée en équipe au jalon GO / NO GO (semaine 51), après les entretiens."),
 TAB("Tableau n°3 : Périmètre du projet pour la phase pilote", tableau_dossier("Tableau n°9"), [1, 1]),
 H1("5. Contraintes et facteurs"),
 TAB("Tableau n°4 : Contraintes Qualité – Coûts – Délais", tableau_dossier("Tableau n°10"), [2, 8]),
 PUCES([
   "**Facteurs externes** : réglementation (hygiène alimentaire, RGPD, obligations des services en ligne, cf. PPI14), disponibilité des artisans en période de fêtes, conditions de l'hébergeur.",
   "**Facteurs internes** : équipe en alternance, compétences techniques concentrées sur une personne, budget quasi nul.",
 ]),
 H1("6. Objectifs figés"),
 TAB("Tableau n°5 : Finalité, but et objectif SMART", [["Niveau", "Formulation"],
   ["Finalité", "Rapprocher les particuliers des professionnels alimentaires de leur territoire et soutenir le commerce de proximité et les circuits courts."],
   ["But", "Faire de Providelly l'outil de référence pour trouver un artisan de bouche fiable et lui adresser une demande, d'abord dans l'Oise."]]
   + tableau_dossier("Tableau n°7")[1:], [3, 8]),
 H1("7. Conseils de l'enseignante (séance du 04/12) et arbitrages"),
 P("Les remarques reçues en séance ne modifient pas le périmètre du pilote ; elles ouvrent des choix à trancher au GO / NO GO. Les décisions proposées ci-dessous restent à valider par l'équipe."),
 TAB("Tableau n°6 : Remarques reçues et suites proposées", [
   ["Remarque", "Conséquence pour le projet", "Suite proposée"],
   ["Ne pas se comparer aux grandes plateformes (Doctolib, Uber…)", "Une petite structure inconnue ne gagne rien à cette comparaison", "Présenter Providelly pour lui-même dans le pitch et les livrables"],
   ["Bâtir d'abord une base de clients pour que le service fonctionne", "Sans artisans actifs ni demandes, la mise en relation reste vide", "Densifier un seul territoire (Oise) et relayer nous-mêmes les premières demandes (approche concierge)"],
   ["L'apport principal est la visibilité", "C'est l'argument d'adhésion des artisans", "Mettre la visibilité locale en tête de la proposition de valeur côté artisan"],
   ["La plateforme doit être fiable et « tranquille » à utiliser", "Contrainte de qualité", "Parcours court, demandes suivies, réponses de l'artisan sans compte compliqué"],
   ["Réservation avec pré-paiement", "Limite les commandes non retirées, mais le paiement est hors périmètre du pilote (prestataire de paiement, conditions de vente, frais)", "Piste pour l'après-pilote, à chiffrer avant le GO / NO GO"],
   ["Abonnement en fonction du nombre de ventes", "Modèle économique à définir ; s'écarte de la gratuité promise aux artisans", "Gratuit pendant le pilote ; tester l'acceptation d'un abonnement par paliers pendant les entretiens d'artisans"],
   ["Anticiper la sur-affluence", "Un artisan débordé décline ou ne répond plus", "Laisser l'artisan fixer sa capacité par créneau (fonction à prévoir après le pilote)"],
 ], [4, 5, 5]),
 H1("Conclusion"),
 P("La synthèse confirme la cohérence du projet recentré : le pourquoi remonte à une cause racine propre aux métiers de bouche, le périmètre et les objectifs sont figés pour la phase pilote, et chaque branche de la carte mentale correspond à une fonction déjà présente dans le service en ligne ou à une action de validation planifiée. Les remarques de l'enseignante orientent le modèle économique, qui sera arbitré au GO / NO GO de la semaine 51."),
 H1("Références bibliographiques"),
 "".join(_p(_runs(r), jc="left", after=100, ind=600) for r in [contenu.R[k] for k in ("afnor", "agencebio", "insee_sirene", "uls_ppi")]),
])


def main(src, dst):
    zin = zipfile.ZipFile(src)
    doc = zin.read("word/document.xml").decode("utf-8")
    # Nouveau nom du projet (07/12/2026) : seul changement apporté au texte du groupe.
    doc = doc.replace("Terroir Direct", "Providelly")
    if "3. Carte mentale du projet" in doc:
        sys.exit("Le document contient déjà la suite : rien à faire.")
    i = doc.rfind("<w:sectPr")
    doc = doc[:i] + AJOUT + doc[i:]
    tmp = dst + ".tmp"
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for it in zin.infolist():
            zout.writestr(it, doc.encode("utf-8") if it.filename == "word/document.xml" else zin.read(it.filename))
    zin.close()
    os.replace(tmp, dst)
    print("écrit :", dst)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

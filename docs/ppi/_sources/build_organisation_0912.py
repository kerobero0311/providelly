# -*- coding: utf-8 -*-
"""Feuille de route de l'équipe Providelly pour la séance du 09/12/2026 (après-midi) + tableau de suivi Excel.
py -E -P docs/ppi/_sources/build_organisation_0912.py
Produit docs/ppi/Organisation-Equipe-0912-Providelly.html (converti en .docx et .pdf par Word) et
docs/ppi/Suivi-Equipe-Providelly.xlsx (tâches, décisions, rituels)."""
import html, os

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)
E = html.escape

def tab(entetes, lignes, largeurs=None):
    cols = "".join(f'<col style="width:{w}%">' for w in largeurs) if largeurs else ""
    th = "".join(f"<th>{E(h)}</th>" for h in entetes)
    tr = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in l) + "</tr>" for l in lignes)
    return f"<table><colgroup>{cols}</colgroup><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>"

CASE = "☐ oui &nbsp; ☐ non &nbsp; ☐ autre :"

DECISIONS = [
 ("D4", "<b>Budget</b> du pilote", "Cible ≈ 885 € / plancher ≈ 315 € / autre montant", "Valider la cible. Budget SIMULÉ : on le chiffre et on le suit comme si, sans dépenser réellement"),
 ("D6", "<b>Financeurs à solliciter</b> (dossiers montés comme si on les déposait)", "CCI de l'Oise, Chambre d'agriculture de l'Oise, CMA Hauts-de-France (Oise), Pôle Entrepreneuriat UniLaSalle", "Les 4 ; le responsable finances prépare les demandes avant le 18/12"),
 ("D7", "<b>Objectif SMART</b> au 30/06/2028 (fin du projet)", "100 artisans prêts sur le site · 5 à 15 demandes acceptées · au moins 6 testeurs sur 10 envoient une demande ; point d'étape à l'oral du 25/01/2027", "Validé : fin du projet décalée à juin 2028, reporté dans tous les documents"),
 ("D9", "<b>Acheter providelly.fr</b> (≈ 10 €)", "Maintenant / plus tard", "Simulé comme le reste du budget (≈ 10 €) ; on garde l'adresse actuelle du site pour la démo"),
 ("D10", "<b>Prix de la formule Pro</b>", "Pas de prix public pendant le pilote / 19 € HT par mois / autre", "Pas de prix public : tout est gratuit jusqu'à l'oral, le prix vient après l'étude de marché"),
 ("D11", "<b>Dépôt de la marque</b> à l'INPI (190 à 230 €)", "Maintenant / après l'oral / jamais", "Après l'oral ; enveloppe e-Soleau (15 €) dès maintenant"),
 ("D12", "<b>Secteurs de démarchage</b> par binôme", "Voir § 3", "Valider la carte des secteurs proposée"),
 ("D13", "<b>Rituel</b> : jour et heure du point hebdomadaire (15 min, visio)", "Ex. dimanche 20 h / lundi 12 h 30", "À choisir aujourd'hui, même créneau jusqu'au 25/01"),
]

DECISIONS = [(f"D{i}",) + d[1:] for i, d in enumerate(DECISIONS, 1)]

# Les 6 postes, votés dans cet ordre (un poste par personne ; le dernier revient d'office au dernier membre).
# (n°, nom court, intitulé, en une phrase, responsabilités, livrables dont il répond, qualités utiles)
POSTES = [
 ("1", "Chef de projet", "Chef de projet",
  "Il fait avancer le groupe et décide quand il faut trancher.",
  "Anime le point hebdomadaire de 15 min ; tient le planning et le tableau de suivi ; vérifie que chaque tâche a un responsable et une date ; "
  "tranche en cas d'égalité ; valide les livrables avant dépôt ; parle au nom du groupe (enseignants, jury).",
  "Tableau de suivi à jour, planning (PPI22), introduction et conclusion du pitch",
  "Organisé, disponible, à l'aise pour relancer les autres"),
 ("2", "Resp. dossier", "Responsable dossier et livrables",
  "Il s'assure que tout ce qui est écrit est complet, propre et rendu à temps.",
  "Fait le plan du dossier Uni4Challenge et répartit l'écriture ; relit tous les livrables (orthographe, chiffres, nommage) ; "
  "rédige la page « GO acquis » et la déclaration d'usage de l'IA ; transmet les fichiers finaux à Lilian, qui les dépose sur Moodle.",
  "Dossier Uni4Challenge (22/01), livrables PPI relus",
  "Rédaction, rigueur, sens du détail"),
 ("3", "Resp. technique", "Responsable technique (site et démo)",
  "Il garantit que le site marche et que la démonstration ne plante pas.",
  "Gère les comptes techniques et le site ; ouvre les espaces des artisans ; fait la fiche « ouvrir un espace en 5 min » ; "
  "relève les statistiques du site ; prépare la démo en direct et la vidéo de secours de l'oral.",
  "Site et démo opérationnels, statistiques du point d'étape (15/01) et de juin 2028",
  "À l'aise avec l'informatique, fiable"),
 ("4", "Resp. terrain", "Responsable terrain (artisans pilotes et tests)",
  "Il amène de vrais artisans sur Providelly et organise les tests.",
  "Établit la liste des artisans à démarcher (100 à terme) ; planifie les tournées des binômes ; suit qui est contacté, inscrit, vitrine complète ; "
  "organise les tests (10 avant l'oral) ; écrit le questionnaire de satisfaction ; fait le point d'étape le 15/01 et mesure l'objectif SMART le 30/06/2028.",
  "Onglet Artisans du tableau, résultats des tests et de l'objectif SMART",
  "Contact facile, organisé, aime le terrain"),
 ("5", "Resp. finances", "Responsable finances (trésorier et financeurs)",
  "Il tient l'argent du projet, même simulé, et cherche qui pourrait le financer.",
  "Tient le budget simulé (colonne « Dépensé » du PPI22, avec la source de chaque prix) ; repère les aides de la CCI de l'Oise, "
  "de la Chambre d'agriculture de l'Oise, de la CMA Hauts-de-France et du Pôle Entrepreneuriat ; rédige une demande par financeur (non envoyée) ; "
  "fournit la partie budget du dossier et du pitch.",
  "Budget suivi, 4 demandes de financement, partie budget du dossier",
  "Rigueur avec les chiffres, sens de la négociation"),
 ("6", "Resp. communication", "Responsable communication et pitch",
  "Il rend Providelly visible et prépare un oral qui convainc.",
  "Écrit le script de visite et d'appel (2 min) avec les réponses aux objections ; prépare les supports (cartes, affiches QR, réseaux, bande-annonce) ; "
  "construit le diaporama du pitch et organise les répétitions.",
  "Supports de démarchage, diaporama du pitch, 2 répétitions avant le 25/01",
  "Créatif, à l'aise à l'oral et avec le visuel"),
]

ROLES = [
 ("Sabrina EL MAZIANI", "L1 Marché et financement (avec Wissam)", "Demandes de financement (CCI, Chambre d'agriculture, CMA) ; quelques entretiens pour le pitch", "ENTJ : décision, organisation", "B1"),
 ("Wissam KHALDI", "L1 Marché et financement (avec Sabrina)", "Demandes de financement ; synthèse GO (acquis) pour le dossier", "INFJ : écoute, empathie", "B1"),
 ("Lilian COUSIN", "L3 Artisans pilotes, tests, indicateurs", "Rend tous les livrables Moodle ; liste des artisans, planning des tournées, point d'étape du 15/01", "INTP : analyse, rigueur", "B2"),
 ("Loïc GOUSSANOU", "L5 Pitch, oral et communication", "Script de visite, supports imprimés, réseaux, trame du pitch", "ISFP : sens visuel, créativité", "B2"),
 ("Illian AOUICH", "L4 Dossier Uni4Challenge", "Plan du dossier, déclaration d'usage de l'IA, budget et financement dans le dossier", "INTP : structure, rédaction", "B3"),
 ("Antoine VIEILLOT", "L2 Produit (site)", "Comptes techniques, démo du site, ouverture des espaces artisans, statistiques", "ISFJ : fiabilité, suivi", "B3"),
]

BINOMES = [
 ("B1", "Sabrina + Wissam", "Beauvais et Pays de Bray", "Démarchage + suivi des contacts"),
 ("B2", "Lilian + Loïc", "Compiègne, Noyon", "Démarchage + photos des vitrines, supports QR"),
 ("B3", "Illian + Antoine", "Creil, Senlis, Clermont", "Démarchage + ouverture de l'espace artisan sur place"),
]

# (tâche, responsable, échéance, livrable / preuve)
TACHES = [
 ("Créer et partager le tableau de suivi (ce fichier Excel), y noter les votes et les postes", "Chef de projet", "09/12", "Suivi-Equipe-Providelly.xlsx à jour"),
 ("Poser le mot de passe admin, préparer la démo sur l'adresse actuelle du site", "Resp. technique", "13/12", "Démo qui marche de bout en bout"),
 ("Connexion Google et Microsoft, emails (Resend)", "Resp. technique", "14/12", "Un artisan test peut se connecter"),
 ("Fiche mémo « ouvrir l'espace d'un artisan en 5 minutes » pour les binômes", "Resp. technique", "14/12", "1 page dans « Mercredi 9 décembre »"),
 ("Repérer les aides et appels à projets : CCI de l'Oise, Chambre d'agriculture de l'Oise, CMA Hauts-de-France", "Resp. finances", "14/12", "Liste : aide, montant, conditions, date limite"),
 ("Rédiger la lettre de demande type et l'adapter à chaque financeur (non envoyée, comme si)", "Resp. finances", "18/12", "4 lettres dans « Mercredi 9 décembre »"),
 ("Rédiger la page « GO acquis » pour le dossier (problème confirmé, cible retenue)", "Resp. dossier", "18/12", "1 page"),
 ("Liste des artisans cibles (métier, adresse, téléphone, secteur, binôme)", "Resp. terrain", "11/12", "Onglet « Artisans » de ce fichier"),
 ("Planning des tournées (2 par binôme : S51 puis S01-S02)", "Resp. terrain", "14/12", "Dates et itinéraires"),
 ("Questionnaire de satisfaction des artisans (5 questions)", "Resp. terrain", "18/12", "Formulaire en ligne"),
 ("Script de visite et d'appel (2 minutes) + réponses aux objections", "Resp. communication", "14/12", "1 page dans « Mercredi 9 décembre »"),
 ("Préparer les impressions (cartes, affiches QR) et demander un devis (commande simulée)", "Resp. communication", "18/12", "Devis de l'imprimeur"),
 ("Déposer sur Moodle tous les livrables (selon les consignes)", "Lilian COUSIN", "à chaque échéance", "Accusés de dépôt"),
 ("Plan du dossier Uni4Challenge", "Resp. dossier", "18/12", "Plan validé par le chef de projet"),
 ("Tenir la colonne « Dépensé » avec des dépenses simulées (montants réalistes, sources des prix)", "Resp. finances", "chaque semaine", "PPI22 à jour"),
 ("Analyse individuelle MBTI / fonctionnement d'équipe", "Tous", "15/01", "Dépôt individuel"),
]

PLUS_TARD = [
 "<b>21/12 – 01/01 (fêtes)</b> : aucune tâche obligatoire ; marge si les entretiens ou les visites ont glissé.",
 "<b>S01 – S02 (04/01 – 15/01)</b> : 2e tournée de chaque binôme, espaces artisans ouverts et vitrines remplies sur place, 10 tests utilisateurs.",
 "<b>11/01 (J3)</b> : pilote ouvert, premiers artisans prêts. <b>15/01 (J4)</b> : point d'étape des indicateurs (resp. terrain).",
 "<b>18 – 22/01 (école)</b> : quiz 2, pitch training, dépôt du dossier le 22/01 (J5). <b>25/01</b> : oral Uni4Challenge (J6), démonstration en direct et vidéo de secours.",
 "<b>Février 2027 – juin 2028</b> : démarchage chaque mois (sauf juillet-août) ; <b>juin 2027 (J7)</b> : bilan du pilote ; <b>30/06/2028 (J8)</b> : mesure de l'objectif SMART, fin du projet.",
]

REGLES = [
 "<b>Une tâche = un seul responsable + une date.</b> Celui qui est bloqué le dit au point hebdomadaire, pas la veille de l'échéance.",
 "<b>Point hebdomadaire de 15 minutes</b> (visio) : chacun répond à trois questions, fait / à faire / bloqué. Le chef de projet note les décisions dans l'onglet « Décisions ».",
 "<b>Un seul endroit pour les fichiers</b> : le dossier OneDrive du groupe, un sous-dossier par séance ; nommage PPI[x]-[Livrable]-[Noms] ; les anciennes versions vont dans Archives, on ne supprime rien.",
 "<b>On ne modifie pas le fichier d'un autre sans le prévenir</b> (Word ouvert = fichier verrouillé pour les autres).",
 "<b>Budget simulé</b> : aucune dépense réelle ; chaque dépense « comme si » est notée dans la colonne « Dépensé » du PPI22 avec la source de son prix.",
 "<b>Livrables Moodle</b> : tous rendus par Lilian COUSIN ; envoyez-lui vos fichiers la veille de l'échéance.",
 "<b>Vote</b> : majorité simple des présents ; en cas d'égalité, le chef de projet tranche ; le résultat est noté le jour même.",
]

CSS = """
body{font-family:Calibri,Arial,sans-serif;font-size:10.5pt;color:#1f2a1d;margin:0}
h1{font-size:20pt;color:#2f5d3a;margin:0 0 2pt}
.sous{font-size:11pt;color:#6b7366;margin:0 0 10pt}
h2{font-size:13pt;color:#2f5d3a;border-bottom:1.5pt solid #c6803f;padding-bottom:2pt;margin:14pt 0 6pt}
p{margin:3pt 0}
table{border-collapse:collapse;width:100%;margin:4pt 0 6pt}
th{background:#2f5d3a;color:#fff;font-size:9.5pt;text-align:left;padding:3pt 5pt;border:0.75pt solid #2f5d3a}
td{font-size:9.5pt;padding:3pt 5pt;border:0.75pt solid #c9c3b6;vertical-align:top}
tr:nth-child(even) td{background:#f6f2ea}
.objectif{background:#faf3e8;border-left:4pt solid #c6803f;padding:6pt 9pt;margin:6pt 0 4pt}
ul{margin:2pt 0 4pt 16pt;padding:0}
li{margin:1.5pt 0}
.note{font-size:9pt;color:#6b7366}
.ok{color:#2f5d3a;font-weight:bold}.ko{color:#b5523b;font-weight:bold}
"""

def page():
    h = [f"<!doctype html><html lang='fr'><head><meta charset='utf-8'><title>Providelly — feuille de route de l'équipe</title><style>{CSS}</style></head><body>",
         "<h1>Providelly — feuille de route de l'équipe</h1>",
         "<p class='sous'>Séance du mercredi 09/12/2026, après-midi · Groupe 3, FISA 4 Alimentation &amp; Santé · document de travail, à compléter en séance</p>",
         "<div class='objectif'><b>But de la séance :</b> repartir avec <b>6 postes votés (un par personne, chef de projet d'abord)</b>, <b>des décisions votées</b> et "
         "<b>la liste des tâches jusqu'au 18/12</b>. Tout est noté dans le tableau de suivi (Suivi-Equipe-Providelly.xlsx).</div>",
         "<h2>1. Ordre du jour (1 h 30)</h2>",
         tab(["Durée", "Sujet", "Résultat attendu"], [
             ("10 min", "Où on en est (§ 2)", "Tout le monde a la même image du projet"),
             ("30 min", "Vote des 6 postes (§ 3), chef de projet d'abord", "Un poste par personne"),
             ("20 min", "Autres décisions (§ 4) et binômes", "Colonne « Résultat » remplie"),
             ("20 min", "Tâches jusqu'au 18/12 (§ 5)", "Chacun repart avec ses tâches et ses dates"),
             ("10 min", "Règles de fonctionnement (§ 6), prochain point", "Date du prochain point hebdomadaire"),
         ], [12, 50, 38]),
         "<h2>2. Où on en est</h2>",
         tab(["Fait", "Manque (bloquant)"], [(
             "<ul><li>Site en ligne : annuaire vérifié, fiches, demandes suivies par code, espaces artisan et particulier, messagerie, vitrine</li>"
             "<li>Livrables rédigés : dossier de pilotage, PPI11, 13, 14, 15, 17, 18, 19, 22, 23</li>"
             "<li>Budget revu (≈ 885 €, plancher ≈ 315 €) et objectif SMART renforcé</li>"
             "<li>Kit de communication (affiches, visuels, vidéos)</li></ul>",
             "<ul><li class='ko'>Aucun poste attribué, pas de chef de projet</li>"
             "<li class='ok'>GO considéré comme acquis (décision du groupe)</li>"
             "<li class='ko'>Aucun artisan pilote recruté</li>"
             "<li>Budget simulé : aucune dépense réelle</li>"
             "<li class='ko'>Connexion des comptes et emails pas encore activés</li>"
             "<li class='ko'>Financeurs pas encore identifiés en détail</li></ul>")], [50, 50]),
         tab(["Quand", "Ce qui se passe"], [
             ("S50 · 07 – 11/12", "École (PPI17-24) : macroplanning, PESTEL, concours ; <b>lancer entretiens et liste d'artisans</b>"),
             ("S51 · 14 – 18/12", "Entreprise : financements, 1re tournée ; <b>18/12 : GO (J2), considéré comme acquis</b>"),
             ("21/12 – 01/01", "Fêtes : marge, aucune tâche critique"),
             ("S01 – S02 · 04 – 15/01", "Entreprise : 2e tournée, tests ; <b>11/01 pilote ouvert (J3)</b>, <b>15/01 point d'étape (J4)</b>, analyse MBTI individuelle"),
             ("S03 · 18 – 22/01", "École : quiz 2, pitch training, <b>22/01 dépôt du dossier (J5)</b>"),
             ("25/01", "<b>Oral Uni4Challenge (J6)</b>"),
             ("Févr. 2027 – juin 2028", "Démarchage mensuel ; <b>30/06/2028 : mesure de l'objectif SMART (J8)</b>"),
         ], [22, 78]),
         "<h2>3. Les 6 postes : qui fait quoi</h2>",
         "<p>Six personnes, <b>six postes</b> : chacun est <b>responsable</b> d'un domaine (il s'assure que c'est fait, il ne fait pas tout seul). "
         "Tout le monde participe en plus au démarchage, en binôme. <b>Lilian rend tous les livrables Moodle</b>, quel que soit son poste.</p>",
         tab(["Poste", "Son rôle en une phrase", "Il est responsable de…", "Il rend", "Qualités utiles"],
             [(f"<b>{p[0]}. {E(p[2])}</b>", E(p[3]), E(p[4]), E(p[5]), E(p[6])) for p in POSTES], [15, 17, 38, 16, 14]),
         "<p><b>Comment on vote</b> : dans l'ordre 1 → 6. Pour chaque poste : (1) les volontaires se proposent et disent en 30 secondes pourquoi ; "
         "(2) vote à main levée, majorité simple ; (3) égalité : on revote entre les deux, puis tirage au sort. Une personne élue ne se présente plus. "
         "Le 6e poste revient au dernier membre sans poste. Le profil MBTI du groupe peut aider à se proposer, il ne décide rien.</p>",
         tab(["Poste", "Candidats", "Élu(e)", "Voix"], [(f"{p[0]}. {E(p[2])}", "", "", "") for p in POSTES], [34, 32, 22, 12]),
         "<p><b>Binômes de démarchage</b> (à former après le vote ; proposition) :</p>",
         tab(["Binôme", "Membres", "Secteur proposé (Oise)", "Mission"], [(b, E(m), E(s), E(x)) for b, m, s, x in BINOMES], [10, 22, 28, 40]),
         "<p class='note'>Les secteurs couvrent l'Oise en 6 tournées d'environ 150 km (hypothèse du budget). Covoiturage dès que possible.</p>",
         "<h2>4. Décisions à voter aujourd'hui</h2>",
         "<p>Règle : majorité simple des présents ; en cas d'égalité, le chef de projet tranche. Ces décisions se votent <b>après</b> les postes.</p>",
         tab(["N°", "Décision", "Options", "Proposition", "Résultat du vote"],
             [(n, d, E(o), E(p), CASE) for n, d, o, p in DECISIONS], [5, 27, 23, 27, 18]),
         "<h2>5. Tâches jusqu'au 18/12</h2>",
         tab(["Tâche", "Responsable", "Pour le", "Preuve que c'est fait"], [(E(t), E(r), d, E(p)) for t, r, d, p in TACHES], [44, 22, 9, 25]),
         "<p><b>Ensuite</b> :</p><ul>" + "".join(f"<li>{x}</li>" for x in PLUS_TARD) + "</ul>",
         "<h2>6. Règles de fonctionnement</h2><ul>" + "".join(f"<li>{x}</li>" for x in REGLES) + "</ul>",
         "<p class='note'>Sources : PPI22 (lots, jalons, budget), PPI15 (objectif SMART), PPI18 (WBS), tableau MBTI du groupe (09/12). "
         "À vérifier par chacun avant l'analyse du 15/01 : dans le tableau MBTI, les colonnes « Dominante / Auxiliaire » ne suivent pas toujours l'ordre "
         "habituel des fonctions (par exemple, un profil INTP a pour dominante Ti et pour auxiliaire Ne).</p>",
         "</body></html>"]
    return "".join(h)

def xlsx(out):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.worksheet.datavalidation import DataValidation
    wb = Workbook(); th = Side(style="thin", color="A6A6A6"); B = Border(left=th, right=th, top=th, bottom=th)
    H = PatternFill("solid", fgColor="2F5D3A"); W = Font(bold=True, color="FFFFFF")
    def feuille(ws, entetes, lignes, largeurs, statut_col=None, choix=None):
        for c, h in enumerate(entetes, 1):
            x = ws.cell(1, c, h); x.fill = H; x.font = W; x.border = B; x.alignment = Alignment(wrap_text=True, vertical="center")
        for r, l in enumerate(lignes, 2):
            for c, v in enumerate(l, 1):
                x = ws.cell(r, c, v); x.border = B; x.alignment = Alignment(wrap_text=True, vertical="top")
        for c, w in enumerate(largeurs, 1): ws.column_dimensions[chr(64 + c)].width = w
        ws.freeze_panes = "A2"
        if statut_col:
            dv = DataValidation(type="list", formula1='"' + ",".join(choix) + '"', allow_blank=True)
            ws.add_data_validation(dv); dv.add(f"{statut_col}2:{statut_col}200")
    ws = wb.active; ws.title = "Tâches"
    feuille(ws, ["Tâche", "Responsable", "Échéance", "Preuve que c'est fait", "Statut", "Commentaire / blocage"],
            [(t, r, d, p, "À faire", "") for t, r, d, p in TACHES], [60, 30, 11, 34, 12, 40], "E", ["À faire", "En cours", "Fait", "Bloqué"])
    ws = wb.create_sheet("Décisions")
    nettoie = lambda s: s.replace("<b>", "").replace("</b>", "")
    feuille(ws, ["N°", "Décision", "Options", "Proposition", "Résultat", "Pour / contre / abst.", "Date"],
            [(n, nettoie(d), o, p, "", "", "") for n, d, o, p in DECISIONS], [6, 50, 40, 45, 24, 16, 11], "E", ["Adoptée", "Rejetée", "Reportée", "Modifiée"])
    ws = wb.create_sheet("Postes")
    feuille(ws, ["N°", "Poste", "Responsable de", "Rend", "Élu(e)", "Voix", "Binôme"],
            [(p[0], p[2], p[4], p[5], "", "", "") for p in POSTES], [5, 34, 70, 36, 22, 8, 10])
    ws = wb.create_sheet("Artisans")
    feuille(ws, ["Nom", "Métier", "Adresse", "Commune", "Téléphone", "Secteur", "Binôme", "Contacté le", "Résultat", "Espace ouvert", "Vitrine complète", "Commentaire"],
            [], [28, 18, 30, 16, 14, 14, 8, 12, 16, 12, 14, 30], "I", ["Pas joint", "À rappeler", "Intéressé", "Inscrit", "Refus"])
    ws = wb.create_sheet("Points hebdo")
    feuille(ws, ["Date", "Présents", "Fait", "À faire", "Bloqué", "Décisions"], [], [11, 30, 40, 40, 30, 40])
    wb.save(out)

if __name__ == "__main__":
    h = os.path.join(OUT, "Organisation-Equipe-0912-Providelly.html")
    open(h, "w", encoding="utf-8").write(page())
    xlsx(os.path.join(OUT, "Suivi-Equipe-Providelly.xlsx"))
    print("écrit :", h, "et Suivi-Equipe-Providelly.xlsx")

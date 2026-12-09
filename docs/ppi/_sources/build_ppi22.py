# -*- coding: utf-8 -*-
"""PPI22 « Organisation, macroplanning et macrobudget » de Providelly (préparé le 04/12/2026) :
py -E -P docs/ppi/_sources/build_ppi22.py
Produit un DOCX à la charte (diagramme de Gantt en tableau coloré) et un XLSX (Gantt modifiable).
Reprend les lots, jalons et budget du dossier de pilotage (§ 13-14) en les détaillant semaine par semaine."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charte, contenu

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)
C = "consulté le 04/12/2026"
NOMS = "AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VIEILLOT"

# ------------------------------------------------------------------ calendrier
SEM = [("S49", "30/11"), ("S50", "07/12"), ("S51", "14/12"), ("S52", "21/12"), ("S53", "28/12"),
       ("S01", "04/01"), ("S02", "11/01"), ("S03", "18/01"), ("S04", "25/01")]
ECOLE = {"S49", "S50", "S03", "S04"}          # semaines de séances PPI / oral
MARGE = {"S52", "S53"}                         # fêtes : aucune tâche critique

COUL = {"P": "7FC7BE", "L1": "9DC3E6", "L2": "A9D18E", "L3": "FFD966", "L4": "F4B183", "L5": "C9A0DC", "T": "E6B9B8"}
LOTS = {"P": "Pilotage (chef de projet)", "L1": "L1 Entretiens", "L2": "L2 Produit", "L3": "L3 Artisans pilotes et tests",
        "L4": "L4 Dossier Uni4Challenge", "L5": "L5 Pitch et oral", "T": "Transverse"}

# (lot, tâche, responsable, semaines actives, semaine du jalon ou None, libellé du jalon)
T = [
 ("P",  "Recentrage acté en AFP, chef de projet désigné", "Équipe", [], "S49", "J1"),
 ("P",  "Séances PPI13-16 : veille, QQOQCCP", "Équipe", ["S49"], None, ""),
 ("P",  "Séances PPI17-24 : IE défensive, macroplanning, concours", "Équipe", ["S50"], None, ""),
 ("P",  "Analyse stratégique PESTEL (PPI23)", "Équipe", ["S50"], None, ""),
 ("P",  "Point d'équipe hebdomadaire (15 min, visio)", "Chef de projet", ["S49", "S50", "S51", "S01", "S02", "S03", "S04"], None, ""),
 ("L1", "Guides d'entretien particuliers et artisans", "S. EL MAZIANI, W. KHALDI", ["S49", "S50"], None, ""),
 ("L1", "5 entretiens de particuliers + 5 d'artisans de l'Oise", "S. EL MAZIANI, W. KHALDI", ["S50", "S51"], None, ""),
 ("L1", "Synthèse H1-H2 et décision GO / NO GO", "Chef de projet", ["S51"], "S51", "J2"),
 ("L2", "Mise en conformité du site (classement, mentions légales, signalement)", "A. VIEILLOT", ["S49"], None, ""),
 ("L2", "Mise en ligne de la version conforme", "A. VIEILLOT", ["S50"], None, ""),
 ("L2", "Ajustements après les entretiens", "A. VIEILLOT", ["S51", "S01"], None, ""),
 ("L2", "Suivi technique du pilote (quotas, correctifs)", "A. VIEILLOT", ["S02", "S03"], None, ""),
 ("L2", "Démonstration en direct + vidéo de secours", "A. VIEILLOT", ["S03"], None, ""),
 ("L3", "Liste des artisans cibles de l'Oise (avec la CMA)", "L. COUSIN", ["S50"], None, ""),
 ("L3", "Démarchage (40 artisans) et visites : vitrines complétées", "L. COUSIN", ["S51", "S01", "S02"], "S02", "J3"),
 ("L3", "Tests utilisateurs (10 tests, moins de 5 min)", "L. COUSIN", ["S02"], "S02", "J4"),
 ("L3", "Mesure des indicateurs SMART", "L. COUSIN", ["S02", "S03"], None, ""),
 ("L4", "Plan du dossier, reprise du dossier de pilotage", "I. AOUICH", ["S51", "S01"], None, ""),
 ("L4", "Rédaction du dossier écrit", "I. AOUICH", ["S01", "S02", "S03"], None, ""),
 ("L4", "Résultats des tests, déclaration d'usage de l'IA, dépôt", "I. AOUICH", ["S03"], "S03", "J5"),
 ("L5", "Trame du pitch, diapositive « Les preuves »", "L. GOUSSANOU", ["S02", "S03"], None, ""),
 ("L5", "Pitch training (PPI25-32) et répétitions", "L. GOUSSANOU", ["S03", "S04"], None, ""),
 ("L5", "Oral Uni4Challenge (25/01/2027)", "Équipe", [], "S04", "J6"),
 ("T",  "Veille : relevé mensuel des signaux", "Équipe", ["S50", "S01"], None, ""),
 ("T",  "Nom et marque : nom distinctif, recherche INPI, décision", "Chef de projet", ["S50", "S51", "S01"], None, ""),
]

# Budget revu le 08/12/2026 : (poste, hypothèse, cible €, plancher €)
BUDGET = [
 ("Carburant", "6 tournées ≈ 150 km dans l'Oise = 900 km × 6,5 L/100 km × 1,85 €/L", 110, 110),
 ("Péages et stationnement", "", 20, 20),
 ("Achats-tests chez les artisans pilotes", "8 vraies commandes passées par le site (≈ 15 €)", 120, 0),
 ("Ligne mobile dédiée au projet", "2 mois à ≈ 5 €", 10, 10),
 ("Cartes de visite", "500 exemplaires", 25, 25),
 ("Flyers A5", "1 000 exemplaires (marchés, boutiques)", 40, 0),
 ("Affiches A3 avec QR code", "30 exemplaires (vitrines des artisans)", 30, 30),
 ("Chevalets de comptoir avec QR code", "30 exemplaires", 60, 0),
 ("Autocollants « Artisan vérifié »", "100 exemplaires", 35, 35),
 ("Frais de port", "", 10, 10),
 ("Publicité Facebook / Instagram ciblée sur l'Oise", "2 vagues de 75 € (S01 et S02)", 150, 0),
 ("Outil graphique (Canva Pro)", "2 mois à 12 € ; 0 € si licence école", 24, 0),
 ("Nom de domaine providelly.fr", "1 an (OVH)", 10, 10),
 ("Hébergement Cloudflare (offre payante)", "3 mois à 5 €, si les quotas gratuits sont dépassés", 15, 0),
 ("Boîte contact@providelly.fr", "1 compte, 2 mois", 16, 0),
 ("Envoi d'emails (Resend)", "Offre gratuite : 3 000 emails par mois", 0, 0),
 ("Stockage en ligne", "Photos, vidéos, sauvegardes : 2 To, 2 mois", 20, 20),
 ("SSD ou clé USB de secours", "Vidéo de démonstration hors ligne", 25, 0),
 ("Kakemono et impression du dossier", "Oral Uni4Challenge", 70, 0),
 ("Enveloppe e-Soleau (INPI)", "Date certaine du dossier, des maquettes et du code", 15, 15),
]
ALEAS = (80, 30)

JALONS = [
 ["J1 Recentrage acté", "S49 (04/12/2026)", "Recentrage présenté en AFP ; chef de projet désigné", "Chef de projet"],
 ["J2 GO / NO GO", "S51 (18/12/2026)", "Synthèse H1-H2 : poursuivre ou ajuster la cible", "Chef de projet"],
 ["J3 Pilote ouvert", "S02 (11/01/2027)", "20 artisans inscrits dans l'Oise, dont au moins 15 vitrines complètes", "L. COUSIN"],
 ["J4 Fin des tests", "15/01/2027", "Indicateurs SMART mesurés (15 vitrines, 15 demandes acceptées dont 8 de vrais clients, 8 tests sur 10 < 5 min, satisfaction ≥ 4/5)", "L. COUSIN"],
 ["J5 Dossier déposé", "S03 (22/01/2027)", "Dossier écrit + déclaration d'usage de l'IA", "I. AOUICH"],
 ["J6 Oral", "25/01/2027", "Pitch et démonstration en direct", "L. GOUSSANOU"],
]


def gantt_rows():
    """Lignes du tableau Gantt : marqueurs @lot (barre) et @Jn (jalon) pour la coloration."""
    head = ["Tâche", "Resp."] + [s + "\n" + d for s, d in SEM]
    rows = [head]
    lot_prec = None
    for lot, tache, resp, act, jal, jl in T:
        if lot != lot_prec:
            rows.append(["@SECTION@" + LOTS[lot]] + [""] * (len(SEM) + 1)); lot_prec = lot
        r = [tache, resp]
        for s, _ in SEM:
            if s == jal: r.append("@J" + lot + "@" + jl)
            elif s in act: r.append("@" + lot)
            elif s in MARGE: r.append("@MARGE")
            else: r.append("")
        rows.append(r)
    return rows


_orig_table = charte._table


def _table_gantt(rows, widths):
    """Comme charte._table, avec cellules colorées (barres, jalons, marge) et lignes de section."""
    if not rows or not any(isinstance(c, str) and c.startswith("@") for r in rows for c in r):
        return _orig_table(rows, widths)
    P, R = charte._p, charte._runs
    bd = "<w:tblBorders>" + "".join('<w:%s w:val="single" w:sz="4" w:color="808080"/>' % s for s in ("top", "left", "bottom", "right", "insideH", "insideV")) + "</w:tblBorders>"
    tot = sum(widths); W = lambda i: int(9638 * widths[i] / tot)
    x = '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>' + bd + '<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="40" w:type="dxa"/><w:right w:w="40" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'
    x += "".join('<w:gridCol w:w="%d"/>' % W(i) for i in range(len(widths))) + "</w:tblGrid>"
    shd = lambda c: '<w:shd w:val="clear" w:color="auto" w:fill="%s"/>' % c
    for ri, row in enumerate(rows):
        x += "<w:tr>" + ('<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' if ri == 0 else "<w:trPr><w:cantSplit/></w:trPr>")
        if row[0].startswith("@SECTION@"):
            x += '<w:tc><w:tcPr><w:tcW w:w="%d" w:type="dxa"/><w:gridSpan w:val="%d"/>%s</w:tcPr>' % (9638, len(widths), shd("F2F2F2"))
            x += P(R(row[0][9:], bold=True, sz=16), jc="left", after=0, line=240) + "</w:tc></w:tr>"
            continue
        for ci, cell in enumerate(row):
            fill, txt, bold, jc = None, cell, ri == 0, "left" if ci < 2 else "center"
            if ri == 0 and ci >= 2 and cell[:3] in ECOLE: fill = "D6E4F0"
            elif ri == 0: fill = "E7E6E6"
            if cell.startswith("@MARGE"): fill, txt = "F2F2F2", ""
            elif cell.startswith("@J"):
                lot, jl = cell[2:].split("@"); fill, txt, bold = COUL[lot], "◆ " + jl, True
            elif cell.startswith("@"): fill, txt = COUL[cell[1:]], ""
            x += '<w:tc><w:tcPr><w:tcW w:w="%d" w:type="dxa"/>%s<w:vAlign w:val="center"/></w:tcPr>' % (W(ci), shd(fill) if fill else "")
            x += P(R(txt, bold=bold, sz=15), jc=jc, after=0, line=220) + "</w:tc>"
        x += "</w:tr>"
    return x + "</w:tbl>" + P("", after=60)


charte._table = _table_gantt

R = dict(contenu.R)
R.update({
 "inpi_tarifs": "INPI, 2026. Tarifs des procédures applicables au 2 juillet 2026 ; Tarifs des prestations. Courbevoie : Institut national de la propriété industrielle. Disponible sur : https://www.inpi.fr (" + C + ").",
 "inpi_data": "INPI, 2026. data.inpi.fr : recherche « terroir direct » (entreprises, marques, brevets). Disponible sur : https://data.inpi.fr (" + C + ").",
 "cloudflare_prix": "CLOUDFLARE, 2026. Workers et D1 : pricing (offre gratuite). Documentation développeurs. Disponible sur : https://developers.cloudflare.com/workers/platform/pricing/ (" + C + ").",
})

PPI22 = {
 "fichier": "PPI22-Macroplanning-Macrobudget-" + NOMS,
 "titre": "Organisation, macroplanning et macrobudget",
 "sous_titre": "Projet innovant Providelly",
 "type_livrable": "Livrable intermédiaire PPI22 — détaille le § 13-14 du dossier de pilotage",
 "resume": ("Ce document organise la fin du projet Providelly, service web qui relie les particuliers aux artisans de bouche vérifiés de leur territoire, "
            "de la séance AFP de décembre 2026 à l'oral Uni4Challenge du 25 janvier 2027. Il répartit le travail en cinq lots avec leurs responsables (matrice RACI), "
            "planifie chaque tâche semaine par semaine dans un diagramme de Gantt, fixe six jalons dont une décision GO / NO GO, identifie le chemin critique et les marges, "
            "puis chiffre le budget décaissé (une cible et un plancher, poste par poste) et l'option du dépôt de marque."),
 "mots_cles": "macroplanning ; diagramme de Gantt ; jalons ; RACI ; chemin critique ; macrobudget ; Uni4Challenge.",
 "abstract": ("This document organises the end of the Providelly project, from the December 2026 progress review to the Uni4Challenge pitch on 25 January 2027. "
              "It splits the work into five work packages with owners (RACI), schedules every task week by week in a Gantt chart, sets six milestones including a GO / NO GO "
              "decision, identifies the critical path and the slack, and estimates the cash budget (target and floor, item by item) and the trademark filing option."),
 "keywords": "macro-planning ; Gantt chart ; milestones ; RACI ; critical path ; budget ; Uni4Challenge.",
 "blocs": [
  ("h1", "Introduction"),
  ("p", "Le recentrage de PrestaConnect sur Providelly, acté en semaine 49, laisse **huit semaines** avant l'oral Uni4Challenge du 25/01/2027, dont deux semaines de fêtes "
        "et plusieurs semaines en entreprise (formation par apprentissage). Le dossier de pilotage fixait déjà cinq lots et six jalons ; ce macroplanning les détaille "
        "semaine par semaine pour que chacun sache ce qu'il doit livrer, et quand, et pour repérer à l'avance les tâches qui ne peuvent pas glisser."),
  ("h1", "1. Contraintes de calendrier"),
  ("tableau", "Tableau n°1 : Semaines disponibles", [
    ["Semaine", "Dates", "Présence", "Conséquence pour le projet"],
    ["S49", "30/11 – 04/12/2026", "École (PPI13-16)", "Recentrage acté (J1), veille, QQOQCCP"],
    ["S50", "07/12 – 11/12/2026", "École (PPI17-24)", "Macroplanning, PESTEL, lancement des entretiens"],
    ["S51", "14/12 – 18/12/2026", "Entreprise", "Entretiens à distance ou le samedi ; GO / NO GO (J2)"],
    ["S52 – S53", "21/12/2026 – 01/01/2027", "Fêtes", "Marge : aucune tâche critique"],
    ["S01 – S02", "04/01 – 15/01/2027", "Entreprise", "Pilote ouvert (J3), tests (J4) en soirée et à distance"],
    ["S03", "18/01 – 22/01/2027", "École (PPI25-32)", "Quiz 2, pitch training, dépôt du dossier (J5)"],
    ["S04", "25/01/2027", "Oral", "Oral Uni4Challenge (J6)"],
  ], [2, 4, 3, 6]),
  ("p", "Les semaines en entreprise limitent le temps disponible à environ **3 heures par personne et par semaine** ; les tâches de terrain (entretiens, visites d'artisans) "
        "sont donc concentrées sur les semaines 50 et 51 puis 01 et 02. Les dates de présence sont à confirmer avec le calendrier de l'alternance de chacun."),
  ("h1", "2. Organisation de l'équipe"),
  ("tableau", "Tableau n°2 : Lots de travail et RACI", [
    ["Lot", "Réalise (R)", "Approuve (A)", "Consultés (C)", "Informés (I)"],
    ["L1 Entretiens particuliers et artisans", "Sabrina EL MAZIANI, Wissam KHALDI", "Chef de projet", "CMA de l'Oise", "Équipe"],
    ["L2 Produit Providelly", "Antoine VIEILLOT", "Chef de projet", "Lilian COUSIN", "Équipe"],
    ["L3 Artisans pilotes, tests et indicateurs", "Lilian COUSIN", "Chef de projet", "Artisans pilotes", "Équipe"],
    ["L4 Dossier écrit Uni4Challenge", "Illian AOUICH", "Chef de projet", "Pôle Entrepreneuriat", "Enseignants"],
    ["L5 Pitch et oral", "Loïc GOUSSANOU", "Chef de projet", "Intervenants PPI", "Équipe"],
  ], [4, 3, 2, 3, 2]),
  ("p", "**Rituels** : point d'équipe de 15 minutes chaque semaine (visio) sur trois questions — fait, à faire, blocages ; un tableau partagé des tâches "
        "(dossier OneDrive du groupe) ; toute décision qui change un jalon est validée par le chef de projet et notée dans le tableau."),
  ("saut",),
  ("h1", "3. Diagramme de Gantt"),
  ("p", "Chaque ligne est une tâche ; les cases colorées indiquent les semaines où elle est réalisée, ◆ marque un jalon. En-têtes bleutés : semaines à l'école. "
        "Cases grises : semaines de fêtes (marge). Le même diagramme est fourni en fichier Excel modifiable."),
  ("tableau", "Tableau n°3 : Macroplanning de S49 (2026) à S04 (2027)", gantt_rows(), [11, 4.2] + [1.3] * len(SEM)),
  ("p", "Légende des couleurs : turquoise = pilotage ; bleu = L1 entretiens ; vert = L2 produit ; jaune = L3 artisans et tests ; orange = L4 dossier ; violet = L5 pitch ; rose = transverse (veille, nom et marque)."),
  ("h1", "4. Jalons"),
  ("tableau", "Tableau n°4 : Jalons et livrables", [["Jalon", "Date", "Livrable ou décision", "Responsable"]] + JALONS, [3, 3, 6, 2.5]),
  ("p", "**Jalon J2 (GO / NO GO)** : si moins de 60 % des personnes interrogées confirment le problème (hypothèses H1 ou H2), l'équipe ajuste la cible "
        "(par exemple traiteurs et événementiel) au lieu de poursuivre à l'identique ; les lots L3 à L5 sont alors décalés d'une semaine en utilisant la marge des fêtes."),
  ("h1", "5. Chemin critique et marges"),
  ("p", "Le chemin critique est la suite de tâches dont tout retard décale l'oral : **entretiens (S50-S51) → GO / NO GO (J2) → recrutement des artisans (S51, S01-S02) → "
        "pilote ouvert (J3) → tests (J4) → intégration des résultats au dossier (J5) → oral (J6)**. Il ne laisse que les deux semaines de fêtes comme marge, "
        "et le recrutement des artisans est la tâche la plus risquée (risque de criticité 9 dans le dossier de pilotage)."),
  ("puces", [
    "**Marge** : semaines 52 et 53 ; elles absorbent un glissement des entretiens ou des visites, sans tâche obligatoire.",
    "**Tâches en parallèle** : la rédaction du dossier (L4) et la trame du pitch (L5) avancent pendant le pilote avec des résultats provisoires, puis sont mises à jour en S03.",
    "**Parade au retard du recrutement** : approche « concierge » (l'équipe complète les fiches lors des visites) et appui de la CMA de l'Oise ; trois binômes, deux tournées chacun ; seuil de repli : 10 vitrines, 8 demandes acceptées et 6 tests sur 10, signalé dans le dossier.",
    "**Parade à une panne le jour de l'oral** : vidéo de démonstration enregistrée en S03.",
  ]),
  ("h1", "6. Macrobudget"),
  ("p", "Le premier chiffrage (≈ 58 €) ne comptait ni le démarchage sur le terrain, ni les abonnements, ni le stockage, ni la communication : il a été revu le 08/12/2026. "
        "Le budget distingue une **cible** (pilote complet) et un **plancher** (dépenses indispensables). Les prix sont des estimations, vérifiées au moment de l'achat."),
  ("tableau", "Tableau n°5 : Budget prévisionnel jusqu'à l'oral", [["Poste", "Hypothèse", "Cible", "Plancher"]] + [[p, h, f"{c} €", f"{m} €"] for p, h, c, m in BUDGET]
   + [["Sous-total", "", f"{sum(c for *_, c, m in BUDGET)} €", f"{sum(m for *_, c, m in BUDGET)} €"],
      ["Provision pour aléas (10 %)", "", f"{ALEAS[0]} €", f"{ALEAS[1]} €"],
      ["Total décaissé", "≈ 148 € / personne (cible), ≈ 53 € / personne (plancher)", f"≈ {sum(c for *_, c, m in BUDGET) + ALEAS[0]} €", f"≈ {sum(m for *_, c, m in BUDGET) + ALEAS[1]} €"],
      ["Temps d'équipe", "6 personnes × ≈ 3 h × 8 semaines + séances ; non décaissé, à valoriser", "≈ 150 h", "≈ 150 h"],
      ["Option : dépôt de marque (classes 35 et 42)", "190 € la 1re classe + 40 € ; hors budget, à décider séparément", "230 €", "—"]], [5, 7, 2, 2]),
  ("puces", [
    "**Financement** : l'équipe apporte 300 € (50 € par personne), ce qui couvre le plancher ; le complément (≈ 585 €) est demandé au Pôle Entrepreneuriat d'UniLaSalle, au BDE et aux partenaires (CMA de l'Oise). Rien n'est acquis à ce jour.",
    "**Règle d'engagement** : les postes du plancher sont engagés dès la semaine 50 ; les autres seulement une fois le financement obtenu et après le GO du jalon J2.",
    "**Comptes techniques** (Cloudflare, Google Cloud, Microsoft, Resend, OVH) : gérés par Antoine VIEILLOT.",
    "**Après l'oral**, si le projet continue : ≈ 430 € par an de frais fixes (domaine, hébergement payant, messagerie, stockage, outil graphique).",
    "**Nom** : une société nommée TERROIR DIRECT, active dans la programmation informatique depuis 2025, figure sur data.inpi.fr (INPI, 2026) ; le projet a donc pris le nom Providelly le 07/12/2026. Le dépôt de marque n'est engagé qu'après la recherche d'antériorité.",
  ]),
  ("h1", "7. Suivi de l'avancement"),
  ("puces", [
    "**Avancement** : jalons tenus / jalons prévus, relu à chaque point hebdomadaire.",
    "**Charge** : tâches en retard de plus d'une semaine signalées au chef de projet, qui réaffecte ou utilise la marge.",
    "**Résultats** : entretiens réalisés (cible 5 + 5), artisans démarchés (cible 40), inscrits (20), vitrines complètes (15), demandes acceptées (15, dont 8 de vrais clients), tests réussis en moins de 5 minutes (8 sur 10), satisfaction des artisans (≥ 4/5).",
    "**Budget** : dépenses notées dans le tableau partagé ; alerte à 80 % de l'enveloppe engagée (plancher ou cible selon le financement obtenu).",
  ]),
  ("h1", "Conclusion"),
  ("p", "Le planning tient en huit semaines à condition de lancer les entretiens et la liste des artisans dès la semaine 50 : c'est là que se joue le chemin critique. "
        "La décision GO / NO GO de la semaine 51 protège l'équipe d'un pilote mené sur une cible non confirmée, et les semaines de fêtes servent de réserve. "
        "Le budget, revu à ≈ 885 € (plancher ≈ 315 €), finance surtout le démarchage et la communication : ce sont eux qui conditionnent l'objectif de 15 vitrines et 15 demandes acceptées. Le dépôt de marque reste hors budget."),
 ],
 "references": [R["cloudflare_prix"], R["inpi_data"], R["inpi_tarifs"], R["uls_ppi"]],
}


def xlsx(out):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter as L
    wb = Workbook(); ws = wb.active; ws.title = "Macroplanning"
    th = Side(style="thin", color="808080"); B = Border(left=th, right=th, top=th, bottom=th)
    F = lambda c: PatternFill("solid", fgColor=c)
    ws["A1"] = "Providelly — Macroplanning S49 (2026) à S04 (2027) — Groupe 3, FISA 4 Alimentation & Santé"; ws["A1"].font = Font(bold=True, size=13)
    ws["A2"] = "Cases colorées = semaines de travail ; ◆ = jalon ; en-tête bleu = semaine à l'école ; gris clair = fêtes (marge)."; ws["A2"].font = Font(italic=True, size=9)
    hdr = ["Lot", "Tâche", "Responsable"] + [s + "\n" + d for s, d in SEM]
    for ci, h in enumerate(hdr, 1):
        c = ws.cell(4, ci, h); c.font = Font(bold=True); c.border = B
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.fill = F("D6E4F0" if ci > 3 and SEM[ci - 4][0] in ECOLE else "E7E6E6")
    r = 5
    for lot, tache, resp, act, jal, jl in T:
        vals = [LOTS[lot], tache, resp]
        for ci, v in enumerate(vals, 1):
            c = ws.cell(r, ci, v); c.border = B; c.alignment = Alignment(vertical="center", wrap_text=True)
        for k, (s, _) in enumerate(SEM):
            c = ws.cell(r, 4 + k); c.border = B; c.alignment = Alignment(horizontal="center", vertical="center")
            if s == jal: c.value = "◆ " + jl; c.font = Font(bold=True); c.fill = F(COUL[lot])
            elif s in act: c.fill = F(COUL[lot])
            elif s in MARGE: c.fill = F("F2F2F2")
        r += 1
    ws.column_dimensions["A"].width = 24; ws.column_dimensions["B"].width = 58; ws.column_dimensions["C"].width = 24
    for k in range(len(SEM)): ws.column_dimensions[L(4 + k)].width = 8
    ws.row_dimensions[4].height = 30; ws.freeze_panes = "D5"
    ws.page_setup.orientation = "landscape"; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True; ws.print_title_rows = "4:4"
    r += 1; ws.cell(r, 1, "Légende").font = Font(bold=True)
    for lot, nom in LOTS.items():
        r += 1; ws.cell(r, 1).fill = F(COUL[lot]); ws.cell(r, 2, nom)

    j = wb.create_sheet("Jalons")
    for ci, h in enumerate(["Jalon", "Date", "Livrable ou décision", "Responsable", "Tenu ? (oui / non / date)"], 1):
        c = j.cell(1, ci, h); c.font = Font(bold=True); c.fill = F("E7E6E6"); c.border = B
    for ri, row in enumerate(JALONS, 2):
        for ci, v in enumerate(row + [""], 1):
            c = j.cell(ri, ci, v); c.border = B; c.alignment = Alignment(wrap_text=True, vertical="top")
    for col, w in zip("ABCDE", (22, 18, 60, 16, 22)): j.column_dimensions[col].width = w

    b = wb.create_sheet("Macrobudget")
    rows = [("Poste", "Hypothèse", "Cible (€)", "Plancher (€)", "Dépensé (€)")] + [(p, h, c, m, None) for p, h, c, m in BUDGET]
    for ri, row in enumerate(rows, 1):
        for ci, v in enumerate(row, 1):
            c = b.cell(ri, ci, v); c.border = B
            if ri == 1: c.font = Font(bold=True); c.fill = F("E7E6E6")
    n = len(rows) + 1
    b.cell(n, 1, "Sous-total").font = Font(bold=True)
    for col in "CDE": b.cell(n, " ABCDE".index(col), "=SUM(%s2:%s%d)" % (col, col, n - 1)).font = Font(bold=True)
    b.cell(n + 1, 1, "Provision pour aléas (10 %)"); b.cell(n + 1, 3, ALEAS[0]); b.cell(n + 1, 4, ALEAS[1])
    b.cell(n + 2, 1, "Total décaissé").font = Font(bold=True)
    for col in "CD": b.cell(n + 2, " ABCDE".index(col), "=%s%d+%s%d" % (col, n, col, n + 1)).font = Font(bold=True)
    b.cell(n + 3, 1, "Par personne (6)"); b.cell(n + 3, 3, "=C%d/6" % (n + 2)); b.cell(n + 3, 4, "=D%d/6" % (n + 2))
    for r_ in range(n, n + 4):
        for ci in range(1, 6): b.cell(r_, ci).border = B
    b.cell(n + 5, 1, "Option hors budget : dépôt de marque, classes 35 + 42 (INPI)"); b.cell(n + 5, 3, 230)
    b.cell(n + 6, 1, "Financement : 300 € apportés par l'équipe (50 € / personne) ; ≈ 585 € à demander (Pôle Entrepreneuriat, BDE, CMA de l'Oise).").font = Font(italic=True)
    b.cell(n + 7, 1, "Temps d'équipe : ≈ 150 h, non décaissé (à valoriser dans le dossier). Colonne « Dépensé » à remplir au fil des achats.").font = Font(italic=True)
    b.column_dimensions["A"].width = 46; b.column_dimensions["B"].width = 58
    for col in "CDE": b.column_dimensions[col].width = 13
    wb.save(out)


def main():
    f = PPI22["fichier"]
    charte.docx(PPI22, os.path.join(OUT, f + ".docx"))
    xlsx(os.path.join(OUT, f + ".xlsx"))
    print("OK", f)


if __name__ == "__main__":
    main()

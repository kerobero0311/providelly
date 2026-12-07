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
NOMS = "AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VEILLOT"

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
 ("L2", "Mise en conformité du site (classement, mentions légales, signalement)", "A. VEILLOT", ["S49"], None, ""),
 ("L2", "Mise en ligne de la version conforme", "A. VEILLOT", ["S50"], None, ""),
 ("L2", "Ajustements après les entretiens", "A. VEILLOT", ["S51", "S01"], None, ""),
 ("L2", "Suivi technique du pilote (quotas, correctifs)", "A. VEILLOT", ["S02", "S03"], None, ""),
 ("L2", "Démonstration en direct + vidéo de secours", "A. VEILLOT", ["S03"], None, ""),
 ("L3", "Liste des artisans cibles de l'Oise (avec la CMA)", "L. COUSIN", ["S50"], None, ""),
 ("L3", "Recrutement et visites : fiches complétées", "L. COUSIN", ["S51", "S01", "S02"], "S02", "J3"),
 ("L3", "Tests utilisateurs (3 scénarios, moins de 5 min)", "L. COUSIN", ["S02"], "S02", "J4"),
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

JALONS = [
 ["J1 Recentrage acté", "S49 (04/12/2026)", "Recentrage présenté en AFP ; chef de projet désigné", "Chef de projet"],
 ["J2 GO / NO GO", "S51 (18/12/2026)", "Synthèse H1-H2 : poursuivre ou ajuster la cible", "Chef de projet"],
 ["J3 Pilote ouvert", "S02 (11/01/2027)", "Au moins 10 fiches d'artisans complétées dans l'Oise", "L. COUSIN"],
 ["J4 Fin des tests", "15/01/2027", "Indicateurs SMART mesurés (10 fiches, 5 demandes acceptées, 2 tests sur 3 < 5 min)", "L. COUSIN"],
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
            "puis chiffre le budget décaissé, avec ses options (nom de domaine, dépôt de marque)."),
 "mots_cles": "macroplanning ; diagramme de Gantt ; jalons ; RACI ; chemin critique ; macrobudget ; Uni4Challenge.",
 "abstract": ("This document organises the end of the Providelly project, from the December 2026 progress review to the Uni4Challenge pitch on 25 January 2027. "
              "It splits the work into five work packages with owners (RACI), schedules every task week by week in a Gantt chart, sets six milestones including a GO / NO GO "
              "decision, identifies the critical path and the slack, and estimates the cash budget with its options (domain name, trademark filing)."),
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
    ["L2 Produit Providelly", "Antoine VEILLOT", "Chef de projet", "Lilian COUSIN", "Équipe"],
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
    "**Parade au retard du recrutement** : approche « concierge » (l'équipe complète les fiches lors des visites) et appui de la CMA de l'Oise ; seuil de repli : 6 fiches au lieu de 10, signalé dans le dossier.",
    "**Parade à une panne le jour de l'oral** : vidéo de démonstration enregistrée en S03.",
  ]),
  ("h1", "6. Macrobudget"),
  ("tableau", "Tableau n°5 : Budget prévisionnel jusqu'à l'oral", [
    ["Poste", "Estimation", "Remarque"],
    ["Temps d'équipe", "≈ 150 h", "Non décaissé ; 6 personnes × ≈ 3 h × 8 semaines + séances ; à valoriser dans le dossier"],
    ["Hébergement et base de données", "0 €", "Offre gratuite Cloudflare (Workers + D1), quotas surveillés"],
    ["Envoi d'emails", "0 €", "Offre gratuite d'un service d'envoi"],
    ["Déplacements chez les artisans pilotes", "≈ 40 €", "Oise, covoiturage"],
    ["Impressions (guides d'entretien, affichettes QR code pour les artisans)", "≈ 10 €", "Reprographie de l'école si possible"],
    ["Provision pour aléas (≈ 15 %)", "≈ 8 €", ""],
    ["Total décaissé (socle)", "≈ 58 €", "Paiement en ligne et applications mobiles hors périmètre"],
    ["Option : nom de domaine", "≈ 10 à 15 € / an", "Utile pour envoyer des emails aux clients"],
    ["Option : enveloppe e-Soleau", "15 €", "Date certaine du dossier, des maquettes et du code (INPI)"],
    ["Option : dépôt de marque (classes 35 et 42)", "230 €", "190 € la 1re classe + 40 € ; à décider après la recherche d'antériorité du nom Providelly (société homonyme « TERROIR DIRECT » existante)"],
  ], [5, 2, 7]),
  ("p", "Le socle reste sous **60 €**, financés par l'équipe. Les options de protection ne sont engagées qu'après la vérification du nom (tâche transverse S50-S01) : "
        "une société nommée TERROIR DIRECT, active dans la programmation informatique depuis 2025, figure sur data.inpi.fr (INPI, 2026) ; le projet a donc pris le nom Providelly le 07/12/2026."),
  ("h1", "7. Suivi de l'avancement"),
  ("puces", [
    "**Avancement** : jalons tenus / jalons prévus, relu à chaque point hebdomadaire.",
    "**Charge** : tâches en retard de plus d'une semaine signalées au chef de projet, qui réaffecte ou utilise la marge.",
    "**Résultats** : entretiens réalisés (cible 5 + 5), fiches complétées (cible 10), demandes acceptées (cible 5), tests réussis en moins de 5 minutes (cible 2 sur 3).",
    "**Budget** : dépenses notées dans le tableau partagé ; alerte si le socle dépasse 60 €.",
  ]),
  ("h1", "Conclusion"),
  ("p", "Le planning tient en huit semaines à condition de lancer les entretiens et la liste des artisans dès la semaine 50 : c'est là que se joue le chemin critique. "
        "La décision GO / NO GO de la semaine 51 protège l'équipe d'un pilote mené sur une cible non confirmée, et les semaines de fêtes servent de réserve. "
        "Le budget décaissé reste symbolique ; la seule dépense significative possible, le dépôt de marque, dépend d'abord du choix d'un nom disponible."),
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
    rows = [("Poste", "Montant (€)", "Remarque"),
            ("Hébergement et base de données (Cloudflare gratuit)", 0, ""), ("Envoi d'emails", 0, "Offre gratuite"),
            ("Déplacements chez les artisans pilotes", 40, "Oise, covoiturage"), ("Impressions (guides, affichettes QR)", 10, ""),
            ("Provision pour aléas (≈ 15 %)", 8, "")]
    for ri, row in enumerate(rows, 1):
        for ci, v in enumerate(row, 1):
            c = b.cell(ri, ci, v); c.border = B
            if ri == 1: c.font = Font(bold=True); c.fill = F("E7E6E6")
    n = len(rows) + 1
    b.cell(n, 1, "Total décaissé (socle)").font = Font(bold=True); b.cell(n, 2, "=SUM(B2:B%d)" % (n - 1)).font = Font(bold=True)
    opts = [("Option : nom de domaine (par an)", 15, "10 à 15 €"), ("Option : enveloppe e-Soleau (INPI)", 15, "Date certaine"),
            ("Option : dépôt de marque, classes 35 + 42 (INPI)", 230, "190 € + 40 € ; après vérification INPI du nom")]
    for k, row in enumerate(opts, n + 2):
        for ci, v in enumerate(row, 1): b.cell(k, ci, v).border = B
    t = n + 2 + len(opts)
    b.cell(t, 1, "Total avec toutes les options").font = Font(bold=True); b.cell(t, 2, "=B%d+SUM(B%d:B%d)" % (n, n + 2, t - 1)).font = Font(bold=True)
    b.cell(t + 2, 1, "Temps d'équipe : ≈ 150 h, non décaissé (à valoriser dans le dossier).").font = Font(italic=True)
    b.column_dimensions["A"].width = 52; b.column_dimensions["B"].width = 14; b.column_dimensions["C"].width = 40
    wb.save(out)


def main():
    f = PPI22["fichier"]
    charte.docx(PPI22, os.path.join(OUT, f + ".docx"))
    xlsx(os.path.join(OUT, f + ".xlsx"))
    print("OK", f)


if __name__ == "__main__":
    main()

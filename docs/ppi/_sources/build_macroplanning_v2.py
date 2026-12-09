# -*- coding: utf-8 -*-
"""Macroplanning complet de Providelly (S49 2026 → juin 2027), sur les lots choisis par le groupe le 09/12.
py -E -P -X utf8 docs/ppi/_sources/build_macroplanning_v2.py -> docs/ppi/PPI20-Macroplanning-AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VIEILLOT.xlsx"""
import os
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   "PPI20-Macroplanning-AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VIEILLOT.xlsx")

# colonnes de temps : 9 semaines jusqu'à l'oral, puis 5 mois de pilote
PERIODES = [("S49", "30/11"), ("S50", "07/12"), ("S51", "14/12"), ("S52", "21/12"), ("S53", "28/12"),
            ("S01", "04/01"), ("S02", "11/01"), ("S03", "18/01"), ("S04", "25/01"),
            ("Févr.", "2027"), ("Mars", "2027"), ("Avril", "2027"), ("Mai", "2027"), ("Juin", "2027")]
IDX = {p[0]: i for i, p in enumerate(PERIODES)}
ECOLE = {"S49", "S50", "S03", "S04"}          # semaines à l'école (en-tête bleu)
FETES = {"S52", "S53"}                          # marge, aucune tâche
SEM = ["S49", "S50", "S51", "S01", "S02", "S03", "S04"]
MOIS = ["Févr.", "Mars", "Avril", "Mai", "Juin"]

CP, DOS, TECH, TER, FIN, COM = ("Chef de projet", "Resp. dossier", "Resp. technique", "Resp. terrain",
                                "Resp. finances", "Resp. communication")

# (lot, couleur, [(tâche, responsable, périodes, {période: jalon})])
LOTS = [
 ("PILOTAGE", "7FC7BE", [
   ("Recentrage présenté en AFP", "Tout le groupe", ["S49"], {"S49": "◆ J1"}),
   ("Vote des 6 postes, en commençant par le chef de projet", CP, ["S50"], {}),
   ("Point d'équipe hebdomadaire (15 min) et tableau de suivi", CP, SEM + MOIS, {}),
   ("Revue de l'AMDEC à chaque jalon", CP, ["S51", "S03", "Mars", "Juin"], {}),
   ("Bilan du pilote ; décision : reprise ou fermeture propre", CP, ["Juin"], {"Juin": "◆ J7"}),
 ]),
 ("ÉTUDE", "9DC3E6", [
   ("Guides d'entretien particuliers et artisans", TER, ["S49", "S50"], {}),
   ("5 entretiens de particuliers + 5 d'artisans de l'Oise", TER, ["S50", "S51"], {}),
   ("Synthèse et GO / NO GO (considéré comme acquis)", CP, ["S51"], {"S51": "◆ J2"}),
 ]),
 ("FINANCIER", "C9E2B3", [
   ("Budget simulé : suivi des dépenses (≈ 885 €, plancher 315 €)", FIN, SEM + MOIS, {}),
   ("Demandes d'aide : CCI, CMA, Chambre d'agriculture", FIN, ["S01", "S02", "S03", "Févr."], {}),
   ("Demander aux artisans combien ils paieraient (offre Pro)", FIN, ["S02", "Févr.", "Mars"], {}),
   ("Décision du modèle économique (freemium, Pro 14,90 € HT)", FIN, ["Mars"], {}),
 ]),
 ("JURIDIQUE", "F4B183", [
   ("Nom : recherche INPI, enveloppe e-Soleau", DOS, ["S50", "S51"], {}),
   ("Nom de domaine providelly.fr branché", TECH, ["S50", "S51"], {}),
   ("RGPD : mentions, consentement, registre des traitements", DOS, ["S50", "S51"], {}),
   ("Conditions d'utilisation (Providelly met en relation, ne vend pas)", DOS, ["S51", "S01"], {}),
   ("Étude du statut juridique (association, micro-entreprise)", FIN, ["Avril", "Mai"], {}),
 ]),
 ("INFORMATIQUE", "A9D18E", [
   ("Vérification complète du site avant l'ouverture aux artisans", TECH, ["S51"], {}),
   ("Ouverture du pilote aux artisans de l'Oise", TECH, ["S02"], {"S02": "◆ J3"}),
   ("Corrections après les tests utilisateurs", TECH, ["S02", "S03"], {}),
   ("Démonstration en direct + vidéo de secours", TECH, ["S03", "S04"], {}),
   ("Mise à jour mensuelle des données SIRENE, supervision", TECH, MOIS, {}),
   ("Offre Pro (freemium) mise en place sur le site", TECH, ["Avril", "Mai"], {}),
 ]),
 ("COMMUNICATION", "C9A0DC", [
   ("Création du compte Instagram (kit prêt)", COM, ["S50", "S51"], {}),
   ("Publications : 3 par semaine (calendrier)", COM, ["S01", "S02", "S03", "S04"] + MOIS, {}),
   ("Supports imprimés : affiches, flyers, autocollants", COM, ["S51", "S01"], {}),
   ("Pitch : trame, diapositive « Les preuves », répétitions", COM, ["S03", "S04"], {}),
 ]),
 ("COMMERCE (TERRAIN)", "FFD966", [
   ("Liste de 100 artisans ciblés dans l'Oise (avec la CMA)", TER, ["S50", "S51"], {}),
   ("Kit de démarchage : argumentaire, flyer, guide d'une page", TER, ["S51"], {}),
   ("Tournées de démarchage par binômes (+ téléphone, e-mail)", TER, ["S01", "S02"] + MOIS, {}),
   ("Activation des vitrines et relances des artisans", TER, ["S02", "S03"] + MOIS, {}),
   ("Suivi des demandes : réponse des artisans sous 48 h", TER, ["S02", "S03", "S04"] + MOIS, {}),
 ]),
 ("TESTS ET MESURE", "E6B9B8", [
   ("10 tests utilisateurs (envoyer une demande)", TER, ["S02"], {}),
   ("Point d'étape des indicateurs pour l'oral", TER, ["S03"], {}),
   ("2e série de tests et questionnaire de satisfaction", TER, ["Mai"], {}),
   ("Mesure finale de l'objectif SMART (30/06/2027)", TER, ["Juin"], {}),
 ]),
 ("LIVRABLES", "BDD7EE", [
   ("Dépôts Moodle de chaque séance", "L. COUSIN", ["S49", "S50", "S51", "S01", "S02", "S03", "S04"], {}),
   ("Dossier Uni4Challenge : rédaction", DOS, ["S01", "S02", "S03"], {}),
   ("Dossier déposé + déclaration d'usage de l'IA", DOS, ["S03"], {"S03": "◆ J4"}),
   ("Oral Uni4Challenge (25/01/2027)", "Tout le groupe", ["S04"], {"S04": "◆ J5"}),
   ("Point à mi-parcours du pilote (bilan écrit d'une page)", DOS, ["Mars"], {"Mars": "◆ J6"}),
 ]),
]

JALONS = [
 ("J1 Recentrage acté", "S49 (04/12/2026)", "Recentrage présenté en AFP", "Tout le groupe", "oui"),
 ("J2 GO / NO GO", "S51 (18/12/2026)", "Problème confirmé : on poursuit sur les artisans de bouche de l'Oise (considéré comme acquis)", CP, ""),
 ("J3 Pilote ouvert", "S02 (11/01/2027)", "Site vérifié et ouvert aux artisans de l'Oise ; premières vitrines", TECH, ""),
 ("J4 Dossier déposé", "S03 (22/01/2027)", "Dossier Uni4Challenge + déclaration d'usage de l'IA ; point d'étape des indicateurs", DOS, ""),
 ("J5 Oral", "S04 (25/01/2027)", "Pitch et démonstration en direct", "Tout le groupe", ""),
 ("J6 Mi-parcours", "Fin mars 2027", "Bilan d'une page : artisans prêts, demandes, décision du modèle économique", DOS, ""),
 ("J7 Mesure finale", "30/06/2027", "Objectif SMART : 100 artisans prêts sur le site, 5 à 15 demandes acceptées, au moins 6 testeurs sur 10 envoient une demande ; décision de reprise", TER, ""),
]

fin = Side(style="thin", color="BFBFBF")
B = Border(left=fin, right=fin, top=fin, bottom=fin)
def fill(c): return PatternFill("solid", fgColor=c)

wb = Workbook(); ws = wb.active; ws.title = "Macroplanning"
ws["A1"] = "Providelly — Macroplanning S49 (2026) à juin 2027 — Groupe 3, FISA 4 Alimentation & Santé"
ws["A1"].font = Font(bold=True, size=14, color="2F5D3A")
ws["A2"] = ("Cases colorées = périodes de travail ; ◆ = jalon ; en-tête bleu = semaine à l'école ; gris = fêtes (marge, aucune tâche) ; "
            "à partir de février, une colonne = un mois. Responsable = poste (voir l'onglet Postes).")
ws["A2"].font = Font(italic=True, size=9)
H = 4
for j, t in enumerate(["Lot", "Tâche", "Responsable"], 1):
    c = ws.cell(H, j, t)
for i, (p, d) in enumerate(PERIODES):
    c = ws.cell(H, 4 + i, f"{p}\n{d}")
    c.fill = fill("D6E4F0" if p in ECOLE else "E7E6E6" if p in FETES else "F2F2F2" if p in MOIS else "FFFFFF")
for j in range(1, 4 + len(PERIODES)):
    c = ws.cell(H, j); c.font = Font(bold=True); c.border = B
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    if j <= 3: c.fill = fill("E7E6E6")
ws.row_dimensions[H].height = 30

r = H + 1
for lot, coul, taches in LOTS:
    ws.cell(r, 1, lot).font = Font(bold=True, color="FFFFFF")
    for j in range(1, 4 + len(PERIODES)):
        ws.cell(r, j).fill = fill("2F5D3A"); ws.cell(r, j).border = B
    r += 1
    for t, resp, pers, jal in taches:
        ws.cell(r, 1, {"ÉTUDE": "Étude", "COMMERCE (TERRAIN)": "Commerce", "TESTS ET MESURE": "Tests"}.get(lot, lot.capitalize()))
        ws.cell(r, 2, t); ws.cell(r, 3, resp)
        for j in range(1, 4 + len(PERIODES)):
            c = ws.cell(r, j); c.border = B
            c.alignment = Alignment(vertical="center", wrap_text=j <= 3, horizontal="center" if j > 3 else None)
        ws.cell(r, 1).font = Font(color="808080", size=9)
        for p, _ in PERIODES:
            c = ws.cell(r, 4 + IDX[p])
            if p in FETES: c.fill = fill("F2F2F2")
            if p in pers: c.fill = fill(coul)
            if p in jal:
                c.value = jal[p]; c.font = Font(bold=True, color="C00000")
        r += 1
fin_taches = r - 1

ws.column_dimensions["A"].width = 15; ws.column_dimensions["B"].width = 58; ws.column_dimensions["C"].width = 19
for i in range(len(PERIODES)):
    ws.column_dimensions[get_column_letter(4 + i)].width = 7.5
ws.freeze_panes = "D5"
ws.page_setup.orientation = "landscape"; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True
ws.print_title_rows = "4:4"

r = fin_taches + 2
ws.cell(r, 1, "Chemin critique").font = Font(bold=True)
ws.cell(r, 2, "Liste des artisans → tournées de démarchage → vitrines activées → demandes acceptées → mesure finale. "
              "Un retard sur le démarchage décale tout : le chef de projet le suit chaque semaine.")
ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=3 + len(PERIODES)); ws.cell(r, 2).alignment = Alignment(wrap_text=True)

# onglet Jalons
wj = wb.create_sheet("Jalons")
for j, t in enumerate(["Jalon", "Date", "Livrable ou décision", "Responsable", "Tenu ? (oui / non / date)"], 1):
    c = wj.cell(1, j, t); c.font = Font(bold=True, color="FFFFFF"); c.fill = fill("2F5D3A"); c.border = B
for i, row in enumerate(JALONS, 2):
    for j, v in enumerate(row, 1):
        c = wj.cell(i, j, v); c.border = B; c.alignment = Alignment(wrap_text=True, vertical="top")
for col, w in zip("ABCDE", (20, 18, 70, 18, 26)): wj.column_dimensions[col].width = w

# onglet Postes
wp = wb.create_sheet("Postes")
POSTES = [(CP, "Coordonne, anime le point de la semaine, tranche, suit le chemin critique"),
          (DOS, "Dossier de pilotage, livrables, juridique (INPI, RGPD, conditions d'utilisation)"),
          (TECH, "Site, comptes, domaine, démonstration, données SIRENE"),
          (TER, "Entretiens, liste d'artisans, démarchage par binômes, tests, mesure SMART"),
          (FIN, "Budget simulé, demandes d'aide (CCI, CMA, Chambre d'agriculture), modèle économique"),
          (COM, "Instagram, supports imprimés, pitch et répétitions"),
          ("L. COUSIN", "Dépose tous les livrables sur Moodle")]
for j, t in enumerate(["Poste", "Missions dans le planning", "Personne (après le vote)"], 1):
    c = wp.cell(1, j, t); c.font = Font(bold=True, color="FFFFFF"); c.fill = fill("2F5D3A"); c.border = B
for i, (p, m) in enumerate(POSTES, 2):
    for j, v in enumerate((p, m, "L. COUSIN" if p == "L. COUSIN" else ""), 1):
        c = wp.cell(i, j, v); c.border = B; c.alignment = Alignment(wrap_text=True, vertical="top")
for col, w in zip("ABC", (22, 80, 26)): wp.column_dimensions[col].width = w

for s in (wj, wp):
    s.page_setup.orientation = "landscape"; s.page_setup.fitToWidth = 1; s.page_setup.fitToHeight = 1; s.sheet_properties.pageSetUpPr.fitToPage = True
wb.save(OUT)
print("écrit :", OUT, "—", sum(len(l[2]) for l in LOTS), "tâches")

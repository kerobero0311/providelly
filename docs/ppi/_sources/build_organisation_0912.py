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
 ("D1", "<b>Chef de projet</b> : approuve les livrables, anime le point hebdomadaire, tranche en cas d'égalité", "Candidats volontaires, vote à main levée", "Désigner aujourd'hui, sans attendre : c'est la colonne « Approuve » du RACI, vide depuis le 04/12"),
 ("D2", "<b>Référent Moodle</b> (dépôts, nommage PPI[x]-[Livrable]-[Noms])", "Un membre", "Illian AOUICH (déjà responsable du dossier, tâche 1.4 du WBS)"),
 ("D3", "<b>Trésorier</b> : tient la colonne « Dépensé » du PPI22, garde les tickets", "Un membre", "Le chef de projet ou Lilian COUSIN (indicateurs)"),
 ("D4", "<b>Budget</b> du pilote", "Cible ≈ 885 € / plancher ≈ 315 € / autre montant", "Valider la cible ; engager seulement le plancher tant que le financement n'est pas obtenu"),
 ("D5", "<b>Apport de chacun</b>", "50 € par personne (= 300 €, couvre le plancher) / autre", "50 € par personne, versés au trésorier avant le 18/12"),
 ("D6", "<b>Demande de financement</b> du complément (≈ 585 €)", "Pôle Entrepreneuriat, BDE, CMA de l'Oise", "Lettre envoyée avant le 18/12 (Illian rédige, chef de projet signe)"),
 ("D7", "<b>Objectif SMART renforcé</b> au 15/01/2027", "40 démarchés · 20 inscrits · 15 vitrines · 15 demandes acceptées (dont 8 de vrais clients) · 8 tests sur 10 en moins de 5 min · satisfaction ≥ 4/5 ; repli : 10 / 8 / 6", "Valider (déjà reporté dans PPI15, PPI22 et le dossier)"),
 ("D8", "<b>Critère du GO / NO GO</b> (18/12)", "60 % des personnes interrogées confirment le problème / autre seuil", "Garder 60 % ; sinon on ajuste la cible (traiteurs, événementiel)"),
 ("D9", "<b>Acheter providelly.fr</b> (≈ 10 €)", "Maintenant / plus tard", "Maintenant : sans domaine, ni affiches, ni QR codes, ni posts (Antoine, cette semaine)"),
 ("D10", "<b>Prix de la formule Pro</b>", "Pas de prix public pendant le pilote / 19 € HT par mois / autre", "Pas de prix public : tout est gratuit jusqu'à l'oral, le prix vient après l'étude de marché"),
 ("D11", "<b>Dépôt de la marque</b> à l'INPI (190 à 230 €)", "Maintenant / après l'oral / jamais", "Après l'oral ; enveloppe e-Soleau (15 €) dès maintenant"),
 ("D12", "<b>Secteurs de démarchage</b> par binôme", "Voir § 3", "Valider la carte des secteurs proposée"),
 ("D13", "<b>Rituel</b> : jour et heure du point hebdomadaire (15 min, visio)", "Ex. dimanche 20 h / lundi 12 h 30", "À choisir aujourd'hui, même créneau jusqu'au 25/01"),
]

ROLES = [
 ("Sabrina EL MAZIANI", "L1 Entretiens (avec Wissam)", "Guides et 5 + 5 entretiens ; peut porter l'animation des votes", "ENTJ : décision, organisation", "B1"),
 ("Wissam KHALDI", "L1 Entretiens (avec Sabrina)", "Prise de notes, synthèse H1-H2 pour le GO / NO GO", "INFJ : écoute, empathie", "B1"),
 ("Lilian COUSIN", "L3 Artisans pilotes, tests, indicateurs", "Liste des 40 artisans, planning des tournées, mesure SMART du 15/01", "INTP : analyse, rigueur", "B2"),
 ("Loïc GOUSSANOU", "L5 Pitch, oral et communication", "Script de visite, supports imprimés, réseaux, trame du pitch", "ISFP : sens visuel, créativité", "B2"),
 ("Illian AOUICH", "L4 Dossier Uni4Challenge", "Référent Moodle (proposé), lettre de financement, déclaration d'usage de l'IA", "INTP : structure, rédaction", "B3"),
 ("Antoine VIEILLOT", "L2 Produit (site)", "Comptes techniques, domaine, ouverture des espaces artisans, statistiques", "ISFJ : fiabilité, suivi", "B3"),
]

BINOMES = [
 ("B1", "Sabrina + Wissam", "Beauvais et Pays de Bray", "Entretiens particuliers et artisans en S50-S51, puis démarchage"),
 ("B2", "Lilian + Loïc", "Compiègne, Noyon", "Démarchage + photos des vitrines, supports QR"),
 ("B3", "Illian + Antoine", "Creil, Senlis, Clermont", "Démarchage + ouverture de l'espace artisan sur place"),
]

# (tâche, responsable, échéance, livrable / preuve)
TACHES = [
 ("Créer et partager le tableau de suivi (ce fichier Excel), y noter les votes", "Chef de projet", "09/12", "Suivi-Equipe-Providelly.xlsx à jour"),
 ("Poser le mot de passe admin, acheter providelly.fr, brancher le DNS", "Antoine VIEILLOT", "13/12", "Site joignable sur providelly.fr"),
 ("Connexion Google et Microsoft, emails (Resend)", "Antoine VIEILLOT", "14/12", "Un artisan test peut se connecter"),
 ("Fiche mémo « ouvrir l'espace d'un artisan en 5 minutes » pour les binômes", "Antoine VIEILLOT", "14/12", "1 page dans 09_12_2026"),
 ("Finaliser les guides d'entretien (particuliers, artisans)", "Sabrina EL MAZIANI, Wissam KHALDI", "11/12", "2 guides dans 09_12_2026"),
 ("Mener 5 entretiens de particuliers et 5 d'artisans", "Sabrina EL MAZIANI, Wissam KHALDI", "17/12", "Tableau n°15 du dossier rempli"),
 ("Synthèse H1-H2 et proposition GO / NO GO", "Wissam KHALDI", "18/12", "1 page + décision notée"),
 ("Liste des 40 artisans cibles (métier, adresse, téléphone, secteur, binôme)", "Lilian COUSIN", "11/12", "Onglet « Artisans » de ce fichier"),
 ("Planning des tournées (2 par binôme : S51 puis S01-S02)", "Lilian COUSIN", "14/12", "Dates et itinéraires"),
 ("Questionnaire de satisfaction des artisans (5 questions)", "Lilian COUSIN", "18/12", "Formulaire en ligne"),
 ("Script de visite et d'appel (2 minutes) + réponses aux objections", "Loïc GOUSSANOU", "14/12", "1 page dans 09_12_2026"),
 ("Préparer les impressions (cartes, affiches QR, autocollants) ; commander après le domaine", "Loïc GOUSSANOU", "18/12", "Devis de l'imprimeur"),
 ("Lettre de demande de financement (Pôle Entrepreneuriat, BDE, CMA)", "Illian AOUICH", "14/12", "Lettre envoyée"),
 ("Déposer sur Moodle les livrables de la semaine 50 (selon les consignes)", "Illian AOUICH", "11/12", "Accusés de dépôt"),
 ("Plan du dossier Uni4Challenge", "Illian AOUICH", "18/12", "Plan validé par le chef de projet"),
 ("Verser 50 € au trésorier (si D5 votée)", "Tous", "18/12", "Colonne « Dépensé » à jour"),
 ("Analyse individuelle MBTI / fonctionnement d'équipe", "Tous", "15/01", "Dépôt individuel"),
]

PLUS_TARD = [
 "<b>21/12 – 01/01 (fêtes)</b> : aucune tâche obligatoire ; marge si les entretiens ou les visites ont glissé.",
 "<b>S01 – S02 (04/01 – 15/01)</b> : 2e tournée de chaque binôme, espaces artisans ouverts et vitrines remplies sur place, 10 tests utilisateurs chronométrés.",
 "<b>11/01 (J3)</b> : 20 artisans inscrits, dont 15 vitrines complètes. <b>15/01 (J4)</b> : mesure des indicateurs SMART (Lilian).",
 "<b>18 – 22/01 (école)</b> : quiz 2, pitch training, dépôt du dossier le 22/01 (J5). <b>25/01</b> : oral Uni4Challenge (J6), démonstration en direct et vidéo de secours.",
]

REGLES = [
 "<b>Une tâche = un seul responsable + une date.</b> Celui qui est bloqué le dit au point hebdomadaire, pas la veille de l'échéance.",
 "<b>Point hebdomadaire de 15 minutes</b> (visio) : chacun répond à trois questions, fait / à faire / bloqué. Le chef de projet note les décisions dans l'onglet « Décisions ».",
 "<b>Un seul endroit pour les fichiers</b> : le dossier OneDrive du groupe, un sous-dossier par séance ; nommage PPI[x]-[Livrable]-[Noms] ; les anciennes versions vont dans Archives, on ne supprime rien.",
 "<b>On ne modifie pas le fichier d'un autre sans le prévenir</b> (Word ouvert = fichier verrouillé pour les autres).",
 "<b>Toute dépense</b> est notée avec son ticket dans la colonne « Dépensé » du PPI22 ; au-delà du plancher, accord du chef de projet.",
 "<b>Rien n'est diffusé</b> (affiches, QR codes, posts, vidéo) tant que providelly.fr ne répond pas.",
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
         "<div class='objectif'><b>But de la séance :</b> repartir avec <b>un chef de projet</b>, <b>des décisions votées</b>, <b>un rôle par personne</b> et "
         "<b>la liste des tâches jusqu'au GO / NO GO du 18/12</b>. Tout est noté dans le tableau de suivi (Suivi-Equipe-Providelly.xlsx).</div>",
         "<h2>1. Ordre du jour (1 h 30)</h2>",
         tab(["Durée", "Sujet", "Résultat attendu"], [
             ("10 min", "Où on en est (§ 2)", "Tout le monde a la même image du projet"),
             ("30 min", "Votes (§ 4), en commençant par le chef de projet", "Colonne « Résultat » remplie"),
             ("20 min", "Rôles et binômes (§ 3)", "Chacun sait de quoi il est responsable"),
             ("20 min", "Tâches jusqu'au 18/12 (§ 5)", "Chacun repart avec ses tâches et ses dates"),
             ("10 min", "Règles de fonctionnement (§ 6), prochain point", "Date du prochain point hebdomadaire"),
         ], [12, 50, 38]),
         "<h2>2. Où on en est</h2>",
         tab(["Fait", "Manque (bloquant)"], [(
             "<ul><li>Site en ligne : annuaire vérifié, fiches, demandes suivies par code, espaces artisan et particulier, messagerie, vitrine</li>"
             "<li>Livrables rédigés : dossier de pilotage, PPI11, 13, 14, 15, 17, 18, 19, 22, 23</li>"
             "<li>Budget revu (≈ 885 €, plancher ≈ 315 €) et objectif SMART renforcé</li>"
             "<li>Kit de communication (affiches, visuels, vidéos)</li></ul>",
             "<ul><li class='ko'>Aucun chef de projet désigné</li>"
             "<li class='ko'>Aucun entretien mené : le GO / NO GO du 18/12 en dépend</li>"
             "<li class='ko'>Aucun artisan pilote recruté</li>"
             "<li class='ko'>providelly.fr pas acheté : impression et diffusion bloquées</li>"
             "<li class='ko'>Connexion des comptes et emails pas encore activés</li>"
             "<li class='ko'>Financement du budget pas demandé</li></ul>")], [50, 50]),
         tab(["Quand", "Ce qui se passe"], [
             ("S50 · 07 – 11/12", "École (PPI17-24) : macroplanning, PESTEL, concours ; <b>lancer entretiens et liste d'artisans</b>"),
             ("S51 · 14 – 18/12", "Entreprise : entretiens à distance ou le samedi, 1re tournée ; <b>18/12 GO / NO GO (J2)</b>"),
             ("21/12 – 01/01", "Fêtes : marge, aucune tâche critique"),
             ("S01 – S02 · 04 – 15/01", "Entreprise : 2e tournée, tests ; <b>11/01 pilote ouvert (J3)</b>, <b>15/01 mesure SMART (J4)</b>, analyse MBTI individuelle"),
             ("S03 · 18 – 22/01", "École : quiz 2, pitch training, <b>22/01 dépôt du dossier (J5)</b>"),
             ("25/01", "<b>Oral Uni4Challenge (J6)</b>"),
         ], [22, 78]),
         "<h2>3. Qui fait quoi</h2>",
         "<p>Les lots L1 à L5 du PPI22 restent la base : chaque lot a <b>un</b> responsable. Le profil MBTI (tableau du groupe du 09/12) sert seulement d'indice pour placer chacun là où il est le plus à l'aise.</p>",
         tab(["Membre", "Lot dont il est responsable", "Missions jusqu'au 18/12", "Point fort à utiliser (MBTI, indicatif)", "Binôme"],
             [(f"<b>{E(n)}</b>", E(l), E(m), E(p), b) for n, l, m, p, b in ROLES], [18, 22, 33, 18, 9]),
         "<p><b>Rôles transverses à voter</b> (§ 4) : chef de projet (D1), référent Moodle (D2), trésorier (D3).</p>",
         tab(["Binôme", "Membres", "Secteur proposé (Oise)", "Mission"], [(b, E(m), E(s), E(x)) for b, m, s, x in BINOMES], [10, 22, 28, 40]),
         "<p class='note'>Les secteurs couvrent l'Oise en 6 tournées d'environ 150 km (hypothèse du budget). Covoiturage dès que possible.</p>",
         "<h2>4. Décisions à voter aujourd'hui</h2>",
         "<p>Règle : majorité simple des présents ; en cas d'égalité, le chef de projet tranche. <b>Commencer par D1.</b></p>",
         tab(["N°", "Décision", "Options", "Proposition", "Résultat du vote"],
             [(n, d, E(o), E(p), CASE) for n, d, o, p in DECISIONS], [5, 27, 23, 27, 18]),
         "<h2>5. Tâches jusqu'au GO / NO GO (18/12)</h2>",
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
    ws = wb.create_sheet("Rôles")
    feuille(ws, ["Membre", "Lot (responsable)", "Missions jusqu'au 18/12", "Binôme", "Rôle transverse voté"],
            [(n, l, m, b, "") for n, l, m, p, b in ROLES], [24, 34, 60, 9, 26])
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

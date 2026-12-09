# -*- coding: utf-8 -*-
"""PPI18 — Décomposition des tâches (07/12/2026) : WBS du projet, rôles et compétences (cartes « marché des compétences »),
responsables et contributeurs, mise à jour du cadrage après l'analyse des risques (AMDEC, PPI17).
Usage : py -I docs/ppi/_sources/build_ppi18_wbs.py  -> docs/ppi/PPI18-WBS-[Noms].pptx, puis PDF exporté par PowerPoint.
Réutilise l'écriture PPTX de build_afp.py (gabarit du pitch, bibliothèque standard)."""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_afp as A
from build_afp import Ids, boite, _para, BLEU, NUIT, GRIS, VERT, CLAIR

NOMS = A.NOMS
BASE = "PPI18-WBS-" + NOMS
PIED = "Providelly (ex-Terroir Direct) · Groupe 3 · PPI18 Décomposition des tâches · UniLaSalle Beauvais · %d/%d"
ORANGE = "E38A2C"

# ------------------------------------------------------------------ contenu
# Rôles (cartes vertes) et codes de l'OBS. Le chef de projet reste à désigner en équipe (décision ouverte depuis l'AFP).
ROLES = [
    ["R1", "À désigner en équipe", "Chef·fe de projet", "Gestion de projet · Gestion du temps · Gestion budgétaire · Leadership"],
    ["R2", "Antoine VIEILLOT", "Responsable technique · Référent·e réglementation (numérique, RGPD)", "Analyse de données · Organisation et rigueur · Juridique"],
    ["R3", "Sabrina EL MAZIANI", "Chargée de relation client / utilisateur", "Communication orale · Observation terrain · Esprit d'équipe"],
    ["R4", "Wissam KHALDI", "Responsable expérimentation (protocoles d'entretien et de test)", "Analyse de données · Esprit critique · Curiosité scientifique"],
    ["R5", "Lilian COUSIN", "Responsable partenariats · Responsable qualité (fiches)", "Négociation / partenariat · Observation terrain · Compétence en transformation alimentaire"],
    ["R6", "Illian AOUICH", "Responsable documentation · propriété intellectuelle", "Communication écrite · Juridique · Organisation et rigueur"],
    ["R7", "Loïc GOUSSANOU", "Chargé de communication · valorisation / pitch", "Communication orale · Créativité / innovation · Animation / facilitation"],
]

# WBS : niveau 1 (phases-livrables) et niveau 2 (sous-livrables), verbes à l'infinitif, dans l'ordre de réalisation.
# (code, intitulé, responsable, contributeurs, échéance)
WBS = [
    ("1", "Piloter le projet", "R1", [
        ("1.1", "Tenir le cadrage à jour (périmètre, AMDEC)", "R1", "Équipe", "Chaque jalon"),
        ("1.2", "Planifier et animer le point hebdomadaire", "R1", "Équipe", "Hebdomadaire"),
        ("1.3", "Suivre le budget (≈ 885 €)", "R1", "R6", "Chaque jalon"),
        ("1.4", "Déposer les livrables sur Moodle", "R1", "R6", "Après chaque séance"),
    ]),
    ("2", "Valider le besoin", "R4", [
        ("2.1", "Préparer les guides d'entretien", "R4", "R3", "S50 (11/12)"),
        ("2.2", "Mener 5 entretiens de particuliers", "R3", "R4", "S51 (16/12)"),
        ("2.3", "Mener 5 entretiens d'artisans", "R4", "R5", "S51 (16/12)"),
        ("2.4", "Analyser les résultats (tableau n°15)", "R4", "R3", "S51 (17/12)"),
        ("2.5", "Préparer le GO / NO GO", "R1", "Équipe", "S51 (18/12)"),
    ]),
    ("3", "Développer le service", "R2", [
        ("3.1", "Mettre le site en conformité (RGPD, mentions)", "R2", "R6", "S50"),
        ("3.2", "Renommer le site et sécuriser les accès", "R2", "R7", "S50"),
        ("3.3", "Ajuster le site après les entretiens", "R2", "R4", "S51 → S01"),
        ("3.4", "Tester et mettre en ligne la version pilote", "R2", "R5", "S01 (08/01)"),
        ("3.5", "Suivre le pilote (quotas, correctifs)", "R2", "—", "S02 → S03"),
    ]),
    ("4", "Lancer le pilote dans l'Oise", "R5", [
        ("4.1", "Lister les artisans cibles avec la CMA", "R5", "R3", "S50"),
        ("4.2", "Recruter et visiter les artisans", "R5", "R3, R7", "S51 → S02"),
        ("4.3", "Faire compléter 15 vitrines", "R5", "R2", "J3 – 11/01"),
        ("4.4", "Mener 10 tests utilisateurs chronométrés", "R4", "R5", "S02"),
        ("4.5", "Mesurer les indicateurs SMART", "R5", "R2", "J4 – 15/01"),
    ]),
    ("5", "Communiquer", "R7", [
        ("5.1", "Arrêter le nom et la charte graphique", "R7", "Équipe", "S50"),
        ("5.2", "Vérifier le nom à l'INPI, réserver le domaine", "R6", "R7", "S50"),
        ("5.3", "Créer les supports (flyer, QR code)", "R7", "R5", "S51"),
        ("5.4", "Animer les réseaux et la veille d'image", "R7", "—", "Hebdomadaire"),
    ]),
    ("6", "Concourir à Uni4Challenge", "R6", [
        ("6.1", "Rédiger le dossier écrit", "R6", "Équipe", "S01 → S03"),
        ("6.2", "Rédiger la déclaration d'usage de l'IA", "R6", "R2", "S03"),
        ("6.3", "Déposer le dossier", "R6", "R1", "J5 – 22/01"),
        ("6.4", "Préparer le pitch et la démonstration", "R7", "R2", "S03"),
        ("6.5", "Passer l'oral", "R7", "Équipe", "J6 – 25/01"),
    ]),
]

COMPETENCES = [
    ["Phase", "Compétences nécessaires (cartes)", "Dans l'équipe", "Manque et réponse"],
    ["1 Piloter", "Gestion de projet · Gestion du temps · Gestion budgétaire · Leadership", "Partagées", "Chef·fe de projet non désigné → à désigner cette semaine"],
    ["2 Valider le besoin", "Communication orale · Esprit critique · Analyse de données · Observation terrain", "R3, R4", "—"],
    ["3 Développer", "Analyse de données · Juridique · Organisation et rigueur (+ développement web, hors cartes)", "R2 seul", "Une seule personne (risque AMDEC n°5, criticité 168) → binôme + documentation"],
    ["4 Pilote Oise", "Négociation / partenariat · Observation terrain · Compétence en transformation alimentaire", "R5, R3", "Appui de la CMA de l'Oise"],
    ["5 Communiquer", "Créativité / innovation · Communication écrite · Juridique (marque)", "R7, R6", "Charte graphique à créer (pas de graphiste) → outils gratuits"],
    ["6 Concours", "Communication écrite · Communication orale · Esprit critique · Éthique et responsabilité", "R6, R7", "Répétitions avec les intervenants PPI (pitch training)"],
]

CADRAGE = [
    ["Élément du cadrage", "Changement après l'analyse des risques (07/12/2026)"],
    ["Nom du projet", "« Terroir Direct » abandonné (nom déjà porté par une société). Nouveau nom arrêté le 07/12/2026 : « Providelly » (site en ligne, .fr et .com libres) ; recherche d'antériorité INPI avant tout dépôt"],
    ["Périmètre", "Inchangé : pilote dans l'Oise, demande de rendez-vous sans paiement (le paiement reste hors périmètre, risque qualité n°6)"],
    ["Organisation", "Nouvelle phase 5 « Communiquer » ; point hebdomadaire et binôme technique (risque n°5, criticité 168)"],
    ["Objectifs", "SMART renforcé le 08/12 (15 vitrines, 15 demandes acceptées dont 8 de vrais clients, 8 tests sur 10 < 5 min avant le 15/01) ; ajout : tester l'abonnement par paliers en entretien (risque économique n°10)"],
    ["Risques", "Grille AMDEC complète : 16 risques ; à traiter en premier : marché (360), organisation (168), économie (140), entretiens (126)"],
    ["Décisions à prendre", "Désigner le chef de projet ; vérifier « Providelly » à l'INPI ; garder ou non le dépôt de code public"],
]


# ------------------------------------------------------------------ diapositives
def tableau(ids, x, y, w, rows, widths, sz=1100, rh=None):
    """Comme build_afp.tableau, avec une hauteur de ligne adaptée à la taille du texte ; lignes de phase (MAJUSCULES) surlignées."""
    rh = rh or int(sz * 127 * 1.25) + 70000
    cols = "".join('<a:gridCol w="%d"/>' % int(w * c) for c in widths)
    trs = []
    ln = "".join('<a:%s w="6350"><a:solidFill><a:srgbClr val="B7CDE0"/></a:solidFill></a:%s>' % (b, b) for b in ("lnL", "lnR", "lnT", "lnB"))
    for k, r in enumerate(rows):
        phase = k > 0 and len(r) > 1 and r[1].isupper()
        tcs = []
        for j, c in enumerate(r):
            head = k == 0
            fill = BLEU if head else ("DDE7F3" if phase else (CLAIR if j == 0 else "FFFFFF"))
            color = "FFFFFF" if head else NUIT
            tcs.append('<a:tc><a:txBody><a:bodyPr/><a:lstStyle/>%s</a:txBody><a:tcPr marL="64000" marR="64000" marT="30000" marB="30000">%s'
                       '<a:solidFill><a:srgbClr val="%s"/></a:solidFill></a:tcPr></a:tc>' % (_para(c, sz, color, b=head or j == 0 or phase), ln, fill))
        trs.append('<a:tr h="%d">%s</a:tr>' % (rh, "".join(tcs)))
    i = ids()
    return ('<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="%d" name="Tableau %d"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>'
            '<p:xfrm><a:off x="%d" y="%d"/><a:ext cx="%d" cy="%d"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">'
            '<a:tbl><a:tblPr firstRow="1"/><a:tblGrid>%s</a:tblGrid>%s</a:tbl></a:graphicData></a:graphic></p:graphicFrame>') % (
        i, i, x, y, w, rh * len(rows), cols, "".join(trs))


def titre(ids, t, sous=None):
    p = [_para(t, 2800, BLEU, b=True)]
    if sous: p.append(_para(sous, 1200, GRIS, i=True))
    return boite(ids, 457200, 250000, 11277600, 850000, p, inset=0)


def trait(ids, x, y, w, h, c=NUIT):
    return boite(ids, x, y, w, h, [], fill=c, inset=0)


def organigramme(ids, detail):
    s = []
    W0, M, G = 12192000, 300000, 80000
    n = len(WBS)
    cw = (W0 - 2 * M - (n - 1) * G) // n
    rw, rh, ry = 5200000, 420000, 1150000
    s.append(boite(ids, (W0 - rw) // 2, ry, rw, rh,
                   [_para("Projet Providelly (ex-Terroir Direct) — pilote Oise et Uni4Challenge", 1200, "FFFFFF", b=True, algn="ctr")],
                   fill=NUIT, anchor="ctr", inset=45720))
    yb = ry + rh + 110000                                   # barre horizontale
    xs = [M + k * (cw + G) for k in range(n)]
    s.append(trait(ids, W0 // 2 - 9525, ry + rh, 19050, yb - ry - rh))
    s.append(trait(ids, xs[0] + cw // 2, yb, xs[-1] - xs[0], 19050))
    y1, h1 = yb + 110000, 560000 if detail else 900000
    for k, (code, lib, resp, sous) in enumerate(WBS):
        x = xs[k]
        s.append(trait(ids, x + cw // 2 - 9525, yb, 19050, y1 - yb))
        s.append(boite(ids, x, y1, cw, h1,
                       [_para("%s. %s" % (code, lib), 1150 if detail else 1400, "FFFFFF", b=True, algn="ctr"),
                        _para(resp + " · " + dict((r[0], r[1]) for r in ROLES)[resp].split(" ")[-1] if resp != "R1" else "R1 · chef·fe de projet", 850 if detail else 1000, "DDE7F3", algn="ctr")],
                       fill=BLEU, anchor="ctr", inset=45720))
        if not detail:
            s.append(boite(ids, x, y1 + h1 + 120000, cw, 2600000,
                           [_para(t, 1000, NUIT, bullet=True, after=300) for (_, t, _, _, _) in sous], inset=45720))
            continue
        sy, sh, sg = y1 + h1 + 90000, 560000, 60000
        xl = x + 60000
        s.append(trait(ids, xl, y1 + h1, 19050, (len(sous) - 1) * (sh + sg) + sh // 2 + 90000, GRIS))
        for j, (c2, t2, r2, ctb, ech) in enumerate(sous):
            yy = sy + j * (sh + sg)
            s.append(trait(ids, xl, yy + sh // 2, 100000, 19050, GRIS))
            s.append(boite(ids, xl + 100000, yy, cw - 160000, sh,
                           [_para("%s %s" % (c2, t2), 850, NUIT, b=True),
                            _para("%s%s · %s" % (r2, (" + " + ctb) if ctb not in ("—",) else "", ech), 750, ORANGE)],
                           fill=CLAIR, line="B7CDE0", lw=9525, anchor="ctr", inset=36000))
    return s


def diapo(d, n, total):
    ids = Ids()
    kind = d[0]
    s = []
    if kind == "titre":
        s.append(boite(ids, 0, 0, 12192000, 150000, [], fill=BLEU))
        s.append(boite(ids, 914400, 1700000, 10363200, 3600000,
                       [_para(d[1], 3600, BLEU, b=True, after=500), _para(d[2][0], 2000, NUIT, after=1000)]
                       + [_para(x, 1400, GRIS, after=250) for x in d[2][1:]], inset=0))
    elif kind == "wbs1":
        s.append(titre(ids, d[1], d[2])); s += organigramme(ids, False)
    elif kind == "wbs2":
        s.append(titre(ids, d[1], d[2])); s += organigramme(ids, True)
    elif kind == "tableau":
        s.append(titre(ids, d[1], d[2] if len(d) > 4 else None))
        s.append(tableau(ids, 457200, 1250000, 11277600, d[3], d[4] if len(d) > 4 else d[2], sz=d[5] if len(d) > 5 else 1100))
    if kind != "titre":
        s.append(boite(ids, 457200, 6480000, 11277600, 280000, [_para(PIED % (n, total), 900, GRIS)], inset=0))
    return ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
            '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/>'
            '<a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>%s</p:spTree></p:cSld>'
            '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>') % "".join(s)


def lignes_taches(groupes):
    rows = [["Code", "Tâche (sous-livrable)", "Responsable", "Contributeurs", "Échéance"]]
    nom = {r[0]: r[1] for r in ROLES}
    for code, lib, resp, sous in WBS:
        if code not in groupes: continue
        rows.append([code, lib.upper(), "%s %s" % (resp, nom[resp] if resp != "R1" else "(chef·fe de projet)"), "", ""])
        for c2, t2, r2, ctb, ech in sous:
            rows.append([c2, t2, "%s %s" % (r2, nom[r2] if r2 != "R1" else "(chef·fe de projet)"), ctb, ech])
    return rows


DIAPOS = [
    ("titre", "PPI18 — Décomposition des tâches (WBS)",
     ["Projet Providelly (ex-Terroir Direct) : artisans de bouche vérifiés, pilote dans l'Oise",
      "Groupe 3 · " + A.EQUIPE,
      "Livrables : WBS avec rôles, compétences et responsables · cadrage mis à jour après l'analyse des risques",
      "Pilotage de projet innovant · UniLaSalle Beauvais · 07/12/2026"]),
    ("wbs1", "WBS — niveau 1 : les grandes phases", "Six phases-livrables dans l'ordre de réalisation ; chacune a un responsable (code de rôle, voir l'OBS)"),
    ("wbs2", "WBS — niveaux 1 et 2 : sous-livrables et responsables", "Verbes à l'infinitif · numérotation 1 / 1.1 · en orange : responsable + contributeurs · échéance (S = semaine, J = jalon)"),
    ("tableau", "OBS — rôles et compétences de l'équipe", "Rôles et compétences choisis dans les cartes « marché des compétences » ; codes repris dans le WBS",
     [["Code", "Membre", "Rôle (cartes vertes)", "Compétences clés (cartes bleues)"]] + ROLES, [0.06, 0.18, 0.36, 0.40], 1150),
    ("tableau", "Compétences nécessaires par phase", "Pour chaque phase du WBS : compétences requises, qui les apporte, ce qui manque",
     COMPETENCES, [0.14, 0.40, 0.12, 0.34], 1050),
    ("tableau", "Responsables et contributeurs (1/2)", "Phases 1 à 3",
     lignes_taches({"1", "2", "3"}), [0.06, 0.42, 0.24, 0.12, 0.16], 900),
    ("tableau", "Responsables et contributeurs (2/2)", "Phases 4 à 6",
     lignes_taches({"4", "5", "6"}), [0.06, 0.42, 0.24, 0.12, 0.16], 900),
    ("tableau", "Document de cadrage : mises à jour après l'analyse des risques", "Ce qui change dans le cadrage (PPI11, PPI15) à la suite de la grille AMDEC (PPI17)",
     CADRAGE, [0.20, 0.80], 1150),
]


def exporter_pdf(pptx, pdf):
    ps = ('$p = New-Object -ComObject PowerPoint.Application; '
          '$d = $p.Presentations.Open("%s", $true, $false, $false); $d.SaveAs("%s", 32); $d.Close(); $p.Quit()') % (pptx, pdf)
    r = subprocess.run(["powershell", "-NoProfile", "-Command", ps], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode: print(r.stderr[-600:])


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    A.diapo_xml = diapo                                     # écriture du gabarit de build_afp, diapositives de ce module
    dst = os.path.join(A.OUT, BASE + ".pptx")
    A.ecrire_pptx(DIAPOS, dst, "Providelly — PPI18 décomposition des tâches (WBS)")
    exporter_pdf(dst, os.path.join(A.OUT, BASE + ".pdf"))
    print("OK", BASE)

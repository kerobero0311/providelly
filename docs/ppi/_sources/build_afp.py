# -*- coding: utf-8 -*-
"""Supports PPI de la séance AFP (semaine 49) : py -I docs/ppi/_sources/build_afp.py
- PPI3 : canevas d'opportunité révisé de Terroir Direct, au format de l'annexe du module (PPTX + PDF) ;
- Présentation du recentrage PrestaConnect -> Terroir Direct (jalon J1 du dossier de pilotage) (PPTX + PDF).
Gabarit PPTX : le pitch du groupe (mêmes thème et format 16:9). Bibliothèque standard uniquement."""
import os, re, sys, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charte

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)                                   # docs/ppi
HTMLDIR = os.path.join(ICI, "html")
GABARIT = os.path.join(OUT, "2627_GROUPE3_FISA4-ALIM_BVS_PITCH-TERROIR-DIRECT.pptx")
NOMS = "AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VEILLOT"
EQUIPE = " · ".join(charte.MEMBRES)
os.makedirs(HTMLDIR, exist_ok=True)

BLEU, NUIT, GRIS, VERT, CLAIR = "1D5FAE", "152030", "5A6878", "7AB648", "EEF4FA"
EMU = 914400                                                 # EMU par pouce ; diapositive 13,333 x 7,5 pouces


def esc(s): return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# ------------------------------------------------------------------ contenu
CANEVAS = {
    "idee": ["Un service web qui réunit les artisans de bouche d'un territoire, vérifiés par des données officielles "
             "(répertoire SIRENE, Agence Bio), et permet de leur adresser une demande de rendez-vous ou de commande sur-mesure, suivie par un code."],
    "parties": ["Particuliers : repas de fête, commande sur-mesure, régime particulier.",
                "Artisans de bouche : boulangers, bouchers, charcutiers-traiteurs, pâtissiers, fromagers, primeurs.",
                "Secondairement : CMA de l'Oise, collectivités (commerce de proximité)."],
    "probleme": "Comment pourrions-nous permettre à un particulier de trouver, près de chez lui, un artisan de bouche fiable "
                "et de lui adresser une demande précise en moins de cinq minutes ?",
    "fonctionnement": ["1. Recherche par métier, ville ou « autour de moi », sur carte.",
                       "2. Fiche vérifiée : SIREN, activité, Bio, disponibilités.",
                       "3. Demande : objet, date, créneau, besoin.",
                       "4. L'artisan accepte ou décline ; le client suit la réponse avec son code.",
                       "5. L'artisan complète sa fiche, publiée après vérification."],
    "benefices": ["Particuliers : un artisan fiable trouvé vite, une demande claire, une réponse suivie.",
                  "Artisans : des demandes qualifiées, une visibilité locale gratuite, sans commission.",
                  "Territoire : commerce de proximité et circuit court soutenus."],
}

AVANT_APRES = [
    ("", "PrestaConnect (canevas du 27/11)", "Terroir Direct (recentré)"),
    ("Cible", "Tous les artisans, B2C et B2B", "Artisans de bouche et particuliers"),
    ("Problème", "Simplifier la prise de rendez-vous avec un artisan", "Trouver un artisan de bouche fiable et lui adresser une demande précise"),
    ("Lien majeure", "Indirect (services généraux)", "Direct : filière alimentaire, hygiène, qualité"),
    ("Concurrence", "Saturée : StarOfService, Malt, Yoojo, TaskRabbit", "Fragmentée : vente de produits ou B2B, aucun annuaire vérifié + RDV"),
    ("Différence", "Carte, disponibilités, moins d'administratif", "Confiance vérifiable par la donnée publique"),
    ("Abandonné", "—", "B2B multi-sites, bâtiment, IA de qualification, devis et factures, appli native"),
]

JALONS = [
    ("Jalon", "Date", "Livrable ou décision"),
    ("J1 Recentrage acté", "Semaine 49", "Présentation en AFP ; chef de projet désigné"),
    ("J2 Entretiens — GO / NO GO", "Semaine 51", "Synthèse H1-H2 ; poursuivre ou ajuster l'angle"),
    ("J3 Pilote ouvert", "Semaine 02", "Au moins 10 fiches complétées dans l'Oise"),
    ("J4 Fin des tests", "15/01/2027", "Indicateurs SMART mesurés"),
    ("J5 Dossier déposé", "Semaine 03", "Dossier écrit + déclaration d'usage de l'IA"),
    ("J6 Oral Uni4Challenge", "25/01/2027", "Pitch et démonstration en direct"),
]

HYPOTHESES = [
    ("Hypothèse", "Méthode", "Réussite si"),
    ("H1 Les particuliers peinent à trouver un artisan de bouche fiable", "5 entretiens sur leur dernière commande spéciale", "≥ 3 sur 5 citent un frein réel"),
    ("H2 Les artisans veulent des clients locaux et des demandes mieux préparées", "5 entretiens d'artisans de l'Oise", "≥ 3 sur 5 le confirment"),
    ("H3 Le parcours fait gagner du temps", "Test chronométré « boulanger près de Beauvais »", "2 tests sur 3 en < 5 min"),
    ("H4 Les artisans répondent aux demandes", "Demandes réelles relayées pendant le pilote", "5 acceptées avant le 15/01/2027"),
]

DIAPOS = [
    ("titre", "Terroir Direct — le recentrage du projet",
     ["De PrestaConnect aux artisans de bouche vérifiés", "Point d'étape en AFP · semaine 49 · Pilotage de projet innovant",
      "Groupe 3 · FISA 4 Alimentation & Santé · UniLaSalle Beauvais", EQUIPE]),
    ("puces", "D'où l'on part : PrestaConnect",
     ["Canevas du 27/11 : un site de mise en relation entre artisans et clients (B2C et B2B), centré sur la prise de rendez-vous.",
      "Ce que la veille (PPI2, PPI10) a montré : un marché généraliste saturé par des acteurs financés (StarOfService, Malt, Yoojo, TaskRabbit).",
      "Un lien faible avec notre majeure Alimentation & Santé, demandé dès la consigne PPI1.",
      "La fiabilité des artisans restait non résolue : des avis déclaratifs, aucune preuve officielle."]),
    ("puces", "Pourquoi les métiers de bouche",
     ["Un manque réel : les plateformes alimentaires vendent des produits (Pourdebon, La Ruche qui dit Oui !) ou servent les entreprises (GoCater, Agrilocal).",
      "Aucun acteur ne combine un annuaire d'artisans vérifiés et une demande de rendez-vous pour les particuliers.",
      "Des artisans à soutenir : défaillances d'entreprises record, 67 830 en 2024 puis près de 70 000 en 2025 (Altares).",
      "Une confiance vérifiable par la donnée publique : SIRENE, certification Bio, puis agrément sanitaire et signes de qualité."]),
    ("tableau", "Ce qui change, ce qui reste", AVANT_APRES,
     "Conservé : le socle de données publiques officielles, la logique de demande de rendez-vous, le pilote dans l'Oise, l'équipe et la méthode."),
    ("canevas", "Canevas d'opportunité révisé (PPI3)", "Format de l'annexe PPI3 du module — remplace le canevas PrestaConnect du 27/11"),
    ("puces", "Où en est le produit",
     ["Terroir Direct est en ligne (hébergement Cloudflare, offre gratuite).",
      "Plus de 50 000 entreprises réelles des métiers de bouche issues du répertoire SIRENE ; l'Oise comme territoire pilote.",
      "Fiche vérifiée (SIREN, activité, taille, Bio) ; demande de rendez-vous avec code de suivi ; fiche complétée par l'artisan, publiée après vérification.",
      "Hors périmètre : paiement, livraison, B2B, applications natives. La priorité n'est plus technique : il faut des preuves d'usage."]),
    ("tableau", "Valider avant d'aller plus loin (PPI9, PPI13)", HYPOTHESES,
     "Objectif SMART : 10 fiches complétées, 5 demandes acceptées, 2 tests sur 3 réussis en moins de 5 minutes, avant le 15/01/2027."),
    ("tableau", "Jalons jusqu'à l'oral", JALONS,
     "Chemin critique : entretiens → recrutement des artisans → tests → dossier. La semaine 52 sert de marge."),
    ("puces", "À décider aujourd'hui",
     ["Valider le recentrage et un seul nom : Terroir Direct (PrestaConnect n'apparaît plus que pour expliquer le parcours).",
      "Désigner le chef de projet (colonne « Approuve » du RACI) et le référent qui dépose sur Moodle (nommage PPI[x]-[Livrable]-[Noms]).",
      "Confirmer les lots : L1 entretiens (S. EL MAZIANI, W. KHALDI), L2 produit (A. VEILLOT), L3 artisans pilotes (L. COUSIN), L4 dossier (I. AOUICH), L5 oral (L. GOUSSANOU).",
      "Lancer les 5 + 5 entretiens pour le GO / NO GO de la semaine 51."]),
]


# ------------------------------------------------------------------ PPTX : formes
class Ids:
    def __init__(self): self.n = 1
    def __call__(self): self.n += 1; return self.n


def _run(t, sz, color=None, b=False, i=False):
    fill = '<a:solidFill><a:srgbClr val="%s"/></a:solidFill>' % color if color else ""
    return '<a:r><a:rPr lang="fr-FR" sz="%d"%s%s>%s</a:rPr><a:t>%s</a:t></a:r>' % (
        sz, ' b="1"' if b else "", ' i="1"' if i else "", fill, esc(t))


def _para(t, sz, color=NUIT, b=False, i=False, algn=None, bullet=False, after=0):
    ppr = []
    if algn: ppr.append(' algn="%s"' % algn)
    inner = ""
    if bullet:
        ppr.append(' marL="228600" indent="-228600"')
        inner = '<a:buFont typeface="Arial"/><a:buChar char="•"/>'
    if after: inner = '<a:spcAft><a:spcPts val="%d"/></a:spcAft>' % after + inner
    return '<a:p><a:pPr%s>%s</a:pPr>%s</a:p>' % ("".join(ppr), inner, _run(t, sz, color, b, i))


def boite(ids, x, y, w, h, paras, fill=None, line=None, lw=19050, anchor="t", inset=91440):
    f = '<a:solidFill><a:srgbClr val="%s"/></a:solidFill>' % fill if fill else "<a:noFill/>"
    l = '<a:ln w="%d"><a:solidFill><a:srgbClr val="%s"/></a:solidFill></a:ln>' % (lw, line) if line else "<a:ln><a:noFill/></a:ln>"
    i = ids()
    return ('<p:sp><p:nvSpPr><p:cNvPr id="%d" name="Forme %d"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="%d" y="%d"/>'
            '<a:ext cx="%d" cy="%d"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>%s%s</p:spPr>'
            '<p:txBody><a:bodyPr wrap="square" lIns="%d" tIns="%d" rIns="%d" bIns="%d" anchor="%s"><a:normAutofit/></a:bodyPr><a:lstStyle/>%s</p:txBody></p:sp>') % (
        i, i, x, y, w, h, f, l, inset, inset, inset, inset, anchor, "".join(paras) or "<a:p><a:endParaRPr lang=\"fr-FR\"/></a:p>")


def tableau(ids, x, y, w, rows, widths, sz=1300):
    cols = "".join('<a:gridCol w="%d"/>' % int(w * c) for c in widths)
    trs = []
    for k, r in enumerate(rows):
        tcs = []
        for j, c in enumerate(r):
            head = k == 0
            fill = BLEU if head else (CLAIR if j == 0 else "FFFFFF")
            color = "FFFFFF" if head else NUIT
            tcs.append('<a:tc><a:txBody><a:bodyPr/><a:lstStyle/>%s</a:txBody><a:tcPr marL="76200" marR="76200" marT="45720" marB="45720">'
                       '<a:lnL w="6350"><a:solidFill><a:srgbClr val="B7CDE0"/></a:solidFill></a:lnL><a:lnR w="6350"><a:solidFill><a:srgbClr val="B7CDE0"/></a:solidFill></a:lnR>'
                       '<a:lnT w="6350"><a:solidFill><a:srgbClr val="B7CDE0"/></a:solidFill></a:lnT><a:lnB w="6350"><a:solidFill><a:srgbClr val="B7CDE0"/></a:solidFill></a:lnB>'
                       '<a:solidFill><a:srgbClr val="%s"/></a:solidFill></a:tcPr></a:tc>' % (_para(c, sz, color, b=head or j == 0), fill))
        trs.append('<a:tr h="%d">%s</a:tr>' % (370000, "".join(tcs)))
    i = ids()
    return ('<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="%d" name="Tableau %d"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>'
            '<p:xfrm><a:off x="%d" y="%d"/><a:ext cx="%d" cy="%d"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">'
            '<a:tbl><a:tblPr firstRow="1"/><a:tblGrid>%s</a:tblGrid>%s</a:tbl></a:graphicData></a:graphic></p:graphicFrame>') % (
        i, i, x, y, w, 370000 * len(rows), cols, "".join(trs))


def titre(ids, t, sous=None):
    p = [_para(t, 3200, BLEU, b=True)]
    if sous: p.append(_para(sous, 1300, GRIS, i=True))
    return boite(ids, 609600, 300000, 10972800, 900000, p, inset=0)


def pied(ids, n, total):
    return boite(ids, 609600, 6400000, 10972800, 300000,
                 [_para("Terroir Direct · Groupe 3 · Pilotage de projet innovant · UniLaSalle Beauvais · %d/%d" % (n, total), 900, GRIS)], inset=0)


def formes_canevas(ids, y0=1150000, bas=6300000):
    """Les cinq cases de l'annexe PPI3 : idée, parties prenantes, problème (au centre), fonctionnement, bénéfices."""
    X0, W, G = 457200, 5600000, 80000
    H = (bas - y0 - G) // 2
    xr, yb = X0 + W + G, y0 + H + G
    cw, ch = 4300000, 2150000
    cx, cy = X0 + W + G // 2 - cw // 2, y0 + H + G // 2 - ch // 2
    c = CANEVAS
    s = [boite(ids, X0, y0, W, H, [], line=NUIT, lw=28575),
         boite(ids, xr, y0, W, H, [], line=NUIT, lw=28575),
         boite(ids, X0, yb, W, H, [], line=NUIT, lw=28575),
         boite(ids, xr, yb, W, H, [], line=NUIT, lw=28575)]
    haut_txt = cy - y0 - 60000                               # au-dessus de la case centrale
    s.append(boite(ids, X0, y0, W, haut_txt,
                   [_para("L'IDÉE", 1300, VERT, b=True), _para("Quelle est l'idée ? En quoi consiste-t-elle ?", 900, GRIS, i=True, after=300)]
                   + [_para(t, 1200) for t in c["idee"]]))
    s.append(boite(ids, xr, y0, W, haut_txt,
                   [_para("LES PARTIES PRENANTES", 1300, VERT, b=True, algn="r"),
                    _para("Qui sont les utilisateurs, bénéficiaires, clients ?", 900, GRIS, i=True, algn="r", after=200)]
                   + [_para(t, 1100, bullet=True) for t in c["parties"]]))
    larg_bas = cx - X0 - 60000
    s.append(boite(ids, X0, yb, larg_bas, H,
                   [_para("LE FONCTIONNEMENT", 1300, VERT, b=True), _para("Comment fonctionne la solution ?", 900, GRIS, i=True, after=200)]
                   + [_para(t, 1050, after=100) for t in c["fonctionnement"]]))
    xb = cx + cw + 60000
    s.append(boite(ids, xb, yb, X0 + 2 * W + G - xb, H,
                   [_para("LES BÉNÉFICES", 1300, VERT, b=True, algn="r"),
                    _para("Quels sont les bénéfices pour les parties prenantes ?", 900, GRIS, i=True, algn="r", after=200)]
                   + [_para(t, 1050, bullet=True, after=100) for t in c["benefices"]]))
    s.append(boite(ids, cx, cy, cw, ch,
                   [_para("LE PROBLÈME", 1300, VERT, b=True),
                    _para("Formulé sous la forme « Comment pourrions-nous… ? »", 900, GRIS, i=True, after=300),
                    _para(c["probleme"], 1400, BLEU, b=True)], fill="FFFFFF", line=NUIT, lw=38100))
    return s


def diapo_xml(d, n, total):
    ids = Ids()
    kind, t = d[0], d[1]
    s = []
    if kind == "titre":
        lignes = d[2]
        s.append(boite(ids, 0, 0, 12192000, 150000, [], fill=BLEU))
        s.append(boite(ids, 914400, 1900000, 10363200, 3200000,
                       [_para(t, 4000, BLEU, b=True, after=600), _para(lignes[0], 2200, NUIT, after=1200)]
                       + [_para(x, 1500, GRIS, after=300) for x in lignes[1:]], inset=0))
    elif kind == "puces":
        s.append(titre(ids, t))
        s.append(boite(ids, 609600, 1350000, 10972800, 4900000, [_para(x, 1900, NUIT, bullet=True, after=1100) for x in d[2]], inset=0))
    elif kind == "tableau":
        rows, note = d[2], d[3]
        s.append(titre(ids, t))
        larg = [0.20, 0.38, 0.42] if len(rows[0]) == 3 and rows[0][0] == "" else ([0.42, 0.33, 0.25] if rows[0][0] == "Hypothèse" else [0.30, 0.18, 0.52])
        s.append(tableau(ids, 609600, 1350000, 10972800, rows, larg, sz=1300))
        s.append(boite(ids, 609600, 1350000 + 370000 * len(rows) + 450000, 10972800, 800000,
                       [_para(note, 1500, BLEU, b=True)], fill=CLAIR, anchor="ctr", inset=137160))
    elif kind == "canevas":
        s.append(titre(ids, t, d[2]))
        s += formes_canevas(ids)
    if kind != "titre":
        s.append(pied(ids, n, total))
    return ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
            '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/>'
            '<a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>%s</p:spTree></p:cSld>'
            '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>') % "".join(s)


def ecrire_pptx(diapos, dst, titre_doc):
    """Reprend le gabarit du pitch (thème, masque, disposition) et remplace ses diapositives."""
    zin = zipfile.ZipFile(GABARIT)
    n = len(diapos)
    rel_slide = zin.read("ppt/slides/_rels/slide1.xml.rels")
    with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as z:
        for item in zin.infolist():
            f = item.filename
            if f.startswith("ppt/slides/"): continue
            data = zin.read(f)
            if f == "[Content_Types].xml":
                x = re.sub(r'<Override PartName="/ppt/slides/slide\d+\.xml"[^>]*/>', "", data.decode("utf-8"))
                x = x.replace("</Types>", "".join('<Override PartName="/ppt/slides/slide%d.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>' % k for k in range(1, n + 1)) + "</Types>")
                data = x.encode("utf-8")
            elif f == "ppt/_rels/presentation.xml.rels":
                x = re.sub(r'<Relationship Id="rId\d+" Type="[^"]*/slide" Target="slides/slide\d+\.xml"/>', "", data.decode("utf-8"))
                x = x.replace("</Relationships>", "".join('<Relationship Id="rIdS%d" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide%d.xml"/>' % (k, k) for k in range(1, n + 1)) + "</Relationships>")
                data = x.encode("utf-8")
            elif f == "ppt/presentation.xml":
                x = re.sub(r"<p:sldIdLst>.*?</p:sldIdLst>", "<p:sldIdLst>" + "".join('<p:sldId id="%d" r:id="rIdS%d"/>' % (255 + k, k) for k in range(1, n + 1)) + "</p:sldIdLst>", data.decode("utf-8"))
                data = x.encode("utf-8")
            elif f == "docProps/core.xml":
                data = re.sub(rb"<dc:title>.*?</dc:title>", ("<dc:title>%s</dc:title>" % esc(titre_doc)).encode("utf-8"), data)
            elif f == "docProps/app.xml":
                data = re.sub(rb"<Slides>\d+</Slides>", b"<Slides>%d</Slides>" % n, data)
            z.writestr(item, data)
        for k, d in enumerate(diapos, 1):
            z.writestr("ppt/slides/slide%d.xml" % k, diapo_xml(d, k, n))
            z.writestr("ppt/slides/_rels/slide%d.xml.rels" % k, rel_slide)
    # contrôle : XML bien formé
    import xml.dom.minidom as minidom
    zz = zipfile.ZipFile(dst)
    for f in zz.namelist():
        if f.endswith(".xml") or f.endswith(".rels"): minidom.parseString(zz.read(f))


# ------------------------------------------------------------------ HTML -> PDF (mêmes contenus, 16:9)
CSS = """@page{size:13.333in 7.5in;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#152030}
.s{width:13.333in;height:7.5in;position:relative;page-break-after:always;overflow:hidden}.s:last-child{page-break-after:auto}
.ti{position:absolute;left:.667in;top:.33in;right:.667in;font-size:32pt;font-weight:bold;color:#1D5FAE}.st{font-size:13pt;color:#5A6878;font-style:italic;font-weight:normal}
.co{position:absolute;left:.667in;right:.667in;top:1.48in}.co li{font-size:19pt;margin:0 0 .19in 0;line-height:1.25}
.pi{position:absolute;left:.667in;bottom:.12in;font-size:9pt;color:#5A6878}
table{border-collapse:collapse;width:100%}td,th{border:1px solid #B7CDE0;padding:.06in .09in;font-size:13pt;text-align:left;vertical-align:top}
th{background:#1D5FAE;color:#fff}td:first-child{background:#EEF4FA;font-weight:bold}
.no{margin-top:.45in;background:#EEF4FA;padding:.15in;font-size:15pt;font-weight:bold;color:#1D5FAE}
.b{position:absolute;border:3px solid #152030;padding:.1in}.b h4{margin:0;color:#7AB648;font-size:13pt}.b .q{font-size:9pt;color:#5A6878;font-style:italic;margin:.02in 0 .1in}
.b p,.b li{font-size:13pt;margin:.03in 0}.b ul{margin:0;padding-left:.2in}.r{text-align:right}
.pb{background:#fff;border-width:4px;z-index:2}.pb p{font-size:16pt;color:#1D5FAE;font-weight:bold}
.tt{position:absolute;left:1in;top:2.05in;right:1in}.tt h1{font-size:40pt;color:#1D5FAE;margin:0 0 .25in}.tt .l0{font-size:22pt;margin-bottom:.5in}.tt p{font-size:15pt;color:#5A6878;margin:.08in 0}
.bd{position:absolute;left:0;top:0;width:100%;height:.16in;background:#1D5FAE}"""


def _e(x): return x / EMU


def canevas_html():
    X0, W, G, y0, bas = 457200, 5600000, 80000, 1150000, 6300000
    H = (bas - y0 - G) // 2
    xr, yb = X0 + W + G, y0 + H + G
    cw, ch = 4300000, 2150000
    cx, cy = X0 + W + G // 2 - cw // 2, y0 + H + G // 2 - ch // 2
    pos = lambda x, y, w, h: "left:%.3fin;top:%.3fin;width:%.3fin;height:%.3fin" % (_e(x), _e(y), _e(w), _e(h))
    c = CANEVAS
    li = lambda L: "<ul>" + "".join("<li>%s</li>" % esc(t) for t in L) + "</ul>"
    out = ['<div class="b" style="%s"><h4>L\'IDÉE</h4><div class="q">Quelle est l\'idée ? En quoi consiste-t-elle ?</div>%s</div>' % (pos(X0, y0, W, H), "".join("<p>%s</p>" % esc(t) for t in c["idee"])),
           '<div class="b r" style="%s"><h4>LES PARTIES PRENANTES</h4><div class="q">Qui sont les utilisateurs, bénéficiaires, clients ?</div><div style="text-align:left;margin-left:.3in">%s</div></div>' % (pos(xr, y0, W, H), li(c["parties"])),
           '<div class="b" style="%s"><h4>LE FONCTIONNEMENT</h4><div class="q">Comment fonctionne la solution ?</div><div style="width:%.3fin">%s</div></div>' % (pos(X0, yb, W, H), _e(cx - X0 - 160000), "".join("<p>%s</p>" % esc(t) for t in c["fonctionnement"])),
           '<div class="b r" style="%s"><h4>LES BÉNÉFICES</h4><div class="q">Quels sont les bénéfices pour les parties prenantes ?</div><div style="text-align:left;margin-left:%.3fin">%s</div></div>' % (pos(xr, yb, W, H), _e(cx + cw - xr + 40000), li(c["benefices"])),
           '<div class="b pb" style="%s"><h4>LE PROBLÈME</h4><div class="q">Formulé sous la forme « Comment pourrions-nous… ? »</div><p>%s</p></div>' % (pos(cx, cy, cw, ch), esc(c["probleme"]))]
    return "".join(out)


def ecrire_html(diapos, dst):
    h = ['<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><style>%s</style></head><body>' % CSS]
    n = len(diapos)
    for k, d in enumerate(diapos, 1):
        kind, t = d[0], d[1]
        h.append('<div class="s">')
        if kind == "titre":
            L = d[2]
            h.append('<div class="bd"></div><div class="tt"><h1>%s</h1><div class="l0">%s</div>%s</div>' % (esc(t), esc(L[0]), "".join("<p>%s</p>" % esc(x) for x in L[1:])))
        elif kind == "puces":
            h.append('<div class="ti">%s</div><ul class="co">%s</ul>' % (esc(t), "".join("<li>%s</li>" % esc(x) for x in d[2])))
        elif kind == "tableau":
            rows = d[2]
            th = "".join("<th>%s</th>" % esc(c) for c in rows[0])
            tr = "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % esc(c) for c in r) for r in rows[1:])
            h.append('<div class="ti">%s</div><div class="co"><table><tr>%s</tr>%s</table><div class="no">%s</div></div>' % (esc(t), th, tr, esc(d[3])))
        elif kind == "canevas":
            h.append('<div class="ti">%s<div class="st">%s</div></div>%s' % (esc(t), esc(d[2]), canevas_html()))
        if kind != "titre":
            h.append('<div class="pi">Terroir Direct · Groupe 3 · Pilotage de projet innovant · UniLaSalle Beauvais · %d/%d</div>' % (k, n))
        h.append("</div>")
    h.append("</body></html>")
    open(dst, "w", encoding="utf-8").write("".join(h))


def produire(diapos, base, titre_doc):
    ecrire_pptx(diapos, os.path.join(OUT, base + ".pptx"), titre_doc)
    hp = os.path.join(HTMLDIR, base + ".html")
    ecrire_html(diapos, hp)
    charte.pdf(hp, os.path.join(OUT, base + ".pdf"))
    print("OK", base)


if __name__ == "__main__":
    canevas = [("canevas", "Canevas d'opportunité — Terroir Direct", "Groupe 3 · " + EQUIPE)]
    produire(canevas, "PPI3-Canevas-Opportunite-Revise-" + NOMS, "Terroir Direct — canevas d'opportunité révisé (PPI3)")
    produire(DIAPOS, "2627_GROUPE3_FISA4-ALIM_BVS_RECENTRAGE-AFP", "Terroir Direct — présentation du recentrage (AFP)")

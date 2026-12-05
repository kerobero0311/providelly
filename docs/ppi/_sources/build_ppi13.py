# -*- coding: utf-8 -*-
"""PPI13 « La solution » : remplit le canevas du module (matrice de S. JOSSO) pour Terroir Direct.
Usage : py -I docs/ppi/_sources/build_ppi13.py
Lit le canevas vide du module (copie gardée dans _sources/canevas-PPI13-vide.pptx) et écrit la version remplie
dans docs/ppi. ATTENTION : la version de référence est celle du dossier OneDrive du groupe (retouchée à la main
le 04/12) ; relancer ce script écrase la copie locale, pas celle du groupe. Les formes d'origine sont conservées ; les réponses sont ajoutées en zones de texte placées
dans les parties libres de chaque case (la case « Solution » chevauche les quatre autres).
Bibliothèque standard uniquement ; le PDF est exporté ensuite par PowerPoint (voir LISEZMOI)."""
import os, re, sys, zipfile

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)                                        # docs/ppi
NOM = "PPI13-Solution-AOUICH-COUSIN-ELMAZIANI-GOUSSANOU-KHALDI-VEILLOT.pptx"
SOURCE = os.path.join(ICI, "canevas-PPI13-vide.pptx")
if len(sys.argv) > 1:
    SOURCE = sys.argv[1]
CIBLE = os.path.join(OUT, NOM)

PX = 10002                       # 1 px du rendu 2010 x 1130 = 10 002 EMU (diapositive 20 104 100 x 11 303 000)
GRIS, BLEU, VERT = "4C4C4C", "00488E", "5E9E2F"
TAILLE = 1300                    # 13 pt


def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def runs(texte, sz, couleur):
    """**gras** -> gras bleu ; le reste en gris."""
    xml = []
    for i, morceau in enumerate(re.split(r"\*\*", texte)):
        if not morceau:
            continue
        gras = i % 2 == 1
        c = BLEU if gras else couleur
        xml.append(f'<a:r><a:rPr lang="fr-FR" sz="{sz}"{" b=\"1\"" if gras else ""} dirty="0">'
                   f'<a:solidFill><a:srgbClr val="{c}"/></a:solidFill>'
                   f'<a:latin typeface="Century Gothic"/><a:cs typeface="Century Gothic"/></a:rPr>'
                   f'<a:t>{esc(morceau)}</a:t></a:r>')
    return "".join(xml)


def para(ligne, sz):
    puce = ligne.startswith("- ")
    if puce:
        ligne = ligne[2:]
        ppr = (f'<a:pPr marL="228600" indent="-228600"><a:spcBef><a:spcPts val="300"/></a:spcBef>'
               f'<a:buClr><a:srgbClr val="{VERT}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="&#9642;"/></a:pPr>')
    else:
        ppr = '<a:pPr marL="0" indent="0"><a:spcBef><a:spcPts val="300"/></a:spcBef><a:buNone/></a:pPr>'
    return f"<a:p>{ppr}{runs(ligne, sz, GRIS)}</a:p>"


def zone(ident, nom, x0, y0, x1, y1, lignes, sz=TAILLE):
    x, y, cx, cy = x0 * PX, y0 * PX, (x1 - x0) * PX, (y1 - y0) * PX
    corps = "".join(para(l, sz) for l in lignes)
    return (f'<p:sp><p:nvSpPr><p:cNvPr id="{ident}" name="{nom}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr><a:xfrm><a:off x="{x}" y="{y}"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>'
            f'<p:txBody><a:bodyPr wrap="square" lIns="45720" rIns="45720" tIns="18288" bIns="18288" anchor="t">'
            f'<a:normAutofit/></a:bodyPr><a:lstStyle/>{corps}</p:txBody></p:sp>')


# ------------------------------------------------------------------ contenu (repris du dossier de pilotage)
# Coordonnées en px du rendu 2010 x 1130 (voir les cases du canevas).
ZONES = [
    ("Réponse nom", 1256, 104, 1710, 190, [
        "**Projet :** Terroir Direct (anciennement PrestaConnect, recentré sur les métiers de bouche).",
        "**Solution :** le site Terroir Direct, artisans de bouche vérifiés et demande de rendez-vous suivie.",
    ], 1200),
    ("Réponse solution", 822, 532, 1238, 798, [
        "Un site web gratuit qui réunit les **artisans de bouche** de l'Oise (boulangers, bouchers, traiteurs, fromagers…), "
        "**vérifiés par la donnée publique**.",
        "Le particulier trouve près de chez lui un artisan fiable et lui adresse une **demande précise** "
        "(commande sur-mesure, traiteur, retrait), dont il suit la réponse avec un **code**.",
        "**Problème résolu :** trouver vite un artisan de confiance ; pour l'artisan, des demandes claires et une visibilité locale.",
    ], 1300),
    ("Réponse fonctionnalités (haut)", 346, 304, 986, 398, [
        "- **Recherche** par métier, ville ou « autour de moi », sur carte.",
        "- **Fiche vérifiée** : SIREN, activité, taille, date de création, certification Bio.",
        "- **Demande de rendez-vous** (objet, date, créneau, besoin) avec code de suivi.",
    ]),
    ("Réponse fonctionnalités (bas)", 346, 398, 750, 600, [
        "- L'artisan accepte ou décline et **complète sa fiche**, publiée après vérification.",
        "- **Tableau de bord** des indicateurs du projet.",
        "**Technologies :** Cloudflare Worker + base D1, carte Leaflet / OpenStreetMap, "
        "API Recherche d'entreprises (SIRENE), annuaire Agence Bio, site installable (PWA).",
    ]),
    ("Réponse risques (haut)", 1012, 304, 1702, 420, [
        "**Incertitudes à lever** par 5 + 5 entretiens avant le GO / NO GO (semaine 51) :",
        "**H1** les particuliers peinent à trouver un artisan de bouche fiable ; "
        "**H2** les artisans veulent des clients locaux et des demandes mieux préparées.",
    ]),
    ("Réponse risques (bas)", 1250, 420, 1712, 602, [
        "- **Artisans qui ne répondent pas** (criticité 9) → visites, approche concierge, appui de la CMA.",
        "- **Trop peu de testeurs** (6) → réseau UniLaSalle, entourage.",
        "- **Données mal lues, RGPD** (4) → filtre « actif », consentement, purge à 12 mois.",
        "- **Technique sur une personne** (4) → documentation, tests, binôme.",
    ], 1200),
    ("Réponse différenciation (haut)", 346, 704, 750, 802, [
        "Aucun acteur identifié ne combine un **annuaire d'artisans de bouche vérifiés** et une **demande de rendez-vous** pour les particuliers.",
    ]),
    ("Réponse différenciation (bas)", 296, 806, 986, 1000, [
        "- **Confiance vérifiable** par la donnée officielle (SIRENE, Agence Bio, puis agrément sanitaire), "
        "là où les annuaires généralistes n'affichent que des avis déclaratifs.",
        "- **Relation locale, sans vente** : Pourdebon vend des produits livrés, La Ruche qui dit Oui ! fait du retrait groupé, "
        "GoCater et Agrilocal visent le B2B.",
        "- **Gratuit, sans commission** pour l'artisan ; **demande précise et suivie** plutôt qu'un simple numéro.",
    ]),
    ("Réponse impact (haut)", 1250, 704, 1650, 802, [
        "**Particuliers :** un artisan fiable trouvé et sollicité **en moins de 5 minutes**.",
    ]),
    ("Réponse impact (bas)", 1012, 806, 1712, 1000, [
        "- **Artisans :** demandes qualifiées, visibilité locale gratuite. **Territoire :** commerce de proximité, circuit court.",
        "**Mesure** (tableau de bord du site, avant le 15/01/2027) :",
        "- **10** fiches d'artisans complétées · **5** demandes acceptées",
        "- **2 tests sur 3** réussis en moins de 5 min",
        "- au moins **60 %** des 10 entretiens confirment le problème",
    ]),
]


def main():
    src = os.path.normpath(SOURCE)
    if not os.path.exists(src):
        sys.exit(f"Canevas introuvable : {src}")
    zin = zipfile.ZipFile(src)
    slide = zin.read("ppt/slides/slide1.xml").decode("utf-8")
    if "Réponse solution" in slide:
        sys.exit("Le canevas source contient déjà les réponses : partir du canevas vide.")
    ident = max(int(i) for i in re.findall(r'<p:cNvPr id="(\d+)"', slide)) + 1
    ajout = "".join(zone(ident + k, z[0], *z[1:6], *( [z[6]] if len(z) > 6 else [])) for k, z in enumerate(ZONES))
    slide = slide.replace("</p:spTree>", ajout + "</p:spTree>", 1)
    tmp = CIBLE + ".tmp"
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = slide.encode("utf-8") if item.filename == "ppt/slides/slide1.xml" else zin.read(item.filename)
            zout.writestr(item, data)
    zin.close()
    os.replace(tmp, CIBLE)
    print("écrit :", CIBLE)


if __name__ == "__main__":
    main()

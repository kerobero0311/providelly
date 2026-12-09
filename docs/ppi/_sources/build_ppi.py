# -*- coding: utf-8 -*-
"""Génère les livrables PPI de Providelly dans docs/ppi/ : py -I docs/ppi/_sources/build_ppi.py
- Documents à la charte (DOCX + PDF) depuis contenu.py ;
- Pitch Uni4Challenge (PPTX) et veille IE (PPTX + PDF) adaptés depuis les gabarits du groupe.
Les originaux du projet PrestaConnect ne sont que lus, jamais modifiés."""
import os, re, shutil, sys, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charte, contenu

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)                                   # docs/ppi
HTMLDIR = os.path.join(ICI, "html")
PRESTA = os.path.join(ICI, "..", "..", "..", "..", "PrestaConnect", "Dossier-Uni4Challenge")
if not os.path.isdir(PRESTA):                                # dépôt principal (hors worktree)
    PRESTA = r"C:\Users\kerob\Desktop\Claude\Projects\PrestaConnect\Dossier-Uni4Challenge"
os.makedirs(HTMLDIR, exist_ok=True)


def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# ------------------------------------------------------------------ documents à la charte
def documents():
    for d in contenu.DOCUMENTS:
        f = d["fichier"]
        charte.docx(d, os.path.join(OUT, f + ".docx"))
        h = os.path.join(HTMLDIR, f + ".html")
        charte.html(d, h)
        charte.pdf(h, os.path.join(OUT, f + ".pdf"))
        print("OK", f)


# ------------------------------------------------------------------ pitch (10 diapositives)
PITCH = [
 ("Providelly", ["Les artisans de bouche vérifiés, près de chez vous", "", "Groupe 3 · FISA 4 Alimentation & Santé · Uni4Challenge 2026-2027",
   "Illian AOUICH · Lilian COUSIN · Sabrina EL MAZIANI · Loïc GOUSSANOU · Wissam KHALDI · Antoine VIEILLOT"], True),
 ("Le problème", ["Pour une commande spéciale (entremets sans gluten, plateau traiteur), on ne sait pas quel artisan proche est fiable.",
   "La confiance repose sur des avis déclaratifs ; les preuves officielles (registre, Bio, agrément) ne sont affichées nulle part.",
   "Côté artisan : des demandes floues par téléphone, et une clientèle à renouveler (défaillances record en 2025, Altares).",
   "Question : comment trouver un artisan de bouche fiable et lui adresser une demande précise en moins de 5 minutes ?"], False),
 ("De PrestaConnect à Providelly", ["Départ : PrestaConnect, mise en relation avec tous les artisans (plomberie, coiffure…).",
   "La veille : marché généraliste saturé, fiabilité non résolue, lien faible avec notre majeure.",
   "Le recentrage : les métiers de bouche, où aucun acteur ne combine annuaire vérifié et demande de rendez-vous.",
   "Conservé : données publiques officielles, logique de rendez-vous, pilote dans l'Oise."], False),
 ("La solution", ["Un annuaire de plus de 50 000 entreprises réelles des métiers de bouche, issues du registre SIRENE.",
   "Une fiche vérifiée : SIREN, activité, Bio, puis disponibilités et services complétés par l'artisan.",
   "Une demande de rendez-vous : objet, date, créneau, besoin — et un code pour suivre la réponse.",
   "Gratuit pour le particulier, sans commission pour l'artisan."], False),
 ("Démonstration", ["1. Je cherche « boulanger » près de Beauvais (filtre pilote : Oise).",
   "2. J'ouvre la fiche : entreprise vérifiée au registre, certifiée Bio.",
   "3. J'envoie ma demande : entremets pour 12, sans gluten, samedi matin.",
   "4. L'artisan accepte ; je vois sa réponse avec mon code de suivi."], False),
 ("Notre innovation", ["Innovation de service sur un marché existant mais fragmenté.",
   "Différence : la confiance vérifiable par la donnée publique, pas par des avis.",
   "Concurrents : vente de produits (Pourdebon), B2B (GoCater, Agrilocal), événementiel (La Belle Assiette).",
   "Feuille de route : agrément sanitaire, Label Rouge et AOP affichés sur les fiches."], False),
 ("Le projet", ["Objectif SMART : 40 artisans démarchés, 15 vitrines complètes, 15 demandes acceptées (dont 8 de vrais clients), 8 tests sur 10 en moins de 5 min, avant le 15/01/2027.",
   "Périmètre : annuaire, fiche, demande, pilote Oise — pas de paiement, de livraison ni de B2B.",
   "Planning : entretiens → GO / NO GO (sem. 51) → pilote → tests → oral du 25/01/2027.",
   "Budget : environ 885 € décaissés (plancher 315 €) et 150 heures d'équipe."], False),
 ("Les preuves", ["Entretiens particuliers et artisans : [résultats à compléter].",
   "Tests chronométrés : [résultats à compléter].",
   "Indicateurs suivis en direct dans le tableau de bord du site.",
   "Citation d'un artisan pilote : [à compléter]."], False),
 ("Risques et réponses", ["Artisans peu réactifs → visites sur place, relais de l'équipe en phase pilote, appui de la CMA.",
   "Données publiques mal interprétées → filtre des entreprises actives, signalement, sources citées.",
   "RGPD → consentement, page dédiée, suppression des demandes après 12 mois.",
   "Technique portée par une personne → documentation et tests automatisés."], False),
 ("Impact et demande au jury", ["Impact : visibilité gratuite pour les artisans de bouche, circuit court, moins de déplacements.",
   "Prochaine étape : élargir aux Hauts-de-France et afficher l'agrément sanitaire.",
   "Notre demande : des contacts d'artisans et de la CMA de l'Oise pour le pilote.",
   "Merci — démonstration en direct sur Providelly."], False),
]


def _paras(lines, is_title):
    out, first = [], True
    for ln in lines:
        if ln == "": out.append('<a:p><a:endParaRPr lang="fr-FR"/></a:p>'); continue
        if is_title and first:
            out.append('<a:p><a:r><a:rPr lang="fr-FR" sz="2400" b="1"><a:solidFill><a:srgbClr val="152030"/></a:solidFill></a:rPr><a:t>%s</a:t></a:r></a:p>' % esc(ln))
        elif is_title:
            out.append('<a:p><a:r><a:rPr lang="fr-FR" sz="1600"><a:solidFill><a:srgbClr val="5A6878"/></a:solidFill></a:rPr><a:t>%s</a:t></a:r></a:p>' % esc(ln))
        else:
            out.append('<a:p><a:pPr marL="342900" indent="-342900"><a:buFont typeface="Arial"/><a:buChar char="\u2022"/></a:pPr><a:r><a:rPr lang="fr-FR" sz="2000"/><a:t>%s</a:t></a:r></a:p>' % esc(ln))
        first = False
    return "".join(out)


def pitch():
    src = os.path.join(PRESTA, "Pitch-PrestaConnect-Groupe3.pptx")
    dst = os.path.join(OUT, "2627_GROUPE3_FISA4-ALIM_BVS_PITCH-PROVIDELLY.pptx")
    zin = zipfile.ZipFile(src)
    with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            m = re.match(r"ppt/slides/slide(\d+)\.xml$", item.filename)
            if m:
                title, lines, is_t = PITCH[int(m.group(1)) - 1]
                x = data.decode("utf-8")
                x = re.sub(r'(name="Titre".*?<a:t>).*?(</a:t>)', lambda k: k.group(1) + esc(title) + k.group(2), x, count=1, flags=re.S)
                x = re.sub(r'(name="Corps".*?<a:lstStyle/>).*?(</p:txBody>)', lambda k: k.group(1) + _paras(lines, is_t) + k.group(2), x, count=1, flags=re.S)
                data = x.encode("utf-8")
            elif item.filename == "docProps/core.xml":
                data = re.sub(rb"<dc:title>.*?</dc:title>", "<dc:title>Providelly — pitch Uni4Challenge</dc:title>".encode("utf-8"), data)
            zout.writestr(item, data)
    assert b"PrestaConnect" not in b"".join(zipfile.ZipFile(dst).read(n) for n in zipfile.ZipFile(dst).namelist() if n.startswith("ppt/slides/") and n.endswith(".xml")).replace("De PrestaConnect".encode(), b"").replace("Départ : PrestaConnect".encode(), b"")
    print("OK pitch")


# ------------------------------------------------------------------ veille IE (PPTX + HTML/PDF) : nom du projet
def _veille_txt(t):
    t = t.replace("Opportunité PrestaConnect", "Opportunité Providelly")
    t = t.replace("proches de PrestaConnect", "proches de Providelly")
    t = t.replace("pour PrestaConnect", "pour Providelly")
    return t.replace("PrestaConnect", "Providelly")


def veille_ie():
    base = "2627_GROUPE3_FISA4-ALIM_BVS_VEILLE-IE"
    src = os.path.join(PRESTA, base + ".pptx")
    dst = os.path.join(OUT, base + ".pptx")
    zin = zipfile.ZipFile(src)
    tmp = dst + ".tmp"
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename.endswith(".xml"):
                data = _veille_txt(data.decode("utf-8")).encode("utf-8")
            zout.writestr(item, data)
    os.replace(tmp, dst)
    hs = os.path.join(PRESTA, base + ".html")
    s = _veille_txt(open(hs, encoding="utf-8").read())
    h = os.path.join(HTMLDIR, base + ".html")
    open(h, "w", encoding="utf-8").write(s)
    charte.pdf(h, os.path.join(OUT, base + ".pdf"), landscape=True)
    print("OK veille IE")


if __name__ == "__main__":
    documents()
    pitch()
    veille_ie()

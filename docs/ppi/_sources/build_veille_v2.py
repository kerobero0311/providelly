# -*- coding: utf-8 -*-
"""Devoir Moodle « Plan de veille Version 2 » (PPI10, à rendre le vendredi 04/12/2026 à 22 h) :
py -I docs/ppi/_sources/build_veille_v2.py
Consigne du support PPI10 : 1 à 3 pages de restitution de la veille économique + une page pour le résultat IA
+ le plan de veille complété, en un seul fichier déposé par le responsable des dépôts (n° de groupe et MAJ).
Reprend les pages de la veille IE (html/…VEILLE-IE.html) et ajoute la page « IA pour challenger l'ingénieur »
(prompt bonus du cours) et le plan de veille complété."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charte

ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(ICI)
SRC = os.path.join(ICI, "html", "2627_GROUPE3_FISA4-ALIM_BVS_VEILLE-IE.html")
BASE = "FISA 4 - Groupe 3_Plan de veille V2"
MAJ = "03/12/2026"
TAG = "FISA 4 · GROUPE 3 · PLAN DE VEILLE V2 (MAJ %s) — VEILLE MARCHÉ · FILIÈRE ALIMENTAIRE (métiers de bouche)" % MAJ

IA_BONUS = """<section class="slide"><div class="num">0</div>
<div class="tag">TAG</div>
<h1>L'IA pour challenger l'ingénieur (bonus)</h1><div class="sub">Page 6 — Prompt du cours appliqué aux pages 1 à 3 ; résultat à relire et vérifier par l'équipe</div><div class="rule"></div>
<div class="row" style="gap:12px">
<div class="iabox" style="flex:1;font-size:11.5px">
<h3>Prompt utilisé</h3>
<p style="font-family:Consolas,monospace;font-size:10.5px;line-height:1.35">Tu es analyste en veille stratégique. Tu n'inventes aucun chiffre. Si une information manque, écris « INCONNU » et propose comment l'obtenir. Tu distingues : observations factuelles, hypothèses (confiance faible / moyen / fort), décisions possibles. À partir de la page 1 « Marché des métiers de bouche », de la page 2 « Un marché sous tension » et de la page 3 « Acteurs &amp; opportunités » : 1) 5 insights actionnables ; 2) 3 anomalies contre-intuitives ; 3) 3 hypothèses causales avec niveau de confiance ; 4) 5 types de données pour les confirmer ou les infirmer.</p>
<p class="note">Outil : assistant d'IA générative (Claude), le 03/12/2026. Aucun chiffre ajouté : seuls ceux des pages 1 à 3 sont repris. Usage déclaré dans la déclaration d'usage de l'IA.</p>
<h3 style="margin-top:8px">4. Données à collecter</h3>
<ul style="margin-top:0">
<li>Défaillances et créations par métier de bouche dans l'Oise (BODACC, Altares, INSEE).</li>
<li>Part des artisans de bouche déjà joignables en ligne (CMA de l'Oise, observation directe) — INCONNU.</li>
<li>Recherches « traiteur / boulanger près de moi » dans le temps (Google Trends).</li>
<li>Établissements titulaires de l'agrément sanitaire dans l'Oise (liste officielle du ministère).</li>
<li>Résultats des entretiens particuliers et artisans (H1, H2), avant le GO / NO GO de la semaine 51.</li></ul>
</div>
<div style="flex:1.45;display:flex;flex-direction:column;gap:8px">
<table style="margin-top:0"><tr><th style="width:30%">1. Insights actionnables</th><th>Décision possible</th></tr>
<tr><td>Artisans fragilisés (défaillances record)</td><td>Opportunité : inscription gratuite et sans commission comme argument d'adhésion.</td></tr>
<tr><td>Concurrents = vente de produits avec commission</td><td>Rester sur la demande et le rendez-vous : pas de conflit avec la marge de l'artisan.</td></tr>
<tr><td>Confiance fondée sur des avis déclaratifs</td><td>Afficher des preuves officielles (SIRENE, Bio, agrément) : axe de différenciation.</td></tr>
<tr><td>Marché fragmenté, sans acteur de référence</td><td>Densifier un territoire pilote (Oise) avant d'étendre.</td></tr>
<tr><td>Artisan fragilisé = peu de temps pour le numérique</td><td>Risque : parcours artisan minimal, relais de l'équipe pendant le pilote.</td></tr></table>
<table style="margin-top:0"><tr><th style="width:42%">2. Anomalies contre-intuitives</th><th>3. Hypothèse causale (confiance)</th></tr>
<tr><td>Beaucoup de créations de boulangeries (≈ 1 327 en 2023) malgré des défaillances en forte hausse.</td><td>Fort renouvellement plutôt que déclin : des artisans récents, sans clientèle établie, ont besoin de visibilité (<b>moyen</b>).</td></tr>
<tr><td>Prix alimentaires + 11,8 % en 2023, mais demande de proximité décrite en croissance.</td><td>Arbitrage des ménages : moins d'achats courants, plus d'achats « plaisir » ou d'occasion chez l'artisan (<b>faible</b>, INCONNU à mesurer).</td></tr>
<tr><td>Boulangerie en amélioration en 2024 alors que le total atteint un record.</td><td>Détente des coûts de l'énergie après 2022-2023, quand d'autres secteurs subissent la fin des aides Covid (<b>moyen</b>).</td></tr></table>
</div></div>
<div class="warn">⚠ Résultat d'IA : observations et hypothèses à confirmer en source primaire avant toute décision ; aucune hypothèse n'est retenue sans donnée.</div>
<div class="foot">FOOT</div></section>"""

PLAN = """<section class="slide"><div class="num">0</div>
<div class="tag">TAG</div>
<h1>Plan de veille V2 — complété</h1><div class="sub">Page 7 — Ciblage, sources, fréquence et état au 03/12/2026 (projet recentré : Terroir Direct)</div><div class="rule"></div>
<table style="margin-top:2px"><tr><th style="width:14%">Axe de veille</th><th style="width:22%">Questions</th><th style="width:27%">Sources</th><th style="width:12%">Fréquence</th><th>État au 03/12/2026</th></tr>
<tr><td><b>Économique (marché)</b></td><td>Combien d'artisans de bouche ? Quelle santé financière ?</td><td>Agreste, INSEE, Altares, CMA France</td><td>Trimestrielle</td><td>Fait : pages 1 et 2. À recouper : + 11,8 % (INSEE).</td></tr>
<tr><td><b>Concurrentielle</b></td><td>Qui relie déjà particuliers et artisans de bouche ? Avec quel modèle ?</td><td>Sites officiels (La Belle Assiette, GoCater, Pourdebon, La Ruche qui dit Oui !, Agrilocal), avis clients</td><td>Mensuelle</td><td>Fait : 5 acteurs vérifiés (page 5). Commissions à revérifier avant l'oral.</td></tr>
<tr><td><b>Réglementaire</b></td><td>Hygiène, agrément sanitaire, RGPD, avis en ligne</td><td>EUR-Lex (règlement 853/2004), CNIL, DGCCRF, Légifrance</td><td>Alerte</td><td>À approfondir en PPI14 (veille réglementaire, 04/12).</td></tr>
<tr><td><b>Technologique</b></td><td>Données ouvertes, API, coûts d'hébergement</td><td>data.gouv.fr (SIRENE), API Recherche d'entreprises, Agence Bio, conditions Cloudflare</td><td>Mensuelle</td><td>En place : SIRENE et Agence Bio intégrés au site. À suivre en PPI14.</td></tr>
<tr><td><b>Qualité / labels</b></td><td>Quels marqueurs de confiance officiels exploiter ?</td><td>Agence Bio, INAO, liste des établissements agréés (ministère de l'Agriculture)</td><td>Trimestrielle</td><td>À intégrer : agrément sanitaire, Label Rouge, AOP / IGP.</td></tr>
<tr><td><b>Terrain (clients)</b></td><td>Le besoin existe-t-il des deux côtés ?</td><td>5 entretiens de particuliers, 5 d'artisans de l'Oise</td><td>Avant la sem. 51</td><td>À faire (hypothèses H1, H2) : décision GO / NO GO.</td></tr></table>
<div class="row" style="gap:10px;margin-top:10px">
<div class="op" style="flex:1;margin-top:0"><b>Outils de collecte :</b> alertes sur les sites officiels (Altares, Agreste, INSEE), flux d'actualités CNIL et DGCCRF, consultation mensuelle des sites concurrents, suivi des jeux de données data.gouv.fr. Chaque information est notée : source / date / indicateur / valeur / territoire / fiabilité / interprétation.</div>
<div class="op" style="flex:1;margin-top:0"><b>Évolution des versions :</b> V1 (18/09) — projet généraliste PrestaConnect : marché de la mise en relation saturé. V2 — filière alimentaire, puis recentrage sur les métiers de bouche (Terroir Direct). <b>Diffusion :</b> mise à jour après chaque séance PPI et avant le dépôt du dossier Uni4Challenge.</div></div>
<div class="foot">FOOT</div></section>"""


def main():
    h = open(SRC, encoding="utf-8").read()
    tete, reste = h.split("<section", 1)
    sections = ["<section" + s.split("</section>")[0] + "</section>" for s in ("<section" + reste).split("<section")[1:]]
    assert len(sections) == 6, len(sections)
    pages = sections[:5] + [IA_BONUS, PLAN, sections[5]]
    n = len(pages)
    out = []
    for k, s in enumerate(pages, 1):
        s = re.sub(r'<div class="num">\d+</div>', '<div class="num">%d</div>' % k, s, count=1)
        s = re.sub(r'<div class="tag">.*?</div>', '<div class="tag">%s</div>' % TAG, s, count=1)
        s = re.sub(r"(<div class=\"sub\">Page )\d+", r"\g<1>%d" % k, s, count=1)
        s = re.sub(r'<div class="foot">.*?</div>',
                   '<div class="foot">Plan de veille V2 · Terroir Direct · FISA 4 · Groupe 3 : I. AOUICH, L. COUSIN, S. EL MAZIANI, L. GOUSSANOU, W. KHALDI, A. VEILLOT · PPI10 · UniLaSalle Beauvais · %d/%d</div>' % (k, n), s, count=1)
        out.append(s)
    tete = re.sub(r"<title>.*?</title>", "<title>%s</title>" % BASE, tete)
    hp = os.path.join(ICI, "html", BASE + ".html")
    open(hp, "w", encoding="utf-8").write(tete + "\n".join(out) + "\n</body></html>")
    charte.pdf(hp, os.path.join(OUT, BASE + ".pdf"), landscape=True)
    print("OK", BASE, n, "pages")


if __name__ == "__main__":
    main()

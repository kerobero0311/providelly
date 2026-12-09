# -*- coding: utf-8 -*-
"""Mémo simple pour le groupe : ce qu'on doit faire (checklist) + explications (GO / NO GO, jalons, SMART...).
py -E -P -X utf8 docs/ppi/_sources/build_memo_equipe.py  -> docs/ppi/Memo-Equipe-Providelly.html (Word le convertit en docx/pdf)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_organisation_0912 import CSS

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "Memo-Equipe-Providelly.html")
B = "☐"

def cases(items):
    return "<table class='ck'>" + "".join(
        f"<tr><td class='b'>{B}</td><td>{t}</td><td class='qui'>{q}</td><td class='d'>{d}</td></tr>" for t, q, d in items) + "</table>"

EXTRA = """
.ck td{border:none;border-bottom:0.5pt solid #e0dacd;padding:3pt 4pt}
.ck tr:nth-child(even) td{background:none}
.ck .b{width:4%;font-size:13pt;color:#2f5d3a}
.ck .qui{width:24%;color:#2f5d3a;font-weight:bold}
.ck .d{width:9%;text-align:right;font-weight:bold;color:#c6803f}
.go{border:1.5pt solid #2f5d3a;background:#f2f7f0;padding:7pt 10pt;margin:6pt 0}
.lex td:first-child{font-weight:bold;width:22%;color:#2f5d3a}
"""

H = f"""<!doctype html><html lang='fr'><head><meta charset='utf-8'><title>Providelly — ce qu'on doit faire</title>
<style>{CSS}{EXTRA}</style></head><body>
<h1>Providelly — ce qu'on doit faire, expliqué simplement</h1>
<p class='sous'>Mémo pour le groupe 3 · 09/12/2026 · à garder sous la main jusqu'à l'oral du 25/01/2027</p>

<div class='objectif'><b>Le projet en une phrase :</b> Providelly est un site qui aide les gens à trouver un artisan de bouche
(boulanger, boucher, traiteur…) <b>vérifié</b> près de chez eux et à lui envoyer une demande (rendez-vous, devis, commande).
Le site existe déjà. <b>Notre travail maintenant : prouver qu'il sert vraiment</b>, en le testant avec de vrais artisans de l'Oise, puis le présenter à l'oral Uni4Challenge.</div>

<h2>1. Le GO / NO GO, c'est quoi ?</h2>
<div class='go'>
<p>C'est <b>un moment de décision</b> prévu le <b>vendredi 18/12</b>. On se pose une seule question :
<b>« Est-ce que le problème qu'on veut résoudre existe vraiment ? »</b></p>
<p>Pour y répondre, on fait d'abord <b>10 entretiens</b> (avant le 17/12) :</p>
<ul><li><b>5 particuliers</b> : « Racontez votre dernière commande spéciale chez un artisan (gâteau, traiteur…). Qu'est-ce qui a été compliqué ? »</li>
<li><b>5 artisans de l'Oise</b> : « Voulez-vous plus de clients du coin ? Les demandes que vous recevez sont-elles claires ? »</li></ul>
<p>Puis on compte :</p>
<ul><li><span class='ok'>GO</span> = au moins <b>3 personnes sur 5</b> confirment le problème, chez les particuliers <b>et</b> chez les artisans (60 %).
→ on continue comme prévu : démarchage des artisans, tests, oral.</li>
<li><span class='ko'>NO GO</span> = moins de 3 sur 5 d'un côté. → <b>on n'abandonne pas</b> : on <b>change de cible</b> (par exemple les traiteurs et
l'événementiel, où les demandes sont plus compliquées) et on décale le planning d'une semaine grâce aux vacances.</li></ul>
<p><b>Pourquoi c'est important :</b> ça évite de passer un mois à démarcher des artisans pour un besoin qui n'existe pas. Et le jury
apprécie un projet qui <b>vérifie</b> ses hypothèses au lieu de les supposer.</p>
<p class='note'>Conseil pour les entretiens : demander ce que la personne <b>a fait</b>, jamais « est-ce que vous utiliseriez notre site ? » (tout le monde répond oui par politesse).</p>
</div>

<h2>2. Les autres mots à connaître</h2>
<table class='lex'>
<tr><td>Jalon</td><td>Une date-repère où quelque chose doit être fini. On en a 6 (J1 à J6, voir le calendrier).</td></tr>
<tr><td>Objectif SMART</td><td>Un objectif <b>chiffré</b>, avec une date, qu'on peut vérifier. Le nôtre est au § 4.</td></tr>
<tr><td>Lot (L1 à L5)</td><td>Un bloc de travail avec <b>un</b> responsable : L1 entretiens, L2 site, L3 artisans et tests, L4 dossier, L5 pitch et communication.</td></tr>
<tr><td>Démarchage</td><td>Aller voir (ou appeler) les artisans pour qu'ils s'inscrivent et remplissent leur vitrine sur le site.</td></tr>
<tr><td>Vitrine</td><td>La page de l'artisan sur Providelly : horaires, produits, prix, offres. C'est lui qui la remplit (on l'aide sur place).</td></tr>
<tr><td>Budget cible / plancher</td><td><b>Cible ≈ 885 €</b> = ce qu'on aimerait avoir (essence, impressions, abonnements…). <b>Plancher ≈ 315 €</b> = le minimum pour faire le pilote. On ne dépense que le plancher tant que le financement n'est pas obtenu.</td></tr>
<tr><td>Chef de projet</td><td>Celui qui valide les livrables, anime le point de la semaine et tranche en cas d'égalité. <b>À voter aujourd'hui.</b></td></tr>
</table>

<h2>3. Le calendrier en 6 étapes</h2>
<table><thead><tr><th>Quand</th><th>Jalon</th><th>Ce qui doit être fait</th></tr></thead><tbody>
<tr><td>04/12 → <b>aujourd'hui</b></td><td>J1</td><td>Projet recentré, <b>chef de projet désigné</b> (encore à faire)</td></tr>
<tr><td><b>18/12</b></td><td>J2</td><td><b>GO / NO GO</b> après les 10 entretiens</td></tr>
<tr><td>21/12 → 01/01</td><td>—</td><td>Vacances : rien d'obligatoire, sert de marge si on a pris du retard</td></tr>
<tr><td><b>11/01</b></td><td>J3</td><td>20 artisans inscrits, dont 15 avec une vitrine complète</td></tr>
<tr><td><b>15/01</b></td><td>J4</td><td>Fin des tests : on mesure les résultats (§ 4)</td></tr>
<tr><td><b>22/01</b></td><td>J5</td><td>Dossier Uni4Challenge déposé</td></tr>
<tr><td><b>25/01</b></td><td>J6</td><td>Oral Uni4Challenge (démonstration en direct + vidéo de secours)</td></tr>
</tbody></table>

<h2>4. Ce qu'on doit avoir atteint le 15/01 (objectif SMART)</h2>
<table><thead><tr><th>Indicateur</th><th>Objectif</th><th>Minimum acceptable</th></tr></thead><tbody>
<tr><td>Artisans contactés</td><td>40</td><td>—</td></tr>
<tr><td>Artisans inscrits / vitrines complètes</td><td>20 / 15</td><td>10 vitrines</td></tr>
<tr><td>Demandes acceptées par un artisan</td><td>15 (dont 8 de vrais clients)</td><td>8</td></tr>
<tr><td>Tests : trouver un artisan et envoyer une demande en moins de 5 min</td><td>8 personnes sur 10</td><td>6 sur 10</td></tr>
<tr><td>Satisfaction des artisans</td><td>au moins 4 / 5</td><td>—</td></tr>
</tbody></table>
<p class='note'>Les chiffres se lisent dans l'onglet Statistiques du site et dans le questionnaire de satisfaction. Lilian les relève le 15/01.</p>

<h2>5. Checklist</h2>
<p><b>Aujourd'hui, en séance</b></p>
{cases([
 ("Voter le <b>chef de projet</b>", "Tout le groupe", "09/12"),
 ("Voter le <b>référent Moodle</b> et le <b>trésorier</b>", "Tout le groupe", "09/12"),
 ("Voter budget, apport de 50 € chacun, achat de providelly.fr (détail dans la feuille de route)", "Tout le groupe", "09/12"),
 ("Valider qui fait quoi (rôles et binômes) et le jour du point de 15 min chaque semaine", "Tout le groupe", "09/12"),
 ("Noter les votes dans le tableau Suivi-Equipe-Providelly.xlsx", "Chef de projet", "09/12"),
])}
<p><b>D'ici le GO / NO GO (18/12)</b></p>
{cases([
 ("Écrire les 2 guides d'entretien (particuliers, artisans)", "Sabrina, Wissam", "11/12"),
 ("Faire les 10 entretiens (5 particuliers, 5 artisans)", "Sabrina, Wissam", "17/12"),
 ("Résumer les entretiens et proposer GO ou NO GO", "Wissam", "18/12"),
 ("Lister les 40 artisans à démarcher (onglet Artisans du tableau)", "Lilian", "11/12"),
 ("Planifier les tournées de démarchage par binôme", "Lilian", "14/12"),
 ("Écrire le questionnaire de satisfaction des artisans", "Lilian", "18/12"),
 ("Écrire le script de visite (2 min) et les réponses aux objections", "Loïc", "14/12"),
 ("Préparer les impressions (cartes, affiches QR) — commander une fois le site sur providelly.fr", "Loïc", "18/12"),
 ("Envoyer la lettre de demande de financement (Pôle Entrepreneuriat, BDE, CMA)", "Illian", "14/12"),
 ("Déposer les livrables de la semaine sur Moodle", "Illian", "11/12"),
 ("Faire le plan du dossier Uni4Challenge", "Illian", "18/12"),
 ("Acheter providelly.fr et mettre le site dessus", "Antoine", "13/12"),
 ("Activer la connexion des comptes et les emails", "Antoine", "14/12"),
 ("Écrire la fiche « ouvrir l'espace d'un artisan en 5 min » pour les binômes", "Antoine", "14/12"),
 ("Verser 50 € au trésorier (si voté)", "Tout le monde", "18/12"),
 ("<b>Réunion GO / NO GO</b> : décider et noter la décision", "Tout le groupe", "18/12"),
])}
<p><b>En janvier</b></p>
{cases([
 ("2e tournée de démarchage : ouvrir les espaces et remplir les vitrines avec les artisans", "Les 3 binômes", "11/01"),
 ("10 tests chronométrés avec des personnes extérieures", "Lilian + binômes", "15/01"),
 ("Mesurer les résultats (§ 4)", "Lilian", "15/01"),
 ("Analyse MBTI individuelle", "Chacun", "15/01"),
 ("Quiz 2, entraînement au pitch", "Chacun", "18-22/01"),
 ("Déposer le dossier Uni4Challenge", "Illian", "22/01"),
 ("Oral Uni4Challenge", "Tout le groupe", "25/01"),
])}

<h2>6. Trois règles pour ne plus être perdus</h2>
<ul><li><b>Une tâche = un responsable + une date.</b> Si tu es bloqué, tu le dis au point de la semaine, pas la veille.</li>
<li><b>Un seul dossier</b> : le OneDrive du groupe, un sous-dossier par séance. On ne supprime rien, on archive.</li>
<li><b>Chaque semaine, 15 min</b> : chacun dit ce qu'il a fait, ce qu'il va faire, ce qui le bloque. Le chef de projet coche le tableau.</li></ul>
<p class='note'>Détails (options de vote, secteurs des binômes) : Organisation-Equipe-0912-Providelly. Base : PPI22 (planning, budget) et PPI15 (objectifs).</p>
</body></html>"""

open(OUT, "w", encoding="utf-8").write(H)
print("écrit :", OUT)

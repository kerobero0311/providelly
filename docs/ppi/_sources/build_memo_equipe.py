# -*- coding: utf-8 -*-
"""Mémo simple pour le groupe : ce qu'on doit faire (checklist) + explications (GO / NO GO, jalons, SMART...).
py -E -P -X utf8 docs/ppi/_sources/build_memo_equipe.py  -> docs/ppi/Memo-Equipe-Providelly.html (Word le convertit en docx/pdf)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_organisation_0912 import CSS, POSTES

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
<p><b>Normalement</b>, on y répond avec des entretiens (particuliers et artisans) puis on compte :</p>
<ul><li><span class='ok'>GO</span> (= « on y va ») : au moins 3 personnes sur 5 confirment le problème → on continue comme prévu : démarchage, tests, oral.</li>
<li><span class='ko'>NO GO</span> (= « on n'y va pas comme ça ») : moins de 3 sur 5 → <b>on n'abandonne pas</b>, on <b>change de cible</b>
(par exemple traiteurs et événementiel) et on décale le planning d'une semaine.</li></ul>
<p><b>Chez nous : le GO est considéré comme acquis</b> (décision du groupe du 09/12). Dans le dossier et à l'oral, on le présente comme une
étape franchie : « problème confirmé, on poursuit sur les artisans de bouche de l'Oise ». Les entretiens deviennent facultatifs :
2 ou 3 suffisent pour avoir des citations dans le pitch.</p>
<p class='note'>Pourquoi le jury aime cette étape : elle montre qu'un projet vérifie ses hypothèses avant d'investir du temps et de l'argent.</p>
</div>

<h2>2. Les 6 postes (on les vote en premier)</h2>
<p>Six personnes, six postes : chacun est <b>responsable</b> d'un domaine (il s'assure que c'est fait, il n'est pas seul à le faire).
Tout le monde fait aussi du démarchage en binôme. <b>Lilian rend tous les livrables Moodle</b>, quel que soit son poste.</p>
<table><thead><tr><th>Poste</th><th>Ce qu'il fait</th><th>Élu(e)</th></tr></thead><tbody>
{''.join(f'<tr><td><b>{p[0]}. {p[2]}</b><br><i>{p[3]}</i></td><td>{p[4]}</td><td style="width:16%"></td></tr>' for p in POSTES)}
</tbody></table>
<p><b>Comment on vote :</b> dans l'ordre, <b>chef de projet d'abord</b>. Pour chaque poste : les volontaires se proposent (30 s chacun),
vote à main levée, majorité simple ; égalité = on revote entre les deux, puis tirage au sort. Une personne élue ne se représente plus ;
le 6e poste revient au dernier membre.</p>

<h2>3. Les autres mots à connaître</h2>
<table class='lex'>
<tr><td>Jalon</td><td>Une date-repère où quelque chose doit être fini. On en a 6 (J1 à J6, voir le calendrier).</td></tr>
<tr><td>Objectif SMART</td><td>Un objectif <b>chiffré</b>, avec une date, qu'on peut vérifier. Le nôtre est au § 5.</td></tr>
<tr><td>Démarchage</td><td>Aller voir (ou appeler) les artisans pour qu'ils s'inscrivent et remplissent leur vitrine sur le site.</td></tr>
<tr><td>Vitrine</td><td>La page de l'artisan sur Providelly : horaires, produits, prix, offres. C'est lui qui la remplit (on l'aide sur place).</td></tr>
<tr><td>Budget simulé</td><td>On chiffre le projet <b>comme si</b> on le faisait vraiment (cible ≈ 885 €, minimum ≈ 315 € : essence, impressions, abonnements…), mais <b>personne ne dépense d'argent réel</b>. Le responsable finances note les dépenses « comme si » avec la source de chaque prix.</td></tr>
<tr><td>Financeurs</td><td>Les organismes à qui on demanderait de l'argent : <b>CCI de l'Oise</b> (commerce), <b>Chambre d'agriculture de l'Oise</b>, <b>CMA Hauts-de-France</b> (artisans), Pôle Entrepreneuriat UniLaSalle. On prépare les demandes comme si on les envoyait.</td></tr>
<tr><td>Livrables Moodle</td><td>Tous rendus par <b>Lilian</b> : envoyez-lui vos fichiers la veille de l'échéance.</td></tr>
</table>

<h2>4. Le calendrier en 6 étapes</h2>
<table><thead><tr><th>Quand</th><th>Jalon</th><th>Ce qui doit être fait</th></tr></thead><tbody>
<tr><td>04/12 → <b>aujourd'hui</b></td><td>J1</td><td>Projet recentré, <b>6 postes votés</b> (aujourd'hui)</td></tr>
<tr><td><b>18/12</b></td><td>J2</td><td><b>GO</b> : considéré comme acquis ✔</td></tr>
<tr><td>21/12 → 01/01</td><td>—</td><td>Vacances : rien d'obligatoire, sert de marge si on a pris du retard</td></tr>
<tr><td><b>11/01</b></td><td>J3</td><td>Pilote ouvert : premiers artisans prêts sur le site</td></tr>
<tr><td><b>15/01</b></td><td>J4</td><td>Point d'étape : 10 tests faits, on mesure où on en est (§ 5)</td></tr>
<tr><td><b>22/01</b></td><td>J5</td><td>Dossier Uni4Challenge déposé</td></tr>
<tr><td><b>25/01</b></td><td>J6</td><td>Oral Uni4Challenge (démonstration en direct + vidéo de secours)</td></tr>
<tr><td><b>juin 2027</b></td><td>J7</td><td>Bilan du pilote : statut juridique et modèle économique choisis</td></tr>
<tr><td><b>30/06/2028</b></td><td>J8</td><td>Fin du projet : on mesure l'objectif SMART (§ 5)</td></tr>
</tbody></table>

<h2>5. Ce qu'on doit avoir atteint le 30/06/2028 (objectif SMART)</h2>
<div class='objectif'><b>D'ici le 30 juin 2028, dans l'Oise, avoir 100 artisans de bouche prêts sur Providelly</b> (inscrits, vitrine complète,
en mesure de recevoir des demandes), <b>obtenir entre 5 et 15 demandes acceptées</b>, et qu'<b>au moins 6 testeurs sur 10</b> réussissent à envoyer une demande.</div>
<table><thead><tr><th>Indicateur</th><th>Point d'étape à l'oral (15/01/2027)</th><th>Objectif au 30/06/2028</th></tr></thead><tbody>
<tr><td>Artisans prêts sur le site (inscrits, vitrine complète)</td><td>premiers artisans</td><td>100</td></tr>
<tr><td>Demandes acceptées par un artisan</td><td>premières demandes</td><td>entre 5 et 15</td></tr>
<tr><td>Testeurs qui réussissent à envoyer une demande</td><td>10 tests faits</td><td>au moins 6 sur 10</td></tr>
</tbody></table>
<p class='note'>Les chiffres se lisent dans l'onglet Statistiques du site. Le responsable terrain fait le point d'étape le 15/01/2027 et la mesure finale le 30/06/2028.</p>

<h2>6. Checklist</h2>
<p><b>Aujourd'hui, en séance</b></p>
{cases([
 ("Voter les <b>6 postes</b>, chef de projet d'abord (§ 2)", "Tout le groupe", "09/12"),
 ("Valider le budget simulé et la liste des financeurs (détail dans la feuille de route)", "Tout le groupe", "09/12"),
 ("Former les 3 binômes de démarchage et choisir le jour du point de 15 min chaque semaine", "Tout le groupe", "09/12"),
 ("Noter les postes et les votes dans le tableau Suivi-Equipe-Providelly.xlsx", "Chef de projet", "09/12"),
])}
<p><b>D'ici le 18/12</b></p>
{cases([
 ("Repérer les aides : CCI de l'Oise, Chambre d'agriculture de l'Oise, CMA Hauts-de-France (montant, conditions, date limite)", "Resp. finances", "14/12"),
 ("Rédiger les lettres de demande de financement, une par financeur (non envoyées)", "Resp. finances", "18/12"),
 ("Rédiger la page « GO acquis » pour le dossier", "Resp. dossier", "18/12"),
 ("(Facultatif) 2 ou 3 entretiens pour avoir des citations dans le pitch", "Resp. communication", "18/12"),
 ("Lister les premiers artisans à démarcher, 100 à terme (onglet Artisans du tableau)", "Resp. terrain", "11/12"),
 ("Planifier les tournées de démarchage par binôme", "Resp. terrain", "14/12"),
 ("Écrire le questionnaire de satisfaction des artisans", "Resp. terrain", "18/12"),
 ("Écrire le script de visite (2 min) et les réponses aux objections", "Resp. communication", "14/12"),
 ("Préparer les impressions (cartes, affiches QR) — demander un devis (commande simulée)", "Resp. communication", "18/12"),
 ("Rendre tous les livrables sur Moodle", "Lilian", "à chaque échéance"),
 ("Faire le plan du dossier Uni4Challenge", "Resp. dossier", "18/12"),
 ("Préparer la démo du site de bout en bout (adresse actuelle)", "Resp. technique", "13/12"),
 ("Activer la connexion des comptes et les emails", "Resp. technique", "14/12"),
 ("Écrire la fiche « ouvrir l'espace d'un artisan en 5 min » pour les binômes", "Resp. technique", "14/12"),
 ("Tenir le suivi des dépenses simulées dans le PPI22", "Resp. finances", "chaque semaine"),
 ("Point d'étape : tout ce qui précède est fait ?", "Tout le groupe", "18/12"),
])}
<p><b>En janvier</b></p>
{cases([
 ("2e tournée de démarchage : ouvrir les espaces et remplir les vitrines avec les artisans", "Les 3 binômes", "11/01"),
 ("10 tests avec des personnes extérieures (trouver un artisan, envoyer une demande)", "Resp. terrain + binômes", "15/01"),
 ("Mesurer le point d'étape (§ 5)", "Resp. terrain", "15/01"),
 ("Analyse MBTI individuelle", "Chacun", "15/01"),
 ("Quiz 2 (chacun) ; 2 répétitions du pitch", "Resp. communication", "18-22/01"),
 ("Finaliser le dossier Uni4Challenge ; Lilian le dépose", "Resp. dossier", "22/01"),
 ("Oral Uni4Challenge", "Tout le groupe", "25/01"),
])}

<h2>7. Trois règles pour ne plus être perdus</h2>
<ul><li><b>Une tâche = un responsable + une date.</b> Si tu es bloqué, tu le dis au point de la semaine, pas la veille.</li>
<li><b>Un seul dossier</b> : le OneDrive du groupe, un sous-dossier par séance. On ne supprime rien, on archive.</li>
<li><b>Chaque semaine, 15 min</b> : chacun dit ce qu'il a fait, ce qu'il va faire, ce qui le bloque. Le chef de projet coche le tableau.</li></ul>
<p class='note'>Détails (options de vote, secteurs des binômes) : Organisation-Equipe-0912-Providelly. Base : PPI22 (planning, budget) et PPI15 (objectifs).</p>
</body></html>"""

open(OUT, "w", encoding="utf-8").write(H)
print("écrit :", OUT)

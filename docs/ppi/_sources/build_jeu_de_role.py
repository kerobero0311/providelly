# -*- coding: utf-8 -*-
"""Jeu de rôle « gestion de projet, on part de zéro » : réunion de lancement jouée par les 6 postes.
py -E -P -X utf8 docs/ppi/_sources/build_jeu_de_role.py  -> docs/ppi/Jeu-de-role-Gestion-de-projet-Providelly.html (Word le convertit)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_organisation_0912 import CSS

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "Jeu-de-role-Gestion-de-projet-Providelly.html")

R = {"CP": "Chef de projet", "DOS": "Resp. dossier", "TECH": "Resp. technique", "TER": "Resp. terrain",
     "FIN": "Resp. finances", "COM": "Resp. communication", "TOUS": "Tout le groupe"}

def scene(num, titre, outil, duree, repliques, decision):
    lignes = "".join(f"<tr><td class='qui'>{R[q]}</td><td>{t}</td></tr>" for q, t in repliques)
    return f"""<h2>Scène {num} — {titre}</h2>
<p class='outil'><b>Outil de gestion de projet :</b> {outil} · <b>Durée :</b> {duree}</p>
<table class='dial'>{lignes}</table>
<div class='dec'><b>Décision notée au compte rendu :</b> {decision}</div>"""

EXTRA = """
.dial td{border:none;border-bottom:0.5pt solid #e0dacd;padding:3pt 5pt;vertical-align:top}
.dial tr:nth-child(even) td{background:none}
.dial .qui{width:22%;font-weight:bold;color:#2f5d3a}
.outil{color:#6b7366;font-size:9.5pt;margin:0 0 3pt}
.dec{border-left:3pt solid #c6803f;background:#fbf4ea;padding:4pt 8pt;margin:5pt 0 4pt}
.carte{border:1.2pt dashed #c6803f;padding:5pt 8pt;margin:4pt 0}
"""

S = []
S.append(scene(1, "Le problème de départ", "Note de cadrage (idée, constat)", "2 min", [
 ("CP", "Bonjour à tous, merci d'être là. On part de zéro : on n'a ni site, ni nom, ni budget. Aujourd'hui on sort de cette réunion avec un objectif, des rôles, un planning, un budget et une liste de risques."),
 ("TER", "Le constat de départ : quand on cherche un traiteur ou une pièce montée, on tombe sur des avis invérifiables et des infos éparpillées. On appelle, personne ne répond, la demande reste floue."),
 ("DOS", "Et pour l'artisan, c'est l'inverse : il perd du temps au téléphone avec des demandes incomplètes, et les plateformes qui existent prennent 15 à 35 % de commission."),
 ("CP", "Donc notre problème en une phrase : « trouver un artisan de bouche fiable près de chez soi et lui envoyer une demande claire, c'est compliqué ». Tout le monde est d'accord ?"),
 ("TOUS", "Oui."),
], "le problème est formulé ; la cible : particuliers et artisans de bouche."))

S.append(scene(2, "La veille : est-ce que ça existe déjà ?", "Veille concurrentielle et économique (PPI2, PPI10)", "2 min", [
 ("DOS", "J'ai regardé la concurrence : des annuaires généralistes, des plateformes qui vendent et livrent à commission, des sites pour les restaurants. Aucun ne combine artisans vérifiés par les données officielles et demande de rendez-vous."),
 ("FIN", "Côté argent : on connaît trois modèles, commission, abonnement, gratuit avec publicité. On choisira avec des chiffres, pas au feeling."),
 ("TECH", "Bonne nouvelle technique : le registre officiel des entreprises (SIRENE) est public et gratuit. On peut pré-remplir une fiche pour chaque artisan."),
 ("CP", "Alors on a une place. On limite le pilote à un seul territoire pour être visible : l'Oise, là où on est."),
], "pas de concurrent direct identifié ; pilote limité à l'Oise ; données publiques SIRENE comme base."))

S.append(scene(3, "Le cadrage et l'objectif SMART", "QQOQCCP, objectif SMART (PPI11, PPI15)", "3 min", [
 ("CP", "On cadre avec le QQOQCCP. Quoi ? Un site qui met en relation. Qui ? Particuliers et artisans de bouche. Où ? L'Oise. Quand ? Jusqu'à fin juin 2028. Comment ? Démarchage et site en ligne. Combien ? Un budget simulé, on le verra en scène 6."),
 ("TER", "Pour l'objectif, je propose des fourchettes plutôt qu'un chiffre exact : un minimum acceptable et une cible."),
 ("CP", "Alors je lis l'objectif SMART : <b>d'ici le 30 juin 2028, dans l'Oise, avoir 100 artisans de bouche prêts sur Providelly, obtenir entre 5 et 15 demandes acceptées, et qu'au moins 6 testeurs sur 10 réussissent à envoyer une demande.</b>"),
 ("DOS", "Je vérifie les lettres. Spécifique : oui, artisans de l'Oise. Mesurable : 100, 5 à 15, 6 sur 10. Atteignable : les fiches existent déjà, il suffit de les activer. Réaliste : le site sert à ça. Temporel : 30 juin 2028, avec un point d'étape à l'oral du 25 janvier."),
 ("TOUS", "Validé."),
], "objectif SMART adopté ; point d'étape à l'oral du 25/01/2027."))

S.append(scene(4, "Qui fait quoi ?", "Organigramme des postes, matrice RACI", "3 min", [
 ("CP", "Six postes, un par personne. Moi je coordonne, j'anime la réunion de la semaine et je tranche quand on bloque. Chacun présente son poste en une phrase."),
 ("DOS", "Je tiens le dossier de pilotage et les livrables, je vérifie les sources et l'orthographe. Lilian dépose tout sur Moodle."),
 ("TECH", "Je gère le site, les comptes et la démonstration. Personne d'autre ne touche à la mise en ligne sans moi, et je forme un binôme pour ne pas être le seul à savoir."),
 ("TER", "J'organise le démarchage par binômes, les tests utilisateurs et la mesure des résultats."),
 ("FIN", "Je tiens le budget, même simulé, et je monte les demandes d'aide : CCI, CMA, Chambre d'agriculture."),
 ("COM", "Je m'occupe d'Instagram, des affiches et du pitch, et j'organise les répétitions."),
 ("CP", "Règle : une tâche = un responsable + une date. Celui qui est bloqué le dit à la réunion, pas la veille."),
], "6 postes attribués (vote, en commençant par le chef de projet) ; règle « une tâche, un responsable, une date »."))

S.append(scene(5, "Le planning et les jalons", "WBS, macroplanning (Gantt), jalons (PPI18, PPI22)", "3 min", [
 ("CP", "On découpe le projet en lots : pilotage, étude, technique, terrain, communication, finances, livrables. Puis on pose les jalons."),
 ("TER", "J1 : entretiens faits et GO / NO GO le 18/12. Les fêtes ne portent aucune tâche critique : c'est notre marge."),
 ("TECH", "J2 : site ouvert aux artisans pilotes début janvier, après une vérification complète."),
 ("DOS", "J3 : dossier Uni4Challenge déposé le 22/01. J4 : oral le 25/01, avec le point d'étape."),
 ("TER", "Phase 2, de février 2027 à juin 2028 : une tournée par binôme chaque mois, sauf l'été, plus téléphone et e-mail. J5 : mesure finale le 30/06/2028."),
 ("CP", "Le chemin critique : démarchage, puis vitrines, puis demandes. Si le démarchage prend du retard, tout prend du retard. C'est lui que je surveille chaque semaine."),
], "jalons J1 à J5 posés ; chemin critique = démarchage → vitrines → demandes."))

S.append(scene(6, "Le budget, les financeurs et le modèle économique", "Macrobudget, plan de financement (PPI22)", "3 min", [
 ("FIN", "Budget du pilote : environ 885 €, avec un plancher à 315 € si on ne garde que l'essentiel. Le plus gros poste, ce sont les déplacements dans l'Oise. On ne dépense pas d'argent réel : c'est simulé, mais calculé sérieusement."),
 ("FIN", "Pour le financer, je prépare trois pistes : la CCI, la CMA pour les artisans, et la Chambre d'agriculture pour le lien avec les producteurs."),
 ("CP", "Et comment le site gagne de l'argent après ?"),
 ("FIN", "J'ai chiffré trois modèles. La commission rapporte le moins à notre taille. L'abonnement obligatoire ferait fuir les artisans. On retient le freemium : gratuit jusqu'à 3 demandes par mois, une offre Pro à 14,90 € HT par mois, aucune commission. Trois artisans Pro couvrent nos frais fixes."),
 ("COM", "Et à l'oral, ça fait un argument simple : « zéro commission »."),
], "budget simulé ≈ 885 € (plancher 315 €) ; financeurs CCI, CMA, Chambre d'agriculture ; freemium Pro 14,90 € HT après le pilote."))

S.append(scene(7, "Les risques", "AMDEC : gravité × occurrence × détection (PPI17)", "3 min", [
 ("CP", "Chacun cite le risque qui lui fait le plus peur dans son poste, et une parade."),
 ("TER", "Que les artisans ne s'intéressent pas au site. Parade : un seul territoire, des visites avec la CMA, et on relaie nous-mêmes les premières demandes."),
 ("TECH", "Que le site tombe pendant l'oral. Parade : tests avant chaque mise en ligne et une vidéo de secours."),
 ("DOS", "Une fuite de données personnelles. Parade : données minimales, consentement, purge à 12 mois."),
 ("FIN", "Un litige entre un client et un artisan. Parade : des conditions d'utilisation claires, Providelly met en relation mais ne vend pas."),
 ("COM", "Un accident sur la route pendant le démarchage. Parade : trajets groupés, jamais de nuit."),
 ("CP", "On revoit l'AMDEC à chaque jalon : un risque peut monter ou descendre."),
], "risques principaux notés à l'AMDEC avec responsable ; revue à chaque jalon."))

S.append(scene(8, "Le GO / NO GO", "Jalon de décision", "1 min", [
 ("CP", "Dernière question : on y va ? Règle : GO si au moins 3 personnes interrogées sur 5 confirment le problème. Sinon NO GO : on n'abandonne pas, on change de cible (traiteurs et événementiel) et on décale d'une semaine."),
 ("TER", "Les entretiens confirment le problème."),
 ("CP", "Alors c'est GO. Je vote : qui est pour ?"),
 ("TOUS", "GO."),
], "GO ; démarrage du démarchage."))

H = f"""<!doctype html><html lang='fr'><head><meta charset='utf-8'><title>Providelly — jeu de rôle gestion de projet</title>
<style>{CSS}{EXTRA}</style></head><body>
<h1>Jeu de rôle : la gestion de projet de Providelly, en partant de zéro</h1>
<p class='sous'>Groupe 3 · FISA 4 Alimentation &amp; Santé · UniLaSalle Beauvais · durée totale ≈ 25 min</p>

<div class='objectif'><b>Le principe :</b> on rejoue la <b>réunion de lancement</b> du projet comme si rien n'existait encore. Chaque scène
correspond à une étape de la gestion de projet et à un outil vu en cours (note de cadrage, veille, SMART, RACI, planning, budget, AMDEC, GO / NO GO).
À la fin, le groupe a pris toutes les décisions qui lancent le projet.</div>

<h2>Avant de commencer</h2>
<table>
<tr><th>Poste</th><th>Joué par</th><th>Ce qu'il apporte dans le jeu</th></tr>
<tr><td>Chef de projet</td><td>…………………</td><td>Anime, fait voter, tranche, tient le temps</td></tr>
<tr><td>Resp. dossier et livrables</td><td>…………………</td><td>Veille, vérification du SMART, jalons des livrables</td></tr>
<tr><td>Resp. technique</td><td>…………………</td><td>Faisabilité du site, données, risques techniques</td></tr>
<tr><td>Resp. terrain</td><td>…………………</td><td>Constat client, démarchage, tests, GO / NO GO</td></tr>
<tr><td>Resp. finances</td><td>…………………</td><td>Budget, financeurs, modèle économique</td></tr>
<tr><td>Resp. communication</td><td>…………………</td><td>Message, réseaux, pitch ; tient le compte rendu</td></tr>
</table>
<p class='note'>Les répliques sont un guide : on peut les dire avec ses mots. Le responsable communication remplit le compte rendu (dernière page)
pendant le jeu. Si le groupe joue devant l'enseignant, il peut jouer le « sponsor » qui pose des questions entre les scènes.</p>

{''.join(S)}

<h2>Scène 9 — L'imprévu</h2>
<p class='outil'><b>Outil de gestion de projet :</b> gestion des aléas, actions correctives · <b>Durée :</b> 3 min</p>
<p>L'enseignant (ou un membre) tire une carte. Le groupe a <b>1 minute</b> pour réagir : qui est concerné, quelle action, quel impact sur le planning.</p>
<div class='carte'><b>Carte A :</b> le responsable technique est absent 3 semaines (entreprise). → Le binôme technique prend le relais avec la documentation ; aucune mise en ligne pendant ce temps.</div>
<div class='carte'><b>Carte B :</b> en janvier, seulement 2 artisans sur 15 ont complété leur vitrine. → Le resp. terrain relance par téléphone, le chef de projet ajoute une tournée, on vise le minimum de la fourchette.</div>
<div class='carte'><b>Carte C :</b> un particulier se plaint : l'artisan n'a jamais répondu. → On relaie la demande, on rappelle l'artisan ; s'il ne répond toujours pas en 30 jours, sa fiche est masquée.</div>
<div class='carte'><b>Carte D :</b> le site ne répond plus la veille de l'oral. → Vidéo de secours pour la démonstration ; le resp. technique corrige après.</div>

<h2>Scène 10 — Clôture</h2>
<table class='dial'>
<tr><td class='qui'>Chef de projet</td><td>Je récapitule : un problème, un territoire, un objectif SMART, six postes, cinq jalons, un budget, nos risques et un GO. Prochaine réunion : la semaine prochaine, 15 minutes, chacun dit ce qu'il a fait, ce qu'il va faire et ce qui le bloque.</td></tr>
<tr><td class='qui'>Resp. communication</td><td>Je relis le compte rendu et je le dépose dans le dossier partagé ce soir.</td></tr>
</table>

<h2 style='page-break-before:always'>Compte rendu de la réunion de lancement</h2>
<p>Date : …………………   Présents : ……………………………………………………………   Rédigé par : …………………</p>
<table>
<tr><th style='width:26%'>Point</th><th>Décision prise</th><th style='width:20%'>Responsable</th></tr>
<tr><td>Problème</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Cible et territoire</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Objectif SMART</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Postes</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Jalons</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Budget et financeurs</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Modèle économique</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Risques principaux</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>GO / NO GO</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Imprévu tiré et réponse</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
<tr><td>Prochaine réunion</td><td style='height:38pt'>&nbsp;</td><td>&nbsp;</td></tr>
</table>
</body></html>"""

open(OUT, "w", encoding="utf-8").write(H)
print("écrit :", OUT)

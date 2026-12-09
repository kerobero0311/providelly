# -*- coding: utf-8 -*-
"""Veille des modèles économiques (abonnement / commission / paiement au contact / gratuit) des plateformes comparables à Providelly.
py -E -P -X utf8 docs/ppi/_sources/build_veille_modeles.py -> docs/ppi/Veille-Modeles-Economiques-Providelly.html (Word -> docx/pdf).
Recherches faites le 09/12/2026 ; chiffres de sources secondaires signalés comme tels."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_organisation_0912 import CSS, tab
import modele_eco as ME

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "Veille-Modeles-Economiques-Providelly.html")
EXTRA = ".fi{white-space:nowrap}.reco{border:1.5pt solid #2f5d3a;background:#f2f7f0;padding:7pt 10pt;margin:6pt 0}"

MODELES = [
 ("<b>Commission</b>", "Un pourcentage de chaque vente passée par la plateforme.",
  "L'artisan ne paie que s'il vend ; rien à avancer.", "Coûte cher dès que ça marche (15 à 35 %) ; la plateforme doit encaisser le paiement ; prix souvent relevés pour compenser."),
 ("<b>Abonnement</b>", "Un montant fixe par mois ou par an, quel que soit le nombre de clients.",
  "Coût connu d'avance ; 0 % sur les ventes ; plus on l'utilise, moins il coûte par client.", "Il faut payer avant de voir les résultats ; frein pour un petit commerce qui doute."),
 ("<b>Paiement au contact</b> (lead)", "L'artisan paie chaque demande de client reçue, même si elle n'aboutit pas.",
  "Paie seulement quand un client se manifeste.", "Paie aussi les contacts qui n'achètent pas ; demandes parfois envoyées à plusieurs concurrents."),
 ("<b>Gratuit + publicité / options</b> (freemium)", "Le service de base est gratuit ; la plateforme gagne de l'argent avec la publicité ou des options payantes.",
  "Aucun coût pour commencer.", "La visibilité se paie ensuite (mise en avant) ; modèle qui demande beaucoup d'utilisateurs."),
]

# acteur, secteur, modèle, combien (artisan / pro), ce que la plateforme apporte, fiabilité du chiffre
ACTEURS = [
 ("Uber Eats", "Livraison de repas", "Commission", "15 à 35 % de la commande selon la formule", "Clients, paiement, livraison", "Moyenne (blog spécialisé, 2026)"),
 ("Deliveroo", "Livraison de repas", "Commission", "14 à 30 % de la commande", "Clients, paiement, livraison", "Moyenne (blog spécialisé, 2026)"),
 ("Pourdebon (La Poste)", "Vente en ligne de produits d'artisans et producteurs", "Commission", "25 % des ventes, transport compris ; 0 € d'abonnement", "Vente en ligne, livraison réfrigérée, service client", "Bonne (documents de la marque, presse)"),
 ("La Ruche qui dit Oui ! (CrowdFarming depuis 09/2025)", "Circuit court, retrait groupé", "Commission", "≈ 20 % du HT : 8,35 % au responsable de ruche + 11,65 % à la plateforme", "Clients, paiement, point de retrait", "Moyenne (presse ; avant le rachat)"),
 ("Too Good To Go", "Invendus alimentaires (boulangeries…)", "Commission + frais fixes", "39 €/an + ≈ 1,09 € par panier vendu (ou 25 %, minimum 1,09 €)", "Clients, paiement, image anti-gaspillage", "Moyenne (Wikipédia, fédération de la boulangerie ; montants anciens)"),
 ("TheFork", "Réservation de restaurant", "Abonnement + commission", "≈ 39 à 139 €/mois selon la formule + 2 à 4 € par couvert réservé", "Clients, réservation, logiciel", "Faible (sources divergentes)"),
 ("Planity", "Prise de rendez-vous beauté", "Abonnement", "Sur devis (anciennement 60 à 100 €/mois) ; 0 commission sur les rendez-vous", "Agenda en ligne, rappels, visibilité", "Faible (prix non publié)"),
 ("Booksy", "Prise de rendez-vous beauté", "Abonnement", "59 € HT/mois, sans engagement", "Agenda en ligne, visibilité", "Bonne (grille publiée)"),
 ("Doctolib", "Prise de rendez-vous santé", "Abonnement", "≈ 139 à 149 €/mois par praticien ; 0 commission", "Agenda, rappels, téléconsultation en option", "Moyenne (comparatifs, pas de grille officielle)"),
 ("PagesJaunes (Solocal)", "Annuaire local", "Abonnement", "pagesjaunes+ ≈ 300 €/an ; options 100 à 300 €/mois", "Visibilité, fiche, publicité", "Faible (blog tiers)"),
 ("Habitatpresto", "Travaux (artisans du bâtiment)", "Abonnement + contacts", "≈ 70 à 220 €/mois + crédits par chantier ; 6 mois minimum", "Demandes de devis", "Faible (avis tiers)"),
 ("StarOfService", "Services à domicile", "Paiement au contact", "Paiement à chaque demande consultée (2,50 à 3 € à l'origine) ; marché : 15 à 40 € par contact", "Demandes de clients", "Faible (chiffres anciens)"),
 ("Fiche d'établissement Google", "Recherche locale", "Gratuit + publicité", "0 € ; annonces payantes en option", "Visibilité sur Google et Maps", "Bonne (connu)"),
]

SOURCES = [
 "FOODERISE, 2026. Commission Uber Eats restaurant France 2026 [en ligne]. https://www.fooderise.com/en/blog/commission-uber-eats-restaurant-france-pourcentage-2026",
 "FOODERISE, 2026. Commission Deliveroo restaurant France 2026 [en ligne]. https://www.fooderise.com/en/blog/commission-deliveroo-restaurant-france-pourcentage-2026",
 "POURDEBON, 2020. Présentation vendeur [en ligne]. https://blog.pourdebon.com/wp-content/uploads/2020/11/Presentation-pdb-gebnerique-vendeur.pdf",
 "LSA, 2022. La Poste rachète Pourdebon.com [en ligne]. https://www.lsa-conso.fr/e-commerce-la-poste-met-la-main-sur-le-specialiste-du-circuit-court-pourdebon-com,418286",
 "L'ESSENTIEL DE L'ÉCO. La Ruche qui dit Oui ! [en ligne]. https://lessentieldeleco.fr/3251-la-ruche-qui-dit-oui/",
 "RÉUSSIR, 2025. La Ruche qui dit Oui ! rachetée par CrowdFarming [en ligne]. https://www.reussir.fr/circuits-courts-la-ruche-qui-dit-oui-rachetee-par-la-plateforme-espagnole-crowdfarming",
 "FÉDÉRATION DES ENTREPRISES DE BOULANGERIE. Que faire de vos invendus alimentaires ? [en ligne]. https://www.entrepreneursboulangerie.org/actualite/que-faire-de-vos-invendus-alimentaires/",
 "WIKIPÉDIA. Too Good To Go [en ligne]. https://www.wikiwand.com/fr/Too_Good_To_Go",
 "SUMUP. Site de réservation restaurant [en ligne]. https://www.sumup.com/fr-be/business-guide/site-reservation-restaurant/",
 "LA FABRIQUE DU NET, 2026. TheFork Manager [en ligne]. https://www.lafabriquedunet.fr/logiciel/thefork-manager",
 "FRENCHWEB. Planity, Treatwell ou Fresha [en ligne]. https://www.frenchweb.fr/planity-treatwell-ou-fresha-quelle-plateforme-choisir-pour-son-salon-de-coiffure-ou-de-soins-esthetiques/463489",
 "BOOKSY. Tarifs [en ligne]. https://biz.booksy.com/fr-fr/tarifs",
 "PABAU, 2026. Doctolib : tarif [en ligne]. https://pabau.com/fr/blog/doctolib-tarif/",
 "PLATEYA, 2026. Solocal : avis 2026 [en ligne]. https://www.plateya.fr/blog/detail/solocal-avis-2026-bon-partenaire-seo-pub-pour-les-tpe",
 "HABITATPRESTO. Mise en relation travaux [en ligne]. https://www.habitatpresto.com/pro/conseils/pratiques/habitatpresto-mise-en-relation-travaux",
 "TECHCRUNCH, 2019. StarOfService switches business model [en ligne]. https://techcrunch.com/?p=1785490",
 "PLAN IMMOBILIER. Plateformes de mise en relation d'artisans [en ligne]. https://www.plan-immobilier.fr/guide-immobilier/habiter/guide-achat/plateforme-mise-en-relation-artisans-devis",
]

H = f"""<!doctype html><html lang='fr'><head><meta charset='utf-8'><title>Providelly — veille des modèles économiques</title>
<style>{CSS}{EXTRA}</style></head><body>
<h1>Veille : abonnement ou commission ?</h1>
<p class='sous'>Modèles économiques des plateformes comparables à Providelly · Groupe 3 · recherches du 09/12/2026</p>

<div class='objectif'><b>En bref.</b> Les plateformes qui <b>vendent à la place de l'artisan</b> (livraison, vente en ligne) prennent une
<b>commission de 15 à 35 %</b>. Celles qui fournissent <b>un outil et de la visibilité</b> (rendez-vous, annuaire) font payer
<b>un abonnement fixe</b>, de 25 à 150 € par mois, sans commission. Providelly n'encaisse aucun paiement : il est dans la deuxième famille.
<b>Notre choix, chiffré sur nos objectifs : gratuit pendant le pilote, puis freemium avec une offre Pro à 14,90 € HT par mois, 0 % de commission.</b></div>

<h2>1. Les 4 façons de gagner de l'argent</h2>
{tab(["Modèle", "Principe", "Avantage pour l'artisan", "Inconvénient pour l'artisan"], MODELES, [17, 27, 26, 30])}

<h2>2. Ce que font les autres</h2>
{tab(["Plateforme", "Secteur", "Modèle", "Ce que paie le professionnel", "Ce qu'il obtient", "Fiabilité du chiffre"],
     [(f"<b>{a}</b>", s, m, c, o, f) for a, s, m, c, o, f in ACTEURS], [15, 15, 12, 25, 17, 16])}
<p class='note'>Beaucoup de plateformes ne publient pas leurs prix : les montants viennent souvent de comparatifs ou de la presse.
La colonne « Fiabilité » le signale. À revérifier sur les sites officiels avant l'oral.</p>

<h2>3. Ce qu'on en retient</h2>
<ul>
<li><b>La commission paie un service lourd</b> : encaisser le paiement, livrer, gérer le service client. Uber Eats ou Pourdebon
prennent 25 % parce qu'ils transportent la marchandise. Providelly ne fait rien de tout ça : une commission ne serait <b>ni justifiée ni
possible</b> (on n'encaisse rien).</li>
<li><b>Les commerces de bouche ont des marges serrées</b> et les commissions des plateformes de livraison sont souvent critiquées par
les professionnels. « 0 % de commission » est donc un <b>argument fort</b> pour convaincre un artisan.</li>
<li><b>L'abonnement est le modèle des outils de prise de rendez-vous</b> (Planity, Booksy, Doctolib) : ils rendent un service tous les jours
(agenda, rappels, demandes). C'est exactement ce que fait l'espace artisan de Providelly.</li>
<li><b>Le paiement au contact déplaît</b> : l'artisan paie aussi les demandes qui n'aboutissent pas. À éviter.</li>
<li><b>Le gratuit attire</b> (fiche Google) mais rapporte seulement avec beaucoup d'utilisateurs et de la publicité. Pour nous, le gratuit
sert à <b>démarrer</b> : pilote, premiers artisans.</li>
</ul>

<h2>4. Ce qu'on propose pour Providelly</h2>
<div class='reco'>
<p><b>Étape 1 (pilote, jusqu'à l'oral)</b> : <b>tout gratuit</b> pour les artisans et les particuliers. Le but est d'avoir des vitrines et des
demandes réelles à montrer.</p>
<p><b>Étape 2 (après l'oral)</b> : <b>freemium</b>. La fiche vérifiée et <b>3 demandes par mois</b> restent gratuites ; l'<b>offre Pro à
14,90 € HT par mois</b> (demandes illimitées, vitrine complète, offres du moment, statistiques), <b>sans engagement, 0 % de commission</b>.
3 mois offerts aux artisans pionniers du pilote.</p>
<p><b>Pourquoi ce choix : on a chiffré nos recettes à partir de notre objectif</b> (commande moyenne 35 € ; frais fixes ≈ 430 € par an ;
A = objectif SMART tenu, 15 vitrines et 1 demande par artisan et par mois ; B = 50 artisans, 3 demandes ; C = 150 artisans en Hauts-de-France, 4 demandes).</p>
{tab(["Résultat par an, après les frais fixes", "A", "B", "C"], [[l[0]] + l[1:] for l in ME.tableau(True)], [52, 16, 16, 16])}
<ul><li><b>Commission</b> : la plus faible à notre échelle (≈ 245 € de recettes au scénario A, moins que les frais), il faudrait encaisser les paiements,
et on perdrait l'argument « 0 % de commission ».</li>
<li><b>Abonnement obligatoire</b> : le plus rentable sur le papier, mais impossible avec l'objectif (20 inscrits et 15 vitrines en un mois ne s'obtiennent
que gratuitement) et 70 % des vitrines partiraient : annuaire vide, donc moins de particuliers et de demandes.</li>
<li><b>Freemium codé aujourd'hui sur le site</b> (payant au-delà de 15 clients par mois) : <b>0 €</b>, car aucun artisan n'atteint ce seuil. À remplacer.</li>
<li><b>Freemium recommandé</b> : <b>3 artisans Pro suffisent à couvrir les frais fixes</b> ; à 50 artisans actifs (10 en Pro), ≈ 1 800 € par an, soit le budget
du pilote (≈ 885 €, simulé) remboursé en un an. Le prix reste sous PagesJaunes (≈ 25 € par mois) et Booksy (59 €).</li></ul>
<p class='note'>Calcul détaillé et hypothèses : modele_eco.py ; repris dans le dossier de pilotage (§ 4.4 et § 14.1) et dans le pitch (diapositive « Modèle économique »).</p>
<p><b>Plus tard, d'autres recettes possibles</b> (à étudier, pas pour le pilote) : mise en avant payante d'une offre du moment,
partenariats avec la CMA ou la CCI (licence pour leurs adhérents).</p>
</div>

<h2>5. Limites et ce qu'il reste à vérifier</h2>
<ul>
<li>Les prix de Planity, Doctolib, PagesJaunes et TheFork ne sont pas publiés : chiffres issus de comparatifs, parfois écrits par des concurrents.</li>
<li>Les montants de La Ruche qui dit Oui ! datent d'avant son rachat par CrowdFarming (09/2025) ; ceux de Too Good To Go peuvent avoir changé.</li>
<li>À demander pendant le démarchage : « Combien seriez-vous prêt à payer par mois pour recevoir des demandes claires ? » (sert à fixer le prix).</li>
</ul>

<h2>Sources (consultées le 09/12/2026)</h2>
<ul style='font-size:8pt'>{''.join(f'<li style="margin:0">{s}</li>' for s in SOURCES)}</ul>
</body></html>"""

open(OUT, "w", encoding="utf-8").write(H)
print("écrit :", OUT)

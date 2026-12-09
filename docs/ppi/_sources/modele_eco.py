# -*- coding: utf-8 -*-
"""Chiffrage des modèles économiques de Providelly (abonnement / commission / freemium), à partir de l'objectif SMART.
Utilisé par build_veille_modeles.py, contenu.py (dossier de pilotage) et build_ppi.py (pitch). Hypothèses en tête de fichier."""

PANIER = 35            # € : valeur moyenne d'une commande spéciale chez un artisan de bouche (hypothèse)
COMMISSION = 0.10      # taux qu'on pourrait prendre (sous le marché, car pas de livraison)
FRAIS_PAIEMENT = (0.015, 0.25)   # frais d'un prestataire de paiement en ligne : 1,5 % + 0,25 € par paiement (ordre de grandeur)
PART_EN_LIGNE = 0.5    # part des clients qui paieraient en ligne (les autres paient sur place, l'artisan y a l'habitude)
PRIX_OBLIG, CONV_OBLIG = 19, 0.30    # abonnement obligatoire : 19 € HT/mois, 30 % des artisans restent
PRIX_PRO, CONV_PRO = 14.90, 0.20     # freemium recommandé : Pro à 14,90 € HT/mois, 20 % des artisans actifs passent Pro
GRATUIT_DEMANDES = 3   # demandes par mois incluses dans la version gratuite
SEUIL_ACTUEL = 15      # freemium codé aujourd'hui sur le site : payant au-delà de 15 clients servis par mois
FIXES = 430            # € par an de frais fixes après l'oral (domaine, Cloudflare, messagerie, stockage, Canva)
BUDGET_PILOTE = 885    # € (simulé)

# (nom, artisans actifs, demandes acceptées par artisan et par mois)
SCENARIOS = [
    ("A. Objectif SMART tenu (Oise)", 15, 1),
    ("B. Oise bien couverte", 50, 3),
    ("C. Hauts-de-France", 150, 4),
]


def arrondi(x): return int(x + 0.5) if x >= 0 else -int(-x + 0.5)


def commission(n, d):
    net = PANIER * COMMISSION - (PANIER * FRAIS_PAIEMENT[0] + FRAIS_PAIEMENT[1])
    return n * d * 12 * PART_EN_LIGNE * net

def obligatoire(n, d): return arrondi(n * CONV_OBLIG) * PRIX_OBLIG * 12
def freemium(n, d): return arrondi(n * CONV_PRO) * PRIX_PRO * 12
def actuel(n, d): return (arrondi(n * CONV_PRO) * 19 * 12) if d > SEUIL_ACTUEL else 0

MODELES = [
    ("Commission 10 % (la moitié des clients paie en ligne)", commission),
    ("Abonnement obligatoire 19 € HT/mois (30 % restent)", obligatoire),
    ("Freemium actuel du site (payant au-delà de 15 clients/mois)", actuel),
    ("<b>Freemium recommandé : 3 demandes/mois gratuites, Pro 14,90 € HT/mois (20 % passent Pro)</b>", freemium),
]


def eur(x): return f"{arrondi(x):,} €".replace(",", " ")


def tableau(net=False):
    """Lignes [modèle, A, B, C] : recettes par an (ou résultat après frais fixes si net)."""
    lignes = []
    for nom, f in MODELES:
        vals = [f(n, d) - (FIXES if net else 0) for _, n, d in SCENARIOS]
        lignes.append([nom] + [("+" if net and v > 0 else "") + eur(v) for v in vals])
    return lignes


def seuil_pro(): return int(-(-FIXES // (PRIX_PRO * 12)))  # abonnés Pro pour couvrir les frais fixes


if __name__ == "__main__":
    for l in tableau(): print(l)
    for l in tableau(True): print(l)
    print("abonnés Pro pour couvrir les frais fixes :", seuil_pro())

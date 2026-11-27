# Terroir Direct

> Les artisans de bouche **vérifiés**, près de chez vous.

Terroir Direct relie les particuliers aux **artisans de bouche** (boulangers, bouchers, charcutiers-traiteurs, fromagers, chefs à domicile, primeurs) autour d'une seule promesse : **la confiance vérifiée**. On y **découvre** un artisan, on **réserve** un rendez-vous et on **commande** en circuit court — au même endroit.

Projet repensé de A à Z à partir d'une **veille marché de la filière alimentaire** (PPI10 — Intelligence économique, UniLaSalle Beauvais, Groupe 3).

## 💡 L'innovation : le « Passeport de Confiance »

Là où les plateformes existantes se reposent sur des avis (fragiles) ou se limitent à la vente, Terroir Direct **vérifie chaque artisan via des données officielles** et les affiche :

- **Agrément sanitaire CE** — numéro vérifié pour la transformation alimentaire.
- **Labels de qualité** — Bio, Label Rouge, AOP/AOC, MOF, Collège Culinaire.
- **Statut d'entreprise** — existence et santé via les registres (Infogreffe / INSEE).
- **Score Terroir** — part de circuit court et distance à l'assiette.

La confiance devient **vérifiable**, pas déclarative.

## Positionnement (issu de la veille)

La veille a montré une place vide : **personne ne combine mise en relation + prise de rendez-vous + confiance vérifiée** pour les métiers de bouche.

| Acteur | Ce qu'il fait | Limite |
|---|---|---|
| La Belle Assiette | Chefs à domicile | Avis fragiles, pas d'artisans locaux |
| GoCater | Traiteur B2B | Pas de particuliers, pas de RDV |
| Pourdebon | Vente de produits | Commission élevée, pas de RDV |
| La Ruche qui dit Oui | Points de retrait | Pas de RDV individuel |
| Agrilocal | Producteurs ↔ cantines | B2B uniquement |

→ **Terroir Direct** occupe cet espace : annuaire vérifié **+** RDV **+** marketplace circuit court.

## Structure du projet

```
TerroirDirect/
├─ index.html        # page principale
├─ css/styles.css    # design system (palette terroir, responsive)
├─ js/app.js         # annuaire filtrable + modale RDV / inscription (démo front)
└─ assets/           # (logos, images à venir)
```

## Lancer en local

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
python -m http.server 8000
# puis http://localhost:8000
```

## Statut

- **v0.1** — Front de démonstration (données d'artisans **fictives**, pas de back-end).
- À venir : back-end (référencement réel, vérification agrément/labels via API officielles), comptes artisans, prise de RDV réelle.

## Mentions

Projet étudiant — **Groupe 3, FISA4 Alimentation & Santé, UniLaSalle Beauvais**.
Les données d'artisans affichées sont **fictives** et servent uniquement la démonstration.

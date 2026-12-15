/* Providelly — front : annuaire réel (API SIRENE), fiches, demande de RDV avec suivi, fiche complétée par l'établissement.
   Les artisans fictifs ci-dessous ne servent que de secours si l'API est indisponible (aperçu local). */
(function () {
  "use strict";

  const REGIMES = ["Bio", "Sans gluten", "Végétarien", "Végan", "Halal", "Casher"];
  const CRENEAUX = ["Matin", "Midi", "Après-midi", "Soir", "Indifférent"];
  const TYPES_RDV = ["Demande de devis (prix et détail avant de commander)", "Précommande pour les fêtes (bûche, volaille, foie gras, plateaux…)", "Commande sur-mesure (gâteau, plateau, pièce montée…)", "Retrait d'une commande en boutique", "Dégustation / conseil", "Prestation traiteur ou chef à domicile", "Autre demande"];
  // Échappement HTML de toute donnée issue de la base ou saisie par un tiers.
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SERVICES = ["Livraison", "Click & collect", "Sur place", "À domicile", "Événementiel", "Accessible PMR"];
  // Signes de qualité déclarés par l'établissement (publiés après vérification de l'équipe)
  const QUALITE = ["Label Rouge", "AOP / AOC", "IGP", "Bio (certifié)", "Artisan (qualité artisanale)", "Maître artisan", "Meilleur Ouvrier de France", "Boulanger (appellation)", "Fait maison"];

  // Coordonnées (approx.) des villes utilisées, pour la carte.
  const CITY_COORDS = {
    "Beauvais": [49.43, 2.08], "Creil": [49.26, 2.48], "Paris": [48.86, 2.35], "Lyon": [45.76, 4.84],
    "Compiègne": [49.42, 2.82], "Clermont": [49.38, 2.41], "Lille": [50.63, 3.06], "Senlis": [49.21, 2.59],
    "Grenoble": [45.19, 5.72], "Bordeaux": [44.84, -0.58], "Marseille": [43.30, 5.37], "Nice": [43.70, 7.27],
    "Rennes": [48.11, -1.68], "Strasbourg": [48.57, 7.75], "Toulouse": [43.60, 1.44], "Versailles": [48.80, 2.13],
    "Nantes": [47.22, -1.55], "Angers": [47.47, -0.55], "Dijon": [47.32, 5.04], "Lorient": [47.75, -3.37],
    "Avignon": [43.95, 4.81], "Aix-en-Provence": [43.53, 5.45], "Besançon": [47.24, 6.02], "Dunkerque": [51.03, 2.38],
    "Quimper": [47.996, -4.10], "Montélimar": [44.56, 4.75], "Amiens": [49.89, 2.30], "Tours": [47.39, 0.69],
    "Cognac": [45.70, -0.33], "Lisieux": [49.15, 0.23], "Clermont-Ferrand": [45.78, 3.08], "Montpellier": [43.61, 3.88],
    "Perpignan": [42.70, 2.90], "Reims": [49.26, 4.03], "Bayonne": [43.49, -1.48], "Pau": [43.30, -0.37],
    "Colmar": [48.08, 7.36], "Le Havre": [49.49, 0.11], "Annecy": [45.90, 6.13], "Le Mans": [48.00, 0.20],
    "Nîmes": [43.84, 4.36], "Saint-Étienne": [45.44, 4.39], "Limoges": [45.83, 1.26], "Orléans": [47.90, 1.90],
    "Troyes": [48.30, 4.08], "Caen": [49.18, -0.37], "Brest": [48.39, -4.49], "La Rochelle": [46.16, -1.15], "Metz": [49.12, 6.18],
    "Nancy": [48.69, 6.18], "Poitiers": [46.58, 0.34], "Chambéry": [45.56, 5.92], "Mulhouse": [47.75, 7.34], "Valence": [44.93, 4.89],
    "Vannes": [47.66, -2.76], "Saint-Malo": [48.65, -2.03], "Épernay": [49.04, 3.96], "Albi": [43.93, 2.15], "Niort": [46.32, -0.46],
    "Chartres": [48.44, 1.49], "Bourges": [47.08, 2.40], "Béziers": [43.34, 3.22], "Arras": [50.29, 2.78], "Tarbes": [43.23, 0.07]
  };

  // Artisans fictifs, répartis en France, avec "Passeport de Confiance".
  const ARTISANS = [
    { nom: "Maison Lefèvre", metier: "Boulanger-pâtissier", ville: "Beauvais", region: "Hauts-de-France", labels: ["Bio", "Label Rouge"], regimes: ["Bio", "Sans gluten"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 92, note: 4.7, avis: 214, dist: 2, specialite: "Pain au levain, viennoiseries" },
    { nom: "Au Bon Pain d'Antan", metier: "Boulanger-pâtissier", ville: "Creil", region: "Hauts-de-France", labels: ["Tradition française"], regimes: [], services: ["Sur place"], occasions: ["Au quotidien"], agrement: true, score: 84, note: 4.3, avis: 97, dist: 9, specialite: "Baguette de tradition" },
    { nom: "Pâtisserie Clément", metier: "Pâtissier-chocolatier", ville: "Paris", region: "Île-de-France", labels: ["MOF"], regimes: ["Végétarien"], services: ["Click & collect", "Livraison"], occasions: ["Cadeau", "Événementiel"], agrement: true, score: 94, note: 4.9, avis: 512, dist: 3, specialite: "Entremets, chocolats, pièces montées" },
    { nom: "Chocolaterie des Lumières", metier: "Pâtissier-chocolatier", ville: "Lyon", region: "Auvergne-Rhône-Alpes", labels: ["Bio"], regimes: ["Bio", "Végan"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 89, note: 4.6, avis: 180, dist: 4, specialite: "Chocolats bio & vegan" },
    { nom: "Boucherie du Marché", metier: "Boucher-charcutier", ville: "Compiègne", region: "Hauts-de-France", labels: ["Label Rouge"], regimes: ["Halal"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 88, note: 4.5, avis: 143, dist: 4, specialite: "Viandes Label Rouge, halal" },
    { nom: "Boucherie Cohen", metier: "Boucher-charcutier", ville: "Paris", region: "Île-de-France", labels: ["Casher"], regimes: ["Casher"], services: ["Livraison", "Sur place"], occasions: ["Au quotidien"], agrement: true, score: 86, note: 4.4, avis: 129, dist: 5, specialite: "Boucherie cachère" },
    { nom: "Charcuterie Morel", metier: "Charcutier-traiteur", ville: "Clermont", region: "Hauts-de-France", labels: ["Fait maison"], regimes: [], services: ["Sur place", "Événementiel"], occasions: ["Événementiel"], agrement: true, score: 81, note: 4.2, avis: 76, dist: 7, specialite: "Terrines, plateaux traiteur" },
    { nom: "Traiteur Saveurs & Co", metier: "Charcutier-traiteur", ville: "Lille", region: "Hauts-de-France", labels: ["Événementiel"], regimes: ["Végétarien"], services: ["Livraison", "Événementiel", "Accessible PMR"], occasions: ["Événementiel"], agrement: true, score: 86, note: 4.4, avis: 160, dist: 6, specialite: "Buffets, cocktails dînatoires" },
    { nom: "La Cave d'Émile", metier: "Fromager", ville: "Senlis", region: "Hauts-de-France", labels: ["AOP", "Fermier"], regimes: ["Végétarien"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien", "Cadeau"], agrement: true, score: 90, note: 4.8, avis: 205, dist: 5, specialite: "Fromages AOP affinés" },
    { nom: "Fromagerie des Collines", metier: "Fromager", ville: "Grenoble", region: "Auvergne-Rhône-Alpes", labels: ["AOP"], regimes: ["Végétarien"], services: ["Livraison", "Sur place"], occasions: ["Cadeau"], agrement: true, score: 83, note: 4.3, avis: 88, dist: 8, specialite: "Fromages de montagne" },
    { nom: "Chef Camille", metier: "Chef à domicile", ville: "Beauvais", region: "Hauts-de-France", labels: ["MOF", "Circuit court"], regimes: ["Sans gluten", "Végétarien"], services: ["À domicile", "Événementiel"], occasions: ["À domicile", "Événementiel"], agrement: true, score: 95, note: 4.9, avis: 64, dist: 0, specialite: "Menus sur-mesure à domicile" },
    { nom: "Table de Léa", metier: "Chef à domicile", ville: "Bordeaux", region: "Nouvelle-Aquitaine", labels: ["Circuit court"], regimes: ["Végan", "Végétarien"], services: ["À domicile"], occasions: ["À domicile", "Événementiel"], agrement: true, score: 88, note: 4.7, avis: 51, dist: 0, specialite: "Cuisine végétale gastronomique" },
    { nom: "Le Verger d'Oise", metier: "Primeur", ville: "Beauvais", region: "Hauts-de-France", labels: ["Bio", "Local"], regimes: ["Bio", "Végan", "Végétarien"], services: ["Livraison", "Click & collect"], occasions: ["Au quotidien"], agrement: false, score: 79, note: 4.1, avis: 72, dist: 3, specialite: "Fruits & légumes bio locaux" },
    { nom: "Primeur du Vieux-Port", metier: "Primeur", ville: "Marseille", region: "Provence-Alpes-Côte d'Azur", labels: ["Local"], regimes: ["Bio", "Végétarien"], services: ["Sur place"], occasions: ["Au quotidien"], agrement: false, score: 77, note: 4.0, avis: 60, dist: 6, specialite: "Primeurs de saison" },
    { nom: "Poissonnerie de l'Océan", metier: "Poissonnier", ville: "Rennes", region: "Bretagne", labels: ["Pêche durable"], regimes: [], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien", "Événementiel"], agrement: true, score: 85, note: 4.4, avis: 110, dist: 5, specialite: "Poissons & fruits de mer frais" },
    { nom: "Marée Niçoise", metier: "Poissonnier", ville: "Nice", region: "Provence-Alpes-Côte d'Azur", labels: ["Pêche durable"], regimes: [], services: ["Sur place", "Livraison"], occasions: ["Au quotidien"], agrement: true, score: 82, note: 4.2, avis: 73, dist: 7, specialite: "Plateaux de fruits de mer" },
    { nom: "Les Délices d'Alsace", metier: "Traiteur événementiel", ville: "Strasbourg", region: "Grand Est", labels: ["Fait maison"], regimes: ["Halal", "Végétarien"], services: ["Livraison", "Événementiel", "Accessible PMR"], occasions: ["Événementiel"], agrement: true, score: 87, note: 4.6, avis: 190, dist: 4, specialite: "Réceptions, mariages" },
    { nom: "Toulouse Réception", metier: "Traiteur événementiel", ville: "Toulouse", region: "Occitanie", labels: ["Circuit court"], regimes: ["Sans gluten", "Végétarien"], services: ["Livraison", "Événementiel"], occasions: ["Événementiel"], agrement: true, score: 84, note: 4.3, avis: 121, dist: 9, specialite: "Traiteur sud-ouest" },
    { nom: "Cave Saint-Georges", metier: "Caviste", ville: "Versailles", region: "Île-de-France", labels: ["Bio", "Nature"], regimes: ["Bio", "Végan"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau"], agrement: false, score: 80, note: 4.5, avis: 140, dist: 4, specialite: "Vins bio & nature" },
    { nom: "Fournil de la Croix-Rousse", metier: "Boulanger-pâtissier", ville: "Lyon", region: "Auvergne-Rhône-Alpes", labels: ["Bio"], regimes: ["Bio", "Végan"], services: ["Sur place", "Click & collect", "Accessible PMR"], occasions: ["Au quotidien"], agrement: true, score: 90, note: 4.7, avis: 233, dist: 3, specialite: "Pains bio au levain" },

    /* --- Petits acteurs de la transformation agroalimentaire (cible : besoin de visibilité) --- */
    { nom: "Cacao Brut", metier: "Chocolatier-confiseur", ville: "Nantes", region: "Pays de la Loire", labels: ["Bean to bar", "Bio"], regimes: ["Bio", "Végan", "Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 78, note: 4.6, avis: 18, dist: 5, specialite: "Chocolat bean-to-bar artisanal" },
    { nom: "Les Glaces de Margaux", metier: "Glacier artisanal", ville: "Angers", region: "Pays de la Loire", labels: ["Fait maison", "Local"], regimes: ["Végétarien", "Sans gluten"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien", "Événementiel"], agrement: true, score: 74, note: 4.5, avis: 22, dist: 4, specialite: "Glaces au lait de ferme" },
    { nom: "Brûlerie du Vieux Moulin", metier: "Torréfacteur", ville: "Rennes", region: "Bretagne", labels: ["Commerce équitable", "Bio"], regimes: ["Bio", "Végan"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 80, note: 4.7, avis: 31, dist: 6, specialite: "Cafés de spécialité torréfiés sur place" },
    { nom: "Brasserie de la Vallée", metier: "Brasseur artisanal", ville: "Grenoble", region: "Auvergne-Rhône-Alpes", labels: ["Artisanal", "Local"], regimes: ["Végan"], services: ["Livraison", "Sur place"], occasions: ["Cadeau", "Événementiel"], agrement: true, score: 76, note: 4.4, avis: 27, dist: 8, specialite: "Bières artisanales houblonnées" },
    { nom: "Rucher des Tilleuls", metier: "Apiculteur-transformateur", ville: "Dijon", region: "Bourgogne-Franche-Comté", labels: ["Local", "Récolte à la main"], regimes: ["Bio", "Sans gluten", "Végétarien"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 72, note: 4.8, avis: 14, dist: 10, specialite: "Miels, pain d'épices, nougat" },
    { nom: "Conserverie de la Côte", metier: "Conserverie artisanale", ville: "Lorient", region: "Bretagne", labels: ["Pêche durable", "Fait maison"], regimes: ["Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 79, note: 4.6, avis: 24, dist: 7, specialite: "Rillettes et soupes de poisson" },
    { nom: "Les Confitures d'Adèle", metier: "Confiturier", ville: "Avignon", region: "Provence-Alpes-Côte d'Azur", labels: ["Fait maison", "Fruits locaux"], regimes: ["Bio", "Végan", "Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 70, note: 4.7, avis: 11, dist: 6, specialite: "Confitures de fruits de saison" },
    { nom: "Moulin à Huile Saint-Roch", metier: "Moulin à huile", ville: "Aix-en-Provence", region: "Provence-Alpes-Côte d'Azur", labels: ["AOP", "Première pression à froid"], regimes: ["Bio", "Végan", "Sans gluten"], services: ["Sur place", "Livraison"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 82, note: 4.6, avis: 33, dist: 9, specialite: "Huile d'olive AOP de Provence" },
    { nom: "L'Affineur des Caves", metier: "Affineur-fromager", ville: "Besançon", region: "Bourgogne-Franche-Comté", labels: ["AOP", "Affinage maison"], regimes: ["Végétarien"], services: ["Sur place", "Click & collect"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 81, note: 4.7, avis: 29, dist: 5, specialite: "Comté et fromages affinés en cave" },
    { nom: "Fumaison du Nord", metier: "Saleur-fumaison", ville: "Dunkerque", region: "Hauts-de-France", labels: ["Fumage maison", "Pêche durable"], regimes: ["Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau", "Événementiel"], agrement: true, score: 75, note: 4.5, avis: 16, dist: 8, specialite: "Saumon et truite fumés au bois" },
    { nom: "Pasta Fresca", metier: "Pastier", ville: "Nice", region: "Provence-Alpes-Côte d'Azur", labels: ["Fait maison"], regimes: ["Végétarien", "Sans gluten"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 73, note: 4.5, avis: 20, dist: 4, specialite: "Pâtes fraîches et raviolis maison" },
    { nom: "Biscuiterie des Dunes", metier: "Biscuitier", ville: "Quimper", region: "Bretagne", labels: ["Beurre AOP", "Fait maison"], regimes: ["Végétarien"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 71, note: 4.6, avis: 13, dist: 7, specialite: "Galettes et palets bretons" },
    { nom: "Maison du Nougat", metier: "Nougatier", ville: "Montélimar", region: "Auvergne-Rhône-Alpes", labels: ["Recette traditionnelle", "Miel local"], regimes: ["Sans gluten", "Végétarien"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau"], agrement: true, score: 77, note: 4.7, avis: 26, dist: 9, specialite: "Nougat de Montélimar artisanal" },
    { nom: "Le Rôtisseur du Coin", metier: "Rôtisseur-volailler", ville: "Amiens", region: "Hauts-de-France", labels: ["Label Rouge", "Fermier"], regimes: ["Halal"], services: ["Sur place", "Click & collect", "Livraison"], occasions: ["Au quotidien", "Événementiel"], agrement: true, score: 78, note: 4.4, avis: 34, dist: 3, specialite: "Volailles fermières rôties" },
    { nom: "Crémerie Fontaine", metier: "Crémier", ville: "Tours", region: "Centre-Val de Loire", labels: ["Fermier", "Local"], regimes: ["Végétarien", "Bio"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 72, note: 4.5, avis: 17, dist: 5, specialite: "Produits laitiers fermiers, beurre baratté" },
    { nom: "Distillerie des Coteaux", metier: "Distillateur-liquoriste", ville: "Cognac", region: "Nouvelle-Aquitaine", labels: ["Artisanal", "Local"], regimes: ["Végan", "Sans gluten"], services: ["Livraison", "Sur place"], occasions: ["Cadeau"], agrement: true, score: 74, note: 4.6, avis: 15, dist: 11, specialite: "Liqueurs et eaux-de-vie artisanales" },
    { nom: "Cidrerie du Pays d'Auge", metier: "Cidrier", ville: "Lisieux", region: "Normandie", labels: ["AOP", "Vergers locaux"], regimes: ["Végan", "Sans gluten"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 76, note: 4.5, avis: 21, dist: 8, specialite: "Cidres fermiers et pommeau" },
    { nom: "Épicerie des Producteurs", metier: "Épicerie fine artisanale", ville: "Clermont-Ferrand", region: "Auvergne-Rhône-Alpes", labels: ["Circuit court", "Local"], regimes: ["Bio", "Végétarien", "Sans gluten"], services: ["Click & collect", "Livraison", "Accessible PMR"], occasions: ["Cadeau", "Au quotidien"], agrement: false, score: 69, note: 4.4, avis: 12, dist: 4, specialite: "Produits fermiers en circuit court" },
    { nom: "Le Sans-Gluten de Camille", metier: "Pâtissier sans gluten", ville: "Montpellier", region: "Occitanie", labels: ["Sans gluten", "Fait maison"], regimes: ["Sans gluten", "Végétarien", "Végan"], services: ["Click & collect", "Livraison"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 73, note: 4.8, avis: 19, dist: 5, specialite: "Pâtisseries 100 % sans gluten" },
    { nom: "Saveurs du Potager", metier: "Conserverie artisanale", ville: "Perpignan", region: "Occitanie", labels: ["Bio", "Légumes locaux"], regimes: ["Bio", "Végan", "Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 70, note: 4.5, avis: 9, dist: 6, specialite: "Conserves de légumes et tapenades bio" },

    /* --- Extension : nouvelles villes & métiers de la transfo artisanale --- */
    { nom: "Aux Biscuits Roses", metier: "Macaronnier-biscuitier", ville: "Reims", region: "Grand Est", labels: ["Spécialité locale", "Fait maison"], regimes: ["Végétarien"], services: ["Click & collect", "Livraison"], occasions: ["Cadeau"], agrement: true, score: 71, note: 4.6, avis: 16, dist: 5, specialite: "Biscuits roses et macarons" },
    { nom: "Salaisons Etxea", metier: "Charcutier-salaisons", ville: "Bayonne", region: "Nouvelle-Aquitaine", labels: ["IGP", "Séchage traditionnel"], regimes: [], services: ["Livraison", "Sur place"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 79, note: 4.7, avis: 28, dist: 7, specialite: "Jambon de Bayonne et chorizo" },
    { nom: "Conserverie du Béarn", metier: "Conserverie fermière", ville: "Pau", region: "Nouvelle-Aquitaine", labels: ["Fermier", "Fait maison"], regimes: ["Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 73, note: 4.6, avis: 13, dist: 9, specialite: "Conserves du Sud-Ouest, garbure" },
    { nom: "Brasserie des Cigognes", metier: "Brasseur artisanal", ville: "Colmar", region: "Grand Est", labels: ["Artisanal", "Houblon d'Alsace"], regimes: ["Végan"], services: ["Sur place", "Livraison"], occasions: ["Cadeau", "Événementiel"], agrement: true, score: 75, note: 4.5, avis: 23, dist: 6, specialite: "Bières d'Alsace artisanales" },
    { nom: "Torréfaction de l'Estuaire", metier: "Torréfacteur", ville: "Le Havre", region: "Normandie", labels: ["Commerce équitable", "Bio"], regimes: ["Bio", "Végan"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 74, note: 4.6, avis: 17, dist: 4, specialite: "Cafés torréfiés sur le port" },
    { nom: "Fromagerie du Lac", metier: "Affineur-fromager", ville: "Annecy", region: "Auvergne-Rhône-Alpes", labels: ["AOP", "Alpage"], regimes: ["Végétarien"], services: ["Sur place", "Click & collect"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 82, note: 4.8, avis: 30, dist: 5, specialite: "Reblochon et tommes de Savoie" },
    { nom: "Les Rillettes du Mans", metier: "Charcutier-traiteur", ville: "Le Mans", region: "Pays de la Loire", labels: ["Recette traditionnelle", "Fait maison"], regimes: [], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 76, note: 4.4, avis: 21, dist: 6, specialite: "Rillettes du Mans maison" },
    { nom: "Spiruline du Gard", metier: "Producteur-transformateur (spiruline)", ville: "Nîmes", region: "Occitanie", labels: ["Bio", "Local"], regimes: ["Bio", "Végan", "Sans gluten", "Végétarien"], services: ["Livraison", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 68, note: 4.5, avis: 8, dist: 8, specialite: "Spiruline artisanale séchée" },
    { nom: "Kombucha des Monts", metier: "Boissons fermentées artisanales", ville: "Saint-Étienne", region: "Auvergne-Rhône-Alpes", labels: ["Bio", "Artisanal"], regimes: ["Bio", "Végan", "Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 67, note: 4.4, avis: 7, dist: 5, specialite: "Kombucha et kéfir bio" },
    { nom: "Atelier Tofu Vivant", metier: "Transformateur végétal (tofu)", ville: "Limoges", region: "Nouvelle-Aquitaine", labels: ["Bio", "Soja français"], regimes: ["Bio", "Végan", "Végétarien", "Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 69, note: 4.5, avis: 10, dist: 4, specialite: "Tofu et tempeh artisanaux" },
    { nom: "Le Safran d'Orléans", metier: "Producteur-transformateur (safran)", ville: "Orléans", region: "Centre-Val de Loire", labels: ["Local", "Récolte à la main"], regimes: ["Bio", "Végan", "Sans gluten", "Végétarien"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 70, note: 4.7, avis: 9, dist: 10, specialite: "Safran et confits au safran" },
    { nom: "Miellerie de l'Aube", metier: "Apiculteur-transformateur", ville: "Troyes", region: "Grand Est", labels: ["Local", "Récolte à la main"], regimes: ["Bio", "Sans gluten", "Végétarien"], services: ["Livraison", "Sur place"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 72, note: 4.7, avis: 12, dist: 7, specialite: "Miels de Champagne, hydromel" },
    { nom: "Cidrerie du Bessin", metier: "Cidrier", ville: "Caen", region: "Normandie", labels: ["AOP", "Vergers locaux"], regimes: ["Végan", "Sans gluten"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 75, note: 4.5, avis: 19, dist: 8, specialite: "Cidre, pommeau et calvados" },
    { nom: "Chocolats Itsas", metier: "Chocolatier-confiseur", ville: "Brest", region: "Bretagne", labels: ["Bean to bar", "Fait maison"], regimes: ["Végétarien", "Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 73, note: 4.6, avis: 14, dist: 6, specialite: "Chocolats et caramels au beurre salé" },
    { nom: "La Conserverie Rochelaise", metier: "Conserverie artisanale", ville: "La Rochelle", region: "Nouvelle-Aquitaine", labels: ["Pêche durable", "Fait maison"], regimes: ["Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 74, note: 4.6, avis: 15, dist: 5, specialite: "Conserves de la mer, soupes de poisson" },
    { nom: "Boulange & Levain", metier: "Boulanger-pâtissier", ville: "Metz", region: "Grand Est", labels: ["Bio", "Levain naturel"], regimes: ["Bio", "Végan"], services: ["Sur place", "Click & collect", "Accessible PMR"], occasions: ["Au quotidien"], agrement: true, score: 80, note: 4.6, avis: 24, dist: 3, specialite: "Pains au levain et viennoiseries bio" },

    /* --- Vague 3 : encore plus d'entreprises --- */
    { nom: "La Mie Lorraine", metier: "Boulanger-pâtissier", ville: "Nancy", region: "Grand Est", labels: ["Tradition française"], regimes: ["Végétarien"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 79, note: 4.4, avis: 41, dist: 3, specialite: "Baguettes et bergamotes de Nancy" },
    { nom: "Charcuterie Vouvray", metier: "Charcutier-traiteur", ville: "Tours", region: "Centre-Val de Loire", labels: ["Fait maison"], regimes: [], services: ["Sur place", "Événementiel"], occasions: ["Événementiel", "Au quotidien"], agrement: true, score: 80, note: 4.5, avis: 52, dist: 4, specialite: "Rillons et terrines de Touraine" },
    { nom: "Fromagerie Sainte-Maure", metier: "Fromager", ville: "Poitiers", region: "Nouvelle-Aquitaine", labels: ["AOP", "Fermier"], regimes: ["Végétarien"], services: ["Sur place", "Click & collect"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 84, note: 4.7, avis: 37, dist: 6, specialite: "Chèvres AOP et fromages fermiers" },
    { nom: "Tomme & Beaufort", metier: "Affineur-fromager", ville: "Chambéry", region: "Auvergne-Rhône-Alpes", labels: ["AOP", "Alpage"], regimes: ["Végétarien"], services: ["Sur place", "Livraison"], occasions: ["Cadeau"], agrement: true, score: 85, note: 4.8, avis: 44, dist: 5, specialite: "Beaufort et tomme de Savoie affinés" },
    { nom: "Chocolaterie Rhénane", metier: "Chocolatier-confiseur", ville: "Mulhouse", region: "Grand Est", labels: ["Bean to bar"], regimes: ["Végétarien", "Sans gluten"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau"], agrement: true, score: 78, note: 4.6, avis: 20, dist: 4, specialite: "Bredele et chocolats fins" },
    { nom: "Nougaterie de Valence", metier: "Nougatier", ville: "Valence", region: "Auvergne-Rhône-Alpes", labels: ["Miel local", "Fait maison"], regimes: ["Sans gluten", "Végétarien"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 74, note: 4.6, avis: 18, dist: 7, specialite: "Suisses et nougats de la Drôme" },
    { nom: "Huîtres de Cancale", metier: "Poissonnier", ville: "Saint-Malo", region: "Bretagne", labels: ["Pêche durable", "Local"], regimes: [], services: ["Sur place", "Livraison"], occasions: ["Événementiel", "Cadeau"], agrement: true, score: 86, note: 4.7, avis: 63, dist: 9, specialite: "Huîtres et coquillages de la baie" },
    { nom: "Le Comptoir de la Mer", metier: "Conserverie artisanale", ville: "Vannes", region: "Bretagne", labels: ["Pêche durable", "Fait maison"], regimes: ["Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 76, note: 4.5, avis: 22, dist: 6, specialite: "Rillettes de poisson et algues" },
    { nom: "Maison du Champagne (coteaux)", metier: "Caviste", ville: "Épernay", region: "Grand Est", labels: ["AOC", "Vignerons indépendants"], regimes: ["Végan"], services: ["Livraison", "Sur place"], occasions: ["Cadeau", "Événementiel"], agrement: false, score: 83, note: 4.7, avis: 58, dist: 5, specialite: "Champagnes de vignerons récoltants" },
    { nom: "Safran du Quercy", metier: "Producteur-transformateur (safran)", ville: "Albi", region: "Occitanie", labels: ["Local", "Récolte à la main"], regimes: ["Bio", "Végan", "Sans gluten", "Végétarien"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 71, note: 4.7, avis: 10, dist: 10, specialite: "Safran et sirops au safran" },
    { nom: "Angélique & Co", metier: "Confiturier", ville: "Niort", region: "Nouvelle-Aquitaine", labels: ["Fait maison", "Fruits locaux"], regimes: ["Bio", "Végan", "Sans gluten"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau"], agrement: true, score: 70, note: 4.6, avis: 12, dist: 7, specialite: "Confitures et angélique confite" },
    { nom: "Biscuiterie de Chartres", metier: "Biscuitier", ville: "Chartres", region: "Centre-Val de Loire", labels: ["Beurre AOP", "Fait maison"], regimes: ["Végétarien"], services: ["Click & collect", "Livraison"], occasions: ["Cadeau"], agrement: true, score: 72, note: 4.5, avis: 16, dist: 5, specialite: "Sablés et mentchikoff" },
    { nom: "Torréfaction du Berry", metier: "Torréfacteur", ville: "Bourges", region: "Centre-Val de Loire", labels: ["Commerce équitable", "Bio"], regimes: ["Bio", "Végan"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 75, note: 4.6, avis: 21, dist: 4, specialite: "Cafés de spécialité et thés" },
    { nom: "Brasserie du Canal", metier: "Brasseur artisanal", ville: "Béziers", region: "Occitanie", labels: ["Artisanal", "Local"], regimes: ["Végan"], services: ["Sur place", "Livraison"], occasions: ["Cadeau", "Événementiel"], agrement: true, score: 73, note: 4.4, avis: 19, dist: 6, specialite: "Bières du Languedoc artisanales" },
    { nom: "Les Ruchers d'Artois", metier: "Apiculteur-transformateur", ville: "Arras", region: "Hauts-de-France", labels: ["Local", "Récolte à la main"], regimes: ["Bio", "Sans gluten", "Végétarien"], services: ["Livraison", "Click & collect"], occasions: ["Cadeau", "Au quotidien"], agrement: true, score: 72, note: 4.7, avis: 13, dist: 8, specialite: "Miels des Flandres et pain d'épices" },
    { nom: "Le Verger Pyrénéen", metier: "Primeur", ville: "Tarbes", region: "Occitanie", labels: ["Bio", "Local"], regimes: ["Bio", "Végan", "Végétarien"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: false, score: 68, note: 4.3, avis: 14, dist: 5, specialite: "Fruits & légumes des Pyrénées" },
    { nom: "Boucherie Nancéienne", metier: "Boucher-charcutier", ville: "Nancy", region: "Grand Est", labels: ["Label Rouge", "Fermier"], regimes: ["Halal"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 81, note: 4.5, avis: 39, dist: 3, specialite: "Viandes fermières et pâté lorrain" },
    { nom: "Glaces du Lac d'Annecy", metier: "Glacier artisanal", ville: "Annecy", region: "Auvergne-Rhône-Alpes", labels: ["Fait maison", "Lait de ferme"], regimes: ["Végétarien", "Sans gluten"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien", "Événementiel"], agrement: true, score: 77, note: 4.7, avis: 33, dist: 4, specialite: "Glaces et sorbets de Savoie" },
    { nom: "Pastaio Marseillais", metier: "Pastier", ville: "Marseille", region: "Provence-Alpes-Côte d'Azur", labels: ["Fait maison"], regimes: ["Végétarien"], services: ["Sur place", "Click & collect"], occasions: ["Au quotidien"], agrement: true, score: 73, note: 4.5, avis: 23, dist: 5, specialite: "Pâtes fraîches et gnocchis maison" },
    { nom: "Cave Nature Bordelaise", metier: "Caviste", ville: "Bordeaux", region: "Nouvelle-Aquitaine", labels: ["Bio", "Nature"], regimes: ["Bio", "Végan"], services: ["Livraison", "Click & collect", "Sur place"], occasions: ["Cadeau"], agrement: false, score: 80, note: 4.6, avis: 47, dist: 4, specialite: "Vins bio et nature du Sud-Ouest" }
  ];

  // --- Photos : uniquement de VRAIES photos, jamais de photo « type » ---
  // 1) photo publiée par l'établissement (vitrine ou fiche complétée) ; 2) photo de rue Panoramax qui montre
  // l'adresse (auteur et licence affichés) ; 3) sinon un fond neutre. Voir src/photos.js.
  const EMOJI_CAT = { bread: "🥖", pastry: "🥐", chocolate: "🍫", meat: "🥩", cheese: "🧀", fish: "🐟", veg: "🥕", chef: "🍲", coffee: "☕", beer: "🍺", honey: "🍯", jam: "🍓", oil: "🫒", icecream: "🍨", wine: "🍷", market: "🧺" };
  const PHOTOS = {}; // siren -> photo | null (réponse de /api/photos)
  function photoDe(a) {
    if (a.thumb) return { src: "fiche", t: a.thumb, s: a.photo || a.thumb };
    return a.siren ? (PHOTOS[a.siren] || null) : null;
  }
  function imgPhoto(a, grand) {
    const p = photoDe(a);
    if (!p) return `<span class="photo-vide" aria-hidden="true">${EMOJI_CAT[a.cat] || "🧺"}</span>`;
    return `<img src="${esc(grand ? p.s : p.t)}" alt="${grand ? esc((p.src === "panoramax" ? "Vue de la rue à l'adresse de " : "Photo de ") + a.nom) : ""}" loading="lazy" referrerpolicy="no-referrer">`;
  }
  function creditPhoto(p) {
    if (!p) return "";
    if (p.src !== "panoramax") return "Photo de l'établissement";
    const date = p.date ? " (" + esc(p.date.split("-").reverse().join("/")) + ")" : "";
    return `Vue de la rue : <a href="${esc(p.lien)}" target="_blank" rel="noopener">${esc(p.auteur)} · Panoramax</a>${date} · <a href="${esc(p.licence_url)}" target="_blank" rel="noopener">${esc(p.licence)}</a>`;
  }
  function vignetteCarte(a) { return imgPhoto(a, false) + `<span class="a-card__cat">${esc(a.metier)}</span>`; }
  function couvertureFiche(a) { const p = photoDe(a); return imgPhoto(a, true) + (p ? `<span class="ap-cover__cap">${creditPhoto(p)}</span>` : ""); }
  function majPhoto(siren) {
    const a = byId(Number(siren)); if (!a) return;
    document.querySelectorAll(`[data-photo="${siren}"]`).forEach((el) => {
      if (el.classList.contains("ap-cover")) { el.innerHTML = couvertureFiche(a); el.classList.toggle("ap-cover--vide", !photoDe(a)); }
      else el.innerHTML = vignetteCarte(a);
    });
  }
  async function chargerPhotos(liste) {
    const manquantes = [...new Set(liste.filter((a) => a && a.real && a.siren && !a.thumb && !(a.siren in PHOTOS)).map((a) => a.siren))];
    for (let i = 0; i < manquantes.length; i += 40) {
      const lot = manquantes.slice(i, i + 40);
      let d = null;
      try { d = await fetch("/api/photos?s=" + lot.join(",")).then((r) => r.json()); } catch (e) { d = null; }
      if (!d || !d.ok) continue; // réessayé au prochain affichage
      lot.forEach((s) => { PHOTOS[s] = d.photos[s] || null; majPhoto(s); });
    }
  }
  let OVERRIDES = {};
  function applyOverride(a) {
    const o = OVERRIDES[a.id]; if (!o) return;
    if (o.photo) { a.photo = o.photo; a.thumb = o.photo; }
    ["description", "tel", "email", "site", "horaires", "adresse", "specialite", "disponibilites"].forEach((k) => { if (o[k]) a[k] = o[k]; });
    if (Array.isArray(o.services)) a.services = o.services;
    if (Array.isArray(o.regimes)) a.regimes = o.regimes;
    if (Array.isArray(o.qualite)) a.qualite = o.qualite;
    if (o.agrement) a.agrementNo = o.agrement;
    a._edited = true;
  }
  function catOf(m) {
    m = m.toLowerCase();
    if (m.includes("boulang")) return "bread";
    if (m.includes("pâtiss") || m.includes("biscuit") || m.includes("macaron") || m.includes("past")) return "pastry";
    if (m.includes("chocolat") || m.includes("nougat")) return "chocolate";
    if (m.includes("bouch") || m.includes("salaison") || m.includes("rôtiss") || m.includes("volail") || m.includes("charcut")) return "meat";
    if (m.includes("fromag") || m.includes("affineur") || m.includes("crémier")) return "cheese";
    if (m.includes("poisson") || m.includes("fumaison")) return "fish";
    if (m.includes("primeur") || m.includes("spiruline") || m.includes("safran") || m.includes("tofu") || m.includes("végétal")) return "veg";
    if (m.includes("chef") || m.includes("traiteur")) return "chef";
    if (m.includes("torréf")) return "coffee";
    if (m.includes("brasseur") || m.includes("fermentée")) return "beer";
    if (m.includes("apicult")) return "honey";
    if (m.includes("confitur")) return "jam";
    if (m.includes("huile")) return "oil";
    if (m.includes("glacier")) return "icecream";
    if (m.includes("caviste") || m.includes("distillateur") || m.includes("cidrier")) return "wine";
    return "market";
  }

  // --- Enrichissement déterministe (coordonnées, horaires, avis — données fictives) ---
  const AVIS_POOL = ["Produits d'une fraîcheur remarquable, accueil chaleureux.", "Qualité constante au fil des visites, je recommande.", "Un vrai savoir-faire, adresse à garder précieusement.", "Rapport qualité-prix excellent pour de l'artisanal.", "Commande sur-mesure parfaitement réalisée.", "Des produits authentiques, on sent le travail.", "Service soigné et conseils avisés.", "La régularité est au rendez-vous, bravo."];
  const AUTHORS = ["Camille L.", "Thomas R.", "Sophie M.", "Karim B.", "Élodie P.", "Lucas D.", "Nadia K.", "Hugo T.", "Marine V.", "Antoine G."];
  const RUES = ["rue des Halles", "place du Marché", "rue de la République", "avenue des Tilleuls", "rue du Vieux-Four", "cours Gambetta", "rue Saint-Michel", "quai des Artisans"];
  const HORAIRES = ["Mar–Sam : 8h–13h, 15h–19h", "Lun–Sam : 9h–19h", "Mar–Dim : 7h30–13h", "Mer–Dim : 10h–19h"];
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
  function miniSlug(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  const pad2 = (n) => String(n % 100).padStart(2, "0");
  const EFF = { "NN": "", "00": "0 salarié", "01": "1–2 salariés", "02": "3–5 salariés", "03": "6–9 salariés", "11": "10–19 salariés", "12": "20–49 salariés", "21": "50–99 salariés", "22": "100–199 salariés", "31": "200–249 salariés", "32": "250–499 salariés" };
  const effLabel = (c) => EFF[c] != null ? EFF[c] : "";
  function enrich(a) {
    const h = hash(a.nom + (a.siren || ""));
    a.cat = catOf(a.metier);
    a.photo = a.photo || ""; a.thumb = a.thumb || ""; // vraies photos seulement (voir chargerPhotos)
    if (a.real) {
      a.effEtiq = effLabel(a.effectif);
      a.specialite = a.specialite || (a.metier + (a.ville ? " · " + a.ville : ""));
      a.description = `${a.nom} — ${a.metier.toLowerCase()}${a.ville ? (" à " + a.ville) : ""}. Entreprise vérifiée (SIREN ${a.siren})${a.bio ? ", certifiée Bio (Agence Bio)" : ""}${a.date_creation ? (", créée en " + String(a.date_creation).slice(0, 4)) : ""}.`;
      a.tel = a.tel || ""; a.email = a.email || ""; a.site = a.site || ""; a.horaires = a.horaires || "";
      a.reviews = [];
      return;
    }
    a.tel = `0${1 + (h % 5)} ${pad2(h)} ${pad2(h >> 3)} ${pad2(h >> 6)} ${pad2(h >> 9)}`;
    a.cp = String(1000 + (h % 95000)).padStart(5, "0");
    a.adresse = `${1 + (h % 78)} ${RUES[h % RUES.length]}, ${a.cp} ${a.ville}`;
    a.site = `www.${miniSlug(a.nom)}.fr`;
    a.email = `contact@${miniSlug(a.nom)}.fr`;
    a.instagram = `@${miniSlug(a.nom).replace(/-/g, "")}`;
    a.horaires = HORAIRES[h % HORAIRES.length];
    a.description = `${a.nom} — ${a.metier.toLowerCase()} à ${a.ville} (${a.region}). ${a.specialite}. Artisan ${a.agrement ? "au statut vérifié" : "en cours de vérification"}, ${(a.labels[0] || "savoir-faire maison").toLowerCase()}.`;
    const n = 2 + (h % 2);
    a.reviews = [];
    for (let i = 0; i < n; i++) {
      const hi = hash(a.nom + i);
      const note = Math.min(5, Math.max(3.5, Math.round((a.note + ((hi % 3) - 1) * 0.5) * 2) / 2));
      a.reviews.push({ auteur: AUTHORS[hi % AUTHORS.length], note, texte: AVIS_POOL[hi % AVIS_POOL.length] });
    }
  }
  function ensureEnriched(a) { if (!a._enr) { enrich(a); applyOverride(a); a._enr = true; } return a; }

  // --- Génération d'un grand annuaire (données de démonstration) ---
  const CITIES = [
    ["Beauvais", "Hauts-de-France"], ["Creil", "Hauts-de-France"], ["Compiègne", "Hauts-de-France"], ["Clermont", "Hauts-de-France"], ["Lille", "Hauts-de-France"], ["Senlis", "Hauts-de-France"], ["Dunkerque", "Hauts-de-France"], ["Amiens", "Hauts-de-France"], ["Arras", "Hauts-de-France"],
    ["Paris", "Île-de-France"], ["Versailles", "Île-de-France"],
    ["Lyon", "Auvergne-Rhône-Alpes"], ["Grenoble", "Auvergne-Rhône-Alpes"], ["Montélimar", "Auvergne-Rhône-Alpes"], ["Clermont-Ferrand", "Auvergne-Rhône-Alpes"], ["Annecy", "Auvergne-Rhône-Alpes"], ["Saint-Étienne", "Auvergne-Rhône-Alpes"], ["Chambéry", "Auvergne-Rhône-Alpes"], ["Valence", "Auvergne-Rhône-Alpes"],
    ["Bordeaux", "Nouvelle-Aquitaine"], ["Cognac", "Nouvelle-Aquitaine"], ["Bayonne", "Nouvelle-Aquitaine"], ["Pau", "Nouvelle-Aquitaine"], ["Limoges", "Nouvelle-Aquitaine"], ["La Rochelle", "Nouvelle-Aquitaine"], ["Poitiers", "Nouvelle-Aquitaine"], ["Niort", "Nouvelle-Aquitaine"],
    ["Marseille", "Provence-Alpes-Côte d'Azur"], ["Nice", "Provence-Alpes-Côte d'Azur"], ["Avignon", "Provence-Alpes-Côte d'Azur"], ["Aix-en-Provence", "Provence-Alpes-Côte d'Azur"],
    ["Rennes", "Bretagne"], ["Lorient", "Bretagne"], ["Quimper", "Bretagne"], ["Brest", "Bretagne"], ["Vannes", "Bretagne"], ["Saint-Malo", "Bretagne"],
    ["Strasbourg", "Grand Est"], ["Reims", "Grand Est"], ["Colmar", "Grand Est"], ["Metz", "Grand Est"], ["Nancy", "Grand Est"], ["Mulhouse", "Grand Est"], ["Épernay", "Grand Est"], ["Troyes", "Grand Est"],
    ["Toulouse", "Occitanie"], ["Montpellier", "Occitanie"], ["Perpignan", "Occitanie"], ["Nîmes", "Occitanie"], ["Albi", "Occitanie"], ["Béziers", "Occitanie"], ["Tarbes", "Occitanie"],
    ["Nantes", "Pays de la Loire"], ["Angers", "Pays de la Loire"], ["Le Mans", "Pays de la Loire"],
    ["Dijon", "Bourgogne-Franche-Comté"], ["Besançon", "Bourgogne-Franche-Comté"],
    ["Tours", "Centre-Val de Loire"], ["Orléans", "Centre-Val de Loire"], ["Chartres", "Centre-Val de Loire"], ["Bourges", "Centre-Val de Loire"],
    ["Lisieux", "Normandie"], ["Le Havre", "Normandie"], ["Caen", "Normandie"]
  ];
  const SURNAMES = ["Martin", "Bernard", "Dubois", "Durand", "Petit", "Garnier", "Faure", "Rousseau", "Girard", "Lefèvre", "Moreau", "Lambert", "Fontaine", "Rolland", "Chevalier", "Gauthier", "Perrin", "Morin", "Nicolas", "Henry", "Roussel", "Mathieu", "Clément", "Gaillard", "Dumas", "Marchand", "Noël", "Lemaire", "Renaud", "Bertrand", "Colin", "Vidal", "Caron", "Picard", "Fabre", "Aubert", "Leroy", "Masson", "Benoît", "Giraud"];
  const PREFIX = {
    bread: ["Boulangerie", "Le Fournil", "La Mie", "Au Bon Pain"], pastry: ["Pâtisserie", "La Gourmandise", "Au Péché Mignon", "Sucré"],
    chocolate: ["Chocolaterie", "La Fève", "Cacao & Co"], meat: ["Boucherie", "Aux Bons Morceaux", "La Table du Boucher"],
    cheese: ["Fromagerie", "La Cave à Fromages", "Au Bon Lait"], fish: ["Poissonnerie", "La Marée", "Pleine Mer"],
    veg: ["Primeur", "Le Panier", "Au Jardin"], chef: ["Les Petits Plats de", "La Table de", "Chez"],
    coffee: ["Brûlerie", "Torréfaction", "Comptoir du Café"], beer: ["Brasserie", "La Houblonnière", "Micro-Brasserie"],
    honey: ["Rucher", "Miellerie", "Les Abeilles de"], jam: ["Confiturerie", "Les Confitures de", "Le Verger de"],
    oil: ["Moulin", "Huilerie"], icecream: ["Glacier", "Les Glaces de", "Artisan Glacier"],
    wine: ["Cave", "Le Chai", "Caves"], market: ["Épicerie Fine", "Le Comptoir", "La Maison"]
  };
  const METIERS = [
    { m: "Boulanger-pâtissier", cat: "bread", spec: "Pains, baguettes de tradition et viennoiseries" },
    { m: "Pâtissier-chocolatier", cat: "pastry", spec: "Entremets, tartes et gâteaux maison" },
    { m: "Chocolatier-confiseur", cat: "chocolate", spec: "Chocolats, bonbons et confiseries" },
    { m: "Boucher-charcutier", cat: "meat", spec: "Viandes, charcuterie et plats préparés" },
    { m: "Fromager", cat: "cheese", spec: "Fromages affinés et produits laitiers fermiers" },
    { m: "Poissonnier", cat: "fish", spec: "Poissons et fruits de mer frais" },
    { m: "Primeur", cat: "veg", spec: "Fruits et légumes de saison, circuit court" },
    { m: "Chef à domicile", cat: "chef", spec: "Menus sur-mesure et prestations à domicile" },
    { m: "Torréfacteur", cat: "coffee", spec: "Cafés de spécialité torréfiés sur place" },
    { m: "Brasseur artisanal", cat: "beer", spec: "Bières artisanales brassées sur place" },
    { m: "Apiculteur-transformateur", cat: "honey", spec: "Miels, pains d'épices et produits de la ruche" },
    { m: "Confiturier", cat: "jam", spec: "Confitures et pâtes de fruits artisanales" },
    { m: "Moulin à huile", cat: "oil", spec: "Huiles pressées à froid" },
    { m: "Glacier artisanal", cat: "icecream", spec: "Glaces et sorbets maison" },
    { m: "Caviste", cat: "wine", spec: "Vins de vignerons et spiritueux" },
    { m: "Épicerie fine artisanale", cat: "market", spec: "Produits fermiers et épicerie en circuit court" }
  ];
  const LAB = ["Bio", "Label Rouge", "AOP", "Fait maison", "Local", "Fermier", "Circuit court", "Tradition française", "Artisanal"];
  const OCC = ["Au quotidien", "Événementiel", "À domicile", "Cadeau"];
  function rnd(seed) { let t = (seed + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const pick = (arr, r) => arr[Math.floor(r * arr.length) % arr.length];
  function gen(i) {
    const r = (k) => rnd(i * 101 + k);
    const met = pick(METIERS, r(1)), city = pick(CITIES, r(2)), pfx = pick(PREFIX[met.cat] || ["La Maison"], r(3));
    const nom = r(4) < 0.5 ? `${pfx} ${pick(SURNAMES, r(5))}` : `${pfx} de ${city[0]}`;
    const regimes = []; for (let k = 0; k < 1 + Math.floor(r(6) * 3); k++) { const g = pick(REGIMES, r(7 + k)); if (!regimes.includes(g)) regimes.push(g); }
    const services = []; for (let k = 0; k < 1 + Math.floor(r(11) * 3); k++) { const s = pick(SERVICES, r(12 + k)); if (!services.includes(s)) services.push(s); }
    const labels = [pick(LAB, r(16))]; if (r(17) < 0.4) { const l2 = pick(LAB, r(18)); if (!labels.includes(l2)) labels.push(l2); }
    return { id: 0, nom, metier: met.m, ville: city[0], region: city[1], labels, regimes, services, occasions: [pick(OCC, r(19))], agrement: r(20) < 0.85, score: 60 + Math.floor(r(21) * 40), note: Math.round((3.6 + r(22) * 1.4) * 10) / 10, avis: 3 + Math.floor(r(23) * 400), dist: Math.floor(r(24) * 12), specialite: met.spec };
  }
  // La démo ci-dessus ne sert que de secours ; les VRAIES entreprises sont chargées depuis l'API.
  ARTISANS.forEach((a, idx) => { a.id = idx; });
  const byId = (id) => LOADED[id] || ARTISANS.find((x) => x.id === id);
  function mapReal(r) {
    return {
      id: Number(r.siren), real: true, siren: r.siren, naf: r.naf,
      nom: r.nom || "Établissement", metier: r.metier || "Artisan",
      ville: r.ville || "", region: r.region || "", adresse: r.adresse || "",
      cp: r.cp || "", departement: r.departement || "",
      lat: r.lat, lon: r.lon, effectif: r.effectif || "", bio: !!r.bio, date_creation: r.date_creation || "",
      labels: (r.bio ? ["Bio (Agence Bio)"] : []).concat(["SIREN vérifié"]),
      regimes: [], services: [], occasions: [],
      agrement: false, score: null, note: null, avis: 0, dist: 0, specialite: ""
    };
  }
  // --- Mode serveur (recherche/pagination cote serveur, scalable a toute la France) ---
  // Chiffres ronds pour les textes de présentation (les quantités évoluent) : 56 878 → « plus de 50 000 ».
  const arrondi = (n) => { if (n < 10) return "quelques"; const p = Math.pow(10, Math.floor(Math.log10(n))); return "plus de " + (Math.floor(n / p) * p).toLocaleString("fr-FR"); };
  let serverMode = false;
  let FACET_METIERS = [];
  const SRV = { total: 0, rows: [], page: 0, loading: false, done: false };
  const LOADED = {};
  function fillSelectArr(sel, arr) {
    const el = document.querySelector(sel); if (!el) return;
    while (el.options.length > 1) el.remove(1);
    arr.forEach((v) => { const o = document.createElement("option"); o.value = v; o.textContent = v; el.appendChild(o); });
  }
  function buildQuery() {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.metier) p.set("metier", state.metier);
    if (state.region) p.set("region", state.region);
    if (state.near) p.set("near", state.near);
    if (state.dep) p.set("dep", state.dep);
    return p.toString();
  }
  async function loadRealServer() {
    let f;
    try { f = await fetch("/api/facets").then((r) => r.json()); } catch (e) { return; }
    if (!f || !f.ok || !f.total) return; // garde la demo de secours
    serverMode = true;
    document.body.classList.add("server-mode");
    FACET_METIERS = f.metiers || [];
    fillSelectArr("#f-metier", f.metiers); fillSelectArr("#q-metier", f.metiers); fillSelectArr("#f-region", f.regions);
    const fs = document.querySelector("#f-sort");
    if (fs) fs.innerHTML = '<option value="pertinence">Ordre : nom (A → Z)</option><option value="distance">Ordre : distance (autour de moi)</option>';
    const sub = document.querySelector("#annuaireSub");
    if (sub) sub.textContent = `${arrondi(f.total)} entreprises réelles des métiers de bouche, issues du répertoire SIRENE (INSEE). Filtrez par métier, région ou ville, puis demandez un rendez-vous.`;
    await fetchPage(true);
  }
  async function fetchPage(reset) {
    if (SRV.loading) return;
    if (reset) { SRV.page = 0; SRV.rows = []; SRV.done = false; }
    if (SRV.done) return;
    SRV.loading = true; SRV.page++;
    if (reset) { grid.style.opacity = ".5"; const rc = document.querySelector("#resCount"); if (rc) rc.textContent = "Recherche…"; }
    try {
      const d = await fetch(`/api/artisans?${buildQuery()}&per_page=24&page=${SRV.page}`).then((r) => r.json());
      const items = ((d && d.items) || []).map(mapReal);
      items.forEach((a) => { LOADED[a.id] = a; });
      SRV.total = (d && d.total) || 0;
      SRV.rows = SRV.rows.concat(items);
      if (!items.length || SRV.rows.length >= SRV.total) SRV.done = true;
    } catch (e) { SRV.page--; }
    SRV.loading = false;
    renderServer();
    if (reset) fetchMarkers();
  }
  function distKm(a) {
    if (!state.near || !a.lat || !a.lon) return null;
    const p = state.near.split(",").map(Number), la = p[0], lo = p[1];
    const dx = (a.lon - lo) * Math.cos((la + a.lat) / 2 * Math.PI / 180), dy = (a.lat - la);
    return Math.round(Math.sqrt(dx * dx + dy * dy) * 111);
  }
  function renderServer() {
    grid.style.opacity = "";
    const total = SRV.total, rows = SRV.rows;
    const base = total.toLocaleString("fr-FR") + (total > 1 ? " entreprises vérifiées (SIREN)" : " entreprise vérifiée (SIREN)") + (state.dep ? " · territoire pilote : Oise" : "");
    const rc = document.querySelector("#resCount"); if (rc) rc.textContent = total > rows.length ? `${base} · ${rows.length} affichés` : base;
    grid.innerHTML = rows.length ? rows.map((a) => cardHTML(ensureEnriched(a))).join("") : `<p class="noresult">Aucun résultat pour ces critères.</p>`;
    chargerPhotos(rows);
    const lm = document.querySelector("#loadMore"); if (lm) lm.style.display = SRV.done ? "none" : "inline-flex";
  }
  async function fetchMarkers() {
    try {
      const d = await fetch(`/api/artisans?${buildQuery()}&per_page=300&page=1`).then((r) => r.json());
      const items = ((d && d.items) || []).map(mapReal);
      items.forEach((a) => { if (!LOADED[a.id]) LOADED[a.id] = a; });
      updateMap(items);
      const note = document.querySelector("#mapNote");
      if (note) note.textContent = (SRV.total > items.length) ? `Carte : ${items.length} résultats affichés (sur ${SRV.total}). Affinez les filtres pour cibler une zone.` : "";
    } catch (e) { /* ignore */ }
  }
  async function fetchOne(id) {
    try { const d = await fetch(`/api/artisan?siren=${String(id).padStart(9, "0")}`).then((r) => r.json()); if (d && d.found) { const a = mapReal(d.item); LOADED[a.id] = a; return a; } } catch (e) { /* ignore */ }
    return null;
  }

  const $ = (s, el) => (el || document).querySelector(s);
  const grid = $("#artisanGrid");

  const PAGE = 24;
  const state = { q: "", metier: "", region: "", dep: "", occasion: "", sort: "pertinence", near: "", regimes: new Set(), services: new Set(), shown: PAGE };

  // --- Remplissage dynamique des sélecteurs & facettes ---
  function uniqSorted(key) { return [...new Set(ARTISANS.map((a) => a[key]))].sort((a, b) => a.localeCompare(b, "fr")); }
  function fillSelect(sel, values) { values.forEach((v) => { const o = document.createElement("option"); o.value = v; o.textContent = v; sel.appendChild(o); }); }
  function refreshSelects() {
    [["#f-metier", "metier"], ["#f-region", "region"], ["#q-metier", "metier"]].forEach(([sel, key]) => {
      const el = $(sel); if (!el) return;
      while (el.options.length > 1) el.remove(1);
      fillSelect(el, uniqSorted(key));
    });
  }
  refreshSelects();

  function buildFacet(containerId, vocab, set) {
    const c = $("#" + containerId);
    vocab.forEach((v) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "fchip"; b.setAttribute("aria-pressed", "false"); b.textContent = v; b.dataset.value = v;
      b.addEventListener("click", () => {
        if (set.has(v)) { set.delete(v); b.classList.remove("is-on"); }
        else { set.add(v); b.classList.add("is-on"); }
        b.setAttribute("aria-pressed", String(set.has(v)));
        rerender();
      });
      c.appendChild(b);
    });
  }
  buildFacet("facet-regime", REGIMES, state.regimes);
  buildFacet("facet-service", SERVICES, state.services);

  // --- Filtrage ---
  function match(a) {
    if (state.metier && a.metier !== state.metier) return false;
    if (state.region && a.region !== state.region) return false;
    if (state.occasion) {
      const pool = [...(a.occasions || []), ...(a.services || [])];
      if (!pool.includes(state.occasion)) return false;
    }
    for (const r of state.regimes) if (!a.regimes.includes(r)) return false;
    for (const s of state.services) if (!a.services.includes(s)) return false;
    if (state.q) {
      const hay = (a.nom + " " + a.specialite + " " + a.ville + " " + a.metier + " " + a.region).toLowerCase();
      if (!hay.includes(state.q.toLowerCase())) return false;
    }
    return true;
  }
  function sortList(list) {
    const by = state.sort;
    const s = list.slice();
    if (by === "score") s.sort((a, b) => b.score - a.score);
    else if (by === "note") s.sort((a, b) => b.note - a.note || b.avis - a.avis);
    else if (by === "nouveaux") s.sort((a, b) => a.avis - b.avis); // petits acteurs d'abord
    else if (by === "distance") s.sort((a, b) => a.dist - b.dist);
    return s;
  }

  // --- Carte (Leaflet) ---
  let map = null, markersLayer = null;
  function creerCarte(id, centre, zoom) {
    const m = L.map(id, { scrollWheelZoom: false, zoomControl: false }).setView(centre, zoom);
    L.control.zoom({ zoomInTitle: "Zoomer", zoomOutTitle: "Dézoomer" }).addTo(m);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap", maxZoom: 18 }).addTo(m);
    return m;
  }
  function initMap() {
    if (typeof L === "undefined" || !document.getElementById("map")) return; // CDN indispo → pas de carte
    map = creerCarte("map", [46.6, 2.3], 5);
    markersLayer = L.layerGroup().addTo(map);
  }
  function popupHTML(a) {
    return `<b>${esc(a.nom)}</b><div class="map-pop__job">${esc(a.metier)} · ${esc(a.ville)}</div>
      <div class="map-pop__btns">
        <button class="map-pop__rdv" onclick="TD.openRdv(${a.id})">📅 RDV</button>
        <button class="map-pop__prof" onclick="TD.goArtisan(${a.id})">Profil</button>
      </div>`;
  }
  function updateMap(list) {
    if (!map || !markersLayer) return;
    markersLayer.clearLayers();
    const MAXM = 300;
    const show = list.slice(0, MAXM);
    const seen = {};
    show.forEach((a) => {
      const c = (a.lat && a.lon) ? [a.lat, a.lon] : CITY_COORDS[a.ville]; if (!c) return;
      const k = (seen[a.ville] = (seen[a.ville] || 0) + 1);
      const off = (a.lat && a.lon) ? 0 : ((k - 1) % 8) * 0.02;
      // Hors tabulation et sans nom : jusqu'à 300 repères, la liste sous la carte donne les mêmes fiches au clavier.
      L.marker([c[0] + off, c[1] + off], { keyboard: false, alt: "" }).bindPopup(popupHTML(a)).addTo(markersLayer);
    });
    const pts = []; markersLayer.eachLayer((m) => pts.push(m.getLatLng()));
    if (pts.length) map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 13 });
    const note = $("#mapNote");
    if (note) note.textContent = list.length > MAXM ? `Carte : ${MAXM} premiers résultats affichés (sur ${list.length}). Affinez les filtres pour cibler une zone.` : "";
  }

  // --- Rendu ---
  function stars(n) { const full = Math.round(n); return "★".repeat(full) + "☆".repeat(5 - full); }
  function cardHTML(a) {
    ensureEnriched(a);
    const labels = a.labels.filter((l) => !(a.real && l === "SIREN vérifié")).map((l) => `<span class="tag">${esc(l)}</span>`).join("") + (a._edited ? `<span class="tag tag--pro">Fiche complétée par l'établissement</span>` : "");
    const regimes = a.regimes.map((r) => `<span class="tag tag--diet">${esc(r)}</span>`).join("");
    const badge = a.real
      ? `<span class="badge badge--ok" title="Entreprise vérifiée (SIREN actif)">✓ Vérifiée</span>`
      : (a.agrement
        ? `<span class="badge badge--ok" title="Agrément sanitaire vérifié">✓ Vérifié</span>`
        : `<span class="badge badge--wait" title="Vérification en cours">Vérif. en cours</span>`);
    const dist = a.dist === 0 ? "à domicile" : a.dist + " km";
    const petit = (!a.real && a.avis < 25) ? `<span class="seedling" title="Petit artisan à soutenir">🌱 À soutenir</span>` : "";
    const rateHTML = a.note ? `<b>${stars(a.note)}</b> ${a.note.toFixed(1)} · ${a.avis} avis` : `<span class="muted">Avis à venir</span>`;
    const km = a.real ? distKm(a) : null;
    const locHTML = a.real ? (km != null ? `📍 ${km} km` : `📍 ${a.ville}`) : `📍 ${dist}`;
    const line2L = a.real ? `${a.bio ? "🌱 Bio · " : ""}SIREN vérifié${a.effEtiq ? " · " + a.effEtiq : ""}` : `Score Terroir <b>${a.score}/100</b>`;
    const line2R = a.real ? `Dépt ${a.departement}` : a.services.slice(0, 2).join(" · ");
    return `<article class="a-card">
      <div class="a-card__photo" data-photo="${esc(a.siren || "")}" onclick="TD.goArtisan(${a.id})">${vignetteCarte(a)}</div>
      <div class="a-card__top">
        <div><h3 class="a-card__name">${esc(a.nom)} ${petit}</h3><div class="a-card__job">${esc(a.metier)} · ${esc(a.ville)}${a.region ? " (" + esc(a.region) + ")" : ""}</div></div>
        ${badge}
      </div>
      ${a.real && a.specialite === a.metier + (a.ville ? " · " + a.ville : "") ? "" : `<p class="a-card__spec">${esc(a.specialite)}</p>`}
      <div class="a-card__labels">${labels}${regimes}</div>
      ${a.real ? `<div class="a-card__meta">
        <span>${[a.effEtiq, a.date_creation ? "depuis " + String(a.date_creation).slice(0, 4) : ""].filter(Boolean).join(" · ") || "Dépt " + esc(a.departement)}</span>
        <span>${locHTML}</span>
      </div>` : `<div class="a-card__meta">
        <span class="a-card__rate">${rateHTML}</span>
        <span>${locHTML}</span>
      </div>
      <div class="a-card__meta">
        <span class="a-card__score">${line2L}</span>
        <span class="a-card__svc">${esc(line2R)}</span>
      </div>`}
      <div class="a-card__actions">
        <button class="btn" aria-label="Rendez-vous avec ${esc(a.nom)}" onclick="TD.openRdv(${a.id})">📅 Rendez-vous</button>
        <button class="btn btn--ghost" data-profil="${a.id}" aria-label="Profil de ${esc(a.nom)}" onclick="TD.goArtisan(${a.id})">Profil</button>
      </div>
    </article>`;
  }
  let lastList = [];
  function render() {
    if (serverMode) { renderServer(); return; }
    const list = sortList(ARTISANS.filter(match));
    lastList = list;
    const total = list.length;
    const slice = list.slice(0, state.shown);
    const base = total + (total > 1 ? " artisans vérifiés" : " artisan vérifié");
    $("#resCount").textContent = total > slice.length ? `${base} · ${slice.length} affichés` : base;
    grid.innerHTML = slice.length
      ? slice.map(cardHTML).join("")
      : `<p class="noresult">Aucun artisan ne correspond à ces critères (démonstration). Essayez d'élargir la recherche.</p>`;
    const lm = $("#loadMore");
    if (lm) lm.style.display = state.shown < total ? "inline-flex" : "none";
    updateMap(list);
  }
  function rerender() { if (serverMode) { fetchPage(true); return; } state.shown = PAGE; render(); }
  function loadMore() { if (serverMode) { fetchPage(false); return; } state.shown += PAGE; render(); }

  // --- Événements filtres ---
  let searchTimer = null;
  $("#f-search").addEventListener("input", (e) => { state.q = e.target.value; clearTimeout(searchTimer); searchTimer = setTimeout(rerender, 300); });
  $("#f-metier").addEventListener("change", (e) => { state.metier = e.target.value; rerender(); });
  $("#f-region").addEventListener("change", (e) => { state.region = e.target.value; rerender(); });
  $("#f-occasion").addEventListener("change", (e) => { state.occasion = e.target.value; rerender(); });
  $("#f-sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    if (serverMode) { // le serveur classe par nom, ou par distance quand « Autour de moi » est actif
      if (state.sort === "distance" && !state.near) { near(); return; }
      if (state.sort !== "distance" && state.near) { near(); return; }
    }
    rerender();
  });
  $("#f-reset").addEventListener("click", () => {
    state.q = ""; state.metier = ""; state.region = ""; state.dep = ""; state.occasion = ""; state.sort = "pertinence";
    const pb = $("#f-pilote"); if (pb) { pb.classList.remove("is-active"); pb.setAttribute("aria-pressed", "false"); }
    state.regimes.clear(); state.services.clear();
    $("#f-search").value = ""; $("#f-metier").value = ""; $("#f-region").value = ""; $("#f-occasion").value = ""; $("#f-sort").value = "pertinence";
    document.querySelectorAll(".fchip.is-on").forEach((c) => { c.classList.remove("is-on"); c.setAttribute("aria-pressed", "false"); });
    rerender();
  });

  // --- Modale ---
  const modal = $("#modal"), mTitle = $("#modalTitle"), mBody = $("#modalBody");
  let focusAvant = null; // élément à refocaliser à la fermeture de la modale
  function open(title, html) {
    if (!modal.classList.contains("is-open")) focusAvant = document.activeElement;
    mTitle.textContent = title; mBody.innerHTML = html; modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false");
    const f = mBody.querySelector("input, select, textarea") || mTitle; setTimeout(() => f.focus(), 30); // sans champ : le titre, pour lire le texte depuis le début
  }
  // Remplace le formulaire par son résultat et y place le focus (sinon il est perdu et rien n'est annoncé).
  function resultat(html) { mBody.innerHTML = html; const m = mBody.querySelector(".modal__ok"); m.tabIndex = -1; m.focus(); }
  function closeModal() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true");
    if (focusAvant && document.contains(focusAvant)) focusAvant.focus();
    focusAvant = null;
  }
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("is-open")) return;
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key !== "Tab") return;
    // Piège du focus : Tab et Maj+Tab restent dans la modale ouverte
    const f = [...modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const premier = f[0], dernier = f[f.length - 1];
    const dedans = modal.contains(document.activeElement);
    if (e.shiftKey && (!dedans || document.activeElement === premier)) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && (!dedans || document.activeElement === dernier)) { e.preventDefault(); premier.focus(); }
  });

  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const dateFr = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso || "—"); };
  const CONSENT = `<div class="consent"><input type="checkbox" id="consent" name="consent" required><span><label for="consent">J'accepte que ces informations soient utilisées pour traiter ma demande et transmises à l'établissement concerné.</label> <a href="#confidentialite" onclick="TD.openPrivacy();return false;">En savoir plus</a></span></div>`;
  const opts = (arr, empty) => (empty ? `<option value="">${empty}</option>` : "") + arr.map((v) => `<option>${esc(v)}</option>`).join("");

  // Composer une commande à partir des produits de la vitrine (aucun paiement : le total est indicatif).
  const euroFr = (n) => Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  function produitsCommande(a) {
    const V = VITRINE_FICHE && a && VITRINE_FICHE.siren === a.siren ? VITRINE_FICHE.v : null;
    return V && V.commandes !== false ? (V.produits || []).filter((p) => p.nom).slice(0, 30) : [];
  }
  function panier(a) {
    const ps = produitsCommande(a); if (!ps.length) return "";
    return `<div class="field"><p class="label-like"><b>Composer ma commande</b> (facultatif)</p><ul class="panier">${ps.map((p, i) => `<li><span>${esc(p.nom)}${p.prix != null ? ` <small class="muted">${euroFr(p.prix)}${p.unite ? " / " + esc(p.unite) : ""}</small>` : ""}</span><input type="number" min="0" max="99" step="1" value="0" data-qte="${i}" aria-label="Quantité : ${esc(p.nom)}"></li>`).join("")}</ul><p class="panier__total" id="panierTotal" aria-live="polite"></p></div>`;
  }
  function lignesPanier(a) {
    const ps = produitsCommande(a), out = []; let total = 0, complet = true;
    document.querySelectorAll("#modalBody [data-qte]").forEach((el) => {
      const q = Math.max(0, Math.min(99, parseInt(el.value, 10) || 0)), p = ps[Number(el.dataset.qte)];
      if (!q || !p) return;
      if (p.prix != null) total += q * p.prix; else complet = false;
      out.push(`- ${q} × ${p.nom}${p.prix != null ? " (" + euroFr(p.prix) + (p.unite ? " / " + p.unite : "") + ")" : ""}`);
    });
    return { out, total, complet };
  }
  document.addEventListener("input", (e) => {
    if (!e.target.matches || !e.target.matches("#modalBody [data-qte]")) return;
    const id = Number((document.querySelector("#modalBody form") || {}).dataset && document.querySelector("#modalBody form").dataset.artisan);
    const r = lignesPanier(byId(id)), el = document.getElementById("panierTotal");
    if (el) el.textContent = r.out.length ? `${r.out.length} produit(s) · total indicatif ${euroFr(r.total)}${r.complet ? "" : " (+ produits sur demande)"} — réglé chez l'artisan` : "";
  });

  // Demande de rendez-vous (besoin + créneau) adressée à UN établissement identifié.
  function openRdv(id, typeChoisi) {
    const a = byId(id);
    if (!a) { goAnnuaire(); return; }
    open("Demander un rendez-vous", `
      <p class="modal__note">Avec <strong>${esc(a.nom)}</strong> — ${esc(a.metier)}${a.ville ? " · " + esc(a.ville) : ""}${a.siren ? ` · SIREN ${esc(a.siren)}` : ""}.</p>
      ${VITRINE_FICHE && VITRINE_FICHE.siren === a.siren && VITRINE_FICHE.v.fermeture ? `<p class="ferme">🚧 Fermeture exceptionnelle du ${esc(dateFr(VITRINE_FICHE.v.fermeture.du))} au ${esc(dateFr(VITRINE_FICHE.v.fermeture.au))} : choisissez une date en dehors de cette période.</p>` : ""}
      ${a.disponibilites ? `<p class="modal__note">🕑 Disponibilités indiquées : <b>${esc(a.disponibilites)}</b></p>` : ""}
      <form onsubmit="return TD.sendForm(event,'rdv',${a.id})" data-artisan="${a.id}">
        <div class="field"><label for="rdv-type">Objet de la demande</label><select id="rdv-type" name="type" required>${TYPES_RDV.map((v) => `<option${typeChoisi === "devis" && v.indexOf("Demande de devis") === 0 ? " selected" : ""}>${esc(v)}</option>`).join("")}</select></div>
        <div class="field-row">
          <div class="field"><label for="rdv-date">Date souhaitée</label><input id="rdv-date" name="date" type="date" min="${today()}" required></div>
          <div class="field"><label for="rdv-creneau">Créneau</label><select id="rdv-creneau" name="creneau">${opts(CRENEAUX)}</select></div>
        </div>
        <div class="field"><label for="rdv-regime">Régime / allergie à signaler</label><select id="rdv-regime" name="regime"><option value="">Aucun</option>${opts(REGIMES.filter((r) => r !== "Bio").concat(["Allergie (précisée dans le besoin)"]))}</select></div>
        ${panier(a)}
        <div class="field"><label for="rdv-besoin">Votre besoin</label><textarea id="rdv-besoin" name="besoin" rows="3" minlength="10" required placeholder="Ex. : entremets pour 12 personnes, sans gluten, à retirer samedi matin."></textarea></div>
        <div class="field-row">
          <div class="field"><label for="rdv-email">Votre email</label><input id="rdv-email" name="email" type="email" autocomplete="email" placeholder="vous@exemple.fr" value="${esc((MOI && MOI.connecte && MOI.utilisateur.email) || "")}" required></div>
          <div class="field"><label for="rdv-tel">Téléphone (facultatif)</label><input id="rdv-tel" name="tel" type="tel" autocomplete="tel" placeholder="06 12 34 56 78"></div>
        </div>
        ${CONSENT}
        <button class="btn" type="submit">Envoyer la demande</button>
        <p class="modal__note">Votre demande est transmise à l'établissement (directement s'il a activé son espace, sinon par l'équipe Providelly). Vous recevez un <b>code de suivi</b> pour connaître sa réponse${MOI && MOI.connecte ? " ; elle apparaît aussi dans votre compte" : ' — ou <a href="/connexion.html">connectez-vous</a> pour la retrouver dans votre compte'}.</p>
      </form>`);
  }
  function openClaim() {
    const metiers = (FACET_METIERS.length ? FACET_METIERS : [...new Set(ARTISANS.map((a) => a.metier))].sort());
    open("Inscrire mon établissement", `
      <p class="modal__note">Rejoignez l'annuaire vérifié de Providelly. Nous rapprochons votre demande du répertoire SIRENE avant publication.</p>
      <form onsubmit="return TD.sendForm(event,'inscription',null)">
        <div class="field"><label for="ins-nom">Nom de l'établissement</label><input id="ins-nom" name="etablissement" required></div>
        <div class="field-row">
          <div class="field"><label for="ins-siren">SIREN (9 chiffres)</label><input id="ins-siren" name="siren" inputmode="numeric" pattern="[0-9 ]{9,11}" placeholder="123 456 789"></div>
          <div class="field"><label for="ins-metier">Métier</label><select id="ins-metier" name="metier">${opts(metiers)}</select></div>
        </div>
        <div class="field"><label for="ins-agr">N° d'agrément sanitaire (si applicable)</label><input id="ins-agr" name="agrement" placeholder="FR 60 000 000 CE"></div>
        <div class="field"><label for="ins-email">Email professionnel</label><input id="ins-email" name="email" type="email" autocomplete="email" required></div>
        ${CONSENT}
        <button class="btn" type="submit">Demander mon référencement</button>
      </form>`);
  }
  // Suivi d'une demande par son code (sans compte)
  function openSuivi(code) {
    open("Suivre ma demande", `
      <p class="modal__note">Saisissez le code reçu après l'envoi de votre demande (format TD-XXXX-XXXX).</p>
      <form onsubmit="return TD.checkSuivi(event)">
        <div class="field"><label for="suivi-code">Code de suivi</label><input id="suivi-code" name="code" required pattern="[Tt][Dd]-[A-Za-z0-9]{4}-[A-Za-z0-9]{4}" value="${esc(code || "")}" placeholder="TD-AB12-CD34" autocomplete="off"></div>
        <button class="btn" type="submit">Voir l'état</button>
      </form>
      <div id="suiviOut" aria-live="polite"></div>`);
    if (code) checkSuivi(null);
  }
  async function checkSuivi(e) {
    if (e) e.preventDefault();
    const out = $("#suiviOut"), code = ($("#suivi-code").value || "").trim().toUpperCase();
    out.innerHTML = `<p class="modal__note">Recherche…</p>`;
    try {
      const d = await fetch("/api/rdv/suivi?code=" + encodeURIComponent(code)).then((r) => r.json());
      if (!d.ok) throw new Error(d.error || "Erreur");
      if (!d.found) { out.innerHTML = `<div class="modal__ok modal__ok--warn">Aucune demande ne correspond à ce code.</div>`; return false; }
      const it = d.item;
      out.innerHTML = `<div class="modal__ok ${it.statut === "refusee" ? "modal__ok--warn" : ""}" style="text-align:left">
        <b>${esc(it.artisan)}</b> — ${esc(it.type || "demande")}<br>
        Date souhaitée : ${esc(dateFr(it.date_souhaitee))}${it.creneau ? " (" + esc(it.creneau) + ")" : ""}<br>
        État : <b>${esc(it.libelle)}</b>${it.reponse ? `<br>Message de l'artisan : « ${esc(it.reponse)} »` : ""}</div>
        <p style="margin-top:10px">${it.devis_montant != null ? `<a class="btn btn--sm btn--ghost" href="/devis/${encodeURIComponent(code)}" target="_blank" rel="noopener">🖨 Voir / imprimer le devis</a> ` : ""}${["nouvelle", "acceptee"].includes(it.statut) ? `<button class="btn btn--sm btn--ghost" type="button" onclick="TD.annuler('${esc(code)}')">Annuler ma demande</button>` : ""}</p>
        <div id="suiviFil" style="margin-top:12px"></div>
        ${(it.statut === "acceptee" || it.statut === "traitee") && it.date_souhaitee >= today() ? `<p style="margin-top:10px"><a class="btn btn--sm" href="/api/rdv/ics?code=${encodeURIComponent(code)}" download>📅 Ajouter à mon agenda</a></p>` : ""}
        ${it.devis_statut ? `<div class="devis" style="margin-top:10px"><b>${esc({ propose: "Devis proposé", accepte: "Devis accepté", refuse: "Devis refusé" }[it.devis_statut] || "Devis")}</b> — <b class="m">${esc(Number(it.devis_montant).toLocaleString("fr-FR", { minimumFractionDigits: 2 }))} €</b>${it.devis_validite ? ` · valable jusqu'au ${esc(dateFr(it.devis_validite))}` : ""}<p style="white-space:pre-line;margin-top:6px">${esc(it.devis_detail || "")}</p>
          ${it.devis_statut === "propose" ? `<p class="modal__note">Pour accepter ou refuser ce devis, <a href="/connexion.html?retour=/compte.html">connectez-vous</a> puis ajoutez la demande à votre compte avec ce code. Règlement chez l'artisan uniquement.</p>` : ""}</div>` : ""}`;
      filSuivi(code);
    } catch (err) {
      out.innerHTML = `<div class="modal__ok modal__ok--warn">⚠ ${esc(err.message || err)}</div>`;
    }
    return false;
  }
  async function annuler(code) {
    if (!confirm("Annuler cette demande ? L'artisan en sera prévenu.")) return;
    const motif = prompt("Motif (facultatif) :", "") || "";
    const r = await fetch("/api/rdv/annuler", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, motif }) }).then((x) => x.json()).catch(() => ({}));
    if (!r.ok) { alert(r.error || "Annulation impossible."); return; }
    const f = document.querySelector("#modalBody form"); if (f) checkSuivi({ preventDefault() {}, target: f });
  }
  // « Qui vend… ? » : recherche dans les produits publiés par les artisans
  async function quiVend(e) {
    e.preventDefault();
    const q = document.getElementById("qv-q").value.trim(), out = document.getElementById("qvResultats");
    if (q.length < 2) return false;
    out.innerHTML = '<p class="modal__note">Recherche…</p>';
    const d = await fetch("/api/produits?q=" + encodeURIComponent(q)).then((r) => r.json()).catch(() => null);
    if (!d || !d.ok) { out.innerHTML = '<p class="modal__note">Recherche indisponible pour le moment.</p>'; return false; }
    const euroP = (n) => Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
    const G = { produit: "Produit", offre: "Offre en cours", specialite: "Spécialité" };
    out.innerHTML = d.items.length ? `<div class="resultats-produits">${d.items.map((x) => `<a class="offre-carte" href="${esc(x.page)}"><small>${G[x.genre]} · ${esc(x.artisan)}${x.ville ? " · " + esc(x.ville) : ""}</small><h3>${esc(x.nom)}</h3>${x.description ? `<p>${esc(String(x.description).slice(0, 120))}</p>` : ""}${x.prix != null ? `<p class="vt-prix"><b>${euroP(x.prix)}</b>${x.unite ? " / " + esc(x.unite) : ""}</p>` : ""}</a>`).join("")}</div>`
      : `<p class="modal__note">Aucun artisan n'a encore publié « ${esc(q)} » dans sa vitrine. Essayez l'<a href="#annuaire">annuaire</a> par métier et par ville, puis demandez-leur directement.</p>`;
    return false;
  }
  // Offres du moment (vitrines des établissements)
  async function chargerOffres() {
    const sec = document.getElementById("offres"); if (!sec) return;
    const d = await fetch("/api/offres").then((r) => r.json()).catch(() => null);
    if (!d || !d.ok || !d.items.length) return;
    const euroO = (n) => Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
    const TY = { promo: "Promotion", offre: "Offre", nouveaute: "Nouveauté", evenement: "Événement" };
    document.getElementById("offresGrille").innerHTML = d.items.map((o) => `<a class="offre-carte" href="${esc(o.page)}"><small>${esc(TY[o.type] || "Offre")} · ${esc(o.nom)}${o.ville ? " · " + esc(o.ville) : ""}</small><h3>${esc(o.titre)}</h3>${o.description ? `<p>${esc(o.description.slice(0, 140))}</p>` : ""}${o.prix != null ? `<p class="vt-prix">${o.prix_barre != null ? `<s>${euroO(o.prix_barre)}</s> ` : ""}<b>${euroO(o.prix)}</b></p>` : ""}${o.jusquau ? `<small>Jusqu'au ${esc(dateFr(o.jusquau))}</small>` : ""}</a>`).join("");
    sec.hidden = false;
  }
  // Messages avec l'artisan (le code de suivi sert de clé)
  async function filSuivi(code) {
    const z = document.getElementById("suiviFil"); if (!z) return;
    const afficher = (items) => `<h4 style="margin-bottom:6px">Messages avec l'artisan</h4><div class="fil">${items.length ? items.map((m) => `<div class="bulle${m.auteur === "client" ? " bulle--moi" : ""}">${esc(m.texte)}<small>${esc({ client: "Vous", artisan: "Artisan", equipe: "Équipe Providelly" }[m.auteur] || m.auteur)} · ${esc(new Date(String(m.cree_le).replace(" ", "T") + "Z").toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }))}</small></div>`).join("") : '<p class="modal__note">Une précision, une question ? Écrivez à l\'artisan : il est prévenu par email.</p>'}</div>
      <form id="suiviMsg"><div class="field"><label for="suivi-msg">Votre message</label><textarea id="suivi-msg" rows="2" maxlength="1000" required></textarea></div><button class="btn btn--sm" type="submit">Envoyer</button> <span id="suiviMsgErr" role="alert"></span></form>`;
    const lier = () => {
      const f = document.getElementById("suiviMsg"); if (!f) return;
      const box = z.querySelector(".fil"); box.scrollTop = box.scrollHeight;
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const texte = f.querySelector("textarea").value.trim(); if (texte.length < 2) return;
        const r = await fetch("/api/rdv/messages", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, texte }) }).then((x) => x.json()).catch(() => ({}));
        if (!r.ok) { document.getElementById("suiviMsgErr").textContent = "⚠ " + (r.error || "Envoi impossible"); return; }
        z.innerHTML = afficher(r.items); lier();
      });
    };
    const d = await fetch("/api/rdv/messages?code=" + encodeURIComponent(code)).then((x) => x.json()).catch(() => ({}));
    if (!d.ok) return;
    z.innerHTML = afficher(d.items); lier();
  }
  function openPrivacy() {
    open("Données personnelles & mentions", `
      <div class="legal">
        <p><b>Éditeur :</b> projet étudiant du Groupe 3 (FISA 4 Alimentation & Santé, UniLaSalle Beauvais), réalisé dans le cadre du concours Uni4Challenge 2026-2027. Site non commercial.</p>
        <p><b>Données des entreprises :</b> nom, adresse, activité (NAF), taille, date de création et mention Bio proviennent du répertoire SIRENE de l'INSEE, via l'API publique « Recherche d'entreprises » (data.gouv.fr), sous Licence Ouverte. Les établissements ayant demandé la non-diffusion de leurs données ne sont pas affichés. Les compléments (téléphone, horaires, disponibilités, services) sont fournis par l'établissement et publiés après vérification.</p>
        <p><b>Vos données :</b> lors d'une demande de rendez-vous, d'une inscription ou d'une modification, nous collectons uniquement ce que vous saisissez (email, téléphone facultatif, besoin) afin de traiter la demande et de la transmettre à l'établissement concerné (base : votre consentement). Elles ne sont ni revendues ni utilisées à des fins publicitaires, et sont supprimées au plus tard 12 mois après la demande.</p>
        <p><b>Comptes (facultatifs) :</b> si vous vous connectez (Google, Microsoft ou lien par email), nous conservons votre email, votre nom s'il est transmis, vos demandes et vos favoris, et déposons un cookie de session strictement nécessaire (30 jours). Google et Microsoft nous transmettent seulement votre identifiant, votre email et votre nom. Un établissement dont l'espace a été ouvert (après vérification par l'équipe) voit les coordonnées des demandes qui lui sont adressées, pour y répondre.</p>
        <p><b>Vos droits :</b> accès, rectification, effacement et retrait du consentement à tout moment via la messagerie du site (bouton 💬). Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
        <p><b>Hébergeur :</b> Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, États-Unis — +1 650 319 8930 (Cloudflare Workers et base D1). Cartes © contributeurs OpenStreetMap. Photos : publiées par les établissements eux-mêmes, ou vues de rue issues de Panoramax (photothèque libre, auteur et licence indiqués sous chaque photo ; CC-BY-SA 4.0 ou Licence ouverte). Aucune photo n'est reprise des sites, réseaux sociaux ou de Google Maps sans l'accord de l'établissement ; pour faire retirer une photo, écrivez-nous.</p>
        <p><b>Mentions légales (LCEN, art. 1-1) :</b> site édité à titre non professionnel par une équipe étudiante ; conformément au II de l'article 1-1 de la loi n° 2004-575, l'identité des éditeurs est communiquée à l'hébergeur. Contact et signalement d'un contenu : messagerie du site (bouton 💬) ou lien « Signaler » sur chaque fiche.</p>
        <p><b>Classement :</b> voir <a href="#classement" onclick="TD.openClassement();return false;">Comment sont classés les résultats</a>. Aucun référencement payant.</p>
      </div>
      <button class="btn" onclick="TD.closeModal()">Fermer</button>`);
  }
  function openClassement() {
    open("Comment sont classés les résultats", `
      <div class="legal">
        <p><b>Ce qui est affiché :</b> les entreprises actives des métiers de bouche du répertoire SIRENE (INSEE), filtrées selon vos critères : métier, région, ville ou code postal, territoire pilote (Oise).</p>
        <p><b>Ordre par défaut :</b> alphabétique, sur le nom de l'établissement.</p>
        <p><b>« Autour de moi » :</b> de la plus proche à la plus éloignée, selon la distance entre votre position (demandée à votre navigateur, jamais enregistrée) et l'adresse de l'établissement.</p>
        <p><b>Ce qui n'influence pas le classement :</b> aucun établissement ne paie pour apparaître ou remonter ; il n'existe ni annonce sponsorisée, ni commission, ni lien capitalistique avec les établissements. Compléter sa fiche ne change pas sa place dans la liste.</p>
        <p class="modal__note">Information donnée par transparence (article L. 111-7 du Code de la consommation et article D. 111-7).</p>
      </div>
      <button class="btn" onclick="TD.closeModal()">Fermer</button>`);
  }
  function openVerification() {
    open("Ce que nous vérifions", `
      <div class="legal">
        <p><b>Vérifié à partir de sources officielles :</b> l'existence et l'activité de l'entreprise (SIREN actif au répertoire SIRENE de l'INSEE), son activité déclarée (code NAF), son adresse, et la certification Bio quand elle figure dans les données publiques.</p>
        <p><b>Ce que l'activité déclarée ne prouve pas :</b> le code NAF indique l'activité déclarée, pas le savoir-faire. Par exemple, l'appellation « boulanger » est réservée à qui pétrit, façonne et cuit le pain sur place (Code de la consommation, art. L. 122-17) : nous ne l'affirmons pas à partir du seul code d'activité.</p>
        <p><b>Hygiène :</b> Providelly ne contrôle pas l'hygiène des établissements et n'en est pas garant. Les artisans appliquent les règles sanitaires du commerce de détail (règlement (CE) 852/2004, arrêté du 21 décembre 2009). Les résultats des contrôles officiels sont publiés par l'État sur <a href="https://alim-confiance.gouv.fr/" target="_blank" rel="noopener">alim-confiance.gouv.fr</a>.</p>
        <p><b>Agrément sanitaire :</b> la plupart des boulangeries, boucheries ou pâtisseries qui vendent directement aux particuliers n'ont pas besoin d'agrément : son absence n'est pas un défaut.</p>
        <p><b>Informations complétées par l'établissement</b> (horaires, disponibilités, services, régimes) : publiées après relecture par l'équipe ; elles engagent l'établissement, notamment pour les allergènes.</p>
      </div>
      <button class="btn" onclick="TD.closeModal()">Fermer</button>`);
  }
  function pilote() {
    const b = $("#f-pilote");
    state.dep = state.dep ? "" : "60";
    if (b) { b.classList.toggle("is-active", !!state.dep); b.setAttribute("aria-pressed", String(!!state.dep)); }
    rerender();
  }

  // Envoi réel vers l'API (D1). Repli propre si l'API est indisponible (ex. aperçu local).
  async function sendForm(e, kind, id) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector("button[type=submit]");
    if (btn) { btn.disabled = true; btn.textContent = "Envoi…"; }
    const data = {};
    form.querySelectorAll("[name]").forEach((el) => { data[el.name] = el.type === "checkbox" ? el.checked : el.value; });
    if (kind === "rdv") {
      const a = byId(id); data.artisan = a ? a.nom : ""; if (a && a.siren) data.siren = a.siren;
      const c = lignesPanier(a);
      if (c.out.length) data.besoin = "Commande :\n" + c.out.join("\n") + "\nTotal indicatif : " + euroFr(c.total) + (c.complet ? "" : " (+ produits sur demande)") + "\n\n" + (data.besoin || "");
    }
    const endpoint = kind === "rdv" ? "/api/rdv" : "/api/inscription";
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        resultat(kind === "rdv"
          ? `<div class="modal__ok">✓ Demande envoyée.<br>Votre code de suivi : <b class="code">${esc(out.code)}</b><br><span style="font-weight:400">Notez-le : il permet de connaître la réponse de l'artisan.</span></div>
             <button class="btn" onclick="TD.openSuivi('${esc(out.code)}')">Suivre ma demande</button> <button class="btn btn--ghost" onclick="TD.closeModal()">Fermer</button>`
          : `<div class="modal__ok">✓ Demande enregistrée (n°${esc(out.id)}).<br>Nous vérifions votre établissement au répertoire SIRENE puis revenons vers vous.</div>
             <button class="btn" onclick="TD.closeModal()">Fermer</button>`);
      } else {
        throw new Error(out.error || "Erreur");
      }
    } catch (err) {
      if (btn) { btn.disabled = false; btn.textContent = "Réessayer"; btn.focus(); }
      let w = form.querySelector(".form-err"); if (!w) { w = document.createElement("p"); w.className = "form-err"; w.setAttribute("role", "alert"); form.appendChild(w); }
      w.textContent = "⚠ Envoi impossible : " + String(err.message || err);
    }
    return false;
  }

  function openEdit(id) {
    const a = byId(id); if (!a) return; ensureEnriched(a);
    const checks = (name, vocab, cur) => `<div class="checks">${vocab.map((v) => `<label><input type="checkbox" name="${name}" value="${esc(v)}" ${(cur || []).includes(v) ? "checked" : ""}> ${esc(v)}</label>`).join("")}</div>`;
    open("Compléter ma fiche", `
      <p class="modal__note">Pour <strong>${esc(a.nom)}</strong>. Renseignez ce que vous souhaitez publier : un administrateur vérifie avant mise en ligne.</p>
      <form onsubmit="return TD.sendModif(event, ${a.id})">
        <div class="field"><label for="ed-spec">Spécialités</label><input id="ed-spec" name="specialite" maxlength="200" placeholder="Ex. : pain au levain, entremets, pièces montées"></div>
        <div class="field"><label for="ed-dispo">Disponibilités pour les rendez-vous</label><input id="ed-dispo" name="disponibilites" maxlength="300" placeholder="Ex. : commandes du mardi au samedi, retrait 8h-12h ; délai 48 h"></div>
        <fieldset class="field"><legend>Services proposés</legend>${checks("services", SERVICES, a.services)}</fieldset>
        <fieldset class="field"><legend>Régimes proposés</legend>${checks("regimes", REGIMES, a.regimes)}</fieldset>
        <fieldset class="field"><legend>Signes de qualité et titres (justificatif demandé par l'équipe avant publication)</legend>${checks("qualite", QUALITE, a.qualite)}</fieldset>
        <div class="field"><label for="ed-agr">N° d'agrément sanitaire CE (si votre activité y est soumise)</label><input id="ed-agr" name="agrement" maxlength="24" pattern="[Ff][Rr][ .\-]?[0-9]{2}[ .\-]?[0-9]{3}[ .\-]?[0-9]{3}[ .\-]?[Cc][Ee]" placeholder="FR 60.057.001 CE"></div>
        <div class="field-row">
          <div class="field"><label for="ed-tel">Téléphone</label><input id="ed-tel" name="tel" placeholder="${esc(a.tel)}"></div>
          <div class="field"><label for="ed-mail">Email de l'établissement</label><input id="ed-mail" name="email" type="email" placeholder="${esc(a.email)}"></div>
        </div>
        <div class="field-row">
          <div class="field"><label for="ed-site">Site web</label><input id="ed-site" name="site" placeholder="${esc(a.site)}"></div>
          <div class="field"><label for="ed-hor">Horaires</label><input id="ed-hor" name="horaires" placeholder="${esc(a.horaires)}"></div>
        </div>
        <div class="field"><label for="ed-desc">Présentation</label><textarea id="ed-desc" name="description" rows="2" maxlength="600"></textarea></div>
        <div class="field"><label for="ed-photo">Photo — adresse (URL) d'une image de votre site</label><input id="ed-photo" name="photo" type="url" placeholder="https://votre-site.fr/photo.jpg"></div>
        <div class="field"><label for="ed-contact">Votre email (pour vous recontacter)</label><input id="ed-contact" name="contact_email" type="email" autocomplete="email" required placeholder="vous@etablissement.fr"></div>
        ${CONSENT}
        <button class="btn" type="submit">Envoyer pour validation</button>
      </form>`);
  }
  async function sendModif(e, id) {
    e.preventDefault();
    const form = e.target, btn = form.querySelector("button[type=submit]");
    const a = byId(id), champs = {};
    ["specialite", "disponibilites", "photo", "description", "tel", "email", "site", "horaires", "agrement"].forEach((k) => { const el = form.querySelector(`[name=${k}]`); if (el && el.value.trim()) champs[k] = el.value.trim(); });
    ["services", "regimes", "qualite"].forEach((k) => { const v = [...form.querySelectorAll(`[name=${k}]:checked`)].map((x) => x.value); if (v.length) champs[k] = v; });
    const email = form.querySelector("[name=contact_email]").value.trim();
    const consent = form.querySelector("[name=consent]").checked;
    let w = form.querySelector(".form-err");
    const fail = (msg) => { if (!w) { w = document.createElement("p"); w.className = "form-err"; w.setAttribute("role", "alert"); form.appendChild(w); } w.textContent = "⚠ " + msg; if (btn) { btn.disabled = false; btn.textContent = "Envoyer pour validation"; btn.focus(); } };
    if (!Object.keys(champs).length) { fail("Renseignez au moins une information à publier."); return false; }
    if (btn) { btn.disabled = true; btn.textContent = "Envoi…"; }
    try {
      const res = await fetch("/api/modification", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ artisan_id: id, artisan_nom: a ? a.nom : "", email, consent, champs }) });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        resultat(`<div class="modal__ok">✓ Informations envoyées (n°${esc(out.id)}).<br>Elles seront publiées après vérification par un administrateur.</div><button class="btn" onclick="TD.closeModal()">Fermer</button>`);
      } else throw new Error(out.error || "Erreur");
    } catch (err) { fail("Envoi impossible : " + String(err.message || err)); }
    return false;
  }

  // --- Recherche du hero ---
  function search(e) {
    e.preventDefault();
    state.metier = $("#q-metier").value || "";
    state.q = $("#q-ville").value || "";
    $("#f-metier").value = state.metier; $("#f-search").value = state.q;
    rerender();
    document.querySelector("#annuaire").scrollIntoView();
    return false;
  }

  // Bandeau des types d'artisans (accueil)
  function parMetier(m) {
    state.metier = m; state.q = "";
    const qm = $("#q-metier"); if (qm) qm.value = m;
    const fm = $("#f-metier"); if (fm) fm.value = m;
    const fs = $("#f-search"); if (fs) fs.value = "";
    rerender();
    document.querySelector("#annuaire").scrollIntoView();
  }

  // --- Page profil dédiée (routage par hash) ---
  const page = document.getElementById("artisanPage");
  let miniMap = null;
  function near() {
    const btn = document.querySelector("#f-near");
    if (state.near) { state.near = ""; btn.classList.remove("is-active"); btn.setAttribute("aria-pressed", "false"); btn.textContent = "📍 Autour de moi"; syncSort(); rerender(); return; }
    if (!navigator.geolocation) { alert("Géolocalisation non disponible sur cet appareil."); return; }
    btn.textContent = "📍 Localisation…";
    navigator.geolocation.getCurrentPosition(
      (pos) => { state.near = pos.coords.latitude.toFixed(5) + "," + pos.coords.longitude.toFixed(5); btn.classList.add("is-active"); btn.setAttribute("aria-pressed", "true"); btn.textContent = "📍 Autour de moi ✓"; syncSort(); rerender(); },
      () => { btn.textContent = "📍 Autour de moi"; syncSort(); alert("Localisation refusée ou indisponible."); }
    );
  }
  function syncSort() {
    if (!serverMode) return;
    state.sort = state.near ? "distance" : "pertinence";
    const fs = document.querySelector("#f-sort"); if (fs) fs.value = state.sort;
  }
  function goArtisan(id) { location.hash = "artisan/" + id; }
  // Signalement d'une fiche (contenu inexact ou illicite) : passe par la messagerie du site.
  function signaler(id) {
    const a = byId(id);
    if (window.CHAT && CHAT.prefill) CHAT.prefill(`Signalement de la fiche « ${a ? a.nom : id} »${a && a.siren ? " (SIREN " + a.siren + ")" : ""} : `);
  }
  function goAnnuaire() { location.hash = "annuaire"; }
  function share(id) {
    const url = location.origin + location.pathname + "#artisan/" + id;
    if (navigator.share) { navigator.share({ title: "Providelly", url }).catch(() => {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(url).then(() => alert("Lien copié : " + url)); }
    else { prompt("Lien à copier :", url); }
  }

  function renderArtisanPage(a) {
    const dist = a.dist === 0 ? "à domicile" : a.dist + " km";
    const tags = (arr, cls) => (arr.length ? arr.map((x) => `<span class="tag${cls || ""}">${esc(x)}</span>`).join("") : "—");
    const reviewsHTML = (a.reviews || []).map((rv) =>
      `<div class="rev"><div class="rev__head"><b>${esc(rv.auteur)}</b><span class="rev__stars">${stars(rv.note)}</span></div><p>${esc(rv.texte)}</p></div>`).join("");
    const todo = `<span class="muted">À compléter par l'établissement</span>`;
    const rateLine = a.note ? `<b>${stars(a.note)}</b> ${a.note.toFixed(1)}/5 · ${a.avis} avis` : `<span class="muted">Pas encore d'avis</span>`;
    const badgeHead = a.real
      ? `<span class="badge badge--ok">✓ Entreprise vérifiée</span>${a._edited ? ' <span class="badge badge--pro">Fiche complétée</span>' : ""}`
      : `<span class="badge ${a.agrement ? "badge--ok" : "badge--wait"}">${a.agrement ? "✓ Vérifié" : "Vérif. en cours"}</span>`;
    const passRows = a.real
      ? `<li><span>SIREN (INSEE)</span><b><a href="https://annuaire-entreprises.data.gouv.fr/entreprise/${esc(a.siren)}" target="_blank" rel="noopener">${esc(a.siren)}</a></b></li>
         <li><span>Activité déclarée (code NAF)</span><b>${esc(a.metier)}${a.naf ? " · " + esc(a.naf) : ""}</b></li>
         <li><span>Taille</span><b>${a.effEtiq || "non renseignée"}</b></li>
         ${a.date_creation ? `<li><span>Créée en</span><b>${String(a.date_creation).slice(0, 4)}</b></li>` : ""}
         <li><span>Bio (Agence Bio)</span><b>${a.bio ? "Oui ✓" : "—"}</b></li>
         ${a.agrementNo ? `<li><span>Agrément sanitaire (déclaré)</span><b>${esc(a.agrementNo)}</b></li>` : ""}`
      : `<li><span>Agrément sanitaire</span><b>${a.agrement ? "Vérifié ✓" : "En cours"}</b></li>
         <li><span>Score Terroir</span><b>${a.score}/100</b></li>
         <li><span>Note clients</span><b>${a.note.toFixed(1)}/5 · ${a.avis} avis</b></li>`;
    const telB = a.tel ? `<a href="tel:${esc(a.tel.replace(/[^+0-9]/g, ""))}">${esc(a.tel)}</a>` : todo;
    const mailB = a.email ? `<a href="mailto:${esc(a.email)}">${esc(a.email)}</a>` : todo;
    const siteB = a.site ? `<a href="https://${esc(a.site.replace(/^https?:\/\//, ""))}" target="_blank" rel="noopener">${esc(a.site)}</a>` : todo;
    page.innerHTML = `<div class="wrap">
      <button class="ap-back" onclick="TD.goAnnuaire()">← Retour à l'annuaire</button>
      <div class="ap-cover${photoDe(a) ? "" : " ap-cover--vide"}" data-photo="${esc(a.siren || "")}">${couvertureFiche(a)}</div>
      <div class="ap-head">
        <div>
          <h1 class="ap-title" tabindex="-1">${esc(a.nom)}</h1>
          <div class="ap-job">${a.real ? "Activité déclarée : " : ""}${esc(a.metier)}${a.ville ? " · " + esc(a.ville) : ""}${a.region ? " (" + esc(a.region) + ")" : ""}</div>
          <p class="ap-spec">${esc(a.specialite)}</p>
          <div class="ap-rate">${rateLine}</div>
        </div>
        ${badgeHead}
      </div>
      <p class="ap-desc">${esc(a.description)}</p>
      ${a.real && a.siren ? '<div id="vitrineFiche"></div>' : ""}
      <div class="ap-grid">
        <div class="ap-panel">
          <h2>${a.real ? "Informations vérifiées" : "Passeport de Confiance"}</h2>
          <ul class="ap-rows">${passRows}</ul>
          <h3 style="margin-top:18px">Labels</h3><div class="ap-tags">${tags(a.labels)}</div>
          ${(a.qualite || []).length ? `<h3 style="margin-top:18px">Signes de qualité <small class="muted">(déclarés, vérifiés par l'équipe)</small></h3><div class="ap-tags">${tags(a.qualite)}</div>` : ""}
          <h3 style="margin-top:18px">Régimes proposés</h3><div class="ap-tags">${a.regimes.length ? tags(a.regimes, " tag--diet") : todo}</div>
          <h3 style="margin-top:18px">Services</h3><div class="ap-tags">${a.services.length ? tags(a.services) : todo}</div>
          <h3 style="margin-top:18px">Disponibilités</h3><p class="ap-dispo">${a.disponibilites ? esc(a.disponibilites) : todo}</p>
          <div class="ap-cta"><button class="btn" onclick="TD.openRdv(${a.id})">📅 Demander un rendez-vous</button><button class="btn btn--ghost" onclick="TD.openRdv(${a.id},'devis')">🧾 Demander un devis</button></div>
        </div>
        <div class="ap-side">
          <div class="ap-panel">
            <h2>Contact &amp; infos</h2>
            <ul class="ap-rows">
              <li><span>Adresse</span><b>${a.adresse ? esc(a.adresse) : todo}</b></li>
              <li><span>Téléphone</span><b>${telB}</b></li>
              <li><span>Email</span><b>${mailB}</b></li>
              <li><span>Site</span><b>${siteB}</b></li>
              <li><span>Horaires</span><b>${a.horaires ? esc(a.horaires) : todo}</b></li>
            </ul>
            <div class="ap-cta">
              ${a.tel ? `<a class="btn" href="tel:${esc(a.tel.replace(/[^+0-9]/g, ""))}">📞 Appeler</a>` : ""}
              ${a.email ? `<a class="btn btn--ghost" href="mailto:${esc(a.email)}">✉ Email</a>` : ""}
              <button class="btn btn--ghost" onclick="TD.share(${a.id})">🔗 Partager</button>
              ${a.real && a.siren ? `<button class="btn btn--ghost fav" id="btnFav" aria-pressed="false" onclick="TD.favori('${esc(a.siren)}')">☆ Favori</button>` : ""}
            </div>
            <p class="ap-editline">Vous gérez cet établissement&nbsp;? <a class="linklike" href="/connexion.html?pour=artisan">Ouvrez votre espace artisan</a> (vitrine, devis, statistiques) ou <button class="linklike" onclick="TD.openEdit(${a.id})">✏️ complétez la fiche sans compte</button> — publiée après vérification</p>
            ${a.real && a.siren ? `<p class="ap-editline"><a class="linklike" href="/etablissement/${esc(a.siren)}">Page de l'établissement (à partager) ↗</a></p>` : ""}
          </div>
          ${a.real ? `<div class="ap-panel" id="hygiene" aria-live="polite"><h2>Contrôle sanitaire officiel</h2><p class="muted">Recherche des résultats Alim'confiance…</p></div>` : ""}
          <div class="ap-panel">
            <h2>Où le trouver</h2>
            <div id="miniMap" role="region" aria-label="Carte : emplacement de l'établissement"></div>
          </div>
        </div>
      </div>
      <div class="ap-panel ap-avis">
        <h2>Avis clients</h2>
        ${a.real
          ? '<p class="modal__note">Providelly ne publie pas d\'avis pour l\'instant : la confiance repose sur les données officielles (SIRENE, Agence Bio). <a href="#verification" onclick="TD.openVerification();return false;">Ce que nous vérifions</a>.</p>'
          : (reviewsHTML ? reviewsHTML + '<p class="modal__note">Avis fictifs de démonstration, non contrôlés.</p>' : '<p class="modal__note">Pas encore d\'avis.</p>')}
      </div>
      <p class="ap-report"><button class="linklike" onclick="TD.signaler(${a.id})">⚑ Signaler une information inexacte ou un contenu illicite sur cette fiche</button></p>
      ${a.real ? '<p class="modal__note" style="margin-top:14px">Données officielles (INSEE/SIRENE). Contacts, horaires et spécialités à compléter par l\'établissement.</p>' : '<p class="modal__note" style="margin-top:14px">Coordonnées et avis fictifs — données de démonstration.</p>'}
    </div>`;
    if (a.real) { loadHygiene(a); loadVitrine(a); majFavori(a.siren); chargerPhotos([a]); }
    // mini-carte
    if (miniMap) { miniMap.remove(); miniMap = null; }
    const c = (a.lat && a.lon) ? [a.lat, a.lon] : CITY_COORDS[a.ville];
    if (typeof L !== "undefined" && c) {
      miniMap = creerCarte("miniMap", c, 12);
      L.marker(c, { alt: "Emplacement de " + a.nom }).addTo(miniMap).bindPopup(esc(a.nom));
    }
  }

  // --- Compte connecté (bouton de l'en-tête, email prérempli, favoris) ---
  let MOI = null, FAVORIS = null;
  fetch("/api/compte/moi", { credentials: "same-origin" }).then((r) => r.json()).then((d) => {
    MOI = d;
    const b = document.getElementById("navCompte");
    if (b && d && d.connecte) {
      const artisan = (d.etablissements || []).some((e) => e.statut === "actif");
      b.textContent = artisan ? "Mon espace artisan" : "Mon compte";
      b.href = artisan ? "/artisan.html" : "/compte.html";
    }
  }).catch(() => {});
  async function majFavori(siren) {
    const b = document.getElementById("btnFav"); if (!b || !MOI || !MOI.connecte) return;
    if (!FAVORIS) { try { const d = await fetch("/api/compte/favoris", { credentials: "same-origin" }).then((r) => r.json()); FAVORIS = new Set((d.items || []).map((x) => x.siren)); } catch (e) { return; } }
    const on = FAVORIS.has(siren); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "★ Favori" : "☆ Favori";
  }
  async function favori(siren) {
    if (!MOI || !MOI.connecte) { location.href = "/connexion.html?retour=" + encodeURIComponent("/" + location.hash); return; }
    if (!FAVORIS) await majFavori(siren);
    const actif = !(FAVORIS && FAVORIS.has(siren));
    const r = await fetch("/api/compte/favoris", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ siren, actif }) }).then((x) => x.json()).catch(() => ({}));
    if (!r.ok) return;
    if (actif) FAVORIS.add(siren); else FAVORIS.delete(siren);
    majFavori(siren);
  }
  // « Ouvert maintenant » à partir des horaires de la semaine (heure de Paris) — même logique que src/seo.js.
  const NJ = { lun: "lundi", mar: "mardi", mer: "mercredi", jeu: "jeudi", ven: "vendredi", sam: "samedi", dim: "dimanche" };
  const hFr = (x) => x.replace(":", " h ").replace(/ h 00$/, " h");
  function ouverture(h, fe) {
    if (!h) return null;
    const p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).forEach((x) => { p[x.type] = x.value; });
    const K = Object.keys(NJ), i = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].indexOf(String(p.weekday).toLowerCase().slice(0, 3)), t = p.hour + ":" + p.minute;
    if (fe && fe.en_cours) return { o: false, t: "Fermé (fermeture exceptionnelle)" };
    if (i < 0) return null;
    const auj = h[K[i]] || [];
    for (const [o, f] of auj) if (t >= o && t < f) return { o: true, t: "Ouvert maintenant · jusqu'à " + hFr(f) };
    for (const [o] of auj) if (o > t) return { o: false, t: "Fermé · ouvre à " + hFr(o) };
    for (let d = 1; d <= 7; d++) { const j = K[(i + d) % 7]; if ((h[j] || []).length) return { o: false, t: "Fermé · ouvre " + (d === 1 ? "demain" : NJ[j]) + " à " + hFr(h[j][0][0]) }; }
    return null;
  }
  let VITRINE_FICHE = null; // vitrine de la fiche ouverte (catalogue pour composer une commande)
  // Vitrine tenue par l'établissement (résumé ; la page complète est /etablissement/<siren>)
  async function loadVitrine(a) {
    const box = document.getElementById("vitrineFiche"); if (!box) return;
    try {
      const d = await fetch("/api/vitrine?siren=" + encodeURIComponent(a.siren)).then((r) => r.json());
      fetch("/api/vue", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ siren: a.siren }) }).catch(() => {});
      const v = d && d.vitrine; if (!v) return;
      VITRINE_FICHE = { siren: a.siren, v };
      const ouv = ouverture(v.horaires_semaine, v.fermeture);
      const euro = (n) => n == null ? "" : Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
      const offres = (v.offres || []).slice(0, 3).map((o) => `<article class="vt-offre"><h3 style="font-size:16px">${esc(o.titre)}</h3>${o.description ? `<p>${esc(o.description)}</p>` : ""}${o.prix != null ? `<p class="vt-prix">${o.prix_barre != null ? `<s>${euro(o.prix_barre)}</s> ` : ""}<b>${euro(o.prix)}</b></p>` : ""}${o.jusquau ? `<p class="vt-fin">Jusqu'au ${esc(dateFr(o.jusquau))}</p>` : ""}</article>`).join("");
      const produits = (v.produits || []).slice(0, 6).map((p) => `<li><span>${esc(p.nom)}</span><b>${p.prix != null ? euro(p.prix) + (p.unite ? " / " + esc(p.unite) : "") : "sur demande"}</b></li>`).join("");
      box.innerHTML = `<div class="ap-panel ap-vitrine" style="margin-bottom:18px"><h2>La vitrine de l'établissement <span class="badge badge--pro" style="font-size:11px">tenue par l'établissement</span></h2>
        ${v.fermeture ? `<p class="ferme" role="status">🚧 ${v.fermeture.en_cours ? "Fermé" : "Fermeture exceptionnelle"} du ${esc(dateFr(v.fermeture.du))} au ${esc(dateFr(v.fermeture.au))} inclus${v.fermeture.message ? " — " + esc(v.fermeture.message) : ""}</p>` : ""}
        ${v.accroche ? `<p style="font-size:17px;margin:6px 0">${esc(v.accroche)}</p>` : ""}
        ${ouv ? `<p class="ouvert${ouv.o ? " ouvert--oui" : ""}">${esc(ouv.t)}</p>` : ""}
        ${v.horaires_semaine ? `<p class="modal__note">🕑 ${Object.keys(NJ).map((j) => `<b>${NJ[j].slice(0, 3)}.</b> ${(v.horaires_semaine[j] || []).length ? v.horaires_semaine[j].map(([o, f]) => hFr(o) + "–" + hFr(f)).join(", ") : "fermé"}`).join(" · ")}</p>` : ""}
        ${v.horaires ? `<p class="modal__note">🕑 ${esc(v.horaires)}</p>` : ""}
        ${offres ? `<div class="vt-offres">${offres}</div>` : ""}
        ${produits ? `<ul class="ap-rows" style="margin-top:10px">${produits}</ul>` : ""}
        <p style="margin-top:10px"><a class="btn btn--sm" href="/etablissement/${esc(a.siren)}">Voir toute la vitrine (produits, photos, actualités)</a></p></div>`;
    } catch (e) { /* vitrine facultative */ }
  }

  // Résultats des contrôles sanitaires officiels (Alim'confiance) — 4 niveaux publiés par l'État, conservés un an.
  const NIVEAUX = { 1: "Très satisfaisant", 2: "Satisfaisant", 3: "À améliorer", 4: "À corriger de manière urgente" };
  async function loadHygiene(a) {
    const box = document.getElementById("hygiene"); if (!box || !a.siren) return;
    const src = `<p class="modal__note">Source : <a href="https://alim-confiance.gouv.fr" target="_blank" rel="noopener">Alim'confiance</a> (ministère de l'Agriculture), données ouvertes. Les résultats restent publiés un an après le contrôle.</p>`;
    try {
      const d = await fetch("/api/hygiene?siren=" + encodeURIComponent(a.siren)).then((r) => r.json());
      if (!d.ok) throw new Error(d.error || "indisponible");
      if (!d.items.length) {
        box.innerHTML = `<h2>Contrôle sanitaire officiel</h2><p>Aucun contrôle publié pour cette entreprise au cours des 12 derniers mois. C'est fréquent : les contrôles sont ciblés et leurs résultats ne restent en ligne qu'un an.</p>${src}`;
        return;
      }
      const fr = (iso) => iso ? iso.split("-").reverse().join("/") : "";
      const rows = d.items.map((x) => `<li><span>${esc(x.activite || x.etablissement)}${x.adresse ? `<br><small class="muted">${esc(x.adresse)}</small>` : ""}</span><b class="hyg hyg--${x.code || 0}">${esc(x.niveau || NIVEAUX[x.code] || "—")}<br><small>contrôle du ${esc(fr(x.date))}</small></b></li>`).join("");
      const agr = d.items.map((x) => x.agrement).filter(Boolean)[0];
      box.innerHTML = `<h2>Contrôle sanitaire officiel</h2><ul class="ap-rows">${rows}${agr ? `<li><span>Agrément sanitaire (officiel)</span><b>${esc(agr)} ✓</b></li>` : ""}</ul>${src}`;
    } catch (e) {
      box.innerHTML = `<h2>Contrôle sanitaire officiel</h2><p class="muted">Résultats Alim'confiance momentanément indisponibles.</p>${src}`;
    }
  }

  const TITRE = document.title;
  let ficheOuverte = null; // identifiant de la fiche affichée
  async function route() {
    const h = location.hash;
    if (h.indexOf("#artisan/") === 0) {
      const id = parseInt(h.slice("#artisan/".length), 10);
      let a = byId(id);
      if (!a && serverMode) a = await fetchOne(id);
      if (a) {
        closeModal(); ensureEnriched(a); renderArtisanPage(a); page.hidden = false; document.body.classList.add("detail-open"); window.scrollTo(0, 0);
        document.title = a.nom + " — Providelly";
        if (ficheOuverte !== a.id) { ficheOuverte = a.id; page.querySelector("h1").focus({ preventScroll: true }); }
        // Liens directs (#artisan/<id>/rdv ou /devis, depuis la page d'établissement) et « commander à nouveau » (depuis le compte)
        let reprise = null; try { reprise = JSON.parse(sessionStorage.getItem("pv_reprise") || "null"); } catch (e) { reprise = null; }
        const suite = h.split("/")[2] || (reprise && reprise.siren === a.siren ? "rdv" : "");
        if (suite === "rdv" || suite === "devis") {
          setTimeout(() => {
            openRdv(a.id, suite === "devis" ? "devis" : undefined);
            if (reprise && reprise.siren === a.siren) { const t = document.getElementById("rdv-besoin"); if (t) t.value = reprise.besoin || ""; sessionStorage.removeItem("pv_reprise"); }
          }, 700); // laisse la vitrine se charger (catalogue de produits, fermeture)
        }
        return;
      }
    }
    if (h === "#suivi" || h.indexOf("#suivi/") === 0) { openSuivi(decodeURIComponent(h.slice(7))); }
    if (h === "#confidentialite") openPrivacy();
    if (h === "#classement") openClassement();
    if (h === "#verification") openVerification();
    page.hidden = true; document.body.classList.remove("detail-open");
    if (miniMap) { miniMap.remove(); miniMap = null; }
    document.title = TITRE;
    if (ficheOuverte !== null && (h === "" || h === "#annuaire")) { // retour à la liste : reprendre là où on en était
      const b = grid.querySelector(`[data-profil="${ficheOuverte}"]`);
      if (b) b.focus(); else $("#annuaire").scrollIntoView();
    }
    ficheOuverte = null;
  }
  window.addEventListener("hashchange", route);

  (function apparitions() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("vu"); io.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll(".section .wrap > *").forEach((el) => { el.classList.add("apparait"); io.observe(el); });
  })();
  window.TD = { parMetier, quiVend, annuler, favori, openRdv, openClaim, sendForm, closeModal, search, goArtisan, goAnnuaire, loadMore, share, openEdit, sendModif, near, openSuivi, checkSuivi, openPrivacy, openClassement, openVerification, signaler, pilote };
  initMap();
  render();
  route();
  chargerOffres();

  // Charger les VRAIES entreprises (mode serveur), puis les modifications validées par l'admin.
  loadRealServer().then(() => {
    if (location.hash.indexOf("#artisan/") === 0) route();
    return fetch("/api/overrides");
  }).then((r) => r && r.json()).then((d) => {
    if (d && d.ok && d.items && Object.keys(d.items).length) {
      OVERRIDES = d.items;
      Object.keys(OVERRIDES).forEach((id) => { const a = byId(+id); if (a) a._enr = false; });
      if (serverMode) renderServer(); else render();
      if (location.hash.indexOf("#artisan/") === 0) route();
    }
  }).catch(() => {});
})();

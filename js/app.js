/* Terroir Direct — démo front (données fictives). Aucune donnée réelle, aucun back-end. */
(function () {
  "use strict";

  const REGIMES = ["Bio", "Sans gluten", "Végétarien", "Végan", "Halal", "Casher"];
  const SERVICES = ["Livraison", "Click & collect", "Sur place", "À domicile", "Événementiel", "Accessible PMR"];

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
    "Troyes": [48.30, 4.08], "Caen": [49.18, -0.37], "Brest": [48.39, -4.49], "La Rochelle": [46.16, -1.15], "Metz": [49.12, 6.18]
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
    { nom: "Boulange & Levain", metier: "Boulanger-pâtissier", ville: "Metz", region: "Grand Est", labels: ["Bio", "Levain naturel"], regimes: ["Bio", "Végan"], services: ["Sur place", "Click & collect", "Accessible PMR"], occasions: ["Au quotidien"], agrement: true, score: 80, note: 4.6, avis: 24, dist: 3, specialite: "Pains au levain et viennoiseries bio" }
  ];

  const $ = (s, el) => (el || document).querySelector(s);
  const grid = $("#artisanGrid");

  const state = { q: "", metier: "", region: "", occasion: "", sort: "pertinence", regimes: new Set(), services: new Set() };

  // --- Remplissage dynamique des sélecteurs & facettes ---
  function uniqSorted(key) { return [...new Set(ARTISANS.map((a) => a[key]))].sort((a, b) => a.localeCompare(b, "fr")); }
  function fillSelect(sel, values) { values.forEach((v) => { const o = document.createElement("option"); o.value = v; o.textContent = v; sel.appendChild(o); }); }
  fillSelect($("#f-metier"), uniqSorted("metier"));
  fillSelect($("#f-region"), uniqSorted("region"));
  if ($("#q-metier")) fillSelect($("#q-metier"), uniqSorted("metier")); // hero

  function buildFacet(containerId, vocab, set) {
    const c = $("#" + containerId);
    vocab.forEach((v) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "fchip"; b.textContent = v; b.dataset.value = v;
      b.addEventListener("click", () => {
        if (set.has(v)) { set.delete(v); b.classList.remove("is-on"); }
        else { set.add(v); b.classList.add("is-on"); }
        render();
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
  function initMap() {
    if (typeof L === "undefined" || !document.getElementById("map")) return; // CDN indispo → pas de carte
    map = L.map("map", { scrollWheelZoom: false }).setView([46.6, 2.3], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap", maxZoom: 18
    }).addTo(map);
    markersLayer = L.layerGroup().addTo(map);
  }
  function popupHTML(a) {
    const esc = a.nom.replace(/'/g, "\\'");
    return `<b>${a.nom}</b><div class="map-pop__job">${a.metier} · ${a.ville}</div>
      <div class="map-pop__btns">
        <button class="map-pop__rdv" onclick="TD.openRdv('${esc}')">📅 RDV</button>
        <button class="map-pop__prof" onclick="TD.goArtisan('${esc}')">Profil</button>
      </div>`;
  }
  function updateMap(list) {
    if (!map || !markersLayer) return;
    markersLayer.clearLayers();
    const seen = {};
    list.forEach((a) => {
      const c = CITY_COORDS[a.ville]; if (!c) return;
      const k = (seen[a.ville] = (seen[a.ville] || 0) + 1);
      const off = (k - 1) * 0.035;
      L.marker([c[0] + off, c[1] + off]).bindPopup(popupHTML(a)).addTo(markersLayer);
    });
  }

  // --- Rendu ---
  function stars(n) { const full = Math.round(n); return "★".repeat(full) + "☆".repeat(5 - full); }
  function cardHTML(a) {
    const labels = a.labels.map((l) => `<span class="tag">${l}</span>`).join("");
    const regimes = a.regimes.map((r) => `<span class="tag tag--diet">${r}</span>`).join("");
    const badge = a.agrement
      ? `<span class="badge badge--ok" title="Agrément sanitaire vérifié">✓ Vérifié</span>`
      : `<span class="badge badge--wait" title="Vérification en cours">Vérif. en cours</span>`;
    const esc = a.nom.replace(/'/g, "\\'");
    const dist = a.dist === 0 ? "à domicile" : a.dist + " km";
    const petit = a.avis < 25 ? `<span class="seedling" title="Petit artisan à soutenir">🌱 À soutenir</span>` : "";
    return `<article class="a-card">
      <div class="a-card__top">
        <div><div class="a-card__name">${a.nom} ${petit}</div><div class="a-card__job">${a.metier} · ${a.ville} (${a.region})</div></div>
        ${badge}
      </div>
      <p class="a-card__spec">${a.specialite}</p>
      <div class="a-card__labels">${labels}${regimes}</div>
      <div class="a-card__meta">
        <span class="a-card__rate" title="${a.note}/5 — ${a.avis} avis"><b>${stars(a.note)}</b> ${a.note.toFixed(1)} · ${a.avis} avis</span>
        <span>📍 ${dist}</span>
      </div>
      <div class="a-card__meta">
        <span class="a-card__score">Score Terroir <b>${a.score}/100</b></span>
        <span class="a-card__svc">${a.services.slice(0, 2).join(" · ")}</span>
      </div>
      <div class="a-card__actions">
        <button class="btn" onclick="TD.openRdv('${esc}')">📅 Rendez-vous</button>
        <button class="btn btn--ghost" onclick="TD.goArtisan('${esc}')">Profil</button>
      </div>
    </article>`;
  }
  function render() {
    const list = sortList(ARTISANS.filter(match));
    $("#resCount").textContent = list.length + (list.length > 1 ? " artisans vérifiés" : " artisan vérifié");
    grid.innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<p class="noresult">Aucun artisan ne correspond à ces critères (démonstration). Essayez d'élargir la recherche.</p>`;
    updateMap(list);
  }

  // --- Événements filtres ---
  $("#f-search").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  $("#f-metier").addEventListener("change", (e) => { state.metier = e.target.value; render(); });
  $("#f-region").addEventListener("change", (e) => { state.region = e.target.value; render(); });
  $("#f-occasion").addEventListener("change", (e) => { state.occasion = e.target.value; render(); });
  $("#f-sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#f-reset").addEventListener("click", () => {
    state.q = ""; state.metier = ""; state.region = ""; state.occasion = ""; state.sort = "pertinence";
    state.regimes.clear(); state.services.clear();
    $("#f-search").value = ""; $("#f-metier").value = ""; $("#f-region").value = ""; $("#f-occasion").value = ""; $("#f-sort").value = "pertinence";
    document.querySelectorAll(".fchip.is-on").forEach((c) => c.classList.remove("is-on"));
    render();
  });

  // --- Modale ---
  const modal = $("#modal"), mTitle = $("#modalTitle"), mBody = $("#modalBody");
  function open(title, html) { mTitle.textContent = title; mBody.innerHTML = html; modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false"); }
  function closeModal() { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); }
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  function openRdv(nom) {
    open("Prendre rendez-vous", `
      <p class="modal__note">Avec <strong>${nom}</strong> — artisan au Passeport de Confiance vérifié.</p>
      <form onsubmit="return TD.sendForm(event,'rdv','${nom.replace(/'/g, "\\'")}')">
        <div class="field"><label>Type de rendez-vous</label>
          <select name="type" required><option>Commande sur-mesure</option><option>Dégustation</option><option>Pièce montée / événement</option><option>Chef / traiteur à domicile</option></select></div>
        <div class="field"><label>Régime / condition particulière</label>
          <select name="regime"><option value="">Aucun</option><option>Sans gluten</option><option>Végétarien</option><option>Végan</option><option>Halal</option><option>Casher</option><option>Sans allergène précisé</option></select></div>
        <div class="field"><label>Date souhaitée</label><input name="date" type="date" required></div>
        <div class="field"><label>Votre email</label><input name="email" type="email" placeholder="vous@exemple.fr" required></div>
        <div class="field"><label>Précisez votre besoin</label><textarea name="besoin" rows="2" placeholder="Ex. : 30 parts, sans gluten…"></textarea></div>
        <button class="btn" type="submit">Envoyer la demande</button>
      </form>`);
  }
  function openProfil(nom) {
    const a = ARTISANS.find((x) => x.nom === nom) || {};
    const esc = nom.replace(/'/g, "\\'");
    open(nom, `
      <p class="modal__note">${a.metier || ""} · ${a.ville || ""} (${a.region || ""})</p>
      <p style="margin:6px 0 2px">${a.specialite || ""}</p>
      <div class="modal__ok" style="text-align:left;background:#f3efe4;color:var(--ink)">
        <strong>Passeport de Confiance</strong>
        <ul style="margin:8px 0 0 18px;font-size:14px;line-height:1.7">
          <li>Agrément sanitaire : ${a.agrement ? "vérifié ✓" : "en cours"}</li>
          <li>Labels : ${(a.labels || []).join(", ") || "—"}</li>
          <li>Régimes : ${(a.regimes || []).join(", ") || "—"}</li>
          <li>Services : ${(a.services || []).join(", ") || "—"}</li>
          <li>Note : ${a.note ? a.note.toFixed(1) + "/5 (" + a.avis + " avis)" : "—"}</li>
          <li>Score Terroir : ${a.score || "—"}/100 · ${a.dist === 0 ? "à domicile" : (a.dist + " km")}</li>
        </ul>
      </div>
      <button class="btn" onclick="TD.openRdv('${esc}')">📅 Prendre rendez-vous</button>`);
  }
  function openClaim() {
    open("Inscrire mon établissement", `
      <p class="modal__note">Rejoignez l'annuaire vérifié de Terroir Direct.</p>
      <form onsubmit="return TD.sendForm(event,'inscription','')">
        <div class="field"><label>Nom de l'établissement</label><input name="etablissement" required></div>
        <div class="field"><label>Métier</label><select name="metier">${[...new Set(ARTISANS.map((a) => a.metier))].sort().map((m) => `<option>${m}</option>`).join("")}</select></div>
        <div class="field"><label>N° d'agrément sanitaire (si applicable)</label><input name="agrement" placeholder="FR 00 000 000 CE"></div>
        <div class="field"><label>Email professionnel</label><input name="email" type="email" required></div>
        <button class="btn" type="submit">Demander mon référencement</button>
      </form>`);
  }

  // Envoi réel vers l'API (D1). Repli propre si l'API est indisponible (ex. aperçu local).
  async function sendForm(e, kind, artisan) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector("button[type=submit]");
    if (btn) { btn.disabled = true; btn.textContent = "Envoi…"; }
    const data = {};
    form.querySelectorAll("[name]").forEach((el) => { data[el.name] = el.value; });
    if (artisan) data.artisan = artisan;
    const endpoint = kind === "rdv" ? "/api/rdv" : "/api/inscription";
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        mBody.innerHTML = `<div class="modal__ok">✓ Demande enregistrée (n°${out.id}).<br>${kind === "rdv" ? "L'artisan vous répondra par email." : "Nous revenons vers vous pour vérifier votre établissement."}</div>
          <button class="btn" onclick="TD.closeModal()">Fermer</button>`;
      } else {
        throw new Error(out.error || "Erreur");
      }
    } catch (err) {
      mBody.innerHTML = `<div class="modal__ok" style="background:#fff4e6;color:#8a5a00">⚠ Envoi impossible pour le moment (${String(err.message || err)}).<br>Réessayez plus tard.</div>
        <button class="btn" onclick="TD.closeModal()">Fermer</button>`;
    }
    return false;
  }

  // --- Recherche du hero ---
  function search(e) {
    e.preventDefault();
    state.metier = $("#q-metier").value || "";
    state.q = $("#q-ville").value || "";
    $("#f-metier").value = state.metier; $("#f-search").value = state.q;
    render();
    document.querySelector("#annuaire").scrollIntoView({ behavior: "smooth" });
    return false;
  }

  // --- Page profil dédiée (routage par hash) ---
  const page = document.getElementById("artisanPage");
  let miniMap = null;
  function slug(nom) { return nom.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function bySlug(s) { return ARTISANS.find((a) => slug(a.nom) === s); }
  function goArtisan(nom) { location.hash = "artisan/" + slug(nom); }
  function goAnnuaire() { location.hash = "annuaire"; }

  function renderArtisanPage(a) {
    const dist = a.dist === 0 ? "à domicile" : a.dist + " km";
    const esc = a.nom.replace(/'/g, "\\'");
    const tags = (arr, cls) => (arr.length ? arr.map((x) => `<span class="tag${cls || ""}">${x}</span>`).join("") : "—");
    page.innerHTML = `<div class="wrap">
      <button class="ap-back" onclick="TD.goAnnuaire()">← Retour à l'annuaire</button>
      <div class="ap-head">
        <div>
          <h1 class="ap-title">${a.nom}</h1>
          <div class="ap-job">${a.metier} · ${a.ville} (${a.region})</div>
          <p class="ap-spec">${a.specialite}</p>
          <div class="ap-rate"><b>${stars(a.note)}</b> ${a.note.toFixed(1)}/5 · ${a.avis} avis</div>
        </div>
        <span class="badge ${a.agrement ? "badge--ok" : "badge--wait"}">${a.agrement ? "✓ Vérifié" : "Vérif. en cours"}</span>
      </div>
      <div class="ap-grid">
        <div class="ap-panel">
          <h3>Passeport de Confiance</h3>
          <ul class="ap-rows">
            <li><span>Agrément sanitaire</span><b>${a.agrement ? "Vérifié ✓" : "En cours"}</b></li>
            <li><span>Score Terroir</span><b>${a.score}/100</b></li>
            <li><span>Localisation</span><b>${a.ville} · ${dist}</b></li>
          </ul>
          <h3 style="margin-top:18px">Labels</h3><div class="ap-tags">${tags(a.labels)}</div>
          <h3 style="margin-top:18px">Régimes proposés</h3><div class="ap-tags">${tags(a.regimes, " tag--diet")}</div>
          <h3 style="margin-top:18px">Services</h3><div class="ap-tags">${tags(a.services)}</div>
          <div class="ap-cta"><button class="btn" onclick="TD.openRdv('${esc}')">📅 Prendre rendez-vous</button></div>
        </div>
        <div class="ap-panel">
          <h3>Où le trouver</h3>
          <div id="miniMap"></div>
          <p class="modal__note" style="margin-top:10px">Adresse exacte communiquée après prise de rendez-vous (démonstration).</p>
        </div>
      </div>
    </div>`;
    // mini-carte
    if (miniMap) { miniMap.remove(); miniMap = null; }
    const c = CITY_COORDS[a.ville];
    if (typeof L !== "undefined" && c) {
      miniMap = L.map("miniMap", { scrollWheelZoom: false, zoomControl: true }).setView(c, 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap", maxZoom: 18 }).addTo(miniMap);
      L.marker(c).addTo(miniMap).bindPopup(a.nom);
    }
  }

  function route() {
    const h = location.hash;
    if (h.indexOf("#artisan/") === 0) {
      const a = bySlug(h.slice("#artisan/".length));
      if (a) { renderArtisanPage(a); page.hidden = false; document.body.classList.add("detail-open"); window.scrollTo(0, 0); return; }
    }
    page.hidden = true; document.body.classList.remove("detail-open");
    if (miniMap) { miniMap.remove(); miniMap = null; }
  }
  window.addEventListener("hashchange", route);

  window.TD = { openRdv, openProfil, openClaim, sendForm, closeModal, search, goArtisan, goAnnuaire };
  initMap();
  render();
  route();
})();

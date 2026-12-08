# Providelly — ce qui reste à faire à la main (état au 08/12/2026)

Le code est en ligne sur https://providelly.erroir-irect.workers.dev. Les actions ci-dessous demandent vos comptes,
un achat ou une décision : elles ne peuvent pas être faites par le code. Le détail pas à pas est dans
`docs/domaine-ovh-et-google.md`. Toutes les commandes se lancent depuis le dossier `Projects\TerroirDirect`.

**Constat du 08/12 : le Worker `providelly` n'a AUCUN secret posé** (`npx wrangler secret list` → vide).

## 1. Urgent — 5 minutes, sans rien acheter

- [ ] **Mot de passe de l'admin** : sans lui, `admin.html` est inutilisable (validation des comptes artisans,
      abonnements, messages de l'équipe, statistiques). Choisir 32 caractères aléatoires, puis :
      `npx wrangler secret put ADMIN_TOKEN`

## 2. Connexion des utilisateurs (sinon les espaces particulier et artisan restent fermés)

- [ ] **Google** : créer l'identifiant OAuth sur console.cloud.google.com (§ 3 de la notice), puis
      `npx wrangler secret put GOOGLE_CLIENT_ID` et `npx wrangler secret put GOOGLE_CLIENT_SECRET`.
      Adresse de retour à déclarer tant qu'il n'y a pas de domaine :
      `https://providelly.erroir-irect.workers.dev/auth/google/retour`
- [ ] **Microsoft** : inscrire l'application sur entra.microsoft.com (§ 4), puis
      `npx wrangler secret put MICROSOFT_CLIENT_ID` et `npx wrangler secret put MICROSOFT_CLIENT_SECRET`.
      Retour : `https://providelly.erroir-irect.workers.dev/auth/microsoft/retour`.
      Noter la date d'expiration du secret (24 mois au plus) pour le renouveler.
- [ ] **Emails** (liens de connexion, réponses, devis, messages) : compte resend.com, domaine vérifié (§ 5), puis
      `npx wrangler secret put RESEND_API_KEY` et `npx wrangler secret put NOTIFY_EMAIL` (boîte de l'équipe).
      Sans domaine vérifié, Resend n'écrit qu'au titulaire du compte. En attendant : liens de connexion générés depuis
      admin.html → Comptes → « 🔗 Lien ».
      Resend active aussi les **rappels de la veille** (tâche quotidienne vers 17-18 h : email au client et récapitulatif
      à l’artisan pour les rendez-vous acceptés du lendemain) : sans clé, la tâche tourne mais n’envoie rien.

## 3. Domaine providelly.fr (avant toute impression ou diffusion)

- [ ] Acheter `providelly.fr` chez OVH (≈ 7-10 € HT/an), sans options (§ 1).
- [ ] Confier le DNS à Cloudflare, brancher le domaine sur le Worker `providelly` (§ 2).
- [ ] Me demander ensuite de passer `SITE_URL` à `https://providelly.fr` et de remplacer l'ancienne adresse dans
      `index.html`, `robots.txt`, `sitemap-pages.xml`, `llms.txt` (fait en une passe, testé, redéployé).
- [ ] Mettre à jour les adresses de retour Google et Microsoft avec `https://providelly.fr/auth/.../retour`.

## 4. Référencement (après le domaine)

- [ ] Google Search Console : propriété « Domaine » `providelly.fr`, enregistrement TXT dans Cloudflare, puis envoyer
      `https://providelly.fr/sitemap.xml` (§ 6).
- [ ] Bing Webmaster Tools : importer depuis Search Console.
- [ ] Facultatif : clé IndexNow (32 caractères hexadécimaux) → variable `INDEXNOW_KEY`.

## 5. Décisions à prendre

- [ ] **Prix de la formule Pro** : « 19 € HT / mois » est une valeur posée par défaut, pas une décision. Variable
      `PRIX_PRO`.
- [ ] **Seuil de gratuité** : 15 clients différents servis sur 30 jours par défaut. Variable `SEUIL_CLIENTS`.
- [ ] **Facturation Pro** : aucune facture ni paiement sur le site. Qui facture (association, auto-entreprise…) et
      comment (virement, lien de paiement) reste à décider avant d'activer un premier Pro dans admin.html.
- [x] **Comptes techniques** (Cloudflare, Google Cloud, Microsoft, Resend, OVH) : gérés par Antoine (08/12).
- [ ] **Budget et objectif SMART** (08/12 : le socle de 58-60 € est jugé trop faible, l'objectif doit être plus
      ambitieux) : proposition dans `docs/budget-objectifs-pilote.md`. Budget cible ≈ 885 €, plancher ≈ 315 €.
      Objectif au 15/01 : 40 artisans démarchés, 20 inscrits, 15 vitrines complètes, 15 demandes acceptées dont 8 de
      vrais clients, 8 tests sur 10 en moins de 5 min. À valider en groupe, puis à reporter dans PPI15 et PPI22.
- [ ] **Financement** : 50 € par personne couvrent le plancher ; le reste (≈ 585 €) est à demander (Pôle
      Entrepreneuriat, BDE, CMA de l'Oise).
- [ ] **Conservation des données** : la purge des demandes de plus de 12 mois reste manuelle (bouton RGPD de l'admin) ;
      décider si elle doit devenir automatique.
- [ ] **Marque** : dépôt INPI « Providelly » (190 € pour une classe, 230 € pour les classes 35 + 42) si vous voulez
      protéger le nom avant la communication publique.

## 6. Lancement auprès des artisans (phase pilote, Oise)

- [ ] Ouvrir les premiers espaces artisan depuis admin.html (Inscriptions → « Ouvrir l'espace », après un rappel au
      numéro public de la boutique) et leur transmettre le lien de connexion.
- [ ] Les aider à remplir leur vitrine : horaires de la semaine, produits et prix, offres, FAQ, photos.
- [ ] Imprimer les affiches et QR codes **seulement après l'étape 3** (ils pointent vers providelly.fr).
- [ ] Publier les posts de `communication/calendrier-4-semaines.md` une fois le domaine actif.

## Commandes utiles

```
npx wrangler secret list            # voir les secrets posés (noms seulement)
npx wrangler secret put NOM         # poser ou remplacer un secret
npx wrangler deploy                 # redéployer après une modification de wrangler.jsonc
```

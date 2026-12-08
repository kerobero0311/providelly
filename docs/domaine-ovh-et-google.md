# Domaine providelly.fr (OVH), connexions Google / Microsoft, emails et Search Console

Notice pas à pas pour le propriétaire. Rien de ce qui suit ne peut être fait par le code : achats, comptes et secrets
restent entre vos mains. Ordre conseillé : 1 → 2 → 3 → 4 → 5 → 6. Compter une demi-journée, plus 24 h de propagation DNS.

Valeurs utilisées partout : domaine `providelly.fr`, Worker Cloudflare `providelly`, base D1 `terroir-direct`.

---

## 1. Acheter le domaine chez OVH

1. [ovhcloud.com](https://www.ovhcloud.com/fr/domains/) → rechercher `providelly.fr` → commander (environ 7 à 10 € HT la
   première année). Le `.fr` exige un titulaire résidant dans l'UE : mettez la personne ou l'association qui portera le
   projet (pas un nom d'étudiant dans le dépôt public).
2. Refuser les options (hébergement, emails OVH) : le site reste chez Cloudflare.
3. Vérifier ensuite l'email de contact du titulaire (Afnic) sous 15 jours, sinon le domaine est suspendu.

## 2. Confier le DNS à Cloudflare et brancher le Worker

Un domaine personnalisé de Worker exige que la zone DNS soit gérée par Cloudflare.

1. Tableau de bord Cloudflare → **Add a domain** → `providelly.fr` → formule **Free**.
2. Cloudflare affiche deux serveurs de noms (ex. `xxx.ns.cloudflare.com`). Dans l'espace client OVH → Noms de domaine →
   `providelly.fr` → **Serveurs DNS** → **Modifier les serveurs DNS** → remplacer ceux d'OVH par les deux de Cloudflare.
   Désactiver DNSSEC côté OVH avant, le réactiver côté Cloudflare après.
3. Quand la zone est « Active » (quelques heures) : Workers & Pages → `providelly` → **Settings → Domains & Routes →
   Add → Custom domain** → `providelly.fr`, puis à nouveau `www.providelly.fr`.
   Le certificat HTTPS est créé automatiquement.
4. Rediriger `www` vers l'adresse nue : Rules → **Redirect Rules** → « Redirect from WWW to root » (modèle proposé).
5. Dans `wrangler.jsonc`, ajouter la variable publique (puis `npx wrangler deploy`) :
   ```jsonc
   "vars": { "SITE_URL": "https://providelly.fr" }
   ```
   `SITE_URL` sert aux liens des emails, aux pages d'établissement (adresse canonique), aux sitemaps et aux QR codes
   des artisans.
6. Mettre à jour les adresses écrites en dur (le test `tests/seo.test.mjs` vérifie leur cohérence) :
   `index.html` (canonical, `og:url`, `og:image`, JSON-LD), `robots.txt`, `sitemap-pages.xml`, `llms.txt` :
   remplacer `https://providelly.erroir-irect.workers.dev` par `https://providelly.fr`. Puis `npm test` et deploy.
7. Facultatif : rediriger l'ancienne adresse `providelly.erroir-irect.workers.dev` vers `providelly.fr` (301), comme
   c'est déjà fait pour l'ancien nom TerroirDirect (dossier `redirection/`).

Les supports imprimés de `communication/supports/` portent déjà `providelly.fr` : **ne pas les diffuser avant
l'étape 2**, leurs QR codes mèneraient vers une adresse qui ne répond pas.

## 3. Connexion avec Google

1. [console.cloud.google.com](https://console.cloud.google.com) → créer un projet « Providelly ».
2. **APIs & Services → OAuth consent screen** : type *External*, nom « Providelly », email d'assistance, logo
   (`icons/icon-512.png`), domaine autorisé `providelly.fr`, liens vers la page d'accueil et la page de confidentialité
   (`https://providelly.fr/#confidentialite`). Portées : `openid`, `email`, `profile` seulement (aucune validation
   Google n'est alors nécessaire). Publier l'application (« In production »).
3. **Credentials → Create credentials → OAuth client ID** → *Web application* :
   - Authorized JavaScript origins : `https://providelly.fr`
   - Authorized redirect URIs : `https://providelly.fr/auth/google/retour`
     (ajouter aussi `https://providelly.erroir-irect.workers.dev/auth/google/retour` si vous testez avant le domaine).
4. Poser les secrets :
   ```
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put GOOGLE_CLIENT_SECRET
   ```

## 4. Connexion avec Microsoft

1. [entra.microsoft.com](https://entra.microsoft.com) → **App registrations → New registration** :
   nom « Providelly » ; *Supported account types* : « Accounts in any organizational directory and personal Microsoft
   accounts » ; Redirect URI : plateforme *Web*, `https://providelly.fr/auth/microsoft/retour`.
2. **Certificates & secrets → New client secret** (24 mois ; noter la date d'expiration pour le renouveler).
3. **API permissions** : `openid`, `email`, `profile` (Microsoft Graph, délégué) suffisent.
4. Poser les secrets (Application (client) ID et la *valeur* du secret) :
   ```
   npx wrangler secret put MICROSOFT_CLIENT_ID
   npx wrangler secret put MICROSOFT_CLIENT_SECRET
   ```

Sans ces secrets, les boutons Google et Microsoft restent grisés sur `connexion.html` : le reste du site fonctionne.

## 5. Emails (liens de connexion, réponses aux clients) avec Resend

Sans domaine vérifié, Resend n'écrit qu'au titulaire du compte : les liens de connexion par email ne partent pas.
En attendant, l'équipe peut générer un lien depuis `admin.html` → onglet Comptes → « 🔗 Lien ».

1. [resend.com](https://resend.com) → **Domains → Add domain** → `providelly.fr` (région UE).
2. Resend affiche des enregistrements DNS (SPF `TXT`, DKIM `TXT`, `MX` de retour) : les créer dans Cloudflare → DNS,
   en mode **DNS only** (nuage gris). Cliquer « Verify ».
3. Créer une clé API (*Sending access*), puis :
   ```
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put NOTIFY_EMAIL      # adresse de l'équipe qui reçoit les copies
   ```
   et ajouter dans `vars` : `"NOTIFY_FROM": "Providelly <bonjour@providelly.fr>"`.
4. Facultatif : une adresse de réception `bonjour@providelly.fr` via Cloudflare → Email → **Email Routing** (gratuit),
   redirigée vers une boîte existante.

## 6. Google Search Console (et Bing)

1. [search.google.com/search-console](https://search.google.com/search-console) → **Ajouter une propriété** →
   type **Domaine** → `providelly.fr`. Google donne un enregistrement `TXT` (`google-site-verification=…`) :
   le créer dans Cloudflare → DNS, puis « Valider ». (Variante sans DNS : propriété *Préfixe d'URL* + méthode
   « Fichier HTML » ; mettre le nom du fichier sans `.html` dans la variable `GOOGLE_SITE_VERIFICATION`, le Worker le
   sert tout seul.)
2. **Sitemaps** → envoyer `https://providelly.fr/sitemap.xml` (index : pages du site + toutes les fiches
   d'établissement, découpées par 40 000).
3. **Inspection d'URL** → tester l'accueil et une page `/etablissement/<siren>-<nom>` → « Demander une indexation ».
4. Bing : [bing.com/webmasters](https://www.bing.com/webmasters) → « Importer depuis Google Search Console » (le plus
   simple), sinon méthode XML : mettre la valeur dans la variable `BING_SITE_AUTH` (fichier `/BingSiteAuth.xml`).
5. IndexNow (Bing, Yandex…) : choisir une clé de 32 caractères hexadécimaux, la mettre dans `INDEXNOW_KEY` ; le Worker
   sert `/<clé>.txt` et signale chaque vitrine publiée. Google n'utilise pas IndexNow (sitemap + Search Console).
6. Suivre chaque semaine : **Pages** (indexées / exclues), **Performances** (requêtes « boulanger + ville »),
   **Expérience** (Core Web Vitals).

## 7. Réglages de l'abonnement (facultatifs)

Dans `vars` de `wrangler.jsonc` :
- `SEUIL_CLIENTS` : clients différents servis sur 30 jours avant la fin de la gratuité (défaut 15) ;
- `PRIX_PRO` : texte du prix affiché aux artisans (défaut « 19 € HT / mois », **choisi par défaut, à fixer**).
La formule Pro est activée à la main dans `admin.html` → Abonnements (pas de paiement sur le site).

## Récapitulatif des secrets et variables

| Nom | Type | Où l'obtenir |
|---|---|---|
| `ADMIN_TOKEN` | secret | à choisir (32 caractères aléatoires), à reposer depuis le renommage |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | secrets | § 3 |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | secrets | § 4 |
| `RESEND_API_KEY`, `NOTIFY_EMAIL` | secrets | § 5 |
| `SITE_URL` | variable | `https://providelly.fr` (§ 2) |
| `NOTIFY_FROM` | variable | § 5 |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_AUTH`, `INDEXNOW_KEY` | variables | § 6 |
| `SEUIL_CLIENTS`, `PRIX_PRO` | variables | § 7 |

Commande pour un secret : `npx wrangler secret put NOM` (depuis le dossier du projet). Les variables vont dans
`wrangler.jsonc` → `"vars"`, puis `npx wrangler deploy`.

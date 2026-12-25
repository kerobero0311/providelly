# Emails de Providelly : modèles et tests (tâche P12, 25/12/2026)

Les emails sont du texte simple, écrits dans le code (`notify()` de `src/commun.js`, appelée par `src/index.js` et
`src/comptes.js`). Ils partent par Resend **seulement si `RESEND_API_KEY` est posé** ; aujourd'hui, aucun ne part.

## Catalogue

| # | Déclencheur | Destinataire | Sujet |
|---|---|---|---|
| 1 | Lien de connexion demandé | Particulier ou artisan | Votre lien de connexion Providelly |
| 2 | Nouvelle demande | Équipe (`NOTIFY_EMAIL`) | Nouvelle demande de RDV — *artisan* |
| 3 | Nouvelle demande, espace artisan ouvert | Artisan | Nouvelle demande sur Providelly — *artisan* |
| 4 | Demande acceptée ou déclinée | Client | Votre demande auprès de *artisan* : *statut* |
| 5 | Devis proposé | Client | Devis de *artisan* — *montant* € |
| 6 | Devis accepté ou refusé | Artisan | Devis accepté/refusé — *code* |
| 7 | Message du client | Artisan (ou équipe si pas d'espace) | Nouveau message du client — *code* |
| 8 | Message de l'artisan ou de l'équipe | Client | Message de *artisan* — *code* |
| 9 | Veille d'un rendez-vous accepté (tâche de 16 h UTC) | Client | Rappel : demain chez *artisan* |
| 10 | Veille, récapitulatif | Artisan | Vos rendez-vous de demain (*n*) |
| 11 | Espace artisan validé | Artisan | Votre espace artisan Providelly est ouvert |
| 12 | Demande d'espace artisan | Équipe | Demande d'espace artisan — *nom* |
| 13 | Inscription d'un établissement | Équipe | Nouvelle inscription artisan — *nom* |
| 14 | Fiche à compléter proposée | Équipe | Demande de modification — *nom* |
| 15 | Message du chat du site | Équipe | Nouveau message (chat) |

## Tests (`tests/emails.test.mjs`, Resend simulé)

Un parcours complet (espace ouvert, lien de connexion, demande, acceptation, devis, messages dans les deux sens, rappel
de la veille) vérifie : le bon destinataire pour les modèles 1 à 5, 7 à 10 et 2 ; expéditeur, sujet et texte présents ;
aucun « undefined » ni « null » ; un lien vers le site dans chaque email au client ou à l'artisan ; **l'email du client
n'apparaît jamais dans un email envoyé à l'artisan**.

**Défaut corrigé** : le nom d'artisan tapé dans le formulaire partait tel quel dans le sujet des emails à l'artisan et au
client. Un tiers pouvait donc faire envoyer par Providelly un email avec son propre texte (« Gagnez un cadeau sur
http://… »). Désormais, quand le SIREN est connu, la demande prend le nom officiel du registre. Le test échoue sans la
correction et passe avec. Suite complète : 68/68.

## Avant l'envoi réel (Antoine)

1. Acheter `providelly.fr`, puis vérifier le domaine dans Resend (enregistrements DNS dans Cloudflare).
2. Poser `RESEND_API_KEY` et `NOTIFY_EMAIL`, et la variable `NOTIFY_FROM` (par exemple `Providelly <contact@providelly.fr>`).
   Sans elle, l'expéditeur reste `onboarding@resend.dev`, qui n'écrit qu'au titulaire du compte Resend.
3. Faire un envoi d'essai vers sa propre adresse (lien de connexion), puis vérifier qu'il n'arrive pas en indésirables.

Non fait : mise en page HTML des emails (le texte simple passe mieux les filtres et suffit pour le pilote).

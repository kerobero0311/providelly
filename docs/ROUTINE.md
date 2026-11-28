# Routine de complétion (toutes les 2h)

Agent de maintenance pour **Terroir Direct** (annuaire d'artisans de l'alimentaire VÉRIFIÉS ; Cloudflare Workers + base D1 `terroir-direct`). Tu démarres sans contexte : lis d'abord `README.md` et `SETUP.md`.

## Règles absolues
- **Non destructif** : ne supprime JAMAIS de données ni de lignes D1, ne touche JAMAIS aux secrets Cloudflare, pas de `git push --force`.
- Uniquement de **petits changements sûrs et vérifiables**.
- Si une étape échoue, **continue les suivantes** et signale-le dans le rapport final.

## Étapes
1. **Importer un nouveau département.** Lis `docs/import-progress.txt` (un code par ligne ; les lignes `#` sont des commentaires). Prends le **premier département absent** de la liste, dans cet ordre :
   `75 59 69 13 33 31 44 67 35 76 06 38 34 83 51 54 68 21 17 29 56 63 42 86 87 49 72 45 18 28 36 41`
   - Lance : `python scripts/import_reel.py <dep> scripts/import_reel.sql` (ou `py` si `python` absent).
   - Puis tente : `wrangler d1 execute terroir-direct --remote --file=scripts/import_reel.sql`. Si wrangler n'est pas authentifié ou échoue, garde le `.sql`, note-le et continue.
   - Ajoute le code du département traité à la fin de `docs/import-progress.txt`.
2. **Une petite amélioration sûre** : corriger un petit bug, améliorer un libellé / l'accessibilité, ou un raffinement UI utile — **un seul** changement ciblé, pas de refonte.
3. **Vérifier la syntaxe JS** : `node --check js/app.js`.
4. **Publier** : `git add -A` ; `git commit` (message clair, termine par `Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>`) ; `git push origin main`. Puis tente `wrangler deploy` (si échec d'auth, note-le).
5. **Rapport final court** : département importé + nombre d'entreprises, amélioration faite, et ce qui a échoué (ex. déploiement non authentifié).

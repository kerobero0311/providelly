# Supports de communication généraux — Providelly

Adresse imprimée et QR codes : **https://providelly.fr** (avec un suivi `utm_source=print&utm_medium=<format>`).
Tant que le domaine n'est pas branché, les QR codes mènent vers une adresse qui ne répond pas encore : voir `docs/domaine-ovh-et-google.md`.

Régénérer : `node scripts/supports-generaux.mjs` (textes dans `src/supports.js`).
Aperçu et impression depuis le site : `/supports/providelly?public=particuliers|artisans&format=affiche|flyer|carte|autocollant|post|story`.

| Format | Public | Fichiers |
|---|---|---|
| Affiche A4 | particuliers | `providelly-particuliers-affiche.png` · `providelly-particuliers-affiche.pdf` |
| Flyer A5 | particuliers | `providelly-particuliers-flyer.png` · `providelly-particuliers-flyer.pdf` |
| Carte de visite | particuliers | `providelly-particuliers-carte.png` · `providelly-particuliers-carte.pdf` |
| Autocollant de vitrine 10 × 10 cm | particuliers | `providelly-particuliers-autocollant.png` · `providelly-particuliers-autocollant.pdf` |
| Post carré 1080 | particuliers | `providelly-particuliers-post.png` |
| Story 1080 × 1920 | particuliers | `providelly-particuliers-story.png` |
| Affiche A4 | artisans | `providelly-artisans-affiche.png` · `providelly-artisans-affiche.pdf` |
| Flyer A5 | artisans | `providelly-artisans-flyer.png` · `providelly-artisans-flyer.pdf` |
| Autocollant de vitrine 10 × 10 cm | artisans | `providelly-artisans-autocollant.png` · `providelly-artisans-autocollant.pdf` |
| Post carré 1080 | artisans | `providelly-artisans-post.png` |
| Story 1080 × 1920 | artisans | `providelly-artisans-story.png` |

Impression : PDF à taille réelle, sans marge (« Taille réelle » / 100 %). Carte de visite 85 × 55 mm, autocollant 10 × 10 cm (vinyle, pose intérieure ou extérieure).
Les QR codes ont été vérifiés au décodage (repères laissés carrés).
